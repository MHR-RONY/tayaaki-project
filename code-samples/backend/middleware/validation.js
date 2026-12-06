// Demonstrates: express-validator chains with one shared result checker, including async uniqueness checks
// and Bangladesh phone-number normalisation.
// Copied from the production source with only this header added. Not runnable on its own: the models, config and services around it are private.

const { body, param, query, validationResult } = require('express-validator');
const AppError = require('../utils/AppError');
const User = require('../models/User');

// Check validation results
const checkValidation = (req, res, next) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) {
		const errorMessages = errors.array().map(error => error.msg);
		return next(new AppError(errorMessages.join('. '), 400));
	}
	next();
};

// User registration validation
const validateRegister = [
	body('firstName')
		.notEmpty()
		.withMessage('First name is required')
		.isLength({ min: 2, max: 50 })
		.withMessage('First name must be between 2 and 50 characters')
		.matches(/^[a-zA-Z\s]+$/)
		.withMessage('First name must contain only letters and spaces'),

	body('lastName')
		.notEmpty()
		.withMessage('Last name is required')
		.isLength({ min: 2, max: 50 })
		.withMessage('Last name must be between 2 and 50 characters')
		.matches(/^[a-zA-Z\s]+$/)
		.withMessage('Last name must contain only letters and spaces'),

	body('email')
		.isEmail()
		.withMessage('Please provide a valid email')
		.normalizeEmail()
		.custom(async (value) => {
			const existingUser = await User.findOne({ email: value.toLowerCase() });
			if (existingUser) {
				throw new Error('Email is already registered');
			}
			return true;
		}),

	body('phone')
		.notEmpty()
		.withMessage('Phone number is required')
		.isMobilePhone()
		.withMessage('Please provide a valid phone number')
		.custom(async (value, { req }) => {
			// Process phone number - remove leading 0 for Bangladesh numbers (+880)
			let processedPhone = value.trim();
			if (processedPhone.startsWith('+880') && processedPhone.charAt(4) === '0') {
				processedPhone = '+880' + processedPhone.substring(5);
			}

			// Store the processed phone in req.body for use in controller
			req.body.processedPhone = processedPhone;

			const existingUser = await User.findOne({ phone: processedPhone });
			if (existingUser) {
				throw new Error('Phone number is already registered');
			}
			return true;
		}),

	body('password')
		.isLength({ min: 6 })
		.withMessage('Password must be at least 6 characters long')
		.matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
		.withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),

	body('confirmPassword')
		.custom((value, { req }) => {
			if (value !== req.body.password) {
				throw new Error('Password confirmation does not match password');
			}
			return true;
		}),

	checkValidation
];

// User login validation
const validateLogin = [
	body('email')
		.isEmail()
		.withMessage('Please provide a valid email')
		.normalizeEmail(),

	body('password')
		.notEmpty()
		.withMessage('Password is required'),

	checkValidation
];

// Product creation validation
const validateProduct = [
	body('name')
		.notEmpty()
		.withMessage('Product name is required')
		.isLength({ min: 2, max: 200 })
		.withMessage('Product name must be between 2 and 200 characters'),

	body('description')
		.notEmpty()
		.withMessage('Product description is required')
		.isLength({ min: 10, max: 2000 })
		.withMessage('Description must be between 10 and 2000 characters'),

	body('price')
		.isFloat({ min: 0 })
		.withMessage('Price must be a positive number'),

	body('salePrice')
		.optional()
		.isFloat({ min: 0 })
		.withMessage('Sale price must be a positive number')
		.custom((value, { req }) => {
			// Only validate if both price and salePrice are provided
			if (value && req.body.price) {
				const salePrice = parseFloat(value);
				const regularPrice = parseFloat(req.body.price);

				if (salePrice >= regularPrice) {
					throw new Error('Sale price must be less than regular price');
				}
			}
			return true;
		}),

	body('category')
		.notEmpty()
		.withMessage('Category is required')
		.isMongoId()
		.withMessage('Invalid category ID'),

	body('sku')
		.notEmpty()
		.withMessage('SKU is required')
		.isLength({ min: 3, max: 50 })
		.withMessage('SKU must be between 3 and 50 characters'),

	checkValidation
];

