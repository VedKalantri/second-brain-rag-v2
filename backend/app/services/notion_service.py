from urllib.parse import urlencode
import json
import httpx

from app.core.config import get_settings


BASE = "https://api.notion.com/v1"


def authorization_url(state: str) -> str:
    settings = get_settings()

    params = {
        "owner": "user",
        "client_id": settings.notion_client_id or "",
        "redirect_uri": settings.notion_redirect_uri,
        "response_type": "code",
        "state": state,
    }

    return (
        "https://api.notion.com/v1/oauth/authorize?"
        + urlencode(params)
    )


async def exchange_code(code: str) -> dict:
    settings = get_settings()

    if (
        not settings.notion_client_id
        or not settings.notion_client_secret
    ):
        raise RuntimeError(
            "Notion OAuth credentials are not configured"
        )

    async with httpx.AsyncClient(timeout=20) as client:
        response = await client.post(
            f"{BASE}/oauth/token",
            auth=(
                settings.notion_client_id,
                settings.notion_client_secret,
            ),
            headers={
                "Notion-Version": settings.notion_version,
                "Content-Type": "application/json",
            },
            json={
                "grant_type": "authorization_code",
                "code": code,
                "redirect_uri": settings.notion_redirect_uri,
            },
        )

        response.raise_for_status()

        return response.json()


async def api_get(
    access_token: str,
    path: str,
    params: dict | None = None,
) -> dict:
    """
    Generic authenticated GET request to Notion.
    Used for endpoints such as:
    - /pages/{page_id}
    - /blocks/{block_id}/children
    """

    settings = get_settings()

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.get(
            f"{BASE}{path}",
            params=params,
            headers={
                "Authorization": f"Bearer {access_token}",
                "Notion-Version": settings.notion_version,
            },
        )

        response.raise_for_status()

        return response.json()


async def api_post(
    access_token: str,
    path: str,
    payload: dict,
) -> dict:
    """
    Generic authenticated POST request to Notion.
    """

    settings = get_settings()

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(
            f"{BASE}{path}",
            headers={
                "Authorization": f"Bearer {access_token}",
                "Notion-Version": settings.notion_version,
                "Content-Type": "application/json",
            },
            json=payload,
        )

        response.raise_for_status()

        return response.json()


async def search_pages(access_token: str) -> list[dict]:
    """
    Search all pages shared with this Notion integration.

    IMPORTANT:
    Notion's /v1/search endpoint is POST, not GET.
    """

    pages = []
    cursor = None

    while True:
        payload = {
            "page_size": 100,
            "filter": {
                "property": "object",
                "value": "page",
            },
        }

        if cursor:
            payload["start_cursor"] = cursor

        data = await api_post(
            access_token,
            "/search",
            payload,
        )

        for item in data.get("results", []):
            title = extract_page_title(item) or "Untitled"

            pages.append(
                {
                    "id": item["id"],
                    "title": title,
                    "url": item.get("url"),
                    "object": item.get("object", "page"),
                }
            )

        if not data.get("has_more"):
            break

        cursor = data.get("next_cursor")

        if not cursor:
            break

    return pages


def extract_page_title(page: dict) -> str:
    """
    Extract the title from a Notion page's title property.
    """

    properties = page.get("properties", {})

    for prop in properties.values():
        if prop.get("type") == "title":
            return "".join(
                item.get("plain_text", "")
                for item in prop.get("title", [])
            )

    return ""


def block_text(block: dict) -> str:
    """
    Convert supported Notion block types into plain text.
    """

    block_type = block.get("type")

    data = block.get(block_type, {})

    rich_text = data.get("rich_text", [])

    text = "".join(
        item.get("plain_text", "")
        for item in rich_text
    )

    if block_type in {
        "heading_1",
        "heading_2",
        "heading_3",
    }:
        level = int(block_type[-1])

        return (
            f"{'#' * level} {text}"
            if text
            else ""
        )

    if block_type == "bulleted_list_item" and text:
        return f"- {text}"

    if block_type == "numbered_list_item" and text:
        return f"1. {text}"

    if block_type == "to_do" and text:
        checked = data.get("checked", False)

        return (
            f"- [{'x' if checked else ' '}] {text}"
        )

    if block_type == "code" and text:
        return f"`{text}`"

    if block_type == "quote" and text:
        return f"> {text}"

    return text


async def fetch_page_content(
    access_token: str,
    page_id: str,
) -> tuple[str, str]:
    """
    Fetch a Notion page and recursively fetch its child blocks.
    """

    page = await api_get(
        access_token,
        f"/pages/{page_id}",
    )

    title = (
        extract_page_title(page)
        or "Untitled"
    )

    lines: list[str] = []

    async def walk(block_id: str):
        cursor = None

        while True:
            params = {
                "page_size": 100,
            }

            if cursor:
                params["start_cursor"] = cursor

            data = await api_get(
                access_token,
                f"/blocks/{block_id}/children",
                params,
            )

            for block in data.get("results", []):
                text = block_text(block)

                if text:
                    lines.append(text)

                if block.get("has_children"):
                    await walk(block["id"])

            if not data.get("has_more"):
                break

            cursor = data.get("next_cursor")

            if not cursor:
                break

    await walk(page_id)

    return title, "\n".join(lines).strip()