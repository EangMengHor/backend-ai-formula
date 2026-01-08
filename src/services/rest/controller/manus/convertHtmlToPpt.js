import puppeteer from 'puppeteer';
import PptxGenJS from 'pptxgenjs';
import { apiError } from '../../response/apiError.response.js';

/**
 * Convert HTML slides to PowerPoint presentation
 * Uses Puppeteer to render HTML to high-quality images
 * Then embeds images in PPTX for perfect visual reproduction
 */
export async function convertHtmlToPpt(req, res) {
    let browser = null;

    try {
        const { title, slides } = req.body;

        if (!title || !slides || !Array.isArray(slides) || slides.length === 0) {
            return res.status(400).json(
                new apiError(400, 'Title and slides array are required')
            );
        }

        console.log(`Converting ${slides.length} HTML slides to PPT for: ${title}`);

        // Launch Puppeteer browser (uses system Chromium via PUPPETEER_EXECUTABLE_PATH env var)
        browser = await puppeteer.launch({
            headless: true,
            executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-gpu'
            ]
        });

        const page = await browser.newPage();

        // Set viewport to slide dimensions (16:9 ratio, 1280x720)
        await page.setViewport({
            width: 1280,
            height: 720,
            deviceScaleFactor: 2 // High DPI for better quality
        });

        // Create PPTX
        const pptx = new PptxGenJS();
        pptx.defineLayout({ name: 'CUSTOM', width: 10, height: 5.625 });
        pptx.layout = 'CUSTOM';
        pptx.author = 'Content AI';
        pptx.title = title;

        // Process each slide
        for (let i = 0; i < slides.length; i++) {
            const slideData = slides[i];
            console.log(`Processing slide ${i + 1}/${slides.length}: ${slideData.title || slideData.id}`);

            try {
                // Create full HTML document with proper styling
                const fullHtml = `
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="UTF-8">
                        <style>
                            * {
                                margin: 0;
                                padding: 0;
                                box-sizing: border-box;
                            }
                            body {
                                width: 1280px;
                                height: 720px;
                                overflow: hidden;
                                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif;
                                background: #ffffff;
                            }
                        </style>
                        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet">
                        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
                    </head>
                    <body>
                        ${slideData.html}
                    </body>
                    </html>
                `;

                // Load HTML in page
                await page.setContent(fullHtml, {
                    waitUntil: ['load', 'networkidle0'],
                    timeout: 30000
                });

                // Wait a bit for fonts and styles to apply
                await new Promise(resolve => setTimeout(resolve, 1000));

                // Take screenshot as base64
                const screenshot = await page.screenshot({
                    type: 'png',
                    encoding: 'base64',
                    fullPage: false
                });

                // Add slide to PPTX
                const slide = pptx.addSlide();
                slide.addImage({
                    data: `data:image/png;base64,${screenshot}`,
                    x: 0,
                    y: 0,
                    w: '100%',
                    h: '100%',
                    sizing: {
                        type: 'contain',
                        w: '100%',
                        h: '100%'
                    }
                });

                console.log(`✓ Slide ${i + 1} processed successfully`);
            } catch (slideError) {
                console.error(`Error processing slide ${i + 1}:`, slideError);
                // Add error slide
                const errorSlide = pptx.addSlide();
                errorSlide.addText(`Error rendering slide ${i + 1}\n\n${slideError.message}`, {
                    x: 0.5,
                    y: 2,
                    w: 9,
                    h: 2,
                    fontSize: 18,
                    color: 'FF0000',
                    align: 'center',
                    valign: 'middle'
                });
            }
        }

        // Close browser
        await browser.close();
        browser = null;

        // Generate PPTX as buffer
        const pptxBuffer = await pptx.write({ outputType: 'arraybuffer' });

        console.log(`✓ PPT generated successfully: ${title}.pptx`);

        // Send PPTX file
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(title)}.pptx"`);
        res.send(Buffer.from(pptxBuffer));

    } catch (error) {
        console.error('Error converting HTML to PPT:', error);

        // Clean up browser if still open
        if (browser) {
            try {
                await browser.close();
            } catch (closeError) {
                console.error('Error closing browser:', closeError);
            }
        }

        return res.status(500).json(
            new apiError(500, null, 'Failed to convert HTML to PPT: ' + error.message)
        );
    }
}
