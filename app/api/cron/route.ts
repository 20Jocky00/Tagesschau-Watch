import { NextResponse } from 'next/server';
import { getLatestPlaylistVideos } from '@/lib/youtube';
import { isVideoProcessed, markVideoAsProcessed } from '@/lib/kv';
import { analyzeYouTubeVideo } from '@/lib/gemini';
import { sendVideoSummary } from '@/lib/email';

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  try {
    const videos = await getLatestPlaylistVideos(3);
    const results = [];

    for (const video of videos) {
      const alreadyProcessed = await isVideoProcessed(video.id);
      
      if (alreadyProcessed) {
        results.push({ id: video.id, status: 'skipped' });
        continue;
      }

      console.log(`Processing new video: ${video.id} - ${video.title}`);
      
      // 1. Analyze with Gemini 3.1 Flash-Lite
      const summary = await analyzeYouTubeVideo(video.id, video.title);
      
      // 2. Send via Resend
      await sendVideoSummary(video, summary);
      
      // 3. Mark as processed in KV
      await markVideoAsProcessed(video.id, {
        title: video.title,
        thumbnailUrl: video.thumbnailUrl,
        summary: summary.substring(0, 200) + '...'
      });

      results.push({ id: video.id, status: 'processed' });
    }

    return NextResponse.json({ success: true, results });
  } catch (error: any) {
    console.error('Cron Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
