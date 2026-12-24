"""החישובים של הסוכן: מה חסר להזמנה, מה הכי רווחי להכין ועל מה להזהיר. קוד רגיל, בלי AI."""
import math


# ---------- פונקציות עזר ----------

def all_recipes(config):
    """אוספת את כל המתכונים מכל המבנים לרשימה אחת: מבנה, מספר מתכון והמתכון עצמו."""
    return [
        (building_id, index, recipe)
        for building_id, building in config["buildings"].items()
        for index, recipe in enumerate(building["recipes"])
    ]


def item_name(item, config):
    """מחזירה את השם בעברית של פריט, למשל cake הופך לעוגה."""
    return config["items"][item]["name"]


# ---------- פעולה 1: מה חסר להזמנה ----------

def items_in_queues(village, config):
    """סופרת אילו מוצרים כבר נמצאים בתורי הייצור, בהכנה או מוכנים לאיסוף."""
    result = {}
    for building_id, jobs in village["jobs"].items():
        for job in jobs:
            recipe = config["buildings"][building_id]["recipes"][job["recipeIndex"]]
            result[recipe["output"]] = result.get(recipe["output"], 0) + recipe["amount"]
    return result


def order_steps(order_items, village, config):
    """הפונקציה הראשית של פעולה 1: מחזירה את כל הצעדים להשלמת הזמנה, לפי הסדר."""
    stock = dict(village["inventory"])
    queued = items_in_queues(village, config)
    makers = {recipe["output"]: (b, i, recipe) for b, i, recipe in all_recipes(config)}
    fields = {crop["item"]: crop_id for crop_id, crop in config["crops"].items()}
    steps = []

    def add_step(kind, item, qty, place, recipe=None):
        """מוסיפה צעד אחד לרשימה: מה לעשות, עם איזה פריט, כמה ואיפה."""
        steps.append({"kind": kind, "item": item, "name": item_name(item, config),
                      "qty": qty, "place": place, "recipe": recipe})

    def need(item, qty):
        """בודקת כמה חסר מפריט אחד ואיך משיגים אותו. קוראת לעצמה על חומרי הגלם."""
        from_stock = min(stock.get(item, 0), qty)
        stock[item] = stock.get(item, 0) - from_stock
        missing = qty - from_stock
        if missing == 0:
            return

        if item in fields:
            add_step("harvest", item, missing, f"field-{fields[item]}")
            return
        if item not in makers:
            return

        building_id, index, recipe = makers[item]
        from_queue = min(queued.get(item, 0), missing)
        if from_queue > 0:
            queued[item] -= from_queue
            missing -= from_queue
            add_step("collect", item, from_queue, building_id)
        if missing > 0:
            times = math.ceil(missing / recipe["amount"])
            for input_item, input_qty in recipe["inputs"].items():
                need(input_item, input_qty * times)
            add_step("make", item, missing, building_id, index)
            stock[item] = stock.get(item, 0) + times * recipe["amount"] - missing

    for item, qty in order_items.items():
        need(item, qty)
    return steps


# ---------- פעולה 2: מה כדאי להכין ----------

def recipe_profit(recipe, config):
    """מחשבת את הרווח ממתכון: מחיר המוצר פחות מחיר חומרי הגלם."""
    items = config["items"]
    income = items[recipe["output"]]["price"] * recipe["amount"]
    cost = sum(items[item]["price"] * qty for item, qty in recipe["inputs"].items())
    return income - cost


def can_make(recipe, stock):
    """בודקת אם יש מספיק מכל חומרי הגלם של המתכון."""
    return all(stock.get(item, 0) >= qty for item, qty in recipe["inputs"].items())


def use_inputs(recipe, stock):
    """מורידה את חומרי הגלם מהמלאי של החישוב, כדי שלא יציעו אותם פעמיים."""
    for item, qty in recipe["inputs"].items():
        stock[item] -= qty


def free_slots(village, config):
    """מחשבת כמה מקומות פנויים יש בתור של כל מבנה."""
    return {
        building_id: config["maxJobsPerBuilding"] - len(village["jobs"].get(building_id, []))
        for building_id in config["buildings"]
    }


def calculate_plan(village, config):
    """הפונקציה הראשית של פעולה 2: בוחרת כל פעם את המוצר הרווחי ביותר, עד שאין מה להכין."""
    stock = dict(village["inventory"])
    slots = free_slots(village, config)
    jobs = []
    while True:
        options = [
            (recipe_profit(recipe, config), building_id, index, recipe)
            for building_id, index, recipe in all_recipes(config)
            if slots[building_id] > 0
            and can_make(recipe, stock)
            and recipe_profit(recipe, config) > 0
        ]
        if not options:
            return jobs
        profit, building_id, index, recipe = max(options, key=lambda option: option[0])
        use_inputs(recipe, stock)
        slots[building_id] -= 1
        jobs.append({"building": building_id, "recipe": index,
                     "output": recipe["output"], "profit": profit})


