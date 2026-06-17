-- OWIA reference data. Run after 0001_init.sql.
-- People, trips and schedule entries are migrated separately from the existing
-- hub data / spreadsheet.

insert into activity_types (name, bg, fg, display_order) values
  ('Event Training',                        '#FFD966', '#000000', 1),
  ('Event Competition Days',                '#FF0000', '#FFFFFF', 2),
  ('Travel Days',                           '#EF9F27', '#000000', 3),  -- recoloured from #FFD700 so it no longer clashes with Event Training
  ('Training Camps',                        '#2E75B6', '#FFFFFF', 4),
  ('Break',                                 '#D9D9D9', '#595959', 5),
  ('Overnight',                             '#7030A0', '#FFFFFF', 6),
  ('SA/OWIA/NSWIS/VIS Awards & Inductions', '#70AD47', '#FFFFFF', 7),
  ('Quarantine',                            '#C55A11', '#FFFFFF', 8),
  ('Support Staff / Physio Coverage',       '#00B0F0', '#000000', 9)
on conflict (name) do nothing;

insert into sports (name, display_order, color, travel_budget) values
  ('Aerial Skiing',       1,  '#1F3864', 0),
  ('Mogul Skiing',        2,  '#2E75B6', 0),
  ('Snowboard Cross',     3,  '#843C0C', 0),
  ('Park & Pipe',         4,  '#375623', 0),
  ('Alpine',              5,  '#4472C4', 0),
  ('Para Alpine',         6,  '#833C00', 0),
  ('Cross Country',       7,  '#3F3151', 0),
  ('Ski Cross',           8,  '#1F5226', 0),
  ('Para Snowboard',      9,  '#594226', 0),
  ('Individual Athletes', 10, '#4472C4', 0),
  ('Performance Support', 11, '#404040', 0)
on conflict (name) do nothing;
