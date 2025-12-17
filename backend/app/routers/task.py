from datetime import datetime,timezone
from app.core.config import get_current_user
from fastapi import APIRouter, Depends, HTTPException,BackgroundTasks
from sqlmodel import Session, select
from app.core.database import get_session
from app.models.task import Task
from app.models.project import Project
from app.schemas.task import TaskCreate, TaskRead
from app.core.rbac import require_roles
from app.websockets.routes import manager
from app.services.notification_service import send_notification

router = APIRouter(prefix="/tasks", tags=["Tasks"])

def build_notification(task: Task, action: str) -> dict:
    return {
        "event": "NOTIFICATION",
        "notification": {
            "id": task.id,
            "message": f"Task '{task.name}' {action}",
            "created_at": datetime.now(timezone.utc).isoformat(),
        },
    }


async def broadcast_to_all_users(message: dict):
    """Send message to all connected users via notification WebSocket."""
    for connections in manager.user_connections.values():
        for ws in connections:
            await ws.send_json(message)
    
    
@router.post("/", response_model=TaskRead, status_code=201,dependencies=[Depends(require_roles("ADMIN", "MANAGER"))])
async def create_task(
    task: TaskCreate,
    background_tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    user=Depends(get_current_user)
):
    projects_in_db = session.exec(select(Project)).all()
    print("PROJECTS SEEN BY TASK ROUTE:", projects_in_db)

    project = session.get(Project, task.project_id)
    print("LOOKUP RESULT:", project)
    
    #project = session.get(Project, task.project_id)
    if not project:
        raise HTTPException(status_code=400, detail="Invalid project_id")

    db_task = Task(**task.dict())
    session.add(db_task)
    session.commit()
    session.refresh(db_task)
    
    background_tasks.add_task(
        send_notification,
        session,
        user.id,
        f"Task '{db_task.name}' created",
        #db_task.project_id,
    )
    
    await broadcast_to_all_users(build_notification(db_task, "created"))
    
    await manager.broadcast(
        db_task.project_id,
        {
            "event": "TASK_CREATED",
            "task": {
                "id": db_task.id,
                "name": db_task.name,
                "description": db_task.description,
                "is_active": db_task.is_active,
                "project_id": db_task.project_id,
            },
        },
    )
    
    return db_task


@router.get("/", response_model=list[TaskRead])
def get_tasks(
    session: Session = Depends(get_session),
    user=Depends(get_current_user)
):
    return session.exec(select(Task)).all()


@router.get("/project/{project_id}", response_model=list[TaskRead])
def get_tasks_by_project(
    project_id: int,
    session: Session = Depends(get_session),
    user=Depends(get_current_user)
):
    return session.exec(
        select(Task).where(Task.project_id == project_id)
    ).all()


@router.patch("/{task_id}/toggle", response_model=TaskRead)
async def toggle_task(
    task_id: int, 
    background_tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    user=Depends(get_current_user)
):
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    task.is_active = not task.is_active
    session.add(task)
    session.commit()
    session.refresh(task)
    
    background_tasks.add_task(
        send_notification,
        user.id,
        f"Task '{task.name}' status updated",
        #task.project_id,
    )
    
    # Toggle
    await broadcast_to_all_users(build_notification(task, "status updated"))


    await manager.broadcast(
        task.project_id,
        {
            "event": "TASK_UPDATED",
            "task": {
                "id": task.id,
                "name": task.name,
                "description": task.description,
                "is_active": task.is_active,
                "project_id": task.project_id,
            },
        },
    )
    
    return task



@router.delete("/{task_id}", status_code=204,dependencies=[Depends(require_roles("ADMIN", "MANAGER"))])
async def delete_task(task_id: int,background_tasks: BackgroundTasks, session: Session = Depends(get_session), user=Depends(get_current_user)):
    task = session.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    session.delete(task)
    session.commit()
    
    background_tasks.add_task(
        send_notification,
        user.id,
        f"Task '{task.name}' deleted",
    )
   
    await broadcast_to_all_users(build_notification(task, "deleted"))


    
    await manager.broadcast(
        task.project_id,
        {
            "event": "TASK_DELETED",
            "task_id": task_id,
        },
    )

