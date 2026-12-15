from sqlalchemy import select
from app.db import SessionLocal
from app.models import Customer, Restaurant, DeliveryPartner, Order

def seed_demo_data():
    db = SessionLocal()
    try:
        if db.scalar(select(Customer).limit(1)):
            return
        customer = Customer(name="Divya Sharma", email="divya@example.com", phone="9876543210")
        restaurant = Restaurant(name="Hyderabad Biryani House", status="Food prepared")
        rider = DeliveryPartner(name="Rahul", phone="9000000001", current_status="On the way")
        db.add_all([customer, restaurant, rider])
        db.flush()
        order = Order(
            order_number="FD1025", customer_id=customer.id, restaurant_id=restaurant.id,
            delivery_partner_id=rider.id, items_summary="Chicken Biryani x 1, Coke x 1",
            total_amount=349, status="Out for delivery", payment_status="Paid",
            delivery_eta_minutes=15
        )
        db.add(order)
        db.commit()
    finally:
        db.close()