// Product update validation (more lenient - fields are optional)
const validateProductUpdate = [
	body('name')
		.optional()
		.isLength({ min: 2, max: 200 })
		.withMessage('Product name must be between 2 and 200 characters'),

	body('description')
		.optional()
		.isLength({ min: 10, max: 2000 })
		.withMessage('Description must be between 10 and 2000 characters'),

	body('price')
		.optional()
		.isFloat({ min: 0 })
		.withMessage('Price must be a positive number'),

	body('salePrice')
		.optional()
		.isFloat({ min: 0 })
		.withMessage('Sale price must be a positive number')
		.custom((value, { req }) => {
			// Only validate if both price and salePrice are provided
			if (value && req.body.price) {
				const salePrice = parseFloat(value);
				const regularPrice = parseFloat(req.body.price);

				if (salePrice >= regularPrice) {
					throw new Error('Sale price must be less than regular price');
				}
			}
			return true;
		}),

	body('category')
		.optional()
		.isMongoId()
		.withMessage('Invalid category ID'),

	body('sku')
		.optional()
		.isLength({ min: 3, max: 50 })
		.withMessage('SKU must be between 3 and 50 characters'),

	checkValidation
];

// Category validation
const validateCategory = [
	body('name')
		.notEmpty()
		.withMessage('Category name is required')
		.isLength({ min: 2, max: 50 })
		.withMessage('Category name must be between 2 and 50 characters'),

	body('description')
		.optional()
		.isLength({ max: 500 })
		.withMessage('Description cannot exceed 500 characters'),

	body('parentCategory')
		.optional()
		.isMongoId()
		.withMessage('Invalid parent category ID'),

	checkValidation
];

// Review validation
const validateReview = [
	body('rating')
		.isInt({ min: 1, max: 5 })
		.withMessage('Rating must be between 1 and 5'),

	body('comment')
		.notEmpty()
		.withMessage('Review comment is required')
		.isLength({ min: 10, max: 1000 })
		.withMessage('Comment must be between 10 and 1000 characters'),

	body('product')
		.isMongoId()
		.withMessage('Invalid product ID'),

	body('order')
		.isMongoId()
		.withMessage('Invalid order ID'),

	checkValidation
];

// Address validation
const validateAddress = [
	body('street')
		.notEmpty()
		.withMessage('Street address is required')
		.isLength({ min: 5, max: 200 })
		.withMessage('Street address must be between 5 and 200 characters'),

	body('city')
		.notEmpty()
		.withMessage('City is required')
		.isLength({ min: 2, max: 100 })
		.withMessage('City must be between 2 and 100 characters'),

	body('state')
		.notEmpty()
		.withMessage('State is required')
		.isLength({ min: 2, max: 100 })
		.withMessage('State must be between 2 and 100 characters'),

	body('zipCode')
		.notEmpty()
		.withMessage('ZIP code is required')
		.matches(/^\d{5}(-\d{4})?$/)
		.withMessage('Please provide a valid ZIP code'),

	body('country')
		.notEmpty()
		.withMessage('Country is required'),

	checkValidation
];

// Order validation
const validateOrder = [
	body('items')
		.isArray({ min: 1 })
		.withMessage('Order must contain at least one item'),

	body('items.*.product')
		.isMongoId()
		.withMessage('Invalid product ID'),

	body('items.*.quantity')
		.isInt({ min: 1 })
		.withMessage('Quantity must be at least 1'),

	body('shippingAddress')
		.notEmpty()
		.withMessage('Shipping address is required'),

	body('payment.method')
		.isIn(['credit_card', 'debit_card', 'paypal', 'stripe', 'cash_on_delivery'])
		.withMessage('Invalid payment method'),

	checkValidation
];

// Parameter validation helpers
const validateObjectId = (paramName) => [
	param(paramName)
		.isMongoId()
		.withMessage(`Invalid ${paramName}`),
	checkValidation
];

const validatePagination = [
	query('page')
		.optional()
		.isInt({ min: 1 })
		.withMessage('Page must be a positive integer'),

	query('limit')
		.optional()
		.isInt({ min: 1, max: 100 })
		.withMessage('Limit must be between 1 and 100'),

	checkValidation
];

module.exports = {
	validateRegister,
	validateLogin,
	validateProduct,
	validateProductUpdate,
	validateCategory,
	validateReview,
	validateAddress,
	validateOrder,
	validateObjectId,
	validatePagination,
	checkValidation
};
