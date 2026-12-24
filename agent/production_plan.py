"""פעולה 2: מה כדאי להכין להזמנות. workflow שעוצר ומחכה לאישור."""
from typing import TypedDict
import calculations as calc
import json
import os
from agent import client
from schemas import GuideAnswer
from langgraph.types import interrupt
from tools import get_village
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
import uuid

class PlanState(TypedDict, total=False):
    """המידע שעובר בין התחנות בגרף."""
    token: str        # הטוקן של השחקנית, כדי להביא את הכפר שלה
    village: dict     # מצב הכפר
    config: dict      # מתכונים ומחירים
    jobs: list        # מה מציעים להכין
    text: str         # הטקסט לשחקנית
    approved: bool    # האם היא אישרה
    actions: list     # הפעולות שהאתר יבצע


def calculate_plan(state):
    """תחנה 1: מחשבת מה אפשר להכין עכשיו בשביל ההזמנות."""
    jobs = calc.plan_for_orders(state["village"], state["config"])
    return {"jobs": jobs}


SUMMARY_INSTRUCTIONS = """You help a player in a farm management web game.
First summarize the warehouse and the free places in the queues, then present the plan.
Write in Hebrew, addressing one woman, up to 4 short sentences, friendly and respectful.
Use only the numbers you are given. Do not calculate.
If toHarvest is not empty, mention what is still missing from the fields.
If the plan is empty, say there is nothing to make now and explain what to harvest first.
If the plan is not empty, end by asking for approval."""


def summarize(state):
    """תחנה 2: ה-AI מסכם את המחסן והתורים, ומציג את ההצעה."""
    village, config = state["village"], state["config"]
    jobs = calc.group_jobs(state["jobs"], config)
    facts = {
        "warehouse": {calc.item_name(i, config): qty for i, qty in village["inventory"].items() if qty > 0},
        "freePlaces": sum(calc.free_slots(village, config).values()),
        "plan": [{"item": job["outputName"], "batches": job["count"]} for job in jobs],
        "totalProfit": sum(job["profit"] for job in jobs),
        "toHarvest": calc.still_to_harvest(village, config),
    }
    response = client.responses.parse(
        model=os.environ["OPENAI_MODEL"],
        instructions=SUMMARY_INSTRUCTIONS,
        input=json.dumps(facts, ensure_ascii=False),
        text_format=GuideAnswer,
    )
    return {"text": response.output_parsed.text}

def human_approval(state):
    """תחנה 3: עוצרת את הגרף ומחכה שהשחקנית תאשר או תבטל."""
    approved = interrupt("waiting for approval")
    return {"approved": approved}


def add_to_queue(state):
    """תחנה 4: בודקת שההצעה עדיין אפשרית, ומכינה פעולות ייצור לאתר."""
    village = get_village(state["token"])
    jobs = calc.still_possible(state["jobs"], village, state["config"])
    actions = [{"type": "make", "building": job["building"], "recipe": job["recipe"]} for job in jobs]

    if not jobs:
        text = "המצב בכפר השתנה, וההצעה כבר לא אפשרית. אפשר לבקש הצעה חדשה."
    elif len(jobs) < len(state["jobs"]):
        text = f"המצב בכפר השתנה, ולכן רק {len(jobs)} מתוך {len(state['jobs'])} נכנסו לתור."
    else:
        text = "מצוין, הכול נכנס לתור!"
    return {"actions": actions, "text": text}

def after_summary(state):
    """לאן ממשיכים אחרי הסיכום: לאישור, או לסוף אם אין מה להכין."""
    return "human_approval" if state["jobs"] else END


def after_approval(state):
    """לאן ממשיכים אחרי האישור: לתור, או לסוף אם היא ביטלה."""
    return "add_to_queue" if state["approved"] else END


def build_graph():
    """מחברת את ארבע התחנות לגרף אחד."""
    graph = StateGraph(PlanState)

    graph.add_node("calculate_plan", calculate_plan)
    graph.add_node("summarize", summarize)
    graph.add_node("human_approval", human_approval)
    graph.add_node("add_to_queue", add_to_queue)

    graph.add_edge(START, "calculate_plan")
    graph.add_edge("calculate_plan", "summarize")
    graph.add_conditional_edges("summarize", after_summary, ["human_approval", END])
    graph.add_conditional_edges("human_approval", after_approval, ["add_to_queue", END])
    graph.add_edge("add_to_queue", END)

    return graph.compile(checkpointer=InMemorySaver())


graph = build_graph()


waiting = {}  # מספר הצעה -> מזהה השחקנית שצריכה לאשר אותה


def start_plan(user_id, token, village, config):
    """מתחילה את הגרף ומריצה עד העצירה. מחזירה טקסט ובקשת אישור."""
    thread_id = str(uuid.uuid4())
    run = {"configurable": {"thread_id": thread_id}}
    state = graph.invoke({"token": token, "village": village, "config": config}, run)

    if not state["jobs"]:
        return state["text"], None

    waiting[thread_id] = user_id
    jobs = calc.group_jobs(state["jobs"], config)
    approval = {
        "threadId": thread_id,
        "jobs": jobs,
        "totalProfit": sum(job["profit"] for job in jobs),
        "toHarvest": calc.still_to_harvest(village, config),
    }
    return state["text"], approval