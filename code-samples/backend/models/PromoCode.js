// Demonstrates: a promo code that validates itself: date window, total and per-user usage limits, minimum order,
// category and product targeting, exclusions, and a capped discount that never exceeds the cart.
// Copied from the production source with only this header added. Not runnable on its own: the models, config and services around it are private.

const mongoose = require('mongoose');

const promoCodeSchema = new mongoose.Schema({
	code: {
		type: String,
		required: [true, 'Promo code is required'],
		unique: true,
		uppercase: true,
		trim: true,
		minlength: [3, 'Code must be at least 3 characters'],
		maxlength: [20, 'Code must be less than 20 characters']
	},
	description: {
		type: String,
		required: [true, 'Description is required'],
		trim: true
	},
	bannerText: {
		type: String,
		trim: true,
		default: '',
		maxlength: [200, 'Banner text must be less than 200 characters']
	},
	showBanner: {
		type: Boolean,
		default: false
	},
	discountType: {
		type: String,
		enum: ['percentage', 'fixed'],
		required: [true, 'Discount type is required']
	},
	discountValue: {
		type: Number,
		required: [true, 'Discount value is required'],
		min: [0, 'Discount value cannot be negative']
	},
	minOrderAmount: {
		type: Number,
		default: 0,
		min: [0, 'Minimum order amount cannot be negative']
	},
	maxDiscountAmount: {
		type: Number, // For percentage discounts, cap the max discount
		default: null
	},
	startDate: {
		type: Date,
		required: [true, 'Start date is required']
	},
	endDate: {
		type: Date,
		required: [true, 'End date is required']
	},
	usageLimit: {
		type: Number, // Total number of times code can be used
		default: null // null = unlimited
	},
	usageCount: {
		type: Number,
		default: 0
	},
	userUsageLimit: {
		type: Number, // How many times one user can use this code
		default: 1
	},
	usedBy: [{
		user: {
			type: mongoose.Schema.ObjectId,
			ref: 'User'
		},
		usageCount: {
			type: Number,
			default: 1
		},
		lastUsed: {
			type: Date,
			default: Date.now
		}
	}],
	firstTimeUsersOnly: {
		type: Boolean,
		default: false
	},
	applicableCategories: [{
		type: mongoose.Schema.ObjectId,
		ref: 'Category'
	}],
	applicableProducts: [{
		type: mongoose.Schema.ObjectId,
		ref: 'Product'
	}],
	excludedProducts: [{
		type: mongoose.Schema.ObjectId,
		ref: 'Product'
	}],
	isActive: {
		type: Boolean,
		default: true
	},
	createdBy: {
		type: mongoose.Schema.ObjectId,
		ref: 'User',
		required: true
	}
}, {
	timestamps: true
});

// Indexes (code already has unique index from schema definition)
promoCodeSchema.index({ isActive: 1 });
promoCodeSchema.index({ startDate: 1, endDate: 1 });

// Virtual to check if code is valid
promoCodeSchema.virtual('isValid').get(function () {
	const now = new Date();
	return this.isActive &&
		now >= this.startDate &&
		now <= this.endDate &&
		(this.usageLimit === null || this.usageCount < this.usageLimit);
});

// Method to check if user can use this code
promoCodeSchema.methods.canUserUse = function (userId) {
	const userUsage = this.usedBy.find(u => u.user.toString() === userId.toString());

	if (!userUsage) {
		return true; // User hasn't used this code yet
	}

	return userUsage.usageCount < this.userUsageLimit;
};

// Method to validate promo code
promoCodeSchema.methods.validatePromoCode = function (userId, cartTotal, cartItems = []) {
	const now = new Date();

	// Check if active
	if (!this.isActive) {
		return { valid: false, message: 'This promo code is no longer active' };
	}

	// Check date range
	if (now < this.startDate) {
		return { valid: false, message: 'This promo code is not yet active' };
	}

	if (now > this.endDate) {
		return { valid: false, message: 'This promo code has expired' };
	}

	// Check usage limit
	if (this.usageLimit !== null && this.usageCount >= this.usageLimit) {
		return { valid: false, message: 'This promo code has reached its usage limit' };
	}

	// Check user usage limit
	if (!this.canUserUse(userId)) {
		return { valid: false, message: 'You have already used this promo code the maximum number of times' };
	}

	// Check minimum order amount
	if (cartTotal < this.minOrderAmount) {
		return { valid: false, message: `Minimum order amount of ₹${this.minOrderAmount} required` };
	}

	// Check applicable categories/products if specified
	if (this.applicableCategories.length > 0 || this.applicableProducts.length > 0) {
		const hasApplicableItem = cartItems.some(item => {
			if (this.applicableProducts.length > 0) {
				return this.applicableProducts.some(p => p.toString() === item.product._id.toString());
			}
			if (this.applicableCategories.length > 0) {
				return this.applicableCategories.some(c => c.toString() === item.product.category.toString());
			}
			return false;
		});

		if (!hasApplicableItem) {
			return { valid: false, message: 'This promo code is not applicable to items in your cart' };
		}
	}

	// Check excluded products
	if (this.excludedProducts.length > 0) {
		const hasExcludedItem = cartItems.some(item =>
			this.excludedProducts.some(p => p.toString() === item.product._id.toString())
		);

		if (hasExcludedItem) {
			return { valid: false, message: 'This promo code cannot be applied to some items in your cart' };
		}
	}

	return { valid: true, message: 'Promo code is valid' };
};

// Method to calculate discount
promoCodeSchema.methods.calculateDiscount = function (cartTotal) {
	let discount = 0;

	if (this.discountType === 'percentage') {
		discount = (cartTotal * this.discountValue) / 100;

		// Apply max discount cap if set
		if (this.maxDiscountAmount && discount > this.maxDiscountAmount) {
			discount = this.maxDiscountAmount;
		}
	} else {
		discount = this.discountValue;
	}

	// Ensure discount doesn't exceed cart total
	discount = Math.min(discount, cartTotal);

	return Math.round(discount * 100) / 100; // Round to 2 decimal places
};

// Method to mark as used by a user
promoCodeSchema.methods.markAsUsed = async function (userId) {
	const userUsage = this.usedBy.find(u => u.user.toString() === userId.toString());

	if (userUsage) {
		userUsage.usageCount += 1;
		userUsage.lastUsed = new Date();
	} else {
		this.usedBy.push({
			user: userId,
			usageCount: 1,
			lastUsed: new Date()
		});
	}

	this.usageCount += 1;

	await this.save();
};

const PromoCode = mongoose.model('PromoCode', promoCodeSchema);

module.exports = PromoCode;
