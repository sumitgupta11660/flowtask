from app import db
from app.models.task import Task, TaskStatus
from app.schemas.task import TaskCreateSchema, TaskUpdateSchema


# Valid transitions: key = current status value, value = allowed next status values
VALID_TRANSITIONS = {
    TaskStatus.TODO.value:        {TaskStatus.IN_PROGRESS.value, TaskStatus.CANCELLED.value},
    TaskStatus.IN_PROGRESS.value: {TaskStatus.DONE.value, TaskStatus.CANCELLED.value},
    TaskStatus.DONE.value:        set(),   # terminal
    TaskStatus.CANCELLED.value:   set(),   # terminal
}


class InvalidTransitionError(Exception):
    def __init__(self, from_status, to_status):
        self.from_status = from_status
        self.to_status = to_status
        super().__init__(f"Cannot transition from '{from_status}' to '{to_status}'")


class TaskNotFoundError(Exception):
    pass


def _get_active_task(task_id):
    task = Task.query.filter_by(id=task_id, is_deleted=False).first()
    if not task:
        raise TaskNotFoundError(f"Task {task_id} not found")
    return task


def validate_transition(current_status: str, next_status: str):
    allowed = VALID_TRANSITIONS.get(current_status, set())
    if next_status not in allowed:
        raise InvalidTransitionError(current_status, next_status)


def list_tasks(status_filter=None):
    query = Task.query.filter_by(is_deleted=False)
    if status_filter:
        query = query.filter_by(status=status_filter)
    return query.order_by(Task.created_at.desc()).all()


def get_task(task_id):
    return _get_active_task(task_id)


def create_task(data: TaskCreateSchema):
    task = Task(
        title=data.title,
        description=data.description,
        priority=data.priority.value,
        tags=",".join(data.tags) if data.tags else None,
        status=TaskStatus.TODO.value,
    )
    db.session.add(task)
    db.session.commit()
    return task


def update_task(task_id, data: TaskUpdateSchema):
    task = _get_active_task(task_id)

    if data.title is not None:
        task.title = data.title
    if data.description is not None:
        task.description = data.description
    if data.priority is not None:
        task.priority = data.priority.value
    if data.tags is not None:
        task.tags = ",".join(data.tags) if data.tags else None

    db.session.commit()
    return task


def transition_status(task_id, next_status: TaskStatus):
    task = _get_active_task(task_id)
    validate_transition(task.status, next_status.value)
    task.status = next_status.value
    db.session.commit()
    return task


def delete_task(task_id):
    task = _get_active_task(task_id)
    task.is_deleted = True
    db.session.commit()
