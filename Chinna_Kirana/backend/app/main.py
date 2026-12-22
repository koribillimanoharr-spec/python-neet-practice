
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from .database import Base, engine

# Import models so SQLAlchemy knows all database tables
from . import models

# Import routers
from .routers import (
    dashboard,
    products,
    sales,
    purchases,
    customers,
    suppliers,
    inventory,
    reports
)


# ==========================================
# PROJECT PATHS
# ==========================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]
FRONTEND_DIR = PROJECT_ROOT / "frontend"


# ==========================================
# FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="Chinna Kirana ERP",
    description="Complete Wholesale and Retail Kirana Shop Management System",
    version="1.0.0"
)


# ==========================================
# CREATE DATABASE TABLES
# ==========================================

Base.metadata.create_all(bind=engine)


# ==========================================
# FRONTEND STATIC FILES
# ==========================================



# ==========================================
# FRONTEND HOME PAGE
# ==========================================

@app.get("/")
def home():
    return FileResponse(FRONTEND_DIR / "index.html")


# ==========================================
# CONNECT BACKEND ROUTERS
# ==========================================

app.include_router(
    dashboard.router,
    prefix="/api/dashboard",
    tags=["Dashboard"]
)

app.include_router(
    products.router,
    prefix="/api/products",
    tags=["Products"]
)

app.include_router(
    sales.router,
    prefix="/api/sales",
    tags=["Sales"]
)

app.include_router(
    purchases.router,
    prefix="/api/purchases",
    tags=["Purchases"]
)

app.include_router(
    customers.router,
    prefix="/api/customers",
    tags=["Customers"]
)

app.include_router(
    suppliers.router,
    prefix="/api/suppliers",
    tags=["Suppliers"]
)

app.include_router(
    inventory.router,
    prefix="/api/inventory",
    tags=["Inventory"]
)

app.include_router(
    reports.router,
    prefix="/api/reports",
    tags=["Reports"]
)


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/api/health", tags=["System"])
def health_check():
    return {
        "status": "success",
        "message": "Chinna Kirana ERP backend is running"
    }
    
app.mount(
    "/",
    StaticFiles(directory=str(FRONTEND_DIR), html=True),
    name="frontend"
)
