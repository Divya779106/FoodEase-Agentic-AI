from pydantic import BaseModel, ConfigDict
from typing import Optional

class TicketCreate(BaseModel):
    customer_id: int
    order_number: str
    subject: str
    message: str

class ChatRequest(BaseModel):
    message: str

class ApprovalDecision(BaseModel):
    approved: bool

class TicketOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    ticket_number: str
    customer_id: int
    order_number: str
    subject: str
    message: str
    category: str
    priority: str
    status: str
