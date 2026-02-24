import apiClient from './client';

export const listingsAPI = {
    // Get all listings or filter by region/farmer
    getListings: async (params = {}) => {
        const response = await apiClient.get('/api/listings', { params });
        return response.data;
    },

    // Create a new listing
    createListing: async (listingData) => {
        const response = await apiClient.post('/api/listings', listingData);
        return response.data;
    },

    // Update listing quantity
    updateQuantity: async (listingId, availableQty) => {
        const response = await apiClient.patch(`/api/listings/${listingId}/qty`, {
            available_qty: availableQty,
        });
        return response.data;
    },

    // Deactivate a listing
    deactivateListing: async (listingId) => {
        const response = await apiClient.patch(`/api/listings/${listingId}/deactivate`);
        return response.data;
    },
};
