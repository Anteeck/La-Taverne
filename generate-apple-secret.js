// Génère le JWT "Secret Key (for OAuth)" attendu par Supabase pour Sign in with Apple.
// Usage : node generate-apple-secret.js chemin/vers/AuthKey_XXXXXXXXXX.p8
//
// Ne partage jamais le fichier .p8 ni le JWT généré publiquement.

const crypto = require('crypto');
const fs = require('fs');

const TEAM_ID = '4253DD736J';
const KEY_ID = 'QWC3M7FAHC';
const CLIENT_ID = 'com.anteck.lataverne.signin'; // ton Services ID

const p8Path = process.argv[2];
if (!p8Path) {
  console.error('Usage: node generate-apple-secret.js chemin/vers/AuthKey_XXXXXXXXXX.p8');
  process.exit(1);
}

const privateKeyPem = fs.readFileSync(p8Path, 'utf8');

function base64url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

const now = Math.floor(Date.now() / 1000);
const header = { alg: 'ES256', kid: KEY_ID };
const payload = {
  iss: TEAM_ID,
  iat: now,
  exp: now + 15777000, // 6 mois, maximum autorisé par Apple
  aud: 'https://appleid.apple.com',
  sub: CLIENT_ID,
};

const encodedHeader = base64url(JSON.stringify(header));
const encodedPayload = base64url(JSON.stringify(payload));
const signingInput = `${encodedHeader}.${encodedPayload}`;

const key = crypto.createPrivateKey(privateKeyPem);
const derSig = crypto.sign('sha256', Buffer.from(signingInput), { key, dsaEncoding: 'ieee-p1363' });
const encodedSignature = base64url(derSig);

const jwt = `${signingInput}.${encodedSignature}`;

console.log('\nJWT généré (valable 6 mois, à coller dans Supabase > Authentication > Providers > Apple > "Secret Key (for OAuth)") :\n');
console.log(jwt);
console.log('\nExpire le :', new Date((now + 15777000) * 1000).toLocaleDateString('fr-FR'));
