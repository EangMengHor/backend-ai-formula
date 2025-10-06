import fs from "fs/promises";
import path from "path";
import { constants } from "fs";
import { runPdflatex } from "./renderPdf.js";

export async function runStaticPdflatex(cwd, { runs = 2, timeout = 35000 } = {}) {
    const texFileName = "static.tex";
    const baseName = "static";
    const texFilePath = path.join(cwd, "files", texFileName);
    const texDir = path.dirname(texFilePath);
    const pdfPath = path.join(texDir, baseName + ".pdf");
    const outLogPath = path.join(texDir, "pdflatex-output.log");

    await fs.mkdir(texDir, { recursive: true });

    // --- LaTeX Document Content ---
    const latexContent = String.raw`
\documentclass{article}
\usepackage[a4paper,margin=1in,top=0.7in]{geometry}
\usepackage{graphicx}
\usepackage{subcaption}
\usepackage{wrapfig}
\usepackage{ragged2e}
\usepackage{hyperref}
\usepackage{amsmath, amssymb}
\usepackage{tabularray}
\usepackage{pdflscape} 

\usepackage{eso-pic}

\begin{document}



\begin{longtblr}[
  caption = {Regulatory Crosswalk: Extended Example with 10 Columns (Landscape Layout)},
  label = {tbl:regulatory-crosswalk}
]{
  colspec = {|Q[1,l]|Q[1.6,l]|Q[2,l]|Q[1.8,l]|Q[1,l]|Q[0.9,l]|Q[1,l]|Q[1.3,l]|Q[1,l]|Q[1.2,l]|},
  width = \textwidth,
  rowhead = 1,
  hlines, vlines
}
\textbf{Standard} & \textbf{Requirement} & \textbf{Prompt Bible Mechanism} & \textbf{Audit Trail Reference} &
\textbf{Jurisdiction} & \textbf{Control ID} & \textbf{Verification} & \textbf{Audit Method} &
\textbf{Status} & \textbf{Responsible Party} \\

GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\
GDPR & Data Minimization (Art. 5(1)(c)) &
Automated PII redaction at ingestion, processing, and output via ARCS overlays; scenario-specific consent management. &
Immutable ledger entries for each redaction event; SHA256 hash per output file. &
EU & DM-01 & Automated test & Continuous monitoring through ARCS logs &
Compliant & Privacy Officer \\

HIPAA & PHI Protection (Sec. 164.306, 308) &
End-to-end encryption (in transit/at rest); access controls; role-based permissions enforced by ARCS. &
Access log (CSV), encryption event logs, SHA256 hash of all PHI exports. &
US & PHI-02 & Manual sampling & Monthly audit report review &
Partially Compliant & Compliance Manager \\

\end{document}
`;



    await fs.writeFile(texFilePath, latexContent, "utf8");

    const result = await runPdflatex(texFilePath, texDir, { runs });

    return {
        code: result.code,
        output: result.output,
        error: result.error,
        warnings: result.warnings,
        pdf: result.pdf,
        log: result.log,
    };
}

// --- Run directly ---
(async () => {
    try {
        console.log("started . . . ")
        const result = await runStaticPdflatex(process.cwd());
        console.log("✅ PDF generated at:", result.pdf);
    } catch (err) {
        console.error("❌ Error:", err);
    }
})();
