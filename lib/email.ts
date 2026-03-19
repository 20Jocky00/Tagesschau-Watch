import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendVideoSummary(
  videoData: { id: string; title: string; thumbnailUrl: string },
  summary: string
) {
  const recipient = process.env.RECIPIENT_EMAIL || 'cnastels@hs-mittweida.de';
  const sender = process.env.SENDER_EMAIL || 'onboarding@resend.dev';

  try {
    await resend.emails.send({
      from: sender,
      to: recipient,
      subject: `Tagesschau Monitor: Neues Video - ${videoData.title}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto;">
          <h1 style="color: #003366;">Neues Tagesschau Video</h1>
          <img src="${videoData.thumbnailUrl}" alt="${videoData.title}" style="width: 100%; border-radius: 8px;" />
          <h2 style="margin-top: 20px;">${videoData.title}</h2>
          <p><a href="https://www.youtube.com/watch?v=${videoData.id}" style="color: #0066cc; font-weight: bold;">Auf YouTube ansehen</a></p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
          <div style="line-height: 1.6; color: #333;">
            ${summary.replace(/\n/g, '<br/>')}
          </div>
          <footer style="margin-top: 40px; font-size: 12px; color: #999;">
            Gesendet vom automatischen Tagesschau Monitor Service.
          </footer>
        </div>
      `,
    });
    return { success: true };
  } catch (error) {
    console.error('Email Send Error:', error);
    return { success: false, error };
  }
}
