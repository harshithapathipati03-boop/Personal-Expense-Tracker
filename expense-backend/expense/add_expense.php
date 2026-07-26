<?php

header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once "../db.php";

$user_id = intval($_POST["user_id"] ?? 0);
$category = trim($_POST["category"] ?? "");
$amount = floatval($_POST["amount"] ?? 0);
$date = trim($_POST["date"] ?? "");

if ($user_id <= 0 || $category === "" || $amount <= 0 || $date === "") {
    echo json_encode([
        "success" => false,
        "message" => "All fields are required"
    ]);
    exit;
}

$stmt = $conn->prepare(
    "INSERT INTO expenses (user_id, category, amount, date)
     VALUES (?, ?, ?, ?)"
);

if (!$stmt) {
    echo json_encode([
        "success" => false,
        "message" => "Database query preparation failed",
        "error" => $conn->error
    ]);
    exit;
}

$stmt->bind_param(
    "isds",
    $user_id,
    $category,
    $amount,
    $date
);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Expense added successfully",
        "id" => $stmt->insert_id
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Failed to add expense",
        "error" => $stmt->error
    ]);
}

$stmt->close();
$conn->close();

?>