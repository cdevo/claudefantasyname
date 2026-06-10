# Schema Spec — Fantasy Name Generator (v3)

**Status:** locked for build. **Supersedes v2 entirely.** Migrations live in `/web/supabase/migrations/`; this doc is the canonical reference.

**Changes from v2:** `name_components.pronunciation` added (required at generation); `entities.supports_subfaction` and `subfaction_label` **removed** (subraces are separate entities; the `subfaction_notes_md` prose section remains); `publish_log` formally included; `publish_entity` gains relationship backfill; **RLS policies** and the **category seed** are now part of the schema.

---

## 1. Tables

### 1.1 `categories`

```sql
create table categories (
  id               uuid primary key default gen_random_uuid(),
  slug             text unique not null,
  name             text not null,
  display_order    int default 0,
  description_md   text,
  hero_copy_md     text,
  meta_title       text,
  meta_description text,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now()
);
create index categories_display_order_idx on categories(display_order);
```

### 1.2 `entities`

```sql
create table entities (
  id              uuid primary key default gen_random_uuid(),
  slug            text unique not null,
  category_id     uuid not null references categories(id) on delete restrict,
  name            text not null,
  display_name    text,
  display_order   int default 0,
  publish_status  text not null default 'draft'
                  check (publish_status in ('draft','review','published','archived')),

  -- Generator config
  generation_mode   text not null default 'invented'
                    check (generation_mode in ('invented','curated','hybrid')),
  naming_pattern    text,
  supports_gender   bool default true,
  gender_options    jsonb default '["male","female"]'::jsonb,
  supports_lineage  bool default false,
  lineage_label     text,
  supports_epithet  bool default false,
  epithet_label     text,
  length_options    jsonb default '["short","medium","long"]'::jsonb,
  default_filters   jsonb default '{}'::jsonb,
  prompt_template   text,
  generation_rules  text,   -- NEVER contains verbatim canonical lists; max 8 examples (PRD §8)

  -- Guide content (nullable; template renders only populated sections)
  intro_md text, lore_md text, naming_conventions_md text, gender_notes_md text,
  lineage_structure_md text, epithet_traditions_md text, subfaction_notes_md text,
  dos_and_donts_md text, fun_facts_md text, cultural_context_md text,
  famous_examples_md text, inspiration_sources_md text,

  -- Research & SEO
  sources               jsonb default '[]'::jsonb,
  citations_render_mode text default 'inline_only'
                        check (citations_render_mode in
                          ('inline_only','inline_and_appendix','appendix_only')),
  meta_title text, meta_description text, canonical_url text, structured_data jsonb,

  -- Workflow & ops
  editor_notes text, last_reviewed_by text, last_reviewed_at timestamptz,
  keyword_target text, keyword_difficulty int, search_volume int,

  created_at   timestamptz default now(),
  updated_at   timestamptz default now(),
  published_at timestamptz
);
create index entities_category_id_idx on entities(category_id);
create index entities_publish_status_idx on entities(publish_status);
create index entities_slug_idx on entities(slug);
```

### 1.3 `name_components`

```sql
create table name_components (
  id                  uuid primary key default gen_random_uuid(),
  entity_id           uuid not null references entities(id) on delete cascade,
  component_type      text not null check (component_type in
                      ('given','family','clan','epithet','title','child')),
  value               text not null,
  gender              text,                 -- null = gender-neutral
  length_bucket       text check (length_bucket in ('short','medium','long')),
  pronunciation       text,                 -- respelling, e.g. 'ay-LIN-druh' (required at generation)
  meaning             text,                 -- short evocative phrase (required at generation)
  generation_batch_id uuid,
  status              text not null default 'pending'
                      check (status in ('pending','approved','rejected')),
  rejection_reason    text,
  judge_verdict       text check (judge_verdict in ('pass','fail')),
  judge_reason        text,
  created_at          timestamptz default now(),
  reviewed_at         timestamptz
);
create index name_components_entity_type_idx
  on name_components(entity_id, component_type);
create index name_components_entity_type_status_idx
  on name_components(entity_id, component_type, status);
create index name_components_entity_type_gender_status_idx
  on name_components(entity_id, component_type, gender, status);
create index name_components_status_idx on name_components(status);
```

Status semantics: `pending` (agent-generated, judge-passed, awaiting review) → `approved` / `rejected` (human-set in the curation UI). The public composition query always filters `status='approved'`. `judge_verdict` is advisory and independent of `status`.

### 1.4 `entity_relationships`

```sql
create table entity_relationships (
  id              uuid primary key default gen_random_uuid(),
  from_entity_id  uuid references entities(id) on delete cascade,
  to_entity_id    uuid references entities(id) on delete set null,
  to_entity_slug_proposed text,
  relationship    text not null check (relationship in
                  ('subrace_of','parent_of','related_to','rivals_with',
                   'derived_from','variant_of','same_universe')),
  notes        text,
  surfaced_by  text default 'agent',
  status       text default 'proposed' check (status in ('proposed','accepted','rejected')),
  created_at   timestamptz default now()
);
create index entity_relationships_from_idx on entity_relationships(from_entity_id);
create index entity_relationships_to_idx on entity_relationships(to_entity_id);
create index entity_relationships_proposed_slug_idx
  on entity_relationships(to_entity_slug_proposed) where to_entity_id is null;
```

