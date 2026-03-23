


executeUnconditionalTriggerCore(body)
    .then(result => {
        console.log("Unconditional trigger execution completed:", result);
    })
    .catch(error => {
        console.error("Failed to execute unconditional trigger:", error);
    });
