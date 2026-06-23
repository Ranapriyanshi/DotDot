import os
from typing import Optional
import httpx
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import jwt, JWTError

bearer = HTTPBearer()

_jwks: Optional[dict] = None

async def _get_jwks() -> dict:
    global _jwks
    if _jwks is None:
        clerk_domain = os.environ["CLERK_DOMAIN"]
        async with httpx.AsyncClient() as client:
            r = await client.get(f"https://{clerk_domain}/.well-known/jwks.json")
            r.raise_for_status()
            _jwks = r.json()
    return _jwks

async def get_current_user_id(
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
) -> str:
    token = credentials.credentials
    try:
        jwks = await _get_jwks()
        # jose will pick the right key from the JWKS set
        payload = jwt.decode(
            token,
            jwks,
            algorithms=["RS256"],
            options={"verify_aud": False},
        )
        user_id: str = payload.get("sub", "")
        if not user_id:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
        return user_id
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
