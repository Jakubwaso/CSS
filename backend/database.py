# backend/database.py
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker


# ŁADOWANIE ZMIENNYCH ŚRODOWISKOWYCH

load_dotenv()


# KONFIGURACJA POŁĄCZENIA 

# Zamiast wpisywać hasło tutaj, pobieramy je z bezpiecznego pliku .env
# Jeśli os.getenv nie znajdzie adresu, rzuci błędem
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL")

if not SQLALCHEMY_DATABASE_URL:
    raise ValueError("Brak adresu bazy danych! Sprawdź, czy masz plik .env z DATABASE_URL.")


# TWORZENIE SILNIKA 

engine = create_engine(SQLALCHEMY_DATABASE_URL)

# FABRYKA SESJI (SESSION MAKER)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# BAZA MODELI 

Base = declarative_base()