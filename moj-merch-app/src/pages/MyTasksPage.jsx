import React, { useMemo } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { dbProjectAssignments } from '../data/data.js';
import { useNavigate } from 'react-router-dom'; // 1. IMPORTUJEMY useNavigate

import { 
    getWorkAssignment, 
    getLocation, 
    getProject, 
    getRegionForLocation, 
    getUsersForRegion,
    getBrand
} from '../utils/dataHelpers.js';

const MyTasksPage = () => {
    const { user: loggedInUser } = useAuth();
    const navigate = useNavigate(); // 2. AKTYWUJEMY HOOKA

    const myTasks = useMemo(() => {
        const tasks = [];
        
        dbProjectAssignments.forEach(pa => {
            const work = getWorkAssignment(pa.workAssignmentId);
            if (!work) return;

            const location = getLocation(work.locationId);
            if (!location) return;

            const region = getRegionForLocation(location.id);
            if (!region) return;

            const usersForRegion = getUsersForRegion(region.id);

            const amIAssigned = usersForRegion.some(user => user.id === loggedInUser.id);

            if (amIAssigned) {
                const project = getProject(pa.projectId);
                const brand = getBrand(work.brandId);
                
                tasks.push({
                    id: pa.id,
                    projectName: project?.name || 'Brak projektu',
                    locationName: location.name,
                    locationAddress: location.address,
                    regionName: region.name,
                    taskName: brand?.name || 'Brak zadania'
                });
            }
        });
        return tasks;
    }, [loggedInUser.id]);

    return (
        <div>
            {/* 3. DODAJEMY PRZYCISK POWROTU */}
            <button 
                onClick={() => navigate(-1)} // -1 oznacza "cofnij o jedną stronę"
                style={{ 
                    marginBottom: '20px', 
                    padding: '8px 16px', 
                    cursor: 'pointer', 
                    background: '#f0f0f0', 
                    border: '1px solid #ccc', 
                    borderRadius: '4px' 
                }}
            >
                &larr; Wróć
            </button>

            <h2>Moje Zadania ({myTasks.length})</h2>
            <p>Poniżej lista wszystkich zadań w projektach, które są przypisane do Twoich regionów.</p>

            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr style={{ background: '#f4f4f4' }}>
                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>Projekt</th>
                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>Lokalizacja</th>
                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>Adres</th>
                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>Zadanie</th>
                        <th style={{ padding: '8px', border: '1px solid #ddd' }}>Region</th>
                    </tr>
                </thead>
                <tbody>
                    {myTasks.length === 0 && (
                        <tr>
                            <td colSpan="5" style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'center' }}>
                                Nie masz obecnie przypisanych żadnych zadań w aktywnych projektach.
                            </td>
                        </tr>
                    )}
                    {myTasks.map(task => (
                        <tr key={task.id}>
                            <td style={{ padding: '8px', border: '1px solid #ddd' }}>{task.projectName}</td>
                            <td style={{ padding: '8px', border: '1px solid #ddd' }}>{task.locationName}</td>
                            <td style={{ padding: '8px', border: '1px solid #ddd' }}>{task.locationAddress}</td>
                            <td style={{ padding: '8px', border: '1px solid #ddd' }}>{task.taskName}</td>
                            <td style={{ padding: '8px', border: '1px solid #ddd' }}>{task.regionName}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default MyTasksPage;