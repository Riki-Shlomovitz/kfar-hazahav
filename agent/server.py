"""שרת הסוכן. מקבל הודעות משרת Express."""
from fastapi import FastAPI
from agent import decide, run_order_guide
from schemas import ChatRequest
from config import AgentError
from tools import get_village

app = FastAPI()


@app.post("/agent/chat")
def chat(request: ChatRequest):
    """מקבלת הודעה מהצ'אט ובוחרת איזו פעולה להפעיל."""
    text, actions = "", []
    try:
        village = get_village(request.token)
        decision = decide(request.message, village)

        if decision.action == "order_guide":
            text, actions = run_order_guide(decision.orderId, village, request.gameConfig)
        elif decision.action == "production_plan":
            text = "הבנתי: לבדוק מה כדאי להכין."
        else:
            text = "אני יכול לעזור בשני דברים: מה חסר להזמנה, ומה כדאי להכין עכשיו."
    except AgentError as error:
        text = str(error)

    return {"text": text, "actions": actions}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=8000)