// @ts-nocheck
// Appelée par le Database Webhook Supabase sur INSERT dans comment_reports, avec la
// service_role key en Authorization header. Même garde que notify-contact-message : sans
// cette vérification, n'importe qui connaissant l'URL de cette fonction (la clé anon
// publique suffit à passer verify_jwt, elle est extractible de l'APK) pourrait forger un
// `record` arbitraire et faire envoyer des emails à app.lataverne@gmail.com à volonté, avec
// injection HTML dans le corps du message.
import nodemailer from 'npm:nodemailer';

// Comparaison en temps constant : un `!==` normal s'arrête au premier caractère différent,
// ce qui laisse fuir (en théorie, via des mesures de timing répétées) combien de caractères
// du secret sont déjà corrects. On accumule le XOR de tous les octets sans jamais sortir tôt.
function timingSafeEqual(a: string, b: string): boolean {
  const aBytes = new TextEncoder().encode(a);
  const bBytes = new TextEncoder().encode(b);
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) diff |= aBytes[i] ^ bBytes[i];
  return diff === 0;
}

// comment_text/comment_author_pseudo viennent d'un commentaire saisi par un utilisateur —
// on les échappe avant de les insérer dans le HTML de l'email pour éviter qu'un commentaire
// contenant par exemple "<img src=x onerror=...>" ne soit interprété par le client mail.
function escapeHtml(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

Deno.serve(async (req) => {
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const authHeader = req.headers.get('Authorization') ?? '';
  if (!serviceKey || !timingSafeEqual(authHeader, `Bearer ${serviceKey}`)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    const { record } = await req.json();

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: 'app.lataverne@gmail.com',
        pass: Deno.env.get('GMAIL_APP_PASSWORD'),
      },
    });

    await transporter.sendMail({
      from: '"La Taverne" <app.lataverne@gmail.com>',
      to: 'app.lataverne@gmail.com',
      subject: `[Signalement] Commentaire de ${record.comment_author_pseudo ?? 'un utilisateur'}`,
      html: `
        <h2 style="color:#C8860A">Commentaire signalé</h2>
        <p><strong>Auteur du commentaire :</strong> ${escapeHtml(record.comment_author_pseudo ?? 'inconnu')}</p>
        <p><strong>Commentaire :</strong></p>
        <p style="white-space:pre-wrap">${escapeHtml(record.comment_text)}</p>
        <hr/>
        <p style="color:#888;font-size:12px">Envoyé depuis La Taverne app — drink_id: ${escapeHtml(record.drink_id)} — reporter_id: ${escapeHtml(record.reporter_id)}</p>
      `,
    });

    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
