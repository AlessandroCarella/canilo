import sys
sys.stdout.reconfigure(encoding="utf-8")

import os

import requests

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

API_BASE_URL = os.environ.get(
    "API_BASE_URL", "https://canilo.alessandro-carella-lavoro.workers.dev"
).rstrip("/")

USERNAME = os.environ.get("CANILO_USERNAME", "admin")
PASSWORD = os.environ.get("CANILO_PASSWORD", "admin")


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def login() -> str:
    resp = requests.post(
        f"{API_BASE_URL}/api/auth/login",
        json={"username": USERNAME, "password": PASSWORD},
        timeout=30,
    )
    resp.raise_for_status()
    return resp.json()["token"]


def get_all_dogs(token: str) -> list[dict]:
    resp = requests.get(
        f"{API_BASE_URL}/api/admin/dogs",
        headers={"Authorization": f"Bearer {token}"},
        timeout=30,
    )
    resp.raise_for_status()
    return resp.json()


def delete_dog(token: str, dog_id: str) -> None:
    resp = requests.delete(
        f"{API_BASE_URL}/api/admin/dogs/{dog_id}",
        headers={"Authorization": f"Bearer {token}"},
        timeout=30,
    )
    resp.raise_for_status()


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    print(f"Connecting to {API_BASE_URL}")

    token = login()
    print(f"Logged in as '{USERNAME}'\n")

    dogs = get_all_dogs(token)
    if not dogs:
        print("No dogs found in the database.")
        return

    print(f"Found {len(dogs)} dog(s). Deleting...\n")

    for dog in dogs:
        dog_id = dog["id"]
        name = dog.get("name", "?")
        try:
            delete_dog(token, dog_id)
            print(f"  Deleted {name} (id: {dog_id})")
        except Exception as exc:
            print(f"  [ERROR] Could not delete {name} (id: {dog_id}): {exc}")

    print(f"\nDone. {len(dogs)} dog(s) removed.")


if __name__ == "__main__":
    main()
