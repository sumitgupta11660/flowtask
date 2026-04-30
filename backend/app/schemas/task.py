from typing import Optional, List
from pydantic import BaseModel, field_validator
from app.models.task import TaskStatus, TaskPriority


class TaskCreateSchema(BaseModel):
    title: str
    description: Optional[str] = None
    priority: TaskPriority = TaskPriority.MEDIUM
    tags: Optional[List[str]] = []

    @field_validator("title")
    @classmethod
    def title_must_not_be_blank(cls, value):
        if not value.strip():
            raise ValueError("title cannot be blank")
        return value.strip()

    @field_validator("tags")
    @classmethod
    def tags_must_be_simple_strings(cls, value):
        for tag in value:
            if not tag.strip():
                raise ValueError("tags cannot contain blank entries")
        return [t.strip().lower() for t in value]


class TaskUpdateSchema(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[TaskPriority] = None
    tags: Optional[List[str]] = None

    @field_validator("title")
    @classmethod
    def title_must_not_be_blank(cls, value):
        if value is not None and not value.strip():
            raise ValueError("title cannot be blank")
        return value.strip() if value else value

    @field_validator("tags")
    @classmethod
    def tags_must_be_simple_strings(cls, value):
        if value is None:
            return value
        for tag in value:
            if not tag.strip():
                raise ValueError("tags cannot contain blank entries")
        return [t.strip().lower() for t in value]


class StatusTransitionSchema(BaseModel):
    status: TaskStatus


class AISuggestSchema(BaseModel):
    title: str
    description: Optional[str] = None

    @field_validator("title")
    @classmethod
    def title_must_not_be_blank(cls, value):
        if not value.strip():
            raise ValueError("title cannot be blank")
        return value.strip()
