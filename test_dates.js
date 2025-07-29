import dayjs from "dayjs";

function getLastNDays(n = 5, isCrypto = false) {
    const days = [];
    let offset = 1;
    while (days.length < n) {
        const date = dayjs().subtract(offset, "day");
        const isWeekend = date.day() === 0 || date.day() === 6;
        if (isCrypto || !isWeekend) {
            days.unshift(date.format("YYYY-MM-DD"));
        }
        offset++;
    }
    return days;
}

console.log("Today:", dayjs().format("YYYY-MM-DD"));
console.log("Day of week:", dayjs().day()); // 0 = Sunday, 1 = Monday, etc.
console.log("getLastNDays(1):", getLastNDays(1, false));
console.log("getLastNDays(2):", getLastNDays(2, false));
console.log("getLastNDays(3):", getLastNDays(3, false));
