
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import date

from ..database import get_db
from ..models import Sale, Purchase

router = APIRouter()


# --------------------------------
# DAILY SALES REPORT
# --------------------------------

@router.get("/daily-sales")
def daily_sales_report(
    report_date: date = None,
    db: Session = Depends(get_db)
):

    if report_date is None:
        report_date = date.today()

    result = db.query(
        func.count(Sale.id),
        func.coalesce(func.sum(Sale.total_amount), 0)
    ).filter(
        func.date(Sale.sale_date) == report_date
    ).first()

    return {
        "date": str(report_date),
        "total_invoices": result[0],
        "total_sales": float(result[1])
    }


# --------------------------------
# MONTHLY SALES REPORT
# --------------------------------

@router.get("/monthly-sales")
def monthly_sales_report(
    year: int,
    month: int,
    db: Session = Depends(get_db)
):

    result = db.query(
        func.count(Sale.id),
        func.coalesce(func.sum(Sale.total_amount), 0)
    ).filter(
        func.extract("year", Sale.sale_date) == year,
        func.extract("month", Sale.sale_date) == month
    ).first()

    return {
        "year": year,
        "month": month,
        "total_invoices": result[0],
        "total_sales": float(result[1])
    }


# --------------------------------
# DAILY PURCHASE REPORT
# --------------------------------

@router.get("/daily-purchases")
def daily_purchase_report(
    report_date: date = None,
    db: Session = Depends(get_db)
):

    if report_date is None:
        report_date = date.today()

    result = db.query(
        func.count(Purchase.id),
        func.coalesce(func.sum(Purchase.total_amount), 0)
    ).filter(
        func.date(Purchase.purchase_date) == report_date
    ).first()

    return {
        "date": str(report_date),
        "total_invoices": result[0],
        "total_purchases": float(result[1])
    }


# --------------------------------
# MONTHLY PURCHASE REPORT
# --------------------------------

@router.get("/monthly-purchases")
def monthly_purchase_report(
    year: int,
    month: int,
    db: Session = Depends(get_db)
):

    result = db.query(
        func.count(Purchase.id),
        func.coalesce(func.sum(Purchase.total_amount), 0)
    ).filter(
        func.extract("year", Purchase.purchase_date) == year,
        func.extract("month", Purchase.purchase_date) == month
    ).first()

    return {
        "year": year,
        "month": month,
        "total_invoices": result[0],
        "total_purchases": float(result[1])
    }


# --------------------------------
# OVERALL BUSINESS SUMMARY
# --------------------------------

@router.get("/summary")
def business_summary(db: Session = Depends(get_db)):

    total_sales = db.query(
        func.coalesce(func.sum(Sale.total_amount), 0)
    ).scalar()

    total_purchases = db.query(
        func.coalesce(func.sum(Purchase.total_amount), 0)
    ).scalar()

    total_sales_count = db.query(Sale).count()
    total_purchase_count = db.query(Purchase).count()

    return {
        "total_sales": float(total_sales),
        "total_purchases": float(total_purchases),
        "total_sales_invoices": total_sales_count,
        "total_purchase_invoices": total_purchase_count
    }

