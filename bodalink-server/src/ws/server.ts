import { WebSocketServer, WebSocket } from 'ws';
import { verifyToken } from '../utils/jwt';
import { query } from '../db';
import { addConnection, removeConnection, subscribe, unsubscribe, sendToUser, broadcastRide } from './hub';

export function initWs(server: any) {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    let userId: string | null = null;

    ws.on('message', async (data: Buffer) => {
      let msg: any;
      try {
        msg = JSON.parse(data.toString());
      } catch {
        return;
      }

      if (msg.type === 'auth') {
        const payload = verifyToken(msg.token || '');
        if (!payload) {
          ws.send(JSON.stringify({ type: 'error', error: 'unauthorized' }));
          return;
        }
        userId = payload.id;
        addConnection(userId, ws);
        ws.send(JSON.stringify({ type: 'ready', userId }));
        return;
      }

      if (!userId) return;

      if (msg.type === 'subscribe' && msg.rideId) {
        subscribe(userId, msg.rideId);
      } else if (msg.type === 'unsubscribe' && msg.rideId) {
        unsubscribe(userId, msg.rideId);
      } else if (msg.type === 'location') {
        const { lat, lng, rideId } = msg;
        if (lat == null || lng == null) return;
        await query('UPDATE riders SET lat = $1, lng = $2 WHERE user_id = $3', [lat, lng, userId]);
        const payload = { type: 'location', userId, lat, lng, rideId: rideId || null, ts: Date.now() };
        if (rideId) {
          broadcastRide(rideId, payload);
          const owner = await query('SELECT client_id FROM rides WHERE id = $1', [rideId]);
          if (owner.rows[0]) sendToUser(owner.rows[0].client_id, payload);
        }
      } else if (msg.type === 'message') {
        const { receiverId, body, rideId } = msg;
        if (!receiverId || !body) return;
        const ins = await query(
          'INSERT INTO messages (sender_id, receiver_id, ride_id, body) VALUES ($1,$2,$3,$4) RETURNING *',
          [userId, receiverId, rideId || null, body],
        );
        sendToUser(receiverId, { type: 'message', message: ins.rows[0] });
      }
    });

    ws.on('close', () => {
      if (userId) removeConnection(userId, ws);
    });
  });

  console.log('[ws] WebSocket server ready on /ws');
  return wss;
}
