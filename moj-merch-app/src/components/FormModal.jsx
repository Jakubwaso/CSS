import React from 'react';

// Trochę stylów CSS (jako obiekty JavaScript) dla prostoty
const styles = {
    overlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    modal: {
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '8px',
        width: '500px',
        maxWidth: '90%', 
        boxShadow: '0 4px 10px rgba(0, 0, 0, 0.2)',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid #ccc',
        paddingBottom: '10px',
        marginBottom: '20px',
    },
    footer: {
        display: 'flex',
        justifyContent: 'flex-end',
        marginTop: '20px',
        borderTop: '1px solid #ccc',
        paddingTop: '10px',
    },
    closeButton: {
        border: 'none',
        background: 'transparent',
        fontSize: '20px',
        cursor: 'pointer',
    },
    saveButton: {
        background: 'green',
        color: 'white',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '4px',
        cursor: 'pointer',
    },
    cancelButton: {
        background: '#aaa',
        color: 'white',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '4px',
        cursor: 'pointer',
        marginRight: '10px',
    }
};

/**
 * Nasz reużywalny komponent Modalu Formularza.
 * Przyjmuje logikę (onClose, onSave) i zawartość (children) z zewnątrz.
 */

// 1. FUNKCJA OCHRONNA POWRACA!
const handleModalClick = (e) => {
    e.stopPropagation();
};

const FormModal = ({ isOpen, onClose, onSave, title, children }) => {
    
    // Jeśli modal nie jest otwarty, nie renderuj niczego (zwróć null)
    if (!isOpen) {
        return null;
    }

    return (
        // Tło (overlay). Kliknięcie na tło ZAMYKA modal (onClose).
        <div style={styles.overlay} onClick={onClose}>
            
            {/* Właściwe okno modalu. 
               2. DODAJEMY Z POWROTEM onClick, KTÓRY ZATRZYMUJE PROPAGACJĘ. */}
            <div style={styles.modal} onClick={handleModalClick} >
                
                {/* 1. Nagłówek (Tytuł i przycisk X) */}
                <div style={styles.header}>
                    <h3>{title}</h3>
                    <button style={styles.closeButton} onClick={onClose}>&times;</button>
                </div>
                
                {/* 2. Treść (DZIECI) - tu React wstawi nasze formularze */}
                <div>
                    {children}
                </div>
                
                {/* 3. Stopka (Przyciski Anuluj i Zapisz) */}
                <div style={styles.footer}>
                    <button style={styles.cancelButton} onClick={onClose}>
                        Anuluj
                    </button>
                    <button style={styles.saveButton} onClick={onSave}>
                        Zapisz
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FormModal;