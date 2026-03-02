from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, Table, Text
from sqlalchemy.orm import relationship
from database import Base
from sqlalchemy.dialects.postgresql import JSON

# TABELE ŁĄCZĄCE 
project_brands = Table(
    'project_brands',
    Base.metadata,
    Column('project_id', Integer, ForeignKey('projects.id'), primary_key=True),
    Column('brand_id', Integer, ForeignKey('brands.id'), primary_key=True)
)

project_locations = Table(
    'project_locations',
    Base.metadata,
    Column('project_id', Integer, ForeignKey('projects.id'), primary_key=True),
    Column('location_id', Integer, ForeignKey('locations.id'), primary_key=True)
)

# MODELE 

class Region(Base):
    __tablename__ = "regions"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    users = relationship("User", back_populates="region")
    locations = relationship("Location", back_populates="region")

# MODEL SIECI HANDLOWEJ 
class Chain(Base):
    __tablename__ = "chains"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True) # np. "Rossmann", "Hebe"
    
    # Relacja do lokalizacji
    locations = relationship("Location", back_populates="chain")


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    name = Column(String)
    hashed_password = Column(String)
    is_active = Column(Boolean, default=True)
    role = Column(String, default="Monter")
    region_id = Column(Integer, ForeignKey("regions.id"), nullable=True)
    region = relationship("Region", back_populates="users")


class Client(Base):
    __tablename__ = "clients"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, nullable=True)
    brands = relationship("Brand", back_populates="client", cascade="all, delete-orphan")


class Brand(Base):
    __tablename__ = "brands"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    client_id = Column(Integer, ForeignKey("clients.id"))
    client = relationship("Client", back_populates="brands")
    locations = relationship("Location", back_populates="brand")
    projects = relationship("Project", secondary=project_brands, back_populates="brands")


class Location(Base):
    __tablename__ = "locations"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    address = Column(String, nullable=True)
    city = Column(String, nullable=True)
    
    brand_id = Column(Integer, ForeignKey("brands.id"))
    region_id = Column(Integer, ForeignKey("regions.id"), nullable=True) 
    
    # KLUCZ OBCY DO SIECI ---
    chain_id = Column(Integer, ForeignKey("chains.id"), nullable=True) # nullable=True dla bezpieczeństwa migracji
    chain = relationship("Chain", back_populates="locations")

    brand = relationship("Brand", back_populates="locations")
    region = relationship("Region", back_populates="locations")
    projects = relationship("Project", secondary=project_locations, back_populates="locations")
 

class Project(Base):
    __tablename__ = "projects"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(Text, nullable=True)
    status = Column(String, default="Planowany")
    brands = relationship("Brand", secondary=project_brands, back_populates="projects")
    locations = relationship("Location", secondary=project_locations, back_populates="projects")
    custom_fields = Column(JSON, default=[])
    tasks = relationship("Task", back_populates="project", cascade="all, delete-orphan")
    # backend/models.py


from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, Table, Text, Date # <--- DODAJ Date


from sqlalchemy.dialects.postgresql import JSON 

# TABELA ZDJĘĆ (Pod AI i wiele plików)

class TaskPhoto(Base):
    __tablename__ = "task_photos"

    id = Column(Integer, primary_key=True, index=True)
    url = Column(String, nullable=False) # Adres do pliku (np. w chmurze/folderze)
    
    # Typ: "PRZED", "PO", "DODATKOWE", "PROTOKÓŁ"
    photo_type = Column(String, nullable=False) 

    # --- SEKCJIA AI ---
    # Status: "pending" (czeka), "processed" (zrobione), "rejected" (odrzucone)
    ai_status = Column(String, default="pending") 
    
    # Wynik analizy: np. {"brak_towaru": true, "ilosc_butelek": 45}
    ai_analysis_result = Column(JSON, nullable=True)

    # Powiązanie z zadaniem
    task_id = Column(Integer, ForeignKey("tasks.id"), nullable=False)
    task = relationship("Task", back_populates="photos")



# AKTUALIZACJA: MODEL ZADANIA

class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    planned_date = Column(Date, nullable=False)
    status = Column(String, default="Oczekujące")
    
    # USUNĘLIŚMY STĄD KOLUMNY photo_before / photo_after!

    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    location_id = Column(Integer, ForeignKey("locations.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    # NOWA RELACJA: Zadanie ma wiele zdjęć
    photos = relationship("TaskPhoto", back_populates="task", cascade="all, delete-orphan")

    project = relationship("Project", back_populates="tasks")
    location = relationship("Location")
    user = relationship("User")