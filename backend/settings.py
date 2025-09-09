import os
from dotenv import load_dotenv

# Pick env file automatically
env_file = ".env.production" if os.getenv("APP_ENV") == "production" else ".env.development"
load_dotenv(dotenv_path=env_file)

class Settings:
    # --- Supabase (backend only) ---
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")
    SUPABASE_JWT_SECRET: str = os.getenv("SUPABASE_JWT_SECRET", "")

    # --- Supabase (frontend safe) ---
    NEXT_PUBLIC_SUPABASE_URL: str = os.getenv("NEXT_PUBLIC_SUPABASE_URL", "")
    NEXT_PUBLIC_SUPABASE_ANON_KEY: str = os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "")

    # --- API URL (frontend ↔ backend) ---
    NEXT_PUBLIC_API_URL: str = os.getenv("NEXT_PUBLIC_API_URL", "http://localhost:8000")

    # --- Frontend URL (for Stripe redirects) ---
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:3000")

    # --- Stripe ---
    STRIPE_SECRET_KEY: str = os.getenv("STRIPE_SECRET_KEY", "")
    STRIPE_WEBHOOK_SECRET: str = os.getenv("STRIPE_WEBHOOK_SECRET", "")

    # --- SendGrid ---
    SENDGRID_API_KEY: str = os.getenv("SENDGRID_API_KEY", "")
    SITE_OWNER_EMAIL: str = os.getenv("SITE_OWNER_EMAIL", "")
    SITE_FROM_EMAIL: str = os.getenv("SITE_FROM_EMAIL", "")

    # --- App Environment ---
    APP_ENV: str = os.getenv("APP_ENV", "development")

    # --- CORS Allowed Origins ---
    ALLOW_ORIGINS: list[str] = os.getenv(
        "ALLOW_ORIGINS",
        NEXT_PUBLIC_API_URL  # fallback to backend URL
    ).split(",")

settings = Settings()
