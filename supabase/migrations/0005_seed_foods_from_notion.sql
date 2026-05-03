-- Imports Pratyush's Notion food library (logged since 2026-03-03).
-- 80 foods, broken out as individual components per his rule:
--   "2 PB toast + 1 cup tea" -> 2 separate rows (1 PB toast, 1 cup tea).
--
-- Also adds two metadata columns to `foods`:
--   category — short bucket (grain, dal, dairy, vegetable, snack, ...)
--   notes    — free-text disambiguation
--
-- All rows inserted as shared library foods (created_by IS NULL).
-- Run AFTER 0001-0004.

-- ============================================================================
-- Schema additions
-- ============================================================================
alter table foods add column if not exists category text;
alter table foods add column if not exists notes text;
create index if not exists foods_category_idx on foods (category);

-- ============================================================================
-- Insert the library
-- Columns: name, brand, serving_size_g, serving_description,
--          calories, protein_g, carbs_g, fat_g, fiber_g,
--          iron_mg, calcium_mg, b12_mcg, zinc_mg,
--          category, notes, is_custom, created_by
-- ============================================================================
insert into foods (
  name, brand, serving_size_g, serving_description,
  calories, protein_g, carbs_g, fat_g, fiber_g,
  iron_mg, calcium_mg, b12_mcg, zinc_mg,
  category, notes, is_custom, created_by
) values

-- ---- Grains ---------------------------------------------------------------
('Wheat Roti (Plain)',                                null, 30,  '1 piece',                       80,    3.0,  15.0, 1.0,  1.0,   1.0,  18,  0,    0.7, 'grain', 'Standard home-made tawa roti ~30g atta', false, null),
('Aloo Paratha',                                      null, 130, '1 piece',                       210,   5.0,  30.0, 8.0,  2.5,   1.5,  30,  0,    0.8, 'grain', 'Stuffed with spiced potato filling', false, null),
('Paneer Paratha',                                    null, 130, '1 piece',                       245,   9.0,  28.0, 11.0, 2.0,   1.5,  150, 0.4,  1.2, 'grain', 'Stuffed with paneer filling', false, null),
('Rumali Roti',                                       null, 40,  '1 piece',                       110,   3.0,  22.0, 1.0,  1.0,   1.2,  20,  0,    0.7, 'grain', 'Thin restaurant-style rumali roti', false, null),
('White Bread',                                       null, 25,  '1 slice',                       65,    2.0,  12.0, 0.8,  0.5,   0.7,  35,  0,    0.3, 'grain', 'Standard white bread slice', false, null),
('Brown Bread',                                       null, 30,  '1 slice',                       70,    3.0,  13.0, 0.5,  1.5,   0.9,  40,  0,    0.5, 'grain', 'Standard brown bread slice', false, null),
('Multigrain Bread',                                  null, 30,  '1 slice',                       75,    3.0,  13.0, 1.5,  2.0,   1.0,  40,  0,    0.6, 'grain', 'Multigrain/7-grain bread slice', false, null),
('Cooked White Rice',                                 null, 200, '1 plate (~200g)',               260,   5.0,  56.0, 0.5,  1.0,   0.4,  20,  0,    1.0, 'grain', 'Plain cooked rice; 1 plate = approx 200g', false, null),
('Cooked White Rice',                                 null, 150, '1 katori (~150g)',              195,   4.0,  42.0, 0.4,  0.8,   0.3,  15,  0,    0.7, 'grain', 'Plain cooked rice; 1 katori = approx 150g', false, null),
('Poha (Cooked)',                                     null, 150, '1 plate',                       290,   6.0,  52.0, 6.0,  3.0,   2.0,  15,  0,    1.0, 'grain', 'Cooked flattened rice with tempering; from Notion entry', false, null),
('Namkeen Dalia',                                     null, 200, '1 plate',                       240,   7.0,  44.0, 5.0,  5.0,   2.5,  30,  0,    1.5, 'grain', 'Savory broken wheat porridge; cooked weight ~200g', false, null),
('Oats Cheela',                                       null, 60,  '1 piece',                       120,   5.0,  18.0, 3.0,  2.0,   1.5,  20,  0,    1.0, 'grain', 'Oats-based savory pancake', false, null),
('Pintola High Protein Oats Chocolate',               null, 50,  '50g dry',                       196,   12.5, 27.3, 4.0,  4.8,   1.4,  35,  0,    1.0, 'grain', 'Per label: 50g dry. From saved food data.', false, null),
('Pintola High Protein Oats Chocolate (with milk)',   null, 300, '50g oats + 250ml milk',         352,   20.7, 39.3, 13.0, 4.8,   1.5,  340, 1.0,  2.0, 'grain', '50g oats + 250ml full-fat cow milk. From saved food data.', false, null),

