# OSINT Testing Guide

## 🚀 Quick Start

### Run Tests

```bash
# Run all OSINT tests
node test/OSINT.js

# Or use npm script (if configured)
npm run test:osint
```

### Analyze Results

```bash
# Analyze test results
node test/analyzeOSINT.js

# Or use npm script (if configured)
npm run analyze:osint
```

## 📁 What Gets Generated

### Test Run Output

After running `node test/OSINT.js`, you'll get:

```
test/osint_results/
├── INDEX.json                          # Index of all files
├── FINAL_SUMMARY.json                  # Complete test summary
├── validation_tests.json               # Type validation results
├── invalid_type_test.json              # Invalid type handling
├── summary_[type].json                 # Per-type summaries (7 files)
├── test_[type]_[n]_[query].json       # Individual results (19+ files)
└── *_ERROR.json                        # Any failed test results
```

### Analysis Output

After running `node test/analyzeOSINT.js`, you'll also get:

```
test/osint_results/
└── ANALYSIS_REPORT.json                # Comprehensive analysis
```

## 📊 Understanding the Output

### 1. FINAL_SUMMARY.json

Main summary with:

- Overall statistics (passed/failed)
- Total duration and averages
- All test results array
- Timestamps

### 2. summary\_[type].json

Per search-type summaries:

- Type name (email, domain, etc.)
- Results for that type only
- Success/failure counts

### 3. test*[type]*[n]\_[query].json

Individual test results:

```json
{
  "testName": "test_email_1",
  "type": "email",
  "query": "test@example.com",
  "success": true,
  "duration": "2.45s",
  "durationMs": 2450,
  "timestamp": "2025-10-13T...",
  "summary": {
    "totalAPICalls": 2,
    "successfulCalls": 2,
    "failedCalls": 0,
    "totalRecordsFound": 15
  },
  "aggregatedCounts": {
    "emails": 5,
    "names": 3,
    "phones": 2,
    "domains": 4,
    "companies": 1
  },
  "apiResults": {
    "dehashed": "available",
    "snov": "available",
    "tavily": "null"
  }
}
```

### 4. ANALYSIS_REPORT.json

Comprehensive analysis including:

- Overall statistics
- Performance metrics
- API coverage
- Data collection summary
- Recommendations
- Overall score and grade

## 🔍 Test Configuration

The test suite runs realistic queries for 7 types:

### Email (7 queries)

Targets known breach-prone and corporate emails:

- contact@adobe.com (known breach target)
- support@linkedin.com (corporate)
- info@dropbox.com (business)
- admin@yahoo.com (common provider)
- security@equifax.com (breach victim)
- hello@canva.com (SaaS)
- data@marriott.com (hotel chain)

### Domain (9 queries)

Mix of tech, social media, and enterprise:

- twitter.com, facebook.com (social media)
- adobe.com, linkedin.com (known breaches)
- github.com, dropbox.com (developer tools)
- yahoo.com, uber.com, canva.com

### Person (9 queries)

Public figures and common names:

- Mark Zuckerberg, Elon Musk, Satya Nadella
- Tim Cook, Sundar Pichai, Jeff Bezos
- Bill Gates, John Smith, Sarah Johnson

### Phone (6 queries)

Various formats and country codes:

- +1-555-0123 (US with dashes)
- 14155552671 (US plain)
- +44 20 7946 0958 (UK)
- (415) 555-2671 (US parentheses)
- +91 22 1234 5678 (India)
- 1-800-692-7753 (US toll-free)

### LinkedIn (6 queries)

Real executive profiles:

- satyanadella (Microsoft CEO)
- jeffweiner08 (LinkedIn exec)
- williamhgates (Bill Gates)
- reid-hoffman-43b92 (LinkedIn founder)
- shreyas-doshi (Product leader)
- lenny-rachitsky (Product advisor)

### Company (12 queries)

Various sizes and industries:

- Microsoft, Apple, Google, Amazon
- Tesla, Meta, Netflix, Uber
- Airbnb, Stripe, OpenAI, SpaceX

### Username (12 queries)

Common patterns and real handles:

- elonmusk, billgates, tim_cook
- satyanadella, sundarpichai, jeffbezos
- zuck, jack, admin, root, support, info

**Total: 61 test queries** (increased from 19)

## 📈 Analyzing Results

### Quick Analysis (Console)

```bash
# View analysis in console
node test/analyzeOSINT.js
```

This shows:

- Overall statistics
- Results by type
- API coverage
- Performance analysis
- Data collection summary
- Failed tests (if any)
- Top performers
- Recommendations
- Overall score

### Detailed Analysis (JSON)

```bash
# View detailed JSON report
cat test/osint_results/ANALYSIS_REPORT.json | jq '.'
```

### Custom Analysis

```javascript
// Load and analyze
import fs from 'fs';

const summary = JSON.parse(fs.readFileSync('test/osint_results/FINAL_SUMMARY.json', 'utf8'));

// Find all email tests
const emailTests = summary.testResults.filter((t) => t.type === 'email');

// Calculate average records per email test
const avgRecords =
  emailTests.reduce((sum, t) => sum + (t.summary?.totalRecordsFound || 0), 0) / emailTests.length;

console.log(`Average records per email test: ${avgRecords}`);
```

