Detailed Inline Citation Instruction (LaTeX):

- For every statement, data point, or assertion that requires a citation, add a superscript-style inline citation using \\hyperref.
- The citation label should use only the main domain name (not the TLD or full path) as the visible text, e.g., [arxiv], [nature], [biorxiv], [who], [nih].
- Each inline citation should link to a corresponding \\hypertarget in the References section at the end of the document.
- The clickable inline citation is rendered using \\hyperref[refN]{[domain]}, where [refN] is a unique label for each reference.
- Place each inline citation **immediately after** the relevant text or data, with no spaces:
    Example: 
    According to recent findings\\hyperref[ref1]{[arxiv]}, deep learning models have surpassed previous benchmarks.
    or: 
    The WHO guidelines\\hyperref[ref3]{[who]} recommend annual screening.

- Numbering and labeling:
    - Use a unique identifier for each citation (ref1, ref2, ...).
    - Maintain the same order between the inline citations and the References section (first use = ref1, second use = ref2, etc.).
    - **Do not duplicate:** If a source is cited multiple times, always use the same refN and domain for that source.

- Always ensure \\usepackage{hyperref} is present in your LaTeX preamble to enable clickable links.

- You may combine the inline citation with punctuation as appropriate, but never split it over multiple lines.

- Example (in context):
    The model achieves state-of-the-art results\\hyperref[ref1]{[arxiv]} in several benchmarks. Related approaches\\hyperref[ref2]{[nature]} have shown similar trends. For policy, see \\hyperref[ref3]{[who]}.

- At the end of the document, the References section must have corresponding \\hypertargets for each refN.

Best Practices:
- Always use only the “core domain” (excluding .com, .org, etc.) for maximum clarity, unless ambiguity exists (then use a short, clear label).
- Prefer this clickable approach over plain numbers, as it improves usability in digital PDFs and preserves context.

- Inline citation template:
    ... your content here\\hyperref[refN]{[domain]} ...
