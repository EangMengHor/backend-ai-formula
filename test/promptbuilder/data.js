(async () => {
    try {
        const { deleteUserPrompt } = await import('file:///c:/Users/Admin/job1/new/backend/src/db/services/promptBuilder/deleteUserPrompt.js');
        const { getUserPrompt } = await import('file:///c:/Users/Admin/job1/new/backend/src/db/services/promptBuilder/getUserPrompts.js');
        const { storePrompt } = await import('file:///c:/Users/Admin/job1/new/backend/src/db/services/promptBuilder/storePrompt.js');
        console.log('All functions imported successfully');
        // Try to call deleteUserPrompt with dummy data
        try {
            await deleteUserPrompt({ userId: 'test', id: 'test' });
        } catch (e) {
            console.log('deleteUserPrompt threw as expected:', e.message);
        }
        // Similarly for others
        try {
            await getUserPrompt('test');
        } catch (e) {
            console.log('getUserPrompt threw as expected:', e.message);
        }
        try {
            await storePrompt({ prompt: 'test', jsonData: {}, userId: 'test' });
        } catch (e) {
            console.log('storePrompt threw as expected:', e.message);
        }
        console.log('All functions called and handled errors properly');
    } catch (e) {
        console.log('Import failed:', e.message);
    }
})();
