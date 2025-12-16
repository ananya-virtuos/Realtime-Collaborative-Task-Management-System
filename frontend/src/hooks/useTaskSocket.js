import { useEffect, useRef } from "react";

export default function useTaskSocket(projectId, onMessage) {
  const socketRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    socketRef.current = new WebSocket(
      `ws://localhost:8000/ws/projects/${projectId}?token=${token}`
    );

    socketRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      onMessage(data);
    };

    return () => socketRef.current.close();
  }, [projectId]);

  return socketRef;
}
