import { useEffect } from "react";

export default function useProjectSocket(onMessage) {
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const ws = new WebSocket(
      `ws://localhost:8000/ws/projects/0?token=${token}`
    );

    ws.onmessage = (event) => {
      onMessage(JSON.parse(event.data));
    };

    return () => ws.close();
  }, []);
}
