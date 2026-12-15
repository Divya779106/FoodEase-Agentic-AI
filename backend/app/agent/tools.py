from langchain_core.tools import tool
from sqlalchemy import select
from app.db import SessionLocal
from app.models import Order, Customer, Restaurant, DeliveryPartner, Approval

@tool
def get_order_details(order_number: str) -> dict:
    """Fetch order status, items, amount and payment status for an order number."""
    db = SessionLocal()
    try:
        order = db.scalar(select(Order).where(Order.order_number == order_number))
        if not order:
            return {"found": False, "message": "Order not found"}
        return {"found": True, "order_number": order.order_number, "status": order.status,
                "items": order.items_summary, "amount": order.total_amount,
                "payment_status": order.payment_status, "eta_minutes": order.delivery_eta_minutes,
                "restaurant_id": order.restaurant_id, "delivery_partner_id": order.delivery_partner_id}
    finally:
        db.close()

@tool
def get_restaurant_status(order_number: str) -> dict:
    """Check the restaurant preparation status for an order."""
    db = SessionLocal()
    try:
        order = db.scalar(select(Order).where(Order.order_number == order_number))
        if not order:
            return {"found": False, "message": "Order not found"}
        restaurant = db.get(Restaurant, order.restaurant_id)
        return {"restaurant": restaurant.name, "status": restaurant.status}
    finally:
        db.close()

@tool
def get_delivery_partner_status(order_number: str) -> dict:
    """Check the assigned delivery partner status for an order."""
    db = SessionLocal()
    try:
        order = db.scalar(select(Order).where(Order.order_number == order_number))
        if not order:
            return {"found": False, "message": "Order not found"}
        rider = db.get(DeliveryPartner, order.delivery_partner_id) if order.delivery_partner_id else None
        if not rider:
            return {"assigned": False}
        return {"assigned": True, "partner_name": rider.name, "status": rider.current_status,
                "eta_minutes": order.delivery_eta_minutes}
    finally:
        db.close()

@tool
def check_refund_eligibility(order_number: str, reason: str) -> dict:
    """Check basic demo refund eligibility. This tool does not issue a refund."""
    db = SessionLocal()
    try:
        order = db.scalar(select(Order).where(Order.order_number == order_number))
        if not order:
            return {"eligible": False, "reason": "Order not found"}
        if order.payment_status != "Paid":
            return {"eligible": False, "reason": "Payment is not marked as paid"}
        if order.status == "Delivered":
            return {"eligible": True, "max_amount": order.total_amount, "reason": reason,
                    "note": "Requires human approval"}
        return {"eligible": True, "max_amount": order.total_amount, "reason": reason,
                "note": "Requires human approval"}
    finally:
        db.close()

@tool
def request_refund_approval(order_number: str, ticket_number: str, amount: float, reason: str) -> dict:
    """Create a pending human approval request. Does not execute a refund."""
    db = SessionLocal()
    try:
        approval = Approval(ticket_number=ticket_number, order_number=order_number,
                            action="Refund", amount=amount, reason=reason, status="Pending")
        db.add(approval)
        db.commit()
        db.refresh(approval)
        return {"approval_id": approval.id, "status": "Pending", "message": "Refund awaits human approval"}
    finally:
        db.close()

TOOLS = [get_order_details, get_restaurant_status, get_delivery_partner_status,
         check_refund_eligibility, request_refund_approval]
