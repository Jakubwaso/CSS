// src/App.jsx
import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import ProjectListPage from './pages/ProjectListPage.jsx';
import LocationListPage from './pages/LocationListPage.jsx';
import ProjectDetailsPage from './pages/ProjectDetailsPage.jsx';
import UserListPage from './pages/UserListPage.jsx';
import ClientListPage from './pages/ClientListPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import MyTasksPage from './pages/MyTasksPage.jsx';
import SchedulePage from './pages/SchedulePage.jsx';
import { useAuth } from './context/AuthContext.jsx';
// 1. NOWY IMPORT: Musimy zaimportować stronę logowania!
import LoginPage from './pages/LoginPage.jsx';


function App() {
  // 2. ZMIANA: Pobieramy z AuthContext nie tylko 'user', ale też prawdziwy stan 'loading'
  const { user, loading } = useAuth();

  // ==================================================================
  // STAN 1: Prawdziwe ładowanie (sprawdzanie tokena na starcie)
  // ==================================================================
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: '24px', color: 'gray' }}>
        Weryfikacja sesji...
      </div>
    );
  }

  // ==================================================================
  // STAN 2: Gość (Załadowano, ale nikt nie jest zalogowany)
  // ==================================================================
  // Jeśli loading się skończył, a user nadal jest null, pokazujemy LOGOWANIE.
  if (!user) {
    return <LoginPage />;
  }

  // ==================================================================
  // STAN 3: Zalogowany (Główna aplikacja)
  // ==================================================================
  // Jeśli kod dotarł tutaj, to znaczy że loading=false I user istnieje.
  // Możemy bezpiecznie wyświetlić nawigację i korzystać z user.role.
  return (
    <div style={{ padding: '20px' }}>
      <nav style={{ marginBottom: '20px', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>

        {user.role === 'Admin' && (
          <>
            <Link to="/projekty" style={{ marginRight: '40px' }}>Projekty</Link>
            <Link to="/lokalizacje" style={{ marginRight: '40px' }}>Zadania</Link>
            <Link to="/klienci" style={{ marginRight: '40px' }}>Klienci</Link>
            <Link to="/osoby" style={{ marginRight: '40px' }}>Osoby</Link>
            <Link to="/raporty" style={{ marginRight: '10px', fontWeight: 'bold', color: '#007bff' }}>Raporty</Link>
            <Link to="/harmonogram" style={{ marginRight: '10px', fontWeight: 'bold', color: '#007bff' }}>Harmonogram</Link>
          </>
        )}

        {user.role === 'Monter' && (
          <Link to="/moje-zadania" style={{ marginRight: '40px' }}>Moje Zadania</Link>
        )}
      </nav>

      <Routes>
        {user.role === 'Admin' && (
          <>
            <Route path="/" element={<ProjectListPage />} />
            <Route path="/projekty" element={<ProjectListPage />} />
            <Route path="/lokalizacje" element={<LocationListPage />} />
            <Route path="/osoby" element={<UserListPage />} />
            <Route path="/klienci" element={<ClientListPage />} />
            <Route path="/raporty" element={<ReportsPage />} />
            <Route path="/harmonogram" element={<SchedulePage />} />
            <Route path= "/Szczegóły" element={<ProjectDetailsPage/>}/>
            <Route path="/projekty/:id" element={<ProjectDetailsPage />} />
          </>
        )}

        {user.role === 'Monter' && (
          <>
            <Route path="/" element={<MyTasksPage />} />
            <Route path="/moje-zadania" element={<MyTasksPage />} />
          </>
        )}

        <Route path="*" element={<h2>404: Strony nie znaleziono (Brak uprawnień?)</h2>} />
      </Routes>
    </div>
  );
}

export default App;

