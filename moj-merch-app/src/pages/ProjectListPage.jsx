import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import projectService from '/src/services/projectService.js';
import brandService from '/src/services/brandService.js';
import locationService from '/src/services/locationService.js';
import FormModal from '../components/FormModal.jsx';
import { useNavigate } from 'react-router-dom';

const ProjectListPage = () => {
    const navigate = useNavigate();
    const { user: loggedInUser } = useAuth();

    // --- STANY ---
    const [projects, setProjects] = useState([]);
    const [brands, setBrands] = useState([]);
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // --- FORMULARZ ---
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        status: 'Planowany',
        brand_ids: [],
        location_ids: [],
        custom_fields: [] // <--- Tutaj trzymamy dodatkowe kolumny
    });

    
    // 1. POBIERANIE DANYCH
    
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [pData, bData, lData] = await Promise.all([
                    projectService.getAll(),
                    brandService.getAll(),
                    locationService.getAll()
                ]);
                setProjects(pData);
                setBrands(bData);
                setLocations(lData);
            } catch (err) {
                console.error("Błąd:", err);
                setError('Nie udało się pobrać danych.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    
    // 2. LOGIKA DYNAMICZNYCH PÓL
    
    
    // Dodaj puste pole
    const addCustomField = () => {
        setFormData(prev => ({
            ...prev,
            custom_fields: [...prev.custom_fields, { label: '', type: 'text' }]
        }));
    };

    // Usuń pole
    const removeCustomField = (index) => {
        const newFields = formData.custom_fields.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, custom_fields: newFields }));
    };

    // Edytuj nazwę lub typ pola
    const handleCustomFieldChange = (index, key, value) => {
        const newFields = [...formData.custom_fields];
        newFields[index][key] = value;
        setFormData(prev => ({ ...prev, custom_fields: newFields }));
    };

    
    // 3. LOGIKA FORMULARZA
    
    const handleOpenModal = () => setIsModalOpen(true);
    
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setFormData({ name: '', description: '', status: 'Planowany', brand_ids: [], location_ids: [], custom_fields: [] });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleBrandChange = (brandId) => {
        setFormData(prev => {
            const currentIds = prev.brand_ids;
            if (currentIds.includes(brandId)) {
                // Usuwamy markę i jej lokalizacje
                const brandLocations = locations
                    .filter(loc => loc.brand && loc.brand.id === brandId)
                    .map(loc => loc.id);
                
                return { 
                    ...prev, 
                    brand_ids: currentIds.filter(id => id !== brandId),
                    location_ids: prev.location_ids.filter(lid => !brandLocations.includes(lid))
                };
            } else {
                return { ...prev, brand_ids: [...currentIds, brandId] };
            }
        });
    };

    const handleLocationChange = (locId) => {
        setFormData(prev => {
            const currentIds = prev.location_ids;
            if (currentIds.includes(locId)) {
                return { ...prev, location_ids: currentIds.filter(id => id !== locId) };
            } else {
                return { ...prev, location_ids: [...currentIds, locId] };
            }
        });
    };

    const handleSaveProject = async () => {
        if (!formData.name) {
            alert("Nazwa projektu jest wymagana.");
            return;
        }
        try {
            await projectService.create(formData);
            window.location.reload(); 
        } catch (err) {
            console.error(err);
            alert("Nie udało się dodać projektu.");
        }
    };

    const handleDeleteProject = async (id) => {
        if (!window.confirm("Usunąć?")) return;
        try {
            await projectService.delete(id);
            setProjects(projects.filter(p => p.id !== id));
        } catch (err) {
            alert("Błąd usuwania.");
        }
    };

    // --- RENDEROWANIE ---
    if (loading) return <div>Ładowanie...</div>;
    if (error) return <div style={{ color: 'red' }}>{error}</div>;

    const inputStyle = { width: '100%', padding: '8px', marginBottom: '10px', boxSizing: 'border-box' };

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>Projekty</h2>
                {loggedInUser && loggedInUser.role === 'Admin' && (
                    <button onClick={handleOpenModal} style={{ background: 'green', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                        + Dodaj Projekt
                    </button>
                )}
            </div>

            <table border="1" cellPadding="10" style={{ borderCollapse: 'collapse', width: '100%' }}>
                <thead style={{ backgroundColor: '#f4f4f4' }}>
                    <tr>
                        <th>Nazwa Projektu</th>
                        <th>Opis</th>
                        <th>Status</th>
                        <th>Marki</th>
                        <th>Dodatkowe Pola</th> {/* NOWA KOLUMNA W TABELI */}
                        <th>Lokalizacje</th>
                        <th>Akcje</th>
                    </tr>
                </thead>
                <tbody>
                    {projects.map((project) => (
                        <tr key={project.id}>
                            <td><strong>{project.name}</strong></td>
                            <td>{project.description}</td>
                            <td>{project.status}</td>
                            <td>{project.brands?.map(b => b.name).join(", ")}</td>
                            
                            {/* Wyświetlanie dodatkowych pól */}
                            <td>
                                {project.custom_fields && project.custom_fields.length > 0 ? (
                                    <ul style={{margin: 0, paddingLeft: '20px', fontSize: '12px'}}>
                                        {project.custom_fields.map((field, idx) => (
                                            <li key={idx}>
                                                {field.label} <span style={{color:'gray'}}>({field.type})</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : '-'}
                            </td>

                            <td><span title={project.locations?.map(l => l.name).join("\n")}>{project.locations ? project.locations.length : 0} sklepów</span></td>
                            <td>
                                <button onClick={() => navigate(`/projekty/${project.id}`)} style={{ marginRight: '5px', cursor: 'pointer' }}>Szczegóły</button>
                                {loggedInUser?.role === 'Admin' && (
                                    <button onClick={() => handleDeleteProject(project.id)} style={{background: '#dc3545', color: 'white', border: 'none', padding: '5px', borderRadius: '4px', cursor: 'pointer'}}>Usuń</button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* MODAL */}
            <FormModal isOpen={isModalOpen} onClose={handleCloseModal} onSave={handleSaveProject} title="Nowy Projekt">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div>
                        <label>Nazwa Projektu *</label>
                        <input name="name" value={formData.name} onChange={handleInputChange} style={inputStyle} />
                    </div>

                    <div>
                        <label>Opis</label>
                        <textarea name="description" value={formData.description} onChange={handleInputChange} style={{...inputStyle, height: '60px'}} />
                    </div>

                    {/* --- SEKCJA DODATKOWYCH KOLUMN --- */}
                    <div style={{border: '1px dashed #007bff', padding: '10px', borderRadius: '5px', background: '#f8f9fa'}}>
                        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'10px'}}>
                            <label style={{fontWeight:'bold', color: '#007bff'}}>Dodatkowe Kolumny / Pytania</label>
                            <button type="button" onClick={addCustomField} style={{fontSize:'12px', cursor:'pointer'}}>+ Dodaj pole</button>
                        </div>
                        
                        {formData.custom_fields.map((field, index) => (
                            <div key={index} style={{display: 'flex', gap: '5px', marginBottom: '5px'}}>
                                <input 
                                    placeholder="Nazwa pola (np. Czy jest czysto?)" 
                                    value={field.label} 
                                    onChange={(e) => handleCustomFieldChange(index, 'label', e.target.value)}
                                    style={{flex: 2, padding: '5px'}}
                                />
                                <select 
                                    value={field.type} 
                                    onChange={(e) => handleCustomFieldChange(index, 'type', e.target.value)}
                                    style={{flex: 1, padding: '5px'}}
                                >
                                    <option value="text">Tekst</option>
                                    <option value="checkbox">Tak/Nie</option>
                                    <option value="number">Liczba</option>
                                    <option value="date">Data</option>
                                    <option value="photo">Zdjęcie</option>
                                </select>
                                <button type="button" onClick={() => removeCustomField(index)} style={{color: 'red', border:'none', background:'none', cursor:'pointer'}}>X</button>
                            </div>
                        ))}
                        {formData.custom_fields.length === 0 && <span style={{fontSize:'12px', color:'gray'}}>Brak dodatkowych pól.</span>}
                    </div>

                    {/* --- MARKI I LOKALIZACJE (BEZ ZMIAN) --- */}
                    <div>
                        <label style={{fontWeight: 'bold'}}>1. Wybierz Marki:</label>
                        <div style={{ border: '1px solid #ccc', padding: '10px', maxHeight: '100px', overflowY: 'auto' }}>
                            {brands.map(brand => (
                                <div key={brand.id}>
                                    <input type="checkbox" checked={formData.brand_ids.includes(brand.id)} onChange={() => handleBrandChange(brand.id)} /> {brand.name}
                                </div>
                            ))}
                        </div>
                    </div>

                    {formData.brand_ids.length > 0 && (
                        <div>
                            <label style={{fontWeight: 'bold'}}>2. Wybierz Sklepy:</label>
                            <div style={{ border: '1px solid #ccc', padding: '10px', maxHeight: '150px', overflowY: 'auto' }}>
                                {locations
                                    .filter(loc => loc.brand && formData.brand_ids.includes(loc.brand.id))
                                    .map(loc => (
                                        <div key={loc.id}>
                                            <input type="checkbox" checked={formData.location_ids.includes(loc.id)} onChange={() => handleLocationChange(loc.id)} /> 
                                            <span style={{fontWeight:'bold'}}>{loc.name}</span>
                                        </div>
                                    ))
                                }
                            </div>
                        </div>
                    )}
                </div>
            </FormModal>
        </div>
    );
};

export default ProjectListPage;