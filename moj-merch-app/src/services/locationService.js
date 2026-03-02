import api from '../api/axios';

const locationService = {
    getAll: async () => {
        const response = await api.get('/locations/');
        return response.data;
    },
    create: async (data) => {
        const response = await api.post('/locations/', data);
        return response.data;
    },
    delete: async (id) => {
        const response = await api.delete(`/locations/${id}`);
        return response.data;
    }
};
export default locationService;