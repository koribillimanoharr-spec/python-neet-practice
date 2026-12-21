
from pathlib import Path

from fastapi import FastAPI, Depends, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from pydantic import BaseModel, Field

from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from .models import Product


# --------------------------------
# Project folder paths
# --------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[2]

FRONTEND_DIR = PROJECT_ROOT / "frontend"


# --------------------------------
# Create FastAPI application
# --------------------------------

app = FastAPI(
    title="Smart Kirana ERP",
    description="Wholesale and Retail Kirana Shop Management",
    version="1.0.0"
)


# --------------------------------
# Connect CSS and JavaScript files
# --------------------------------

app.mount(
    "/static",
    StaticFiles(directory=str(FRONTEND_DIR)),
    name="static"
)


# --------------------------------
# Create database tables
# --------------------------------

Base.metadata.create_all(bind=engine)


# --------------------------------
# Product input validation
# --------------------------------

class ProductInput(BaseModel):

    name: str = Field(min_length=1, max_length=150)

    company: str = ""

    category: str = "General"

    unit: str = "pcs"

    purchase_price: float = Field(default=0, ge=0)

    retail_price: float = Field(default=0, ge=0)

    wholesale_price: float = Field(default=0, ge=0)

    stock: float = Field(default=0, ge=0)

    low_stock_limit: float = Field(default=5, ge=0)

    gst_percent: float = Field(default=0, ge=0, le=100)


class StockChange(BaseModel):

    quantity: float


# --------------------------------
# Main dashboard
# --------------------------------

@app.get("/")
def home():

    return FileResponse(FRONTEND_DIR / "index.html")


# --------------------------------
# Product page
# --------------------------------

@app.get("/products-page")
def products_page():

    return FileResponse(FRONTEND_DIR / "products.html")


@app.get("/test-products")
def test_products():
    return {
        "message": "Products route is working",
        "frontend_path": str(FRONTEND_DIR),
        "file_exists": (FRONTEND_DIR / "products.html").exists()
    }


# --------------------------------
# Backend health check
# --------------------------------

@app.get("/api/health")
def health():

    return {
        "status": "OK",
        "message": "Smart Kirana ERP is running"
    }


# --------------------------------
# Get all products
# --------------------------------

@app.get("/api/products")
def get_products(
    search: str = "",
    db: Session = Depends(get_db)
):

    query = db.query(Product)

    if search.strip():

        query = query.filter(
            Product.name.ilike(f"%{search.strip()}%")
        )

    return query.order_by(Product.id.desc()).all()


# --------------------------------
# Add product
# --------------------------------

@app.post("/api/products", status_code=201)
def add_product(
    data: ProductInput,
    db: Session = Depends(get_db)
):

    product = Product(**data.dict())

    db.add(product)

    db.commit()

    db.refresh(product)

    return product


# --------------------------------
# Update product
# --------------------------------

@app.put("/api/products/{product_id}")
def update_product(
    product_id: int,
    data: ProductInput,
    db: Session = Depends(get_db)
):

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if product is None:

        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    for key, value in data.dict().items():

        setattr(product, key, value)

    db.commit()

    db.refresh(product)

    return product


# --------------------------------
# Delete product
# --------------------------------

@app.delete("/api/products/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db)
):

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if product is None:

        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    db.delete(product)

    db.commit()

    return {
        "message": "Product deleted successfully"
    }


# --------------------------------
# Update stock
# --------------------------------

@app.post("/api/products/{product_id}/stock")
def change_stock(
    product_id: int,
    data: StockChange,
    db: Session = Depends(get_db)
):

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if product is None:

        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if product.stock + data.quantity < 0:

        raise HTTPException(
            status_code=400,
            detail="Stock cannot become negative"
        )

    product.stock += data.quantity

    db.commit()

    db.refresh(product)

    return product


# --------------------------------
# Dashboard information
# --------------------------------

@app.get("/api/dashboard")
def dashboard(
    db: Session = Depends(get_db)
):

    products = db.query(Product).all()

    low_stock = [
        p for p in products
        if p.stock <= p.low_stock_limit
    ]

    stock_value = sum(
        p.stock * p.purchase_price
        for p in products
    )

    return {

        "product_count": len(products),

        "stock_value": round(stock_value, 2),

        "low_stock_count": len(low_stock),

        "low_stock": [

            {
                "id": p.id,
                "name": p.name,
                "stock": p.stock,
                "unit": p.unit
            }

            for p in low_stock[:10]
        ]
    }