### 1.5 `agent_runs`

```sql
create table agent_runs (
  id                 uuid primary key default gen_random_uuid(),
  entity_id          uuid references entities(id) on delete cascade,
  run_type           text not null check (run_type in
                     ('initial_draft','name_topup','lint','refresh')),
  current_phase      text check (current_phase in
                     ('research','config','generation','drafting','finalize','complete')),
  phase_completed_at jsonb default '{}'::jsonb,
  status             text not null default 'running'
                     check (status in ('running','success','failed','interrupted')),
  error_message      text,
  cost_usd           numeric(10,4),
  tokens_in int, tokens_out int, tokens_cached int,
  model_used         text,
  input_summary jsonb, output_summary jsonb, notes text,
  started_at   timestamptz default now(),
  completed_at timestamptz
);
create index agent_runs_entity_idx on agent_runs(entity_id);
create index agent_runs_status_idx on agent_runs(status);
create index agent_runs_started_idx on agent_runs(started_at desc);
```

### 1.6 `publish_log`

```sql
create table publish_log (
  id                  uuid primary key default gen_random_uuid(),
  entity_slug         text not null,
  category_slug       text not null,
  action              text not null check (action in ('publish','dry_run','revalidate')),
  status              text not null check (status in ('success','warning','failed')),
  error_message       text,
  revalidation_status text check (revalidation_status in ('success','failed','skipped')),
  flags_used          jsonb,
  draft_hash          text,
  created_at          timestamptz default now()
);
create index publish_log_entity_idx on publish_log(entity_slug, created_at desc);
```

---

## 2. `publish_entity` function

Atomic upsert of an entity plus reconciliation of its relationships, **plus backfill of inbound proposed relationships** that were waiting for this slug. Called by the publish script with retry on transient errors only.

```sql
create or replace function publish_entity(
  p_entity_data jsonb,
  p_relationships jsonb
) returns jsonb as $$
declare
  v_entity_id uuid;
  v_entity_slug text;
begin
  v_entity_slug := p_entity_data->>'slug';

  insert into entities (
    slug, category_id, name, display_name, display_order, publish_status,
    generation_mode, naming_pattern, supports_gender, gender_options,
    supports_lineage, lineage_label, supports_epithet, epithet_label,
    length_options, default_filters, prompt_template, generation_rules,
    intro_md, lore_md, naming_conventions_md, gender_notes_md,
    lineage_structure_md, epithet_traditions_md, subfaction_notes_md,
    dos_and_donts_md, fun_facts_md, cultural_context_md,
    famous_examples_md, inspiration_sources_md,
    sources, citations_render_mode,
    meta_title, meta_description, canonical_url, structured_data,
    editor_notes, last_reviewed_by, last_reviewed_at,
    keyword_target, keyword_difficulty, search_volume,
    updated_at, published_at
  ) values (
    v_entity_slug,
    (p_entity_data->>'category_id')::uuid,
    p_entity_data->>'name',
    p_entity_data->>'display_name',
    coalesce((p_entity_data->>'display_order')::int, 0),
    'published',
    coalesce(p_entity_data->>'generation_mode','invented'),
    p_entity_data->>'naming_pattern',
    coalesce((p_entity_data->>'supports_gender')::bool, true),
    coalesce(p_entity_data->'gender_options','["male","female"]'::jsonb),
    coalesce((p_entity_data->>'supports_lineage')::bool, false),
    p_entity_data->>'lineage_label',
    coalesce((p_entity_data->>'supports_epithet')::bool, false),
    p_entity_data->>'epithet_label',
    coalesce(p_entity_data->'length_options','["short","medium","long"]'::jsonb),
    coalesce(p_entity_data->'default_filters','{}'::jsonb),
    p_entity_data->>'prompt_template',
    p_entity_data->>'generation_rules',
    p_entity_data->>'intro_md', p_entity_data->>'lore_md',
    p_entity_data->>'naming_conventions_md', p_entity_data->>'gender_notes_md',
    p_entity_data->>'lineage_structure_md', p_entity_data->>'epithet_traditions_md',
    p_entity_data->>'subfaction_notes_md', p_entity_data->>'dos_and_donts_md',
    p_entity_data->>'fun_facts_md', p_entity_data->>'cultural_context_md',
    p_entity_data->>'famous_examples_md', p_entity_data->>'inspiration_sources_md',
    coalesce(p_entity_data->'sources','[]'::jsonb),
    coalesce(p_entity_data->>'citations_render_mode','inline_only'),
    p_entity_data->>'meta_title', p_entity_data->>'meta_description',
    p_entity_data->>'canonical_url', p_entity_data->'structured_data',
    p_entity_data->>'editor_notes', p_entity_data->>'last_reviewed_by',
    coalesce((p_entity_data->>'last_reviewed_at')::timestamptz, now()),
    p_entity_data->>'keyword_target',
    (p_entity_data->>'keyword_difficulty')::int,
    (p_entity_data->>'search_volume')::int,
    now(), now()
  )
  on conflict (slug) do update set
    name = excluded.name, display_name = excluded.display_name,
    display_order = excluded.display_order, publish_status = 'published',
    generation_mode = excluded.generation_mode, naming_pattern = excluded.naming_pattern,
    supports_gender = excluded.supports_gender, gender_options = excluded.gender_options,
    supports_lineage = excluded.supports_lineage, lineage_label = excluded.lineage_label,
    supports_epithet = excluded.supports_epithet, epithet_label = excluded.epithet_label,
    length_options = excluded.length_options, default_filters = excluded.default_filters,
    prompt_template = excluded.prompt_template, generation_rules = excluded.generation_rules,
    intro_md = excluded.intro_md, lore_md = excluded.lore_md,
    naming_conventions_md = excluded.naming_conventions_md,
    gender_notes_md = excluded.gender_notes_md,
    lineage_structure_md = excluded.lineage_structure_md,
    epithet_traditions_md = excluded.epithet_traditions_md,
    subfaction_notes_md = excluded.subfaction_notes_md,
    dos_and_donts_md = excluded.dos_and_donts_md,
    fun_facts_md = excluded.fun_facts_md,
    cultural_context_md = excluded.cultural_context_md,
    famous_examples_md = excluded.famous_examples_md,
    inspiration_sources_md = excluded.inspiration_sources_md,
    sources = excluded.sources, citations_render_mode = excluded.citations_render_mode,
    meta_title = excluded.meta_title, meta_description = excluded.meta_description,
    canonical_url = excluded.canonical_url, structured_data = excluded.structured_data,
    editor_notes = excluded.editor_notes, last_reviewed_by = excluded.last_reviewed_by,
    last_reviewed_at = excluded.last_reviewed_at, keyword_target = excluded.keyword_target,
    keyword_difficulty = excluded.keyword_difficulty, search_volume = excluded.search_volume,
    updated_at = now(), published_at = now()
  returning id into v_entity_id;

  -- Reconcile this entity's agent-surfaced outbound relationships
  delete from entity_relationships
    where from_entity_id = v_entity_id and surfaced_by = 'agent';

  insert into entity_relationships
    (from_entity_id, to_entity_id, to_entity_slug_proposed, relationship, notes, surfaced_by, status)
  select
    v_entity_id,
    coalesce((rel->>'to_entity_id')::uuid,
             (select id from entities where slug = rel->>'to_entity_slug_proposed')),
    rel->>'to_entity_slug_proposed',
    rel->>'relationship', rel->>'notes',
    coalesce(rel->>'surfaced_by','agent'),
    coalesce(rel->>'status','proposed')
  from jsonb_array_elements(p_relationships) as rel;

  -- BACKFILL: connect inbound relationships that were waiting for this slug
  update entity_relationships
    set to_entity_id = v_entity_id
    where to_entity_slug_proposed = v_entity_slug
      and to_entity_id is null;

  return jsonb_build_object('entity_id', v_entity_id, 'slug', v_entity_slug,
                            'published_at', now());
end;
$$ language plpgsql security definer;
```

