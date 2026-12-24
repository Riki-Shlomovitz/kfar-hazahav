"""הבנת הבקשה של השחקנית."""


def decide(message):
    """מחליטה איזו פעולה ביקשו: 1, 2, או 0 אם לא הבנו."""
    if "הזמנה" in message or "חסר" in message:
        return 1
    if "להכין" in message or "לייצר" in message:
        return 2
    return 0