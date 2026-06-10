from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import create_engine, Column, Integer, String, DateTime, Time
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime, time
from pydantic import BaseModel
from typing import Optional, List
import os

DATABASE_URL = "sqlite:///../calendar.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class Task(Base):
    __tablename__ = "Tasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    date = Column(DateTime, nullable=False)
    time = Column(Time, nullable=True)
    relevance = Column(String, nullable=False, default="medium")
    status = Column(String, nullable=False, default="pending")
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)


Base.metadata.create_all(bind=engine)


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


class TaskOut(TaskBase):
    id: int
    created_at: datetime
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


app = FastAPI(title="TaskCalendar API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:4200",
        "http://localhost:8080",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.get("/api/tasks", response_model=List[TaskOut])
def get_tasks(db: Session = next(get_db())):
    return db.query(Task).all()


@app.get("/api/tasks/date/{date_str}", response_model=List[TaskOut])
def get_tasks_by_date(date_str: str, db: Session = next(get_db())):
    try:
        day = datetime.strptime(date_str, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format, use YYYY-MM-DD")
    start = datetime.combine(day, time.min)
    end = datetime.combine(day, time.max)
    return db.query(Task).filter(Task.date >= start, Task.date <= end).all()


@app.get("/api/tasks/range", response_model=List[TaskOut])
def get_tasks_by_range(start: str, end: str, db: Session = next(get_db())):
    try:
        start_dt = datetime.strptime(start, "%Y-%m-%d")
        end_dt = datetime.strptime(end, "%Y-%m-%d")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format, use YYYY-MM-DD")
    return db.query(Task).filter(Task.date >= start_dt, Task.date <= end_dt).all()


@app.post("/api/tasks", response_model=TaskOut, status_code=201)
def create_task(task: TaskCreate, db: Session = next(get_db())):
    db_task = Task(
        title=task.title,
        description=task.description,
        date=task.date,
        time=task.time,
        relevance=task.relevance,
        status=task.status,
        created_at=datetime.utcnow(),
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task


@app.put("/api/tasks/{task_id}", response_model=TaskOut)
def update_task(task_id: int, task: TaskUpdate, db: Session = next(get_db())):
    db_task = db.query(Task).filter(Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    db_task.title = task.title
    db_task.description = task.description
    db_task.date = task.date
    db_task.time = task.time
    db_task.relevance = task.relevance
    db_task.status = task.status
    if task.status == "completed" and db_task.completed_at is None:
        db_task.completed_at = datetime.utcnow()
    db.commit()
    db.refresh(db_task)
    return db_task


@app.patch("/api/tasks/{task_id}/complete", response_model=TaskOut)
def complete_task(task_id: int, db: Session = next(get_db())):
    db_task = db.query(Task).filter(Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    db_task.status = "completed"
    db_task.completed_at = datetime.utcnow()
    db.commit()
    db.refresh(db_task)
    return db_task


@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: int, db: Session = next(get_db())):
    db_task = db.query(Task).filter(Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    db.delete(db_task)
    db.commit()
    return {"ok": True}
