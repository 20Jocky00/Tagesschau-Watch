import { getRecentProcessedVideos } from '@/lib/kv';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const processedVideos = await getRecentProcessedVideos(12);

  return (
    <main>
      <h1>Tagesschau Monitor</h1>
      
      {processedVideos.length === 0 ? (
        <div style={{ padding: '4rem', textAlign: 'center', opacity: 0.5 }}>
          <p>Noch keine Videos verarbeitet. Starte den Cron-Job oder einen Testlauf.</p>
        </div>
      ) : (
        <div className="video-grid">
          {processedVideos.map((video: any, i: number) => (
            <div key={i} className="card">
              <img src={video.thumbnailUrl} alt={video.title} className="thumbnail" />
              <div className="card-content">
                <div className="status-badge">Verarbeitet</div>
                <h2 className="card-title">{video.title}</h2>
                <p className="card-summary">{video.summary}</p>
                <div style={{ marginTop: '1rem', fontSize: '0.8rem', opacity: 0.6 }}>
                  {new Date(video.processedAt).toLocaleString('de-DE')}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <footer style={{ marginTop: '4rem', opacity: 0.3, fontSize: '0.9rem' }}>
        &copy; 2026 Tagesschau Monitor Project
      </footer>
    </main>
  );
}
