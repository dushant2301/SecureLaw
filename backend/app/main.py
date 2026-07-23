from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.routers import keys, crypto
from app.utils.utils import init_directories

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize directory structure on startup
    init_directories()
    yield
    # Cleanup logic if any on shutdown (none needed currently)

app = FastAPI(
    title="SecureLaw Exchange API",
    description="Backend API demonstrating secure cryptography concepts (RSA-4096, AES-256-GCM, PSS Signatures).",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS for React client integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust for production if needed
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Exception handlers for uniform API error responses
@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": f"An unexpected error occurred: {str(exc)}"}
    )

# Include routers
app.include_router(keys.router)
app.include_router(crypto.router)

@app.get("/")
async def root():
    return {"status": "online", "message": "SecureLaw Exchange Cryptographic Core is Running."}
