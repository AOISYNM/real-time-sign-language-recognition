
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.inference.predict import load_model
from app.api.websocket import router


@asynccontextmanager
async def lifespan(app: FastAPI):

    print("Loading sign recognition model...")

    (
        app.state.model,
        app.state.feature_mean,
        app.state.feature_std,
        app.state.index_to_sign
    ) = load_model()

    print("Backend ready!")

    yield


app = FastAPI(
    title="Sign Language Recognition API",
    lifespan=lifespan
)

app.include_router(router)


@app.get("/")
def home():

    return {
        "message": "Sign Language Recognition API is running."
    }
