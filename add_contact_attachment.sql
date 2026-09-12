-- 1. Créer la table contact_messages (si pas encore fait)
create table if not exists contact_messages (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete set null,
  subject text not null,
  message text not null,
  attachment_url text,
  created_at timestamptz default now()
);
alter table contact_messages enable row level security;

-- (ré-exécuter sans erreur si la policy existe déjà)
do $$
begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'contact_messages' and policyname = 'Users can insert their own messages'
  ) then
    execute $p$
      create policy "Users can insert their own messages"
        on contact_messages for insert to authenticated
        with check (auth.uid() = user_id)
    $p$;
  end if;
end$$;

-- 2. Ajouter la colonne attachment_url si la table existait déjà sans elle
alter table contact_messages add column if not exists attachment_url text;
