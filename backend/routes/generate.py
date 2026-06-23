from fastapi import APIRouter, Depends, HTTPException, status

from ..auth import get_current_user_id
from ..models import GenerateRouteRequest, GenerateRouteResponse
from ..algorithms.shapes import get_shape_waypoints
from ..algorithms.snap import snap_to_roads, total_distance_km

router = APIRouter(prefix="/generate", tags=["generate"])


@router.post("", response_model=GenerateRouteResponse)
async def generate_route(
    body: GenerateRouteRequest,
    user_id: str = Depends(get_current_user_id),
):
    # Radius is roughly half the desired distance (perimeter ≈ 2π * r for a circle)
    radius_km = body.distance_km / (2 * 3.14159)

    try:
        waypoints = get_shape_waypoints(
            shape=body.shape,
            center_lat=body.lat,
            center_lng=body.lng,
            radius_km=radius_km,
        )
        snapped = await snap_to_roads(waypoints)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Route generation failed: {e}",
        )

    # Return as [[lng, lat]] for Mapbox
    coordinates = [[lng, lat] for lat, lng in snapped]
    actual_km = total_distance_km(snapped)

    return GenerateRouteResponse(
        coordinates=coordinates,
        distance_km=round(actual_km, 2),
        shape=body.shape,
    )
