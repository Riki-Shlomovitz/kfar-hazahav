"""המבנה של מה שנכנס לסוכן ויוצא ממנו."""
from pydantic import BaseModel


class ChatRequest(BaseModel):
    """מה שמגיע משרת Express."""
    message: str
    userId: str
    token: str
    gameConfig: dict