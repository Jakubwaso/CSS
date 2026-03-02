// src/services/clientService.js
import api from '../api/axios';

// Ten plik to "pilot" do obsługi Klientów na backendzie.
// Każda funkcja robi jedną konkretną rzecz.

const clientService = {
  // 1. Pobierz wszystkich klientów (GET)
  getAll: async () => {
    // Dzięki naszemu interceptorowi w axios.js, token leci automatycznie!
    const response = await api.get('/clients/');
    return response.data; // Zwracamy tylko czyste dane (tablicę klientów)
  },

  // 2. Dodaj nowego klienta (POST)
  // Funkcja przyjmuje obiekt z danymi nowego klienta (np. { name: "Coca-Cola" })
  create: async (clientData) => {
    const response = await api.post('/clients/', clientData);
    return response.data; // Zwracamy utworzonego klienta
  },
  
  // W przyszłości dodamy tu:
  // update: async (id, data) => { ... },
  // delete: async (id) => { ... }
};

export default clientService;