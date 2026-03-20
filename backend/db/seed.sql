INSERT INTO regions (id, name)
VALUES
  ('northeast', 'Northeast'),
  ('southeast', 'Southeast'),
  ('midwest', 'Midwest'),
  ('southwest', 'Southwest'),
  ('west', 'West')
ON CONFLICT (id) DO NOTHING;

INSERT INTO region_states (region_id, state_code)
VALUES
  ('northeast', 'ME'),
  ('northeast', 'NH'),
  ('northeast', 'VT'),
  ('northeast', 'MA'),
  ('northeast', 'RI'),
  ('northeast', 'CT'),
  ('northeast', 'NY'),
  ('northeast', 'NJ'),
  ('northeast', 'PA'),
  ('southeast', 'DE'),
  ('southeast', 'MD'),
  ('southeast', 'DC'),
  ('southeast', 'VA'),
  ('southeast', 'WV'),
  ('southeast', 'NC'),
  ('southeast', 'SC'),
  ('southeast', 'GA'),
  ('southeast', 'FL'),
  ('southeast', 'KY'),
  ('southeast', 'TN'),
  ('southeast', 'AL'),
  ('southeast', 'MS'),
  ('southeast', 'AR'),
  ('southeast', 'LA'),
  ('midwest', 'OH'),
  ('midwest', 'MI'),
  ('midwest', 'IN'),
  ('midwest', 'IL'),
  ('midwest', 'WI'),
  ('midwest', 'MN'),
  ('midwest', 'IA'),
  ('midwest', 'MO'),
  ('midwest', 'ND'),
  ('midwest', 'SD'),
  ('midwest', 'NE'),
  ('midwest', 'KS'),
  ('southwest', 'TX'),
  ('southwest', 'OK'),
  ('southwest', 'NM'),
  ('southwest', 'AZ'),
  ('west', 'CO'),
  ('west', 'WY'),
  ('west', 'MT'),
  ('west', 'ID'),
  ('west', 'UT'),
  ('west', 'NV'),
  ('west', 'CA'),
  ('west', 'OR'),
  ('west', 'WA'),
  ('west', 'AK'),
  ('west', 'HI')
ON CONFLICT (region_id, state_code) DO NOTHING;

