// src/services/projectService.js
import api from '../api/axios';

const projectService = {
    // 1. Pobierz wszystkie projekty
    getAll: async () => {
        const response = await api.get('/projects/');
        return response.data;
    },

    // 2. Pobierz JEDEN projekt (To naprawia Twój błąd!)
    // Wcześniej mogło to się nazywać getById
    get: async (id) => {
        const response = await api.get(`/projects/${id}`);
        return response.data;
    },

    // 3. Utwórz projekt
    create: async (projectData) => {
        const response = await api.post('/projects/', projectData);
        return response.data;
    },

    // 4. Usuń projekt
    delete: async (id) => {
        const response = await api.delete(`/projects/${id}`);
        return response.data;
    },
    
    
    // NOWA METODA:
    uploadPhoto: async (taskId, formData) => {
        const response = await axios.post(`/tasks/${taskId}/upload-photo/`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data', // Ważne dla plików
            },
        });
        return response.data;
    }





};

export default projectService;