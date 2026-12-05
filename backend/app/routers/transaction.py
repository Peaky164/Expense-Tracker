from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.transaction import Transaction
from app.models.category import Category
from app.core.budget_alerts import check_budget_alerts
from app.schemas.transaction import TransactionCreate, TransactionOut, TransactionUpdate

router = APIRouter(prefix="/transactions", tags=["Transactions"])


@router.post("/", response_model=TransactionOut)
def create_transaction(
    transaction: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    category = db.query(Category).filter(
        Category.id == transaction.category_id,
        Category.owner_id == current_user.id,
    ).first()

    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    new_transaction = Transaction(
        amount=transaction.amount,
        description=transaction.description,
        payment_mode=transaction.payment_mode,
        category_id=transaction.category_id,
        owner_id=current_user.id,
    )
    if transaction.date is not None:
        new_transaction.date = transaction.date
    db.add(new_transaction)
    db.commit()
    db.refresh(new_transaction)
    check_budget_alerts(
        db, current_user.id, new_transaction.category_id, new_transaction.date
    )
    return new_transaction


@router.get("/", response_model=List[TransactionOut])
def get_transactions(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    search: Optional[str] = Query(None, max_length=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Transaction).filter(Transaction.owner_id == current_user.id)
    if search and search.strip():
        term = search.strip()
        query = query.join(Category, Transaction.category_id == Category.id).filter(
            or_(
                Transaction.description.icontains(term, autoescape=True),
                Category.name.icontains(term, autoescape=True),
            )
        )
    return (
        query.order_by(Transaction.date.desc(), Transaction.id.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.delete("/{transaction_id}")
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id,
        Transaction.owner_id == current_user.id,
    ).first()

    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")

    db.delete(transaction)
    db.commit()
    return {"detail": "Transaction deleted successfully"}
@router.put("/{transaction_id}", response_model=TransactionOut)
def update_transaction(
    transaction_id: int,
    transaction_update: TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id,
        Transaction.owner_id == current_user.id,
    ).first()

    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")

    data = transaction_update.model_dump(exclude_unset=True)

    # amount and category_id cannot be null; ignore explicit nulls
    for required_field in ("amount", "category_id"):
        if required_field in data and data[required_field] is None:
            del data[required_field]

    if "category_id" in data:
        category = db.query(Category).filter(
            Category.id == data["category_id"],
            Category.owner_id == current_user.id,
        ).first()
        if not category:
            raise HTTPException(status_code=404, detail="Category not found")

    for field, value in data.items():
        setattr(transaction, field, value)

    db.commit()
    db.refresh(transaction)
    check_budget_alerts(
        db, current_user.id, transaction.category_id, transaction.date
    )
    return transaction


