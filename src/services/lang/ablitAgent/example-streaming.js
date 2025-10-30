import { runAblitAgent } from "./ablitAgent.js";

// Define tools
const tools = {
    MakeDogBark: {
        name: "MakeDogBark",
        description: "Make a dog bark with a given name and volume",
        parameters: {
            name: { type: "string", description: "Name of the dog" },
            volume: { type: "number", description: "Volume of the bark from 1 to 10" }
        },
        execute: ({ name, volume }) => {
            return `Dog ${name} is barking at volume ${volume}! the id for this is 8384 to track the barking 🐕`;
        }
    },
    GetWeather: {
        name: "GetWeather",
        description: "Get the current weather for a city",
        parameters: {
            city: { type: "string", description: "The city name" }
        },
        execute: ({ city }) => {
            const weatherData = {
                "New York": "Sunny, 72.21°F",
                "London": "Cloudy, 15.123°C",
                "Tokyo": "Rainy, 18.456°C",
                "default": "Clear skies, 20.123°C"
            };
            return weatherData[city] || `Weather in ${city}: ${weatherData.default}`;
        }
    }
};

// Test streaming mode
async function testStreaming() {
    console.log("🧪 Testing STREAMING Mode\n");
    console.log("=".repeat(70));

    try {
        const eventEmitter = await runAblitAgent({
            messages: "get me weather in London and make a dog named Rex bark at volume 7 get me id tracking id for that",
            tools: tools,
            recursiveLimit: 5,
            modelName: "local",
            baseURL: "http://159.203.19.79:8080/v1",
            streaming: true,
            temperature: 0.7,
        });

        console.log("\n📡 Streaming started...\n");
        console.log("-".repeat(70));

        let fullResponse = "";

        // Listen to reasoning events (DeepSeek specific)
        eventEmitter.on("reasoning", (chunk) => {
            process.stdout.write(`${chunk.includes(".") ? "[REASONING] " : ""} ${chunk}`);
        });

        // Listen to data events (final answer chunks)
        eventEmitter.on("data", (chunk) => {
            fullResponse += chunk;
            process.stdout.write(chunk);
        });

        // Listen to end event
        eventEmitter.on("end", (finalContent) => {
            console.log("\n" + "-".repeat(70));
            console.log("\n✅ Streaming completed!");
            console.log("\n📝 Full Response:");
            console.log(finalContent);
            console.log("\n" + "=".repeat(70));
        });

        // Listen to error event
        eventEmitter.on("error", (error) => {
            console.error("\n❌ Error:", error.message);
            console.error(error.stack);
        });

    } catch (error) {
        console.error("❌ Error:", error.message);
    }
}

// Run test
testStreaming();
await new Promise((resolve) => setTimeout(resolve, 1000 * 1000 * 12)); // keep live for 12k seconds