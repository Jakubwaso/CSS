# backend/ai_service.py
import os
import json
import google.generativeai as genai
from sqlalchemy.orm import Session
from dotenv import load_dotenv
import models
import requests
from PIL import Image
from io import BytesIO

# Ładujemy zmienne środowiskowe
load_dotenv()

# Konfiguracja Google Gemini
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

# backend/ai_service.py
# importy 

def analyze_photo_background(photo_id: int, db: Session):
    print(f"🤖 Gemini: Rozpoczynam analizę zdjęcia ID: {photo_id}...")
    
    photo = db.query(models.TaskPhoto).filter(models.TaskPhoto.id == photo_id).first()
    if not photo:
        return

    try:
        image_data = None
        
  
        if "127.0.0.1:8000/uploads/" in photo.url:
            
            # Url: http://127.0.0.1:8000/uploads/plik.jpg -> Ścieżka: uploads/plik.jpg
            local_path = photo.url.split("127.0.0.1:8000/")[-1]
            image_data = Image.open(local_path)
            print(f"📂 Wczytano plik z dysku: {local_path}")
        else:
            # To link zewnętrzny (np. stare testy)
            response_img = requests.get(photo.url)
            image_data = Image.open(BytesIO(response_img.content))

        # onfiguracja modelu, prompt, wysyłka)
        model = genai.GenerativeModel('gemini-1.5-flash')
      
        prompt = """
        Jesteś audytorem merchandisingowym. Przeanalizuj to zdjęcie półki sklepowej.
        Zwróć wynik WYŁĄCZNIE jako czysty JSON (bez markdown ```json) z polami:
        {
            "is_compliant": boolean (czy półka jest ok?),
            "gaps_detected": boolean (czy są braki?),
            "products_count_estimate": integer (ile produktów widać?),
            "issues": [lista problemów jako stringi],
            "score": integer (0-100)
        }
        """

        # 5. Wysłanie zapytania (Obraz + Tekst)
        response = model.generate_content([prompt, image_data])
        
        # 6. Parsowanie wyniku
        # Gemini czasem zwraca tekst w blokach ```json ... ```, musimy to wyczyścić
        raw_text = response.text.replace("```json", "").replace("```", "").strip()
        result_json = json.loads(raw_text)

        print(f"🤖 Gemini Sukces! Wynik: {result_json}")

        # 7. Zapis w bazie
        photo.ai_status = "processed" if result_json.get("is_compliant") else "rejected"
        photo.ai_analysis_result = result_json
        db.commit()

    except Exception as e:
        print(f"❌ Błąd Gemini: {str(e)}")
        photo.ai_status = "error"
        photo.ai_analysis_result = {"error": str(e)}
        db.commit()