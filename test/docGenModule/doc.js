import { DocumentGenerator } from "../../src/services/docGenModule/doc.js";

// Comprehensive Testing Suite for DocumentGenerator
(async () => {
    console.log("🚀 Starting DocumentGenerator Testing Suite");

    const docGen = new DocumentGenerator({
        prompt: "stock market analysis 2025",
        fireNForget: false,
        onStatusUpdate: (data) => {
            console.log("📊 Status Update:", data);
        },
        onLoadingStatus: (status) => {
            console.log("⏳ Loading Status:", status);
        },
        onError: (error) => {
            console.error("❌ Error:", error);
        }
    });

    // Event Listeners for Comprehensive Testing
    docGen.on('sectionExpansionStart', (data) => {
        console.log("📈 Section Expansion Started:", data);
    });

    docGen.on('sectionExpansionComplete', (data) => {
        console.log("✅ Section Expansion Completed:", data);
    });

    docGen.on('documentGenerationStart', (data) => {
        console.log("📄 Document Generation Started:", data);
    });

    docGen.on('documentSectionProgress', (data) => {
        console.log("📊 Section Progress:", `${data.completed}/${data.total}`);
    });

    docGen.on('sectionStart', (data) => {
        console.log("🔄 Section Started:", data.section.sectionInfo);
    });

    docGen.on('sectionFileDataLoaded', (data) => {
        console.log("📁 File Data Loaded for Section:", data.index);
    });

    docGen.on('sectionSearchStart', (data) => {
        console.log("🔍 Search Started for Section:", data.index, "Queries:", data.queries?.length || 0);
    });

    docGen.on('sectionVisualStart', (data) => {
        console.log("🎨 Visualization Started for Section:", data.index, "Count:", data.num);
    });

    docGen.on('sectionContentStart', (data) => {
        console.log("✍️ Content Generation Started for Section:", data.index);
    });

    docGen.on('sectionComplete', (data) => {
        console.log("✅ Section Completed:", data.index);
    });

    docGen.on('sectionError', (data) => {
        console.error("❌ Section Error:", data.index, data.error);
    });

    docGen.on('sectionSearchComplete', (data) => {
        console.log("🔍 Search Completed for Section:", data.index, "Results:", data.results?.length || 0);
    });

    docGen.on('sectionVisualComplete', (data) => {
        console.log("🎨 Visualization Completed for Section:", data.index, "Paths:", data.visualPaths?.length || 0);
    });

    docGen.on('sectionContentComplete', (data) => {
        console.log("✍️ Content Generation Completed for Section:", data.index);
    });

    docGen.on('documentFileNameGenerated', (data) => {
        console.log("📝 File Name Generated:", data.fileName);
    });

    docGen.on('pdfCompilationStart', (data) => {
        console.log("🖨️ PDF Compilation Started:", data.texFilePath);
    });

    docGen.on('pdfCompilationSuccess', (data) => {
        console.log("✅ PDF Compilation Success:", data.pdfFilePath);
    });

    docGen.on('pdfCompilationError', (data) => {
        console.error("❌ PDF Compilation Error:", data.error);
    });

    docGen.on('documentUploaded', (data) => {
        console.log("☁️ Document Uploaded:", data.fileName);
    });

    docGen.on('documentComplete', (data) => {
        console.log("🎉 Document Generation Complete!");
        console.log("📄 Final Result:", {
            documentId: data.id,
            bucketPath: data.bucketPath,
            pdfFilePath: data.pdfFilePath,
            fileName: data.fileName
        });
    });

    docGen.on('cleanupFiles', (data) => {
        console.log("🧹 Cleanup Files:", data.length, "files");
    });

    try {
        console.log("🧪 Test 1: Basic Document Generation");
        const result = await docGen.generate({
            pages: 1,
            coverPage: {
                isCreativeCoverPage: true,
                title: "Stock Market Analysis 2025",
                themeColorCode: "blue"
            },
            completeGoal: "Generate a comprehensive 1-page document on stock market analysis for 2025"
        });

        console.log("🧪 Test Results:");
        console.log("- Success:", result.success);
        console.log("- Document ID:", result.documentId);
        console.log("- Pages:", result.pages);
        console.log("- Sections Generated:", result.sections?.length || 0);
        console.log("- Status:", result.status);

        if (result.success) {
            console.log("✅ All tests passed!");
        } else {
            console.log("❌ Test failed:", result.error);
        }

    } catch (error) {
        console.error("💥 Test Suite Error:", error);
        console.error("Stack:", error.stack);
    }

    console.log("🏁 DocumentGenerator Testing Suite Completed");
})();