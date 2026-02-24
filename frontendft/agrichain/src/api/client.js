import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

// Request interceptor
apiClient.interceptors.request.use(
    (config) => {
        // Add any auth tokens here if needed in the future
        const user = localStorage.getItem('user');
        if (user) {
            const userData = JSON.parse(user);
            config.headers['X-User-ID'] = userData.id;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
apiClient.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        // Handle errors globally
        if (error.response) {
            // Server responded with error
            const message = error.response.data?.error || 'An error occurred';
            console.error('API Error:', message);

            // Handle specific status codes
            if (error.response.status === 401) {
                // Unauthorized - clear user data
                localStorage.removeItem('user');
                window.location.href = '/login';
            }
        } else if (error.request) {
            // Request made but no response
            console.error('Network Error:', error.request);
        } else {
            // Something else happened
            console.error('Error:', error.message);
        }

        return Promise.reject(error);
    }
);

export default apiClient;
