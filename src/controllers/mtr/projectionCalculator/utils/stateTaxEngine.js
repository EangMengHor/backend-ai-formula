// stateTaxEngine.js - Firm-grade state tax calculator
// Uses API-fetched rules data for accuracy

// ---- utils
function toCents(x) { return Math.round(Number(x || 0) * 100); }
function fromCents(c) { return Math.round(c) / 100; }
function clamp(x, lo, hi) { return Math.min(hi, Math.max(lo, x)); }
function linearPhaseout(base, agi, start, end, minVal) {
    if (start == null || end == null || end <= start) return base;
    if (agi <= start) return base;
    if (agi >= end) return minVal;
    const f = (agi - start) / (end - start);
    return base - (base - minVal) * f;
}

// ---- itemized sanitization (uses breakdown if present; else trusts total)
function sanitizeItemized(rawTotal, breakdown, policy, agi) {
    if (!policy) return Math.max(0, Number(rawTotal || 0));
    if (breakdown && typeof breakdown === 'object') {
        let total = 0;
        if (policy.allow_state_income_tax) total += Number(breakdown.state_local_taxes || 0);
        if (policy.allow_property_tax) total += Number(breakdown.real_estate_taxes || 0);
        if (policy.allow_sdi) total += Number(breakdown.sdi || 0);

        total += Number(breakdown.mortgage_interest || 0);
        total += Number(breakdown.charitable_cash || 0);
        total += Number(breakdown.charitable_non_cash || 0);
        total += Number(breakdown.medical_expenses || 0);
        total += Number(breakdown.other_itemized || 0);

        if (Array.isArray(policy.floors_or_caps)) {
            for (const r of policy.floors_or_caps) {
                if (r.kind === 'floor_pct_agi') { const floor = (agi || 0) * Number(r.value || 0); total = Math.max(0, total - floor); }
                else if (r.kind === 'floor_dollars') { total = Math.max(0, total - Number(r.value || 0)); }
                else if (r.kind === 'cap_dollars') { total = Math.min(total, Number(r.value || 0)); }
            }
        }
        return Math.max(0, total);
    }
    return Math.max(0, Number(rawTotal || 0));
}

// ---- brackets
function taxFromBrackets(taxable, tiers) {
    // Validate tiers array
    if (!Array.isArray(tiers) || tiers.length === 0) {
        throw new Error('Invalid tiers: must be a non-empty array');
    }

    // Sort tiers to ensure correct calculation (by up_to value)
    const sortedTiers = [...tiers].sort((a, b) => {
        const aUp = a.up_to ?? Infinity;
        const bUp = b.up_to ?? Infinity;
        return aUp === bUp ? 0 : (aUp < bUp ? -1 : 1);
    });

    let rem = Number(taxable || 0), tax = 0, prev = 0;
    for (const t of sortedTiers) {
        const cap = (t.up_to == null) ? Infinity : Number(t.up_to);
        const span = Math.max(0, Math.min(rem, cap - prev));
        if (span > 0) { tax += Math.round(toCents(span) * Number(t.rate || 0)); rem -= span; }
        prev = cap; if (rem <= 0) break;
    }
    return tax;
}

function preCreditTax(taxable, status, rules) {
    if (!rules.has_income_tax || rules.tax_structure === 'none') return 0;
    if (rules.tax_structure === 'flat') return Math.round(toCents(taxable) * Number(rules.flat_rate || 0));
    const tiers = rules.brackets && rules.brackets[status];
    if (!tiers || !tiers.length) throw new Error(`Missing brackets for ${rules.state}/${status}`);
    return taxFromBrackets(taxable, tiers);
}

