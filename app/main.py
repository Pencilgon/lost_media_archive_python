from contextlib import asynccontextmanager

from fastapi import FastAPI

from .database import Base, engine
from .seed import seed_database
from .routers import media, collections, attempts, auth

from fastapi.middleware.cors import CORSMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)

    seed_database()

    yield


app = FastAPI(
    title="Lost Media Archive API",
    description="REST API for managing lost media and recovery attempts.",
    version="1.0.0",
    lifespan=lifespan,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth.router)
app.include_router(collections.router)
app.include_router(media.router)
app.include_router(attempts.router)


@app.get("/health", tags=["Health"])
def health():
    return {"status": "ok"}