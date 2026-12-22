
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models import Customer, Sale, Payment
from ..schemas import CustomerCreate, CustomerResponse

router = APIRouter()


# --------------------------------
# ADD CUSTOMER
# --------------------------------

@router.post("/", response_model=CustomerResponse)
def add_customer(
    customer_data: CustomerCreate,
    db: Session = Depends(get_db)
):
    data = customer_data.model_dump()

    # Convert empty phone number to None
    if data.get("phone") == "":
        data["phone"] = None

    # Check duplicate phone number
    if data.get("phone"):
        existing = db.query(Customer).filter(
            Customer.phone == data["phone"]
        ).first()

        if existing:
            raise HTTPException(
                status_code=400,
                detail="Customer phone number already exists"
            )

    new_customer = Customer(**data)

    db.add(new_customer)
    db.commit()
    db.refresh(new_customer)

    return new_customer


# --------------------------------
# GET ALL CUSTOMERS
# --------------------------------

@router.get("/", response_model=List[CustomerResponse])
def get_customers(db: Session = Depends(get_db)):

    customers = db.query(Customer).order_by(
        Customer.id.desc()
    ).all()

    return customers


# --------------------------------
# SEARCH CUSTOMER
# Keep this before /{customer_id}
# --------------------------------

@router.get("/search/{keyword}")
def search_customer(
    keyword: str,
    db: Session = Depends(get_db)
):

    customers = db.query(Customer).filter(
        (Customer.name.ilike(f"%{keyword}%")) |
        (Customer.phone.ilike(f"%{keyword}%"))
    ).all()

    return customers


# --------------------------------
# GET CUSTOMER BY ID
# --------------------------------

@router.get("/{customer_id}", response_model=CustomerResponse)
def get_customer(
    customer_id: int,
    db: Session = Depends(get_db)
):

    customer = db.query(Customer).filter(
        Customer.id == customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    return customer


# --------------------------------
# UPDATE CUSTOMER
# --------------------------------

@router.put("/{customer_id}", response_model=CustomerResponse)
def update_customer(
    customer_id: int,
    customer_data: CustomerCreate,
    db: Session = Depends(get_db)
):

    customer = db.query(Customer).filter(
        Customer.id == customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    data = customer_data.model_dump()

    if data.get("phone") == "":
        data["phone"] = None

    if data.get("phone"):
        existing = db.query(Customer).filter(
            Customer.phone == data["phone"],
            Customer.id != customer_id
        ).first()

        if existing:
            raise HTTPException(
                status_code=400,
                detail="Phone number belongs to another customer"
            )

    for key, value in data.items():
        setattr(customer, key, value)

    db.commit()
    db.refresh(customer)

    return customer


# --------------------------------
# DELETE CUSTOMER
# Only if no transaction history
# --------------------------------

@router.delete("/{customer_id}")
def delete_customer(
    customer_id: int,
    db: Session = Depends(get_db)
):

    customer = db.query(Customer).filter(
        Customer.id == customer_id
    ).first()

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    has_sales = db.query(Sale).filter(
        Sale.customer_id == customer_id
    ).first()

    has_payments = db.query(Payment).filter(
        Payment.customer_id == customer_id
    ).first()

    if has_sales or has_payments:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete customer with transaction history"
        )

    db.delete(customer)
    db.commit()

    return {
        "status": "success",
        "message": "Customer deleted successfully"
    }

