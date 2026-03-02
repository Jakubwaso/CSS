import api from '../api/axios';

const brandService = {
    getAll: async () => {
        const response = await api.get('/brands/');
        return response.data;
    }
};
export default brandService;