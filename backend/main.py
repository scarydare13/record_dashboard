from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import json
from typing import Optional
from pathlib import Path

# Resolve paths relative to this file
BASE_DIR = Path(__file__).parent.parent          # .../Report/
FRONTEND_DIR = BASE_DIR / "frontend"

app = FastAPI(title="Address Book API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Data file path
DATA_FILE = BASE_DIR / "data" / "contacts.json"


def load_contacts():
    """Load contacts from local JSON file."""
    if not DATA_FILE.exists():
        raise HTTPException(status_code=404, detail="Contacts data file not found")
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        return json.load(f)





@app.get("/api/categories")
async def get_categories():
    """Get all top-level categories (without contacts)."""
    data = load_contacts()
    categories = []
    for cat in data["categories"]:
        categories.append({
            "id": cat["id"],
            "name": cat["name"],
            "icon": cat.get("icon", "📋"),
            "subcategory_count": len(cat.get("subcategories", [])),
            "total_contacts": sum(
                len(sub.get("contacts", []))
                for sub in cat.get("subcategories", [])
            )
        })
    return {"categories": categories}


@app.get("/api/categories/{category_id}")
async def get_category(category_id: str):
    """Get a specific category with its subcategories."""
    data = load_contacts()
    for cat in data["categories"]:
        if cat["id"] == category_id:
            result = {
                "id": cat["id"],
                "name": cat["name"],
                "icon": cat.get("icon", "📋"),
                "subcategories": []
            }
            for sub in cat.get("subcategories", []):
                result["subcategories"].append({
                    "id": sub["id"],
                    "name": sub["name"],
                    "contact_count": len(sub.get("contacts", []))
                })
            return result
    raise HTTPException(status_code=404, detail=f"Category '{category_id}' not found")


@app.get("/api/categories/{category_id}/subcategories/{subcategory_id}/contacts")
async def get_subcategory_contacts(
    category_id: str,
    subcategory_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    contact_type: Optional[str] = None,
):
    """Get contacts for a specific subcategory with pagination and search."""
    data = load_contacts()
    for cat in data["categories"]:
        if cat["id"] == category_id:
            for sub in cat.get("subcategories", []):
                if sub["id"] == subcategory_id:
                    contacts = sub.get("contacts", [])

                    # Filter by search
                    if search:
                        search_lower = search.lower()
                        contacts = [
                            c for c in contacts
                            if search_lower in c["name"].lower()
                            or search_lower in c["office_name"].lower()
                            or search_lower in c["number"].lower()
                        ]

                    # Filter by type
                    if contact_type:
                        contacts = [c for c in contacts if c["type"].lower() == contact_type.lower()]

                    total = len(contacts)
                    start = (page - 1) * page_size
                    end = start + page_size
                    paginated = contacts[start:end]

                    return {
                        "subcategory": sub["name"],
                        "category": cat["name"],
                        "contacts": paginated,
                        "total": total,
                        "page": page,
                        "page_size": page_size,
                        "total_pages": max(1, (total + page_size - 1) // page_size)
                    }
            raise HTTPException(status_code=404, detail=f"Subcategory '{subcategory_id}' not found")
    raise HTTPException(status_code=404, detail=f"Category '{category_id}' not found")


@app.get("/api/contacts/all")
async def get_all_contacts(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    category_id: Optional[str] = None,
    contact_type: Optional[str] = None,
):
    """Get all contacts across all categories with optional filtering."""
    data = load_contacts()
    all_contacts = []

    for cat in data["categories"]:
        if category_id and cat["id"] != category_id:
            continue
        for sub in cat.get("subcategories", []):
            for contact in sub.get("contacts", []):
                all_contacts.append({
                    **contact,
                    "category_id": cat["id"],
                    "category_name": cat["name"],
                    "subcategory_id": sub["id"],
                    "subcategory_name": sub["name"],
                })

    # Filter by search
    if search:
        search_lower = search.lower()
        all_contacts = [
            c for c in all_contacts
            if search_lower in c["name"].lower()
            or search_lower in c["office_name"].lower()
            or search_lower in c["number"].lower()
            or search_lower in c["category_name"].lower()
        ]

    # Filter by type
    if contact_type:
        all_contacts = [c for c in all_contacts if c["type"].lower() == contact_type.lower()]

    total = len(all_contacts)
    start = (page - 1) * page_size
    end = start + page_size
    paginated = all_contacts[start:end]

    return {
        "contacts": paginated,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": max(1, (total + page_size - 1) // page_size)
    }


@app.get("/api/contacts/stats")
async def get_stats():
    """Get overall statistics."""
    data = load_contacts()
    stats = {
        "total_categories": len(data["categories"]),
        "total_contacts": 0,
        "by_category": []
    }
    for cat in data["categories"]:
        count = sum(len(sub.get("contacts", [])) for sub in cat.get("subcategories", []))
        stats["total_contacts"] += count
        stats["by_category"].append({
            "id": cat["id"],
            "name": cat["name"],
            "icon": cat.get("icon", "📋"),
            "count": count
        })
    return stats
