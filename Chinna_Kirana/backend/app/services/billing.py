
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from uuid import uuid4

from ..database import get_db
from ..models import Purchase, PurchaseItem, Product, StockMovement, Supplier
from ..schemas import PurchaseCreate

router = APIRouter()


# --------------------------------
# CREATE PURCHASE
# --------------------------------

@router.post("/")
def create_purchase(
    purchase_data: PurchaseCreate,
    db: Session = Depends(get_db)
):

    if not purchase_data.items:
        raise HTTPException(400, "Purchase must contain at least one product")

    if purchase_data.paid_amount < 0:
        raise HTTPException(400, "Paid amount cannot be negative")

    # Validate supplier
    if purchase_data.supplier_id is not None:
        supplier = db.query(Supplier).filter(
            Supplier.id == purchase_data.supplier_id
        ).first()

        if not supplier:
            raise HTTPException(404, "Supplier not found")

    subtotal = 0
    gst_amount = 0
    purchase_items = []

    # Calculate purchase bill
    for item in purchase_data.items:

        product = db.query(Product).filter(
            Product.id == item.product_id,
            Product.is_active == True
        ).first()

        if not product:
            raise HTTPException(
                404,
                f"Product ID {item.product_id} not found"
            )

        if item.quantity <= 0:
            raise HTTPException(400, "Quantity must be greater than zero")

        if item.price < 0 or item.gst_percent < 0:
            raise HTTPException(400, "Price and GST cannot be negative")

        item_subtotal = item.quantity * item.price
        item_gst = item_subtotal * item.gst_percent / 100
        item_total = item_subtotal + item_gst

        subtotal += item_subtotal
        gst_amount += item_gst

        purchase_items.append({
            "product": product,
            "quantity": item.quantity,
            "price": item.price,
            "gst_percent": item.gst_percent,
            "total": item_total
        })

    total_amount = subtotal + gst_amount

    if purchase_data.paid_amount > total_amount:
        raise HTTPException(400, "Paid amount cannot exceed purchase total")

    balance_amount = total_amount - purchase_data.paid_amount

    invoice_number = (
        "CK-P-" +
        datetime.now().strftime("%Y%m%d") +
        "-" +
        uuid4().hex[:6].upper()
    )

    try:
        new_purchase = Purchase(
            invoice_number=invoice_number,
            supplier_id=purchase_data.supplier_id,
            subtotal=subtotal,
            gst_amount=gst_amount,
            total_amount=total_amount,
            paid_amount=purchase_data.paid_amount,
            balance_amount=balance_amount,
            purchase_date=datetime.now()
        )

        db.add(new_purchase)
        db.flush()

        # Save purchase items and increase stock
        for item in purchase_items:

            product = item["product"]

            purchase_item = PurchaseItem(
                purchase_id=new_purchase.id,
                product_id=product.id,
                quantity=item["quantity"],
                price=item["price"],
                gst_percent=item["gst_percent"],
                total=item["total"]
            )

            db.add(purchase_item)

            product.stock += item["quantity"]

            movement = StockMovement(
                product_id=product.id,
                movement_type="IN",
                quantity=item["quantity"],
                reference=invoice_number,
                notes="Stock increased through purchase"
            )

            db.add(movement)

        db.commit()
        db.refresh(new_purchase)

        return {
            "status": "success",
            "message": "Purchase recorded successfully",
            "invoice_number": new_purchase.invoice_number,
            "subtotal": new_purchase.subtotal,
            "gst_amount": new_purchase.gst_amount,
            "total_amount": new_purchase.total_amount,
            "paid_amount": new_purchase.paid_amount,
            "balance_amount": new_purchase.balance_amount
        }

    except Exception:
        db.rollback()
        raise


# --------------------------------
# GET ALL PURCHASES
# --------------------------------

@router.get("/")
def get_purchases(db: Session = Depends(get_db)):

    return db.query(Purchase).order_by(
        Purchase.id.desc()
    ).all()


# --------------------------------
# GET PURCHASE BY ID
# --------------------------------

@router.get("/{purchase_id}")
def get_purchase(
    purchase_id: int,
    db: Session = Depends(get_db)
):

    purchase = db.query(Purchase).filter(
        Purchase.id == purchase_id
    ).first()

    if not purchase:
        raise HTTPException(404, "Purchase not found")

    return purchase


# --------------------------------
# GET PURCHASE BY INVOICE NUMBER
# --------------------------------

@router.get("/invoice/{invoice_number}")
def get_purchase_by_invoice(
    invoice_number: str,
    db: Session = Depends(get_db)
):

    purchase = db.query(Purchase).filter(
        Purchase.invoice_number == invoice_number
    ).first()

    if not purchase:
        raise HTTPException(404, "Purchase invoice not found")

    return purchase
