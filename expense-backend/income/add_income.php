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
$source = trim($_POST["source"] ?? "");
$amount = floatval($_POST["amount"] ?? 0);
$date = trim($_POST["date"] ?? "");

if ($user_id <= 0 || $source === "" || $amount <= 0 || $date === "") {

    echo json_encode([
        "success" => false,
        "message" => "All fields are required"
    ]);

    exit;
}

$stmt = $conn->prepare(
    "INSERT INTO income (user_id, source, amount, date)
     VALUES (?, ?, ?, ?)"
);

$stmt->bind_param(
    "isds",
    $user_id,
    $source,
    $amount,
    $date
);

if ($stmt->execute()) {

    echo json_encode([
        "success" => true,
        "message" => "Income added successfully",
        "id" => $stmt->insert_id
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => "Failed to add income",
        "error" => $stmt->error
    ]);
}

$stmt->close();
$conn->close();

?>