import { NextResponse } from 'next/server';
import { getLatestPlaylistVideos } from '@/lib/youtube';
import { analyzeYouTubeVideo } from '@/lib/gemini';
import { sendVideoSummary } from '@/lib/email';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const step = searchParams.get('step');
  const videoId = searchParams.get('videoId');

  try {
    if (step === 'youtube') {
      const videos = await getLatestPlaylistVideos(5);
      return NextResponse.json(videos);
    }

    if (videoId) {
      const summary = await analyzeYouTubeVideo(videoId, 'Manuelle Test-Analyse');
      await sendVideoSummary({ id: videoId, title: 'Test Video', thumbnailUrl: '' }, summary);
      return NextResponse.json({ success: true, summary });
    }

    return NextResponse.json({ message: 'Use ?step=youtube or ?videoId=<ID>' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
