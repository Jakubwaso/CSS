import api from '../api/axios';

const chainService = {
    getAll: async () => {
        const response = await api.get('/chains/');
        return response.data;
    }
};

export default chainService;