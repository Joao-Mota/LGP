from fastapi import APIRouter, HTTPException, Depends, status
from auth import get_user
from db import DB

from typing import Union
import random
import datetime

router = APIRouter()

@router.get("/")
async def get_testroute(user: dict = Depends(get_user)):
    return user

@router.get("/items/")
def read_item(user: dict = Depends(get_user), uid: Union[str, None] = None):
    if uid is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User id required."
        )
    try:
        uid = int(uid)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User id needs to be a valid number."
        )
    item_list = DB.get_client_list(uid)
    if item_list is None:
        # invalid uid => return random indices for the prototypes
        # to be removed later
        item_count = user['items']
        return {
            "uid": None,
            "items": random.sample(range(0, item_count), item_count // 2),
        }
    else:
        return { 
            "uid": uid,
            "items": item_list
        }

@router.get("/date/")
def read_date(user: dict = Depends(get_user), uid: Union[str, None] = None):
    if uid is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User id required."
        )
    try:
        uid = int(uid)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User id needs to be a valid number."
        )

    days = DB.get_days_until_next_order(uid)
    if days is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found or no prediction available."
        )

    predicted_date = (datetime.datetime.now() + datetime.timedelta(days=days)).strftime('%Y-%m-%d')
    return { "date": predicted_date }

@router.get("/buyers/")
def get_buyers_in_days(user: dict = Depends(get_user), days: Union[int, None] = None):
    if days is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Days parameter is required."
        )
    try:
        days = int(days)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Days must be a valid number."
        )

    users = DB.get_users_buying_in_days(days)
    return { "days": days, "users": users }

# THIS PATH DOESN'T NEED TO EXIST IN A PRODUCTION ENVIRONMENT
# It replaces the database connection for the prototypes
from pydantic import BaseModel
class ItemIDs(BaseModel):
    items: list

@router.post("/prototype/db/")
def item_ids_to_items(user: dict = Depends(get_user), itemIds: Union[ItemIDs, None] = None):
    if itemIds is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Item ids required."
        )
    return {
        'items': list(map(lambda itemId: {
            'product_id': itemId,
            'product_name': DB.products[itemId]['product_name'],
            'product_price': DB.products[itemId]['product_price'],
            'product_brand': DB.products[itemId]['product_brand'],
            'product_image': DB.products[itemId]['imagem_url'],
            'product_quantity': DB.products[itemId]['product_quantity'],
            'discount': DB.products[itemId]['discount'],
        }, itemIds.items))
    }
