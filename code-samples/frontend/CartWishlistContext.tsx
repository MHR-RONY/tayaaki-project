// Demonstrates: cart and wishlist counters shared through one context, skipped on admin routes and while signed out.
// Copied from the production source with only this header added.

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { wishlistAPI } from './wishlistAPI';
import { cartAPI } from './cartAPI';
import { useAuth } from './AuthContext';

interface CartWishlistContextType {
	wishlistCount: number;
	cartCount: number;
	refreshWishlistCount: () => Promise<void>;
	refreshCartCount: () => Promise<void>;
	refreshAll: () => Promise<void>;
}

const CartWishlistContext = createContext<CartWishlistContextType | undefined>(undefined);

export const CartWishlistProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
	const [wishlistCount, setWishlistCount] = useState(0);
	const [cartCount, setCartCount] = useState(0);
	const { isAuthenticated, isLoading } = useAuth();
	const location = useLocation();

	// Check if current route is an admin route
	const isAdminRoute = location.pathname.startsWith('/admin');

	const refreshWishlistCount = async () => {
		// Skip API calls on admin routes
		if (isAdminRoute || !isAuthenticated) {
			setWishlistCount(0);
			return;
		}

		try {
			const response = await wishlistAPI.getWishlist();
			// Handle both implemented and placeholder responses
			const count = response?.data?.count || response?.data?.wishlist?.length || 0;
			setWishlistCount(count);
		} catch (error) {
			// Only log error if it's not an authentication issue
			const err = error as any;
			if (err?.message !== 'Unauthorized' && err?.status !== 401) {
				console.error('Error fetching wishlist count:', error);
			}
			setWishlistCount(0);
		}
	};

	const refreshCartCount = async () => {
		// Skip API calls on admin routes
		if (isAdminRoute || !isAuthenticated) {
			setCartCount(0);
			return;
		}

		try {
			const response = await cartAPI.getCart();
			// Handle both implemented and placeholder responses
			const count = response?.data?.totalItems || response?.data?.items?.length || 0;
			setCartCount(count);
		} catch (error) {
			// Only log error if it's not an authentication issue
			const err = error as any;
			if (err?.message !== 'Unauthorized' && err?.status !== 401) {
				console.error('Error fetching cart count:', error);
			}
			setCartCount(0);
		}
	};

	const refreshAll = async () => {
		await Promise.all([refreshWishlistCount(), refreshCartCount()]);
	};

	// Fetch counts when authentication status changes
	useEffect(() => {
		// Skip fetching on admin routes or while auth is loading
		if (isLoading || isAdminRoute) {
			return;
		}

		const fetchCounts = async () => {
			await Promise.all([refreshWishlistCount(), refreshCartCount()]);
		};
		fetchCounts();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isAuthenticated, isLoading, isAdminRoute]);

	return (
		<CartWishlistContext.Provider
			value={{
				wishlistCount,
				cartCount,
				refreshWishlistCount,
				refreshCartCount,
				refreshAll,
			}}
		>
			{children}
		</CartWishlistContext.Provider>
	);
};

export const useCartWishlist = () => {
	const context = useContext(CartWishlistContext);
	if (context === undefined) {
		throw new Error('useCartWishlist must be used within a CartWishlistProvider');
	}
	return context;
};
