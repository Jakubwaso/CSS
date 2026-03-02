// src/pages/LocationListPage.jsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import locationService from '/src/services/locationService.js'; 
import brandService from '/src/services/brandService.js';
import regionService from '../services/regionService.js'; 
import chainService from '../services/chainService.js'; 
import FormModal from '../components/FormModal.jsx';

const LocationListPage = () => {
    const [locations, setLocations] = useState([]);
    const [brands, setBrands] = useState([]);
    const [regions, setRegions] = useState([]);
    const [chains, setChains] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    const { user: loggedInUser } = useAuth();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        address: '',
        city: '',
        brand_id: '',
        region_id: '',
        chain_id: '' 
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                // Pobieramy 4 rzeczy naraz
                const [locs, brs, regs, chs] = await Promise.all([
                    locationService.getAll(),
                    brandService.getAll(),
                    regionService.getAll(),
                    chainService.getAll() 
                ]);

                setLocations(locs);
                setBrands(brs);
                setRegions(regs);
                setChains(chs);
            } catch (err) {
                console.error("Błąd:", err);
                setError('Nie udało się pobrać danych.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleOpenModal = () => setIsModalOpen(true);
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({ name: '', address: '', city: '', brand_id: '', region_id: '', chain_id: '' });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSaveLocation = async () => {
        if (!formData.name || !formData.brand_id) {
            alert("Nazwa i Marka są wymagane!");
            return;
        }

        try {
            const dataToSend = {
                ...formData,
                brand_id: parseInt(formData.brand_id),
                region_id: formData.region_id ? parseInt(formData.region_id) : null,
                chain_id: formData.chain_id ? parseInt(formData.chain_id) : null
            };

            const newLocation = await locationService.create(dataToSend);
            
            // Optymistyczna aktualizacja UI
            const selectedBrand = brands.find(b => b.id === dataToSend.brand_id);
            const selectedRegion = regions.find(r => r.id === dataToSend.region_id);
            const selectedChain = chains.find(c => c.id === dataToSend.chain_id);
            
            const locationForTable = { 
                ...newLocation, 
                brand: selectedBrand,
                region: selectedRegion,
                chain: selectedChain
            };

            setLocations([...locations, locationForTable]);
            handleCloseModal();
        } catch (err) {
            alert("Błąd podczas dodawania lokalizacji.");
        }
    };

    const handleDeleteLocation = async (id) => {
        if (!window.confirm("Usunąć?")) return;
        try {
            await locationService.delete(id);
            setLocations(locations.filter(l => l.id !== id));
        } catch (err) {
            alert("Błąd usuwania.");
        }
    };

    if (loading) return <div>Ładowanie...</div>;
    if (error) return <div style={{color:'red'}}>{error}</div>;
    
    const inputStyle = { width: '100%', padding: '8px', marginBottom: '10px', boxSizing: 'border-box' };

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>Baza Lokalizacji</h2>
                {loggedInUser && loggedInUser.role === 'Admin' && (
                    <button onClick={handleOpenModal} style={{ background: 'green', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>+ Dodaj Lokalizację</button>
                )}
            </div>

            <table border="1" cellPadding="10" style={{ borderCollapse: 'collapse', width: '100%' }}>
                <thead style={{ backgroundColor: '#f4f4f4' }}>
                    <tr>
                        <th>Nazwa Punktu</th>
                        <th>Sieć</th> 
                        <th>Miasto / Adres</th>
                        <th>Marka (Szafa)</th>
                        <th>Region</th>
                        {loggedInUser.role === 'Admin' && <th>Akcje</th>}
                    </tr>
                </thead>
                <tbody>
                    {locations.map((loc) => (
                        <tr key={loc.id}>
                            <td><strong>{loc.name}</strong></td>
                            
                         
                            <td>{loc.chain ? loc.chain.name : '-'}</td>
                            
                            <td>{loc.city}, {loc.address}</td>
                            <td>{loc.brand?.name}</td>
                            <td>{loc.region?.name || '-'}</td>

                            {loggedInUser.role === 'Admin' && (
                                <td style={{textAlign: 'center'}}>
                                    <button onClick={() => handleDeleteLocation(loc.id)} style={{background: '#dc3545', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer'}}>Usuń</button>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>

            <FormModal isOpen={isModalOpen} onClose={handleCloseModal} onSave={handleSaveLocation} title="Nowa Lokalizacja">
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label>Nazwa Punktu *</label>
                    <input name="name" value={formData.name} onChange={handleInputChange} style={inputStyle} />
                    
                    
                    <label>Sieć Handlowa</label>
                    <select name="chain_id" value={formData.chain_id} onChange={handleInputChange} style={inputStyle}>
                        <option value="">-- Wybierz Sieć --</option>
                        {chains.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>

                    <label>Miasto</label>
                    <input name="city" value={formData.city} onChange={handleInputChange} style={inputStyle} />
                    <label>Ulica</label>
                    <input name="address" value={formData.address} onChange={handleInputChange} style={inputStyle} />
                    
                    <label>Marka (Szafa) *</label>
                    <select name="brand_id" value={formData.brand_id} onChange={handleInputChange} style={inputStyle}>
                        <option value="">-- Wybierz Markę --</option>
                        {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>

                    <label>Region</label>
                    <select name="region_id" value={formData.region_id} onChange={handleInputChange} style={inputStyle}>
                        <option value="">-- Wybierz Region --</option>
                        {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                    </select>
                </div>
            </FormModal>
        </div>
    );
};

export default LocationListPage;