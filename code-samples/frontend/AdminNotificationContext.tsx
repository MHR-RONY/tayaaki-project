// Demonstrates: admin badges for new orders and payments: 30 second polling, counts kept in localStorage,
// and cleanup of the interval on unmount.
// Copied from the production source with only this header added.

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getOrderStats } from '@/services/orderAPI';

interface AdminNotificationContextType {
	unreadOrders: number;
	unreadPayments: number;
	setUnreadOrders: (count: number) => void;
	setUnreadPayments: (count: number) => void;
	markOrdersAsRead: () => void;
	markPaymentsAsRead: () => void;
	refreshNotifications: () => Promise<void>;
}

const AdminNotificationContext = createContext<AdminNotificationContextType | undefined>(undefined);

export const useAdminNotifications = () => {
	const context = useContext(AdminNotificationContext);
	if (!context) {
		throw new Error('useAdminNotifications must be used within AdminNotificationProvider');
	}
	return context;
};

interface AdminNotificationProviderProps {
	children: ReactNode;
}

export const AdminNotificationProvider = ({ children }: AdminNotificationProviderProps) => {
	const [unreadOrders, setUnreadOrders] = useState<number>(() => {
		const stored = localStorage.getItem('admin_unread_orders');
		return stored ? parseInt(stored, 10) : 0;
	});

	const [unreadPayments, setUnreadPayments] = useState<number>(() => {
		const stored = localStorage.getItem('admin_unread_payments');
		return stored ? parseInt(stored, 10) : 0;
	});

	const [lastOrderCount, setLastOrderCount] = useState<number>(() => {
		const stored = localStorage.getItem('admin_last_order_count');
		return stored ? parseInt(stored, 10) : 0;
	});

	// Save to localStorage whenever counts change
	useEffect(() => {
		localStorage.setItem('admin_unread_orders', unreadOrders.toString());
	}, [unreadOrders]);

	useEffect(() => {
		localStorage.setItem('admin_unread_payments', unreadPayments.toString());
	}, [unreadPayments]);

	useEffect(() => {
		localStorage.setItem('admin_last_order_count', lastOrderCount.toString());
	}, [lastOrderCount]);

	const refreshNotifications = async () => {
		try {
			const response = await getOrderStats();
			const stats = response.stats;
			const currentTotalOrders = stats.totalOrders;

			// Calculate new orders since last check
			if (lastOrderCount > 0 && currentTotalOrders > lastOrderCount) {
				const newOrders = currentTotalOrders - lastOrderCount;
				setUnreadOrders(prev => prev + newOrders);

				// Count new pending payments (orders with pending payment status)
				const newPendingPayments = stats.pendingOrders;
				setUnreadPayments(newPendingPayments);
			} else if (lastOrderCount === 0) {
				// First time - set pending orders as unread
				setUnreadOrders(stats.pendingOrders);
				setUnreadPayments(stats.pendingOrders);
			}

			setLastOrderCount(currentTotalOrders);
		} catch (error) {
			console.error('Failed to refresh notifications:', error);
		}
	};

	const markOrdersAsRead = () => {
		setUnreadOrders(0);
		localStorage.setItem('admin_unread_orders', '0');
	};

	const markPaymentsAsRead = () => {
		setUnreadPayments(0);
		localStorage.setItem('admin_unread_payments', '0');
	};

	// Poll for new orders every 30 seconds
	useEffect(() => {
		refreshNotifications();
		const interval = setInterval(refreshNotifications, 30000);
		return () => clearInterval(interval);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [lastOrderCount]);

	return (
		<AdminNotificationContext.Provider
			value={{
				unreadOrders,
				unreadPayments,
				setUnreadOrders,
				setUnreadPayments,
				markOrdersAsRead,
				markPaymentsAsRead,
				refreshNotifications,
			}}
		>
			{children}
		</AdminNotificationContext.Provider>
	);
};