-- ---- Dals / Legumes -------------------------------------------------------
('Arhar Dal (Cooked)',                                null, 150, '1 katori',                      160,   10.0, 27.0, 1.0,  5.0,   2.5,  30,  0,    1.5, 'dal', 'Toor/arhar dal cooked; 1 katori ~150g', false, null),
('Masoor Dal (Cooked / Fried)',                       null, 150, '1 katori',                      180,   11.0, 28.0, 3.0,  5.0,   3.0,  30,  0,    1.7, 'dal', 'Fried masoor dal cooked; 1 katori ~150g. From Notion entry.', false, null),
('Moong Dal (Cooked)',                                null, 150, '1 katori',                      140,   9.0,  24.0, 0.5,  4.0,   2.0,  25,  0,    1.2, 'dal', 'Plain moong dal cooked', false, null),
('Chana (Boiled)',                                    null, 100, '1 katori',                      164,   9.0,  27.0, 3.0,  8.0,   2.9,  50,  0,    1.5, 'dal', 'Boiled chickpeas/white chana; 1 katori ~100g', false, null),
('Rajma (Cooked)',                                    null, 150, '1 katori',                      180,   12.0, 32.0, 1.0,  8.0,   2.5,  60,  0,    1.4, 'dal', 'Red kidney beans cooked', false, null),
('Moong Dal Sprouts (Raw)',                           null, 100, '1 bowl',                        105,   7.0,  18.0, 0.5,  5.0,   1.4,  25,  0,    0.8, 'dal', 'Raw sprouted moong; 1 bowl ~100g', false, null),

-- ---- Dairy ----------------------------------------------------------------
('Cow Milk Full Fat',                                 null, 250, '250ml (1 glass)',               155,   8.0,  12.0, 9.0,  0.0,   0.1,  300, 1.0,  1.0, 'dairy', 'Full-fat cow milk; standard glass', false, null),
('Cow Milk Full Fat',                                 null, 125, '125ml (half glass)',            78,    4.0,  6.0,  4.5,  0.0,   0.05, 150, 0.5,  0.5, 'dairy', 'Full-fat cow milk; half glass', false, null),
('Paneer',                                            null, 100, '100g',                          265,   18.0, 2.0,  21.0, 0.0,   0.2,  480, 1.1,  2.5, 'dairy', 'Full-fat Indian paneer', false, null),
('Butter',                                            null, 5,   '1 tsp (5g)',                    36,    0.0,  0.0,  4.0,  0.0,   0,    1,   0,    0,   'dairy', 'Salted/unsalted butter; 1 small tsp', false, null),
('Butter',                                            null, 10,  '1 tbsp (10g)',                  72,    0.1,  0.0,  8.0,  0.0,   0,    2,   0,    0,   'dairy', 'Salted/unsalted butter; 1 tablespoon', false, null),
('Ghee',                                              null, 5,   '1 tsp (5g)',                    45,    0.0,  0.0,  5.0,  0.0,   0,    0,   0,    0,   'dairy', 'Pure desi ghee', false, null),
('Blueberry Greek Yogurt',                            null, 85,  '85g',                           80,    5.5,  11.0, 1.6,  0.0,   0,    143, 0.4,  0.5, 'dairy', 'Per label: 80kcal; 5.5g P; 11g C; 1.6g F; 143mg Ca. From Notion notes.', false, null),
('Cheese Slice',                                      null, 20,  '1 slice (20g)',                 70,    4.0,  0.5,  6.0,  0.0,   0,    110, 0.2,  0.6, 'dairy', 'Processed cheese slice', false, null),

