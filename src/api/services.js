import api from './axiosConfig';

export const eventService = {
    getAllEvents: async () => {
        const response = await api.get('/events');
        return response.data;
    },
    // NEW FUNCTION HERE
    addEvent: async (eventData) => {
        const response = await api.post('/events', eventData);
        return response.data;
    },
    deleteEvent: async (eventId) => {
        const response = await api.delete(`/admin/events/${eventId}`);
        return response.data;
    },
    updateEvent: async (eventId, eventData) => {
        const response = await api.put(`/admin/events/${eventId}`, eventData);
        return response.data;
    }
};

export const authService = {
    register: async (userData) => {
        const response = await api.post('/auth/signup', userData);
        return response.data;
    },
    login: async (credentials) => {
        const response = await api.post('/auth/login', credentials);
        return response.data;
    },
    // NEW FUNCTION
    updateProfile: async (userId, userData) => {
        const response = await api.put(`/users/${userId}`, userData);
        return response.data;
    }
};

// --- NEW BOOKING SERVICE ---
export const bookingService = {
    bookEvent: async (bookingData) => {
        // bookingData = { userId: 123, eventId: 456 }
        const response = await api.post('/bookings', bookingData);
        return response.data;
    },
    getMyBookings: async (userId) => {
        const response = await api.get(`/bookings/${userId}`);
        return response.data;
    },
    // NEW FUNCTION
    cancelBooking: async (bookingId) => {
        const response = await api.delete(`/bookings/${bookingId}`);
        return response.data;
    }
};

// --- ADMIN SERVICE ---
export const adminService = {
    getAllUsers: async () => {
        try {
            const response = await api.get('/admin/users');
            return response.data;
        } catch (error) {
            if (error.response) {
                // Server responded with error status
                throw new Error(error.response.data?.message || `Server error: ${error.response.status}`);
            } else if (error.request) {
                // Request made but no response (backend might be down)
                throw new Error('Cannot connect to server. Please make sure the backend is running on http://localhost:3000');
            } else {
                throw new Error(error.message || 'Failed to fetch users');
            }
        }
    },
    getAllBookings: async () => {
        try {
            const response = await api.get('/admin/bookings');
            return response.data;
        } catch (error) {
            if (error.response) {
                throw new Error(error.response.data?.message || `Server error: ${error.response.status}`);
            } else if (error.request) {
                throw new Error('Cannot connect to server. Please make sure the backend is running on http://localhost:3000');
            } else {
                throw new Error(error.message || 'Failed to fetch bookings');
            }
        }
    },
    deleteUser: async (userId) => {
        try {
            const response = await api.delete(`/admin/users/${userId}`);
            return response.data;
        } catch (error) {
            if (error.response) {
                throw new Error(error.response.data?.message || `Server error: ${error.response.status}`);
            } else if (error.request) {
                throw new Error('Cannot connect to server. Please make sure the backend is running on http://localhost:3000');
            } else {
                throw new Error(error.message || 'Failed to delete user');
            }
        }
    }
};