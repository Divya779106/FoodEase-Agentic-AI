# FoodEase Backend

FoodEase is a learning MVP for an Agentic AI food-delivery customer support system.

## Setup (Anaconda Prompt on Windows)

```bash
conda activate foodease
cd C:\Users\deepi\FoodEase\backend
pip install -r requirements.txt
copy .env.example .env
```

Add your OpenAI API key to `.env`:

```env
OPENAI_API_KEY=your_real_key
OPENAI_MODEL=gpt-4o-mini
DATABASE_URL=sqlite:///./foodease.db
FRONTEND_ORIGINS=http://localhost:5173
```

Run the backend:

```bash
uvicorn app.main:app --reload
```

API documentation: http://127.0.0.1:8000/docs

## Demo data

On first startup, the app creates sample data:
- Customer: Divya Sharma (customer id 1)
- Order: FD1025
- Restaurant: Hyderabad Biryani House
- Delivery partner: Rahul

Create a ticket using `POST /api/tickets`:

```json
{
  "customer_id": 1,
  "order_number": "FD1025",
  "subject": "Order is delayed",
  "message": "My food has not arrived. Please check."
}
```

Then send a chat message to `POST /api/tickets/{ticket_number}/chat`:

```json
{
  "message": "Can you check where my order is?"
}
```

## Important safety note

This is a local learning demo, not a production payment system. Refund requests create pending approvals. The approval endpoint changes demo database status only; it does not contact a payment gateway. Add authentication, authorization, audit logging, rate limits, stronger business rules and real payment-provider integration before production use.
