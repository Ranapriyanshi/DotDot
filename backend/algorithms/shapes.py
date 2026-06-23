import math
from typing import List, Tuple

Point = Tuple[float, float]  # (lat, lng)


def heart_points(n: int = 48) -> List[Tuple[float, float]]:
    """Parametric heart curve, output normalized to (-1, 1) x (-1, 1)."""
    pts = []
    for i in range(n):
        t = (2 * math.pi * i) / n
        x = 16 * math.sin(t) ** 3
        y = -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
        pts.append((x / 16.0, y / 13.0))
    return pts


def circle_points(n: int = 36) -> List[Tuple[float, float]]:
    return [(math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n)) for i in range(n)]


def infinity_points(n: int = 48) -> List[Tuple[float, float]]:
    """Lemniscate of Bernoulli."""
    pts = []
    for i in range(n):
        t = (2 * math.pi * i) / n
        denom = 1 + math.sin(t) ** 2
        x = math.cos(t) / denom
        y = math.sin(t) * math.cos(t) / denom
        pts.append((x, y))
    return pts


def star_points(n_tips: int = 5) -> List[Tuple[float, float]]:
    pts = []
    for i in range(n_tips * 2):
        angle = math.pi * i / n_tips - math.pi / 2
        r = 1.0 if i % 2 == 0 else 0.4
        pts.append((r * math.cos(angle), r * math.sin(angle)))
    return pts


def triangle_points() -> List[Tuple[float, float]]:
    return [
        (0, -1),
        (math.cos(math.radians(-30)), math.sin(math.radians(-30))),
        (math.cos(math.radians(210)), math.sin(math.radians(210))),
    ]


def square_points() -> List[Tuple[float, float]]:
    s = 1 / math.sqrt(2)
    return [(s, -s), (s, s), (-s, s), (-s, -s)]


_SHAPE_FNS = {
    "heart": heart_points,
    "circle": circle_points,
    "infinity": infinity_points,
    "star": star_points,
    "triangle": triangle_points,
    "square": square_points,
}


def get_shape_waypoints(
    shape: str,
    center_lat: float,
    center_lng: float,
    radius_km: float,
) -> List[Point]:
    """
    Scale normalized shape points to GPS coordinates centred on (center_lat, center_lng).
    radius_km controls the bounding radius of the shape.
    Returns (lat, lng) tuples with the loop closed (first == last).
    """
    if shape not in _SHAPE_FNS:
        raise ValueError(f"Unknown shape: {shape!r}")

    normalized = _SHAPE_FNS[shape]()

    lat_deg_per_km = 1.0 / 111.0
    lng_deg_per_km = 1.0 / (111.0 * math.cos(math.radians(center_lat)))

    waypoints: List[Point] = []
    for x, y in normalized:
        lat = center_lat + y * radius_km * lat_deg_per_km
        lng = center_lng + x * radius_km * lng_deg_per_km
        waypoints.append((lat, lng))

    # Close the loop
    waypoints.append(waypoints[0])
    return waypoints
