<?php

header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once "../db.php";

$user_id = intval($_GET["user_id"] ?? 0);

if ($user_id <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid user ID",
        "data" => []
    ]);
    exit;
}

$transactions = [];


/* =========================
   GET INCOME
========================= */

$stmt = $conn->prepare(
    "SELECT id, source, amount, date
     FROM income
     WHERE user_id = ?"
);

$stmt->bind_param("i", $user_id);
$stmt->execute();

$result = $stmt->get_result();

while ($row = $result->fetch_assoc()) {

    $transactions[] = [
        "id" => "income_" . $row["id"],
        "original_id" => $row["id"],
        "type" => "Income",
        "title" => $row["source"],
        "amount" => (float)$row["amount"],
        "date" => $row["date"]
    ];
}

$stmt->close();


/* =========================
   GET EXPENSES
========================= */

$stmt = $conn->prepare(
    "SELECT id, category, amount, date
     FROM expenses
     WHERE user_id = ?"
);

$stmt->bind_param("i", $user_id);
$stmt->execute();

$result = $stmt->get_result();

while ($row = $result->fetch_assoc()) {

    $transactions[] = [
        "id" => "expense_" . $row["id"],
        "original_id" => $row["id"],
        "type" => "Expense",
        "title" => $row["category"],
        "amount" => (float)$row["amount"],
        "date" => $row["date"]
    ];
}

$stmt->close();


/* =========================
   SORT BY DATE
========================= */

usort($transactions, function ($a, $b) {

    $dateCompare = strcmp($b["date"], $a["date"]);

    if ($dateCompare !== 0) {
        return $dateCompare;
    }

    return strcmp($b["id"], $a["id"]);
});


echo json_encode([
    "success" => true,
    "data" => $transactions
]);

$conn->close();

?>