-- Enable pg_net extension (if not already enabled — do this in Supabase Dashboard > Extensions)
-- create extension if not exists pg_net;

-- Schedule weekly quest notification every Monday at 07:00 UTC
-- Replace <YOUR_SUPABASE_URL> and <YOUR_SERVICE_ROLE_KEY> with real values
select cron.schedule(
  'weekly-quest-notification',
  '0 7 * * 1',
  $$
  select net.http_post(
    url := '<YOUR_SUPABASE_URL>/functions/v1/notify-weekly-quests',
    headers := '{"Authorization": "Bearer <YOUR_SERVICE_ROLE_KEY>", "Content-Type": "application/json"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);

-- To verify the job was created:
-- select * from cron.job;

-- To remove it later:
-- select cron.unschedule('weekly-quest-notification');
