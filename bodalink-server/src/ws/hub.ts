import type { WebSocket } from 'ws';

// Registry of connected users -> their sockets
const userSockets = new Map<string, Set<WebSocket>>();
// Ride subscriptions -> set of userIds listening for live updates
const rideSubs = new Map<string, Set<string>>();

export function addConnection(userId: string, ws: WebSocket) {
  if (!userSockets.has(userId)) userSockets.set(userId, new Set());
  userSockets.get(userId)!.add(ws);
}

export function removeConnection(userId: string, ws: WebSocket) {
  const set = userSockets.get(userId);
  if (set) {
    set.delete(ws);
    if (set.size === 0) userSockets.delete(userId);
  }
}

export function subscribe(userId: string, rideId: string) {
  if (!rideSubs.has(rideId)) rideSubs.set(rideId, new Set());
  rideSubs.get(rideId)!.add(userId);
}

export function unsubscribe(userId: string, rideId: string) {
  rideSubs.get(rideId)?.delete(userId);
}

export function sendToUser(userId: string, msg: any) {
  const set = userSockets.get(userId);
  if (!set || set.size === 0) return false;
  const data = JSON.stringify(msg);
  let delivered = false;
  set.forEach((ws) => {
    if (ws.readyState === 1) {
      ws.send(data);
      delivered = true;
    }
  });
  return delivered;
}

// Broadcast a message to everyone subscribed to a ride.
export function broadcastRide(rideId: string, msg: any) {
  const subs = rideSubs.get(rideId);
  if (!subs) return;
  subs.forEach((userId) => sendToUser(userId, msg));
}
