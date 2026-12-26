"""Prepare square vocabulary WebPs without cropping any source pixels."""
import hashlib
import json
from pathlib import Path
from statistics import median

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
WORK = ROOT / "artifacts/grade8-pencil"
SIZE = 768
MARGIN = 56


def prepare(source, target):
    with Image.open(source) as original:
        art = ImageOps.exif_transpose(original).convert("RGB")
        corners = [art.getpixel((x, y)) for x, y in (
            (0, 0), (art.width - 1, 0), (0, art.height - 1),
            (art.width - 1, art.height - 1),
        )]
        paper = tuple(round(median(rgb)) for rgb in zip(*corners))
        if min(paper) < 225:
            paper = (255, 253, 248)
        art = ImageOps.contain(art, (SIZE - 2 * MARGIN,) * 2, Image.Resampling.LANCZOS)
        canvas = Image.new("RGB", (SIZE, SIZE), paper)
        canvas.paste(art, ((SIZE - art.width) // 2, (SIZE - art.height) // 2))
        target.parent.mkdir(parents=True, exist_ok=True)
        canvas.save(target, quality=89, method=6)


def main():
    plan = json.loads((WORK / "plan.json").read_text(encoding="utf-8"))
    sources_file = WORK / "sources.json"
    sources = json.loads(sources_file.read_text(encoding="utf-8")) if sources_file.exists() else {}
    records = []
    for item in plan:
        generated = sources.get(item["slug"], {})
        source = generated.get("path") or item["reuse"]
        if not source:
            continue
        source = ROOT / source
        relative = Path("assets/images/pencil") / item["unit"] / (item["slug"] + "-v1.webp")
        file = ROOT / "grade/lop8" / relative
        prepare(source, file)
        records.append({
            "unit": item["unit"],
            "id": item["id"],
            "term": item["term"],
            "image": "./" + relative.as_posix(),
            "source": item["reuse"] if not generated else source.name,
            "prompt": generated.get("prompt"),
            "sha256": hashlib.sha256(file.read_bytes()).hexdigest(),
        })
    (WORK / "prepared.json").write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Prepared {len(records)}/{len(plan)} WebPs")


if __name__ == "__main__":
    main()