-- ---- Supplements ----------------------------------------------------------
('B-Protin Powder',                                   'B-Protin', 30,  '1 scoop (30g)',           115.8, 12.0, 15.6, 0.6,  0.0,   0,    20,  0,    0.3, 'supplement', 'Vanilla/plain B-Protin; per 30g scoop from saved data', false, null),
('B-Protin Powder (with 250ml milk)',                 'B-Protin', 280, '1 scoop + 1 glass milk',  271,   20.0, 27.6, 9.6,  0.0,   0.1,  320, 1.0,  1.3, 'supplement', '30g B-Protin + 250ml full-fat cow milk combined', false, null),
('Supracal Tablet',                                   null, 0,   '1 tablet',                      0,     0.0,  0.0,  0.0,  0.0,   0,    1000, 0,   4.0, 'supplement', 'Calcium Citrate 1000mg + Mg 100mg + Zinc 4mg + Vit D3 200IU; 0 kcal', false, null),
('Medoc-SL B12 Capsule',                              'Medoc-SL', 0, '1 capsule',                 0,     0.0,  0.0,  0.0,  0.0,   0,    0,   1500, 0,   'supplement', 'Methylcobalamin 1500mcg + ALA 100mg + Folic Acid 1.5mg + B6 3mg; 0 kcal', false, null),
('Shilajit',                                          null, 0,   '500mg',                         0,     0.0,  0.0,  0.0,  0.0,   0,    0,   0,    0,   'supplement', 'Shilajit resin/gold; 0 kcal macro contribution', false, null),

-- ---- Beverages ------------------------------------------------------------
('Milk Tea (Chai) Sweet',                             null, 150, '1 cup (~150ml)',                60,    2.0,  9.0,  2.0,  0.0,   0.05, 75,  0.2,  0.2, 'beverage', 'Sweet milk chai with sugar; standard cup', false, null),
('Milk Tea (Chai) Sweet',                             null, 75,  'Half cup (~75ml)',              30,    1.0,  4.5,  1.0,  0.0,   0.02, 38,  0.1,  0.1, 'beverage', 'Sweet milk chai with sugar; half cup', false, null),
('Banana Shake',                                      null, 300, '1 glass (300ml)',               220,   6.0,  40.0, 5.0,  2.0,   0.5,  240, 0.8,  0.9, 'beverage', 'Milk + 1 banana + sugar blended', false, null),
('Mango Juice',                                       null, 250, '250ml',                         120,   1.0,  28.0, 0.0,  1.0,   0.3,  20,  0,    0.1, 'beverage', 'Packaged/fresh mango juice', false, null),
('Cold Drink / Coke',                                 null, 250, '250ml',                         105,   0.0,  27.0, 0.0,  0.0,   0,    5,   0,    0,   'beverage', 'Cola/carbonated soft drink; 250ml', false, null),

-- ---- Fruits ---------------------------------------------------------------
('Banana',                                            null, 120, '1 medium',                      105,   1.3,  27.0, 0.4,  3.0,   0.3,  6,   0,    0.2, 'fruit', '1 medium banana ~120g', false, null),
('Pomegranate Seeds',                                 null, 100, '1 katori (~100g)',              83,    1.7,  19.0, 1.2,  4.0,   0.3,  10,  0,    0.4, 'fruit', 'Pomegranate arils; 1 katori ~100g', false, null),
('Half Pomegranate',                                  null, 100, '~100g arils',                   83,    1.7,  19.0, 1.2,  4.0,   0.3,  10,  0,    0.4, 'fruit', 'Half pomegranate fruit ~100g arils', false, null),
('Grapes',                                            null, 100, '1 katori (~100g)',              69,    0.7,  18.0, 0.2,  0.9,   0.4,  10,  0,    0.1, 'fruit', 'Mixed/green grapes; 1 katori ~100g', false, null),
('Watermelon',                                        null, 300, '1 bowl (~300g)',                90,    1.8,  23.0, 0.5,  1.2,   0.7,  20,  0,    0.3, 'fruit', 'Seedless watermelon; 1 bowl ~300g', false, null),
('Peach',                                             null, 150, '1 medium',                      58,    1.4,  14.0, 0.4,  2.3,   0.4,  10,  0,    0.3, 'fruit', 'Fresh peach; 1 medium ~150g', false, null),

