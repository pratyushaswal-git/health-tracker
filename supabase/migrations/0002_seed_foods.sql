-- Seed the foods table with Pratyush's commonly-eaten items + supplements.
-- These are inserted with created_by = NULL so they appear as "shared" foods
-- under the RLS policy (foods_select_shared_or_own).
-- Run this once after migration 0001.

insert into foods (name, brand, serving_size_g, serving_description, calories, protein_g, carbs_g, fat_g, fiber_g, is_custom, created_by) values
  -- Supplements (logged as meal_type = 'supplement', mostly 0 kcal)
  ('Shilajit',                 null,            0.4,  '300–500mg with milk',         0,    0,    0,    0,    0,   false, null),
  ('Supracal',                 null,            1.0,  '1 tablet (Ca + Zn + Mg + D3)', 0,    0,    0,    0,    0,   false, null),
  ('B12 capsule',              'Admed Pharma',  0.5,  '1 capsule (Methylcobalamin)',  0,    0,    0,    0,    0,   false, null),
  ('B-Protin powder',          'B-Protin',      30,   '1 scoop (30g)',                115.8, 12,   15.6, 0.6,  0,   false, null),

  -- Common foods (CLAUDE.md)
  ('Pintola High Protein Oats — Chocolate', 'Pintola', 50,  '50g serving (dry)',     196,   12.5, 27.3, 4,    4.8, false, null),
  ('Pintola Oats + 250ml cow milk',         'Pintola', 300, '50g oats + 250ml milk', 352,   20.7, 39.3, 13,   4.8, false, null),
  ('B-Protin + 250ml cow milk',             'B-Protin',280, '30g + 250ml milk',      272,   20.2, 27.6, 9,    0,   false, null),
  ('Cow milk',                              null,      250, '250ml glass',           156,   8.2,  11.7, 8.4,  0,   false, null),

  -- Indian staples (rough averages; tune as needed)
  ('Paratha (plain)',          null, 80,  '1 piece',           260, 6,    36,  10,   2,   false, null),
  ('Dal chawal (plate)',       null, 350, '1 plate (dal+rice)',430, 14,   72,  9,    8,   false, null),
  ('Kachori (medium)',         null, 60,  '1 piece',           260, 5,    28,  14,   2,   false, null),
  ('Chai (with milk + sugar)', null, 150, '1 cup (150ml)',     90,  2.5,  12,  3.5,  0,   false, null),
  ('Roti (whole wheat)',       null, 40,  '1 medium roti',     104, 3.5,  20,  1,    2.5, false, null),
  ('Curd (dahi, plain)',       null, 100, '100g',              60,  3.1,  3.4, 3.3,  0,   false, null),
  ('Banana (medium)',          null, 120, '1 medium',          105, 1.3,  27,  0.4,  3.1, false, null);
