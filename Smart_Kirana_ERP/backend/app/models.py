
from sqlalchemy import Column, Integer, String, Float
from app.database import Base


class Product(Base):

    __tablename__ = "products"

    # Unique product ID
    id = Column(Integer, primary_key=True, index=True)

    # Product details
    name = Column(String, nullable=False)

    sku = Column(String, unique=True, nullable=True)

    company_name = Column(String, nullable=True)

    category = Column(String)

    unit = Column(String, default="kg")

    # Price details
    purchase_price = Column(Float, default=0)

    retail_price = Column(Float, default=0)

    wholesale_price = Column(Float, default=0)

    # Tax details
    gst_rate = Column(Float, default=0)

    # Stock details
    stock_quantity = Column(Float, default=0)

    min_stock = Column(Float, default=5)