-- ---- Vegetable / Sabzi ----------------------------------------------------
('Paneer Sabzi',                                      null, 150, '1 katori',                      220,   12.0, 10.0, 15.0, 2.0,   1.0,  280, 0.6,  1.6, 'vegetable', 'Home-style paneer curry; 1 katori ~150g', false, null),
('Aloo Sabzi',                                        null, 150, '1 katori',                      180,   3.0,  30.0, 6.0,  3.0,   1.0,  20,  0,    0.5, 'vegetable', 'Home-style potato sabzi; 1 katori ~150g', false, null),
('Kaddu Sabzi (Pumpkin)',                             null, 150, '1 katori',                      120,   2.0,  18.0, 5.0,  3.0,   0.8,  30,  0,    0.4, 'vegetable', 'Home-style pumpkin sabzi', false, null),
('Bhindi Sabzi (Okra)',                               null, 150, '1 katori',                      100,   3.0,  12.0, 5.0,  4.0,   0.7,  90,  0,    0.7, 'vegetable', 'Home-style bhindi/okra sabzi', false, null),
('Matar Mushroom Sabzi',                              null, 150, '1 katori',                      130,   5.0,  15.0, 6.0,  4.0,   1.0,  35,  0,    1.2, 'vegetable', 'Peas and mushroom curry', false, null),
('Mushroom Sabzi',                                    null, 150, '1 katori',                      100,   4.0,  8.0,  6.0,  2.0,   0.8,  20,  0,    1.4, 'vegetable', 'Home-style mushroom sabzi', false, null),
('Aloo Baingan Sabzi',                                null, 150, '1 katori',                      150,   3.0,  22.0, 6.0,  4.0,   0.9,  30,  0,    0.5, 'vegetable', 'Potato and eggplant sabzi', false, null),
('Aloo Badi Sabzi',                                   null, 150, '1 katori',                      170,   5.0,  25.0, 6.0,  3.0,   1.5,  40,  0,    0.8, 'vegetable', 'Potato and badi/wadi sabzi', false, null),
('Paneer Butter Masala',                              null, 200, '1 katori',                      280,   14.0, 12.0, 20.0, 2.0,   1.5,  300, 0.8,  1.8, 'vegetable', 'Restaurant-style paneer butter masala; 1 katori ~200g', false, null),
('Chilli Paneer',                                     null, 150, '1 katori',                      250,   15.0, 18.0, 14.0, 2.0,   1.3,  280, 0.7,  1.8, 'vegetable', 'Indo-Chinese style chilli paneer', false, null),
('Chilli Mushroom',                                   null, 150, '1 katori',                      180,   5.0,  20.0, 9.0,  3.0,   0.9,  25,  0,    1.3, 'vegetable', 'Indo-Chinese style chilli mushroom', false, null),
('White Sauce Pasta',                                 null, 150, '1 katori',                      280,   8.0,  34.0, 12.0, 2.0,   1.0,  120, 0.4,  0.9, 'vegetable', 'Bechamel pasta; 1 katori ~150g', false, null),
('Cucumber',                                          null, 100, '1 bowl / 1 katori (~100g)',     16,    0.7,  3.6,  0.1,  0.5,   0.3,  16,  0,    0.2, 'vegetable', 'Fresh cucumber; raw', false, null),
('White Radish (Mooli)',                              null, 100, '100g',                          18,    0.6,  3.4,  0.1,  1.6,   0.3,  25,  0,    0.3, 'vegetable', 'Raw white radish', false, null),

