from sqlalchemy import (
    Column, Integer, String, Boolean, DateTime, Text, Enum, ForeignKey, func
)
from sqlalchemy.orm import relationship
from .database import Base
from enum import Enum as PyEnum
from datetime import datetime

created_at = Column(DateTime(timezone=True), server_default=func.now())

class UserRole(str, PyEnum):
    admin = "admin"
    superadmin = "superadmin"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    password_hash = Column(String(100), nullable=False)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.admin)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(100), nullable=False)
    description = Column(Text)
    price_cents = Column(Integer, nullable=False)  # $19.99 → 1999
    currency = Column(String(3), default="USD")
    category = Column(String(20), nullable=False)  # jewelry, artwork, clothes, shoes
    filename = Column(String(100), nullable=False)
    width = Column(Integer)
    height = Column(Integer)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    buyer_name = Column(String(100), nullable=False)
    buyer_phone = Column(String(20), nullable=False)
    buyer_location = Column(String(200), nullable=False)
    items_json = Column(Text, nullable=False)  # JSON array of {product_id, qty, price_cents, title}
    total_cents = Column(Integer, nullable=False)
    status = Column(String(20), default="pending")  # pending, processing, shipped, delivered, cancelled
    created_at = Column(DateTime(timezone=True), server_default=func.now())