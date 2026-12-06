// Demonstrates: order creation: sequential order numbers, duplicate transaction-ID check, stock check and decrement,
// colour-matched line images, first-order address save, cart clear, payment record for manual verification,
// and a non-blocking admin email. See the README for the known limits of this version.
// Copied from the production source with only this header added. Not runnable on its own: the models, config and services around it are private.

const catchAsync = require('../utils/catchAsync');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Payment = require('../models/Payment');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { sendNewOrderNotificationToAdmin } = require('../utils/emailService');

// Generate unique order number
const generateOrderNumber = async () => {
	const prefix = 'TN';
	const lastOrder = await Order.findOne().sort({ createdAt: -1 });

	if (!lastOrder) {
		return `${prefix}-001`;
	}

	// Extract number from last order number (e.g., "TN-001" -> 1)
	const lastNumber = parseInt(lastOrder.orderNumber.split('-')[1]);
	const newNumber = (lastNumber + 1).toString().padStart(3, '0');

	return `${prefix}-${newNumber}`;
};

// Create order
exports.createOrder = catchAsync(async (req, res, next) => {
	const {
		customerInfo,
		items,
		paymentInfo,
		pricing,
		notes
	} = req.body;

	// Validate required fields
	if (!customerInfo || !items || !items.length || !paymentInfo || !pricing) {
		return next(new AppError('Missing required order information', 400));
	}

	// Check for duplicate transaction ID if provided
	if (paymentInfo.transactionId && paymentInfo.transactionId.trim() !== '') {
		const existingPayment = await Payment.findOne({
			transactionId: paymentInfo.transactionId.trim()
		});

		if (existingPayment) {
			return next(new AppError(
				'This transaction ID has already been used. Please use a valid transaction ID.',
				400
			));
		}
	}

	// Generate order number
	const orderNumber = await generateOrderNumber();

	// Prepare order items with product validation
	const orderItems = [];
	let calculatedSubtotal = 0;

	for (const item of items) {
		const product = await Product.findById(item.productId);

		if (!product) {
			return next(new AppError(`Product not found: ${item.productId}`, 404));
		}

		// Check stock
		if (product.stock < item.quantity) {
			return next(new AppError(`Insufficient stock for ${product.name}`, 400));
		}

		const itemTotal = item.price * item.quantity;
		calculatedSubtotal += itemTotal;

		// Find the correct image based on color variant
		let imageUrl = item.image; // Use provided image as fallback
		let imageAltText = product.name;

		if (item.color && item.color.name && product.images && product.images.length > 0) {
			// Try to find an image that matches the selected color
			const colorImage = product.images.find(img =>
				img.color && img.color.name &&
				img.color.name.toLowerCase() === item.color.name.toLowerCase()
			);

			if (colorImage) {
				imageUrl = colorImage.url;
				imageAltText = `${product.name} - ${item.color.name}`;
			} else if (!imageUrl && product.images[0]) {
				// If no matching color image found and no image provided, use first image
				imageUrl = product.images[0].url;
			}
		} else if (!imageUrl && product.images && product.images[0]) {
			// If no color specified and no image provided, use first image
			imageUrl = product.images[0].url;
		}

		orderItems.push({
			product: product._id,
			name: product.name,
			sku: product.sku,
			variant: {
				size: item.size,
				color: item.color
			},
			quantity: item.quantity,
			price: item.price,
			total: itemTotal,
			image: {
				url: imageUrl || '/placeholder.svg',
				altText: imageAltText
			}
		});

		// Update product stock
		product.stock -= item.quantity;
		await product.save();
	}

	// Split customer name into first and last name
	const nameParts = customerInfo.fullName.trim().split(' ');
	const firstName = nameParts[0] || 'Customer';
	const lastName = nameParts.slice(1).join(' ') || 'User';

	// Create order
	const order = await Order.create({
		orderNumber,
		user: req.user._id,
		items: orderItems,
		shippingAddress: {
			firstName,
			lastName,
			email: customerInfo.email,
			phone: customerInfo.phone,
			street: customerInfo.address,
			city: customerInfo.city,
			state: customerInfo.city, // Using city as state for now
			zipCode: '0000', // Default zipCode
			country: 'Bangladesh'
		},
		billingAddress: {
			firstName,
			lastName,
			email: customerInfo.email,
			phone: customerInfo.phone,
			street: customerInfo.address,
			city: customerInfo.city,
			state: customerInfo.city,
			zipCode: '0000',
			country: 'Bangladesh'
		},
		payment: {
			method: paymentInfo.method,
			provider: paymentInfo.provider || '',
			transactionId: paymentInfo.transactionId || '',
			screenshot: paymentInfo.screenshot || '',
			accountNumber: paymentInfo.accountNumber || '',
			status: 'pending'
		},
		pricing: {
			subtotal: pricing.subtotal,
			shipping: pricing.shipping,
			tax: pricing.tax || 0,
			discount: pricing.discount || 0,
			total: pricing.total
		},
		status: 'pending',
		notes: {
			customer: notes || '',
			internal: ''
		}
	});

	// Auto-save address for first-time orders
	const user = await User.findById(req.user._id);
	const userOrders = await Order.countDocuments({ user: req.user._id });

	// If this is the user's first order and they have no saved addresses, save the shipping address
	if (userOrders === 1 && user.addresses.length === 0) {
		user.addresses.push({
			type: 'home',
			street: customerInfo.address,
			city: customerInfo.city,
			state: customerInfo.city, // Using city as state
			zipCode: '0000',
			country: 'Bangladesh',
			isDefault: true
		});
		await user.save();
	}

	// Clear user's cart after successful order
	await Cart.findOneAndUpdate(
		{ user: req.user._id },
		{
			$set: {
				items: [],
				totalItems: 0,
				totalAmount: 0,
				discountAmount: 0,
				finalAmount: 0
			},
			$unset: { coupon: '' }
		}
	);

	// Create payment record for manual verification
	const paymentAmount = paymentInfo.method === 'cash-advance'
		? pricing.shipping // For COD, only delivery charge is paid in advance
		: pricing.total; // For online payment, full amount is paid

	// Calculate due amount (for COD: total - shipping, for online: 0)
	const dueAmount = paymentInfo.method === 'cash-advance'
		? pricing.total - pricing.shipping // Customer needs to pay remaining to delivery person
		: 0; // Online payment - nothing due

	const paymentRecord = await Payment.create({
		orderId: order._id,
		orderNumber: order.orderNumber,
		customer: {
			name: customerInfo.fullName,
			email: customerInfo.email,
			phone: customerInfo.phone
		},
		amount: paymentAmount,
		orderTotal: pricing.total,
		dueAmount: dueAmount,
		paymentMethod: paymentInfo.method,
		paymentProvider: paymentInfo.provider,
		transactionId: paymentInfo.transactionId,
		paymentScreenshot: paymentInfo.screenshot || paymentInfo.paymentScreenshot || null,
		status: 'pending', // Admin will manually verify and approve
		gateway: paymentInfo.provider
			? paymentInfo.provider.charAt(0).toUpperCase() + paymentInfo.provider.slice(1)
			: (paymentInfo.method === 'cash-advance' ? 'Cash on Delivery' : 'Manual Payment'),
		notes: paymentInfo.method === 'cash-advance'
			? 'Customer will pay on delivery. Advance delivery charge collected.'
			: 'Payment pending admin verification.'
	});

	// Populate order details
	await order.populate('items.product', 'name slug images');

	// Send new order notification email to admin
	const emailData = {
		orderNumber: order.orderNumber,
		orderDate: order.createdAt,
		status: order.status,
		customer: {
			name: customerInfo.fullName,
			email: customerInfo.email,
			phone: customerInfo.phone,
			address: {
				street: customerInfo.address,
				city: customerInfo.city,
			}
		},
		items: orderItems.map(item => ({
			name: item.name,
			image: item.image?.url || (order.items.find(oi => oi.name === item.name)?.product?.images?.[0]?.url) || '',
			color: item.variant?.color?.name || 'N/A',
			size: item.variant?.size || 'N/A',
			quantity: item.quantity,
			price: item.price,
		})),
		subtotal: pricing.subtotal,
		shipping: pricing.shipping,
		total: pricing.total,
		payment: {
			method: paymentInfo.method === 'cash-advance' ? 'Cash on Delivery' : paymentInfo.method,
			amountPaid: paymentAmount,
			dueAmount: dueAmount
		}
	};

	// Send new order notification email to admin (non-blocking)
	sendNewOrderNotificationToAdmin(emailData)
		.catch(err => console.error('❌ Error sending admin notification:', err));

	res.status(201).json({
		success: true,
		data: order
	});
});

