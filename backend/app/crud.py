# backend/app/crud.py
from sqlalchemy.orm import Session
from . import models, schemas
import json

def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def create_user(db: Session, user: schemas.UserCreate):
    from .auth import get_password_hash
    db_user = models.User(
        username=user.username,
        password_hash=get_password_hash(user.password),
        role=user.role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def get_active_products(db: Session, skip: int = 0, limit: int = 100, category: str = None):
    query = db.query(models.Product).filter(models.Product.is_active == True)
    if category:
        query = query.filter(models.Product.category == category)
    return query.offset(skip).limit(limit).all()

def get_product(db: Session, product_id: int):
    return db.query(models.Product).filter(
        models.Product.id == product_id,
        models.Product.is_active == True
    ).first()

def create_product(db: Session, product: schemas.ProductCreate, filename: str, width: int, height: int):
    db_product = models.Product(
        title=product.title,
        description=product.description,
        price_cents=product.price_cents,
        category=product.category,
        filename=filename,
        width=width,
        height=height,
        is_active=product.is_active
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

def update_product(db: Session, product_id: int, product: schemas.ProductUpdate):
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not db_product:
        return None
    for key, value in product.dict(exclude_unset=True).items():
        setattr(db_product, key, value)
    db.commit()
    db.refresh(db_product)
    return db_product

def delete_product(db: Session, product_id: int):
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not db_product:
        return False
    db_product.is_active = False  # Soft delete
    db.commit()
    return True

def create_order(db: Session, order: schemas.OrderCreate, total_cents: int, items_json: str):
    db_order = models.Order(
        buyer_name=order.buyer_name,
        buyer_phone=order.buyer_phone,
        buyer_location=order.buyer_location,
        items_json=items_json,
        total_cents=total_cents,
        status="pending"
    )
    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    return db_order

def get_orders(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Order).order_by(models.Order.created_at.desc()).offset(skip).limit(limit).all()

def get_order(db: Session, order_id: int):
    return db.query(models.Order).filter(models.Order.id == order_id).first()

def update_order_status(db: Session, order_id: int, status: str):
    db_order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not db_order:
        return None
    db_order.status = status
    db.commit()
    db.refresh(db_order)
    return db_order

def get_all_users(db: Session):
    return db.query(models.User).all()

def change_user_role(db: Session, user_id: int, role: schemas.UserRole):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        return None
    user.role = role
    db.commit()
    return user