/* eslint-disable no-unused-vars */

// ==========================================================
// 1. OSOBNA TABELA DLA FIZYCZNYCH LOKALIZACJI
// To jest Twoja "złota lista" dla planera tras.
// Zauważ, że dodałem współrzędne (lat, lng) - będą kluczowe.
// ==========================================================
export const dbPhysicalLocations = [
    { id: 'loc_1', name: 'Carrefour Targówek', address: 'ul. Głębocka 15, 03-287 Warszawa', lat: 52.2897, lng: 21.0674 },
    { id: 'loc_2', name: 'Auchan Piaseczno', address: 'ul. Puławska 46, 05-500 Piaseczno', lat: 52.0932, lng: 21.0264 },
    { id: 'loc_3', name: 'E.Leclerc Jerozolimskie', address: 'Aleje Jerozolimskie 184, 02-486 Warszawa', lat: 52.2089, lng: 20.9348 },
    { id: 'loc_4', name: 'Auchan Wola', address: 'ul. Górczewska 124, 01-460 Warszawa', lat: 52.2403, lng: 20.9405 },
    { id: 'loc_5', name: 'Carrefour Arkadia', address: 'al. Jana Pawła II 82, 00-175 Warszawa', lat: 52.2536, lng: 20.9880 },
    { id: 'loc_6', name: 'Lidl Puławska', address: 'Puławska 540, 02-884 Warszawa', lat: 52.1288, lng: 21.0360 },
    { id: 'loc_7', name: 'Biedronka KEN', address: 'al. KEN 19, 02-797 Warszawa', lat: 52.1462, lng: 21.0601 },
    { id: 'loc_8', name: 'Auchan Łomianki', address: 'Brukowa 25, 05-092 Łomianki', lat: 52.3330, lng: 20.8921 },
    { id: 'loc_9', name: 'Tesco Kabaty', address: 'ul. Wańkowicza 1, 02-796 Warszawa', lat: 52.1430, lng: 21.0501 },
    { id: 'loc_10', name: 'Carrefour Bemowo', address: 'ul. Powstańców Śląskich 126, 01-466 Warszawa', lat: 52.2619, lng: 20.9150 },
    { id: 'loc_11', name: 'Kaufland Wilanów', address: 'ul. Przyczółkowa 200, 02-968 Warszawa', lat: 52.1472, lng: 21.0928 },
    { id: 'loc_12', name: 'Auchan Modlińska', address: 'ul. Modlińska 8, 03-516 Warszawa', lat: 52.2785, lng: 20.9922 },
    { id: 'loc_13', name: 'Makro Aleje Jerozolimskie', address: 'Al. Jerozolimskie 222, 05-816 Reguły', lat: 52.1793, lng: 20.8190 },
    { id: 'loc_14', name: 'Netto Ząbki', address: 'ul. Powstańców 1, 05-091 Ząbki', lat: 52.2789, lng: 21.1401 },
    { id: 'loc_15', name: 'Żabka Saska Kępa', address: 'ul. Francuska 40, 03-905 Warszawa', lat: 52.2345, lng: 21.0505 },
    { id: 'loc_16', name: 'Lidl Otwock', address: 'ul. Puławska 77, 05-400 Otwock', lat: 52.1009, lng: 21.2690 },
    { id: 'loc_17', name: 'Carrefour Piaseczno', address: 'ul. Warszawska 31, 05-500 Piaseczno', lat: 52.0722, lng: 21.0305 },
    { id: 'loc_18', name: 'Biedronka Grodzisk Maz.', address: 'ul. Kilińskiego 1, 05-825 Grodzisk Mazowiecki', lat: 52.2130, lng: 20.5790 },
    { id: 'loc_19', name: 'E.Leclerc Praga Północ', address: 'ul. Światowida 41, 03-144 Warszawa', lat: 52.3211, lng: 20.9254 },
    { id: 'loc_20', name: 'Auchan Żyrardów', address: 'ul. 1 Maja 3, 96-300 Żyrardów', lat: 52.0538, lng: 20.4437 },
    // Możesz tu dodać setki lokalizacji, adres jest tylko W JEDNYM MIEJSCU
];

