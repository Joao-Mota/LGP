from fastapi import Security, HTTPException, status
from fastapi.security import APIKeyHeader
from db import DB

api_key_header = APIKeyHeader(name="X-API-Key")

def get_user(api_key_header: str = Security(api_key_header)):
    if DB.check_api_key(api_key_header):
        return DB.get_user_from_api_key(api_key_header)
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Missing or invalid API key"
    )