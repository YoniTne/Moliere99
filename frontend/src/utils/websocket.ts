let ws: WebSocket | null = null;

export function getWebSocket() {
  if (!ws) {
    //const wsHost = window.location.hostname === "localhost" ? "localhost" : "backend";
    const wsUrl = import.meta.env.PUBLIC_WS_URL || "ws://localhost:6544";
    ws = new WebSocket(wsUrl);
  }
  return ws;
}