INSERT INTO produce (
  slug,
  name,
  category,
  short_description,
  image_note,
  storage_tip
)
VALUES
  (
    'strawberries',
    'Strawberries',
    'fruit',
    'Sweet, bright berries that peak in spring and early summer.',
    'Add a strawberry product image later.',
    'Refrigerate unwashed berries and wash only before eating.'
  ),
  (
    'apples',
    'Apples',
    'fruit',
    'Crisp, versatile fruit with a long fall season and excellent storage life.',
    'Add an apple product image later.',
    'Store in the refrigerator crisper drawer for the longest shelf life.'
  ),
  (
    'peaches',
    'Peaches',
    'fruit',
    'Juicy stone fruit that shines in the warmer months.',
    'Add a peach product image later.',
    'Ripen on the counter, then refrigerate once soft.'
  ),
  (
    'tomatoes',
    'Tomatoes',
    'vegetable',
    'Botanically a fruit, but treated as a kitchen vegetable with strong summer flavor.',
    'Add a tomato product image later.',
    'Keep at room temperature until ripe; avoid refrigerating unless very ripe.'
  ),
  (
    'broccoli',
    'Broccoli',
    'vegetable',
    'Cool-season produce with tight florets and a clean, earthy flavor.',
    'Add a broccoli product image later.',
    'Refrigerate in a breathable bag and use within a few days for the best texture.'
  ),
  (
    'sweet-corn',
    'Sweet Corn',
    'vegetable',
    'Peak-summer corn with sugary kernels and quick freshness loss after harvest.',
    'Add a corn product image later.',
    'Refrigerate quickly and cook soon after purchase for the best sweetness.'
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO produce_buy_sources (produce_id, source_label, display_order)
SELECT p.id, source_label, display_order
FROM (
  VALUES
    ('strawberries', 'Farmers market', 1),
    ('strawberries', 'Local grocery store', 2),
    ('strawberries', 'Pick-your-own farm', 3),
    ('apples', 'Orchard', 1),
    ('apples', 'Farm stand', 2),
    ('apples', 'Supermarket', 3),
    ('peaches', 'Farm stand', 1),
    ('peaches', 'Regional grocery chain', 2),
    ('peaches', 'Farmers market', 3),
    ('tomatoes', 'Farmers market', 1),
    ('tomatoes', 'Grocery store', 2),
    ('tomatoes', 'CSA box', 3),
    ('broccoli', 'Supermarket', 1),
    ('broccoli', 'Local farm', 2),
    ('broccoli', 'Produce market', 3),
    ('sweet-corn', 'Roadside stand', 1),
    ('sweet-corn', 'Farmers market', 2),
    ('sweet-corn', 'Supermarket', 3)
) AS source_data(slug, source_label, display_order)
JOIN produce p ON p.slug = source_data.slug
WHERE NOT EXISTS (
  SELECT 1
  FROM produce_buy_sources existing
  WHERE existing.produce_id = p.id
    AND existing.source_label = source_data.source_label
);

INSERT INTO produce_picking_tips (produce_id, tip_text, display_order)
SELECT p.id, tip_text, display_order
FROM (
  VALUES
    ('strawberries', 'Choose berries that are fully red with no white shoulders.', 1),
    ('strawberries', 'Look for fresh green caps and avoid mushy spots.', 2),
    ('strawberries', 'Smell matters: ripe berries usually have a sweet aroma.', 3),
    ('apples', 'Choose firm apples with taut skin and no soft bruises.', 1),
    ('apples', 'Aromatic apples tend to be fresher and more flavorful.', 2),
    ('apples', 'Check around the stem for damage or wrinkling.', 3),
    ('peaches', 'Look for a sweet fragrance and a gentle give near the stem.', 1),
    ('peaches', 'Avoid green undertones because they often signal underripeness.', 2),
    ('peaches', 'Skip peaches with shriveled skin or major bruising.', 3),
    ('tomatoes', 'Pick tomatoes that feel heavy for their size.', 1),
    ('tomatoes', 'Ripe tomatoes should have rich color and a slight give.', 2),
    ('tomatoes', 'Avoid cracked skin and watery soft spots.', 3),
    ('broccoli', 'Look for tight, compact florets with deep green color.', 1),
    ('broccoli', 'Avoid yellowing heads because they are aging out.', 2),
    ('broccoli', 'Stalks should feel firm, not rubbery.', 3),
    ('sweet-corn', 'Check for bright green husks and moist tassels.', 1),
    ('sweet-corn', 'Kernels should feel plump through the husk.', 2),
    ('sweet-corn', 'Avoid dried, brown husks and missing kernel rows.', 3)
) AS tip_data(slug, tip_text, display_order)
JOIN produce p ON p.slug = tip_data.slug
WHERE NOT EXISTS (
  SELECT 1
  FROM produce_picking_tips existing
  WHERE existing.produce_id = p.id
    AND existing.tip_text = tip_data.tip_text
);

INSERT INTO produce_seasons (
  produce_id,
  region_id,
  start_month,
  end_month,
  source_confidence,
  notes
)
SELECT
  p.id,
  season_data.region_id,
  season_data.start_month,
  season_data.end_month,
  'curated',
  'Initial app seed data pending USDA-backed verification.'
FROM (
  VALUES
    ('strawberries', 'northeast', 6, 8),
    ('strawberries', 'southeast', 4, 6),
    ('strawberries', 'midwest', 5, 7),
    ('strawberries', 'southwest', 4, 6),
    ('strawberries', 'west', 4, 8),
    ('apples', 'northeast', 9, 11),
    ('apples', 'southeast', 8, 10),
    ('apples', 'midwest', 9, 11),
    ('apples', 'southwest', 8, 10),
    ('apples', 'west', 8, 11),
    ('peaches', 'northeast', 7, 9),
    ('peaches', 'southeast', 5, 8),
    ('peaches', 'midwest', 7, 9),
    ('peaches', 'southwest', 5, 8),
    ('peaches', 'west', 6, 9),
    ('tomatoes', 'northeast', 7, 9),
    ('tomatoes', 'southeast', 5, 9),
    ('tomatoes', 'midwest', 7, 9),
    ('tomatoes', 'southwest', 5, 9),
    ('tomatoes', 'west', 6, 10),
    ('broccoli', 'northeast', 6, 10),
    ('broccoli', 'southeast', 10, 4),
    ('broccoli', 'midwest', 6, 10),
    ('broccoli', 'southwest', 10, 4),
    ('broccoli', 'west', 9, 5),
    ('sweet-corn', 'northeast', 7, 9),
    ('sweet-corn', 'southeast', 6, 8),
    ('sweet-corn', 'midwest', 7, 9),
    ('sweet-corn', 'southwest', 6, 8),
    ('sweet-corn', 'west', 6, 9)
) AS season_data(slug, region_id, start_month, end_month)
JOIN produce p ON p.slug = season_data.slug
WHERE NOT EXISTS (
  SELECT 1
  FROM produce_seasons existing
  WHERE existing.produce_id = p.id
    AND existing.region_id = season_data.region_id
);

INSERT INTO data_sources (source_name, source_type, notes)
VALUES
  (
    'FreshPick initial editorial seed',
    'manual',
    'Starting dataset used before verified USDA-backed normalization is introduced.'
  ),
  (
    'USDA ERS Fruit and Tree Nuts Data',
    'usda',
    'Official USDA Economic Research Service fruit and tree nuts data hub used to guide future seasonality verification.'
  ),
  (
    'USDA ERS Fruit and Tree Nuts Historical Data',
    'usda',
    'Official USDA Economic Research Service historical fruit and melon datasets used to review harvest timing and season windows.'
  ),
  (
    'USDA ERS Vegetables and Pulses Data',
    'usda',
    'Official USDA Economic Research Service vegetables data hub used to guide future seasonality verification.'
  ),
  (
    'USDA ERS Vegetables and Pulses Historical Data',
    'usda',
    'Official USDA Economic Research Service historical vegetable datasets used to review planting and harvesting timing.'
  )
ON CONFLICT DO NOTHING;

INSERT INTO produce_source_links (produce_id, data_source_id, claim_type, notes)
SELECT
  p.id,
  ds.id,
  claim_type_data.claim_type,
  claim_type_data.notes
FROM produce p
CROSS JOIN (
  VALUES
    ('seasonality', 'Initial region-based season window seeded before USDA verification.'),
    ('picking-tip', 'Editorial produce-selection guidance seeded for MVP.'),
    ('storage-tip', 'Editorial storage guidance seeded for MVP.'),
    ('buy-source', 'General buying-source labels seeded before live store lookup.')
) AS claim_type_data(claim_type, notes)
JOIN data_sources ds
  ON ds.source_name = 'FreshPick initial editorial seed'
WHERE NOT EXISTS (
  SELECT 1
  FROM produce_source_links existing
  WHERE existing.produce_id = p.id
    AND existing.data_source_id = ds.id
    AND existing.claim_type = claim_type_data.claim_type
);

INSERT INTO produce_source_links (produce_id, data_source_id, claim_type, notes)
SELECT
  p.id,
  ds.id,
  'seasonality',
  'Fruit seasonality should be reviewed against USDA ERS fruit datasets before being marked verified.'
FROM produce p
JOIN data_sources ds
  ON ds.source_name IN (
    'USDA ERS Fruit and Tree Nuts Data',
    'USDA ERS Fruit and Tree Nuts Historical Data'
  )
WHERE p.category = 'fruit'
  AND NOT EXISTS (
    SELECT 1
    FROM produce_source_links existing
    WHERE existing.produce_id = p.id
      AND existing.data_source_id = ds.id
      AND existing.claim_type = 'seasonality'
  );

INSERT INTO produce_source_links (produce_id, data_source_id, claim_type, notes)
SELECT
  p.id,
  ds.id,
  'seasonality',
  'Vegetable seasonality should be reviewed against USDA ERS vegetable datasets before being marked verified.'
FROM produce p
JOIN data_sources ds
  ON ds.source_name IN (
    'USDA ERS Vegetables and Pulses Data',
    'USDA ERS Vegetables and Pulses Historical Data'
  )
WHERE p.category = 'vegetable'
  AND NOT EXISTS (
    SELECT 1
    FROM produce_source_links existing
    WHERE existing.produce_id = p.id
      AND existing.data_source_id = ds.id
      AND existing.claim_type = 'seasonality'
  );
