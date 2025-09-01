import { snapshotAndUpload } from "../../src/services/amendments/modules/snapshotAndUpload.js";

// Example usage:
(async () => {
    try {
        const res = await snapshotAndUpload(
            "./forms/f1040x.pdf",   // local PDF
            2,                      // Page N
            "snapshots/f1040x-page1.png" // path in Supabase bucket
        );
        console.log("Uploaded:", res);
    } catch (err) {
        console.error(err);
    }
})();