## 🎯 Success Criteria

### Expected Results

- **Success Rate**: > 80%
- **Response Time**: < 5 seconds average
- **API Coverage**: > 50% per API
- **Records Found**: > 5 average per test

### Performance Targets

- **Fast**: < 3 seconds (target)
- **Normal**: 3-5 seconds (acceptable)
- **Slow**: > 5 seconds (needs investigation)

## 🔧 Customizing Tests

### Add New Query

Edit `test/OSINT.js`:

```javascript
const testConfig = {
  email: [
    'test@example.com',
    'your-new-email@example.com', // Add here
  ],
  // ... other types
};
```

### Add New Search Type

1. Add to OSINTNew.js `determineAPIs()` method
2. Add to test config in `test/OSINT.js`:

```javascript
const testConfig = {
  // ... existing types
  newtype: ['query1', 'query2'],
};
```

### Change Test Delay

Edit `test/OSINT.js`:

```javascript
// Change from 2000ms to your desired delay
await new Promise((resolve) => setTimeout(resolve, 2000));
```

## 📊 Example Analysis

### View Success Rate by Type

```bash
node -e "
const s = require('./test/osint_results/FINAL_SUMMARY.json');
const types = {};
s.testResults.forEach(t => {
  if (!types[t.type]) types[t.type] = { pass: 0, fail: 0 };
  t.success ? types[t.type].pass++ : types[t.type].fail++;
});
Object.keys(types).forEach(t => {
  const rate = (types[t].pass / (types[t].pass + types[t].fail) * 100).toFixed(1);
  console.log(\`\${t}: \${rate}%\`);
});
"
```

### Find Slowest Tests

```bash
node -e "
const s = require('./test/osint_results/FINAL_SUMMARY.json');
const slow = s.testResults
  .filter(t => t.durationMs)
  .sort((a, b) => b.durationMs - a.durationMs)
  .slice(0, 5);
slow.forEach(t => console.log(\`\${t.query}: \${t.duration}\`));
"
```

### Count Total Data Found

```bash
node -e "
const s = require('./test/osint_results/FINAL_SUMMARY.json');
const total = s.testResults.reduce((sum, t) =>
  sum + (t.summary?.totalRecordsFound || 0), 0
);
console.log(\`Total records found: \${total}\`);
"
```

## 🐛 Troubleshooting

### No Results Found

**Symptoms**: All tests show 0 records found

**Check**:

1. API keys configured in `.env`
2. API rate limits not exceeded
3. Network connectivity
4. API service status

### High Failure Rate

**Symptoms**: Many tests fail

**Check**:

1. Review `*_ERROR.json` files
2. Check `FINAL_SUMMARY.json` for error patterns
3. Verify API credentials
4. Check API quotas

### Slow Performance

**Symptoms**: Tests take > 5 seconds

**Check**:

1. Network latency
2. API response times
3. Concurrent request limits
4. Server load

### Missing Files

**Symptoms**: Expected JSON files not created

**Check**:

1. Test completed successfully
2. Write permissions on `test/osint_results/`
3. Disk space available
4. No errors in console output

## 📝 Best Practices

### Before Running Tests

1. ✅ Verify API keys are configured
2. ✅ Check API rate limits
3. ✅ Ensure stable network connection
4. ✅ Have enough disk space (~10MB)

### After Running Tests

1. ✅ Review FINAL_SUMMARY.json
2. ✅ Run analysis script
3. ✅ Check for ERROR files
4. ✅ Review recommendations

### Regular Testing

1. ✅ Run tests weekly to verify API health
2. ✅ Compare results over time
3. ✅ Monitor success rate trends
4. ✅ Track performance changes

## 🔄 CI/CD Integration

### GitHub Actions Example

```yaml
name: OSINT Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm install
      - name: Run OSINT Tests
        env:
          DEHASHED_API_KEY: ${{ secrets.DEHASHED_API_KEY }}
          SNOV_USER_ID: ${{ secrets.SNOV_USER_ID }}
          SNOV_SECRET_KEY: ${{ secrets.SNOV_SECRET_KEY }}
          TAVILY_API_KEY: ${{ secrets.TAVILY_API_KEY }}
        run: node test/OSINT.js
      - name: Analyze Results
        run: node test/analyzeOSINT.js
      - name: Upload Results
        uses: actions/upload-artifact@v2
        with:
          name: osint-results
          path: test/osint_results/
```

## 📞 Support

### Common Issues

- See [README.md](./osint_results/README.md) in results folder
- Check error files: `*_ERROR.json`
- Review analysis: `ANALYSIS_REPORT.json`

### Getting Help

1. Check console output for errors
2. Review individual test JSON files
3. Check API status pages
4. Verify environment configuration

---

**Last Updated**: October 13, 2025  
**Module**: OSINTNew  
**Version**: 1.0
