# backend/check_models.py
import google.generativeai as genai
import os
from dotenv import load_dotenv

# Ładujemy klucz z .env
load_dotenv()

api_key = os.getenv("GOOGLE_API_KEY")

if not api_key:
    print("❌ BŁĄD: Nie znaleziono klucza GOOGLE_API_KEY w pliku .env")
else:
    print(f"✅ Klucz znaleziony: {api_key[:5]}...{api_key[-5:]}")
    
    try:
        genai.configure(api_key=api_key)
        
        print("\n🔍 Łączę się z Google API, aby pobrać listę modeli...")
        print("-" * 40)
        
        found_any = False
        for m in genai.list_models():
            # Szukamy modeli, które potrafią generować treść (generateContent)
            if 'generateContent' in m.supported_generation_methods:
                print(f"👉 NAZWA MODELU: {m.name}")
                found_any = True
        
        if not found_any:
            print("❌ Połączono, ale nie znaleziono żadnych modeli.")
            
    except Exception as e:
        print(f"\n❌ Krytyczny błąd połączenia: {e}")