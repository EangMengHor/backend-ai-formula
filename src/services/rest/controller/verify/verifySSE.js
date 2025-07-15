export class VerifySSE {

    constructor({
        res: res,
        sessionId: sessionId,
    }) {
        this.res = res;
        this.sessionId = sessionId;
        this.isClosed = false;
    }
    async send(event, data) {
        if (this.res.writableEnded || this.isClosed) {
            return;
        }
        const jsonData = JSON.stringify(data);
        this.res.write(`event: ${event}\ndata: ${jsonData}\n\n`);
    }

    async starterEvent(event) {
        this.send('verify-starterEvent', { event })
    }

    async sentPlain(text) {
        this.send('verify-plain', { text });
    }

    async startingIndex(index) {
        this.send('verify-startingIndex', { index });
    }

    async finishEventId(eventId) {
        this.send('verify-completeEventId', { id: eventId });
    }
}