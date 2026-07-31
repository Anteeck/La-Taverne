const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://lcclkidaezrpnxmbwwqe.supabase.co';
// Remplace par ta service_role key si l'anon key n'a pas les droits d'écriture sur drinks
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || 'sb_publishable_-tAsp0kWIxfPemKtdA3hIQ_efAihRox';
const STORAGE_BASE = `${SUPABASE_URL}/storage/v1/object/public/Beers`;

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function main() {
  const { data: drinks, error } = await supabase.from('drinks').select('id, name, image_url');
  if (error) { console.error('Erreur lecture:', error.message); process.exit(1); }

  console.log(`${drinks.length} bières trouvées.\n`);

  let updated = 0;
  let skipped = 0;

  for (const drink of drinks) {
    if (drink.image_url) { skipped++; continue; }

    const imageUrl = `${STORAGE_BASE}/${encodeURIComponent(drink.name)}.png`;
    const { error: updateError } = await supabase
      .from('drinks')
      .update({ image_url: imageUrl })
      .eq('id', drink.id);

    if (updateError) {
      console.error(`❌ ${drink.name}: ${updateError.message}`);
    } else {
      console.log(`✅ ${drink.name}`);
      updated++;
    }
  }

  console.log(`\n${updated} mise(s) à jour, ${skipped} déjà renseignée(s).`);
}

main();
