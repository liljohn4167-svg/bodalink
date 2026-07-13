import 'dotenv/config';
import { initDb, query, closeDb } from './db';
import { hashPassword } from './utils/hash';

async function ensureUser(opts: {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'client' | 'rider' | 'admin';
  avatar?: string;
}) {
  const existing = await query('SELECT id FROM users WHERE email = $1', [opts.email]);
  if (existing.rows.length > 0) return existing.rows[0].id;

  const hash = await hashPassword(opts.password);
  const ins = await query(
    'INSERT INTO users (name, email, phone, password_hash, role, avatar) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id',
    [opts.name, opts.email, opts.phone, hash, opts.role, opts.avatar || null],
  );
  const userId = ins.rows[0].id;
  if (opts.role === 'rider') {
    await query('INSERT INTO riders (user_id) VALUES ($1)', [userId]);
  } else if (opts.role === 'client') {
    await query('INSERT INTO clients (user_id) VALUES ($1)', [userId]);
  }
  await query('INSERT INTO wallets (user_id, balance) VALUES ($1, 0)', [userId]);
  return userId;
}

async function main() {
  await initDb();

  const adminId = await ensureUser({
    name: 'Bodalink Admin',
    email: 'admin@bodalink.com',
    phone: '+254700000000',
    password: 'Bodalink@123',
    role: 'admin',
  });

  const clientId = await ensureUser({
    name: 'Test Client',
    email: 'client@bodalink.com',
    phone: '+254711111111',
    password: 'Client@123',
    role: 'client',
  });

  const riderId = await ensureUser({
    name: 'Test Rider',
    email: 'rider@bodalink.com',
    phone: '+254722222222',
    password: 'Rider@123',
    role: 'rider',
  });

  // Top up client wallet so trips can be completed.
  await query('UPDATE wallets SET balance = 2000 WHERE user_id = $1', [clientId]);

  // Rider profile details.
  await query(
    `UPDATE riders SET vehicle_type='bodaboda', plate='KDA 123B', online=true,
            lat=-1.2860, lng=36.8170, rating=4.8, rating_count=42, verified=true WHERE user_id=$1`,
    [riderId],
  );

  // Sample trip 1: ongoing (for live tracking demo)
  const t1 = await query(
    `INSERT INTO rides (client_id, rider_id, type, pickup_address, pickup_lat, pickup_lng,
       dropoff_address, dropoff_lat, dropoff_lng, status, fare, distance_km, updated_at)
     VALUES ($1,$2,'ride','Kenyatta Avenue, Nairobi',-1.2860,36.8170,'Uhuru Park, Nairobi',-1.2921,36.8219,
       'ongoing', 80, 0.9, now()) RETURNING id`,
    [clientId, riderId],
  );

  // Sample trip 2: pending request (rider incoming requests)
  await query(
    `INSERT INTO rides (client_id, type, pickup_address, pickup_lat, pickup_lng,
       dropoff_address, dropoff_lat, dropoff_lng, status, fare, distance_km, description)
     VALUES ($1,'ride','Moi Avenue, Nairobi',-1.2830,36.8210,'Westlands, Nairobi',-1.2650,36.8030,
       'pending', 220, 3.5, 'Need a quick ride to Westlands')`,
    [clientId],
  );

  // Sample trip 3: completed (orders + earnings)
  const t3 = await query(
    `INSERT INTO rides (client_id, rider_id, type, pickup_address, pickup_lat, pickup_lng,
       dropoff_address, dropoff_lat, dropoff_lng, status, fare, distance_km, updated_at)
     VALUES ($1,$2,'parcel','Nairobi CBD',-1.2840,36.8220,'Imara Daima',-1.3230,36.8760,
       'completed', 320, 6.2, now()) RETURNING id, fare`,
    [clientId, riderId],
  );
  const fare = parseFloat(t3.rows[0].fare);
  const riderWallet = await query('SELECT id FROM wallets WHERE user_id = $1', [riderId]);
  await query('UPDATE wallets SET balance = balance + $1 WHERE user_id = $2', [fare * 0.9, riderId]);
  await query(
    "INSERT INTO transactions (wallet_id, user_id, type, amount, reason) VALUES ($1,$2,'credit',$3,'Trip payout (90%)')",
    [riderWallet.rows[0].id, riderId, Math.round(fare * 0.9 * 100) / 100],
  );
  await query(
    'INSERT INTO ratings (from_user, to_user, ride_id, score, comment) VALUES ($1,$2,$3,5,$4)',
    [clientId, riderId, t3.rows[0].id, 'Fast and friendly delivery!'],
  );

  // A welcome notification for the client.
  await query(
    'INSERT INTO notifications (user_id, title, body) VALUES ($1,$2,$3)',
    [clientId, 'Welcome to Bodalink', 'Your test account is ready. Book a ride or send a parcel.'],
  );

  console.log('Seed complete.');
  console.log('Admin:    admin@bodalink.com / Bodalink@123');
  console.log('Client:   client@bodalink.com / Client@123');
  console.log('Rider:    rider@bodalink.com   / Rider@123');
  await closeDb();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
