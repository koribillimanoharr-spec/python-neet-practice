
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models import Supplier, Purchase, Payment
from ..schemas import SupplierCreate, SupplierResponse

router = APIRouter()


# ADD SUPPLIER
@router.post("/", response_model=SupplierResponse)
def add_supplier(
    supplier_data: SupplierCreate,
    db: Session = Depends(get_db)
):
    data = supplier_data.model_dump()

    new_supplier = Supplier(**data)

    db.add(new_supplier)
    db.commit()
    db.refresh(new_supplier)

    return new_supplier


# GET ALL SUPPLIERS
@router.get("/", response_model=List[SupplierResponse])
def get_suppliers(db: Session = Depends(get_db)):

    return db.query(Supplier).order_by(
        Supplier.id.desc()
    ).all()


# SEARCH SUPPLIER
@router.get("/search/{keyword}")
def search_supplier(
    keyword: str,
    db: Session = Depends(get_db)
):

    return db.query(Supplier).filter(
        (Supplier.name.ilike(f"%{keyword}%")) |
        (Supplier.phone.ilike(f"%{keyword}%"))
    ).all()


# GET SUPPLIER BY ID
@router.get("/{supplier_id}", response_model=SupplierResponse)
def get_supplier(
    supplier_id: int,
    db: Session = Depends(get_db)
):

    supplier = db.query(Supplier).filter(
        Supplier.id == supplier_id
    ).first()

    if not supplier:
        raise HTTPException(404, "Supplier not found")

    return supplier


# UPDATE SUPPLIER
@router.put("/{supplier_id}", response_model=SupplierResponse)
def update_supplier(
    supplier_id: int,
    supplier_data: SupplierCreate,
    db: Session = Depends(get_db)
):

    supplier = db.query(Supplier).filter(
        Supplier.id == supplier_id
    ).first()

    if not supplier:
        raise HTTPException(404, "Supplier not found")

    data = supplier_data.model_dump()

    for key, value in data.items():
        setattr(supplier, key, value)

    db.commit()
    db.refresh(supplier)

    return supplier


# DELETE SUPPLIER
@router.delete("/{supplier_id}")
def delete_supplier(
    supplier_id: int,
    db: Session = Depends(get_db)
):

    supplier = db.query(Supplier).filter(
        Supplier.id == supplier_id
    ).first()

    if not supplier:
        raise HTTPException(404, "Supplier not found")

    has_purchases = db.query(Purchase).filter(
        Purchase.supplier_id == supplier_id
    ).first()

    has_payments = db.query(Payment).filter(
        Payment.supplier_id == supplier_id
    ).first()

    if has_purchases or has_payments:
        raise HTTPException(
            400,
            "Cannot delete supplier with transaction history"
        )

    db.delete(supplier)
    db.commit()

    return {
        "status": "success",
        "message": "Supplier deleted successfully"
    }

