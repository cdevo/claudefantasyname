-- Schema-spec v3 §1 — tables and indexes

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
