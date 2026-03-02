
from datetime import timedelta, date
import shutil 
from fastapi.staticfiles import StaticFiles 
from fastapi import File, UploadFile, Form 
from typing import List
from fastapi import FastAPI, Depends, HTTPException, status, BackgroundTasks
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session, joinedload
from jose import JWTError, jwt
from ai_service import analyze_photo_background
from database import engine, SessionLocal
import models
import schemas
from security import (
    get_password_hash,
    verify_password,
    create_access_token,
    ACCESS_TOKEN_EXPIRE_MINUTES,
    SECRET_KEY,
    ALGORITHM
)
from fastapi.staticfiles import StaticFiles
from fastapi import File, UploadFile, Form 

# 2. KONFIGURACJA


# Tworzenie tabel
models.Base.metadata.create_all(bind=engine)

# tworzenie sesji
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Auth
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# Strażnik
async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
        
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        raise credentials_exception
    return user


# 3. START APLIKACJI

app = FastAPI()

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# 4. ENDPOINTY PUBLICZNE

@app.post("/token")
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}


@app.post("/users/", response_model=schemas.User)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    if user.region_id:
        db_region = db.query(models.Region).filter(models.Region.id == user.region_id).first()
        if not db_region:
            raise HTTPException(status_code=404, detail=f"Region with id {user.region_id} not found")

    hashed_pwd = get_password_hash(user.password)
    new_user = models.User(
        email=user.email,
        name=user.name,
        hashed_password=hashed_pwd,
        role=user.role,
        region_id=user.region_id,
        is_active=True # Domyślnie aktywny
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user



# 5. ENDPOINTY CHRONIONE


@app.get("/users/me", response_model=schemas.User)
async def read_users_me(current_user: models.User = Depends(get_current_user)):
    return current_user

@app.get("/users/", response_model=List[schemas.User])
def read_users(
    skip: int = 0, limit: int = 100, db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return db.query(models.User).offset(skip).limit(limit).all()



# 6. ZASOBY (Regiony, Klienci, Marki, Lokalizacje)


# REGIONY 
@app.post("/regions/", response_model=schemas.Region)
def create_region(region: schemas.RegionCreate, db: Session = Depends(get_db)):
    db_region = db.query(models.Region).filter(models.Region.name == region.name).first()
    if db_region:
        raise HTTPException(status_code=400, detail="Region with this name already exists")
    new_region = models.Region(name=region.name)
    db.add(new_region)
    db.commit()
    db.refresh(new_region)
    return new_region

@app.get("/regions/", response_model=List[schemas.Region])
def read_regions(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Region).offset(skip).limit(limit).all()

# SIECI 
@app.post("/chains/", response_model=schemas.Chain)
def create_chain(chain: schemas.ChainCreate, db: Session = Depends(get_db)):
    db_chain = db.query(models.Chain).filter(models.Chain.name == chain.name).first()
    if db_chain:
        raise HTTPException(status_code=400, detail="Chain already exists")
    new_chain = models.Chain(name=chain.name)
    db.add(new_chain)
    db.commit()
    db.refresh(new_chain)
    return new_chain

@app.get("/chains/", response_model=List[schemas.Chain])
def read_chains(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Chain).offset(skip).limit(limit).all()

# KLIENCI 
@app.post("/clients/", response_model=schemas.Client)
def create_client(client: schemas.ClientCreate, db: Session = Depends(get_db)):
    db_client = db.query(models.Client).filter(models.Client.name == client.name).first()
    if db_client:
        raise HTTPException(status_code=400, detail="Client already exists")
    new_client = models.Client(name=client.name)
    db.add(new_client)
    db.commit()
    db.refresh(new_client)
    return new_client

@app.get("/clients/", response_model=List[schemas.Client])
def read_clients(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Client).offset(skip).limit(limit).all()

#  MARKI 
@app.post("/brands/", response_model=schemas.Brand)
def create_brand(brand: schemas.BrandCreate, db: Session = Depends(get_db)):
    db_client = db.query(models.Client).filter(models.Client.id == brand.client_id).first()
    if not db_client:
        raise HTTPException(status_code=404, detail="Client not found")
    
    new_brand = models.Brand(name=brand.name, client_id=brand.client_id)
    db.add(new_brand)
    db.commit()
    db.refresh(new_brand)
    return new_brand

@app.get("/brands/", response_model=List[schemas.Brand])
def read_brands(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Brand).offset(skip).limit(limit).all()

# LOKALIZACJE 
@app.post("/locations/", response_model=schemas.Location)
def create_location(location: schemas.LocationCreate, db: Session = Depends(get_db)):
    if location.brand_id and not db.query(models.Brand).filter(models.Brand.id == location.brand_id).first():
         raise HTTPException(status_code=404, detail="Brand not found")
    if location.region_id and not db.query(models.Region).filter(models.Region.id == location.region_id).first():
        raise HTTPException(status_code=404, detail="Region not found")
    if location.chain_id and not db.query(models.Chain).filter(models.Chain.id == location.chain_id).first():
        raise HTTPException(status_code=404, detail="Chain not found")

    new_location = models.Location(
        name=location.name,
        address=location.address,
        city=location.city,
        latitude=location.latitude,
        longitude=location.longitude,
        brand_id=location.brand_id,
        region_id=location.region_id,
        chain_id=location.chain_id
    )
    db.add(new_location)
    db.commit()
    db.refresh(new_location)
    return new_location

@app.get("/locations/", response_model=List[schemas.Location])
def read_locations(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Location).options(
        joinedload(models.Location.brand),
        joinedload(models.Location.region),
        joinedload(models.Location.chain)
    ).offset(skip).limit(limit).all()



# 7. PROJEKTY I ZADANIA


@app.post("/projects/", response_model=schemas.Project)
def create_project(
    project_data: schemas.ProjectCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # 1. Projekt
    db_project = models.Project(
        name=project_data.name,
        description=project_data.description,
        status=project_data.status,
        custom_fields=project_data.custom_fields
    )
    
    # 2. Marki
    if project_data.brand_ids:
        selected_brands = db.query(models.Brand).filter(models.Brand.id.in_(project_data.brand_ids)).all()
        db_project.brands = selected_brands
    
    # 3. Lokalizacje (Bezpośrednie przypisanie - opcjonalne, bo mamy logikę automatyczną)
    selected_locations = []
    if project_data.location_ids:
        selected_locations = db.query(models.Location).filter(models.Location.id.in_(project_data.location_ids)).all()
        db_project.locations = selected_locations

    db.add(db_project)
    db.commit()
    db.refresh(db_project)

    # 4. AUTOMATYKA: Generowanie Zadań (Tasks)
    if selected_locations:
        default_date = date.today() + timedelta(days=1)
        for loc in selected_locations:
            # Przypisz montera z regionu
            assigned_monter = db.query(models.User).filter(
                models.User.region_id == loc.region_id,
                models.User.role == "Monter"
            ).first()

            new_task = models.Task(
                planned_date=default_date,
                status="Oczekujące",
                project_id=db_project.id,
                location_id=loc.id,
                user_id=assigned_monter.id if assigned_monter else None
            )
            db.add(new_task)
        db.commit()

    return db_project

@app.get("/projects/", response_model=List[schemas.Project])
def read_projects(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Project).options(
        joinedload(models.Project.brands),
        # Nie ładujemy locations bezpośrednio, bo są ciężkie.
        # Frontend może je pobrać przez tasks w szczegółach.
    ).offset(skip).limit(limit).all()

# SZCZEGÓŁY PROJEKTU 
@app.get("/projects/{project_id}", response_model=schemas.Project)
def read_project_details(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # To jest JEDYNA definicja tego endpointu (używamy tej poprawnej)
    project = db.query(models.Project)\
        .options(
            joinedload(models.Project.brands),
            # Pobieramy ZADANIA (to jest główne źródło prawdy)
            joinedload(models.Project.tasks).joinedload(models.Task.user),
            joinedload(models.Project.tasks).joinedload(models.Task.location),
            joinedload(models.Project.tasks).joinedload(models.Task.photos)
        )\
        .filter(models.Project.id == project_id)\
        .first()

    if project is None:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return project

# ZADANIA I ZDJĘCIA

@app.get("/tasks/", response_model=List[schemas.Task])
def read_tasks(skip: int = 0, limit: int = 500, db: Session = Depends(get_db)):
    return db.query(models.Task).options(
        joinedload(models.Task.project),
        joinedload(models.Task.location),
        joinedload(models.Task.user),
        joinedload(models.Task.photos)
    ).offset(skip).limit(limit).all()

# 3.ENDPOINT DO WGRYWANIA ZDJĘĆ 
@app.post("/tasks/{task_id}/upload-photo/", response_model=schemas.TaskPhoto)
def upload_task_photo(
    task_id: int,
    photo_type: str = Form(...), # Pobieramy typ jako pole formularza
    file: UploadFile = File(...), # Pobieramy plik
    background_tasks: BackgroundTasks = None, # Wstrzykiwanie zadań w tle
    db: Session = Depends(get_db)
):
    # Sprawdź zadanie
    db_task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")

    # Generowanie nazwy pliku (np. task_1_PO_nazwapliku.jpg)
    file_location = f"uploads/task_{task_id}_{photo_type}_{file.filename}"
    
    # Zapis fizyczny na dysku
    with open(file_location, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Zapis w bazie danych
    # Tworzymy URL lokalnego adresu
    full_url = f"http://127.0.0.1:8000/{file_location}"

    new_photo = models.TaskPhoto(
        url=full_url,
        photo_type=photo_type,
        task_id=task_id,
        ai_status="pending"
    )
    db.add(new_photo)
    db.commit()
    db.refresh(new_photo)

    # Uruchomienie AI
    if background_tasks:
        background_tasks.add_task(analyze_photo_background, new_photo.id, db)

    return new_photo