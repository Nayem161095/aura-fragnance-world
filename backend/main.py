from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from jose import JWTError, jwt

import models, auth
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Aura Fragrance World - Catalog, Brand & Auth API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

# ================= PYDANTIC SCHEMAS =================
class UserRegister(BaseModel):
    name: str
    email: str
    password: str
    phone: Optional[str] = None
    address: Optional[str] = None
    role: str = "customer"

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None

class PerfumeCreate(BaseModel):
    name: str
    brand_name: str      # e.g., Dior, Chanel, Armaf
    category_name: str   # e.g., Woody, Floral, Fresh
    gender: str          # "Men", "Women", or "Unisex"
    price: float
    size_ml: int = 100
    description: Optional[str] = None
    image_url: Optional[str] = None
    stock: int

# ================= AUTH & RBAC =================
def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(token, auth.SECRET_KEY, algorithms=[auth.ALGORITHM])
        email = payload.get("sub")
        if not isinstance(email, str):
            raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Token expired or invalid")
    
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

def get_admin_user(current_user: models.User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Access denied: Admins only")
    return current_user

# ================= 1. AUTHENTICATION & PROFILE =================
@app.post("/register", tags=["Authentication"])
def register(user: UserRegister, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    new_user = models.User(
        name=user.name,
        email=user.email,
        hashed_password=auth.get_password_hash(user.password),
        phone=user.phone,
        address=user.address,
        role=user.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"message": "Registration successful", "user_id": new_user.id, "role": new_user.role}

@app.post("/login", tags=["Authentication"])
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if user is None or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")
    token = auth.create_access_token(data={"sub": user.email, "role": user.role})
    return {"access_token": token, "token_type": "bearer", "role": user.role, "name": user.name}

@app.get("/profile", tags=["Customer"])
def get_profile(current_user: models.User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "phone": current_user.phone,
        "address": current_user.address,
        "role": current_user.role
    }

@app.put("/profile", tags=["Customer"])
def update_profile(data: ProfileUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    if data.name is not None: current_user.name = data.name
    if data.phone is not None: current_user.phone = data.phone
    if data.address is not None: current_user.address = data.address
    db.commit()
    return {"message": "Profile updated successfully"}

# ================= 2. PUBLIC STOREFRONT (CATEGORY, BRAND, MEN/WOMEN) =================
@app.get("/categories", tags=["Public Store"])
def get_all_categories(db: Session = Depends(get_db)):
    return db.query(models.Category).all()

@app.get("/brands", tags=["Public Store"])
def get_all_brands(db: Session = Depends(get_db)):
    return db.query(models.Brand).all()

@app.get("/products", tags=["Public Store"])
def get_products(
    category: Optional[str] = None,
    brand: Optional[str] = None,
    gender: Optional[str] = None,  # e.g., Men, Women, Unisex
    db: Session = Depends(get_db)
):
    query = db.query(models.Perfume)
    
    if category:
        query = query.join(models.Category).filter(models.Category.name.ilike(category))
    if brand:
        query = query.join(models.Brand).filter(models.Brand.name.ilike(brand))
    if gender:
        query = query.filter(models.Perfume.gender.ilike(gender))
        
    perfumes = query.all()
    return [
        {
            "id": p.id,
            "name": p.name,
            "brand": p.brand.name if p.brand else None,
            "category": p.category.name if p.category else None,
            "gender": p.gender,
            "price": p.price,
            "size_ml": p.size_ml,
            "description": p.description,
            "image_url": p.image_url,
            "stock": p.stock
        }
        for p in perfumes
    ]

# Shortcut endpoints to view Men or Women perfumes separately
@app.get("/products/men", tags=["Public Store"])
def get_men_perfumes(db: Session = Depends(get_db)):
    return get_products(gender="Men", db=db)

@app.get("/products/women", tags=["Public Store"])
def get_women_perfumes(db: Session = Depends(get_db)):
    return get_products(gender="Women", db=db)

# ================= 3. ADMIN PANEL (ADD & MANAGE PERFUMES) =================
@app.post("/admin/products", tags=["Admin Panel"])
def add_perfume(data: PerfumeCreate, db: Session = Depends(get_db), admin: models.User = Depends(get_admin_user)):
    # 1. Validate Gender
    if data.gender not in ["Men", "Women", "Unisex"]:
        raise HTTPException(status_code=400, detail="Gender must be 'Men', 'Women', or 'Unisex'")

    # 2. Auto-create Category if it does not exist
    category = db.query(models.Category).filter(models.Category.name.ilike(data.category_name)).first()
    if not category:
        category = models.Category(name=data.category_name.strip().title())
        db.add(category)
        db.commit()
        db.refresh(category)

    # 3. Auto-create Brand if it does not exist
    brand = db.query(models.Brand).filter(models.Brand.name.ilike(data.brand_name)).first()
    if not brand:
        brand = models.Brand(name=data.brand_name.strip().title())
        db.add(brand)
        db.commit()
        db.refresh(brand)

    # 4. Save new perfume
    new_perfume = models.Perfume(
        name=data.name,
        gender=data.gender,
        price=data.price,
        size_ml=data.size_ml,
        description=data.description,
        image_url=data.image_url,
        stock=data.stock,
        category_id=category.id,
        brand_id=brand.id
    )
    db.add(new_perfume)
    db.commit()
    db.refresh(new_perfume)
    return {
        "message": "Perfume added successfully",
        "id": new_perfume.id,
        "name": new_perfume.name,
        "brand": brand.name,
        "category": category.name,
        "gender": new_perfume.gender
    }

@app.get("/admin/customers", tags=["Admin Panel"])
def all_customers(db: Session = Depends(get_db), admin: models.User = Depends(get_admin_user)):
    customers = db.query(models.User).filter(models.User.role == "customer").all()
    return [{"id": c.id, "name": c.name, "email": c.email, "phone": c.phone, "address": c.address} for c in customers]