// ... (na końcu pliku, po dbProjectAssignments)


// ==========================================================
// 6. TABELA UŻYTKOWNIKÓW (OSÓB)
// ==========================================================
// ... (inne tabele)

// ==========================================================
// 6. UŻYTKOWNICY APLIKACJI
// Zaktualizowano o 'assignedRegions' dla filtracji harmonogramu.
// ==========================================================
export const dbUsers = [
    { 
        id: 'inst_1', 
        name: 'Jan Kowalski', 
        email: 'jan.kowalski@monter.pl', 
        phone: '500 100 200', 
        status: 'Aktywny', 
        role: 'Monter',
        baseLocation: 'Warszawa, Praga (Depot)', 
        baseLat: 52.2789, 
        baseLng: 21.0501,
        assignedRegions: ['r_maz_wsch', 'r_maz_cen'] // <--- DODANO REGIONY DLA JANA
    }, 
    { 
        id: 'inst_2', 
        name: 'Adam Nowak', 
        email: 'adam.nowak@monter.pl', 
        phone: '501 202 303', 
        status: 'Aktywny', 
        role: 'Monter',
        assignedRegions: ['r_maz_zach'] // <--- DODANO REGIONY DLA ADAMA
    },
    { id: 'inst_3', name: 'Ewa Lipka', email: 'ewa.lipka@monter.pl', phone: '502 303 404', status: 'Aktywna', role: 'Monter', assignedRegions: ['r_maz_zach'] },
    { id: 'admin_1', name: 'Anna Zając', email: 'anna.zajac@admin.pl', phone: '600 000 000', status: 'Aktywny', role: 'Admin' },
    { id: 'guest_1', name: 'Gość', email: 'guest@merch.pl', phone: '', status: 'Nieaktywny', role: 'Guest' }
];

// ... (reszta kodu)
// ==========================================================
// 7. TABELA ŁĄCZĄCA LOKALIZACJE Z MONTERAMI (KTO ZA CO ODPOWIADA)
// To jest nasza "wiedza", na podstawie której będziemy automatyzować
// ==========================================================


