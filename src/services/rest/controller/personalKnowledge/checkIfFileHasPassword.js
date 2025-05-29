import { PDFDocument } from "pdf-lib";

/**
 * Checks if an uploaded file is password protected
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const checkIfFileHasPassword = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file provided",
      });
    }

    const fileBuffer = req.file.buffer;
    const fileType = req.file.originalname.split(".").pop().toLowerCase();

    let result;
    switch (fileType) {
      case "pdf":
        result = await checkPdfPassword(fileBuffer);
        break;
      case "docx":
      case "xlsx":
      case "pptx":
        result = await checkOfficePassword(fileBuffer, fileType);
        break;
      default:
        result = {
          isPasswordProtected: false,
          fileType: fileType,
          message: "Password check not implemented for this file type",
        };
    }

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error in checkIfFileHasPassword:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to check file password protection",
      error: error.message,
    });
  }
};

/**
 * Checks if a PDF file is password protected
 * @param {Buffer} fileBuffer - The PDF file buffer
 * @returns {Promise<{isPasswordProtected: boolean, fileType: string}>}
 */
async function checkPdfPassword(fileBuffer) {
  try {
    let isEncrypted = false;

    try {
      // First try to load without a password
      const pdfDoc = await PDFDocument.load(fileBuffer, {
        ignoreEncryption: false,
      });

      // If we can load it without a password, it's not encrypted
      isEncrypted = false;
    } catch (loadError) {
      console.log("Initial load error:", loadError);
      // If we get an error about password/encryption, try with ignoreEncryption
      try {
        const pdfDoc = await PDFDocument.load(fileBuffer, {
          ignoreEncryption: true,
        });
        isEncrypted = pdfDoc.isEncrypted;
      } catch (error) {
        console.log("Error checking encryption:", error);
        // If we can't even check with ignoreEncryption, something is wrong
        throw new Error("Invalid or corrupted PDF file");
      }
    }

    return {
      isPasswordProtected: isEncrypted,
      fileType: "pdf",
    };
  } catch (error) {
    console.error("Error checking PDF password:", error);
    throw error;
  }
}

/**
 * Checks if an Office file is password protected
 * @param {Buffer} fileBuffer - The Office file buffer
 * @param {string} fileType - The file extension
 * @returns {Promise<{isPasswordProtected: boolean, fileType: string}>}
 */
async function checkOfficePassword(fileBuffer, fileType) {
  try {
    const content = fileBuffer.toString("hex").toLowerCase();

    const encryptionMarkers = [
      "encryptedpackage",
      "encryption",
      "passwordprotect",
    ];

    const isEncrypted = encryptionMarkers.some((marker) =>
      content.includes(marker.toLowerCase())
    );

    return {
      isPasswordProtected: isEncrypted,
      fileType: fileType,
    };
  } catch (error) {
    console.error(`Error checking Office file password:`, error);
    throw error;
  }
}
