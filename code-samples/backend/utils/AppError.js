// Demonstrates: an operational error class that separates expected failures from bugs.
// Copied from the production source with only this header added. Not runnable on its own: the models, config and services around it are private.

class AppError extends Error {
	constructor(message, statusCode) {
		super(message);

		this.statusCode = statusCode;
		this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
		this.isOperational = true;

		Error.captureStackTrace(this, this.constructor);
	}
}

module.exports = AppError;
