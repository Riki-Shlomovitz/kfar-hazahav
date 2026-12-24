"""ההגדרות של הסוכן, נקראות מהקובץ .env"""
import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).with_name(".env"))

EXPRESS_URL = os.getenv("EXPRESS_URL", "http://127.0.0.1:3000")


class AgentError(Exception):
    """שגיאה עם הודעה שאפשר להציג לשחקנית."""