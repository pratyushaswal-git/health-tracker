-- Adds 22 Indian foods requested 2026-06-11, with estimated macros per serving.
-- Estimates derived from IFCT/USDA averages and brand labels (Lay's, Real).
--
-- Skipped as already present from 0005 (same dish + serving):
--   Paneer Butter Masala (1 katori), Paneer Paratha (1 piece),
--   Bhindi Sabzi (1 katori).
-- Banana Shake exists at 300ml; a 250ml variant is added here (the library
-- already carries multi-size rows for rice and milk).
--
-- All rows inserted as shared library foods (created_by IS NULL).
-- Run AFTER 0010 (micro columns no longer exist).

insert into foods (
  name, brand, serving_size_g, serving_description,
  calories, protein_g, carbs_g, fat_g, fiber_g,
  category, notes, is_custom, created_by
) values

-- ---- South Indian ----------------------------------------------------------
('Idli',                          null,    40,  '1 piece',                       60,   2.0,  12.0, 0.2,  0.5, 'grain',     'Steamed rice-urad idli, medium (~40g)', false, null),
('Medu Vada',                     null,    50,  '1 piece',                       130,  3.5,  13.0, 7.0,  1.5, 'snack',     'Fried urad dal vada, medium (~50g)', false, null),
('Sambar',                        null,    150, '1 katori',                      110,  4.0,  14.0, 4.0,  3.0, 'dal',       'Toor dal + vegetable sambar; 1 katori ~150g', false, null),
('Vermicelli (Namkeen Semiya)',   null,    200, '1 plate',                       290,  6.0,  45.0, 9.0,  3.0, 'grain',     'Savory vermicelli upma with tempering + veg; cooked ~200g', false, null),

-- ---- Curries / Sabzis ------------------------------------------------------
('Dal Makhani',                   null,    150, '1 katori',                      210,  8.0,  18.0, 12.0, 4.0, 'dal',       'Black urad + rajma in butter/cream; restaurant style', false, null),
('Mix Veg Sabzi',                 null,    150, '1 katori',                      130,  3.0,  13.0, 7.0,  4.0, 'vegetable', 'Home-style mixed vegetable sabzi', false, null),
('Aloo Beans Sabzi',              null,    150, '1 katori',                      140,  3.0,  18.0, 6.0,  4.0, 'vegetable', 'Potato + french beans dry sabzi, home style', false, null),

-- ---- Snacks ----------------------------------------------------------------
('Veg Momos (Steamed)',           null,    280, '8 pieces',                      300,  9.0,  52.0, 6.0,  4.0, 'snack',     'Steamed vegetable momos; 8 pieces (~35g each)', false, null),
('Spring Roll (Veg)',             null,    100, '1 full piece',                  220,  4.0,  26.0, 11.0, 2.0, 'snack',     'Fried vegetable spring roll, full-size', false, null),
('Lays Salted Chips',             'Lay''s', 50, '50g (~half party pack)',        274,  3.5,  26.0, 17.0, 2.0, 'snack',     'Lay''s Classic Salted; per label ~548 kcal/100g', false, null),
('Makhana (Plain Roasted)',       null,    25,  '1 katori (~25g)',               90,   2.5,  19.0, 0.5,  3.0, 'snack',     'Dry-roasted fox nuts, no oil/ghee', false, null),
('Makhana (Ghee Roasted, Salted)', null,   30,  '1 katori (~25g + ghee)',        140,  2.5,  19.0, 6.0,  3.0, 'snack',     'Fox nuts roasted in ~1 tsp ghee, salted', false, null),
('Veg Paneer Sandwich',           null,    150, '1 piece',                       280,  11.0, 28.0, 13.0, 3.0, 'snack',     'Paneer + cucumber/onion/tomato + butter; 2 bread slices', false, null),

-- ---- Combined plates -------------------------------------------------------
('Kadhi Chawal',                  null,    350, '1 plate',                       400,  10.0, 60.0, 12.0, 3.0, 'grain',     '~150g besan-yogurt kadhi + ~200g cooked rice', false, null),
('Rajma Chawal',                  null,    350, '1 plate',                       430,  15.0, 75.0, 6.0,  8.0, 'grain',     '~150g rajma curry + ~200g cooked rice', false, null),
('Chole Kulche',                  null,    270, '1 katori chole + 2 kulche',     600,  18.0, 85.0, 20.0, 10.0,'grain',     '~150g chole + 2 plain kulche (~60g each)', false, null),

-- ---- Breads ----------------------------------------------------------------
('Aloo Kulcha',                   null,    130, '1 piece',                       250,  6.0,  40.0, 8.0,  3.0, 'grain',     'Maida kulcha stuffed with spiced potato', false, null),
('Paneer Kulcha',                 null,    130, '1 piece',                       280,  11.0, 36.0, 10.0, 2.5, 'grain',     'Maida kulcha stuffed with paneer', false, null),

-- ---- Beverages -------------------------------------------------------------
('Lassi (Sweet)',                 null,    250, '250ml (1 glass)',               180,  6.0,  28.0, 5.0,  0.0, 'beverage',  'Sweet curd lassi, full-fat dahi + sugar', false, null),
('Real Mix Fruit Juice',          'Real',  200, '200ml',                         115,  0.5,  27.0, 0.0,  0.5, 'beverage',  'Real Fruit Power Mixed Fruit; per label ~57 kcal/100ml', false, null),
('Mango Shake',                   null,    250, '250ml (1 glass)',               220,  5.0,  38.0, 5.0,  1.5, 'beverage',  'Full-fat milk + mango + sugar, blended', false, null),
('Banana Shake',                  null,    250, '250ml (1 glass)',               185,  5.0,  33.0, 4.0,  1.5, 'beverage',  'Full-fat milk + banana + sugar; smaller glass than the 300ml row', false, null);
