from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlmodel import Session, select
from app.core.database import get_session
from app.core.config import get_current_user
from app.models.project import Project
from app.schemas.project import ProjectCreate, ProjectRead
from app.core.rbac import require_roles
from app.websockets.routes import manager
from app.services.notification_service import send_notification
from datetime import datetime, timezone

router = APIRouter(prefix="/projects", tags=["Projects"])

def build_notification_project(project, action: str) -> dict:
    return {
        "event": "NOTIFICATION",
        "notification": {
            "id": project.id,
            "message": f"Project '{project.name}' {action}",
            "created_at": datetime.now(timezone.utc).isoformat(),
        },
    }

# broadcast to all users
async def broadcast_to_all_users(message: dict):
    for connections in manager.user_connections.values():
        for ws in connections:
            await ws.send_json(message)
            
            

@router.post("/", response_model=ProjectRead, status_code=201,dependencies=[Depends(require_roles("ADMIN", "MANAGER"))])
async def create_project(
    project: ProjectCreate,
    background_tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    user=Depends(get_current_user)
):
    db_project = Project(**project.dict())
    session.add(db_project)
    session.commit()
    session.refresh(db_project)
    
    background_tasks.add_task(
        send_notification,
        user.id,
        f"Project '{db_project.name}' created",
        #db_project.id,
    )
    
    await broadcast_to_all_users(build_notification_project(db_project, "created"))

    await manager.broadcast(
        0,
        {
            "event": "PROJECT_CREATED",
            "project": ProjectRead.model_validate(db_project).model_dump(),
        }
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
    background_tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    user=Depends(get_current_user)
):
    project = session.get(Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    session.delete(project)
    session.commit()
    
    background_tasks.add_task(
        send_notification,
        user.id,
        f"Project '{project.name}' deleted",
        #project_id,
    )

    await broadcast_to_all_users(build_notification_project(project, "deleted"))
    
    await manager.broadcast(
        0,
        {
            "event": "PROJECT_DELETED",
            "project_id": project_id,
        }
    )