// ---- exemptions
function computeExemptions(agi, status, dependents, rules) {
    const ex = rules.exemptions || { model: 'none' };
    const model = ex.model || 'none';
    const depCount = Math.max(0, Number(dependents || 0));
    let taxpayer = Number(ex.taxpayer && ex.taxpayer[status] || 0);
    let dependent = Number(ex.dependent || 0) * depCount;

    if (ex.phaseout && ex.phaseout.method === 'linear') {
        const start = ex.phaseout.start && (ex.phaseout.start[status] ?? ex.phaseout.start.all);
        const end = ex.phaseout.end && (ex.phaseout.end[status] ?? ex.phaseout.end.all);
        const floor = Number(ex.phaseout.floor || 0);
        taxpayer = linearPhaseout(taxpayer, agi, start, end, floor);
        dependent = linearPhaseout(dependent, agi, start, end, depCount ? floor * depCount : 0);
    } else if (ex.phaseout && ex.phaseout.method === 'step' && Array.isArray(ex.phaseout.steps)) {
        const st = ex.phaseout.steps.find(s => agi >= s.agi_min && (s.agi_max == null || agi <= s.agi_max));
        if (st) {
            if (st.taxpayer && st.taxpayer[status] != null) taxpayer = Number(st.taxpayer[status]);
            if (st.dependent != null) dependent = Number(st.dependent) * depCount;
        }
    }

    if (model === 'deduction') return { exDeduction: taxpayer + dependent, exCreditCents: 0 };
    if (model === 'credit') return { exDeduction: 0, exCreditCents: toCents(taxpayer + dependent) };
    return { exDeduction: 0, exCreditCents: 0 };
}

// ---- locals
function computeLocalsTax(taxable, localsRules) {
    if (!Array.isArray(localsRules) || !localsRules.length) return { localsTaxCents: 0, breakdown: [] };
    let total = 0, breakdown = [];
    for (const loc of localsRules) {
        let t = 0;
        if (loc.tax_structure === 'flat') t = Math.round(toCents(taxable) * Number(loc.flat_rate || 0));
        else if (Array.isArray(loc.brackets)) t = taxFromBrackets(taxable, loc.brackets);
        total += t; breakdown.push({ code: loc.code, tax: fromCents(t) });
    }
    return { localsTaxCents: total, breakdown };
}

// ---- COTPS (resident credit for taxes paid to other states)
function computeCotpsCredit(userInput, rules, preCreditTaxCents, taxableUsed) {
    const items = Array.isArray(userInput.taxes_paid_to_other_states) ? userInput.taxes_paid_to_other_states : [];
    if (!items.length) return 0;
    if ((rules.cross_state && rules.cross_state.cotps_method) === 'none') return 0;

    let total = 0;
    for (const it of items) {
        const foreignTax = toCents(it.tax_paid || 0);
        const foreignIncome = Number(it.income_sourced || 0);
        const share = (foreignIncome > 0 && taxableUsed > 0) ? Math.min(1, foreignIncome / taxableUsed) : 0;
        const residentCap = Math.round(preCreditTaxCents * share);
        total += Math.max(0, Math.min(foreignTax, residentCap));
    }
    return total;
}

// ---- Reciprocity tag (sourcing handled upstream; here we just record)
function applyReciprocity(userInput, rules) {
    const recip = rules.cross_state && Array.isArray(rules.cross_state.reciprocity_with) ? rules.cross_state.reciprocity_with.map(s => String(s).toUpperCase()) : [];
    const employers = Array.isArray(userInput.reciprocity_employer_states) ? userInput.reciprocity_employer_states.map(s => String(s).toUpperCase()) : [];
    return employers.filter(s => recip.includes(s));
}

// ---- Filing thresholds
function meetsFilingThreshold(userInput, rules, agi) {
    if (!rules.filing_thresholds) return true;
    const map = { 'Single': 'Single', 'Married Filing Jointly': 'MFJ', 'Married Filing Separately': 'MFS', 'Head of Household': 'HOH' };
    const status = map[userInput.filing_status] || map[userInput.state_filing_status] || 'Single';
    const th = rules.filing_thresholds[status];
    if (th == null) return true;
    return agi >= Number(th);
}

