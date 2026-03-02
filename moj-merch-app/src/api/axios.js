// src/api/axios.js
import axios from 'axios';


console.log("Adres API z .env.local:", import.meta.env.VITE_API_URL);
// 1. Tworzymy instancję axiosa.
// To jest nasz "kurier", który zna adres bazy i domyślne ustawienia.
const api = axios.create({
    // Pobieramy adres backendu ze zmiennej środowiskowej, którą stworzyliśmy w KROKU 1.
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// ============================================
// MAGIA: INTERCEPTOR (Przechwytywacz Żądań)
// ============================================
// To jest funkcja, która uruchamia się AUTOMATYCZNIE
// tuż przed tym, jak jakiekolwiek żądanie opuści aplikację.
api.interceptors.request.use(
    (config) => {
        // 1. Sprawdzamy, czy mamy token w "sejfie" przeglądarki (localStorage)
        const token = localStorage.getItem('token');
        
        // 2. Jeśli token istnieje...
        if (token) {
            // ...to dodajemy go do nagłówka "Authorization".
            // To jest moment pokazania "przepustki" strażnikowi na backendzie.
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        
        // 3. Puszczamy żądanie w dalszą drogę.
        return config;
    },
    (error) => {
        // Obsługa błędów przed wysłaniem (rzadkie)
        return Promise.reject(error);
    }
);

// Eksportujemy naszego skonfigurowanego "kuriera"
export default api;