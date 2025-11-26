class apiResponse {
    constructor(statuscode = 200, data = null, message = "Success") {
        this.statuscode = statuscode;
        this.message = message;
        this.data = data;
        this.success = statuscode < 400;
    }
}

export { apiResponse };
