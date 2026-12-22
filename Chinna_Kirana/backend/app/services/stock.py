
from fastapi import HTTPException
from sqlalchemy.orm import Session

from ..models import Product, StockMovement


# --------------------------------
# ADD STOCK
# --------------------------------

def add_stock(
    db: Session,
    product_id: int,
    quantity: float,
    reference: str = "Manual Stock IN",
    notes: str = ""
):

    if quantity <= 0:
        raise HTTPException(
            status_code=400,
            detail="Quantity must be greater than zero"
        )

    product = db.query(Product).filter(
        Product.id == product_id,
        Product.is_active == True
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    product.stock += quantity

    movement = StockMovement(
        product_id=product_id,
        movement_type="IN",
        quantity=quantity,
        reference=reference,
        notes=notes
    )

    db.add(movement)
    db.commit()
    db.refresh(product)

    return product


# --------------------------------
# REDUCE STOCK
# --------------------------------

def reduce_stock(
    db: Session,
    product_id: int,
    quantity: float,
    reference: str = "Manual Stock OUT",
    notes: str = ""
):

    if quantity <= 0:
        raise HTTPException(
            status_code=400,
            detail="Quantity must be greater than zero"
        )

    product = db.query(Product).filter(
        Product.id == product_id,
        Product.is_active == True
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if product.stock < quantity:
        raise HTTPException(
            status_code=400,
            detail="Insufficient stock"
        )

    product.stock -= quantity

    movement = StockMovement(
        product_id=product_id,
        movement_type="OUT",
        quantity=quantity,
        reference=reference,
        notes=notes
    )

    db.add(movement)
    db.commit()
    db.refresh(product)

    return product
