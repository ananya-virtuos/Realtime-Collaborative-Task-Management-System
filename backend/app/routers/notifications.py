from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.core.database import get_session
from app.core.config import get_current_user
from app.models.project import Project
from app.schemas.project import ProjectCreate, ProjectRead
from app.core.rbac import require_roles
from app.websockets.routes import manager
import asyncio

router = APIRouter(prefix="/projects", tags=["Projects"])


@router.post("/", response_model=ProjectRead, status_code=201,dependencies=[Depends(require_roles("ADMIN", "MANAGER"))])
async def create_project(
    project: ProjectCreate,
    session: Session = Depends(get_session),
    user=Depends(get_current_user)
):
    db_project = Project(**project.dict())
    session.add(db_project)
    session.commit()
    session.refresh(db_project)
    
    asyncio.create_task(
        manager.broadcast(
            0,
            {
                "event": "PROJECT_CREATED",
                "project": db_project.dict()
            }
        )
    )
    return db_project


@router.get("/", response_model=list[ProjectRead])
async def get_projects(
    session: Session = Depends(get_session),
    user=Depends(get_current_user)
):
    return session.exec(select(Project)).all()


@router.get("/{project_id}", response_model=ProjectRead)
def get_project(project_id: int, session: Session = Depends(get_session)):
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project


@router.delete("/{project_id}", status_code=204,dependencies=[Depends(require_roles("ADMIN", "MANAGER"))])
async def delete_project(
    project_id: int, 
    session: Session = Depends(get_session),
    user=Depends(get_current_user)
):
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    session.delete(project)
    session.commit()
    
    asyncio.create_task(
        manager.broadcast(
            0,
            {
                "event": "PROJECT_DELETED",
                "project_id": project_id
            }
        )
    )
