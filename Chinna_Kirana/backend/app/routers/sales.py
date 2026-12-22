
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from datetime import datetime
from uuid import uuid4

from ..database import get_db
from ..models import Sale, SaleItem, Product, StockMovement
from ..schemas import SaleCreate

router = APIRouter()


# --------------------------------
# CREATE SALE / GENERATE INVOICE
# --------------------------------

@router.post("/")
def create_sale(
    sale_data: SaleCreate,
    db: Session = Depends(get_db)
):

    if not sale_data.items:
        raise HTTPException(400, "Sale must contain at least one product")

    if sale_data.discount < 0 or sale_data.paid_amount < 0:
        raise HTTPException(400, "Discount and paid amount cannot be negative")

    subtotal = 0
    gst_amount = 0
    sale_items = []

    # Validate products and calculate bill
    for item in sale_data.items:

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

        if product.stock < item.quantity:
            raise HTTPException(
                400,
                f"Insufficient stock for {product.name}"
            )

        # Use the price supplied in the billing request
        price = item.price

        if price < 0:
            raise HTTPException(400, "Product price cannot be negative")

        gst_percent = item.gst_percent

        if gst_percent < 0:
            raise HTTPException(400, "GST cannot be negative")

        item_subtotal = item.quantity * price
        item_gst = item_subtotal * gst_percent / 100
        item_total = item_subtotal + item_gst

        subtotal += item_subtotal
        gst_amount += item_gst

        sale_items.append({
            "product": product,
            "quantity": item.quantity,
            "price": price,
            "gst_percent": gst_percent,
            "total": item_total
        })

    if sale_data.discount > subtotal + gst_amount:
        raise HTTPException(400, "Discount cannot exceed the bill amount")

    total_amount = subtotal + gst_amount - sale_data.discount

    if sale_data.paid_amount > total_amount:
        raise HTTPException(400, "Paid amount cannot exceed bill total")

    balance_amount = total_amount - sale_data.paid_amount

    invoice_number = "CK-S-" + datetime.now().strftime("%Y%m%d") + "-" + uuid4().hex[:6].upper()

    try:
        new_sale = Sale(
            invoice_number=invoice_number,
            customer_id=sale_data.customer_id,
            sale_type=sale_data.sale_type,
            subtotal=subtotal,
            discount=sale_data.discount,
            gst_amount=gst_amount,
            total_amount=total_amount,
            paid_amount=sale_data.paid_amount,
            balance_amount=balance_amount,
            payment_method=sale_data.payment_method,
            sale_date=datetime.now()
        )

        db.add(new_sale)
        db.flush()

        # Save sale items and reduce stock
        for item in sale_items:

            product = item["product"]

            sale_item = SaleItem(
                sale_id=new_sale.id,
                product_id=product.id,
                quantity=item["quantity"],
                price=item["price"],
                gst_percent=item["gst_percent"],
                total=item["total"]
            )

            db.add(sale_item)

            product.stock -= item["quantity"]

            movement = StockMovement(
                product_id=product.id,
                movement_type="OUT",
                quantity=item["quantity"],
                reference=invoice_number,
                notes="Stock reduced through sales invoice"
            )

            db.add(movement)

        db.commit()
        db.refresh(new_sale)

        return {
            "status": "success",
            "message": "Sale created successfully",
            "invoice_number": new_sale.invoice_number,
            "subtotal": new_sale.subtotal,
            "discount": new_sale.discount,
            "gst_amount": new_sale.gst_amount,
            "total_amount": new_sale.total_amount,
            "paid_amount": new_sale.paid_amount,
            "balance_amount": new_sale.balance_amount
        }

    except Exception:
        db.rollback()
        raise


# --------------------------------
# GET ALL SALES
# --------------------------------

@router.get("/")
def get_sales(db: Session = Depends(get_db)):

    return db.query(Sale).order_by(
        Sale.id.desc()
    ).all()


# --------------------------------
# GET SALE BY ID
# --------------------------------

@router.get("/{sale_id}")
def get_sale(
    sale_id: int,
    db: Session = Depends(get_db)
):

    sale = db.query(Sale).filter(
        Sale.id == sale_id
    ).first()

    if not sale:
        raise HTTPException(404, "Sale not found")

    return sale


# --------------------------------
# GET SALE BY INVOICE NUMBER
# --------------------------------

@router.get("/invoice/{invoice_number}")
def get_sale_by_invoice(
    invoice_number: str,
    db: Session = Depends(get_db)
):

    sale = db.query(Sale).filter(
        Sale.invoice_number == invoice_number
    ).first()

    if not sale:
        raise HTTPException(404, "Invoice not found")

    return sale

