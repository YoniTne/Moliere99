let ws: WebSocket | null = null;


export function getWebSocket() {
  if (!ws) {
    //const wsHost = window.location.hostname === "localhost" ? "localhost" : "backend";
    ws = new WebSocket(`ws://localhost:6544`);
  }
  return ws;
}

