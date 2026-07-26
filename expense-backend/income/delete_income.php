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
        "message" => "Invalid income ID or user ID"
    ]);

    exit;
}

$stmt = $conn->prepare(
    "DELETE FROM income
     WHERE id = ? AND user_id = ?"
);

$stmt->bind_param("ii", $id, $user_id);

if ($stmt->execute()) {

    echo json_encode([
        "success" => true,
        "message" => "Income deleted successfully"
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => "Failed to delete income"
    ]);
}

$stmt->close();
$conn->close();

?>