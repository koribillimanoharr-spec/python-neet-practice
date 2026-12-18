from sqlalchemy import Column, Integer, String, Float
from .database import Base

class Product(Base):

    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(150), nullable=False)

    company = Column(String(120), default="")

    category = Column(String(100), default="General")

    unit = Column(String(30), default="pcs")

    purchase_price = Column(Float, default=0)

    retail_price = Column(Float, default=0)

    wholesale_price = Column(Float, default=0)

    stock = Column(Float, default=0)

    low_stock_limit = Column(Float, default=5)

    gst_percent = Column(Float, default=0)

