from datetime import datetime, time
from pydantic import BaseModel
from typing import Optional


class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    date: datetime
    time: Optional[time] = None
    relevance: str = "medium"
    status: str = "pending"


class TaskCreate(TaskBase):
    pass


class TaskUpdate(TaskBase):
    pass


class TaskComplete(BaseModel):
    pass


class Task(TaskBase):
    id: int
    created_at: datetime
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True
