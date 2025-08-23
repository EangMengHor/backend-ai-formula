import { runPdflatex } from '../../renderPdf.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ========================================
// ENTER YOUR LATEX CODE HERE
// ========================================
const latexCode = `
\\documentclass{article}
\\usepackage{longtable}
\\usepackage{array}

\\begin{document}

\\begin{center}
\\begin{longtable}{|p{2cm}|p{3cm}|p{8cm}|}
\\caption{Table With Wrapped Text and Borders} \\label{tab:example2} \\\\

\\hline
\\textbf{ID} & \\textbf{Name} & \\textbf{Description} \\\\
\\hline
\\endfirsthead

\\hline
\\textbf{ID} & \\textbf{Name} & \\textbf{Description} \\\\
\\hline
\\endhead

\\hline
\\multicolumn{3}{|r|}{{Continued on next page}} \\\\
\\hline
\\endfoot

\\hline
\\endlastfoot

1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\
1 & Alice & This is a very long description that would normally push the table outside the page margins, but with a fixed column width the text wraps neatly within the cell. \\\\
2 & Bob & Another very long description, demonstrating that multi-line wrapping works properly across page breaks as well. \\\\
3 & Carol & Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. \\\\
4 & Dave & Notes go here. \\\\
5 & Eve & Even longer notes that demonstrate proper text wrapping and readability when borders are enabled. \\\\

\\end{longtable}
\\end{center}

\\end{document}
`;

// ========================================
// PDF GENERATION FUNCTION
// ========================================
async function generatePdf() {
    try {
        console.log('🚀 Starting PDF generation...');

        // Create output directory if it doesn't exist
        const outputDir = path.join(__dirname, 'output');
        await fs.mkdir(outputDir, { recursive: true });

        // Write LaTeX code to .tex file
        const texFileName = 'test-document.tex';
        const texFilePath = path.join(outputDir, texFileName);

        console.log(`📝 Writing LaTeX code to: ${texFilePath}`);
        await fs.writeFile(texFilePath, latexCode, 'utf8');

        // Generate PDF using renderPdf.js function
        console.log('⚙️  Running pdflatex...');
        const result = await runPdflatex(texFilePath, outputDir, {
            runs: 2,
            timeout: 35000
        });

        console.log('✅ PDF generation completed successfully!');
        console.log(`📄 PDF file: ${result.pdf}`);
        console.log(`📋 Log file: ${result.log}`);

        if (result.warnings && result.warnings.length > 0) {
            console.log('⚠️  Warnings:');
            result.warnings.forEach(warning => console.log(`   ${warning}`));
        }

        // Check if PDF file exists and show its size
        try {
            const stats = await fs.stat(result.pdf);
            console.log(`📊 PDF file size: ${(stats.size / 1024).toFixed(2)} KB`);
        } catch (err) {
            console.log('❌ Could not get PDF file stats');
        }

        console.log(`\n🎉 Success! Your PDF has been generated at:\n${result.pdf}`);

    } catch (error) {
        console.error('❌ Error generating PDF:');
        console.error(error.message);

        if (error.message.includes('pdflatex')) {
            console.log('\n💡 Troubleshooting tips:');
            console.log('1. Make sure xelatex is installed (part of TeX Live or MiKTeX)');
            console.log('2. Check that xelatex is in your system PATH');
            console.log('3. Verify your LaTeX syntax is correct');
            console.log('4. Check the log files for detailed error information');
        }
    }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

// Function to clean up generated files (optional)
async function cleanup() {
    try {
        const outputDir = path.join(__dirname, 'output');
        await fs.rm(outputDir, { recursive: true, force: true });
        console.log('🧹 Cleaned up generated files');
    } catch (err) {
        console.log('⚠️  Could not clean up files:', err.message);
    }
}

// Function to show help
function showHelp() {
    console.log(`
📖 LaTeX PDF Generator Help
===========================

To use this tool:

1. Edit the 'latexCode' variable above with your LaTeX content
2. Run: node showPdf.js
3. Your PDF will be generated in the 'output' folder

Available commands:
- node showPdf.js          : Generate PDF from LaTeX code
- node showPdf.js clean    : Clean up generated files
- node showPdf.js help     : Show this help message

The generated files will be saved in: ${path.join(__dirname, 'output')}

LaTeX Tips:
- Use double backslashes (\\\\) for line breaks in math mode
- Escape special characters properly
- Make sure to include necessary packages in your preamble
    `);
}

// ========================================
// MAIN EXECUTION
// ========================================
async function main() {
    const args = process.argv.slice(2);

    if (args.includes('help') || args.includes('-h') || args.includes('--help')) {
        showHelp();
        return;
    }

    if (args.includes('clean')) {
        await cleanup();
        return;
    }

    // Default action: generate PDF
    await generatePdf();
}

// Run the main function
main().catch(error => {
    console.error('💥 Unexpected error:', error);
    process.exit(1);
});