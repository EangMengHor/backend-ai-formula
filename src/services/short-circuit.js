// this file contains dummy data for large modules, to make the testing and feature addition easy and fast

export const serviceShortCircuit = {
    docGen: {
        "expandedSections": [
            {
                sectionInfo: `
- section: Introduction and Context
- instruction: Provide an overview of the document’s purpose and key objectives. Outline the scope, audience, and background assumptions that define the analytical or legal framework. Maintain a professional and directive tone suitable for formal documentation.
- is continuation: false
- previous summary: N/A
- next agent note: Do NOT summarize or conclude—leave open for the next agent.
    `,
                visualization: {
                    numOfVisualization: 0,
                    description: "not",
                },
                internetSearch: [],
            },
            {
                sectionInfo: `
- section: Analytical Framework
- instruction: Explain the methodology, principles, or logical model guiding the analysis. Include references to governing frameworks, prior assumptions, or definitions that form the foundation for subsequent sections. Ensure coherence with the introduction and provide sufficient detail for a reader to understand how conclusions will be derived.
- is continuation: true
- previous summary: The document introduced its purpose and contextual boundaries.
- next agent note: Do NOT summarize or conclude—leave open for the next agent.
    `,
                visualization: {
                    numOfVisualization: 0,
                    description: "not",
                },
                internetSearch: [],
            },
            {
                sectionInfo: `
- section: Key Findings and Analysis
- instruction: Present the main findings or arguments of the document. Use clear subpoints to organize themes or insights, ensuring logical flow and accuracy. Maintain factual precision and avoid repetition of introductory material. The tone should remain authoritative and evidence-based.
- is continuation: true
- previous summary: The methodology and analytical framework were explained.
- next agent note: Do NOT summarize or conclude—leave open for the next agent.
    `,
                visualization: {
                    numOfVisualization: 0,
                    description: "not",
                },
                internetSearch: [],
            },
            {
                sectionInfo: `
- section: Implications and Recommendations
- instruction: Interpret the analysis and outline practical, legal, or strategic implications. Provide specific, actionable recommendations or next steps that logically follow from the findings. Maintain formal tone, and if applicable, align suggestions with regulatory, operational, or policy contexts.
- is continuation: true
- previous summary: The document detailed the key analytical findings and their logical basis.
- next agent note: Do NOT summarize or conclude—leave open for the next agent.
    `,
                visualization: {
                    numOfVisualization: 0,
                    description: "not",
                },
                internetSearch: [],
            },
            {
                sectionInfo: `
- section: Conclusion
- instruction: Summarize the full document cohesively. Restate the objectives, key findings, and major takeaways. Provide final remarks that close the discussion with clarity and authority, without introducing new material.
- is continuation: true
- previous summary: The recommendations and practical implications were discussed.
- next agent note: This is the final chunk—summarize and close the document appropriately.
    `,
                visualization: {
                    numOfVisualization: 0,
                    description: "not",
                },
                internetSearch: [],
            },
        ],
        "coverImage": {},
        "dummySection": String.raw`\section{Executive Overview}
This document provides a deep-dive into the cross-regulatory framework that governs modern AI-driven compliance infrastructures. The following sections explore the integration between ARCS overlays, audit-ledger mechanisms, and data-governance lifecycle simulation.

\subsection{Strategic Context}
AI-driven compliance orchestration requires maintaining traceability, adaptability, and cryptographic verifiability. Every data flow event, model inference, and redaction process must be mapped to jurisdiction-specific controls.

\subsection{High-Level Architecture}
ARCF overlays provide the schema-level governance model for enforcement across hybrid systems, while 40Nexus Stack handles escalation protocols. Together, these ensure contradiction-free compliance at scale.

\begin{longtblr}[
  caption = {Cross-Regulatory Control Matrix: Global Compliance Integration},
  label = {tbl:crossreg-matrix}
]{
  colspec = {|p{2cm}|p{3cm}|p{2.5cm}|p{2.5cm}|p{3cm}|p{2.5cm}|p{2cm}|p{2cm}|p{2cm}|p{2cm}|p{2cm}|p{2cm}|},
  width = \textwidth,
  rowhead = 1,
  hlines, vlines
}
\textbf{Regulation} & \textbf{Control Reference} & \textbf{Control Category} & \textbf{Implementation Mechanism} & \textbf{Verification Artifact} & \textbf{Enforcement Layer} & \textbf{Jurisdiction} & \textbf{Data Type} & \textbf{Owner Role} & \textbf{Frequency} & \textbf{Contradiction Policy} & \textbf{Escalation Channel} \\

GDPR & Art. 5(1)(c) & Data Minimization & Automated field-level redaction and consent-bound propagation & Immutable ledger entry (SHA256 hashed) & ARCS Core Overlay & EU & PII, PHI & Data Protection Officer & Realtime & Reject on conflict, log exception & Compliance Board \\

HIPAA & Sec. 164.306 & PHI Security Rule & Access-tokenized encryption routines for health data & AES-256 audit-trail export, timestamped & ARCF Encryption Layer & US & PHI & Compliance Manager & Hourly & Suspend data flow, alert admin & Legal Response Unit \\

ISO 27001 & A.9.1.2 & Access Control & Multi-factor role validation and cryptographic handshake verification & Access-control event logs with user lineage & Access Control Engine & Global & PII, SPI & Security Architect & Daily & Auto-resolve with quorum & Internal SOC Channel \\

CCPA & §1798.100 & Consumer Right & Consent-driven collection boundary with automated preference updates & Consent registry JSON export (versioned) & ARCS Consent Layer & US-CA & Consumer Data & Privacy Specialist & Quarterly & Nullify data and regenerate consent record & State Regulator Gateway \\

NIST CSF 2.0 & PR.AC-1 & Access Management & Continuous validation and privilege minimization via ARCF policy simulation & Privilege change hash event record (ledgered) & Policy Control Module & US & User Identity Data & Cyber Policy Analyst & Monthly & Rollback with audit checkpoint & Chief Information Security \\

PIPL & Art. 29 & Data Localization & Enforcement via location-bound edge storage and replication halt & Localization compliance summary report & Data Residency Layer & CN & PII, Transaction Logs & Regional Compliance Head & Daily & Archive violation logs & Local Authority Exchange \\

FERPA & 34 CFR §99 & Educational Records & Student data segmentation and encrypted record tagging & Access audit CSV with anonymization proof & School Data Access Layer & US-ED & Academic Data & Registrar & Semester & Auto anonymize on request & Department Oversight Team \\

SOX & Sec. 404 & Financial Transparency & Ledger-based transaction trail synchronization & Double-entry hash validation report & Ledger Engine & Global & Financial Records & CFO & Weekly & Trigger re-validation & Board Audit Committee \\

BIPA & 740 ILCS 14 & Biometric Data & Template-based encryption for fingerprints and facial templates & Event log with deletion certificate & Biometric Control Layer & US-IL & Biometric Templates & Privacy Counsel & Realtime & Delete immediately & Legal Escalation Group \\

ISO 13485 & 7.5.9.2 & Device Traceability & Device lifecycle tagging with calibration events ledgered & Device traceability matrix (PDF/JSON) & Device Control Module & EU & Device Metadata & QMS Lead & Monthly & Lock device registry entry & Medical Compliance Division \\

\end{longtblr}

\subsection{Post-Processing and Analysis}
All evidence generated through this process undergoes secondary verification via ARCF meta-analysis agents. Contradictions detected during reconciliation are escalated to the 40Nexus Stack for real-time arbitration.

\section{Operational Implications}
Cross-jurisdiction enforcement requires dynamic rule adaptation across local compliance layers. Each regulatory control must remain traceable, auditable, and cryptographically consistent across all system operations.
`
    }
}