// Demonstrates: the admin API layer: one generic call helper with typed responses, empty-body and error handling.
// Copied from the production source with only this header added.

// Admin authentication API utilities

// Dynamic API base URL that works with different ports
const getApiBaseUrl = () => {
	// Use environment variable if available (production)
	if (import.meta.env.VITE_API_URL) {
		return import.meta.env.VITE_API_URL;
	}
	// In development, if we're on a different port, directly call the backend
	if (import.meta.env.DEV) {
		return 'http://localhost:5001/api';
	}
	// Fallback to relative path
	return '/api';
};

const API_BASE_URL = getApiBaseUrl();

interface AdminLoginData {
	email: string;
	password: string;
}

interface AdminUser {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
	role: string;
	isDefaultAdmin: boolean;
}

interface ApiResponse<T = unknown> {
	status: 'success' | 'error';
	message?: string;
	data?: T;
	token?: string;
}

// Generic API call function for admin
async function adminApiCall<T>(
	endpoint: string,
	options: RequestInit = {}
): Promise<ApiResponse<T>> {
	try {
		const response = await fetch(`${API_BASE_URL}${endpoint}`, {
			...options,
			headers: {
				'Content-Type': 'application/json',
				...options.headers,
			},
		});

		// Check if response is empty or not JSON
		const text = await response.text();

		if (!text) {
			throw new Error(`Empty response from server for ${endpoint}`);
		}

		let data;
		try {
			data = JSON.parse(text);
		} catch (parseError) {
			// Only log in development
			if (import.meta.env.DEV) {
				console.error('Failed to parse JSON response:', text);
			}
			throw new Error(`Invalid JSON response: ${text.substring(0, 100)}...`);
		}

		if (!response.ok) {
			throw new Error(data.message || `HTTP error! status: ${response.status}`);
		}

		return data;
	} catch (error) {
		// Only log in development
		if (import.meta.env.DEV) {
			console.error('Admin API call error:', error);
		}
		return {
			status: 'error',
			message: error instanceof Error ? error.message : 'An unknown error occurred',
		};
	}
}

// Admin authentication API
export const adminAuthAPI = {
	// Admin login
	login: async (loginData: AdminLoginData): Promise<ApiResponse<{ user: AdminUser }>> => {
		return adminApiCall('/admin-auth/login', {
			method: 'POST',
			body: JSON.stringify(loginData),
		});
	},

	// Get admin profile
	getProfile: async (token: string): Promise<ApiResponse<{ admin: AdminUser }>> => {
		return adminApiCall('/admin-auth/profile', {
			method: 'GET',
			headers: {
				Authorization: `Bearer ${token}`,
			},
		});
	},

	// Change admin password
	changePassword: async (token: string, passwordData: {
		currentPassword: string;
		password: string;
	}): Promise<ApiResponse<{ admin: AdminUser }>> => {
		return adminApiCall('/admin-auth/change-password', {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify(passwordData),
		});
	},

	// Change admin email
	changeEmail: async (token: string, emailData: {
		newEmail: string;
		currentPassword: string;
	}): Promise<ApiResponse<{ admin: AdminUser }>> => {
		return adminApiCall('/admin-auth/change-email', {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify(emailData),
		});
	},

	// Get admin stats
	getStats: async (token: string): Promise<ApiResponse<{ stats: any }>> => {
		return adminApiCall('/admin-auth/stats', {
			method: 'GET',
			headers: {
				Authorization: `Bearer ${token}`,
			},
		});
	},

	// Logout (clear local storage)
	logout: () => {
		adminTokenManager.removeToken();
		adminUserManager.removeUser();
	},
};

// Admin token management
export const adminTokenManager = {
	setToken: (token: string) => {
		localStorage.setItem('adminAuthToken', token);
	},

	getToken: (): string | null => {
		return localStorage.getItem('adminAuthToken');
	},

	removeToken: () => {
		localStorage.removeItem('adminAuthToken');
	},

	isTokenValid: (token: string): boolean => {
		try {
			const payload = JSON.parse(atob(token.split('.')[1]));
			const currentTime = Date.now() / 1000;
			// Add 5 minute buffer before expiration
			return payload.exp > (currentTime + 300);
		} catch {
			return false;
		}
	},

	// Check if token is about to expire (within 1 hour)
	isTokenExpiringSoon: (token: string): boolean => {
		try {
			const payload = JSON.parse(atob(token.split('.')[1]));
			const currentTime = Date.now() / 1000;
			const oneHour = 3600;
			return payload.exp < (currentTime + oneHour);
		} catch {
			return true;
		}
	},
};

// Admin user data management
export const adminUserManager = {
	setUser: (user: AdminUser) => {
		localStorage.setItem('adminUser', JSON.stringify(user));
	},

	getUser: (): AdminUser | null => {
		const userData = localStorage.getItem('adminUser');
		return userData ? JSON.parse(userData) : null;
	},

	removeUser: () => {
		localStorage.removeItem('adminUser');
	},

	isLoggedIn: (): boolean => {
		const token = adminTokenManager.getToken();
		const user = adminUserManager.getUser();
		return !!(token && user && adminTokenManager.isTokenValid(token) && user.role === 'admin');
	},

	isDefaultAdmin: (): boolean => {
		const user = adminUserManager.getUser();
		return !!(user && user.isDefaultAdmin);
	},
};

// Auto-refresh token if expiring soon
export const checkAndRefreshToken = async (): Promise<boolean> => {
	const token = adminTokenManager.getToken();
	if (!token) return false;

	// If token is expiring soon, try to refresh it
	if (adminTokenManager.isTokenExpiringSoon(token)) {
		try {
			const response = await fetch(`${API_BASE_URL}/admin-auth/refresh`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`,
				},
			});

			if (response.ok) {
				const data = await response.json();
				if (data.token) {
					adminTokenManager.setToken(data.token);
					return true;
				}
			}
		} catch (error) {
			if (import.meta.env.DEV) {
				console.error('Token refresh failed:', error);
			}
			return false;
		}
	}

	return true;
};

// Fetch wrapper that automatically refreshes token if needed
export const authenticatedFetch = async (url: string, options: RequestInit = {}): Promise<Response> => {
	// Check and refresh token before making the request
	await checkAndRefreshToken();

	const token = adminTokenManager.getToken();
	if (!token) {
		throw new Error('No authentication token found');
	}

	// Add authorization header
	const headers = {
		...options.headers,
		'Authorization': `Bearer ${token}`,
	};

	// Make the request
	const response = await fetch(url, { ...options, headers });

	// If we get a 401, try refreshing the token once and retry
	if (response.status === 401) {
		const refreshed = await checkAndRefreshToken();
		if (refreshed) {
			const newToken = adminTokenManager.getToken();
			const retryHeaders = {
				...options.headers,
				'Authorization': `Bearer ${newToken}`,
			};
			return fetch(url, { ...options, headers: retryHeaders });
		}
	}

	return response;
};

export type { AdminUser, AdminLoginData, ApiResponse };
