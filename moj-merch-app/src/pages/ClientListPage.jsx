// src/pages/ClientListPage.jsx
import React, { useEffect, useState } from 'react';
import clientService from '/src/services/clientService.js'; // Zakładam, że masz ten serwis
import brandService from '/src/services/brandService.js';   // Potrzebujemy też tego serwisu
import FormModal from '../components/FormModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const ClientListPage = () => {
    const { user: loggedInUser } = useAuth();

    // --- STANY ---
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // --- FORMULARZ ---
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        initialBrandName: '' // <--- Nowe pole: Pierwsza marka dodawana razem z klientem
    });

    // ==================================================================
    // 1. POBIERANIE DANYCH
    // ==================================================================
    const fetchClients = async () => {
        try {
            setLoading(true);
            const data = await clientService.getAll();
            setClients(data);
        } catch (err) {
            console.error(err);
            setError('Nie udało się pobrać klientów.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClients();
    }, []);

    // ==================================================================
    // 2. OBSŁUGA FORMULARZA
    // ==================================================================
    const handleOpenModal = () => setIsModalOpen(true);
    
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({ name: '', email: '', initialBrandName: '' });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // --- TU DZIEJE SIĘ MAGIA "QUICK CREATE" ---
    const handleSaveClient = async () => {
        if (!formData.name) {
            alert("Nazwa klienta jest wymagana.");
            return;
        }

        try {
            // KROK 1: Tworzymy Klienta
            const newClient = await clientService.create({
                name: formData.name,
                email: formData.email
            });

            // KROK 2: Jeśli użytkownik wpisał markę, tworzymy ją od razu
            if (formData.initialBrandName) {
                await brandService.create({
                    name: formData.initialBrandName, // Nazwa z formularza
                    client_id: newClient.id          // ID nowo utworzonego klienta
                });
            }

            // KROK 3: Odświeżamy całą listę z serwera
            // (Robimy fetch, żeby pobrać klienta WRAZ z jego nową marką w strukturze zagnieżdżonej)
            await fetchClients();
            
            handleCloseModal();
        } catch (err) {
            console.error(err);
            alert("Błąd podczas zapisywania klienta.");
        }
    };

    const handleDeleteClient = async (id) => {
        if (!window.confirm("Usunięcie klienta usunie też jego marki. Kontynuować?")) return;
        try {
            await clientService.delete(id);
            setClients(clients.filter(c => c.id !== id));
        } catch (err) {
            alert("Nie udało się usunąć klienta.");
        }
    };

    // --- RENDEROWANIE ---
    if (loading) return <div style={{ padding: '20px' }}>Ładowanie...</div>;
    if (error) return <div style={{ padding: '20px', color: 'red' }}>{error}</div>;

    const inputStyle = { width: '100%', padding: '8px', marginBottom: '10px', boxSizing: 'border-box' };

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>Baza Klientów</h2>
                {loggedInUser.role === 'Admin' && (
                    <button onClick={handleOpenModal} style={{ background: 'green', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                        + Dodaj Klienta
                    </button>
                )}
            </div>

            <table border="1" cellPadding="10" style={{ borderCollapse: 'collapse', width: '100%' }}>
                <thead style={{ backgroundColor: '#f4f4f4' }}>
                    <tr>
                        <th>ID</th>
                        <th>Nazwa Klienta (Firma)</th>
                        <th>Email</th>
                        <th>Przypisane Marki</th> {/* <--- NOWA KOLUMNA */}
                        {loggedInUser.role === 'Admin' && <th>Akcje</th>}
                    </tr>
                </thead>
                <tbody>
                    {clients.map((client) => (
                        <tr key={client.id}>
                            <td>{client.id}</td>
                            <td><strong>{client.name}</strong></td>
                            <td>{client.email || '-'}</td>
                            
                            {/* Wyświetlanie marek po przecinku */}
                            <td>
                                {client.brands && client.brands.length > 0 ? (
                                    client.brands.map(brand => (
                                        <span key={brand.id} style={{
                                            display: 'inline-block',
                                            backgroundColor: '#e9ecef',
                                            padding: '2px 6px',
                                            borderRadius: '4px',
                                            marginRight: '5px',
                                            fontSize: '12px'
                                        }}>
                                            {brand.name}
                                        </span>
                                    ))
                                ) : (
                                    <span style={{ color: '#999', fontStyle: 'italic' }}>Brak marek</span>
                                )}
                            </td>

                            {loggedInUser.role === 'Admin' && (
                                <td style={{ textAlign: 'center' }}>
                                    <button 
                                        onClick={() => handleDeleteClient(client.id)} 
                                        style={{background: '#dc3545', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer'}}
                                    >
                                        Usuń
                                    </button>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* MODAL */}
            <FormModal isOpen={isModalOpen} onClose={handleCloseModal} onSave={handleSaveClient} title="Nowy Klient">
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    
                    <label>Nazwa Firmy *</label>
                    <input name="name" value={formData.name} onChange={handleInputChange} style={inputStyle} placeholder="np. Coca-Cola HBC" />

                    <label>Email kontaktowy</label>
                    <input name="email" value={formData.email} onChange={handleInputChange} style={inputStyle} />

                    <hr style={{ width: '100%', margin: '15px 0', border: '0', borderTop: '1px solid #ccc' }} />
                    
                    <label style={{ fontWeight: 'bold', color: '#007bff' }}>+ Dodaj pierwszą markę (Opcjonalne)</label>
                    <p style={{ fontSize: '12px', color: '#666', marginTop: '0' }}>Możesz od razu stworzyć markę dla tego klienta.</p>
                    <input 
                        name="initialBrandName" 
                        value={formData.initialBrandName} 
                        onChange={handleInputChange} 
                        style={inputStyle} 
                        placeholder="np. Fanta (zostanie przypisana do tego klienta)" 
                    />

                </div>
            </FormModal>
        </div>
    );
};

export default ClientListPage;