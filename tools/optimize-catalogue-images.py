from __future__ import annotations

import os
from pathlib import Path

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
IMAGE_DIR = ROOT / "assets" / "img" / "catalogue"
MAX_EDGE = 1600


def optimize_image(path: Path) -> tuple[int, int]:
    before = path.stat().st_size
    temp_path = path.with_name(f"{path.stem}.optimizing{path.suffix}")

    with Image.open(path) as source:
        image = ImageOps.exif_transpose(source)
        if max(image.size) > MAX_EDGE:
            image.thumbnail((MAX_EDGE, MAX_EDGE), Image.Resampling.LANCZOS)

        suffix = path.suffix.lower()
        if suffix in {".jpg", ".jpeg"}:
            if image.mode not in {"RGB", "L"}:
                image = image.convert("RGB")
            image.save(
                temp_path,
                "JPEG",
                quality=84,
                optimize=True,
                progressive=True,
            )
        elif suffix == ".webp":
            image.save(
                temp_path,
                "WEBP",
                quality=84,
                method=6,
            )
        else:
            return before, before

    with Image.open(temp_path) as check:
        check.verify()

    optimized_size = temp_path.stat().st_size
    if optimized_size < before:
        os.replace(temp_path, path)
        return before, optimized_size

    temp_path.unlink()
    return before, before


def main() -> None:
    files = sorted(
        path
        for path in IMAGE_DIR.iterdir()
        if path.suffix.lower() in {".jpg", ".jpeg", ".webp"}
    )
    total_before = 0
    total_after = 0
    changed = 0

    for index, path in enumerate(files, start=1):
        before, after = optimize_image(path)
        total_before += before
        total_after += after
        changed += after < before
        if index % 40 == 0:
            print(f"Processed {index}/{len(files)} images...")

    saved = total_before - total_after
    percent = (saved / total_before * 100) if total_before else 0
    print(
        f"Optimized {changed}/{len(files)} images: "
        f"{total_before / 1024 / 1024:.1f} MB -> "
        f"{total_after / 1024 / 1024:.1f} MB "
        f"({percent:.1f}% saved)."
    )


if __name__ == "__main__":
    main()
