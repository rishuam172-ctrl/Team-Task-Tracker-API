import Redis from 'ioredis';
import config from './config.js';

let client;

export async function getRedisClient() {
  if (client) return client;

  const options = {
    host: config.redis.host,
    port: config.redis.port,
    password: config.redis.password || undefined,
    db: config.redis.db,
    lazyConnect: true,
  };

  client = new Redis(options);

  client.on('connect', () => console.log('Redis Connecting...'));
  client.on('ready', () => console.log('Redis Connected'));
  client.on('error', (err) => console.error('Redis Error', err));

  try {
    await client.connect();
  } catch (err) {
    client = null;
    console.error('Redis Connection failed:', err);
    throw err;
  }

  return client;
}
