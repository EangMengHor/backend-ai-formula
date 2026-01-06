/**
 * Fetches and checks if a JSON file is a presentation slides JSON
 * If yes, extracts PNG and HTML slides
 */
async function fetchAndProcessSlides(fileUrl) {
    try {
        console.log('Fetching slides JSON from URL:', fileUrl);
        const response = await fetch(fileUrl);
        const data = await response.json();

        // Check if it's a slides JSON (has slide_ids, files, images)
        if (data.slide_ids && data.files && data.images) {
            const pngSlides = [];
            const htmlSlides = [];

            // Get PNG slides from images object
            Object.entries(data.images).forEach(([slideId, imageUrl]) => {
                pngSlides.push({
                    id: slideId,
                    url: imageUrl,
                    title: data.outline?.find((o) => o.id === slideId)?.title || slideId,
                });
            });

            // Get HTML slides from files array
            data.files.forEach((file) => {
                if (file.content) {
                    htmlSlides.push({
                        id: file.id,
                        html: file.content,
                        title: data.outline?.find((o) => o.id === file.id)?.title || file.id,
                    });
                }
            });

            return {
                isPresentation: true,
                title: data.title || 'Presentation',
                slideCount: data.slide_ids.length,
                pngSlides,
                htmlSlides,
            };
        }

        return { isPresentation: false };
    } catch (error) {
        console.error('Error processing slides:', error);
        return { isPresentation: false };
    }
}

/**
 * Preprocesses the Manus API response into a cleaner format
 * Groups messages by role (user/assistant) and preserves conversation structure
 */
export async function preprocessManusResponse(manusData) {
    if (!manusData || !manusData.output) {
        return [];
    }

    const processedData = [];
    let currentAssistantData = null;

    // Iterate through all output messages
    for (const message of manusData.output) {
        const role = message.role;

        if (role === 'user') {
            // If we have accumulated assistant data, push it before starting new user message
            if (currentAssistantData) {
                processedData.push({
                    role: 'assistant',
                    data: currentAssistantData
                });
                currentAssistantData = null;
            }

            // Process user message content
            if (message.content && Array.isArray(message.content)) {
                const textContent = message.content.find(item => item.type === 'output_text');
                if (textContent) {
                    processedData.push({
                        role: 'user',
                        prompt: textContent.text
                    });
                }
            }
        } else if (role === 'assistant') {
            // Initialize assistant data array if not exists
            if (!currentAssistantData) {
                currentAssistantData = [];
            }

            // Process assistant message content
            if (message.content && Array.isArray(message.content)) {
                for (const contentItem of message.content) {
                    if (contentItem.type === 'output_text') {
                        // Add text type
                        currentAssistantData.push({
                            type: 'text',
                            content: contentItem.text
                        });
                    } else if (contentItem.type === 'output_file') {
                        // Determine format based on mimeType
                        const format = determineFileFormat(contentItem.mimeType, contentItem.fileName);

                        // Check if it's a JSON file that might be a presentation
                        // Check both fileName and fileUrl for .json (fileUrl may have .json before query params)
                        const isJsonFile = contentItem.fileName?.includes('.json') ||
                                         contentItem.fileUrl?.includes('.json') ||
                                         contentItem.fileUrl?.includes('c2xpZGVz'); // base64 for "slides"

                        if (isJsonFile) {
                            console.log('Detected potential presentation file:', contentItem.fileName || contentItem.fileUrl);
                            const slidesData = await fetchAndProcessSlides(contentItem.fileUrl);

                            if (slidesData.isPresentation) {
                                console.log('Confirmed as presentation with', slidesData.slideCount, 'slides');
                                // Add presentation element type
                                currentAssistantData.push({
                                    type: 'presentation',
                                    format: 'presentation',
                                    fileUrl: contentItem.fileUrl,
                                    fileName: slidesData.title,
                                    mimeType: contentItem.mimeType,
                                    slideCount: slidesData.slideCount,
                                    pngSlides: slidesData.pngSlides,
                                    htmlSlides: slidesData.htmlSlides,
                                });
                            } else {
                                console.log('Not a presentation, treating as regular JSON file');
                                // Regular JSON file
                                currentAssistantData.push({
                                    type: 'element',
                                    format: format,
                                    fileUrl: contentItem.fileUrl,
                                    fileName: contentItem.fileName,
                                    mimeType: contentItem.mimeType
                                });
                            }
                        } else {
                            // Regular file element
                            currentAssistantData.push({
                                type: 'element',
                                format: format,
                                fileUrl: contentItem.fileUrl,
                                fileName: contentItem.fileName,
                                mimeType: contentItem.mimeType
                            });
                        }
                    }
                }
            }
        }
    }

    // Push any remaining assistant data
    if (currentAssistantData) {
        processedData.push({
            role: 'assistant',
            data: currentAssistantData
        });
    }

    return processedData;
}

/**
 * Determines the file format based on mimeType and fileName
 */
function determineFileFormat(mimeType, fileName) {
    // Check mimeType first
    if (mimeType) {
        if (mimeType.startsWith('image/')) {
            return 'img';
        }
        if (mimeType.startsWith('video/')) {
            return 'mp4';
        }
        if (mimeType.startsWith('audio/')) {
            return 'mp3';
        }
        if (mimeType === 'application/zip') {
            return 'zip';
        }
    }

    // Fallback to fileName extension
    if (fileName) {
        const extension = fileName.toLowerCase().split('.').pop();

        if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(extension)) {
            return 'img';
        }
        if (['mp4', 'avi', 'mov', 'webm'].includes(extension)) {
            return 'mp4';
        }
        if (['mp3', 'wav', 'ogg', 'aac'].includes(extension)) {
            return 'mp3';
        }
        if (extension === 'zip') {
            return 'zip';
        }
        if (extension === 'json') {
            // Could be slides or other data
            return 'other';
        }
    }

    // Default to 'other' for unknown formats
    return 'other';
}
