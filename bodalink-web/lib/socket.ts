import { WS_URL } from './api';

let ws: WebSocket | null = null;
let listeners: ((msg: any) => void)[] = [];

export function connectSocket(token: string) {
  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;
  if (typeof window === 'undefined') return;
  ws = new WebSocket(WS_URL);
  ws.onopen = () => {
    ws!.send(JSON.stringify({ type: 'auth', token }));
  };
  ws.onmessage = (e) => {
    try {
      const msg = JSON.parse(e.data);
      listeners.forEach((l) => l(msg));
    } catch {
      /* ignore */
    }
  };
  ws.onclose = () => {
    ws = null;
  };
}

export function onSocket(cb: (msg: any) => void) {
  listeners.push(cb);
  return () => {
    listeners = listeners.filter((l) => l !== cb);
  };
}

export function sendSocket(msg: any) {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
}

export function subscribeRide(rideId: string) {
  sendSocket({ type: 'subscribe', rideId });
}
export function unsubscribeRide(rideId: string) {
  sendSocket({ type: 'unsubscribe', rideId });
}
export function sendLocation(lat: number, lng: number, rideId?: string) {
  sendSocket({ type: 'location', lat, lng, rideId });
}
export function sendChat(receiverId: string, bodyx: string, rideId?: string) {
  sendSocket({ type: 'message', receiverId, body: bodyx, rideId });
}
