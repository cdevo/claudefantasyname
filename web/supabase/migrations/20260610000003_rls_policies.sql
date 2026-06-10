-- Schema-spec v3 §3 — Row Level Security
-- anon = public site, read-only on public-safe rows. Service role bypasses RLS
-- (server-only: agent, publish, curation UI, export). No write policies for anon.

alter table categories            enable row level security;
alter table entities              enable row level security;
alter table name_components       enable row level security;
alter table entity_relationships  enable row level security;
alter table agent_runs            enable row level security;
alter table publish_log           enable row level security;

create policy "public read categories" on categories
  for select to anon using (true);

create policy "public read published entities" on entities
  for select to anon using (publish_status = 'published');

create policy "public read approved components" on name_components
  for select to anon using (
    status = 'approved'
    and exists (select 1 from entities e
                where e.id = entity_id and e.publish_status = 'published')
  );

create policy "public read accepted relationships" on entity_relationships
  for select to anon using (status = 'accepted');

-- agent_runs and publish_log: no anon policies (service role only).
