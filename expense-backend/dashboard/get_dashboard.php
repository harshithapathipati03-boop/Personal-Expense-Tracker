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
        "message" => "Invalid user ID"
    ]);
    exit;
}


/* =========================================================
   1. TOTAL INCOME
========================================================= */

$totalIncome = 0;

$stmt = $conn->prepare(
    "SELECT COALESCE(SUM(amount), 0) AS total
     FROM income
     WHERE user_id = ?"
);

$stmt->bind_param("i", $user_id);
$stmt->execute();

$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    $totalIncome = (float)$row["total"];
}

$stmt->close();


/* =========================================================
   2. TOTAL EXPENSE
========================================================= */

$totalExpense = 0;

$stmt = $conn->prepare(
    "SELECT COALESCE(SUM(amount), 0) AS total
     FROM expenses
     WHERE user_id = ?"
);

$stmt->bind_param("i", $user_id);
$stmt->execute();

$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    $totalExpense = (float)$row["total"];
}

$stmt->close();


/* =========================================================
   3. BALANCE
========================================================= */

$balance = $totalIncome - $totalExpense;


/* =========================================================
   4. RECENT TRANSACTIONS
========================================================= */

$transactions = [];

$stmt = $conn->prepare(
    "SELECT *
     FROM (
        SELECT
            id,
            source AS title,
            amount,
            date,
            'income' AS type
        FROM income
        WHERE user_id = ?

        UNION ALL

        SELECT
            id,
            category AS title,
            amount,
            date,
            'expense' AS type
        FROM expenses
        WHERE user_id = ?
     ) AS all_transactions
     ORDER BY date DESC, id DESC
     LIMIT 10"
);

$stmt->bind_param("ii", $user_id, $user_id);
$stmt->execute();

$result = $stmt->get_result();

while ($row = $result->fetch_assoc()) {

    $transactions[] = [
        "id" => (int)$row["id"],
        "title" => $row["title"],
        "amount" => (float)$row["amount"],
        "date" => $row["date"],
        "type" => $row["type"]
    ];
}

$stmt->close();


/* =========================================================
   5. LAST 30 DAYS EXPENSE CHART
========================================================= */

$expenseChart = [];

$stmt = $conn->prepare(
    "SELECT
        date,
        SUM(amount) AS total
     FROM expenses
     WHERE user_id = ?
       AND date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
     GROUP BY date
     ORDER BY date ASC"
);

$stmt->bind_param("i", $user_id);
$stmt->execute();

$result = $stmt->get_result();

while ($row = $result->fetch_assoc()) {

    $expenseChart[] = [
        "date" => $row["date"],
        "total" => (float)$row["total"]
    ];
}

$stmt->close();


/* =========================================================
   6. LAST 60 DAYS INCOME CHART
========================================================= */

$incomeChart = [];

$stmt = $conn->prepare(
    "SELECT
        source,
        SUM(amount) AS total
     FROM income
     WHERE user_id = ?
       AND date >= DATE_SUB(CURDATE(), INTERVAL 60 DAY)
     GROUP BY source
     ORDER BY total DESC"
);

$stmt->bind_param("i", $user_id);
$stmt->execute();

$result = $stmt->get_result();

while ($row = $result->fetch_assoc()) {

    $incomeChart[] = [
        "source" => $row["source"],
        "total" => (float)$row["total"]
    ];
}

$stmt->close();


/* =========================================================
   7. FINAL RESPONSE
========================================================= */

echo json_encode([
    "success" => true,

    "balance" => $balance,

    "total_income" => $totalIncome,

    "total_expense" => $totalExpense,

    "transactions" => $transactions,

    "expenseChart" => $expenseChart,

    "incomeChart" => $incomeChart
]);

$conn->close();

?>