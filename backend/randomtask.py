import random
import time

# TASK LIST

tasks = [
    # No-timer tasks
    {"title": "Drink a glass of water", "duration": 0},
    {"title": "Brush your teeth", "duration": 0},
    {"title": "Wash your face", "duration": 0},
    {"title": "Apply moisturizer or lip balm", "duration": 0},
    {"title": "Sit or lie down and rest", "duration": 0},
    {"title": "Take 5 slow deep breaths", "duration": 0},
    {"title": "try singing wheels on the bus", "duration": 0},
    {"title": "Listen to calming music", "duration": 0},
    {"title": "count the number of red color items around you", "duration": 0},
    {"title": "Do a grounding exercise (5-4-3-2-1)", "duration": 0},
    {"title": "look at the mirror or camera and smile, CHEESEEEE!", "duration": 0},
    {"title": "count the yellow color items at your house", "duration": 0},
    {"title": "Stretch gently", "duration": 0},
    {"title": "Make your bed (even partially)", "duration": 0},
    {"title": "Wash one dish", "duration": 0},
    {"title": "Put 3 items back in place", "duration": 0},
    {"title": "Water a plant", "duration": 0},
    {"title": "Throw away visible trash", "duration": 0},
    {"title": "Fold or arrange one clothing item", "duration": 0},
    {"title": "Clean one small surface", "duration": 0},
    {"title": "Check today’s calendar", "duration": 0},
    {"title": "Choose one priority for today", "duration": 0},
    {"title": "Set a reminder or alarm", "duration": 0},
    {"title": "Reply to one message", "duration": 0},
    {"title": "Check tomorrow’s plan or weather", "duration": 0},

    # Timer-based tasks
    {"title": "Deep breathing", "duration": 3},
    {"title": "deep breath, say inhaaale....leave the breath, say exhaale", "duration": 5},
    {"title": "do the chicken dance! Move your hands up and down 1-2-3-4 , Hands on your hips, turn around! And clap clap clap clap! Tadaaahhh!!", "duration": 8},
    {"title": "count the number of red color items around you", "duration": 3},
    {"title": "listen to calming music", "duration": 5},
    {"title": "Stretch gently", "duration": 3},
    {"title": "Walk slowly (indoors or outside)", "duration": 5},
    {"title": "Stand up and move your body", "duration": 2},
    {"title": "Organize one small area", "duration": 5},
    {"title": "Clean one surface", "duration": 15},
    {"title": "Fold or arrange clothes", "duration": 15},
    {"title": "draw flowers in a small sheet", "duration": 3},
    {"title": "organize the things around you acccording to it's color", "duration": 10},
    {"title": "Take a screen break", "duration": 5},
]


# RANDOM TASK GENERATOR


def generate_random_task(task_list):
    task = random.choice(task_list)
    task["has_timer"] = task["duration"] > 0
    return task


# TIMER FUNCTION


def start_timer(minutes):
    seconds = minutes * 60
    print(f"\n🕒 Timer started for {minutes} minutes")

    while seconds > 0:
        mins, secs = divmod(seconds, 60)
        print(f"{mins:02d}:{secs:02d}", end="\r")
        time.sleep(1)
        seconds -= 1

    print("\n🎉 Congratulations! You completed the task 🌱")


# MAIN FLOW

def main():
    print("\n✨ Welcome to the Random Task Generator ✨")

    task = generate_random_task(tasks)

    print("\nYour task:")
    print(f"👉 {task['title']}")

    if task["has_timer"]:
        start_timer(task["duration"])
    else:
        input("\nPress Enter once you finish the task...")
        print("🎉 Congratulations! You completed the task 🌱")


if __name__ == "__main__":
    main()
