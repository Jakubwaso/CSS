from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from typing import Optional, List, Dict, Any
from datetime import date

# 1. ELEMENTY BAZOWE (Budulce)


# --- REGION ---
class RegionBase(BaseModel):
    name: str

# Klasa do tworzenia regionu
class RegionCreate(RegionBase):
    pass

class Region(RegionBase):
    id: int
# Poprawka dla Pydantic V2 
    model_config = ConfigDict(from_attributes=True)

# CHAIN 
class ChainBase(BaseModel):
    name: str

class ChainCreate(ChainBase):
    pass

class Chain(ChainBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

# CLIENT 
class ClientBase(BaseModel):
    name: str
    email: Optional[str] = None

class ClientCreate(ClientBase):
    pass

# BRAND 
class BrandBase(BaseModel):
    name: str

class BrandCreate(BrandBase):
    client_id: int

class Brand(BrandBase):
    id: int
    client_id: int
    model_config = ConfigDict(from_attributes=True)


# 2. GŁÓWNE MODELE Z RELACJAMI


# CLIENT 
class Client(ClientBase):
    id: int
    brands: List[Brand] = [] 
    model_config = ConfigDict(from_attributes=True)


class LocationBase(BaseModel):
    name: str
    address: Optional[str] = None
    city: Optional[str] = None

class LocationCreate(LocationBase):
    brand_id: int
    region_id: Optional[int] = None
    chain_id: Optional[int] = None 

class Location(LocationBase):
    id: int
    brand_id: int
    region_id: Optional[int] = None
    chain_id: Optional[int] = None
    
    # RELACJE
    brand: Optional[Brand] = None
    region: Optional[Region] = None
    chain: Optional[Chain] = None 

    model_config = ConfigDict(from_attributes=True)

# PROJECT 
class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None
    status: Optional[str] = "Planowany"
    custom_fields: List[Dict[str,Any]] = []
class ProjectCreate(ProjectBase):
    brand_ids: List[int] = []
    location_ids: List[int] = []

class Project(ProjectBase):
    id: int
    brands: List[Brand] = []
    tasks: List['Task'] = []
    locations: List[Location] = [] 
    model_config = ConfigDict(from_attributes=True)


# USER 
class UserBase(BaseModel):
    email: str

class UserCreate(UserBase):
    password: str
    name: str
    role: str
    region_id: Optional[int] = None

class User(UserBase):
    id: int
    name: str
    is_active: bool
    role: str
    region: Optional[Region] = None
    model_config = ConfigDict(from_attributes=True)


# TOKEN 
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

    # backend/schemas.py





# SCHEMATY ZDJĘĆ ZADAŃ

class TaskPhotoBase(BaseModel):
    url: str
    photo_type: str # PRZED / PO
    ai_status: str = "pending"
    ai_analysis_result: Optional[dict] = None

class TaskPhotoCreate(TaskPhotoBase):
    pass

class TaskPhoto(TaskPhotoBase):
    id: int
    task_id: int
    model_config = ConfigDict(from_attributes=True)



# SCHEMATY ZADANIA (Zaktualizowane)

class TaskBase(BaseModel):
    planned_date: date
    status: str = "Oczekujące"
    project_id: int
    location_id: int
    user_id: Optional[int] = None

class TaskCreate(TaskBase):
    pass

class Task(TaskBase):
    id: int
    project: Optional['ProjectBase'] = None 
    location: Optional[Location] = None
    user: Optional[User] = None
    
# lista zdjęć
    photos: List[TaskPhoto] = []

    model_config = ConfigDict(from_attributes=True)