// ==========================================================
// 3. "TABELA ZADAŃ" (TO, CO MIAŁEŚ WCZEŚNIEJ)
// To jest teraz lista ZADAŃ (lub "przypisań").
// Używa tylko ID. To jest twoja "lista lokalizacji" z poprzedniego pliku.
// ==========================================================
export const dbWorkAssignments = [
    { id: 'work_1', locationId: 'loc_1', clientId: 'client_1', brandId: 'brand_1' }, // Fanta @ Carrefour Targówek
    { id: 'work_2', locationId: 'loc_2', clientId: 'client_2', brandId: 'brand_3' }, // Nespresso @ Auchan Piaseczno
    { id: 'work_3', locationId: 'loc_1', clientId: 'client_2', brandId: 'brand_4' }, // KitKat @ Carrefour Targówek (TO SAMO MIEJSCE!)
    { id: 'work_4', locationId: 'loc_4', clientId: 'client_3', brandId: 'brand_5' }, // Gillette @ Auchan Wola
    { id: 'work_5', locationId: 'loc_5', clientId: 'client_1', brandId: 'brand_2' }, // Sprite @ Carrefour Arkadia
    { id: 'work_6', locationId: 'loc_3', clientId: 'client_2', brandId: 'brand_3' }, // Nespresso @ E.Leclerc
    { id: 'work_7', locationId: 'loc_7', clientId: 'client_3', brandId: 'brand_6' }, // Ariel @ Biedronka KEN
    { id: 'work_8', locationId: 'loc_8', clientId: 'client_1', brandId: 'brand_1' }, // Fanta @ Auchan Łomianki
    { id: 'work_9', locationId: 'loc_4', clientId: 'client_1', brandId: 'brand_2' }, // Sprite @ Auchan Wola (TO SAMO MIEJSCE!)
    { id: 'work_10', locationId: 'loc_1', clientId: 'client_3', brandId: 'brand_5' }, // Gillette @ Carrefour Targówek (TO SAMO MIEJSCE!)
    { id: 'work_11', locationId: 'loc_9', clientId: 'client_1', brandId: 'brand_2' },  // Sprite @ Tesco Kabaty
    { id: 'work_12', locationId: 'loc_10', clientId: 'client_3', brandId: 'brand_6' }, // Ariel @ Carrefour Bemowo
    { id: 'work_13', locationId: 'loc_11', clientId: 'client_2', brandId: 'brand_3' }, // Nespresso @ Kaufland Wilanów
    { id: 'work_14', locationId: 'loc_12', clientId: 'client_1', brandId: 'brand_1' }, // Fanta @ Auchan Modlińska
    { id: 'work_15', locationId: 'loc_13', clientId: 'client_3', brandId: 'brand_5' }, // Gillette @ Makro
    { id: 'work_16', locationId: 'loc_14', clientId: 'client_2', brandId: 'brand_4' }, // KitKat @ Netto Ząbki
    { id: 'work_17', locationId: 'loc_15', clientId: 'client_1', brandId: 'brand_2' }, // Sprite @ Żabka Saska Kępa
    { id: 'work_18', locationId: 'loc_16', clientId: 'client_2', brandId: 'brand_3' }, // Nespresso @ Lidl Otwock
    { id: 'work_19', locationId: 'loc_17', clientId: 'client_3', brandId: 'brand_6' }, // Ariel @ Carrefour Piaseczno
    { id: 'work_20', locationId: 'loc_18', clientId: 'client_1', brandId: 'brand_1' }, // Fanta @ Biedronka Grodzisk Maz.

];
// ... (na końcu pliku, po dbWorkAssignments)

// ==========================================================
// 4. TABELA PROJEKTÓW
// ==========================================================
export const dbProjects = [
    { id: 'proj_1', name: 'Wiosenna kampania Fanta', clientId: 'client_1' },
    { id: 'proj_2', name: 'Nowe stoiska Nespresso', clientId: 'client_2' },
    { id: 'proj_3', name: 'Globalna ekspozycja Gillette', clientId: 'client_3' },
];


