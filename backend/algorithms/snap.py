import os
from typing import List, Tuple

import httpx

MAPBOX_TOKEN = os.environ.get("MAPBOX_TOKEN", "")
MAX_WAYPOINTS = 24  # Mapbox Directions limit per request


async def snap_to_roads(
    waypoints: List[Tuple[float, float]],  # (lat, lng)
    profile: str = "walking",
) -> List[Tuple[float, float]]:
    """
    Snap a list of (lat, lng) waypoints to walkable roads using Mapbox Directions API.
    Returns the full route as (lat, lng) pairs.
    """
    # Downsample if needed, keeping first and last identical to close the loop
    if len(waypoints) > MAX_WAYPOINTS:
        step = len(waypoints) // (MAX_WAYPOINTS - 1)
        sampled = waypoints[::step]
        # Ensure loop closes
        sampled[-1] = waypoints[-1]
        waypoints = sampled

    coords_str = ";".join(f"{lng},{lat}" for lat, lng in waypoints)
    url = f"https://api.mapbox.com/directions/v5/mapbox/{profile}/{coords_str}"

    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.get(
            url,
            params={
                "access_token": MAPBOX_TOKEN,
                "geometries": "geojson",
                "overview": "full",
                "steps": "false",
            },
        )
        resp.raise_for_status()
        data = resp.json()

    if not data.get("routes"):
        raise ValueError("Mapbox returned no routes for these waypoints")

    route_coords = data["routes"][0]["geometry"]["coordinates"]
    # Mapbox returns [lng, lat]; convert to (lat, lng)
    return [(lat, lng) for lng, lat in route_coords]


def total_distance_km(points: List[Tuple[float, float]]) -> float:
    """Haversine distance of a polyline in km."""
    import math

    total = 0.0
    for i in range(len(points) - 1):
        lat1, lng1 = points[i]
        lat2, lng2 = points[i + 1]
        dlat = math.radians(lat2 - lat1)
        dlng = math.radians(lng2 - lng1)
        a = (
            math.sin(dlat / 2) ** 2
            + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng / 2) ** 2
        )
        total += 6371 * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return total
