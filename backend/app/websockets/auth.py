from jose import jwt, JWTError
from fastapi import WebSocket, WebSocketException, status
from app.core.security import SECRET_KEY, ALGORITHM

async def websocket_auth(websocket: WebSocket):
    token = websocket.query_params.get("token")

    if not token:
        raise WebSocketException(code=status.WS_1008_POLICY_VIOLATION)
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        #return payload
    except JWTError:
        raise WebSocketException(code=status.WS_1008_POLICY_VIOLATION)
    
    return {
        "id": int(payload["sub"]),
        "role": payload.get("role"),
    }
