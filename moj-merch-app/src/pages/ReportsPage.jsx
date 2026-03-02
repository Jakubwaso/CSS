import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { dbProjects, dbProjectAssignments } from '../data/data.js';
import { 
    getClient, 
    getWorkAssignment, 
    getLocation, 
    getBrand,
    getRegionForLocation 
} from '../utils/dataHelpers.js';

const ReportsPage = () => {
    const { user: loggedInUser } = useAuth();
    const [selectedProjectId, setSelectedProjectId] = useState('');

    if (loggedInUser.role !== 'Admin') {
        return <h2 style={{color: 'red'}}>Brak uprawnień do przeglądania tej strony.</h2>;
    }

    // 2. Logika zbierania danych do raportu
    const reportData = useMemo(() => {
        if (!selectedProjectId) return [];

        // Znajdź wszystkie przypisania (które teraz zawierają dane wykonawcze!)
        const projectAssignments = dbProjectAssignments.filter(pa => pa.projectId === selectedProjectId);

        const data = projectAssignments.map(pa => {
            const work = getWorkAssignment(pa.workAssignmentId);
            if (!work) return null;
            
            const location = getLocation(work.locationId);
            const brand = getBrand(work.brandId);
            const client = getClient(work.clientId);
            const region = location ? getRegionForLocation(location.id) : null;

            // ZMIANA: Dodajemy pola wykonawcze do obiektu raportu
            return {
                locationName: location?.name || 'Brak danych',
                address: location?.address || '-',
                region: region?.name || '-',
                brand: brand?.name || '-',
                client: client?.name || '-',
                // Nowe pola:
                status: pa.status || 'Nieznany',
                photoBefore: pa.photoBefore || 'Brak zdjęcia',
                photoAfter: pa.photoAfter || 'Brak zdjęcia',
                wasRebuild: pa.wasRebuild ? 'TAK' : 'NIE',
                notes: pa.notes || ''
            };
        }).filter(row => row !== null);

        return data;
    }, [selectedProjectId]);

    const selectedProjectInfo = dbProjects.find(p => p.id === selectedProjectId);


    // 3. Funkcja Generująca i Pobierająca plik CSV
    const downloadCSV = () => {
        if (reportData.length === 0) {
            alert("Brak danych do pobrania.");
            return;
        }

        // Rozszerzone nagłówki kolumn w pliku CSV
        const headers = [
            "Nazwa Lokalizacji", "Adres", "Region", "Marka (Zadanie)", "Klient",
            "Status", "Zdjęcie Przed (Plik)", "Zdjęcie Po (Plik)", "Przebudowa", "Uwagi"
        ];
        
        // Mapowanie nowych pól do wierszy CSV
        const csvRows = [
            headers.join(','),
            ...reportData.map(row => [
                `"${row.locationName}"`,
                `"${row.address}"`,
                `"${row.region}"`,
                `"${row.brand}"`,
                `"${row.client}"`,
                `"${row.status}"`,
                `"${row.photoBefore}"`,
                `"${row.photoAfter}"`,
                `"${row.wasRebuild}"`,
                `"${row.notes.replace(/"/g, '""')}"` // Zabezpieczenie cudzysłowów w uwagach
            ].join(','))
        ].join('\n');

        const blob = new Blob(["\uFEFF" + csvRows], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `Raport_PELNY_${selectedProjectInfo.name.replace(/\s+/g, '_')}_${Date.now()}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };


    return (
        <div style={{ padding: '20px' }}>
            <h2>Generator Raportów</h2>
            <p>Wybierz projekt, aby wygenerować pełny raport wykonania.</p>
            <hr />

            <div style={{ marginBottom: '30px', padding: '20px', background: '#f9f9f9', borderRadius: '8px' }}>
                <label htmlFor="projectSelect" style={{ fontWeight: 'bold', marginRight: '10px' }}>
                    Wybierz Projekt:
                </label>
                <select 
                    id="projectSelect"
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    style={{ padding: '8px', width: '300px', marginRight: '20px' }}
                >
                    <option value="">-- Wybierz z listy --</option>
                    {dbProjects.map(proj => (
                        <option key={proj.id} value={proj.id}>
                            {proj.name} (Klient: {getClient(proj.clientId)?.name})
                        </option>
                    ))}
                </select>

                <button 
                    onClick={downloadCSV}
                    disabled={!selectedProjectId || reportData.length === 0}
                    style={{ 
                        padding: '10px 20px', 
                        background: selectedProjectId ? '#007bff' : '#ccc', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '4px',
                        cursor: selectedProjectId ? 'pointer' : 'not-allowed',
                        fontSize: '16px'
                    }}
                >
                    📥 Pobierz Pełny Raport CSV
                </button>
            </div>

            {/* SEKCJA PODGLĄDU DANYCH (Również zaktualizowana o nowe kolumny) */}
            {selectedProjectId && (
                <div style={{ overflowX: 'auto' }}>
                    <h3>Podgląd Raportu: {selectedProjectInfo?.name}</h3>
                    <p>Znaleziono lokalizacji: <strong>{reportData.length}</strong></p>
                    
                    {reportData.length > 0 ? (
                        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px', fontSize: '0.85em', whiteSpace: 'nowrap' }}>
                            <thead>
                                <tr style={{ background: '#e9ecef' }}>
                                    <th style={{ padding: '10px', border: '1px solid #ddd' }}>Lokalizacja</th>
                                    <th style={{ padding: '10px', border: '1px solid #ddd' }}>Region</th>
                                    <th style={{ padding: '10px', border: '1px solid #ddd' }}>Marka</th>
                                    {/* NOWE KOLUMNY W PODGLĄDZIE */}
                                    <th style={{ padding: '10px', border: '1px solid #ddd', background: '#dbeafe' }}>Status</th>
                                    <th style={{ padding: '10px', border: '1px solid #ddd', background: '#dbeafe' }}>Zdjęcie Przed</th>
                                    <th style={{ padding: '10px', border: '1px solid #ddd', background: '#dbeafe' }}>Zdjęcie Po</th>
                                    <th style={{ padding: '10px', border: '1px solid #ddd', background: '#dbeafe' }}>Uwagi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reportData.map((row, index) => (
                                    <tr key={index} style={{ background: index % 2 === 0 ? 'white' : '#f9f9f9' }}>
                                        <td style={{ padding: '8px', border: '1px solid #ddd' }}>{row.locationName}</td>
                                        <td style={{ padding: '8px', border: '1px solid #ddd' }}>{row.region}</td>
                                        <td style={{ padding: '8px', border: '1px solid #ddd' }}>{row.brand}</td>
                                        {/* NOWE DANE W PODGLĄDZIE */}
                                        <td style={{ padding: '8px', border: '1px solid #ddd', fontWeight: 'bold' }}>{row.status}</td>
                                        <td style={{ padding: '8px', border: '1px solid #ddd', fontSize: '0.8em' }}>{row.photoBefore}</td>
                                        <td style={{ padding: '8px', border: '1px solid #ddd', fontSize: '0.8em' }}>{row.photoAfter}</td>
                                        <td style={{ padding: '8px', border: '1px solid #ddd', fontSize: '0.8em', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {row.notes}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p style={{ color: '#888', fontStyle: 'italic' }}>Ten projekt nie ma jeszcze przypisanych żadnych lokalizacji.</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default ReportsPage;