// ---- main
export function computeStateTax(userInput, rules, federalTaxPaid = 0) {
    if (!rules) throw new Error('State rules data is required');

    const state = String(userInput.state || '').toUpperCase();
    const map = { 'Single': 'Single', 'Married Filing Jointly': 'MFJ', 'Married Filing Separately': 'MFS', 'Head of Household': 'HOH' };
    const filingStatus = map[userInput.filing_status] || map[userInput.state_filing_status] || 'Single';

    const rounding_policy = userInput.rounding_policy || 'nearest_cent';
    const prorate = !!userInput.prorate_by_residency;
    const residency_factor = prorate ? clamp((Number(userInput.residency_months || 12) / 12), 0, 1) : 1;

    // Extract tax year from rules or userInput or effective_date
    const taxYear = parseInt(rules.rules_version || userInput.tax_year ||
        (rules.effective_date ? new Date(rules.effective_date).getFullYear() : 2024));

    // Income base (you can also pass a pre-computed state_agi upstream; here we build it from inputs and state adds/subs)
    const incomes = [
        userInput.wages, userInput.self_employment_income, userInput.interest_income,
        userInput.dividends, userInput.short_term_gains, userInput.long_term_gains,
        userInput.rental_income_net, userInput.other_income
    ].map(Number).reduce((a, b) => a + (b || 0), 0);

    const addbacks = Number(userInput.state_addbacks || 0);
    const subs = Number(userInput.state_subtractions || 0);
    const agi = Number((incomes + addbacks - subs).toFixed(2));

    // Federal tax deduction (subtraction from AGI if allowed) - hardcoded by state
    // Federal tax deduction (subtraction from AGI if allowed) - hardcoded by state
    // expects: state, federalTaxPaid, filingStatus, agi, taxYear (e.g., 2024 or 2025)
    // IMPORTANT:
    // - AL: `federalTaxPaid` must be the net federal income tax liability (after refundable credits), per AL DOR.
    // - MO: `agi` here MUST be your Missouri AGI (MO-1040 Line 6) for the percentage table.
    // - OR: `federalTaxPaid` should be computed per OR-17 Part A worksheet (net liability after refundable credits).

    let federalDed = 0;

    function moFederalTaxPct(moAGI) {
        // MO-1040 Instructions (2024): percentage based on Missouri AGI (Line 6)
        // $0–25k: 35%; 25,001–50k: 25%; 50,001–100k: 15%; 100,001–125k: 5%; 125,001+: 0%
        if (moAGI <= 25000) return 0.35;
        if (moAGI <= 50000) return 0.25;
        if (moAGI <= 100000) return 0.15;
        if (moAGI <= 125000) return 0.05;
        return 0.0;
    }

    function orFederalMaxSubtraction(agi, filingStatus, taxYear) {
        // Oregon cap (indexed):
        // 2024 = 8,250 (4,125 MFS); 2025 = 8,500 (4,250 MFS) — per OR DOR 2025 estimates.
        const baseCap = (taxYear >= 2025) ? 8500 : 8250;
        const mfsCap = (taxYear >= 2025) ? 4250 : 4125;
        const cap = (filingStatus === 'Married Filing Separately') ? mfsCap : baseCap;

        // Phase-out bands are from OR-17 (2024) Table 9.
        // For 2025, OR DOR has published the new cap but not a revised Table 9; until OR-17 (2025) posts,
        // we apply the same AGI bands and add the cap delta uniformly to each pre-0 bracket’s max.
        const capDelta = cap - (filingStatus === 'Married Filing Separately' ? 4125 : 8250);

        // Build per filing status: [ [minAGI, maxAGI, maxSubtraction] ... ]
        if (filingStatus === 'Married Filing Jointly' || filingStatus === 'Head of Household' || filingStatus === 'Qualifying Surviving Spouse') {
            const rows = [
                [0, 250000, cap],
                [250000, 260000, Math.min(cap, 6600 + capDelta)],
                [260000, 270000, Math.min(cap, 4950 + capDelta)],
                [270000, 280000, Math.min(cap, 3300 + capDelta)],
                [280000, 290000, Math.min(cap, 1650 + capDelta)],
                [290000, Infinity, 0]
            ];
            for (const [min, max, maxSub] of rows) if (agi >= min && agi < max) return Math.max(0, Math.min(cap, maxSub));
            return 0;
        } else if (filingStatus === 'Married Filing Separately') {
            const rows = [
                [0, 125000, cap],
                [125000, 130000, Math.min(cap, 3330 + capDelta)],
                [130000, 135000, Math.min(cap, 2475 + capDelta)],
                [135000, 140000, Math.min(cap, 1650 + capDelta)],
                [140000, 145000, Math.min(cap, 825 + capDelta)],
                [145000, Infinity, 0]
            ];
            for (const [min, max, maxSub] of rows) if (agi >= min && agi < max) return Math.max(0, Math.min(cap, maxSub));
            return 0;
        } else {
            // Single
            const rows = [
                [0, 125000, cap],
                [125000, 130000, Math.min(cap, 6600 + capDelta)],
                [130000, 135000, Math.min(cap, 4950 + capDelta)],
                [135000, 140000, Math.min(cap, 3300 + capDelta)],
                [140000, 145000, Math.min(cap, 1650 + capDelta)],
                [145000, Infinity, 0]
            ];
            for (const [min, max, maxSub] of rows) if (agi >= min && agi < max) return Math.max(0, Math.min(cap, maxSub));
            return 0;
        }
    }

    // --- State switch ---

    if (state === 'AL') {
        // Alabama: unlimited deduction of NET federal income tax liability actually paid or accrued.
        // Must exclude refundable credits; this is not withholding. See AL DOR FAQ.
        federalDed = Math.max(0, federalTaxPaid);
    } else if (state === 'MO') {
        // Missouri: percentage of net federal tax based on Missouri AGI, then cap at $5k (non-combined) / $10k (married filing combined).
        const pct = moFederalTaxPct(agi); // 'agi' here must be MO-AGI (MO-1040 Line 6).
        const prelim = Math.max(0, federalTaxPaid) * pct;
        const cap = (filingStatus === 'Married Filing Jointly') ? 10000 : 5000;
        federalDed = Math.min(cap, prelim);
    } else if (state === 'OR') {
        // Oregon: cap + AGI phase-out table (OR-17 Table 9). 2025 increases cap to $8,500 ($4,250 MFS).
        const maxAllowed = orFederalMaxSubtraction(agi, filingStatus, taxYear || 2024);
        federalDed = Math.min(maxAllowed, Math.max(0, federalTaxPaid));
    }

    // Other states: No federal tax deduction (federalDed remains 0)
    const stateAgi = agi - federalDed;

    // Short-circuit: below filing threshold (if modeled)
    if (!meetsFilingThreshold(userInput, rules, stateAgi)) {
        const pay = toCents(userInput.state_payments || 0);
        return {
            state_tax_liability: 0,
            state_tax_refund: fromCents(pay),
            audit: {
                state, filing_status: userInput.filing_status || userInput.state_filing_status, residency_factor, rounding_policy,
                state_agi: stateAgi, federal_tax_ded: federalDed, adjustments_delta: Number((addbacks - subs).toFixed(2)),
                state_deduction: 0, state_itemized_computed: 0, state_exemptions: 0, state_exemption_credit: 0,
                state_taxable_pre_proration: 0, state_taxable_used: 0, pre_credit_tax: 0, amt_floor_applied: null,
                nonrefundable_credits_catalog: [], refundable_credits_catalog: [],
                nonrefundable_credits_manual: 0, refundable_credits_manual: 0, base_nonrefundable_credit: 0,
                cotps_credit_claimed: 0, reciprocity_applied: [], locals_tax_liability: 0, locals_breakdown: [],
                state_tax: 0, state_payments: fromCents(pay),
                notes: 'Below filing threshold', sources: rules.provenance || [], effective_date: rules.effective_date, warnings: []
            }
        };
    }

    // Standard vs itemized
    const std = (() => {
        const amounts = rules.standard_deduction && rules.standard_deduction.amounts || {};
        let base = Number(amounts[filingStatus] || 0);
        const ph = rules.standard_deduction && rules.standard_deduction.phaseout;
        if (ph && ph.method === 'linear') {
            const start = ph.start && (ph.start[filingStatus] ?? ph.start.all);
            const end = ph.end && (ph.end[filingStatus] ?? ph.end.all);
            const minBy = ph.min_value_by_status && ph.min_value_by_status[filingStatus] || 0;
            base = linearPhaseout(base, agi, start, end, minBy);
        }
        return base;
    })();

    const sanitizedItemized = userInput.use_state_itemized
        ? sanitizeItemized(userInput.state_itemized_total, userInput.itemized, rules.itemized_policy, agi)
        : 0;

    const deduction = Math.max(std, sanitizedItemized);

    // Exemptions
    const depCount = Number(userInput.dependent_count || 0);
    const { exDeduction, exCreditCents } = computeExemptions(agi, filingStatus, depCount, rules);

    // Taxable + residency
    const taxable_pre = Math.max(0, agi - deduction - exDeduction);
    const taxable_used = taxable_pre * (prorate ? residency_factor : 1);

    // Pre-credit tax
    const preCreditCents = preCreditTax(taxable_used, filingStatus, rules);

    // Credits stack
    let nonrefCents = exCreditCents;
    const nonrefNames = [];

    // Catalog nonref (ordered)
    if (Array.isArray(rules.credits_catalog)) {
        const ordered = rules.credits_catalog.filter(c => c.type === 'nonrefundable').sort((a, b) => (a.ordering_index || 0) - (b.ordering_index || 0));
        for (const c of ordered) {
            const amt = toCents(c.amount || 0);
            if (amt > 0) { nonrefCents += amt; nonrefNames.push(c.code); }
        }
    }

    const baseNonref = nonrefCents;

    // COTPS
    const cotpsCents = computeCotpsCredit(userInput, rules, preCreditCents, taxable_used);
    if (cotpsCents > 0) { nonrefCents += cotpsCents; nonrefNames.push('credit_other_states'); }

    // Manual nonref
    nonrefCents += toCents(userInput.state_credits || userInput.nonrefundable_credits_manual || 0);

    // Cap by pre-credit tax
    if (nonrefCents > preCreditCents) nonrefCents = preCreditCents;

    // Refundables
    // Refundables (with eligibility logic for CA)
    let refundableCents = 0;
    const refundableNames = [];

    if (Array.isArray(rules.credits_catalog)) {
        for (const c of rules.credits_catalog) {
            if (c.type !== 'refundable') continue;

            let eligible = true;

            // California refundable credits are income-restricted
            if (rules.state === 'CA' || userInput.state === 'CA') {
                const agiLimit = 30950;
                const earnedIncome = Number(userInput.wages || 0);
                const hasChild = Number(userInput.dependent_count || 0) > 0;

                if (c.code === 'CAL_EITC' && earnedIncome > agiLimit) eligible = false;
                if (c.code === 'YCTC' && (!hasChild || earnedIncome > agiLimit)) eligible = false;
                if (c.code === 'FOSTER_YOUTH' && earnedIncome > agiLimit) eligible = false;
            }

            if (!eligible) continue;

            const amt = toCents(c.amount || 0);
            if (amt > 0) {
                refundableCents += amt;
                refundableNames.push(c.code);
            }
        }
    }

    refundableCents += toCents(userInput.refundable_credits_manual || 0);


    // Locals
    const { localsTaxCents, breakdown: localsBreakdown } = computeLocalsTax(taxable_used, rules.locals);

    // Final state layer
    const stateTaxCents = Math.max(0, preCreditCents - nonrefCents);
    const paymentsCents = toCents(userInput.state_payments || 0);

    const netDueCents = Math.max(0, stateTaxCents + localsTaxCents - paymentsCents - refundableCents);
    const refundCents = Math.max(0, paymentsCents + refundableCents - (stateTaxCents + localsTaxCents));

    // Reciprocity note
    const recipApplied = applyReciprocity(userInput, rules);

    const audit = {
        state,
        filing_status: userInput.filing_status || userInput.state_filing_status,
        residency_factor,
        rounding_policy,
        state_agi: stateAgi,
        federal_tax_ded: federalDed,
        adjustments_delta: Number((addbacks - subs).toFixed(2)),
        state_deduction: Number(deduction.toFixed(2)),
        state_itemized_computed: Number(sanitizedItemized.toFixed(2)),
        state_exemptions: Number(exDeduction.toFixed(2)),
        state_exemption_credit: fromCents(exCreditCents),
        state_taxable_pre_proration: Number(taxable_pre.toFixed(2)),
        state_taxable_used: Number(taxable_used.toFixed(2)),
        pre_credit_tax: fromCents(preCreditCents),
        amt_floor_applied: null,

        nonrefundable_credits_catalog: nonrefNames,
        refundable_credits_catalog: refundableNames,
        nonrefundable_credits_manual: fromCents(toCents(userInput.state_credits || userInput.nonrefundable_credits_manual || 0)),
        refundable_credits_manual: fromCents(toCents(userInput.refundable_credits_manual || 0)),
        base_nonrefundable_credit: fromCents(baseNonref),

        cotps_credit_claimed: fromCents(cotpsCents),
        reciprocity_applied: recipApplied,
        locals_tax_liability: fromCents(localsTaxCents),
        locals_breakdown: localsBreakdown,

        state_tax: fromCents(stateTaxCents + localsTaxCents),
        state_payments: fromCents(paymentsCents),

        notes: ((rules.itemized_policy && rules.itemized_policy.notes) || "") + " Federal tax deduction applied for AL (unlimited), MO (capped $5k/$10k with phaseout), OR (capped with phaseout).",
        sources: rules.provenance || [],
        effective_date: rules.effective_date,
        warnings: []
    };

    return {
        state_tax_liability: audit.state_tax,
        state_tax_refund: fromCents(refundCents),
        audit
    };
}