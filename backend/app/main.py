from fastapi import FastAPI
from sqlmodel import SQLModel
from fastapi.middleware.cors import CORSMiddleware

from app.models.user import User
from app.models.project import Project
from app.models.task import Task
from app.models.notification import Notification
from app.core.database import engine
from app.routers import project, task,auth,notifications
from app.websockets.routes import router as ws_router

app = FastAPI(
    title="Realtime Collaborative Task & Workflow Management System",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    SQLModel.metadata.create_all(engine)
    
app.include_router(ws_router)
app.include_router(notifications.router)
app.include_router(auth.router)
app.include_router(project.router)
app.include_router(task.router)

@app.get("/")
def health_check():
    return {"status": "ok"}
