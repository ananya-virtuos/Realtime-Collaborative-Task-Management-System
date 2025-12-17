from pydantic import BaseModel
from typing import Optional

class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None

class ProjectRead(ProjectCreate):
    id: int
    is_active: bool
    
    model_config = {
        "from_attributes": True
    }
