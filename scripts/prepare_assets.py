"""Prepare the initial gallery from local evaluation artifacts. No runtime dependencies."""
import argparse
import json
import shutil
import subprocess
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("source", type=Path)
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
for folder in ("videos", "posters", "data"):
    (root / folder).mkdir(exist_ok=True)

objects = [
    ("Alphabet soup", "alphabet soup container", "Find the alphabet soup container among the other groceries, lift it, and place it inside the basket."),
    ("Cream cheese", "cream cheese package", "Identify the cream cheese package on the table and move it into the basket."),
    ("Salad dressing", "salad dressing bottle", "Pick out the salad dressing bottle from the groceries and place it inside the basket."),
    ("BBQ sauce", "BBQ sauce bottle", "Find and grasp the BBQ sauce bottle, then move it from the table into the basket."),
    ("Ketchup", "ketchup bottle", "Select the ketchup bottle and place it inside the basket while leaving the other groceries in place."),
    ("Tomato sauce", "tomato sauce container", "Locate the tomato sauce container and transfer it from the table into the basket."),
    ("Butter", "butter package", "Identify the butter package among the groceries and place it inside the basket."),
    ("Milk", "milk carton", "Find the milk carton on the table, pick it up, and place it inside the basket."),
    ("Chocolate pudding", "chocolate pudding package", "Select the chocolate pudding package and transfer it into the basket."),
    ("Orange juice", "orange juice carton", "Locate the orange juice carton among the other groceries and place it inside the basket."),
]
spatial = [
    ("Between the plate & ramekin", "between", "Choose the black bowl located between the plate and the ramekin, then lift it and place it on the plate."),
    ("Next to the ramekin", "next to", "Use the ramekin as a landmark to find the neighboring black bowl, then place that bowl on the plate."),
    ("At the center of the table", "center", "Find the black bowl in the center of the table and move it onto the plate."),
    ("On the cookie box", "on top of", "Pick up the black bowl resting on the cookie box and place it on the plate."),
    ("Inside the top drawer", "inside", "Open the wooden cabinet's top drawer to reach the black bowl inside, then take the bowl out and place it on the plate."),
    ("On the ramekin", "on top of", "Lift the black bowl resting on the ramekin and move it onto the plate."),
    ("Next to the cookie box", "next to", "Locate the black bowl beside the cookie box and place it on the plate."),
    ("On the stove", "on top of", "Pick up the black bowl from the stove and place it on the plate."),
    ("Next to the plate", "next to", "Find the black bowl beside the plate and move it onto the plate."),
    ("On the wooden cabinet", "on top of", "Lift the black bowl from the top of the wooden cabinet and place it on the plate."),
]
tasks = []
review = []
for suite, descriptions in (("object", objects), ("spatial", spatial)):
    summary = json.loads((args.source / suite / "summary.json").read_text())
    for tid, (title, focus, explanation) in enumerate(descriptions):
        candidates = [r for r in summary["results"] if r["task_id"] == tid and r["success"]]
        selected = min(candidates, key=lambda r: r["trial"])
        source = args.source / suite / "videos" / f"task{tid:02d}_trial{selected['trial']:02d}.mp4"
        slug = f"{suite}-{tid:02d}"
        video = root / "videos" / f"{slug}.mp4"
        shutil.copyfile(source, video)
        info = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(video)]))
        duration = float(info["format"]["duration"])
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "0", "-i", str(video), "-frames:v", "1", "-q:v", "2", str(root / "posters" / f"{slug}.jpg")], check=True)
        task = dict(id=slug, suite=suite, taskId=tid, title=title,
                    instruction=selected["task"].replace("_", " "), explanation=explanation,
                    focus=focus, target=focus if suite == "object" else "black bowl",
                    destination="basket" if suite == "object" else "plate",
                    video=f"videos/{slug}.mp4", poster=f"posters/{slug}.jpg", duration=duration)
        tasks.append(task)
        # Review images are local QA artifacts, excluded from deployment.
        for label, time in (("start", 0), ("middle", duration * .5), ("end", max(0, duration - .1))):
            out = root / ".qa" / f"{slug}-{label}.jpg"
            out.parent.mkdir(exist_ok=True)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(time), "-i", str(video), "-frames:v", "1", "-q:v", "3", str(out)], check=True)
            review.append((slug, label, out))
(root / "data" / "tasks.json").write_text(json.dumps(tasks, indent=2) + "\n", encoding="utf-8")
from PIL import Image, ImageDraw
for suite in ("object", "spatial"):
    canvas = Image.new("RGB", (960, 10 * 190), "#f5f6f8")
    draw = ImageDraw.Draw(canvas)
    for i in range(10):
        for j, label in enumerate(("start", "middle", "end")):
            pic = Image.open(root / ".qa" / f"{suite}-{i:02d}-{label}.jpg")
            pic.thumbnail((312, 156))
            canvas.paste(pic, (j * 320, i * 190 + 24))
        draw.text((4, i * 190 + 4), f"{suite}-{i:02d} | start / middle / end", fill="#182330")
    canvas.save(root / ".qa" / f"{suite}-review.jpg")
print(f"Prepared {len(tasks)} tasks; video bytes: {sum((root / t['video']).stat().st_size for t in tasks)}")
