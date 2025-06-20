
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from routers import secure, public
from auth import get_user
import os

app = FastAPI()

origins = [
    "http://localhost:8000",
    "https://www.continente.pt",
    "https://soudaki.com",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    public.router,
    prefix="/api/v1/public"
)
app.include_router(
    secure.router,
    prefix="/api/v1/secure",
    dependencies=[Depends(get_user)]
)

frontend_path = os.path.join(os.path.dirname(__file__), "frontend")

app.mount("/", StaticFiles(directory=frontend_path, html=True), name="static")

@app.get("/")
def read_index():
    return FileResponse(os.path.join(frontend_path, "index.html"))

@app.get("/")
def hello():
    return {"message": "Hello from Render!"}