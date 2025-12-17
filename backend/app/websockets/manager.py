from typing import Dict, List
from fastapi import WebSocket

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, List[WebSocket]] = {}
        self.user_connections: Dict[int, List[WebSocket]] = {}

    async def connect(self, project_id: int, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.setdefault(project_id, []).append(websocket)

    def disconnect(self, project_id: int, websocket: WebSocket):
        self.active_connections[project_id].remove(websocket)

    async def broadcast(self, project_id: int, message: dict):
        for ws in self.active_connections.get(project_id, []):
            await ws.send_json(message)
            
    async def connect_user(self, user_id: int, websocket: WebSocket):
        await websocket.accept()
        self.user_connections.setdefault(user_id, []).append(websocket)

    def disconnect_user(self, user_id: int, websocket: WebSocket):
        self.user_connections.get(user_id, []).remove(websocket)

    async def send_to_user(self, user_id: int, message: dict):
        for ws in self.user_connections.get(user_id, []):
            await ws.send_json(message)
            