Note `security definer`: the function runs with owner privileges so the publish script can call it via the service role while RLS stays strict for everyone else.

> **Build amendment (2026-06-10):** `search_path` is pinned to `public` on the function (Supabase security lint, no behavior change), and `EXECUTE` is revoked from `public`/`anon`/`authenticated` and granted only to `service_role` — without this, the anon key could publish entities via `/rest/v1/rpc/publish_entity`. Migration `20260610000005_lock_down_publish_entity.sql`.

---

## 3. Row Level Security

Enable RLS on every table. The anon key (used by the public site) gets read-only access to public-safe rows. The service role bypasses RLS by design (server-only: agent, publish, curation UI, export).

```sql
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
```

No insert/update/delete policies exist for `anon`; all writes go through the service role. The preview route runs server-side with the service role (it must read `review`-status entities and `pending` components).

---

## 4. Category seed (migration)

```sql
insert into categories (slug, name, display_order, description_md) values
  ('tolkien',          'Tolkien',             1, 'Names from Middle-earth: The Lord of the Rings, The Hobbit, and The Silmarillion.'),
  ('dnd',              'Dungeons & Dragons',  2, 'Names for D&D 5e races and subraces, grounded in the Player''s Handbook and Forgotten Realms lore.'),
  ('elder-scrolls',    'Elder Scrolls',       3, 'Names from Tamriel: Skyrim, Oblivion, and Morrowind.'),
  ('wow',              'World of Warcraft',   4, 'Names for the races of Azeroth, Alliance and Horde alike.'),
  ('generic-fantasy',  'Generic Fantasy',     5, 'Setting-agnostic names for high fantasy and dark fantasy worlds.'),
  ('named-creatures',  'Named Creatures',     6, 'Names for dragons, unicorns, demons, angels, and other legendary beings.')
on conflict (slug) do nothing;
```

---

## 5. Migration ownership

`/web/supabase/migrations/` owns the schema. Any change requires: a migration file, an update to this document, and (per the kickoff rules) asking the owner first.
