-- Flexible article sections: ordered jsonb array of {heading, body_md}.
-- Non-destructive: adds the column and backfills from the 12 legacy *_md
-- columns (canonical order from web/components/guide/Guide.tsx). The legacy
-- columns are kept as a rollback source; a later migration drops them once the
-- new reader is verified live. intro_md becomes the headingless lede.

alter table entities
  add column if not exists sections jsonb not null default '[]'::jsonb;

update entities e set sections = coalesce((
  select jsonb_agg(
           jsonb_build_object('heading', v.heading, 'body_md', v.body)
           order by v.ord
         )
  from (values
    (1,  null::text,                e.intro_md),
    (2,  'Lore'::text,              e.lore_md),
    (3,  'Naming Conventions',      e.naming_conventions_md),
    (4,  'Gender Notes',            e.gender_notes_md),
    (5,  'Lineage Structure',       e.lineage_structure_md),
    (6,  'Epithet Traditions',      e.epithet_traditions_md),
    (7,  'Sub-Traditions',          e.subfaction_notes_md),
    (8,  'Dos and Don''ts',         e.dos_and_donts_md),
    (9,  'Fun Facts',               e.fun_facts_md),
    (10, 'Cultural Context',        e.cultural_context_md),
    (11, 'Famous Examples',         e.famous_examples_md),
    (12, 'Inspiration Sources',     e.inspiration_sources_md)
  ) as v(ord, heading, body)
  where v.body is not null and btrim(v.body) <> ''
), '[]'::jsonb);
