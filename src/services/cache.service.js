import { getRedisClient } from '../config/redis.js';
import config from '../config/config.js';



const PREFIX = {
  TASK_LIST: (orgId, assigneeId = 'all') => `task-list:${orgId}:${assigneeId}`,
  TASK_LIST_PATTERN: (orgId) => `task-list:${orgId}:*`,
};

async function get(key) {
  try {
    const redis = await getRedisClient();
    const value = await redis.get(key);
    return value ? JSON.parse(value) : null;
  } catch (err) {
    console.error('[Cache] GET error:', err);
    return null;
  }
}

async function set(key, value, ttl = config.cache.ttl) {
  try {
    const redis = await getRedisClient();

    await redis.setex(key, ttl, JSON.stringify(value));
  } catch (err) {
    console.error('[Cache] SET error:', err);
  }
}

async function del(key) {
  try {
    const redis = await getRedisClient();
    await redis.del(key);
  } catch (err) {
    console.error('[Cache] DEL error:', err);
  }
}

async function invalidateTaskListsForOrg(orgId) {
  try {
    const redis = await getRedisClient();
    const pattern = PREFIX.TASK_LIST_PATTERN(orgId);
    let cursor = '0';
    do {
      const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
      cursor = nextCursor;
      if (keys && keys.length > 0) {
        await redis.del(...keys);
      }
    } while (cursor !== '0');
  } catch (err) {
    console.error('[Cache] SCAN invalidation error:', err);
  }
}

async function invalidateAssigneeTaskList(orgId, assigneeId) {
  try {
    const keys = [
      PREFIX.TASK_LIST(orgId, assigneeId),
      PREFIX.TASK_LIST(orgId, 'all'),
    ];
    await Promise.all(keys.map((k) => del(k)));
  } catch (err) {
    console.error('[Cache] invalidateAssigneeTaskList error:', err);
  }
}

export { get, set, del, invalidateTaskListsForOrg, invalidateAssigneeTaskList, PREFIX };
