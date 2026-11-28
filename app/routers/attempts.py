from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import MediaEntry, RecoveryAttempt, User
from ..security import get_current_user
from ..schemas import (
    RecoveryAttemptCreate,
    RecoveryAttemptResponse,
    RecoveryOutcome,
)

router = APIRouter(
    prefix="/attempts",
    tags=["Recovery Attempts"],
)


@router.post(
    "/media/{media_id}/attempts",
    response_model=RecoveryAttemptResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_recovery_attempt(
    media_id: int,
    data: RecoveryAttemptCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    media = db.get(MediaEntry, media_id)

    if media is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media entry not found",
        )

    if media.recovery_status == "found":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This media has already been recovered",
        )

    if data.outcome != RecoveryOutcome.FAILED:
        if not data.notes or not data.notes.strip():
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail="Partial and successful attempts must include notes",
            )

    attempt = RecoveryAttempt(
        media_id=media_id,
        user_id=current_user.id,
        outcome=data.outcome.value,
        notes=data.notes,
    )

    if data.outcome == RecoveryOutcome.PARTIAL:
        if media.recovery_status == "lost":
            media.recovery_status = "partially_recovered"

    elif data.outcome == RecoveryOutcome.SUCCESS:
        media.recovery_status = "found"


    db.add(attempt)

    try:
        db.commit()
        db.refresh(attempt)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Could not save recovery attempt",
        )

    return attempt


@router.get(
    "/media/{media_id}/attempts",
    response_model=list[RecoveryAttemptResponse],
)
def get_media_attempts(
    media_id: int,
    db: Session = Depends(get_db),
):
    media = db.get(MediaEntry, media_id)

    if media is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Media entry not found",
        )

    statement = (
        select(RecoveryAttempt)
        .where(RecoveryAttempt.media_id == media_id)
        .order_by(RecoveryAttempt.attempted_at.desc())
    )

    return list(db.scalars(statement).all())


@router.get(
    "/{attempt_id}",
    response_model=RecoveryAttemptResponse,
)
def get_attempt(
    attempt_id: int,
    db: Session = Depends(get_db),
):
    attempt = db.get(RecoveryAttempt, attempt_id)

    if attempt is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recovery attempt not found",
        )

    return attempt