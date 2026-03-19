export interface YouTubeVideo {
  id: string;
  title: string;
  publishedAt: string;
  thumbnailUrl: string;
}

export async function getLatestPlaylistVideos(maxResults = 5): Promise<YouTubeVideo[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  const playlistId = 'PL4A2F331EE86DCC22';

  if (!apiKey) {
    throw new Error('YOUTUBE_API_KEY is not defined');
  }

  const url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${playlistId}&maxResults=${maxResults}&key=${apiKey}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!data.items) {
    console.error('YouTube API Error:', data);
    return [];
  }

  return data.items.map((item: any) => ({
    id: item.snippet.resourceId.videoId,
    title: item.snippet.title,
    publishedAt: item.snippet.publishedAt,
    thumbnailUrl: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.default?.url,
  }));
}
