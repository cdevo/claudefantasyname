-- Schema-spec v3 §4 — category seed

insert into categories (slug, name, display_order, description_md) values
  ('tolkien',          'Tolkien',             1, 'Names from Middle-earth: The Lord of the Rings, The Hobbit, and The Silmarillion.'),
  ('dnd',              'Dungeons & Dragons',  2, 'Names for D&D 5e races and subraces, grounded in the Player''s Handbook and Forgotten Realms lore.'),
  ('elder-scrolls',    'Elder Scrolls',       3, 'Names from Tamriel: Skyrim, Oblivion, and Morrowind.'),
  ('wow',              'World of Warcraft',   4, 'Names for the races of Azeroth, Alliance and Horde alike.'),
  ('generic-fantasy',  'Generic Fantasy',     5, 'Setting-agnostic names for high fantasy and dark fantasy worlds.'),
  ('named-creatures',  'Named Creatures',     6, 'Names for dragons, unicorns, demons, angels, and other legendary beings.')
on conflict (slug) do nothing;
