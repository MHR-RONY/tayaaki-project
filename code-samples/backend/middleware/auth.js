// Demonstrates: JWT protection (header or cookie), deactivated-account and changed-password checks, role guards,
// optional auth, and a sliding-window login rate limit.
// Copied from the production source with only this header added. Not runnable on its own: the models, config and services around it are private.

const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

// Protect routes - verify JWT token
exports.protect = catchAsync(async (req, res, next) => {
	// 1) Get token from header
	let token;
	if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
		token = req.headers.authorization.split(' ')[1];
	} else if (req.cookies.jwt) {
		token = req.cookies.jwt;
	}

	if (!token) {
		return next(new AppError('You are not logged in! Please log in to get access.', 401));
	}

	// 2) Verify token
	let decoded;
	try {
		decoded = jwt.verify(token, process.env.JWT_SECRET);
	} catch (error) {
		if (error.name === 'JsonWebTokenError') {
			return next(new AppError('Invalid token. Please log in again!', 401));
		}
		if (error.name === 'TokenExpiredError') {
			return next(new AppError('Your token has expired! Please log in again.', 401));
		}
		return next(error);
	}

	// 3) Check if user still exists
	const currentUser = await User.findById(decoded.id).select('+password');
	if (!currentUser) {
		return next(new AppError('The user belonging to this token does no longer exist.', 401));
	}

	// 4) Check if user is active
	if (!currentUser.isActive) {
		return next(new AppError('Your account has been deactivated. Please contact support.', 401));
	}

	// 5) Check if user changed password after the token was issued
	if (currentUser.changedPasswordAfter && currentUser.changedPasswordAfter(decoded.iat)) {
		return next(new AppError('User recently changed password! Please log in again.', 401));
	}

	// Grant access to protected route
	req.user = currentUser;
	next();
});

// Authorization - restrict to certain roles
exports.authorize = (...roles) => {
	return (req, res, next) => {
		if (!roles.includes(req.user.role)) {
			return next(new AppError('You do not have permission to perform this action', 403));
		}
		next();
	};
};

// Admin only middleware
exports.admin = (req, res, next) => {
	if (req.user && req.user.role === 'admin') {
		next();
	} else {
		return next(new AppError('Access denied. Admin only.', 403));
	}
};

// Optional authentication - doesn't throw error if no token
exports.optionalAuth = catchAsync(async (req, res, next) => {
	let token;
	if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
		token = req.headers.authorization.split(' ')[1];
	} else if (req.cookies.jwt) {
		token = req.cookies.jwt;
	}

	if (token) {
		try {
			const decoded = jwt.verify(token, process.env.JWT_SECRET);
			const currentUser = await User.findById(decoded.id);

			if (currentUser && currentUser.isActive) {
				req.user = currentUser;
			}
		} catch (error) {
			// Invalid token, but continue without user
			req.user = null;
		}
	}

	next();
});

// Create and send JWT token
const signToken = (id) => {
	return jwt.sign({ id }, process.env.JWT_SECRET, {
		expiresIn: process.env.JWT_EXPIRES_IN,
	});
};

exports.createSendToken = (user, statusCode, res) => {
	const token = signToken(user._id);
	const cookieOptions = {
		expires: new Date(
			Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000
		),
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		sameSite: 'strict'
	};

	res.cookie('jwt', token, cookieOptions);

	// Remove password from output
	user.password = undefined;

	res.status(statusCode).json({
		status: 'success',
		token,
		data: {
			user,
		},
	});
};

// Verify email token
exports.verifyEmailToken = catchAsync(async (req, res, next) => {
	const { token } = req.params;

	if (!token) {
		return next(new AppError('Email verification token is required', 400));
	}

	// Hash token to compare with stored hashed token
	const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

	const user = await User.findOne({
		emailVerificationToken: hashedToken,
		emailVerificationExpire: { $gt: Date.now() },
	});

	if (!user) {
		return next(new AppError('Token is invalid or has expired', 400));
	}

	req.user = user;
	next();
});

// Rate limiting for auth endpoints
exports.authRateLimit = (maxAttempts = 5, windowMs = 15 * 60 * 1000) => {
	const attempts = new Map();

	return (req, res, next) => {
		const key = req.ip + (req.body.email || '');
		const now = Date.now();
		const windowStart = now - windowMs;

		// Clean old attempts
		const userAttempts = attempts.get(key) || [];
		const recentAttempts = userAttempts.filter(attempt => attempt > windowStart);

		if (recentAttempts.length >= maxAttempts) {
			return next(new AppError('Too many login attempts. Please try again later.', 429));
		}

		// Record this attempt
		recentAttempts.push(now);
		attempts.set(key, recentAttempts);

		next();
	};
};
