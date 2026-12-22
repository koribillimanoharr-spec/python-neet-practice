
from sqlalchemy import (
    Column, Integer, String, Float, ForeignKey,
    DateTime, Date, Boolean, Text
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from .database import Base


# ==========================================
# 1. PRODUCT CATEGORIES
# ==========================================

class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    description = Column(String(255))


# ==========================================
# 2. PRODUCTS
# ==========================================

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False, index=True)
    barcode = Column(String(100), unique=True, nullable=True)
    company = Column(String(150))
    category_id = Column(Integer, ForeignKey("categories.id"))
    unit = Column(String(30), default="Piece")

    purchase_price = Column(Float, default=0)
    retail_price = Column(Float, default=0)
    wholesale_price = Column(Float, default=0)

    gst_percent = Column(Float, default=0)
    stock = Column(Float, default=0)
    low_stock_limit = Column(Float, default=5)

    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())

    category = relationship("Category")


# ==========================================
# 3. CUSTOMERS
# ==========================================

class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    phone = Column(String(20), unique=True)
    address = Column(Text)
    customer_type = Column(String(30), default="Retail")
    opening_balance = Column(Float, default=0)
    created_at = Column(DateTime, server_default=func.now())


# ==========================================
# 4. SUPPLIERS
# ==========================================

class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    phone = Column(String(20))
    address = Column(Text)
    gst_number = Column(String(30))
    opening_balance = Column(Float, default=0)
    created_at = Column(DateTime, server_default=func.now())


# ==========================================
# 5. SALES
# ==========================================

class Sale(Base):
    __tablename__ = "sales"

    id = Column(Integer, primary_key=True, index=True)
    invoice_number = Column(String(50), unique=True, nullable=False)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=True)

    sale_type = Column(String(30), default="Retail")
    subtotal = Column(Float, default=0)
    discount = Column(Float, default=0)
    gst_amount = Column(Float, default=0)
    total_amount = Column(Float, default=0)

    paid_amount = Column(Float, default=0)
    balance_amount = Column(Float, default=0)

    payment_method = Column(String(30), default="Cash")
    sale_date = Column(DateTime, server_default=func.now())

    customer = relationship("Customer")
    items = relationship(
        "SaleItem",
        back_populates="sale",
        cascade="all, delete-orphan"
    )


# ==========================================
# 6. SALE ITEMS
# ==========================================

class SaleItem(Base):
    __tablename__ = "sale_items"

    id = Column(Integer, primary_key=True, index=True)
    sale_id = Column(Integer, ForeignKey("sales.id"))
    product_id = Column(Integer, ForeignKey("products.id"))

    quantity = Column(Float, nullable=False)
    price = Column(Float, nullable=False)
    gst_percent = Column(Float, default=0)
    total = Column(Float, default=0)

    sale = relationship("Sale", back_populates="items")
    product = relationship("Product")


# ==========================================
# 7. PURCHASES
# ==========================================

class Purchase(Base):
    __tablename__ = "purchases"

    id = Column(Integer, primary_key=True, index=True)
    invoice_number = Column(String(50), unique=True, nullable=False)
    supplier_id = Column(Integer, ForeignKey("suppliers.id"))

    subtotal = Column(Float, default=0)
    gst_amount = Column(Float, default=0)
    total_amount = Column(Float, default=0)

    paid_amount = Column(Float, default=0)
    balance_amount = Column(Float, default=0)

    purchase_date = Column(DateTime, server_default=func.now())

    supplier = relationship("Supplier")
    items = relationship(
        "PurchaseItem",
        back_populates="purchase",
        cascade="all, delete-orphan"
    )


# ==========================================
# 8. PURCHASE ITEMS
# ==========================================

class PurchaseItem(Base):
    __tablename__ = "purchase_items"

    id = Column(Integer, primary_key=True, index=True)
    purchase_id = Column(Integer, ForeignKey("purchases.id"))
    product_id = Column(Integer, ForeignKey("products.id"))

    quantity = Column(Float, nullable=False)
    price = Column(Float, nullable=False)
    gst_percent = Column(Float, default=0)
    total = Column(Float, default=0)

    purchase = relationship("Purchase", back_populates="items")
    product = relationship("Product")


# ==========================================
# 9. STOCK MOVEMENTS
# ==========================================

class StockMovement(Base):
    __tablename__ = "stock_movements"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))

    movement_type = Column(String(30), nullable=False)
    quantity = Column(Float, nullable=False)
    reference = Column(String(100))
    notes = Column(Text)

    created_at = Column(DateTime, server_default=func.now())

    product = relationship("Product")


# ==========================================
# 10. PAYMENTS
# ==========================================

class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("customers.id"), nullable=True)
    supplier_id = Column(Integer, ForeignKey("suppliers.id"), nullable=True)

    payment_type = Column(String(30), nullable=False)
    amount = Column(Float, nullable=False)
    payment_method = Column(String(30), default="Cash")
    reference = Column(String(100))
    notes = Column(Text)

    payment_date = Column(DateTime, server_default=func.now())
