import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

// Initialize Supabase Client
const supabase = createClient(supabaseUrl, supabaseKey);

export async function isVideoProcessed(videoId: string): Promise<boolean> {
  if (!supabaseUrl || !supabaseKey) return false;
  
  const { data, error } = await supabase
    .from('processed_videos')
    .select('video_id')
    .eq('video_id', videoId)
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116 means zero rows
    console.error('Supabase Query Error:', error);
  }

  return !!data;
}

export async function markVideoAsProcessed(videoId: string, metadata: any): Promise<void> {
  if (!supabaseUrl || !supabaseKey) return;

  const { error } = await supabase
    .from('processed_videos')
    .insert([{
      video_id: videoId,
      title: metadata.title,
      thumbnail_url: metadata.thumbnailUrl,
      summary: metadata.summary,
      processed_at: new Date().toISOString()
    }]);

  if (error) {
    console.error('Supabase Insert Error:', error);
  }
}

export async function getRecentProcessedVideos(limit = 10) {
  if (!supabaseUrl || !supabaseKey) return [];

  const { data, error } = await supabase
    .from('processed_videos')
    .select('*')
    .order('processed_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Supabase Select Error:', error);
    return [];
  }

  // Map database fields to the UI-compatible structure
  return data.map((item: any) => ({
    title: item.title,
    thumbnailUrl: item.thumbnail_url,
    summary: item.summary,
    processedAt: item.processed_at
  }));
}
