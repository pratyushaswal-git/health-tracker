-- Adds 13 foods requested 2026-06-17, estimated macros per serving
-- (IFCT/USDA averages, typical Indian servings). Shared library rows
-- (is_custom=false, created_by=null). Macro-only columns — micros were
-- dropped in 0010. Corn flakes seeded as DRY cereal (log milk separately).
-- Run AFTER 0010.

insert into foods (
  name, brand, serving_size_g, serving_description,
  calories, protein_g, carbs_g, fat_g, fiber_g,
  category, notes, is_custom, created_by
) values
('Besan Cheela',          null,  90, '1 piece',          165, 8.0,  19.0, 7.0,  3.0, 'grain', 'Chickpea-flour savory pancake (~40g besan + veg, pan-fried)', false, null),
('Sooji Cheela',          null,  90, '1 piece',          170, 5.0,  28.0, 6.0,  1.5, 'grain', 'Semolina (rava) savory pancake, pan-fried', false, null),
('Besan Bread Cheela',    null, 115, '1 piece',          210, 9.0,  28.0, 7.5,  3.0, 'grain', 'Bread slice coated in besan batter, pan-fried', false, null),
('Sooji Bread Cheela',    null, 115, '1 piece',          205, 6.5,  31.0, 6.5,  2.0, 'grain', 'Bread slice coated in sooji batter, pan-fried', false, null),
('Veg Pakoda',            null, 110, '1 plate',          360, 9.0,  32.0, 22.0, 4.0, 'snack', 'Deep-fried besan + mixed-veg fritters', false, null),
('Corn Flakes (Plain)',   null,  30, '1 katori (dry)',   110, 2.0,  24.0, 0.4,  1.0, 'grain', 'Plain cornflakes, dry — milk not included', false, null),
('Almonds',               null,  15, '1 handful (~14)',   87, 3.2,  3.3,  7.5,  1.9, 'snack', 'Raw almonds, ~15g', false, null),
('Cashews',               null,  15, '1 handful (~10)',   83, 2.7,  4.5,  6.6,  0.5, 'snack', 'Raw cashews, ~15g', false, null),
('Raisins',               null,  15, '1 handful',         45, 0.5, 12.0,  0.1,  0.6, 'snack', 'Dried grapes (kishmish), ~15g', false, null),
('Poori',                 null,  30, '1 piece',          110, 3.0,  15.0, 5.0,  1.5, 'grain', 'Deep-fried puffed wheat bread', false, null),
('Veg Burger',            null, 150, '1 burger',         320, 8.0,  48.0, 11.0, 3.0, 'snack', 'Bun + veg/aloo-tikki patty + sauces', false, null),
('Gulab Jamun',           null,  40, '1 piece',          150, 2.0,  21.0, 7.0,  0.2, 'snack', 'Fried milk-solid ball in sugar syrup', false, null),
('Masala Dosa',           null, 200, '1 dosa',           400, 8.0,  60.0, 14.0, 4.0, 'grain', 'Rice-urad crepe with spiced potato filling', false, null);
