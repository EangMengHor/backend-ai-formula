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
        "dummySection": String.raw`\section*{Purpose, Scope, and Value Proposition}
\textbf{Purpose of the Manual:} This manual serves as the definitive resource for all stakeholders—including executive leaders, technical teams, operations managers, and commercial partners—seeking to understand, generate, and deploy athlete-centric data products at scale. It provides a comprehensive blueprint for leveraging the Helios platform’s advanced frameworks to deliver actionable, audit-ready outputs that directly support business outcomes, athlete performance, and strategic decision-making. By demystifying the end-to-end workflow, the manual empowers both technical and non-technical audiences to operationalize athlete data with unprecedented speed, compliance, and confidence.
\textbf{Scope of Coverage:} The manual encompasses the full spectrum of major sports domains, including:
\begin{itemize}
    \item \textbf{Endurance Sports:} Running, cycling, swimming, triathlon, rowing, and related disciplines.
    \item \textbf{Team Sports:} Soccer, basketball, American football, baseball, hockey, rugby, and others.
    \item \textbf{Combat Sports:} Boxing, mixed martial arts, wrestling, judo, taekwondo, and similar fields.
    \item \textbf{Precision Sports:} Golf, archery, shooting, darts, and sports demanding fine motor skills.
    \item \textbf{Extreme Sports:} Skateboarding, snowboarding, surfing, BMX, mountain biking, and adventure racing.
    \item \textbf{Strength Sports:} Weightlifting, powerlifting, CrossFit, strongman, and related competitions.
\end{itemize}
Across these domains, the Helios platform delivers over 400 unique, ready-to-operationalize outputs, each tailored for the needs of athletes, teams, sponsors, and vendors. These outputs include performance analytics, health and wellness insights, injury risk assessments, tactical recommendations, compliance documentation, and commercial intelligence—enabling rapid deployment without custom engineering or integration bottlenecks.
\textbf{Value Proposition: Immediate, Compliant, and Scalable Deployment}
\begin{itemize}
    \item \textbf{RAG-Ready Outputs:} All data products are generated via Retrieval-Augmented Generation (RAG) prompts, ensuring that outputs are not only contextually relevant but also immediately deployable in real-world workflows. This eliminates delays associated with traditional development cycles and accelerates time-to-value for all stakeholders.
    \item \textbf{Compliance by Design:} Every output is engineered to meet the strictest standards of data privacy and security, including full compliance with GDPR, HIPAA, and NIST CSF 2.0. The proprietary \textsuperscript{40}nexus protocol guarantees zero exposure of personally identifiable information (PII), automated redaction, and immutable audit trails for every transaction and report.
    \item \textbf{Direct Mapping to Commercial and Adoption Pathways:} The Helios platform natively supports B2B (business-to-business), B2C (business-to-consumer), and B2G (business-to-government) deployment models. Each data product is mapped to specific monetization, adoption, and operationalization pathways, enabling seamless integration into commercial offerings, athlete services, team operations, and regulatory submissions.
    \item \textbf{Audit-Ready, Zero-Hallucination Outputs:} Leveraging the \textsuperscript{40}nexus protocol, all outputs are recursively validated, fact-checked, and provenance-linked. This ensures that every deliverable is not only actionable but also legally and scientifically defensible, with explicit confidence intervals, source attribution, and contradiction resolution.
    \item \textbf{Strategic Scalability:} The architecture is designed for immediate scaling from pilot projects to global enterprise deployments. Organizations can rapidly expand their data product portfolios, adapt to evolving regulatory landscapes, and unlock new revenue streams across the international sports ecosystem.
\end{itemize}
\textbf{Stakeholder-Centric Value Matrix:} The Helios manual details how value is delivered to each stakeholder group:
\begin{itemize}
    \item \textbf{Athletes:} Personalized performance optimization, injury prevention, and wellness monitoring.
    \item \textbf{Teams and Coaches:} Tactical analytics, player development insights, and compliance management.
    \item \textbf{Sponsors and Vendors:} Audience segmentation, engagement metrics, and ROI tracking.
    \item \textbf{Regulatory and Medical Stakeholders:} Audit-ready compliance documentation, risk mitigation, and real-world evidence generation.
\end{itemize}
\begin{figure}[htbp]
    \centering
    \safeincludegraphics[width=0.9\textwidth]{visual/visual_6a3013f0-6d73-40aa-bbf0-67bc36d8c474.png}
    \caption{Strategic impact and broad applicability of the Value Proposition Matrix for diverse stakeholder groups in endurance and aerobic sports, mapping value propositions to athletes, teams, sponsors, and vendors across B2B, B2C, and B2G pathways.}
    \label{fig:value-proposition-matrix}
\end{figure}
\textbf{Connection to Executive Overview and Strategic Goals:} This manual operationalizes the strategic vision outlined in the executive overview, translating the Helios platform’s architectural strengths into practical, scalable solutions for the global sports data market. By fusing quantum cognitive optimization, recursive validation, and zero-hallucination protocols, Helios empowers organizations to move beyond legacy analytics—delivering measurable value, regulatory confidence, and competitive advantage in every major sport and market segment.
`
    }
}