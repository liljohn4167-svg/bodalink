import { query } from '../db';
import { sendToUser } from '../ws/hub';

// Persist a notification and push it over WebSocket if the user is connected.
export async function notify(userId: string, title: string, body: string, push = true) {
  try {
    const res = await query(
      'INSERT INTO notifications (user_id, title, body) VALUES ($1, $2, $3) RETURNING *',
      [userId, title, body],
    );
    const n = res.rows[0];
    if (push) {
      sendToUser(userId, { type: 'notification', notification: n });
    }
    return n;
  } catch (err) {
    console.error('notify error', err);
    return null;
  }
}
