import apiClient from './client';

export const ordersAPI = {
    // Create a new order
    createOrder: async (orderData) => {
        const response = await apiClient.post('/api/orders', orderData);
        return response.data;
    },

    // Get orders (buyer or all)
    getOrders: async (params = {}) => {
        const response = await apiClient.get('/api/orders', { params });
        return response.data;
    },

    // Get farmer's orders
    getFarmerOrders: async (farmerId) => {
        const response = await apiClient.get(`/api/orders/farmer/${farmerId}`);
        return response.data;
    },

    // Cancel an order
    cancelOrder: async (orderId) => {
        const response = await apiClient.patch(`/api/orders/${orderId}/cancel`);
        return response.data;
    },

    // Confirm an order (farmer only)
    confirmOrder: async (orderId, farmerId) => {
        const response = await apiClient.patch(`/api/orders/${orderId}/confirm`, null, {
            params: { farmer_id: farmerId },
        });
        return response.data;
    },

    // Mark order as delivered (farmer only)
    markDelivered: async (orderId, farmerId) => {
        const response = await apiClient.patch(`/api/orders/${orderId}/delivered`, null, {
            params: { farmer_id: farmerId },
        });
        return response.data;
    },
};
