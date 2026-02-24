import apiClient from './client';

export const produceAPI = {
    // Get all produce
    getAllProduce: async () => {
        const response = await apiClient.get('/api/produce');
        return response.data;
    },
};
