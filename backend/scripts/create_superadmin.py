import os
import sys
from pathlib import Path

# Add app to path
sys.path.append(str(Path(__file__).parent.parent))

from app import models, database, auth, crud
from sqlalchemy.orm import Session

def create_superadmin():
    db: Session = next(database.get_db())
    username = "superadmin"
    password = os.getenv("SUPERADMIN_PASS", "ChangeMe123!")

    existing = crud.get_user_by_username(db, username)
    if existing:
        print("⚠️ Superadmin already exists.")
        return

    from app.schemas import UserCreate, UserRole
    user = crud.create_user(
        db,
        UserCreate(username=username, password=password, role=UserRole.superadmin)
    )
    print(f"✅ Superadmin created: {username}")
    print(f"🔧 Password: {password} (change after first login!)")

if __name__ == "__main__":
    create_superadmin()