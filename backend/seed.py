# backend/seed.py
# plik do zasiewania danych
import random
import sys
from datetime import timedelta, date
from faker import Faker
from sqlalchemy import text
from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models

fake = Faker('pl_PL')
HARDCODED_HASH = "$argon2id$v=19$m=65536,t=3,p=4$CgFgrPXeuzdmrDUmpBQCgA$A3Bzinhwu9nvy1dKtjdwzjw2rKXkXAwC+Pa009uG7qk"

def seed_database():
    db = SessionLocal()
    
    db.expire_on_commit = False 
    

    print("🧨 NUKLEARNE CZYSZCZENIE BAZY...")
    with engine.connect() as connection:
        connection.execute(text("DROP SCHEMA public CASCADE;"))
        connection.execute(text("CREATE SCHEMA public;"))
        connection.commit()
    
    models.Base.metadata.create_all(bind=engine)

    # 1. REGIONY
    print("🌍 Tworzenie REGIONÓW...")
    region_names = ["Północ", "Południe", "Centrum", "Zachód", "Wschód"]
    regions = []
    for name in region_names:
        r = models.Region(name=name)
        db.add(r)
        regions.append(r)
    db.commit()

    # 2. UŻYTKOWNICY
    print("👷 Tworzenie PRACOWNIKÓW...")
    admin = models.User(email="admin@merch.pl", name="Szef Serwisu", hashed_password=HARDCODED_HASH, role="Admin", is_active=True)
    db.add(admin)

    monters = []
    for _ in range(10):
        m = models.User(
            email=fake.unique.first_name().lower() + "@merch.pl",
            name=fake.name(),
            hashed_password=HARDCODED_HASH,
            role="Monter",
            region_id=random.choice(regions).id,
            is_active=True
        )
        db.add(m)
        monters.append(m)
    db.commit()

    # 3. KLIENCI, MARKI, SIECI
    print("🏢 Tworzenie FIRM i SKLEPÓW...")
    client = models.Client(name="L'Oreal Polska")
    db.add(client); db.commit()
    
    brands = []
    for b_name in ["Maybelline", "Garnier", "L'Oreal Paris"]:
        b = models.Brand(name=b_name, client_id=client.id)
        db.add(b); brands.append(b)
    
    chains = []
    for c_name in ["Rossmann", "Hebe"]:
        c = models.Chain(name=c_name)
        db.add(c); chains.append(c)
    db.commit()

    # 4. LOKALIZACJE
    print("📍 Tworzenie LOKALIZACJI...")
    locations = []
    for _ in range(50):
        brand = random.choice(brands)
        chain = random.choice(chains)
        city = fake.city()
        loc = models.Location(
            name=f"Szafa {brand.name} - {chain.name} {city}",
            address=fake.street_address(),
            city=city,
            brand_id=brand.id,
            chain_id=chain.id,
            region_id=random.choice(regions).id
        )
        db.add(loc)
        locations.append(loc)
    db.commit()

    # 5. PROJEKTY
    print("📋 Tworzenie PROJEKTÓW...")
    projects = []
    for i in range(5):
        p = models.Project(
            name=f"Kampania {fake.month_name()} {2025}",
            status="W toku"
        )
        p.brands = random.sample(brands, k=2)
        p.locations = random.sample(locations, k=15) # 15 sklepów na projekt
        db.add(p)
        projects.append(p)
    
    # Tutaj zapisujemy projekty. Dzięki expire_on_commit=False
    # zmienna 'projects' nadal trzyma dane w pamięci!
    db.commit() 

    # 6. ZADANIA I ZDJĘCIA
    print("📅 Generowanie ZADAŃ I ZDJĘĆ...")
    
    today = date.today()
    
    # Iterujemy po projektach, które przed chwilą stworzyliśmy
    for project in projects:
        # Iterujemy po lokalizacjach w tym projekcie
        for loc in project.locations:
            days_offset = random.randint(0, 30)
            task_date = today + timedelta(days=days_offset)
            
            # Przypisujemy montera (najlepiej z tego regionu)
            possible_monters = [m for m in monters if m.region_id == loc.region_id]
            if not possible_monters:
                possible_monters = monters
            assigned_monter = random.choice(possible_monters)

            status = random.choice(["Oczekujące", "W trakcie", "Zakończone"])
            
            # Tworzymy zadanie
            task = models.Task(
                planned_date=task_date,
                status=status,
                project_id=project.id,
                location_id=loc.id,
                user_id=assigned_monter.id
            )
            db.add(task)
            
            # Musimy zrobić flush, żeby task dostał ID przed dodaniem zdjęć
            db.flush() 

            # JEŚLI ZADANIE JEST ZAKOŃCZONE -> DODAJEMY ZDJĘCIA
            if status == "Zakończone":
                # Zdjęcie PRZED
                p1 = models.TaskPhoto(
                    url=f"https://placehold.co/600x400?text=PRZED-{task.id}",
                    photo_type="PRZED",
                    ai_status="processed",
                    task_id=task.id
                )
                db.add(p1)
                
                # Zdjęcie PO
                p2 = models.TaskPhoto(
                    url=f"https://placehold.co/600x400?text=PO-{task.id}",
                    photo_type="PO",
                    ai_status="processed",
                    ai_analysis_result={"score": 98, "ok": True, "items_detected": 45},
                    task_id=task.id
                )
                db.add(p2)
    
    db.commit()
    db.close()
    print("✅ Baza gotowa! Struktura pod AI i harmonogram wgrana.")

if __name__ == "__main__":
    seed_database()