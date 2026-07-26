<?php

header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once "../db.php";

$id = intval($_POST["id"] ?? 0);
$user_id = intval($_POST["user_id"] ?? 0);

if ($id <= 0 || $user_id <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid expense ID or user ID"
    ]);
    exit;
}

$stmt = $conn->prepare(
    "DELETE FROM expenses
     WHERE id = ? AND user_id = ?"
);

if (!$stmt) {
    echo json_encode([
        "success" => false,
        "message" => "Database query preparation failed",
        "error" => $conn->error
    ]);
    exit;
}

$stmt->bind_param("ii", $id, $user_id);

if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        echo json_encode([
            "success" => true,
            "message" => "Expense deleted successfully"
        ]);
    } else {
        echo json_encode([
            "success" => false,
            "message" => "Expense not found"
        ]);
    }
} else {
    echo json_encode([
        "success" => false,
        "message" => "Failed to delete expense",
        "error" => $stmt->error
    ]);
}

$stmt->close();
$conn->close();

?>