import dayjs from "dayjs";

// Test the getLastNDays function with early morning hours
function getLastNDays(n = 5, isCrypto = false) {
    const days = [];
    
    // Start from the most recent trading day, not just "yesterday"
    let current = dayjs();
    
    // If it's very early morning (before 4 AM), the market hasn't opened yet
    // So the "current trading day" is actually the previous weekday
    const currentHour = current.hour();
    if (currentHour < 4 && !isCrypto) {
        current = current.subtract(1, "day");
    }
    
    // Now find the last N trading days starting from the adjusted current day
    let offset = 0; // Start from 0 since we want to include the current trading day
    while (days.length < n) {
        const date = current.subtract(offset, "day");
        const isWeekend = date.day() === 0 || date.day() === 6;
        if (isCrypto || !isWeekend) {
            days.unshift(date.format("YYYY-MM-DD"));
        }
        offset++;
    }
    return days;
}

console.log("=== Edge Case Tests ===");
console.log("Current time:", dayjs().format("YYYY-MM-DD HH:mm:ss"));
console.log("Current hour:", dayjs().hour());
console.log();

console.log("Stock getLastNDays(1):", getLastNDays(1, false));
console.log("Stock getLastNDays(2):", getLastNDays(2, false));
console.log("Crypto getLastNDays(1):", getLastNDays(1, true));
console.log();

// Test midnight scenario (simulate 2 AM)
const mockMidnight = dayjs().hour(2).minute(0).second(0);
console.log("=== Simulated 2 AM Test ===");
console.log("Mock time:", mockMidnight.format("YYYY-MM-DD HH:mm:ss"));

function getLastNDaysAtMidnight(n = 5, isCrypto = false) {
    const days = [];
    
    let current = mockMidnight;

    const currentHour = current.hour();
    if (currentHour < 4 && !isCrypto) {
        current = current.subtract(1, "day");
        console.log("Early morning detected, adjusted to:", current.format("YYYY-MM-DD"));
    }

    let offset = 0; // Fixed: Start from 0 to include current trading day
    while (days.length < n) {
        const date = current.subtract(offset, "day");
        const isWeekend = date.day() === 0 || date.day() === 6;
        if (isCrypto || !isWeekend) {
            days.unshift(date.format("YYYY-MM-DD"));
        }
        offset++;
    }
    return days;
}

console.log("Stock at 2 AM getLastNDays(1):", getLastNDaysAtMidnight(1, false));
console.log("Stock at 2 AM getLastNDays(2):", getLastNDaysAtMidnight(2, false));
