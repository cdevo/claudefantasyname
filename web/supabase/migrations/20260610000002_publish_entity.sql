-- Schema-spec v3 §2 — publish_entity function
-- security definer so the publish script can call it via the service role while
-- RLS stays strict for everyone else. search_path pinned (Supabase security lint;
-- does not change behavior — all objects live in public).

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
$$ language plpgsql security definer set search_path = public;
