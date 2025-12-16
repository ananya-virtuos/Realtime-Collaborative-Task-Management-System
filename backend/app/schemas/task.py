from pydantic import BaseModel
from typing import Optional

class TaskCreate(BaseModel):
    name: str
    description: Optional[str] = None
    project_id: int

class TaskRead(TaskCreate):
    id: int
    is_active: bool
