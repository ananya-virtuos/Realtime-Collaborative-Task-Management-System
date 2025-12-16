from pydantic import BaseModel, EmailStr

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    role: str | None = None  

class UserRead(BaseModel):
    id: int
    email: EmailStr
    is_active: bool
    role: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
