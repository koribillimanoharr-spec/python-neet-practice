
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models import Product, Category
from ..schemas import ProductCreate, ProductResponse


router = APIRouter()


# ==========================================
# ADD PRODUCT
# ==========================================

@router.post("/", response_model=ProductResponse)
def add_product(
    product_data: ProductCreate,
    db: Session = Depends(get_db)
):

    if product_data.category_id is not None:
        category = db.query(Category).filter(
            Category.id == product_data.category_id
        ).first()

        if not category:
            raise HTTPException(
                status_code=404,
                detail="Category not found"
            )

    if product_data.barcode:
        existing_barcode = db.query(Product).filter(
            Product.barcode == product_data.barcode
        ).first()

        if existing_barcode:
            raise HTTPException(
                status_code=400,
                detail="Barcode already exists"
            )

    new_product = Product(**product_data.model_dump())

    db.add(new_product)
    db.commit()
    db.refresh(new_product)

    return new_product


# ==========================================
# GET ALL PRODUCTS
# ==========================================

@router.get("/", response_model=List[ProductResponse])
def get_products(db: Session = Depends(get_db)):

    return db.query(Product).filter(
        Product.is_active == True
    ).order_by(Product.id.desc()).all()


# ==========================================
# GET SINGLE PRODUCT
# ==========================================

@router.get("/{product_id}", response_model=ProductResponse)
def get_product(
    product_id: int,
    db: Session = Depends(get_db)
):

    product = db.query(Product).filter(
        Product.id == product_id,
        Product.is_active == True
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return product


# ==========================================
# UPDATE PRODUCT
# ==========================================

@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    product_data: ProductCreate,
    db: Session = Depends(get_db)
):

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if product_data.barcode:
        existing_barcode = db.query(Product).filter(
            Product.barcode == product_data.barcode,
            Product.id != product_id
        ).first()

        if existing_barcode:
            raise HTTPException(
                status_code=400,
                detail="Barcode already exists"
            )

    for key, value in product_data.model_dump().items():
        setattr(product, key, value)

    db.commit()
    db.refresh(product)

    return product


# ==========================================
# DELETE PRODUCT
# ==========================================

@router.delete("/{product_id}")
def delete_product(
    product_id: int,
    db: Session = Depends(get_db)
):

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    product.is_active = False

    db.commit()

    return {
        "status": "success",
        "message": "Product deleted successfully"
    }


# ==========================================
# SEARCH PRODUCTS
# ==========================================

@router.get("/search/{keyword}")
def search_products(
    keyword: str,
    db: Session = Depends(get_db)
):

    return db.query(Product).filter(
        Product.is_active == True,
        Product.name.ilike(f"%{keyword}%")
    ).all()


# ==========================================
# UPDATE STOCK
# ==========================================

@router.patch("/{product_id}/stock")
def update_stock(
    product_id: int,
    quantity: float,
    db: Session = Depends(get_db)
):

    product = db.query(Product).filter(
        Product.id == product_id,
        Product.is_active == True
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if product.stock + quantity < 0:
        raise HTTPException(
            status_code=400,
            detail="Insufficient stock"
        )

    product.stock += quantity

    db.commit()
    db.refresh(product)

    return {
        "status": "success",
        "product_name": product.name,
        "current_stock": product.stock
    }

# ==========================================
# CATEGORY MANAGEMENT
# ==========================================

# ADD CATEGORY
@router.post("/categories/")
def add_category(
    category_data: dict,
    db: Session = Depends(get_db)
):

    name = category_data.get("name", "").strip()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Category name is required"
        )

    existing = db.query(Category).filter(
        Category.name.ilike(name)
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Category already exists"
        )

    new_category = Category(
        name=name,
        description=category_data.get("description")
    )

    db.add(new_category)
    db.commit()
    db.refresh(new_category)

    return {
        "status": "success",
        "message": "Category added successfully",
        "category": {
            "id": new_category.id,
            "name": new_category.name,
            "description": new_category.description
        }
    }


# GET ALL CATEGORIES
@router.get("/categories/")
def get_categories(db: Session = Depends(get_db)):

    categories = db.query(Category).order_by(
        Category.name
    ).all()

    return categories


# GET SINGLE CATEGORY
@router.get("/categories/{category_id}")
def get_category(
    category_id: int,
    db: Session = Depends(get_db)
):

    category = db.query(Category).filter(
        Category.id == category_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    return category


# UPDATE CATEGORY
@router.put("/categories/{category_id}")
def update_category(
    category_id: int,
    category_data: dict,
    db: Session = Depends(get_db)
):

    category = db.query(Category).filter(
        Category.id == category_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    name = category_data.get("name", "").strip()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Category name is required"
        )

    existing = db.query(Category).filter(
        Category.name.ilike(name),
        Category.id != category_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Category already exists"
        )

    category.name = name
    category.description = category_data.get("description")

    db.commit()
    db.refresh(category)

    return {
        "status": "success",
        "message": "Category updated successfully",
        "category": category
    }


# DELETE CATEGORY
@router.delete("/categories/{category_id}")
def delete_category(
    category_id: int,
    db: Session = Depends(get_db)
):

    category = db.query(Category).filter(
        Category.id == category_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    products_using_category = db.query(Product).filter(
        Product.category_id == category_id
    ).count()

    if products_using_category > 0:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete category because products use it"
        )

    db.delete(category)
    db.commit()

    return {
        "status": "success",
        "message": "Category deleted successfully"
    }
