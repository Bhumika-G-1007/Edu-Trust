from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    gemini_api_key: str = ""
    secret_key: str = "changeme_random_secret_32_chars_min"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 10080  # 7 days
    db_url: str = "sqlite:///./edutrust.db"
    upload_dir: str = "./uploads"
    chroma_dir: str = "./chroma_db"

    class Config:
        env_file = ".env"

@lru_cache()
def get_settings():
    return Settings()
