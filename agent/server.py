"""שרת הסוכן. מקבל הודעות משרת Express."""
from fastapi import FastAPI
from agent import decide, run_order_guide
from schemas import ChatRequest
from config import AgentError
from tools import get_village
from production_plan import start_plan

app = FastAPI()


@app.post("/agent/chat")
def chat(request: ChatRequest):
    """מקבלת הודעה מהצ'אט ובוחרת איזו פעולה להפעיל."""
    text, actions, approval = "", [], None
    try:
        village = get_village(request.token)
        decision = decide(request.message, village)

        if decision.action == "order_guide":
            text, actions = run_order_guide(decision.orderId, village, request.gameConfig)
        elif decision.action == "production_plan":
            text, approval = start_plan(request.userId, request.token, village, request.gameConfig)
        else:
            text = "אני יכול לעזור בשני דברים: מה חסר להזמנה, ומה כדאי להכין עכשיו."
    except AgentError as error:
        text = str(error)

        return {"text": text, "actions": actions, "approval": approval}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=8000)