-- ---- Snacks ---------------------------------------------------------------
('Peanuts (Raw)',                                     null, 30,  '1 handful (~30g)',              170,   7.0,  5.0,  14.0, 2.0,   0.7,  30,  0,    1.0, 'snack', 'Raw/roasted peanuts; 1 handful ~30g', false, null),
('Crispy Corn',                                       null, 30,  '1 katori (~30g)',               125,   2.0,  22.0, 4.0,  1.0,   0.4,  5,   0,    0.3, 'snack', 'Flavoured crispy corn snack', false, null),
('Osmania Biscuit',                                   null, 15,  '1 piece (~15g)',                75,    1.0,  9.0,  4.0,  0.2,   0.2,  10,  0,    0.1, 'snack', 'Hyderabadi Osmania biscuit', false, null),
('Doritos',                                           null, 10,  '3 chips (~10g)',                50,    0.7,  6.0,  2.5,  0.5,   0.1,  10,  0,    0.1, 'snack', 'Doritos tortilla chips; 3 chips', false, null),
('Coconut Cookie (Homemade)',                         null, 20,  '1 piece (~20g)',                90,    1.0,  12.0, 4.0,  0.5,   0.3,  10,  0,    0.2, 'snack', 'Homemade coconut cookie; ~20g', false, null),
('Peanut Butter',                                     null, 16,  '1 tbsp (~16g)',                 95,    4.0,  3.0,  8.0,  1.0,   0.4,  8,   0,    0.5, 'snack', 'Standard peanut butter; 1 tablespoon', false, null),
('Besan Ladoo',                                       null, 40,  '1 piece (~40g)',                190,   4.0,  26.0, 8.0,  2.0,   1.5,  20,  0,    0.8, 'snack', 'Home-made chickpea flour ladoo', false, null),
('Dates Barfi (Dry Fruit)',                           null, 30,  '1 piece (~30g)',                120,   2.0,  22.0, 4.0,  2.0,   0.8,  15,  0,    0.3, 'snack', 'Dates and dry fruit barfi; 1 piece', false, null),
('Papad (Unfried)',                                   null, 10,  '1 piece (~10g)',                45,    2.0,  7.0,  1.0,  1.0,   0.3,  5,   0,    0.2, 'snack', 'Thin urad dal papad; unfried', false, null),
('Fried Papad',                                       null, 20,  '1 handful (~20g)',              100,   3.0,  13.0, 5.0,  1.5,   0.5,  10,  0,    0.4, 'snack', 'Deep fried papad; 1 handful', false, null),
('Chana Chaat',                                       null, 150, '1 bowl (~150g)',                200,   10.0, 32.0, 4.0,  8.0,   3.0,  60,  0,    1.6, 'snack', 'Boiled chana with cucumber + tomato + spices', false, null),
('Paneer Sandwich (Multigrain)',                      null, 120, '1 sandwich (2 slices + filling)', 250, 14.0, 24.0, 11.0, 3.0,   1.2,  220, 0.4,  1.4, 'snack', '2 multigrain bread slices with paneer filling', false, null),
('Aloo Butter Sandwich',                              null, 120, '1 sandwich (2 slices)',         260,   6.0,  36.0, 10.0, 2.5,   1.2,  90,  0,    0.7, 'snack', '2 bread slices with aloo filling + butter', false, null),
('Grilled Sandwich',                                  null, 130, '1 sandwich',                    280,   10.0, 32.0, 12.0, 3.0,   1.4,  150, 0.3,  1.0, 'snack', 'Grilled veg/paneer sandwich', false, null),
('Kachori',                                           null, 60,  '1 piece (~60g)',                230,   5.0,  28.0, 11.0, 2.0,   1.5,  20,  0,    0.7, 'snack', 'Fried stuffed pastry; dal or aloo filling', false, null),
('Pizza Slice (Cheese Burst Veg)',                    null, 130, '1 medium slice',                290,   11.0, 34.0, 12.0, 2.0,   1.6,  200, 0.4,  1.4, 'snack', 'Medium cheese burst veg pizza slice', false, null),
('Momo (Veg Steamed)',                                null, 25,  '1 piece (~25g)',                45,    2.0,  7.0,  1.0,  0.5,   0.2,  10,  0,    0.2, 'snack', '1 veg steamed momo', false, null),
('Peanut Butter Toast (with banana)',                 null, 90,  '1 slice bread + PB + half banana', 210, 5.5, 32.0, 7.0,  3.0,   1.0,  35,  0,    0.7, 'snack', '1 toast + 1 tbsp PB + half banana; combined', false, null),
('Bread with Butter',                                 null, 35,  '1 slice + butter',              101,   2.0,  12.0, 4.8,  0.5,   0.7,  37,  0,    0.3, 'snack', '1 white/brown bread slice + 1 tsp butter', false, null),

-- ---- Condiments ----------------------------------------------------------
('Jam',                                               null, 20,  '1 tbsp (~20g)',                 55,    0.1,  14.0, 0.1,  0.3,   0.1,  3,   0,    0,   'condiment', 'Mixed fruit / strawberry jam', false, null),
('Mango Pickle',                                      null, 10,  '1 tsp (~10g)',                  25,    0.3,  2.0,  2.0,  0.5,   0.3,  5,   0,    0.1, 'condiment', 'Oil-based mango pickle (aam ka achar)', false, null),

-- ---- Other ---------------------------------------------------------------
('Prasad (Aata + Sugar + Ghee)',                      null, 50,  '1 handful (~50g)',              220,   3.0,  32.0, 9.0,  1.0,   1.0,  15,  0,    0.5, 'other', 'Traditional halwa-style prasad; 1 small handful', false, null);

-- ============================================================================
-- Dedupe with the original 0002 seed.
-- The new CSV supersedes the original 15-item seed for overlapping items.
-- We only delete entries that have NO meals referenced (avoids breaking
-- history; foods.food_id has on-delete-restrict from meals).
-- ============================================================================
delete from foods f
where f.created_by is null
  and f.is_custom = false
  and f.created_at < (now() - interval '1 minute') -- belt-and-braces: don't touch our just-inserted rows
  and f.name in (
    'Pintola High Protein Oats — Chocolate',
    'Pintola Oats + 250ml cow milk',
    'B-Protin powder',
    'B-Protin + 250ml cow milk',
    'Cow milk',
    'Banana (medium)',
    'Chai (with milk + sugar)',
    'Kachori (medium)',
    'Supracal',
    'B12 capsule',
    'Shilajit'
  )
  and not exists (select 1 from meals where meals.food_id = f.id);
