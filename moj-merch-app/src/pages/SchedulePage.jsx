import React, { useState, useMemo } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css'; // Styl kalendarza
import 'moment/locale/pl'; // Polskie daty dla moment.js

import { useAuth } from '../context/AuthContext.jsx';
import { 
    dbProjectAssignments, 
    dbProjects, 
    dbUsers 
} from '../data/data.js';
import { 
    getWorkAssignment, 
    getLocation, 
    getBrand, 
    getProject,
    getRegionForLocation,
    getUsersForRegion
} from '../utils/dataHelpers.js';

// Ustawienie polskiej lokalizacji dla moment.js
moment.locale('pl'); 
const localizer = momentLocalizer(moment);

const SchedulePage = () => {
    const { user: loggedInUser } = useAuth();
    const [selectedUserFilter, setSelectedUserFilter] = useState('all'); // Filtr dla montera
    
    // Filtrujemy użytkowników, którzy mają przypisane regiony i są monterami
    const availableMonters = useMemo(() => {
        return dbUsers.filter(u => u.role === 'Monter' && u.assignedRegions && u.assignedRegions.length > 0);
    }, []);

    // 1. Przetworzenie danych z dbProjectAssignments na format "eventów" kalendarza
    const events = useMemo(() => {
        // Zaczynamy od wszystkich przypisanych zadań
        let filteredAssignments = dbProjectAssignments;

        // Jeśli zalogowany jest Monter, pokaż tylko jego zadania
        if (loggedInUser.role === 'Monter') {
            const userRegions = loggedInUser.assignedRegions || [];
            filteredAssignments = filteredAssignments.filter(assignment => {
                const work = getWorkAssignment(assignment.workAssignmentId);
                if (!work) return false;
                const location = getLocation(work.locationId);
                const region = location ? getRegionForLocation(location.id) : null;
                return region && userRegions.includes(region.id);
            });
        } 
        // Jeśli Admin i wybrany konkretny monter, filtruj po nim
        else if (loggedInUser.role === 'Admin' && selectedUserFilter !== 'all') {
            const selectedMonter = availableMonters.find(m => m.id === selectedUserFilter);
            if (selectedMonter) {
                 const userRegions = selectedMonter.assignedRegions || [];
                 filteredAssignments = filteredAssignments.filter(assignment => {
                    const work = getWorkAssignment(assignment.workAssignmentId);
                    if (!work) return false;
                    const location = getLocation(work.locationId);
                    const region = location ? getRegionForLocation(location.id) : null;
                    return region && userRegions.includes(region.id);
                 });
            }
        }


        return filteredAssignments
            .filter(assignment => assignment.plannedDate) // Pokaż tylko zadania z zaplanowaną datą
            .map(assignment => {
                const project = getProject(assignment.projectId);
                const work = getWorkAssignment(assignment.workAssignmentId);
                const location = work ? getLocation(work.locationId) : null;
                const brand = work ? getBrand(work.brandId) : null;
                
                // Przypisz Montera do zadania (jeśli admin, pokaż montera z regionu)
                let assignedMontersNames = 'Brak Montera';
                if (location) {
                    const region = getRegionForLocation(location.id);
                    if (region) {
                        const montersInRegion = getUsersForRegion(region.id);
                        if (montersInRegion.length > 0) {
                            assignedMontersNames = montersInRegion.map(m => m.name).join(', ');
                        }
                    }
                }

                return {
                    id: assignment.id,
                    title: `${project?.name} - ${brand?.name} @ ${location?.name} (${assignedMontersNames})`,
                    start: new Date(assignment.plannedDate), // Data początkowa (musi być obiekt Date)
                    end: new Date(assignment.plannedDate),   // Data końcowa (dla pojedynczego dnia to ta sama data)
                    allDay: true, // Zdarzenie całodniowe
                    resource: { // Dodatkowe dane, które mogą być przydatne
                        status: assignment.status,
                        projectId: assignment.projectId,
                        locationId: location?.id,
                        monterNames: assignedMontersNames
                    }
                };
            });
    }, [loggedInUser.role, loggedInUser.assignedRegions, selectedUserFilter, availableMonters]); // Zależności useMemo


    // Koloryzacja eventów w kalendarzu (na podstawie statusu)
    const eventPropGetter = (event) => {
        let backgroundColor = '#3174ad'; // Domyślny kolor
        if (event.resource.status === 'Zrobione') {
            backgroundColor = '#28a745'; // Zielony dla wykonanych
        } else if (event.resource.status === 'Do zrobienia') {
            backgroundColor = '#ffc107'; // Żółty dla do zrobienia
        }
        // Możemy też zmienić kolor tekstu dla żółtych zadań
        let color = '#fff';
        if (event.resource.status === 'Do zrobienia') {
            color = '#333';
        }

        return { style: { backgroundColor, color, border: '1px solid #ddd' } };
    };

    return (
        <div style={{ padding: '20px' }}>
            <h2>Harmonogram Zadań</h2>
            <p>Przeglądaj zaplanowane zadania dla wszystkich projektów.</p>
            <hr />

            {loggedInUser.role === 'Admin' && (
                <div style={{ marginBottom: '20px', background: '#f0f8ff', padding: '15px', borderRadius: '8px', border: '1px solid #e0e8f0' }}>
                    <label htmlFor="userFilter" style={{ marginRight: '10px', fontWeight: 'bold' }}>
                        Filtruj wg Montera:
                    </label>
                    <select
                        id="userFilter"
                        value={selectedUserFilter}
                        onChange={(e) => setSelectedUserFilter(e.target.value)}
                        style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc', minWidth: '150px' }}
                    >
                        <option value="all">Wszyscy Monterzy</option>
                        {availableMonters.map(monter => (
                            <option key={monter.id} value={monter.id}>
                                {monter.name}
                            </option>
                        ))}
                    </select>
                </div>
            )}

            <div style={{ height: '700px' }}> {/* Kalendarz potrzebuje określonej wysokości */}
                <Calendar
                    localizer={localizer}
                    events={events}
                    // ... inne propsy ...
                    startAccessor="start"
                    endAccessor="end"
                    titleAccessor="title"
                    defaultView="month"
                    // DODAJ TĘ LINIĘ: Ustawiamy datę startową na 1 listopada 2023
                    defaultDate={new Date(2023, 10, 1)} 
                    // Uwaga: w JavaScript miesiące liczymy od 0 (styczeń=0, listopad=10)

                    culture="pl"
                    eventPropGetter={eventPropGetter}
                />
            </div>
        </div>
    );
};

export default SchedulePage;