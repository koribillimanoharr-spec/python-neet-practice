
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List
from datetime import datetime


# ==========================================
# CATEGORY SCHEMAS
# ==========================================

class CategoryCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    description: Optional[str] = None


class CategoryResponse(CategoryCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)


# ==========================================
# PRODUCT SCHEMAS
# ==========================================

class ProductBase(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    barcode: Optional[str] = None
    company: Optional[str] = None
    category_id: Optional[int] = None
    unit: str = "Piece"

    purchase_price: float = Field(default=0, ge=0)
    retail_price: float = Field(default=0, ge=0)
    wholesale_price: float = Field(default=0, ge=0)

    gst_percent: float = Field(default=0, ge=0, le=100)
    stock: float = Field(default=0, ge=0)
    low_stock_limit: float = Field(default=5, ge=0)


class ProductCreate(ProductBase):
    pass


class ProductResponse(ProductBase):
    id: int
    is_active: bool
    model_config = ConfigDict(from_attributes=True)


# ==========================================
# CUSTOMER SCHEMAS
# ==========================================

class CustomerCreate(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    phone: Optional[str] = None
    address: Optional[str] = None
    customer_type: str = "Retail"
    opening_balance: float = Field(default=0, ge=0)


class CustomerResponse(CustomerCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)


# ==========================================
# SUPPLIER SCHEMAS
# ==========================================

class SupplierCreate(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    phone: Optional[str] = None
    address: Optional[str] = None
    gst_number: Optional[str] = None
    opening_balance: float = Field(default=0, ge=0)


class SupplierResponse(SupplierCreate):
    id: int
    model_config = ConfigDict(from_attributes=True)


# ==========================================
# SALE ITEM SCHEMAS
# ==========================================

class SaleItemCreate(BaseModel):
    product_id: int
    quantity: float = Field(gt=0)
    price: float = Field(ge=0)
    gst_percent: float = Field(default=0, ge=0, le=100)


class SaleCreate(BaseModel):
    invoice_number: str
    customer_id: Optional[int] = None
    sale_type: str = "Retail"
    discount: float = Field(default=0, ge=0)
    paid_amount: float = Field(default=0, ge=0)
    payment_method: str = "Cash"

    items: List[SaleItemCreate]


# ==========================================
# PURCHASE ITEM SCHEMAS
# ==========================================

class PurchaseItemCreate(BaseModel):
    product_id: int
    quantity: float = Field(gt=0)
    price: float = Field(ge=0)
    gst_percent: float = Field(default=0, ge=0, le=100)


class PurchaseCreate(BaseModel):
    invoice_number: str
    supplier_id: int
    paid_amount: float = Field(default=0, ge=0)

    items: List[PurchaseItemCreate]


# ==========================================
# PAYMENT SCHEMAS
# ==========================================

class PaymentCreate(BaseModel):
    customer_id: Optional[int] = None
    supplier_id: Optional[int] = None

    payment_type: str
    amount: float = Field(gt=0)
    payment_method: str = "Cash"
    reference: Optional[str] = None
    notes: Optional[str] = None


# ==========================================
# STOCK SCHEMAS
# ==========================================

class StockMovementCreate(BaseModel):
    product_id: int
    movement_type: str
    quantity: float = Field(gt=0)
    reference: Optional[str] = None
    notes: Optional[str] = None
