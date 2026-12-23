"""הלוגים של הסוכן: מודד עלות, זמן והצלחה של כל פנייה ל-AI, ומגביל את השימוש היומי."""
import time

from config import DAILY_CALL_LIMIT, INPUT_PRICE, OUTPUT_PRICE, AgentError


class AgentLogger:
    """אוסף את כל הרישומים של בקשה אחת. Express שומר אותם אחר כך במסד."""

    def __init__(self, used_today=0, limit=DAILY_CALL_LIMIT):
        """מתחילה רשימה ריקה, וזוכרת כמה פניות כבר היו היום ומה המגבלה."""
        self.used_today = used_today
        self.limit = limit
        self.records = []

    def check_limit(self):
        """עוצרת עם הודעה אם השחקנית הגיעה למכסה היומית."""
        if self.used_today + len(self.records) >= self.limit:
            raise AgentError("הגעת למגבלת השימוש היומית בסוכן. אפשר להמשיך מחר.")

    def call(self, feature, model, send):
        """מבצעת את הפנייה ל-AI, ורושמת כמה זמן לקחה, כמה עלתה ואם הצליחה."""
        self.check_limit()
        started = time.perf_counter()
        response = None
        status = "error"
        try:
            response = send()
            status = "ok"
            return response
        finally:
            usage = getattr(response, "usage", None)
            input_tokens = usage.input_tokens if usage else 0
            output_tokens = usage.output_tokens if usage else 0
            cost = (input_tokens * INPUT_PRICE + output_tokens * OUTPUT_PRICE) / 1_000_000
            self.records.append({
                "feature": feature,
                "model": model,
                "inputTokens": input_tokens,
                "outputTokens": output_tokens,
                "costUsd": cost,
                "durationMs": round((time.perf_counter() - started) * 1000),
                "status": status,
            })