import { kv } from '@vercel/kv';

const KV_PREFIX = 'ts_monitor:';

export async function isVideoProcessed(videoId: string): Promise<boolean> {
  try {
    const exists = await kv.get(`${KV_PREFIX}${videoId}`);
    return !!exists;
  } catch (e) {
    console.warn('KV skip (probably local dev without KV configured):', e);
    return false;
  }
}

export async function markVideoAsProcessed(videoId: string, metadata: any): Promise<void> {
  try {
    // Store metadata and mark as processed with 30 days retention
    await kv.set(`${KV_PREFIX}${videoId}`, JSON.stringify({
      ...metadata,
      processedAt: new Date().toISOString()
    }), { ex: 60 * 60 * 24 * 30 });
  } catch (e) {
    console.error('KV Storage Error:', e);
  }
}

export async function getRecentProcessedVideos(limit = 10) {
  try {
    const keys = await kv.keys(`${KV_PREFIX}*`);
    const results = [];
    
    // Sort keys and take newest
    const sortedKeys = keys.slice(-limit);
    
    for (const key of sortedKeys) {
      const val = await kv.get(key);
      if (val) results.push(val);
    }
    
    return results;
  } catch (e) {
    return [];
  }
}
