
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models import Product, StockMovement

router = APIRouter()


# --------------------------------
# GET ALL INVENTORY
# --------------------------------

@router.get("/")
def get_inventory(db: Session = Depends(get_db)):

    products = db.query(Product).filter(
        Product.is_active == True
    ).order_by(Product.name).all()

    return [
        {
            "product_id": p.id,
            "name": p.name,
            "company": p.company,
            "unit": p.unit,
            "stock": p.stock,
            "low_stock_limit": p.low_stock_limit,
            "purchase_price": p.purchase_price,
            "retail_price": p.retail_price,
            "wholesale_price": p.wholesale_price,
            "stock_status": (
                "Low Stock"
                if p.stock <= p.low_stock_limit
                else "Available"
            )
        }
        for p in products
    ]


# --------------------------------
# GET LOW STOCK PRODUCTS
# --------------------------------

@router.get("/low-stock")
def get_low_stock(db: Session = Depends(get_db)):

    products = db.query(Product).filter(
        Product.stock <= Product.low_stock_limit,
        Product.is_active == True
    ).all()

    return products


# --------------------------------
# ADJUST STOCK
# --------------------------------

@router.post("/adjust")
def adjust_stock(
    product_id: int,
    quantity: float,
    movement_type: str,
    notes: str = "",
    db: Session = Depends(get_db)
):

    product = db.query(Product).filter(
        Product.id == product_id,
        Product.is_active == True
    ).first()

    if not product:
        raise HTTPException(404, "Product not found")

    if quantity <= 0:
        raise HTTPException(400, "Quantity must be greater than zero")

    if movement_type not in ["IN", "OUT"]:
        raise HTTPException(
            400,
            "Movement type must be IN or OUT"
        )

    if movement_type == "IN":
        product.stock += quantity

    else:
        if product.stock < quantity:
            raise HTTPException(400, "Insufficient stock")

        product.stock -= quantity

    movement = StockMovement(
        product_id=product_id,
        movement_type=movement_type,
        quantity=quantity,
        reference="Manual Adjustment",
        notes=notes
    )

    db.add(movement)
    db.commit()
    db.refresh(product)

    return {
        "status": "success",
        "message": "Stock adjusted successfully",
        "product_name": product.name,
        "current_stock": product.stock
    }


# --------------------------------
# STOCK MOVEMENT HISTORY
# --------------------------------

@router.get("/history")
def get_stock_history(db: Session = Depends(get_db)):

    movements = db.query(StockMovement).order_by(
        StockMovement.id.desc()
    ).all()

    return [
        {
            "id": movement.id,
            "product_id": movement.product_id,
            "product_name": movement.product.name,
            "movement_type": movement.movement_type,
            "quantity": movement.quantity,
            "reference": movement.reference,
            "notes": movement.notes,
            "created_at": movement.created_at
        }
        for movement in movements
    ]

