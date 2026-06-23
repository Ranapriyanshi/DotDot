from fastapi import APIRouter, Depends

from ..auth import get_current_user_id
from ..database import get_pool

router = APIRouter(prefix="/walks", tags=["walks"])


@router.get("")
async def list_walks(user_id: str = Depends(get_current_user_id)):
    pool = get_pool()
    rows = await pool.fetch(
        """
        SELECT id, shape, distance_km, duration_seconds, completed, created_at
        FROM walks
        WHERE clerk_user_id = $1 AND completed = true
        ORDER BY created_at DESC
        LIMIT 50
        """,
        user_id,
    )
    return [dict(r) for r in rows]
