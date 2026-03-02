// src/pages/UserListPage.jsx
import React, { useEffect, useState } from 'react';
// POPRAWKA 1: Ścieżka względna zamiast absolutnej
import userService from '/src/services/userService.js';
import regionService from '../services/regionService.js';
import FormModal from '../components/FormModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const UserListPage = () => {
    // --- STANY ---
    const [users, setUsers] = useState([]);
    const [regions, setRegions] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    const { user: loggedInUser } = useAuth();

    // Stan formularza
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: '',
        role: 'Monter',
        region_id: '' 
    });

    
    // 1. POBIERANIE DANYCH
    
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [usersData, regionsData] = await Promise.all([
                    userService.getAll(),
                    regionService.getAll()
                ]);

                setUsers(usersData);
                setRegions(regionsData);
            } catch (err) {
                console.error(err);
                setError('Nie udało się pobrać danych.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    
    // 2. OBSŁUGA FORMULARZA
    
    const handleOpenModal = () => setIsModalOpen(true);
    
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({ email: '', password: '', name: '', role: 'Monter', region_id: '' });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSaveUser = async () => {
        if (!formData.email || !formData.password || !formData.name) {
            alert("Wypełnij wymagane pola (Email, Hasło, Imię).");
            return;
        }

        try {
            const dataToSend = {
                ...formData,
                region_id: formData.region_id ? parseInt(formData.region_id) : null
            };

            const newUser = await userService.create(dataToSend);
            
            const selectedRegion = regions.find(r => r.id === dataToSend.region_id);
            const userWithRegion = { ...newUser, region: selectedRegion };

            setUsers([...users, userWithRegion]);
            handleCloseModal();
        } catch (err) {
            console.error(err);
            alert("Błąd dodawania użytkownika (może email jest zajęty?).");
        }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm("Usunąć tego użytkownika?")) return;
        try {
            await userService.delete(id);
            setUsers(users.filter(u => u.id !== id));
        } catch (err) {
            alert("Nie udało się usunąć użytkownika.");
        }
    };

    // --- RENDEROWANIE ---
    if (loading) return <div style={{ padding: '20px' }}>Ładowanie użytkowników...</div>;
    if (error) return <div style={{ padding: '20px', color: 'red' }}>{error}</div>;

    const inputStyle = { width: '100%', padding: '8px', marginBottom: '10px', boxSizing: 'border-box' };

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>Lista Pracowników</h2>
                {/* POPRAWKA 2: Dodano warunek wyświetlania przycisku tylko dla Admina */}
                {loggedInUser && loggedInUser.role === 'Admin' && (
                    <button onClick={handleOpenModal} style={{ background: 'green', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                        + Dodaj Osobę
                    </button>
                )}
            </div>

            <table border="1" cellPadding="10" style={{ borderCollapse: 'collapse', width: '100%' }}>
                {/* POPRAWKA 3: Dodano brakującą sekcję THEAD */}
                <thead style={{ backgroundColor: '#f4f4f4' }}>
                    <tr>
                        <th>ID</th>
                        <th>Imię i Nazwisko</th>
                        <th>Email</th>
                        <th>Rola</th>
                        <th>Region</th>
                        <th>Akcje</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((u) => (
                        <tr key={u.id}>
                            <td>{u.id}</td>
                            <td><strong>{u.name}</strong></td>
                            <td>{u.email}</td>
                            <td>
                                <span style={{
                                    padding: '4px 8px', 
                                    borderRadius: '4px',
                                    backgroundColor: u.role === 'Admin' ? '#007bff' : '#28a745',
                                    color: 'white',
                                    fontSize: '12px'
                                }}>
                                    {u.role}
                                </span>
                            </td>
                            
                            <td>
                                {u.region ? (
                                    <strong>{u.region.name}</strong>
                                ) : (
                                    <span style={{color: 'gray'}}>- brak -</span>
                                )}
                            </td>

                            <td style={{textAlign: 'center'}}>
                                {loggedInUser && loggedInUser.role === 'Admin' && u.role !== 'Admin' && (
                                    <button 
                                        onClick={() => handleDeleteUser(u.id)} 
                                        style={{background: '#dc3545', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer'}}
                                    >
                                        Usuń
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* MODAL DODAWANIA */}
            <FormModal isOpen={isModalOpen} onClose={handleCloseModal} onSave={handleSaveUser} title="Nowy Pracownik">
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    
                    <label>Email *</label>
                    <input type="email" name="email" value={formData.email} onChange={handleInputChange} style={inputStyle} />

                    <label>Hasło *</label>
                    <input type="password" name="password" value={formData.password} onChange={handleInputChange} style={inputStyle} />

                    <label>Imię i Nazwisko *</label>
                    <input type="text" name="name" value={formData.name} onChange={handleInputChange} style={inputStyle} />

                    <label>Rola</label>
                    <select name="role" value={formData.role} onChange={handleInputChange} style={inputStyle}>
                        <option value="Monter">Monter</option>
                        <option value="Admin">Admin</option>
                    </select>

                    <label>Region</label>
                    <select name="region_id" value={formData.region_id} onChange={handleInputChange} style={inputStyle}>
                        <option value="">-- Brak / Nie dotyczy --</option>
                        {regions.map(region => (
                            <option key={region.id} value={region.id}>{region.name}</option>
                        ))}
                    </select>

                </div>
            </FormModal>
        </div>
    );
};

export default UserListPage;