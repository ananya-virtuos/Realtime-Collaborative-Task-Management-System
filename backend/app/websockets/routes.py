from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.websockets.manager import ConnectionManager
from app.websockets.auth import websocket_auth

router = APIRouter()
manager = ConnectionManager()

@router.websocket("/ws/projects")
async def projects_ws(websocket: WebSocket):
    await websocket_auth(websocket)

    GLOBAL_PROJECTS_ID = 0
    await manager.connect(GLOBAL_PROJECTS_ID, websocket)

    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(GLOBAL_PROJECTS_ID, websocket)


@router.websocket("/ws/projects/{project_id}")
async def project_ws(websocket: WebSocket, project_id: int):
    await websocket_auth(websocket)
    await manager.connect(project_id, websocket)

    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(project_id, websocket)


@router.websocket("/ws/notifications")
async def notification_ws(websocket: WebSocket):
    user = await websocket_auth(websocket)

    await manager.connect_user(user["id"], websocket)

    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect_user(user["id"], websocket)
