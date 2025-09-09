from fastapi import FastAPI, HTTPException, Request, Body, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from supabase import Client, create_client
import stripe, jwt

from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
from jinja2 import Environment, FileSystemLoader

from settings import settings

app = FastAPI()

# --- CORS ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOW_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Supabase ---
if not settings.SUPABASE_URL or not settings.SUPABASE_KEY or not settings.SUPABASE_JWT_SECRET:
    raise ValueError("❌ Missing Supabase config in .env")

supabase: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)

# --- Stripe ---
if not settings.STRIPE_SECRET_KEY:
    raise ValueError("❌ Missing Stripe config in .env")
stripe.api_key = settings.STRIPE_SECRET_KEY

# --- Jinja2 ---
templates_env = Environment(loader=FileSystemLoader("emails"))

# --- Email helper ---
def send_email(to_email: str, subject: str, html_content: str):
    if not settings.SENDGRID_API_KEY:
        print("⚠️ No SENDGRID_API_KEY configured")
        return
    try:
        message = Mail(
            from_email=settings.SITE_FROM_EMAIL or settings.SITE_OWNER_EMAIL,
            to_emails=to_email,
            subject=subject,
            html_content=html_content,
        )
        sg = SendGridAPIClient(settings.SENDGRID_API_KEY)
        response = sg.send(message)
        print(f"📧 Email sent to {to_email}: {response.status_code}")
    except Exception as e:
        print("❌ Email error:", e)

# --- Require Admin ---
async def require_admin(request: Request):
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing token")

    token = auth_header.split(" ")[1]
    try:
        payload = jwt.decode(
            token,
            settings.SUPABASE_JWT_SECRET,
            algorithms=["HS256"],
            audience="authenticated",
        )
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(status_code=401, detail="Invalid token")

        profile = (
            supabase.table("profiles")
            .select("role")
            .eq("id", user_id)
            .single()
            .execute()
        )
        if not profile.data or profile.data.get("role") != "admin":
            raise HTTPException(status_code=403, detail="Admins only")

        return user_id
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    except Exception:
        raise HTTPException(status_code=401, detail="Auth error")

# --- Models ---
class Plant(BaseModel):
    name: str
    description: str | None = None
    image_url: str | None = None
    watering: str | None = None
    light: str | None = None
    humidity: str | None = None

# --- Plant Routes ---
@app.get("/plants")
def get_plants():
    response = supabase.table("plants").select("*").execute()
    return response.data

@app.get("/plants/{plant_id}")
def get_plant(plant_id: int):
    response = supabase.table("plants").select("*").eq("id", plant_id).single().execute()
    if not response.data:
        raise HTTPException(status_code=404, detail="Plant not found")
    return response.data

@app.post("/plants")
def create_plant(plant: Plant, user_id: str = Depends(require_admin)):
    response = supabase.table("plants").insert(plant.dict()).execute()
    if response.data:
        return {"message": "✅ Plant created", "plant": response.data[0]}
    raise HTTPException(status_code=400, detail="Failed to create plant")

@app.put("/plants/{plant_id}")
def update_plant(plant_id: int, plant: Plant, user_id: str = Depends(require_admin)):
    response = supabase.table("plants").update(plant.dict()).eq("id", plant_id).execute()
    if response.data:
        return {"message": "✅ Plant updated", "plant": response.data[0]}
    raise HTTPException(status_code=400, detail="Failed to update plant")

@app.delete("/plants/{plant_id}")
def delete_plant(plant_id: int, user_id: str = Depends(require_admin)):
    response = supabase.table("plants").delete().eq("id", plant_id).execute()
    if response.data:
        return {"message": "🗑️ Plant deleted", "plant": response.data[0]}
    raise HTTPException(status_code=400, detail="Failed to delete plant")

