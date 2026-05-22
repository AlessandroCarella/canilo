import sys
sys.stdout.reconfigure(encoding="utf-8")

import subprocess
import json
import tempfile
import os
import csv
import shutil
from datetime import datetime, timedelta
from pathlib import Path

TARGET_PROFILE = "canile_sanitario_di_bari"
DAYS_BACK      = 30
DOWNLOAD_DIR   = Path("ig_downloads") / TARGET_PROFILE
CSV_PATH       = DOWNLOAD_DIR / "posts.csv"

def build_config() -> dict:
    cutoff = datetime.now() - timedelta(days=DAYS_BACK)
    cutoff_str = cutoff.strftime("%Y-%m-%d")
    # image-filter is a Python expression evaluated per image with metadata in scope;
    # 'date' is a datetime object so strftime comparison is safe.
    date_filter = f"date and date.strftime('%Y-%m-%d') >= '{cutoff_str}'"
    return {
        "extractor": {
            "instagram": {
                "videos": False,
                "pinned": False,
                "max-posts": 50,
                "image-filter": date_filter,
                "filename": "{num:>02}.{extension}",
                "directory": ["{post_shortcode}"],
            }
        },
        "downloader": {
            "part": False
        }
    }

def run_gallery_dl(download_dir: Path, config_path: str) -> None:
    url = f"https://www.instagram.com/{TARGET_PROFILE}/"
    cmd = [
        sys.executable, "-m", "gallery_dl",
        "--config",               config_path,
        "--cookies-from-browser", "firefox",
        "--destination",          str(download_dir),
        "--write-metadata",
        "--verbose",
        url,
    ]
    print(f"Downloading posts from @{TARGET_PROFILE} (last {DAYS_BACK} days)...")
    print(f"Saving to: {download_dir.resolve()}\n")
    subprocess.run(cmd, check=True)

def parse_date(raw_date) -> str:
    if isinstance(raw_date, (int, float)):
        return datetime.utcfromtimestamp(raw_date).strftime("%Y-%m-%d")
    if isinstance(raw_date, str) and raw_date:
        return raw_date[:10]
    return ""

def build_csv(download_dir: Path) -> None:
    rows = []
    seen = set()
    cutoff = (datetime.now() - timedelta(days=DAYS_BACK)).date()

    # rglob finds sidecars in per-post subdirectories
    for json_file in sorted(download_dir.rglob("*.json")):
        try:
            meta = json.loads(json_file.read_text(encoding="utf-8"))
        except Exception as e:
            print(f"  Could not read {json_file.name}: {e}")
            continue

        shortcode = meta.get("post_shortcode") or meta.get("shortcode") or ""
        if not shortcode or shortcode in seen:
            continue
        seen.add(shortcode)

        date_str    = parse_date(meta.get("date") or meta.get("post_date"))
        if date_str:
            try:
                if datetime.strptime(date_str, "%Y-%m-%d").date() < cutoff:
                    continue
            except ValueError:
                pass

        description = (meta.get("description") or "").replace("\n", " ").strip()
        post_url    = meta.get("post_url") or f"https://www.instagram.com/p/{shortcode}/"
        folder_path = str(json_file.parent.resolve())

        rows.append({
            "id":             post_url,
            "date":           date_str,
            "description":    description,
            "fileFolderPath": folder_path,
        })

    if not rows:
        print("No metadata files found — CSV not written.")
        return

    with CSV_PATH.open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=["id", "date", "description", "fileFolderPath"])
        writer.writeheader()
        writer.writerows(rows)

    print(f"\nCSV written: {CSV_PATH.resolve()}  ({len(rows)} rows)")

def run(download_dir: Path) -> None:
    if download_dir.exists():
        shutil.rmtree(download_dir)
    download_dir.mkdir(parents=True, exist_ok=True)

    config = build_config()
    with tempfile.NamedTemporaryFile(
        mode="w", suffix=".json", delete=False, encoding="utf-8"
    ) as f:
        json.dump(config, f, indent=2)
        config_path = f.name

    try:
        run_gallery_dl(download_dir, config_path)
    except subprocess.CalledProcessError as e:
        print(f"\ngallery-dl failed with exit code {e.returncode}")
    finally:
        os.unlink(config_path)

    # gallery-dl places items whose post_shortcode is None into a literal "None" folder;
    # these are edge-case carousel items that bypass the date filter. Remove them.
    none_dir = download_dir / "None"
    if none_dir.exists():
        shutil.rmtree(none_dir)

    build_csv(download_dir)

if __name__ == "__main__":
    run(DOWNLOAD_DIR)
