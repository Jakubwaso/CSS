// src/pages/LoginPage.jsx
import React, { useState } from 'react';
// 1. Importujemy hooka do nawigacji, żeby przekierować po sukcesie
import { useNavigate } from 'react-router-dom';
// 2. Importujemy naszą funkcję login z kontekstu
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  // Lokalne stany formularza
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(''); // Do wyświetlania błędów (np. "Złe hasło")
  const [isSubmitting, setIsSubmitting] = useState(false); // Do blokowania przycisku podczas wysyłki

  const { login } = useAuth(); // Pobieramy funkcję login z naszego AuthContext
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); // Zapobiega przeładowaniu strony
    setError(''); // Czyścimy stare błędy
    setIsSubmitting(true); // Blokujemy przycisk

    // 3. Wywołujemy funkcję login z AuthContext
    // Ta funkcja (którą napisaliśmy wcześniej) zrobi strzał do API,
    // pobierze token, zapisze go i pobierze dane usera.
    const result = await login(email, password);

    if (result.success) {
      // 4. SUKCES! Przekierowujemy na stronę główną (Dashboard)
      // App.jsx wykryje zmianę usera i wyświetli odpowiednie menu.
      navigate('/');
    } else {
      // 5. PORAŻKA. Wyświetlamy błąd zwrócony z AuthContext
      setError(result.error);
      setIsSubmitting(false); // Odblokowujemy przycisk
    }
  };

  // Proste style inline dla wycentrowania formularza
  const styles = {
    container: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      backgroundColor: '#f4f7f6',
    },
    formBox: {
      padding: '40px',
      borderRadius: '8px',
      backgroundColor: 'white',
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
      width: '100%',
      maxWidth: '400px',
      textAlign: 'center',
    },
    input: {
      width: '100%',
      padding: '12px',
      marginBottom: '15px',
      border: '1px solid #ccc',
      borderRadius: '4px',
      boxSizing: 'border-box', 
    },
    button: {
      width: '100%',
      padding: '12px',
      border: 'none',
      borderRadius: '4px',
      backgroundColor: isSubmitting ? '#ccc' : '#007bff', // Szary jak wysyła, niebieski normalnie
      color: 'white',
      fontSize: '16px',
      fontWeight: 'bold',
      cursor: isSubmitting ? 'not-allowed' : 'pointer',
    },
    error: {
      color: 'red',
      marginBottom: '15px',
      backgroundColor: '#ffe6e6',
      padding: '10px',
      borderRadius: '4px',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.formBox}>
        <h2 style={{ marginBottom: '25px', color: '#333' }}>Zaloguj się do Systemu</h2>
        
        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div>
            <input
              type="email"
              placeholder="Adres Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={styles.input}
              disabled={isSubmitting}
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Hasło"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={styles.input}
              disabled={isSubmitting}
            />
          </div>
          <button type="submit" style={styles.button} disabled={isSubmitting}>
            {isSubmitting ? 'Logowanie...' : 'Zaloguj się'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;