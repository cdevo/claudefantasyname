-- Allow the same creature across traditions: a Tolkien "dwarf" AND a D&D
-- "dwarf" both live at their own /<category>/<slug>. slug is now unique per
-- category rather than globally. The non-unique entities_slug_idx remains for
-- lookups; the public entity page already filters by (category_id, slug).
alter table entities drop constraint entities_slug_key;
alter table entities add constraint entities_category_slug_key unique (category_id, slug);
