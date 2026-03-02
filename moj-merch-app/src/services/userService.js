// src/services/userService.js
import api from '../api/axios';

const userService = {
  // Pobierz listę wszystkich użytkowników
  getAll: async () => {
    // Nasz interceptor automatycznie doda token admina do nagłówka
    const response = await api.get('/users/');
    return response.data;
  },

  // W przyszłości tutaj dodamy np.:
  // delete: async (id) => { ... },
  // update: async (id, data) => { ... }
};

export default userService;