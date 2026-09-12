// @ts-nocheck
// Appelée par le Database Webhook Supabase sur INSERT dans contact_messages, avec la
// service_role key en Authorization header. Sans la vérification ci-dessous, n'importe qui
// connaissant l'URL de cette fonction (la clé anon publique suffit à passer verify_jwt, elle
// est extractible de l'APK) pourrait forger un `record` arbitraire et faire envoyer des
// emails à app.lataverne@gmail.com à volonté, avec injection HTML dans le corps du message.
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

// Le sujet/message/email viennent d'un formulaire rempli par l'utilisateur — on les échappe
// avant de les insérer dans le HTML de l'email pour éviter qu'un message contenant par
// exemple "<img src=x onerror=...>" ne soit interprété par le client mail.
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

    const attachmentLine = record.attachment_url
      ? `<p><a href="${escapeHtml(record.attachment_url)}">📎 Voir la pièce jointe</a></p>`
      : '';

    // "Boisson non trouvée ?" : nom/pays/degré sont saisis dans des champs dédiés
    // (pas dans le message, qui est désormais facultatif pour cette rubrique).
    const drinkLine = record.drink_name
      ? `
        <p><strong>Boisson :</strong> ${escapeHtml(record.drink_name)}</p>
        ${record.drink_country ? `<p><strong>Pays :</strong> ${escapeHtml(record.drink_country)}</p>` : ''}
        ${record.drink_abv ? `<p><strong>Degré :</strong> ${escapeHtml(record.drink_abv)}%</p>` : ''}
      `
      : '';
    const messageLine = record.message
      ? `
        <p><strong>Message :</strong></p>
        <p style="white-space:pre-wrap">${escapeHtml(record.message)}</p>
      `
      : '';

    await transporter.sendMail({
      from: '"La Taverne" <app.lataverne@gmail.com>',
      to: 'app.lataverne@gmail.com',
      replyTo: record.user_email,
      subject: `[Contact] ${record.subject}`,
      html: `
        <h2 style="color:#C8860A">${escapeHtml(record.subject)}</h2>
        <p><strong>De :</strong> ${escapeHtml(record.user_email)}</p>
        ${drinkLine}
        ${messageLine}
        ${attachmentLine}
        <hr/>
        <p style="color:#888;font-size:12px">Envoyé depuis La Taverne app — user_id: ${record.user_id}</p>
      `,
    });

    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
