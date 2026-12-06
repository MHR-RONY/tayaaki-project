// Demonstrates: async handler wrapper so controllers need no try/catch.
// Copied from the production source with only this header added. Not runnable on its own: the models, config and services around it are private.

module.exports = (fn) => {
	return (req, res, next) => {
		fn(req, res, next).catch(next);
	};
};
