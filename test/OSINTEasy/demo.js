/**
 * Quick Demo - OSINTEasy Single Test
 * 
 * Run a single investigation to see OSINTEasy in action
 */

import { OSINTEasy } from '../../src/services/rest/controller/osint/OSINTEasy.js';

async function demo() {
    console.log('\n' + '='.repeat(80));
    console.log('🚀 OSINTEasy - Quick Demo');
    console.log('='.repeat(80));

    // Choose your test input (modify as needed)
    // Test with known breach email from earlier testing
    const INPUT = 'parshv sheth'; // This email has 351+ breach records
    const TYPE = 'name'; // email, phone, name, or username

    console.log(`\nInput: ${INPUT}`);
    console.log(`Type: ${TYPE}\n`);

    // Create OSINTEasy instance
    const osint = new OSINTEasy({
              // Enable RAG for large datasets
        maxApiCalls: 50,      // Max 50 API calls
        maxDuration: 120000,  // 2 minutes max
        enrichTopN: 5         // Enrich top 5 discoveries
    });

    console.log('Configuration:');
    console.log('  • AI Enhancement: Enabled');
    console.log('  • RAG System: Enabled (for >500K tokens)');
    console.log('  • Rate Limit: 10 requests/second');
    console.log('  • Max API Calls: 50');
    console.log('  • Max Duration: 2 minutes\n');

    // Run investigation
    const result = await osint.investigate(INPUT, TYPE);

    // Display results
    console.log('\n' + '='.repeat(80));
    console.log('📊 INVESTIGATION RESULTS');
    console.log('='.repeat(80));

    if (result.success) {
        console.log('\n✅ Investigation successful!\n');

        console.log('📈 Statistics:');
        console.log(`  • Duration: ${result.investigation_time_ms}ms`);
        console.log(`  • API Calls: ${result.api_calls_made}`);
        console.log(`  • AI Used: ${result.metadata.ai_used ? 'Yes' : 'No'}`);
        console.log(`  • RAG Used: ${result.metadata.rag_used ? 'Yes' : 'No'}\n`);

        console.log('📊 Data Discovered:');
        // console.log(`  • Emails: ${result.data_counts.emails}`);
        // console.log(`  • Phones: ${result.data_counts.phones}`);
        // console.log(`  • Names: ${result.data_counts.names}`);
        // console.log(`  • Usernames: ${result.data_counts.usernames}`);
        // console.log(`  • Domains: ${result.data_counts.domains}`);
        // console.log(`  • Addresses: ${result.data_counts.addresses}`);
        // console.log(`  • URLs: ${result.data_counts.urls}\n`);

        // console.log('🎯 Intelligence Topics:');
        // const topics = Object.keys(result.intelligence);
        // topics.forEach(topic => {
        //     const data = result.intelligence[topic];
        //     const entryCount = Object.keys(data).filter(k => k !== 'summary' && Array.isArray(data[k])).length;
        //     console.log(`  • ${topic}: ${data.summary || 'No summary'}`);
        // });

        // console.log('\n⏱️  Phase Timings:');
        // Object.entries(result.metadata.phase_timings).forEach(([phase, time]) => {
        //     console.log(`  • ${phase}: ${time}ms`);
        // });

        // Save full results
        const fs = await import('fs');
        const outputPath = './test/OSINTEasy/demo_output.json';
        fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
        console.log(`\n💾 Full results saved to: ${outputPath}`);

    } else {
        console.log('\n❌ Investigation failed!');
        console.log(`Error: ${result.error}\n`);
    }

    console.log('\n' + '='.repeat(80));
}

demo().catch(console.error);
