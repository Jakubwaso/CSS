import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import projectService from '/src/services/projectService'; // POPRAWIONY IMPORT
import FormModal from '../components/FormModal'; 

const ProjectDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);

    // STANY DLA MODALA AI 
    const [isAiModalOpen, setIsAiModalOpen] = useState(false);
    const [currentAiResult, setCurrentAiResult] = useState(null);
    const [currentPhotoUrl, setCurrentPhotoUrl] = useState('');

    useEffect(() => {
        const fetchProject = async () => {
            try {
                const data = await projectService.get(id);
                setProject(data);
            } catch (err) {
                console.error("Błąd pobierania projektu", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProject();
    }, [id]);

    // OBSŁUGA WGRYWANIA ZDJĘĆ 
    const handleFileUpload = async (event, taskId) => {
        const file = event.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);
        formData.append("photo_type", "PO"); // Na sztywno ustawiamy typ PO

        try {
            // Wywołujemy metodę z projectService (którą dodałeś w poprzednim kroku)
            await projectService.uploadPhoto(taskId, formData);
            
            alert("Zdjęcie wgrane! AI rozpoczyna analizę w tle...");
            // Przeładowujemy stronę, żeby zobaczyć nowe zdjęcie
            window.location.reload(); 
        } catch (error) {
            console.error("Błąd uploadu:", error);
            alert("Nie udało się wgrać zdjęcia. Sprawdź konsolę.");
        }
    };

    // Funkcja otwierająca raport AI
    const showAiReport = (photo) => {
        setCurrentAiResult(photo.ai_analysis_result);
        setCurrentPhotoUrl(photo.url);
        setIsAiModalOpen(true);
    };

    // Pomocnik: Znajdź obiekt zdjęcia danego typu
    const getPhotoObj = (photos, type) => {
        if (!photos || photos.length === 0) return null;
        return photos.find(p => p.photo_type === type);
    };

    if (loading) return <div>Ładowanie...</div>;
    if (!project) return <div>Nie znaleziono projektu</div>;

    // Statystyki
    const totalTasks = project.tasks?.length || 0;
    const completedTasks = project.tasks?.filter(t => t.status === "Zakończone").length || 0;
    const progress = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    return (
        <div style={{ padding: '20px' }}>
            <button onClick={() => navigate('/projekty')} style={{ marginBottom: '20px', cursor: 'pointer', padding: '5px 10px' }}>
                ← Powrót do listy
            </button>
            
            <div style={{ borderBottom: '2px solid #ddd', paddingBottom: '20px', marginBottom: '20px' }}>
                <h1 style={{margin: '0 0 10px 0'}}>{project.name}</h1>
                <div style={{display: 'flex', gap: '20px', fontSize: '14px', color: '#555'}}>
                    <p><strong>Status:</strong> {project.status}</p>
                    <p><strong>Opis:</strong> {project.description}</p>
                </div>
                
                <div style={{marginTop: '10px'}}>
                    <div style={{display:'flex', justifyContent:'space-between', marginBottom:'5px', fontSize:'14px'}}>
                        <strong>Postęp prac:</strong>
                        <span>{completedTasks} / {totalTasks} sklepów ({progress}%)</span>
                    </div>
                    <div style={{ width: '100%', height: '20px', background: '#e0e0e0', borderRadius: '10px', overflow: 'hidden' }}>
                        <div style={{ width: `${progress}%`, height: '100%', background: progress === 100 ? '#28a745' : '#007bff', transition: 'width 0.5s' }}></div>
                    </div>
                </div>
            </div>

            <h3>Lista Zadań (Wizyt)</h3>
            
            <table border="1" cellPadding="10" style={{ borderCollapse: 'collapse', width: '100%', fontSize: '14px' }}>
                <thead style={{ backgroundColor: '#f8f9fa' }}>
                    <tr>
                        <th style={{textAlign:'left'}}>Lokalizacja</th>
                        <th>Status</th>
                        <th>Foto PRZED</th>
                        <th>Foto PO (Analiza AI)</th>
                    </tr>
                </thead>
                <tbody>
                    {project.tasks && project.tasks.length > 0 ? (
                        project.tasks.map((task) => {
                            const photoBefore = getPhotoObj(task.photos, "PRZED");
                            const photoAfter = getPhotoObj(task.photos, "PO");

                            return (
                                <tr key={task.id} style={{borderBottom: '1px solid #ddd'}}>
                                    <td>
                                        <strong>{task.location?.name}</strong><br/>
                                        <small style={{color:'gray'}}>{task.location?.city}</small><br/>
                                        <small style={{color:'blue'}}>Monter: {task.user ? task.user.name : "Brak"}</small>
                                    </td>

                                    <td style={{textAlign:'center'}}>
                                        <span style={{
                                            padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', color: 'white',
                                            backgroundColor: task.status === 'Zakończone' ? '#28a745' : task.status === 'W trakcie' ? '#ffc107' : '#6c757d'
                                        }}>
                                            {task.status}
                                        </span>
                                    </td>

                                    <td style={{textAlign: 'center'}}>
                                        {photoBefore ? (
                                            <a href={photoBefore.url} target="_blank" rel="noopener noreferrer" style={{color: '#007bff'}}>📷 Zobacz</a>
                                        ) : <span style={{color: '#ccc'}}>-</span>}
                                    </td>

                                    {/* --- SEKCJA ZMODYFIKOWANA: UPLOAD LUB WYNIK AI --- */}
                                    <td style={{textAlign: 'center'}}>
                                        {photoAfter ? (
                                            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px'}}>
                                                <a href={photoAfter.url} target="_blank" rel="noopener noreferrer" style={{color: '#007bff', fontSize: '12px'}}>
                                                    📷 Zobacz fotkę
                                                </a>
                                                
                                                {/* PRZYCISK AI */}
                                                {photoAfter.ai_analysis_result ? (
                                                    <button 
                                                        onClick={() => showAiReport(photoAfter)}
                                                        style={{
                                                            padding: '5px 10px', cursor: 'pointer', border: 'none', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold',
                                                            backgroundColor: photoAfter.ai_analysis_result.is_compliant ? '#d4edda' : '#f8d7da',
                                                            color: photoAfter.ai_analysis_result.is_compliant ? '#155724' : '#721c24',
                                                            border: photoAfter.ai_analysis_result.is_compliant ? '1px solid #c3e6cb' : '1px solid #f5c6cb'
                                                        }}
                                                    >
                                                        {photoAfter.ai_analysis_result.is_compliant ? '✅ AI: OK' : '⚠️ AI: Błędy'}
                                                    </button>
                                                ) : (
                                                    <span style={{fontSize: '10px', color: 'gray'}}>
                                                        {photoAfter.ai_status === 'pending' ? '⏳ Analiza w toku...' : 'Brak analizy'}
                                                    </span>
                                                )}
                                            </div>
                                        ) : (
                                            /* --- PRZYCISK WGRYWANIA (Gdy brak zdjęcia) --- */
                                            <div>
                                                <input 
                                                    type="file" 
                                                    accept="image/*"
                                                    id={`file-upload-${task.id}`}
                                                    style={{display: 'none'}}
                                                    onChange={(e) => handleFileUpload(e, task.id)}
                                                />
                                                <label 
                                                    htmlFor={`file-upload-${task.id}`}
                                                    style={{
                                                        cursor: 'pointer',
                                                        padding: '5px 10px',
                                                        backgroundColor: '#007bff',
                                                        color: 'white',
                                                        borderRadius: '4px',
                                                        fontSize: '12px',
                                                        display: 'inline-block'
                                                    }}
                                                >
                                                    📤 Wgraj Foto
                                                </label>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            );
                        })
                    ) : (
                        <tr><td colSpan="4" style={{textAlign:'center', padding: '20px'}}>Brak zadań.</td></tr>
                    )}
                </tbody>
            </table>

            {/* --- MODAL Z RAPORTEM AI (Wzbogacony o nowe pola z poprzedniego kroku) --- */}
            <FormModal 
                isOpen={isAiModalOpen} 
                onClose={() => setIsAiModalOpen(false)} 
                title="🧠 Szczegółowa Analiza AI"
                onSave={() => setIsAiModalOpen(false)} 
            >
                {currentAiResult && (
                    <div style={{textAlign: 'left', fontSize: '14px'}}>
                        
                        <div style={{textAlign: 'center', marginBottom: '15px'}}>
                            <img src={currentPhotoUrl} alt="Analiza" style={{maxWidth: '100%', maxHeight: '200px', borderRadius: '4px', border: '1px solid #ddd'}} />
                        </div>

                        <div style={{
                            padding: '12px', marginBottom: '20px', borderRadius: '8px', textAlign: 'center', fontWeight: 'bold', fontSize: '16px',
                            backgroundColor: currentAiResult.is_compliant ? '#d4edda' : '#f8d7da',
                            color: currentAiResult.is_compliant ? '#155724' : '#721c24',
                            border: currentAiResult.is_compliant ? '1px solid #c3e6cb' : '1px solid #f5c6cb'
                        }}>
                            {currentAiResult.is_compliant ? "✅ STANDARD ZACHOWANY" : "🚫 WYMAGANA POPRAWA"}
                            {currentAiResult.summary && (
                                <div style={{fontSize: '12px', fontWeight: 'normal', marginTop: '5px'}}>
                                    {currentAiResult.summary}
                                </div>
                            )}
                        </div>

                        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '20px'}}>
                            <div style={{background: '#f8f9fa', padding: '10px', borderRadius: '5px', textAlign: 'center'}}>
                                <div style={{fontSize: '20px', fontWeight: 'bold', color: '#007bff'}}>{currentAiResult.score || '-'}/100</div>
                                <div style={{fontSize: '10px', color: '#666'}}>Ocena</div>
                            </div>
                            <div style={{background: '#f8f9fa', padding: '10px', borderRadius: '5px', textAlign: 'center'}}>
                                <div style={{fontSize: '20px', fontWeight: 'bold'}}>{currentAiResult.products_count_estimate || '-'}</div>
                                <div style={{fontSize: '10px', color: '#666'}}>Produktów</div>
                            </div>
                            <div style={{background: '#f8f9fa', padding: '10px', borderRadius: '5px', textAlign: 'center'}}>
                                <div style={{fontSize: '20px', fontWeight: 'bold'}}>{currentAiResult.gaps_detected ? '❗' : 'OK'}</div>
                                <div style={{fontSize: '10px', color: '#666'}}>Dziury</div>
                            </div>
                        </div>
                        
                        {/* Wyświetlamy listy tylko jeśli istnieją */}
                        {currentAiResult.issues && currentAiResult.issues.length > 0 && (
                            <div style={{marginBottom: '15px'}}>
                                <strong style={{color: '#dc3545'}}>⚠️ Wykryte problemy:</strong>
                                <ul style={{marginTop: '5px', paddingLeft: '20px', color: '#dc3545'}}>
                                    {currentAiResult.issues.map((item, idx) => <li key={idx}>{item}</li>)}
                                </ul>
                            </div>
                        )}

                        {currentAiResult.recommendations && currentAiResult.recommendations.length > 0 && (
                            <div style={{marginBottom: '15px'}}>
                                <strong style={{color: '#28a745'}}>💡 Zalecenia:</strong>
                                <ul style={{marginTop: '5px', paddingLeft: '20px', color: '#28a745'}}>
                                    {currentAiResult.recommendations.map((item, idx) => <li key={idx}>{item}</li>)}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </FormModal>
        </div>
    );
};

export default ProjectDetailsPage;