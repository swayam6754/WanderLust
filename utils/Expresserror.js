
class Expresserror extends Error {
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
        this.name = 'Expresserror';
        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = Expresserror;
