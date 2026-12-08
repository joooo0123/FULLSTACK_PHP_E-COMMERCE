USE lark_store;

ALTER TABLE products
  ADD COLUMN image_path VARCHAR(255) NOT NULL DEFAULT '';

UPDATE products
SET image_path = CASE id
  WHEN 'oak-lounge' THEN 'assets/products/furniture-1.jpg'
  WHEN 'linen-cover' THEN 'assets/products/textiles-1.jpg'
  WHEN 'pourer' THEN 'assets/products/ceramics-1.jpg'
  WHEN 'arc-lamp' THEN 'assets/products/lighting-1.jpg'
  WHEN 'wool-throw' THEN 'assets/products/textiles-2.jpg'
  WHEN 'bowl-set' THEN 'assets/products/ceramics-2.jpg'
  WHEN 'side-table' THEN 'assets/products/furniture-2.jpg'
  WHEN 'task-light' THEN 'assets/products/lighting-2.jpg'
  WHEN 'tote' THEN 'assets/products/accessories-1.jpg'
  WHEN 'tray' THEN 'assets/products/accessories-2.jpg'
  WHEN 'bench' THEN 'assets/products/furniture-3.jpg'
  WHEN 'globe' THEN 'assets/products/lighting-3.jpg'
  ELSE image_path
END
WHERE id IN (
  'oak-lounge', 'linen-cover', 'pourer', 'arc-lamp', 'wool-throw', 'bowl-set',
  'side-table', 'task-light', 'tote', 'tray', 'bench', 'globe'
);

UPDATE products
SET active = 0
WHERE id LIKE 'home-piece-%';
