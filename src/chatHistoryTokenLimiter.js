import { encoding_for_model } from "tiktoken";
// this function count and trim  the chat history based on tokens

// takes encoding to count tokens for the model
const enc = encoding_for_model("gpt-4o");

export default function countTokens(text) {
    return enc.encode(text).length;
}

export async function trimMessages(argsMessage, tokenLimit) {
    const messages = argsMessage.map((i,index)=>({
        ...i,
        chatNum:index+1
    }));
    if (messages.length <= 14) return messages; // Ensure minimum 15 messages

    let tokenCounts = messages.map(msg => countTokens(JSON.stringify(msg)));
    let totalTokens = tokenCounts.reduce((acc, count) => acc + count, 0);
    console.log("Initial total tokens:", totalTokens);

    while (totalTokens > tokenLimit && messages.length > 14) {
        let trimIndex = 10;
        while (trimIndex < messages.length - 3 && totalTokens > tokenLimit) {
            totalTokens -= tokenCounts[trimIndex];
            messages[trimIndex] = {
                type: "system",
                message: `chat number {${trimIndex + 1}}`,
                chatIndex: `chat index {${trimIndex + 1}}`
            };
            trimIndex++;
        }
        messages.splice(10, trimIndex - 10); // Trim messages in batch
        tokenCounts = messages.map(msg => countTokens(JSON.stringify(msg))); // Recalculate tokens only once
        totalTokens = tokenCounts.reduce((acc, count) => acc + count, 0);
        console.log("Tokens after trimming middle messages:", totalTokens);
    }

    console.log("Total tokens after trimming:", totalTokens);
    return messages;
}