def find_warnings(jobs, village, config):
    """מחזירה אזהרות: אילו חומרים ההצעה לוקחת, אף שהזמנות פתוחות צריכות אותם."""
    inventory = village["inventory"]
    stock = dict(inventory)
    makers = {recipe["output"]: recipe for _, _, recipe in all_recipes(config)}
    reserved = {}
    to_make = set()

    def need(item, qty):
        """רושמת כמה מהפריט צריך לשמור להזמנות, ומה עוד צריך להכין בשבילן."""
        from_stock = min(stock.get(item, 0), qty)
        if from_stock > 0:
            stock[item] -= from_stock
            reserved[item] = reserved.get(item, 0) + from_stock
        missing = qty - from_stock
        if missing > 0 and item in makers:
            to_make.add(item)
            times = math.ceil(missing / makers[item]["amount"])
            for input_item, input_qty in makers[item]["inputs"].items():
                need(input_item, input_qty * times)

    for order in village["orders"]:
        for item, qty in order["items"].items():
            need(item, qty)

    used = {}
    for job in jobs:
        if job["output"] in to_make:
            continue  # המוצר עצמו מיועד להזמנה
        for item, qty in makers[job["output"]]["inputs"].items():
            used[item] = used.get(item, 0) + qty

    return [
        {"item": item, "itemName": item_name(item, config),
         "used": qty, "neededForOrders": reserved[item]}
        for item, qty in used.items()
        if item in reserved and inventory.get(item, 0) - qty < reserved[item]
    ]


def still_possible(jobs, village, config):
    """בודקת שוב אחרי האישור, ומשאירה רק את מה שעדיין אפשר להכין."""
    stock = dict(village["inventory"])
    slots = free_slots(village, config)
    result = []
    for job in jobs:
        recipe = config["buildings"][job["building"]]["recipes"][job["recipe"]]
        if slots[job["building"]] > 0 and can_make(recipe, stock):
            use_inputs(recipe, stock)
            slots[job["building"]] -= 1
            result.append(job)
    return result


def group_jobs(jobs, config):
    """מאחדת עבודות זהות לשורה אחת, כדי שכרטיס האישור יהיה קצר וברור."""
    groups = {}
    for job in jobs:
        key = (job["building"], job["recipe"])
        if key not in groups:
            groups[key] = {
                "building": job["building"],
                "buildingName": config["buildings"][job["building"]]["name"],
                "output": job["output"],
                "outputName": item_name(job["output"], config),
                "count": 0,
                "profit": 0,
            }
        groups[key]["count"] += 1
        groups[key]["profit"] += job["profit"]
    return list(groups.values())


def plan_for_orders(village, config):
    """מחזירה מה אפשר להכין עכשיו כדי לעזור להזמנות. ההזמנה שמשלמת הכי הרבה קודמת."""
    stock = dict(village["inventory"])
    slots = free_slots(village, config)
    queued = items_in_queues(village, config)
    makers = {recipe["output"]: (b, i, recipe) for b, i, recipe in all_recipes(config)}
    jobs = []

    def need(item, qty):
        """דואגת לפריט אחד: לוקחת ממה שיש, ומוסיפה לתוכנית את מה שאפשר להכין."""
        for source in (stock, queued):
            taken = min(source.get(item, 0), qty)
            if taken > 0:
                source[item] -= taken
                qty -= taken
        if qty == 0 or item not in makers:
            return

        building_id, index, recipe = makers[item]
        made = 0
        for _ in range(math.ceil(qty / recipe["amount"])):
            if slots[building_id] > 0 and can_make(recipe, stock):
                use_inputs(recipe, stock)
                slots[building_id] -= 1
                made += recipe["amount"]
                jobs.append({"building": building_id, "recipe": index,
                             "output": item, "profit": recipe_profit(recipe, config)})
            else:
                for input_item, input_qty in recipe["inputs"].items():
                    need(input_item, input_qty)
        if made > qty:
            queued[item] = queued.get(item, 0) + made - qty

    for order in sorted(village["orders"], key=lambda o: o["coins"], reverse=True):
        for item, qty in order["items"].items():
            need(item, qty)
    return jobs


def still_to_harvest(village, config):
    """מחזירה כמה צריך לקצור מכל גידול, כדי להשלים את כל ההזמנות ביחד."""
    all_items = {}
    for order in village["orders"]:
        for item, qty in order["items"].items():
            all_items[item] = all_items.get(item, 0) + qty

    result = {}
    for step in order_steps(all_items, village, config):
        if step["kind"] == "harvest":
            result[step["name"]] = result.get(step["name"], 0) + step["qty"]
    return result