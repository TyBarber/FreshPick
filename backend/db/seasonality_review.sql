UPDATE produce_seasons ps
SET notes = CASE
  WHEN p.slug = 'strawberries' AND ps.region_id = 'west' THEN
    'Reviewed against USDA ERS Fruit and Tree Nuts Outlook (March 2025): California accounts for about 90 percent of U.S. strawberry production and shipments peak in May or June. Current West window kept as curated because the app models a broad region rather than a single State.'
  WHEN p.slug = 'strawberries' AND ps.region_id = 'southeast' THEN
    'Reviewed against USDA ERS Fruit and Tree Nuts Outlook (March 2025): Florida strawberries are produced in winter and spring with shipments typically peaking in February. Current Southeast window likely starts too late and should be revised in a later pass.'
  WHEN p.slug = 'apples' THEN
    'Reviewed against USDA ERS Fruit and Tree Nuts Outlook (September 2025): new crop apple harvest starts in August and continues through October. Current regional window remains curated because the app uses broad multi-State regions.'
  WHEN p.slug = 'peaches' AND ps.region_id = 'southeast' THEN
    'Reviewed against USDA ERS Fruit and Tree Nuts Outlook (September 2025): Southeast peach harvest was finished by the end of August in South Carolina and Georgia. Current Southeast window is directionally consistent but remains curated at the region level.'
  WHEN p.slug = 'peaches' THEN
    'Reviewed against USDA ERS peach outlook material. Current regional window remains curated because the source evidence reviewed so far is strongest for Southeast production, not every app region.'
  WHEN p.slug = 'broccoli' THEN
    'Reviewed against USDA ERS Vegetables and Melons Outlook (April 2002), which shows broccoli harvested area across winter, spring, summer, and fall seasons. Current region windows remain curated because the source is historical and not app-region specific.'
  WHEN p.slug = 'tomatoes' THEN
    'Reviewed against USDA ERS historical vegetable outlook materials showing tomatoes as a multi-season crop and against USDA NASS regional vegetable summaries. Current region windows remain curated pending more precise State-level timing review.'
  WHEN p.slug = 'sweet-corn' THEN
    'Reviewed against USDA ERS Vegetables and Melons Outlook (April 2002), which shows sweet corn across winter, spring, summer, and fall harvested seasons. Current region windows remain curated because the source is historical and not app-region specific.'
  ELSE ps.notes
END,
updated_at = NOW()
FROM produce p
WHERE ps.produce_id = p.id
  AND p.slug IN ('strawberries', 'apples', 'peaches', 'broccoli', 'tomatoes', 'sweet-corn');
