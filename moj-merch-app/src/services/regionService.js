import api from '../api/axios'; // Lub '../services/api' jeśli nie zmieniłeś struktury

const regionService = {
    getAll: async () => {
        const response = await api.get('/regions/');
        return response.data;
    }
};

export default regionService;