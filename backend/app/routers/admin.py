from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, Body
from sqlalchemy.orm import Session
from typing import List
from .. import models, schemas, crud, database, auth, image_ops
from ..auth import require_admin, require_superadmin
from PIL import Image
import os

router = APIRouter(dependencies=[Depends(require_admin)])

# === Products ===

@router.get("/images", response_model=List[schemas.ProductOut])
def list_products(db: Session = Depends(database.get_db)):
    return db.query(models.Product).order_by(models.Product.id.desc()).all()

@router.post("/images", response_model=schemas.ProductOut)
async def upload_product(
    title: str = Form(...),
    description: str = Form(""),
    price_cents: int = Form(...),
    category: str = Form(...),
    is_active: bool = Form(True),
    file: UploadFile = File(...),
    db: Session = Depends(database.get_db)
):
    # Validate via Pydantic
    product_in = schemas.ProductCreate(
        title=title, description=description, price_cents=price_cents,
        category=category, is_active=is_active
    )
    try:
        filename = image_ops.validate_and_save_image(file)
        img = Image.open(os.path.join(image_ops.UPLOAD_DIR, filename))
        product = crud.create_product(
            db, product_in, filename, img.width, img.height
        )
        return product
    except Exception as e:
        # Cleanup on failure
        if 'filename' in locals():
            image_ops.cleanup_image(filename)
        raise

@router.put("/images/{id}", response_model=schemas.ProductOut)
def update_product(
    id: int,
    product: schemas.ProductUpdate,
    db: Session = Depends(database.get_db)
):
    db_product = crud.update_product(db, id, product)
    if not db_product:
        raise HTTPException(404, "Product not found")
    return db_product

@router.delete("/images/{id}", status_code=204)
def delete_product(id: int, db: Session = Depends(database.get_db)):
    success = crud.delete_product(db, id)
    if not success:
        raise HTTPException(404, "Product not found")
    return

# === Image Editing ===

@router.post("/images/{id}/replace", response_model=schemas.ProductOut)
async def replace_product_image(
    id: int,
    file: UploadFile = File(...),
    db: Session = Depends(database.get_db)
):
    product = db.query(models.Product).filter(models.Product.id == id).first()
    if not product:
        raise HTTPException(404, "Product not found")

    old_filename = product.filename
    try:
        new_filename = image_ops.replace_image(old_filename, file)
        img = Image.open(os.path.join(image_ops.UPLOAD_DIR, new_filename))
        product.filename = new_filename
        product.width = img.width
        product.height = img.height
        db.commit()
        db.refresh(product)
        return product
    except Exception as e:
        # Revert on error
        if 'new_filename' in locals():
            image_ops.cleanup_image(new_filename)
        raise

@router.post("/images/{id}/crop", response_model=schemas.ProductOut)
async def crop_product_image(
    id: int,
    crop_data: schemas.CropRequest,
    db: Session = Depends(database.get_db)
):
    product = db.query(models.Product).filter(models.Product.id == id).first()
    if not product:
        raise HTTPException(404, "Product not found")

    old_filename = product.filename
    try:
        new_filename = image_ops.crop_image(
            old_filename, crop_data.x, crop_data.y, crop_data.width, crop_data.height
        )
        # Replace old
        image_ops.cleanup_image(old_filename)
        img = Image.open(os.path.join(image_ops.UPLOAD_DIR, new_filename))
        product.filename = new_filename
        product.width = img.width
        product.height = img.height
        db.commit()
        db.refresh(product)
        return product
    except Exception as e:
        if 'new_filename' in locals():
            image_ops.cleanup_image(new_filename)
        raise

# === Orders ===

@router.get("/orders", response_model=List[schemas.OrderOut])
def list_orders(db: Session = Depends(database.get_db)):
    return crud.get_orders(db)

@router.get("/orders/{id}", response_model=schemas.OrderOut)
def get_order(id: int, db: Session = Depends(database.get_db)):
    order = crud.get_order(db, id)
    if not order:
        raise HTTPException(404, "Order not found")
    return order

@router.put("/orders/{id}/status", response_model=schemas.OrderOut)
def update_order_status(
    id: int,
    status_update: schemas.OrderStatusUpdate,
    db: Session = Depends(database.get_db)
):
    order = crud.update_order_status(db, id, status_update.status)
    if not order:
        raise HTTPException(404, "Order not found")
    return order

# === User Management (Superadmin only) ===

@router.post("/users", response_model=schemas.UserOut, dependencies=[Depends(require_superadmin)])
def create_user(
    user: schemas.UserCreate,
    db: Session = Depends(database.get_db)
):
    db_user = crud.get_user_by_username(db, user.username)
    if db_user:
        raise HTTPException(400, "Username already registered")
    return crud.create_user(db, user)

@router.get("/users", response_model=List[schemas.UserOut], dependencies=[Depends(require_superadmin)])
def list_users(db: Session = Depends(database.get_db)):
    return crud.get_all_users(db)

@router.put("/users/{id}/role", response_model=schemas.UserOut, dependencies=[Depends(require_superadmin)])
def change_user_role(
    id: int,
    role: schemas.UserRole,
    db: Session = Depends(database.get_db)
):
    user = crud.change_user_role(db, id, role)
    if not user:
        raise HTTPException(404, "User not found")
    return user