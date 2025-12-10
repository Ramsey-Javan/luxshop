from pydantic import BaseModel, field_validator, Field, ConfigDict
from typing import List, Optional
from enum import Enum
from datetime import datetime

class TokenData(BaseModel):
    username: Optional[str] = None

class UserRole(str, Enum):
    admin = "admin"
    superadmin = "superadmin"

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class UserLogin(BaseModel):
    username: str
    password: str

class UserCreate(BaseModel):
    username: str
    password: str
    role: UserRole = UserRole.admin

    @field_validator('username')
    @classmethod
    def username_valid(cls, v: str) -> str:
        if not (3 <= len(v) <= 50):
            raise ValueError('Username must be 3–50 chars')
        return v.strip().lower()

class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    role: UserRole
    created_at: datetime
    updated_at: Optional[datetime]

class ProductCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    price_cents: int
    category: str
    is_active: bool = True

    @field_validator('category')
    @classmethod
    def valid_category(cls, v: str) -> str:
        allowed = {"jewelry", "artwork", "clothes", "shoes"}
        if v not in allowed:
            raise ValueError(f"Category must be one of: {', '.join(allowed)}")
        return v

    @field_validator('price_cents')
    @classmethod
    def price_positive(cls, v: int) -> int:
        if v < 1:
            raise ValueError("Price must be ≥ $0.01")
        return v

class ProductUpdate(ProductCreate):
    pass

class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    description: Optional[str]
    price_cents: int
    currency: str
    category: str
    filename: str
    width: Optional[int]
    height: Optional[int]
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime]

class OrderItem(BaseModel):
    product_id: int
    qty: int 

    @field_validator('qty')
    @classmethod
    def qty_reasonable(cls, v: int) -> int:
        if v < 1 or v > 100:
            raise ValueError("Quantity must be between 1 and 100")
        return v

class OrderCreate(BaseModel):
    buyer_name: str
    buyer_phone: str
    buyer_location: str
    items: List[OrderItem]

    @field_validator('buyer_name')
    @classmethod
    def name_valid(cls, v: str) -> str:
        if len(v.strip()) < 2:
            raise ValueError("Name too short")
        return v.strip()

    @field_validator('buyer_phone')
    @classmethod
    def phone_valid(cls, v: str) -> str:
        v = v.replace(" ", "").replace("-", "").replace("(", "").replace(")", "")
        if not (8 <= len(v) <= 15) or not v.lstrip("+").isdigit():
            raise ValueError("Invalid phone number")
        return v

class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    buyer_name: str
    buyer_phone: str
    buyer_location: str
    items_json: str
    total_cents: int
    status: str
    created_at: datetime
    updated_at: Optional[datetime]

class OrderStatusUpdate(BaseModel):
    status: str

    @field_validator('status')
    @classmethod
    def status_valid(cls, v: str) -> str:
        allowed = {"pending", "processing", "shipped", "delivered", "cancelled"}
        if v not in allowed:
            raise ValueError(f"Status must be: {', '.join(allowed)}")
        return v

class CropRequest(BaseModel):
    x: int
    y: int
    width: int
    height: int

    @field_validator('x', 'y', 'width', 'height')
    @classmethod
    def non_negative(cls, v: int) -> int:
        if v < 0:
            raise ValueError("Coordinates must be ≥ 0")
        return v

    @field_validator('width', 'height')
    @classmethod
    def size_min(cls, v: int) -> int:
        if v < 10:
            raise ValueError("Width/Height must be ≥ 10px")
        return v