// =========================================================// ==========================================================
// 5. TABELA ŁĄCZĄCA PROJEKTY Z ZADANIAMI (KARTOTEKI WYKONANIA)
// Zaktualizowano o pole 'plannedDate' dla harmonogramu.
// ==========================================================
export const dbProjectAssignments = [
    // --- Projekt 1 (Fanta) ---

    // Zadanie wykonane (Zrobione), z datą w przeszłości
    { 
        id: 'pa_1', 
        projectId: 'proj_1', 
        workAssignmentId: 'work_1', // Fanta @ Targówek
        status: 'Zrobione',
        photoBefore: 'img_targowek_przed.jpg',
        photoAfter: 'img_targowek_po.jpg',
        notes: 'Kierownik sklepu prosił o przesunięcie standu bliżej wejścia.',
        wasRebuild: true,
        plannedDate: '2023-11-05' // DATA W PRZESZŁOŚCI
    },
    // Zadanie do zrobienia, data w przyszłości
    { 
        id: 'pa_2', 
        projectId: 'proj_1', 
        workAssignmentId: 'work_8', // Fanta @ Łomianki
        status: 'Do zrobienia',
        photoBefore: null,
        photoAfter: null,
        notes: '',
        wasRebuild: false,
        plannedDate: '2023-11-25' // DATA W PRZYSZŁOŚCI
    },
    // Zadanie wykonane, data w przeszłości
    { 
        id: 'pa_5', 
        projectId: 'proj_1', 
        workAssignmentId: 'work_9', // Sprite @ Wola
        status: 'Zrobione',
        photoBefore: 'img_wola_przed.jpg',
        photoAfter: 'img_wola_po.jpg',
        notes: 'Wszystko zgodnie z planogramem.',
        wasRebuild: false,
        plannedDate: '2023-11-08' // DATA W PRZESZŁOŚCI
    },
    // Zadania do zrobienia z datami w przyszłości (dla Jana Kowalskiego głównie)
    { id: 'pa_6', projectId: 'proj_1', workAssignmentId: 'work_5', status: 'Do zrobienia', photoBefore: null, photoAfter: null, notes: '', wasRebuild: false, plannedDate: '2023-11-20' }, // Jan
    { id: 'pa_7', projectId: 'proj_1', workAssignmentId: 'work_14', status: 'Do zrobienia', photoBefore: null, photoAfter: null, notes: '', wasRebuild: false, plannedDate: '2023-11-20' }, // Jan
    { id: 'pa_8', projectId: 'proj_1', workAssignmentId: 'work_16', status: 'Do zrobienia', photoBefore: null, photoAfter: null, notes: '', wasRebuild: false, plannedDate: '2023-11-21' }, // Jan
    { id: 'pa_9', projectId: 'proj_1', workAssignmentId: 'work_11', status: 'Do zrobienia', photoBefore: null, photoAfter: null, notes: '', wasRebuild: false, plannedDate: '2023-11-22' }, // Jan
    { id: 'pa_10', projectId: 'proj_1', workAssignmentId: 'work_17', status: 'Do zrobienia', photoBefore: null, photoAfter: null, notes: '', wasRebuild: false, plannedDate: '2023-11-22' }, // Jan
    { id: 'pa_11', projectId: 'proj_1', workAssignmentId: 'work_15', status: 'Do zrobienia', photoBefore: null, photoAfter: null, notes: '', wasRebuild: false, plannedDate: '2023-11-23' },

    // --- Projekt 2 (Nespresso) ---
    { id: 'pa_3', projectId: 'proj_2', workAssignmentId: 'work_2', status: 'Do zrobienia', photoBefore: null, photoAfter: null, notes: '', wasRebuild: false, plannedDate: '2023-11-24' },
    { id: 'pa_4', projectId: 'proj_2', workAssignmentId: 'work_6', status: 'Do zrobienia', photoBefore: null, photoAfter: null, notes: '', wasRebuild: false, plannedDate: '2023-11-24' },
    { id: 'pa_12', projectId: 'proj_2', workAssignmentId: 'work_13', status: 'Do zrobienia', photoBefore: null, photoAfter: null, notes: '', wasRebuild: false, plannedDate: '2023-11-21' } // Jan
];
// ==========================================================
// 2. OSOBNE TABELE DLA KLIENTÓW I MAREK
// ==========================================================
export const dbClients = [
    { id: 'client_1', name: 'Klient A (Coca-Cola)' },
    { id: 'client_2', name: 'Klient B (Nestle)' },
    { id: 'client_3', name: 'Klient C (Procter & Gamble)' },
];

export const dbBrands = [
    { id: 'brand_1', clientId: 'client_1', name: 'Fanta' },
    { id: 'brand_2', clientId: 'client_1', name: 'Sprite' },
    { id: 'brand_3', clientId: 'client_2', name: 'Nespresso' },
    { id: 'brand_4', clientId: 'client_2', name: 'KitKat' },
    { id: 'brand_5', clientId: 'client_3', name: 'Gillette' },
    { id: 'brand_6', clientId: 'client_3', name: 'Ariel' },
];

// ==========================================================
// 8. TABELA ŁĄCZĄCA PROJEKTY Z MONTERAMI
// ==========================================================