# --- Stripe Donation Routes ---
@app.post("/create-checkout-session")
async def create_checkout_session(request: Request):
    data = await request.json()
    amount = int(data.get("amount", 500)) 
    plant_id = data.get("plant_id")
    donor = data.get("donor", {}) or {}
    gift = data.get("gift") or None

    product_data = {"name": f"Donation for Plant #{plant_id or ''}".strip()}
    description = gift.get("giftMessage") if gift else "Donation"
    if description:
        product_data["description"] = description

    # --- Calculate split ---
    admin_fee = 500  # always £5 in pence
    charity_amount = max(amount - admin_fee, 0)

    try:
        session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            line_items=[{
                "price_data": {
                    "currency": "gbp",
                    "product_data": product_data,
                    "unit_amount": max(amount, 50),
                },
                "quantity": 1,
            }],
            mode="payment",
            success_url=f"{settings.FRONTEND_URL}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{settings.FRONTEND_URL}/checkout/cancel",
            metadata={
                "plant_id": str(plant_id or ""),
                "donor_name": str(donor.get("name") or ""),
                "donor_email": str(donor.get("email") or ""),
                "donor_street": str(donor.get("street") or ""),
                "donor_city": str(donor.get("city") or ""),
                "donor_postcode": str(donor.get("postcode") or ""),
                "donor_country": str(donor.get("country") or ""),
                "is_gift": "true" if gift else "false",
                "recipient_name": str(gift.get("recipientName") or "") if gift else "",
                "recipient_street": str(gift.get("recipientStreet") or "") if gift else "",
                "recipient_city": str(gift.get("recipientCity") or "") if gift else "",
                "recipient_postcode": str(gift.get("recipientPostcode") or "") if gift else "",
                "recipient_country": str(gift.get("recipientCountry") or "") if gift else "",
                "gift_message": str(gift.get("giftMessage") or "") if gift else "",
                # Transparency metadata
                "admin_fee": str(admin_fee),
                "charity_amount": str(charity_amount),
                "total_amount": str(amount),
            }
        )
        return JSONResponse({"url": session.url})
    except Exception as e:
        return JSONResponse({"error": str(e)}, status_code=400)

# --- Fetch Checkout Session + Donation ---
@app.get("/checkout-session/{session_id}")
def get_checkout_session(session_id: str):
    try:
        # Retrieve Stripe session
        session = stripe.checkout.Session.retrieve(
            session_id,
            expand=["payment_intent"]
        )
        metadata = dict(session.metadata) if session.metadata else {}

        # Look up donation in Supabase, join with plant
        donation_query = (
            supabase.table("donations")
            .select("*, plants(name)")
            .eq("session_id", session_id)
            .maybe_single()
            .execute()
        )
        donation = donation_query.data or {}

        return {
            "id": session.id,
            "amount_total": session.amount_total,
            "donor_name": metadata.get("donor_name") or donation.get("donor_name") or session.customer_details.get("name"),
            "donor_email": metadata.get("donor_email") or donation.get("donor_email") or session.customer_details.get("email"),
            "plant_id": metadata.get("plant_id") or donation.get("plant_id"),
            "plant_name": donation.get("plants", {}).get("name") if donation.get("plants") else None,
            "charity_amount": int(metadata.get("charity_amount") or donation.get("charity_amount") or 0),
            "admin_fee": int(metadata.get("admin_fee") or donation.get("admin_fee") or 0),
        }
    except Exception as e:
        print("❌ Error in get_checkout_session:", e)
        raise HTTPException(status_code=400, detail=f"Could not fetch session: {str(e)}")

