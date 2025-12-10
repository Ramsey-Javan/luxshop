from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from .. import models, schemas, crud, database
import json

router = APIRouter()

@router.get("/images", response_model=List[schemas.ProductOut])
def read_products(
    category: Optional[str] = None,
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(database.get_db)
):
    if category and category not in ["jewelry", "artwork", "clothes", "shoes"]:
        raise HTTPException(400, "Invalid category")
    products = crud.get_active_products(db, skip=skip, limit=limit, category=category)
    return products

@router.get("/images/{id}", response_model=schemas.ProductOut)
def read_product(id: int, db: Session = Depends(database.get_db)):
    product = crud.get_product(db, id)
    if product is None:
        raise HTTPException(404, "Product not found")
    return product

@router.post("/orders", response_model=schemas.OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(
    order: schemas.OrderCreate,
    db: Session = Depends(database.get_db)
):
    # Fetch products
    product_ids = [item.product_id for item in order.items]
    db_products = db.query(models.Product).filter(
        models.Product.id.in_(product_ids),
        models.Product.is_active == True
    ).all()
    product_map = {p.id: p for p in db_products}

    # Validate all items exist and compute total
    total_cents = 0
    validated_items = []
    for item in order.items:
        prod = product_map.get(item.product_id)
        if not prod:
            raise HTTPException(400, f"Product ID {item.product_id} not available")
        line_total = prod.price_cents * item.qty
        total_cents += line_total
        validated_items.append({
            "product_id": prod.id,
            "title": prod.title,
            "qty": item.qty,
            "price_cents": prod.price_cents
        })

    items_json = json.dumps(validated_items)
    db_order = crud.create_order(db, order, total_cents, items_json)
    return db_order