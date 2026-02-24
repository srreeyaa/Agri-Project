import apiClient from './client';

export const warehouseAPI = {
    // Get warehouses (all, by region, or by owner)
    getWarehouses: async (params = {}) => {
        const response = await apiClient.get('/api/warehouse', { params });
        return response.data;
    },

    // Create a new warehouse
    createWarehouse: async (warehouseData) => {
        const response = await apiClient.post('/api/warehouse', warehouseData);
        return response.data;
    },
};

export const warehouseBookingAPI = {
    // Get warehouse bookings
    getBookings: async (params = {}) => {
        const response = await apiClient.get('/api/warehouseBooking', { params });
        return response.data;
    },

    // Create a new booking
    createBooking: async (bookingData) => {
        const response = await apiClient.post('/api/warehouseBooking', bookingData);
        return response.data;
    },
};
