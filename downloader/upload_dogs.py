import sys
sys.stdout.reconfigure(encoding="utf-8")

import csv
import os
from pathlib import Path

import requests

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

API_BASE_URL = os.environ.get(
    "API_BASE_URL", "https://canilo.alessandro-carella-lavoro.workers.dev"
).rstrip("/")

CSV_PATH = Path(r"downloader\ig_downloads\canile_sanitario_di_bari\posts.csv")

# Zero-based data-row indexes to upload (header excluded)
UPLOAD_ROW_INDEXES = [0, 1, 3, 4, 5, 6, 8]

# Structured fields for each row index.
# 'description' and 'arrivalDate' are filled at runtime from the CSV.
DOG_META = {
    0: {  # CICCIO
        "name": "Ciccio",
        "breed": "Volpinetto",
        "ageYears": 12, "ageMonths": 0,
        "sex": "M", "size": "piccolo",
        "isVaccinated": True, "isSterilized": True, "isMicrochipped": True,
        "personalityTags": ["tenerissimo con le persone", "vivi e lascia vivere", "compatibile con simili", "frizzante"],
    },
    1: {  # Amanda
        "name": "Amanda",
        "breed": "Mix maremmana",
        "ageYears": 4, "ageMonths": 0,
        "sex": "F", "size": "grande",
        "isVaccinated": True, "isSterilized": True, "isMicrochipped": True,
        "personalityTags": ["compatibile con simili", "sociale con le persone", "dolce e affettuosa", "discreta"],
    },
    3: {  # Jesus
        "name": "Jesus",
        "breed": "Pastore tedesco",
        "ageYears": 5, "ageMonths": 0,
        "sex": "M", "size": "medio",
        "isVaccinated": True, "isSterilized": True, "isMicrochipped": True,
        "personalityTags": ["compatibile con femmine equilibrate", "tipico carattere da pastore", "attento agli stimoli"],
    },
    4: {  # Sebastian
        "name": "Sebastian",
        "breed": "Sconosciuta",
        "ageYears": 5, "ageMonths": 0,
        "sex": "M", "size": "grande",
        "isVaccinated": False, "isSterilized": False, "isMicrochipped": False,
        "personalityTags": ["carattere equilibrato", "compatibile con simili", "socievole con le persone"],
    },
    5: {  # Sempronio
        "name": "Sempronio",
        "breed": "Simil pastore",
        "ageYears": 9, "ageMonths": 0,
        "sex": "M", "size": "grande",
        "isVaccinated": False, "isSterilized": False, "isMicrochipped": False,
        "personalityTags": ["docile", "amante delle coccole", "va al guinzaglio", "compatibile con cani equilibrati"],
    },
    6: {  # Avena
        "name": "Avena",
        "breed": "Sconosciuta",
        "ageYears": 2, "ageMonths": 6,
        "sex": "F", "size": "medio",
        "isVaccinated": False, "isSterilized": True, "isMicrochipped": False,
        "personalityTags": ["bellissima", "molto competente"],
    },
    8: {  # Curvy
        "name": "Curvy",
        "breed": "Mix corso",
        "ageYears": 1, "ageMonths": 6,
        "sex": "F", "size": "grande",
        "isVaccinated": True, "isSterilized": True, "isMicrochipped": False,
        "personalityTags": ["indole pacifica", "inizialmente timorosa", "compatibile con altri cani", "impara al guinzaglio"],
    },
}


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def upload_image(image_path: Path) -> str:
    ext = image_path.suffix.lower()
    mime = "image/jpeg" if ext in (".jpg", ".jpeg") else "image/png"
    with open(image_path, "rb") as fh:
        resp = requests.post(
            f"{API_BASE_URL}/api/imagesVideo/upload",
            files={"file": (image_path.name, fh, mime)},
            timeout=120,
        )
    resp.raise_for_status()
    return resp.json()["key"]


def create_dog(payload: dict) -> dict:
    resp = requests.post(f"{API_BASE_URL}/api/dogs", json=payload, timeout=30)
    resp.raise_for_status()
    return resp.json()


def get_image_files(folder: str) -> list[Path]:
    return sorted(
        p for p in Path(folder).iterdir()
        if p.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp") and p.is_file()
    )


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    with open(CSV_PATH, newline="", encoding="utf-8-sig") as fh:
        all_rows = list(csv.DictReader(fh))

    selected = [(idx, all_rows[idx]) for idx in UPLOAD_ROW_INDEXES if idx < len(all_rows)]
    print(f"Uploading {len(selected)} dog profiles to {API_BASE_URL}\n")

    for idx, row in selected:
        meta = DOG_META[idx]
        print(f"━━━ Row {idx} | {meta['name']} | {row['id']}")

        # Upload images
        images = get_image_files(row["fileFolderPath"])
        if not images:
            print(f"  [WARN] No images found in {row['fileFolderPath']}")

        media_keys: list[str] = []
        for img in images:
            try:
                key = upload_image(img)
                media_keys.append(key)
                print(f"  Uploaded {img.name} → {key}")
            except Exception as exc:
                print(f"  [WARN] Could not upload {img.name}: {exc}")

        # Create dog profile
        payload = {
            **meta,
            "description": row["description"],
            "arrivalDate": row["date"],
            "mediaKeys": media_keys,
        }

        try:
            created = create_dog(payload)
            print(f"  Created dog id: {created['id']}\n")
        except Exception as exc:
            print(f"  [ERROR] Could not create dog profile: {exc}\n")


if __name__ == "__main__":
    main()