// Get orders
exports.getOrders = catchAsync(async (req, res, next) => {
	const orders = await Order.find({ user: req.user._id })
		.sort({ createdAt: -1 })
		.populate('items.product', 'name slug images');

	res.status(200).json({
		success: true,
		count: orders.length,
		data: orders
	});
});

// Get single order
exports.getOrder = catchAsync(async (req, res, next) => {
	const order = await Order.findOne({
		_id: req.params.orderId,
		user: req.user._id
	}).populate('items.product', 'name slug images');

	if (!order) {
		return next(new AppError('Order not found', 404));
	}

	res.status(200).json({
		success: true,
		data: order
	});
});

// Update order status
exports.updateOrderStatus = catchAsync(async (req, res, next) => {
	res.status(200).json({
		status: 'success',
		message: 'Update order status endpoint - to be implemented'
	});
});

// Cancel order
exports.cancelOrder = catchAsync(async (req, res, next) => {
	res.status(200).json({
		status: 'success',
		message: 'Cancel order endpoint - to be implemented'
	});
});

// Track order
exports.trackOrder = catchAsync(async (req, res, next) => {
	res.status(200).json({
		status: 'success',
		message: 'Track order endpoint - to be implemented'
	});
});

// Get order invoice
exports.getOrderInvoice = catchAsync(async (req, res, next) => {
	res.status(200).json({
		status: 'success',
		message: 'Get order invoice endpoint - to be implemented'
	});
});
