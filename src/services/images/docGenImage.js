import OpenAI from "openai";
import fs from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import envVariables from "../../envConfig.js";

const openai = new OpenAI({ apiKey: envVariables.OPENAI_API_KEY });

async function saveImage(b64, filename) {
    const buffer = Buffer.from(b64, "base64");
    const filePath = path.join(process.cwd(), 'files', filename);
    await fs.writeFile(filePath, buffer);
    console.log(`✅ Image saved at: ${filePath}`);
    return filename;
}

// Generate all three images in parallel for a given title
export async function generateAllImages({
    title,
    theme = "#b9b9b9ff"
}) {
    try {
        console.log(`🚀 Generating all images in parallel for: ${title}`);

        // Define prompts for each image type
        const frontCoverPrompt = `
Create a professional and visually engaging front cover page.

- Heading text (must appear exactly): "${title}"
- Style: Modern, premium, high-quality design. Not childish, not cartoonish.
- Theme: Use ${theme} as the main color accent, but allow creative complementary colors. this is not for whole image it is just main core theme you can play with other colors to cover more. but core background must be this.
- Focus: Only show the heading text, no extra invented text.
- The design should feel like a serious and use elements that are professional and high-quality and meaningful, not a flyer or ad.
- so create high effort and impressive cover page.
- use abstract shapes, gradients, geometric patterns, or subtle thematic motifs inspired by "${title}".
Negetive prompts:
- dont make cover page like a kids project , it must be clean and professional 
- colors and assets must be meaning full and high effort , not like cartoon and dummy shapes

`;

        const contentThemePrompt = `
Design a professional content page background for the topic: "${title}".

Strict Rules:
- This image will be used as the repeating background for report content pages.
- Keep the central ~80% of the page completely empty and plain (for text readability) ,include some very low opacity illustration or colors if fits well
- Decorative elements must remain only in the outer border area, covering 10% of the edges.
- Color theme: Incorporate ${theme} as accent color in the decorative elements
- Do NOT use literal icons, flags, text, numbers, or obvious clipart symbols.
- Instead, use abstract patterns, gradients, geometric lines, or subtle thematic motifs inspired by "${title}".
- Style must be clean, modern, and minimal — more like a watermark frame or abstract border, not a poster or flyer.
- The background must remain light/neutral so text will always be readable.
- Absolutely no labels, titles, or text inside the image.
- keep the opacity of all the visual assets to 40%, just visible ,impactfull while not overwhelming 
Creative Guidance:
- dont make it look like kids project , it must be clean and professional not too much assets
- The design should feel visually connected to "${title}" through mood, shapes, or abstract patterns.
- Focus on balance: professional, consistent, not cluttered.
- Use ${theme} color strategically in the border elements with soft colors in low opacity code wash or background will be white only just use this theme color with some other good colors for some assets
- try to make the overall image more aligned and meaningful with real world. not too much dummy designs
negetive prompts:
- dont use very dark color , high opacity and large assets and illustration which can make the upcoming text unreadable.
- it must be not too less effort which makes it totally unnoticeable
- dont make it look like a kids project , it must be clean and professional 
- colors and assets must be meaning full and high effort , not like cartoon and dummy shapes
`;

        const endCoverPrompt = `
Create a professional back cover page for the report.

- intent: "${title}"
- content or title can be something concluding about given intent. 
- Style: Modern, premium, high-quality design that visually complements the front cover.
- Theme: Use ${theme} as the main color accent, with consistent design elements.
- Minimalist approach: may include subtle closing text such as "End of ${title}" or "Thank You".
- Do not invent or add any other content.
- The page should feel like a conclusive, polished ending to a professional report. dont use darker colors for background , prioritize lighter tones.

it must be in center center or center top with impressive and clear visual hierarchy , overall matches the theme

there should not be any more text , then conclution about given inten with any sentence.
- use your creativity to make it more impressive and meaning full for the title "${title}" , make sure the title is at the center of attention
`;

        // Create all three image generation promises
        const imagePromises = [
            openai.images.generate({
                model: "gpt-image-1",
                prompt: frontCoverPrompt,
                n: 1,
                size: "1024x1536",
            }, {
                timeout: 120 * 1000 // 2 minutes
            }),
            openai.images.generate({
                model: "gpt-image-1",
                prompt: contentThemePrompt,
                n: 1,
                size: "1024x1536",
            }, {
                timeout: 120 * 1000 // 2 minutes
            }),
            openai.images.generate({
                model: "gpt-image-1",
                prompt: endCoverPrompt,
                n: 1,
                size: "1024x1536",
            }, {
                timeout: 120 * 1000 // 2 minutes
            })
        ];

        // Execute all requests in parallel
        const results = await Promise.allSettled(imagePromises);

        // Process results and save images
        const imageTypes = ['frontCover', 'contentTheme', 'endCover'];
        const imageNames = ['Front Cover', 'Content Theme', 'End Cover'];
        const savedPaths = [];

        for (let i = 0; i < results.length; i++) {
            if (results[i].status === 'fulfilled') {
                const response = results[i].value;
                const filename = `${imageTypes[i]}_${uuidv4()}.png`;
                const savedPath = await saveImage(response.data[0].b64_json, filename);
                savedPaths.push(savedPath);
                console.log(`✅ ${imageNames[i]} generated successfully`);
            } else {
                console.error(`❌ ${imageNames[i]} failed:`, results[i].reason);
                savedPaths.push(null);
            }
        }

        console.log(`🎉 All image generation requests completed for: ${title}`);

        return {
            frontCover: savedPaths[0],
            contentTheme: savedPaths[1],
            endCover: savedPaths[2],
            success: savedPaths.filter(p => p !== null).length,
            total: 3
        };

    } catch (err) {
        console.error("❌ Error in parallel image generation:", err);
        throw err;
    }
}  