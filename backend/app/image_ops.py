import os
import uuid
from io import BytesIO
from PIL import Image, UnidentifiedImageError
from fastapi import UploadFile, HTTPException
import shutil
from dotenv import load_dotenv

load_dotenv()

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
MAX_FILE_SIZE = int(os.getenv("MAX_UPLOAD_SIZE", 10485760))  # 10 MB
ALLOWED_TYPES = set(os.getenv("ALLOWED_IMAGE_TYPES", "image/jpeg,image/png,image/webp").split(","))

os.makedirs(UPLOAD_DIR, exist_ok=True)

def validate_and_save_image(file: UploadFile) -> str:
    # Check MIME type
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid image type. Allowed: {', '.join(ALLOWED_TYPES)}"
        )

    # Read file
    try:
        contents = file.file.read()
        if len(contents) == 0:
            raise HTTPException(400, "Empty file")
        if len(contents) > MAX_FILE_SIZE:
            raise HTTPException(400, f"File too large. Max: {MAX_FILE_SIZE // 1024} KB")
    except Exception as e:
        raise HTTPException(400, f"Error reading file: {str(e)}")
    finally:
        file.file.seek(0)

    # Validate image integrity
    try:
        img = Image.open(BytesIO(contents))
        img.verify()  # Raises if not valid
    except (UnidentifiedImageError, Exception):
        raise HTTPException(400, "Invalid or corrupted image")

    # Reopen for processing
    img = Image.open(BytesIO(contents))
    img = img.convert("RGB")  # Normalize to jpg

    # Generate safe filename
    ext = "jpg"  # Always save as JPEG for consistency
    filename = f"{uuid.uuid4().hex}.{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)

    # Save optimized
    img.save(filepath, "JPEG", quality=85, optimize=True)
    return filename

def crop_image(filename: str, x: int, y: int, width: int, height: int) -> str:
    src_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(src_path):
        raise HTTPException(404, "Image not found")

    try:
        img = Image.open(src_path)
        # Bounds check
        if x < 0 or y < 0 or x + width > img.width or y + height > img.height:
            raise ValueError("Crop box exceeds image bounds")
        cropped = img.crop((x, y, x + width, y + height))
        new_filename = f"{uuid.uuid4().hex}_cropped.jpg"
        dst_path = os.path.join(UPLOAD_DIR, new_filename)
        cropped.save(dst_path, "JPEG", quality=85)
        return new_filename
    except ValueError as e:
        raise HTTPException(400, f"Invalid crop parameters: {str(e)}")
    except Exception as e:
        raise HTTPException(500, f"Image processing failed: {str(e)}")

def replace_image(old_filename: str, new_file: UploadFile) -> str:
    old_path = os.path.join(UPLOAD_DIR, old_filename)
    if os.path.exists(old_path):
        os.remove(old_path)
    return validate_and_save_image(new_file)

def cleanup_image(filename: str):
    path = os.path.join(UPLOAD_DIR, filename)
    if os.path.exists(path):
        os.remove(path)