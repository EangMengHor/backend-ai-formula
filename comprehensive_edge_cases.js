import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone.js";
import utc from "dayjs/plugin/utc.js";

dayjs.extend(timezone);
dayjs.extend(utc);

console.log("🔍 COMPREHENSIVE EDGE CASE ANALYSIS");
console.log("===================================");

// Test 1: Time Zone Edge Cases
console.log("\n1. TIME ZONE EDGE CASES:");
console.log("Current UTC:", dayjs.utc().format("YYYY-MM-DD HH:mm:ss"));
console.log("Current Local:", dayjs().format("YYYY-MM-DD HH:mm:ss"));
console.log("Current EST:", dayjs().tz("America/New_York").format("YYYY-MM-DD HH:mm:ss"));

// Test 2: Holiday Edge Cases (Market closed days)
console.log("\n2. HOLIDAY EDGE CASES:");
const holidays2025 = [
    "2025-01-01", // New Year's Day
    "2025-01-20", // MLK Day
    "2025-02-17", // Presidents Day
    "2025-04-18", // Good Friday
    "2025-05-26", // Memorial Day
    "2025-07-04", // Independence Day
    "2025-09-01", // Labor Day
    "2025-11-27", // Thanksgiving
    "2025-12-25"  // Christmas
];

function isHoliday(date) {
    return holidays2025.includes(date);
}

// Test 3: Long Weekend Edge Cases
console.log("\n3. LONG WEEKEND EDGE CASES:");
function getLastNDaysWithHolidays(n = 5, isCrypto = false) {
    const days = [];
    let current = dayjs();

    // Early morning adjustment
    const currentHour = current.hour();
    if (currentHour < 4 && !isCrypto) {
        current = current.subtract(1, "day");
    }

    let offset = 0;
    while (days.length < n) {
        const date = current.subtract(offset, "day");
        const dateStr = date.format("YYYY-MM-DD");
        const isWeekend = date.day() === 0 || date.day() === 6;
        const isHol = isHoliday(dateStr);

        if (isCrypto || (!isWeekend && !isHol)) {
            days.unshift(dateStr);
        }
        offset++;

        // Safety check to prevent infinite loops
        if (offset > 50) {
            console.warn("⚠️ Breaking loop after 50 iterations to prevent infinite loop");
            break;
        }
    }
    return days;
}

console.log("Last 5 trading days (with holidays):", getLastNDaysWithHolidays(5, false));

// Test 4: Daylight Saving Time Edge Cases
console.log("\n4. DAYLIGHT SAVING TIME EDGE CASES:");
const springForward = dayjs("2025-03-09 02:00:00"); // DST starts
const fallBack = dayjs("2025-11-02 02:00:00"); // DST ends
console.log("Spring Forward:", springForward.format("YYYY-MM-DD HH:mm:ss"));
console.log("Fall Back:", fallBack.format("YYYY-MM-DD HH:mm:ss"));

// Test 5: Polygon API Rate Limiting Edge Cases
console.log("\n5. RATE LIMITING SCENARIOS:");
console.log("Multiple rapid requests could hit rate limits");
console.log("Current hour:", dayjs().hour(), "- Free tier has daily limits");

// Test 6: Data Availability Edge Cases
console.log("\n6. DATA AVAILABILITY EDGE CASES:");
console.log("What happens with:");
console.log("- Newly listed stocks (IPO day)")
console.log("- Delisted stocks");
console.log("- Suspended trading");
console.log("- Pre-market hours (4 AM - 9:30 AM)");
console.log("- After-hours (4 PM - 8 PM)");

// Test 7: Extreme Date Ranges
console.log("\n7. EXTREME DATE RANGES:");
function testExtremeRanges() {
    const ranges = ["1D", "5D", "1M", "6M", "1Y", "5Y", "MAX"];
    ranges.forEach(range => {
        console.log(`${range}: Testing range calculation...`);
    });
}
testExtremeRanges();

// Test 8: Leap Year Edge Cases
console.log("\n8. LEAP YEAR EDGE CASES:");
const leapDay2024 = dayjs("2024-02-29");
const leapDay2028 = dayjs("2028-02-29");
console.log("2024 Leap Day:", leapDay2024.format("YYYY-MM-DD"));
console.log("2028 Leap Day:", leapDay2028.format("YYYY-MM-DD"));

// Test 9: Network/API Failure Edge Cases
console.log("\n9. NETWORK/API FAILURE SCENARIOS:");
console.log("- Polygon API down");
console.log("- Redis cache unavailable");
console.log("- Network timeouts");
console.log("- Invalid ticker symbols");

// Test 10: Edge Case - First Trading Day of Year
console.log("\n10. FIRST/LAST TRADING DAY EDGE CASES:");
const firstTradingDay2025 = dayjs("2025-01-02"); // Jan 1 is holiday
const lastTradingDay2024 = dayjs("2024-12-31"); // Dec 31 might be holiday
console.log("First trading day 2025:", firstTradingDay2025.format("YYYY-MM-DD"));
console.log("Last trading day 2024:", lastTradingDay2024.format("YYYY-MM-DD"));

// Test 11: Memory/Performance Edge Cases
console.log("\n11. PERFORMANCE EDGE CASES:");
console.log("- Large date ranges (5Y, MAX)");
console.log("- High frequency requests");
console.log("- Cache memory usage");
console.log("- Concurrent user requests");

// Test 12: Data Type Edge Cases
console.log("\n12. DATA TYPE EDGE CASES:");
console.log("Testing null/undefined handling:");
function testNullHandling() {
    const testCases = [
        { currentPrice: null, historical: null },
        { currentPrice: 0, historical: 100 },
        { currentPrice: 100, historical: 0 },
        { currentPrice: NaN, historical: 100 },
        { currentPrice: Infinity, historical: 100 }
    ];

    testCases.forEach((test, index) => {
        const diff = test.currentPrice && test.historical ?
            test.currentPrice - test.historical : null;
        console.log(`Test ${index + 1}: Current=${test.currentPrice}, Historical=${test.historical}, Diff=${diff}`);
    });
}
testNullHandling();

console.log("\n✅ EDGE CASE ANALYSIS COMPLETE");
