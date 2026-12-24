"""שרת הסוכן. מקבל הודעות משרת Express."""
from fastapi import FastAPI

from agent import decide
from schemas import ChatRequest

app = FastAPI()


@app.post("/agent/chat")
def chat(request: ChatRequest):
    """מקבלת הודעה מהצ'אט ובוחרת איזו פעולה להפעיל."""
    action = decide(request.message)

    if action == 1:
        text = "הבנתי: לבדוק מה חסר להזמנה."
    elif action == 2:
        text = "הבנתי: לבדוק מה כדאי להכין."
    else:
        text = "אני יכול לעזור בשני דברים: מה חסר להזמנה, ומה כדאי להכין עכשיו."

    return {"text": text, "actions": []}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=8000)