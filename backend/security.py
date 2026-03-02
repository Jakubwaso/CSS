# backend/security.py

from datetime import datetime, timedelta
from typing import Optional
from jose import jwt
from passlib.context import CryptContext
from passlib.context import CryptContext
from dotenv import load_dotenv
import os 

# KONFIGURACJA BEZPIECZEŃSTWA


# 1. Kontekst Haszowania (To już znamy)
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

# 2. Konfiguracja JWT (Nowość!)


load_dotenv()


# pobieramy hasła z bezpiecznego srodowiska

SECRET_KEY = os.getenv("SECRET_KEY") 
ALGORITHM = os.getenv("ALGORITHM", "HS256")

def verify_password(plain_password, hashed_password):
    """Sprawdza, czy podane hasło pasuje do hasza."""
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    """Tworzy bezpieczny hasz z hasła."""
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """
    Tworzy Token JWT (Cyfrową Opaskę).
    Pakuje dane użytkownika (np. email), dodaje datę ważności
    i podpisuje wszystko tajnym kluczem serwera.
    """
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    
    # Dodajemy datę wygaśnięcia ('exp') do tokena
    to_encode.update({"exp": expire})
    
    # Tworzymy i podpisujemy token
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt