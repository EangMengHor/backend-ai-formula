class apiError {
    constructor(
        statuscode,
        message = "Something went wrong !",
        errors = [],
        stack = ""
    ) {
        this.statuscode = statuscode;
        this.message = message;
        this.errors = errors;
        this.data = null;
        this.success = false;

        if (stack) {
            this.stack = stack;
        } else {
            this.stack = new Error().stack;
        }
    }
}

export { apiError };
