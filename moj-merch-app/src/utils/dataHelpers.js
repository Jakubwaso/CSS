import { 
    dbProjects,
    dbClients, 
    dbBrands, 
    dbPhysicalLocations, 
    dbWorkAssignments, 
    dbUsers, 
    dbRegions, 
    dbLocationRegionAssignments, 
    dbUserRegionAssignments 
} from '../data/data.js';

// --- Podstawowe funkcje 'GET' ---
export const getClient = (id) => dbClients.find(c => c.id === id);
export const getBrand = (id) => dbBrands.find(b => b.id === id);
export const getLocation = (id) => dbPhysicalLocations.find(l => l.id === id);
export const getWorkAssignment = (id) => dbWorkAssignments.find(w => w.id === id);
export const getUser = (id) => dbUsers.find(u => u.id === id);
export const getRegion = (id) => dbRegions.find(r => r.id === id);
export const getProject = (id) => dbProjects.find(p => p.id === id);
// --- Logika dla Listy Lokalizacji (Cel 1) ---
// Znajduje obiekt regionu dla danej lokalizacji
export const getRegionForLocation = (locationId) => {
    const link = dbLocationRegionAssignments.find(l => l.locationId === locationId);
    return link ? getRegion(link.regionId) : null;
};

// --- Logika dla Listy Osób (Cel 2) ---
// Znajduje listę obiektów regionów dla danego użytkownika
export const getRegionsForUser = (userId) => {
    return dbUserRegionAssignments
        .filter(ur => ur.userId === userId)
        .map(ur => getRegion(ur.regionId))
        .filter(region => region); // Usuwa 'undefined', jeśli region nie istnieje
};

// --- Logika dla Strony Projektu (nadal potrzebna) ---
// Znajduje listę obiektów użytkowników dla danego regionu
export const getUsersForRegion = (regionId) => {
    return dbUserRegionAssignments
        .filter(ur => ur.regionId === regionId)
        .map(ur => getUser(ur.userId))
        .filter(user => user);
};