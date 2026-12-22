-- Starter directory only. No prices, inventory or commission tags. Amazon is an unpublished draft.
-- Match by business keys so existing category and retailer IDs need not start at 1.
INSERT INTO curated_products
    (category_id, retailer_id, slug, title, brand_name, age_stage_tag, summary, external_url,
     affiliate_tagged, featured, active, created_at, updated_at)
SELECT c.id, r.id, 'cotton-rompers-duo', 'Printed cotton rompers · pair', 'Mothercare', 'Baby',
       'Two printed rompers for the everyday rotation. Compare the waist measurements and fastenings on the size chart before ordering.',
       'https://www.myntra.com/rompers/mothercare/mothercare-infants-pack-of-2-printed-pure-cotton-rompers/36430159/buy',
       FALSE, TRUE, TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)
FROM product_categories c CROSS JOIN retailers r
LEFT JOIN curated_products prior ON prior.slug = 'cotton-rompers-duo'
WHERE c.slug = 'clothing-comfort' AND r.code = 'MYNTRA' AND prior.id IS NULL;

INSERT INTO curated_products
    (category_id, retailer_id, slug, title, brand_name, age_stage_tag, summary, external_url,
     affiliate_tagged, featured, active, created_at, updated_at)
SELECT c.id, r.id, 'pocket-board-books', 'Pocket board books · set of 10', 'Babyhug', 'Early learning',
       'A little library to explore together, one picture at a time. Check the language and suggested age on the retailer page.',
       'https://www.firstcry.com/babyhug/babyhug-pocket-board-book-set-of-10-english/8138198/product-detail',
       FALSE, TRUE, TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)
FROM product_categories c CROSS JOIN retailers r
LEFT JOIN curated_products prior ON prior.slug = 'pocket-board-books'
WHERE c.slug = 'developmental-toys' AND r.code = 'FIRSTCRY' AND prior.id IS NULL;

INSERT INTO curated_products
    (category_id, retailer_id, slug, title, brand_name, age_stage_tag, summary, external_url,
     affiliate_tagged, featured, active, created_at, updated_at)
SELECT c.id, r.id, 'blue-folding-bib', 'Foldable bib in blue', 'Babyhug', 'Baby',
       'A folding bib for the changing bag. Check the neck fastening and folded dimensions on the product page.',
       'https://www.firstcry.com/babyhug/babyhug-foldable-bib-blue/9290447/product-detail',
       FALSE, TRUE, TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)
FROM product_categories c CROSS JOIN retailers r
LEFT JOIN curated_products prior ON prior.slug = 'blue-folding-bib'
WHERE c.slug = 'feeding-nursing' AND r.code = 'FIRSTCRY' AND prior.id IS NULL;

INSERT INTO curated_products
    (category_id, retailer_id, slug, title, brand_name, age_stage_tag, summary, external_url,
     affiliate_tagged, featured, active, created_at, updated_at)
SELECT c.id, r.id, 'everyday-wipes', 'Baby wipes · 80 pack', 'Apollo Essentials', 'Family',
       'A larger pack for the changing station. Review the ingredient list and pack format on the retailer page.',
       'https://www.apollopharmacy.in/otc/ap-essentials-baby-wipes-80-s',
       FALSE, FALSE, TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)
FROM product_categories c CROSS JOIN retailers r
LEFT JOIN curated_products prior ON prior.slug = 'everyday-wipes'
WHERE c.slug = 'baby-care-hygiene' AND r.code = 'APOLLO_PHARMACY' AND prior.id IS NULL;

INSERT INTO curated_products
    (category_id, retailer_id, slug, title, brand_name, age_stage_tag, summary, external_url,
     affiliate_tagged, featured, active, created_at, updated_at)
SELECT c.id, r.id, 'jungle-crib-sheets', 'Jungle print cotton sheets · pair', 'Babyhug', 'Family',
       'A jungle print for the nursery linen shelf. Check the sheet dimensions and fit against your own mattress.',
       'https://www.firstcry.com/babyhug/babyhug-premium-cotton-flat-crib-sheets-set-of-2-jungle-safari-theme/3026971/product-detail',
       FALSE, FALSE, TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)
FROM product_categories c CROSS JOIN retailers r
LEFT JOIN curated_products prior ON prior.slug = 'jungle-crib-sheets'
WHERE c.slug = 'nursery-sleep' AND r.code = 'FIRSTCRY' AND prior.id IS NULL;

INSERT INTO curated_products
    (category_id, retailer_id, slug, title, brand_name, age_stage_tag, summary, external_url,
     affiliate_tagged, featured, active, created_at, updated_at)
SELECT c.id, r.id, 'printed-bibs-duo', 'Printed cotton bibs · pair', 'Pantaloons Baby', 'Baby',
       'Keep a spare handy between washes. See the retailer listing for the pattern, size and care instructions.',
       'https://www.myntra.com/bibs/pantaloonsbaby/pantaloons-baby-boys-pack-of-2-printed-cotton-bibs/29227786/buy',
       FALSE, FALSE, TRUE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)
FROM product_categories c CROSS JOIN retailers r
LEFT JOIN curated_products prior ON prior.slug = 'printed-bibs-duo'
WHERE c.slug = 'feeding-nursing' AND r.code = 'MYNTRA' AND prior.id IS NULL;

INSERT INTO curated_products
    (category_id, retailer_id, slug, title, brand_name, age_stage_tag, summary, external_url,
     affiliate_tagged, featured, active, created_at, updated_at)
SELECT c.id, r.id, 'first-library-books', 'My First Library · box set', NULL, 'Early learning',
       'A box of board books to read together. Check the edition, language and included titles on the product page.',
       'https://www.amazon.in/My-First-Library-Boxset-Board/dp/9387779262',
       FALSE, FALSE, FALSE, CURRENT_TIMESTAMP(6), CURRENT_TIMESTAMP(6)
FROM product_categories c CROSS JOIN retailers r
LEFT JOIN curated_products prior ON prior.slug = 'first-library-books'
WHERE c.slug = 'developmental-toys' AND r.code = 'AMAZON_IN' AND prior.id IS NULL;
