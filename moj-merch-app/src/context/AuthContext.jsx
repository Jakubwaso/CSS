// src/context/AuthContext.jsx
import { createContext, useState, useContext, useEffect } from 'react';
// 1. IMPORTUJEMY NASZEGO PROFESJONALNEGO KURIERA (zamiast mockData)
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  // 2. NOWOŚĆ: Stan ładowania.
  // Kiedy aplikacja startuje, musimy chwilę poczekać, żeby sprawdzić,
  // czy użytkownik ma zapisany token. W tym czasie nie chcemy pokazywać ekranu logowania.
  const [loading, setLoading] = useState(true);
  console.log("AuthProvider: Startuje. Loading:", loading);

  // =====================================================
  // EFEKT STARTOWY (Sprawdzanie "Czy byłem zalogowany?")
  // =====================================================
  useEffect(() => {
    const checkLoggedIn = async () => {
      console.log("AuthProvider: Sprawdzam token w localStorage...");
      // A. Szukamy tokena w sejfie przeglądarki
      const token = localStorage.getItem('token');
      console.log("AuthProvider: Znaleziony token:", token);

      if (token) {
        try {
          // B. Jeśli jest token, próbujemy go użyć.
          // Nasz interceptor w axios.js automatycznie doda go do tego zapytania!
          // Pytamy backend: "Kim jestem?"
          const response = await api.get('/users/me');
          
          // C. Sukces! Backend nas rozpoznał. Zapisujemy dane użytkownika.
          setUser(response.data);
        } catch (error) {
          // D. Porażka! Token mógł wygasnąć lub być sfałszowany.
          console.error("Błąd weryfikacji tokena przy starcie:", error);
          // Dla bezpieczeństwa usuwamy wadliwy token.
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      // E. Koniec sprawdzania, możemy pokazać aplikację.
      setLoading(false);
    };

    checkLoggedIn();
  }, []); // Pusta tablica [] oznacza: uruchom tylko raz przy starcie.

  // =====================================================
  // FUNKCJA LOGOWANIA (Prawdziwy strzał do API)
  // =====================================================
  const login = async (email, password) => {
    // WAŻNE TECHNICZNIE:
    // Standard OAuth2, którego używa FastAPI (endpoint /token),
    // WYMAGA przesłania danych jako "formularz" (x-www-form-urlencoded),
    // a NIE jako zwykły JSON.
    // URLSearchParams to wbudowane narzędzie JS do tworzenia takich danych.
    const formData = new URLSearchParams();
    formData.append('username', email); // Backend FastAPI zawsze oczekuje pola 'username'
    formData.append('password', password);

    try {
      // 1. Wysyłamy żądanie o token.
      // Musimy ręcznie ustawić nagłówek Content-Type, żeby nadpisać nasz domyślny JSON.
      const response = await api.post('/token', formData, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      // 2. Sukces! Odbieramy token z odpowiedzi backendu.
      const { access_token } = response.data;

      // 3. Zapisujemy token w bezpiecznym schowku przeglądarki na przyszłość.
      localStorage.setItem('token', access_token);

      // 4. Mamy token, ale nie mamy jeszcze danych użytkownika (imienia, roli).
      // Robimy szybki drugi strzał, żeby je pobrać.
      // (Tutaj już zadziała nasz interceptor z axios.js i doda token automatycznie!)
      const userResponse = await api.get('/users/me');
      
      // 5. Ustawiamy pełne dane użytkownika w stanie aplikacji.
      setUser(userResponse.data);
      
      // Zwracamy sukces, żeby komponent logowania wiedział, że się udało.
      return { success: true };

    } catch (error) {
      // Obsługa błędów (np. złe hasło, serwer nie działa).
      console.error("Błąd logowania:", error.response?.data || error.message);
      
      // Wyciągamy komunikat błędu z backendu (jeśli jest), żeby pokazać go użytkownikowi.
      const errorMessage = error.response?.data?.detail || "Wystąpił błąd logowania.";
      return { success: false, error: errorMessage };
    }
  };

  // =====================================================
  // FUNKCJA WYLOGOWANIA
  // =====================================================
  const logout = () => {
    // Wylogowanie po stronie frontendu to po prostu zapomnienie tokena.
    localStorage.removeItem('token');
    setUser(null);
  };

  // Jeśli system jeszcze sprawdza token przy starcie, wyświetlamy prosty komunikat
  // zamiast ładować całą aplikację. To zapobiega "miganiu" ekranu logowania.
  if (loading) {
    return <div style={{ padding: '20px' }}>Ładowanie systemu...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);