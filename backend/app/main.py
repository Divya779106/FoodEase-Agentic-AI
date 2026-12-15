from contextlib import asynccontextmanager
from uuid import uuid4
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import select
from langchain_core.messages import HumanMessage, AIMessage
from app.core.config import settings
from app.db import Base, engine, get_db
from app.models import Customer, Restaurant, DeliveryPartner, Order, SupportTicket, ConversationMessage, Approval
from app.schemas import TicketCreate, ChatRequest, ApprovalDecision
from app.seed import seed_demo_data

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_demo_data()
    yield

app = FastAPI(title="FoodEase AI Customer Support", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware, allow_origins=[x.strip() for x in settings.FRONTEND_ORIGINS.split(",")],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"]
)

@app.get("/")
def root():
    return {"message": "FoodEase API is running"}

@app.get("/api/health")
def health():
    return {"status": "healthy"}

@app.get("/api/orders")
def list_orders(db: Session = Depends(get_db)):
    orders = db.scalars(select(Order).order_by(Order.id.desc())).all()
    return [{"order_number": o.order_number, "items": o.items_summary, "amount": o.total_amount,
             "status": o.status, "payment_status": o.payment_status, "eta_minutes": o.delivery_eta_minutes}
            for o in orders]

@app.get("/api/orders/{order_number}")
def get_order(order_number: str, db: Session = Depends(get_db)):
    order = db.scalar(select(Order).where(Order.order_number == order_number))
    if not order:
        raise HTTPException(404, "Order not found")
    return {"order_number": order.order_number, "items": order.items_summary, "amount": order.total_amount,
            "status": order.status, "payment_status": order.payment_status, "eta_minutes": order.delivery_eta_minutes}

@app.post("/api/tickets")
def create_ticket(payload: TicketCreate, db: Session = Depends(get_db)):
    customer = db.get(Customer, payload.customer_id)
    order = db.scalar(select(Order).where(Order.order_number == payload.order_number))
    if not customer or not order or order.customer_id != customer.id:
        raise HTTPException(404, "Customer or matching order not found")
    ticket_number = f"FE-{uuid4().hex[:8].upper()}"
    ticket = SupportTicket(ticket_number=ticket_number, customer_id=customer.id,
                           order_number=payload.order_number, subject=payload.subject,
                           message=payload.message)
    db.add(ticket)
    db.add(ConversationMessage(ticket_number=ticket_number, role="user", content=payload.message))
    db.commit()
    return {"ticket_number": ticket_number, "status": ticket.status}

@app.get("/api/tickets")
def list_tickets(db: Session = Depends(get_db)):
    tickets = db.scalars(select(SupportTicket).order_by(SupportTicket.created_at.desc())).all()
    return [{"ticket_number": t.ticket_number, "order_number": t.order_number, "subject": t.subject,
             "category": t.category, "priority": t.priority, "status": t.status, "message": t.message}
            for t in tickets]

@app.post("/api/tickets/{ticket_number}/chat")
def chat(ticket_number: str, payload: ChatRequest, db: Session = Depends(get_db)):
    ticket = db.scalar(select(SupportTicket).where(SupportTicket.ticket_number == ticket_number))
    if not ticket:
        raise HTTPException(404, "Ticket not found")
    db.add(ConversationMessage(ticket_number=ticket_number, role="user", content=payload.message))
    db.commit()
    from app.agent.graph import build_graph
    graph = build_graph()
    history = db.scalars(select(ConversationMessage).where(
        ConversationMessage.ticket_number == ticket_number
    ).order_by(ConversationMessage.created_at)).all()
    messages = []
    for index, message in enumerate(history):
        if message.role == "user":
            prefix = f"Ticket number: {ticket_number}. Order number: {ticket.order_number}. "
            messages.append(HumanMessage(content=(prefix if index == 0 else "") + message.content))
        else:
            messages.append(AIMessage(content=message.content))
    try:
        result = graph.invoke({"messages": messages}, config={"configurable": {"thread_id": ticket_number}})
        answer = result["messages"][-1].content
        if isinstance(answer, list):
            answer = " ".join(str(x.get("text", "")) for x in answer if isinstance(x, dict))
        answer = str(answer)
    except Exception as exc:
        raise HTTPException(500, f"Agent execution failed: {exc}")
    db.add(ConversationMessage(ticket_number=ticket_number, role="assistant", content=answer))
    db.commit()
    return {"ticket_number": ticket_number, "reply": answer}

@app.get("/api/tickets/{ticket_number}/messages")
def get_messages(ticket_number: str, db: Session = Depends(get_db)):
    rows = db.scalars(select(ConversationMessage).where(
        ConversationMessage.ticket_number == ticket_number
    ).order_by(ConversationMessage.created_at)).all()
    return [{"role": r.role, "content": r.content, "created_at": r.created_at} for r in rows]

@app.get("/api/approvals")
def list_approvals(db: Session = Depends(get_db)):
    rows = db.scalars(select(Approval).order_by(Approval.created_at.desc())).all()
    return [{"id": a.id, "ticket_number": a.ticket_number, "order_number": a.order_number,
             "action": a.action, "amount": a.amount, "reason": a.reason, "status": a.status}
            for a in rows]

@app.post("/api/approvals/{approval_id}/decision")
def decide_approval(approval_id: int, payload: ApprovalDecision, db: Session = Depends(get_db)):
    approval = db.get(Approval, approval_id)
    if not approval:
        raise HTTPException(404, "Approval not found")
    if approval.status != "Pending":
        raise HTTPException(409, "Approval has already been processed")
    approval.status = "Approved" if payload.approved else "Rejected"
    if payload.approved and approval.action == "Refund":
        order = db.scalar(select(Order).where(Order.order_number == approval.order_number))
        if order:
            order.payment_status = "Refunded"
            order.status = "Refunded"
    db.commit()
    return {"approval_id": approval.id, "status": approval.status}

@app.get("/api/customers")
def list_customers(db: Session = Depends(get_db)):
    rows = db.scalars(select(Customer)).all()
    return [{"id": c.id, "name": c.name, "email": c.email, "phone": c.phone} for c in rows]