# --- Stripe Webhook ---
@app.post("/webhook")
async def stripe_webhook(request: Request):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")

    try:
        event = stripe.Webhook.construct_event(payload, sig_header, settings.STRIPE_WEBHOOK_SECRET)
    except Exception:
        raise HTTPException(status_code=400, detail="Webhook error")

    if event["type"] == "checkout.session.completed":
        try:
            session = event["data"]["object"]
            full_session = stripe.checkout.Session.retrieve(
                session["id"], expand=["payment_intent"]
            )
            metadata = full_session.get("metadata", {})
            donor_email = metadata.get("donor_email")
            donor_name = metadata.get("donor_name") or "Friend"
            plant_id = metadata.get("plant_id")
            plant_id_int = int(plant_id) if plant_id and plant_id.isdigit() else None
            is_gift = metadata.get("is_gift") == "true"

            # --- Use metadata if available ---
            total_amount = int(metadata.get("total_amount") or full_session.get("amount_total") or 0)
            admin_fee = int(metadata.get("admin_fee") or 500)
            charity_amount = int(metadata.get("charity_amount") or max(total_amount - admin_fee, 0))

            # Fetch plant name for email (if available)
            plant_name = None
            if plant_id_int:
                plant_res = supabase.table("plants").select("name").eq("id", plant_id_int).maybe_single().execute()
                if plant_res.data:
                    plant_name = plant_res.data.get("name")

            # Insert into Supabase
            supabase.table("donations").insert({
                "session_id": full_session["id"],
                "plant_id": plant_id_int,
                "donor_name": donor_name,
                "donor_email": donor_email,
                "donor_street": metadata.get("donor_street"),
                "donor_city": metadata.get("donor_city"),
                "donor_postcode": metadata.get("donor_postcode"),
                "donor_country": metadata.get("donor_country"),
                "total_amount": total_amount,
                "admin_fee": admin_fee,
                "charity_amount": charity_amount,
                "currency": full_session.get("currency"),
                "status": full_session.get("payment_status"),
                "is_gift": is_gift,
                "recipient_name": metadata.get("recipient_name"),
                "recipient_street": metadata.get("recipient_street"),
                "recipient_city": metadata.get("recipient_city"),
                "recipient_postcode": metadata.get("recipient_postcode"),
                "recipient_country": metadata.get("recipient_country"),
                "gift_message": metadata.get("gift_message"),
                "delivery_status": "pending",
            }).execute()

            # --- Build email body (common for donor + site owner) ---
            order_details = f"""
            <p><strong>Plant:</strong> {plant_name or f"ID {plant_id_int}"}</p>
            <p><strong>Total Amount:</strong> £{total_amount/100:.2f}</p>
            <p><strong>Charity Portion:</strong> £{charity_amount/100:.2f}</p>
            <p><strong>Admin & Delivery Fee:</strong> £{admin_fee/100:.2f}</p>
            
            <h3>Donor Details</h3>
            <p>{donor_name} ({donor_email})</p>
            <p>{metadata.get("donor_street")}, {metadata.get("donor_city")}, {metadata.get("donor_postcode")}, {metadata.get("donor_country")}</p>
            """

            if is_gift:
                order_details += f"""
                <h3>Recipient Details</h3>
                <p>{metadata.get("recipient_name")}</p>
                <p>{metadata.get("recipient_street")}, {metadata.get("recipient_city")}, {metadata.get("recipient_postcode")}, {metadata.get("recipient_country")}</p>
                <p><strong>Gift Message:</strong> {metadata.get("gift_message")}</p>
                """

            # --- Send donor confirmation email ---
            if donor_email:
                subject = "🌱 Thank you for your donation!"
                html_content = f"""
                <h2>Thank you {donor_name}!</h2>
                <p>Your donation has been received successfully.</p>
                {order_details}
                <p>We’ve set aside your plant and it will be on its way soon 💚</p>
                """
                send_email(donor_email, subject, html_content)

            # --- Send site owner notification email ---
            subject_owner = "🌱 New Donation Received"
            html_owner = f"""
            <h2>New Donation Received</h2>
            {order_details}
            <p><em>Status: {full_session.get("payment_status")}</em></p>
            """
            send_email(settings.SITE_OWNER_EMAIL, subject_owner, html_owner)

        except Exception as e:
            print("❌ Error in checkout.session.completed handler:", e)
            return {"status": "error"}

    return {"status": "success"}

# --- Donations Routes ---
@app.get("/donations")
def list_donations(user_id: str = Depends(require_admin)):
    response = (
        supabase.table("donations")
        .select("*, plants(name)")
        .order("created_at", desc=True)
        .execute()
    )
    donations = response.data or []
    for d in donations:
        d["plant_name"] = d.get("plants", {}).get("name") if d.get("plants") else None
        d.pop("plants", None)
    return donations

@app.put("/donations/{donation_id}")
async def update_donation(
    donation_id: int, update_data: dict = Body(...), user_id: str = Depends(require_admin)
):
    allowed_fields = {
        "donor_name",
        "donor_email",
        "donor_street",
        "donor_city",
        "donor_postcode",
        "donor_country",
        "recipient_name",
        "recipient_street",
        "recipient_city",
        "recipient_postcode",
        "recipient_country",
        "gift_message",
        "delivery_status",
    }
    safe_data = {k: v for k, v in update_data.items() if k in allowed_fields}
    if not safe_data:
        raise HTTPException(status_code=400, detail="No valid fields to update")
    response = supabase.table("donations").update(safe_data).eq("id", donation_id).execute()
    if response.data:
        return {"message": "✅ Donation updated", "donation": response.data[0]}
    raise HTTPException(status_code=400, detail="Failed to update donation")
