// Demonstrates: typed wrappers for the Meta Pixel events of a shop funnel (view, add to cart, checkout, purchase).
// The Pixel ID now comes from an environment variable. Otherwise copied from the production source.

// Facebook Pixel tracking utilities

declare global {
	interface Window {
		fbq: any;
		_fbq: any;
	}
}

export const FB_PIXEL_ID = import.meta.env.VITE_FB_PIXEL_ID as string | undefined;

// Track page view
export const trackPageView = () => {
	if (typeof window !== 'undefined' && window.fbq) {
		window.fbq('track', 'PageView');
	}
};

// Track product view
export const trackViewContent = (productData: {
	content_name: string;
	content_category?: string;
	content_ids: string[];
	content_type: string;
	value: number;
	currency: string;
}) => {
	if (typeof window !== 'undefined' && window.fbq) {
		window.fbq('track', 'ViewContent', {
			content_name: productData.content_name,
			content_category: productData.content_category || '',
			content_ids: productData.content_ids,
			content_type: productData.content_type,
			value: productData.value,
			currency: productData.currency,
		});
	}
};

// Track add to cart
export const trackAddToCart = (cartData: {
	content_name: string;
	content_ids: string[];
	content_type: string;
	value: number;
	currency: string;
	quantity?: number;
}) => {
	if (typeof window !== 'undefined' && window.fbq) {
		window.fbq('track', 'AddToCart', {
			content_name: cartData.content_name,
			content_ids: cartData.content_ids,
			content_type: cartData.content_type,
			value: cartData.value,
			currency: cartData.currency,
			num_items: cartData.quantity || 1,
		});
	}
};

// Track sign up / registration
export const trackCompleteRegistration = (userData?: {
	status?: string;
	content_name?: string;
}) => {
	if (typeof window !== 'undefined' && window.fbq) {
		window.fbq('track', 'CompleteRegistration', {
			status: userData?.status || 'completed',
			content_name: userData?.content_name || 'User Registration',
		});
	}
};

// Track purchase
export const trackPurchase = (purchaseData: {
	value: number;
	currency: string;
	content_ids: string[];
	content_type: string;
	num_items: number;
}) => {
	if (typeof window !== 'undefined' && window.fbq) {
		window.fbq('track', 'Purchase', {
			value: purchaseData.value,
			currency: purchaseData.currency,
			content_ids: purchaseData.content_ids,
			content_type: purchaseData.content_type,
			num_items: purchaseData.num_items,
		});
	}
};

// Track search
export const trackSearch = (searchData: {
	search_string: string;
	content_category?: string;
}) => {
	if (typeof window !== 'undefined' && window.fbq) {
		window.fbq('track', 'Search', {
			search_string: searchData.search_string,
			content_category: searchData.content_category || '',
		});
	}
};

// Track wishlist addition
export const trackAddToWishlist = (wishlistData: {
	content_name: string;
	content_ids: string[];
	value: number;
	currency: string;
}) => {
	if (typeof window !== 'undefined' && window.fbq) {
		window.fbq('track', 'AddToWishlist', {
			content_name: wishlistData.content_name,
			content_ids: wishlistData.content_ids,
			value: wishlistData.value,
			currency: wishlistData.currency,
		});
	}
};

// Track lead (newsletter signup)
export const trackLead = (leadData?: {
	content_name?: string;
}) => {
	if (typeof window !== 'undefined' && window.fbq) {
		window.fbq('track', 'Lead', {
			content_name: leadData?.content_name || 'Newsletter Subscription',
		});
	}
};

// Track initiate checkout
export const trackInitiateCheckout = (checkoutData: {
	value: number;
	currency: string;
	content_ids: string[];
	num_items: number;
}) => {
	if (typeof window !== 'undefined' && window.fbq) {
		window.fbq('track', 'InitiateCheckout', {
			value: checkoutData.value,
			currency: checkoutData.currency,
			content_ids: checkoutData.content_ids,
			num_items: checkoutData.num_items,
		});
	}
};
