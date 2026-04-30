import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    DATABASE_URL = os.environ.get("DATABASE_URL", "")
    GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "")
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    TESTING = False


class TestingConfig:
    DATABASE_URL = "sqlite:///:memory:"
    GROQ_API_KEY = "test-key-not-used"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    TESTING = True
