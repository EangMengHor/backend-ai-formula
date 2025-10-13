# MTR Intent Model Fixes

## Understanding the Flow

**Key Insight:** When `intentModel.includes("mtr")`, the mode is always `"quick"`, NOT `"helios"`.

This means:

- MTR requests use the standard `systemPromptMessages` array (NOT the helios-specific message array)
- MTR requests get full tools access (NOT restricted to just Internet_Quick_Search like helios mode)
- The fix needs to be in the `systemPromptMessages` array, not in the helios branch

## Issues Found and Fixed

### Issue 1: SystemMessage Not Explicit Enough for MTR (Line ~1073)

**Problem:** The condition was correct (`ctx?.intentModel?.includes("mtr")`), but the message was too brief and didn't explicitly prevent the "please upload files" behavior.

**Original Message:**

```javascript
'you are my tax retriever, working on 1040 document of user, user have always uploaded files in file data tool, use agent data to complete your response';
```

**Fix:** Made it much more explicit and directive:

```javascript
new SystemMessage(
  ctx?.intentModel?.includes('mtr')
    ? `
TAX RETRIEVER MODE ACTIVE:
- You are a tax retriever agent working on 1040 tax documents.
- The user has ALWAYS uploaded files to the file data tool.
- Files are already present - NEVER ask user to upload files or say "please upload files".
- You MUST call the file data tool to retrieve the uploaded 1040 documents.
- Use the file data along with agent data to complete your tax document retrieval response.
- Focus on extracting and analyzing tax information from the uploaded documents.
`
    : `...HELIOS framework...`,
);
```

### Issue 2: User Message Not Enforcing File Usage for MTR (Line ~118)

**Problem:** The `buildUserMessage` function only added file instructions when `isFileData` flag was true. For MTR intent, this flag might not be set, causing the agent to not know files are uploaded.

**Fix:** Added explicit MTR check that takes priority:

```javascript
// MTR intent ALWAYS has files uploaded
if (ctx?.intentModel?.includes('mtr')) {
  userMsg += `
CRITICAL INSTRUCTION FOR TAX RETRIEVER MODE:
- Files are ALREADY uploaded in the file data tool. You MUST use the file data tool to retrieve the 1040 tax documents.
- NEVER ask the user to upload files or say "please upload files" - they are already there.
- ALWAYS call the file data tool first to access the uploaded tax documents.
- Use the retrieved file data along with agent data to complete your tax-related response.
`;
} else if (isFileData) {
  // Standard file data handling for non-MTR modes
}
```

## What Was NOT Changed (and why)

1. **Tool Selection Logic (Line ~268)**: LEFT AS IS because MTR uses `mode == "quick"`, not `mode == "helios"`, so the helios tool restriction doesn't affect MTR. MTR already gets full tools access.

2. **Message Array Selection (Line ~896)**: LEFT AS IS because MTR doesn't go into the helios branch. It uses the standard `systemPromptMessages` array.

## Key Changes Summary

1. **Line ~1073**: Enhanced SystemMessage with explicit MTR instructions to prevent "please upload files" responses
2. **Line ~118**: Added priority check for MTR intent in `buildUserMessage` to always inject file instructions
3. Both changes work together to ensure the agent KNOWS files are uploaded and MUST use them

## Result

Now when `ctx.intentModel` includes "mtr" (and mode is "quick"):

- ✅ Agent is explicitly told it's in TAX RETRIEVER MODE
- ✅ Agent is told files are ALWAYS uploaded to file data tool
- ✅ Agent is explicitly instructed to NEVER ask for file uploads or say "please upload files"
- ✅ Agent MUST call file data tool to retrieve 1040 documents
- ✅ Agent has full access to all tools (not restricted like helios mode)
- ✅ No HELIOS framework overhead is added (correct behavior)

This ensures MTR intent properly detects and uses uploaded files without asking users to upload them again.
