import os
from fastapi import FastAPI, Request, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
#from slowapi import Limiter, _rate_limit_exceeded_handler
#from slowapi.util import get_remote_address
#from slowapi.errors import RateLimitExceeded
from .routers import public, admin, auth
from .database import Base, engine
from fastapi.openapi.utils import get_openapi
from PIL import Image
import os

# Create tables (safe for repeated calls)
Base.metadata.create_all(bind=engine)

# Rate limiter
#limiter = Limiter(key_func=get_remote_address)

app = FastAPI(
    title="Lux Shop API",
    description="Secure e-commerce backend for jewelry, art, clothes, shoes",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)
# Rate limit exceptions
#app.state.limiter = limiter
#app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS — restrict in prod!
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://yourdomain.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Rate-limited routes
#@app.post("/orders", dependencies=[Depends(limiter.limit("5/minute"))])
#async def rate_limited_order(*args, **kwargs):
#    return await public.create_order(*args, **kwargs)

#@app.post("/auth/login", dependencies=[Depends(limiter.limit("10/minute"))])
#async def rate_limited_login(*args, **kwargs):
#   return await auth.login_for_access_token(*args, **kwargs)

# Routers
app.include_router(public.router, prefix="/api")
app.include_router(auth.router, prefix="/api/auth")
app.include_router(admin.router, prefix="/api/admin")

# Serve uploads
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Health check
@app.get("/api/health")
async def health_check():
    return {"status": "ok"}

# Startup event: ensure upload dir
@app.on_event("startup")
async def startup_event():
    os.makedirs(UPLOAD_DIR, exist_ok=True)


def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema

    # Generate base schema
    openapi_schema = get_openapi(
        title=app.title,
        version=app.version,
        description=app.description,
        routes=app.routes,
    )

    # Ensure components.securitySchemes exists
    openapi_schema.setdefault("components", {}).setdefault("securitySchemes", {})

    # Define simple Bearer JWT scheme
    openapi_schema["components"]["securitySchemes"]["BearerAuth"] = {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT",
        "description": "Enter: **Bearer &lt;your_jwt_token&gt;**"
    }

    # Apply globally (optional: remove this line if you prefer per-endpoint auth)
    openapi_schema["security"] = [{"BearerAuth": []}]

    app.openapi_schema = openapi_schema
    return openapi_schema

app.openapi = custom_openapi