<?php
require_once __DIR__ . '/db.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

try {
    $where = ['active = 1'];
    $parameters = [];
    $category = trim((string) ($_GET['cat'] ?? 'all'));
    $query = trim((string) ($_GET['q'] ?? ''));
    $sortOptions = [
        'featured' => 'sort_order, id',
        'price-asc' => 'price ASC, sort_order, id',
        'price-desc' => 'price DESC, sort_order, id',
        'name' => 'name ASC, id',
    ];
    $sort = (string) ($_GET['sort'] ?? 'featured');
    $orderBy = $sortOptions[$sort] ?? $sortOptions['featured'];

    if ($category !== '' && $category !== 'all') {
        $where[] = 'category_slug = ?';
        $parameters[] = $category;
    }
    if ($query !== '') {
        $where[] = '(name LIKE ? OR blurb LIKE ? OR category_slug LIKE ?)';
        $search = '%' . $query . '%';
        array_push($parameters, $search, $search, $search);
    }
    $whereSql = implode(' AND ', $where);
    $pagination = null;

    if (isset($_GET['page'])) {
        $totalQuery = $pdo->prepare("SELECT COUNT(*) FROM products WHERE {$whereSql}");
        $totalQuery->execute($parameters);
        $total = (int) $totalQuery->fetchColumn();
        $pageSize = 9;
        $pageCount = max(1, (int) ceil($total / $pageSize));
        $page = max(1, (int) $_GET['page']);
        $page = min($page, $pageCount);
        $offset = ($page - 1) * $pageSize;
        $statement = $pdo->prepare(
            "SELECT id, name, price, category_slug AS cat, badge, shape, blurb, description, specs, image_path AS image
             FROM products
             WHERE {$whereSql}
             ORDER BY {$orderBy}
             LIMIT {$pageSize} OFFSET {$offset}"
        );
        $statement->execute($parameters);
        $products = $statement->fetchAll();
        $pagination = [
            'page' => $page,
            'pageSize' => $pageSize,
            'total' => $total,
            'pageCount' => $pageCount,
        ];
    } else {
        $statement = $pdo->prepare(
            "SELECT id, name, price, category_slug AS cat, badge, shape, blurb, description, specs, image_path AS image
             FROM products
             WHERE {$whereSql}
             ORDER BY {$orderBy}"
        );
        $statement->execute($parameters);
        $products = $statement->fetchAll();
    }

    foreach ($products as &$product) {
        $product['price'] = (float) $product['price'];
        $product['specs'] = json_decode($product['specs'], true);
        if (!is_array($product['specs'])) {
            throw new UnexpectedValueException('A product has invalid specs JSON.');
        }
    }
    unset($product);

    $response = ['products' => $products];
    if ($pagination !== null) {
        $response['pagination'] = $pagination;
    }
    echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
} catch (PDOException $error) {
    error_log($error->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Unable to load products from the database.']);
} catch (UnexpectedValueException $error) {
    error_log($error->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Product data is invalid. Please check the database.']);
}