// ==========================================================
// 7. NOWA BAZA: REGIONY
// ==========================================================
export const dbRegions = [
    { id: 'r_maz_wsch', name: 'Mazowsze Wschód' }, // Praga, Targówek, Ząbki, Otwock
    { id: 'r_maz_zach', name: 'Mazowsze Zachód' }, // Wola, Bemowo, Piaseczno, Grodzisk
    { id: 'r_maz_cen', name: 'Mazowsze Centrum' }, // Arkadia, Centrum, Saska Kępa
];

// ==========================================================
// 8. NOWA BAZA: PRZYPISANIE LOKALIZACJI DO REGIONU
// ==========================================================
export const dbLocationRegionAssignments = [
    // Mazowsze Wschód (r_maz_wsch)
    { id: 'lr_1', locationId: 'loc_1', regionId: 'r_maz_wsch' }, // Carrefour Targówek
    { id: 'lr_12', locationId: 'loc_12', regionId: 'r_maz_wsch' }, // Auchan Modlińska
    { id: 'lr_14', locationId: 'loc_14', regionId: 'r_maz_wsch' }, // Netto Ząbki
    { id: 'lr_16', locationId: 'loc_16', regionId: 'r_maz_wsch' }, // Lidl Otwock
    { id: 'lr_19', locationId: 'loc_19', regionId: 'r_maz_wsch' }, // E.Leclerc Praga

    // Mazowsze Zachód (r_maz_zach)
    { id: 'lr_2', locationId: 'loc_2', regionId: 'r_maz_zach' }, // Auchan Piaseczno
    { id: 'lr_3', locationId: 'loc_3', regionId: 'r_maz_zach' }, // E.Leclerc Jerozolimskie
    { id: 'lr_4', locationId: 'loc_4', regionId: 'r_maz_zach' }, // Auchan Wola
    { id: 'lr_8', locationId: 'loc_8', regionId: 'r_maz_zach' }, // Auchan Łomianki
    { id: 'lr_10', locationId: 'loc_10', regionId: 'r_maz_zach' }, // Carrefour Bemowo
    { id: 'lr_13', locationId: 'loc_13', regionId: 'r_maz_zach' }, // Makro Jerozolimskie
    { id: 'lr_17', locationId: 'loc_17', regionId: 'r_maz_zach' }, // Carrefour Piaseczno
    { id: 'lr_18', locationId: 'loc_18', regionId: 'r_maz_zach' }, // Biedronka Grodzisk
    { id: 'lr_20', locationId: 'loc_20', regionId: 'r_maz_zach' }, // Auchan Żyrardów

    // Mazowsze Centrum (r_maz_cen)
    { id: 'lr_5', locationId: 'loc_5', regionId: 'r_maz_cen' }, // Carrefour Arkadia
    { id: 'lr_6', locationId: 'loc_6', regionId: 'r_maz_cen' }, // Lidl Puławska
    { id: 'lr_7', locationId: 'loc_7', regionId: 'r_maz_cen' }, // Biedronka KEN
    { id: 'lr_9', locationId: 'loc_9', regionId: 'r_maz_cen' }, // Tesco Kabaty
    { id: 'lr_11', locationId: 'loc_11', regionId: 'r_maz_cen' }, // Kaufland Wilanów
    { id: 'lr_15', locationId: 'loc_15', regionId: 'r_maz_cen' }, // Żabka Saska Kępa
];

// ==========================================================
// 9. NOWA BAZA: PRZYPISANIE UŻYTKOWNIKA DO REGIONU
// ==========================================================
export const dbUserRegionAssignments = [
    // Jan Kowalski (inst_1) jest przypisany do 2 regionów
    { id: 'ur_1', userId: 'inst_1', regionId: 'r_maz_wsch' },
    { id: 'ur_2', userId: 'inst_1', regionId: 'r_maz_cen' },
    
    // Ewa Wiśniewska (inst_3) jest przypisana do 1 regionu
    { id: 'ur_3', userId: 'inst_3', regionId: 'r_maz_zach' },
    
    // Adam Nowak (inst_2) i Anna Zając (inst_4) na razie nie są przypisani
];