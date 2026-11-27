
export class IllegalArgumentException extends Error {
    name = "IllegalArgumentException";
    constructor(msg: string, cause?: ErrorOptions) {
        super(msg, cause)
    }
}
