
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Product, Customer, Supplier, Sale, Purchase


router = APIRouter()


# ==========================================
# DASHBOARD SUMMARY
# ==========================================

@router.get("/")
def get_dashboard(db: Session = Depends(get_db)):

    product_count = db.query(Product).count()

    customer_count = db.query(Customer).count()

    supplier_count = db.query(Supplier).count()

    total_sales = db.query(Sale).count()

    total_purchases = db.query(Purchase).count()

    low_stock_products = db.query(Product).filter(
        Product.stock <= Product.low_stock_limit,
        Product.is_active == True
    ).all()

    return {
        "status": "success",
        "product_count": product_count,
        "customer_count": customer_count,
        "supplier_count": supplier_count,
        "total_sales": total_sales,
        "total_purchases": total_purchases,
        "low_stock_count": len(low_stock_products),
        "low_stock_products": [
            {
                "id": product.id,
                "name": product.name,
                "stock": product.stock,
                "low_stock_limit": product.low_stock_limit
            }
            for product in low_stock_products
        ]
    }
