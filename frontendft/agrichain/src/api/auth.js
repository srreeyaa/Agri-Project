import apiClient from './client';

export const authAPI = {
    // Login with user_id
    login: async (userId) => {
        const response = await apiClient.post('/api/auth', { user_id: userId });
        return response.data;
    },
};
