<?php

header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit;
}

require_once "../db.php";

/* Read JSON sent from React */
$data = json_decode(file_get_contents("php://input"), true);

$email = trim($data["email"] ?? "");
$newPassword = $data["newPassword"] ?? "";

/* Validate input */
if ($email === "" || $newPassword === "") {
    echo json_encode([
        "success" => false,
        "message" => "Email and new password are required"
    ]);
    exit;
}

/* Check whether user exists */
$stmt = $conn->prepare(
    "SELECT id FROM users WHERE email = ?"
);

$stmt->bind_param("s", $email);
$stmt->execute();

$result = $stmt->get_result();

if ($result->num_rows !== 1) {

    echo json_encode([
        "success" => false,
        "message" => "User not found"
    ]);

    $stmt->close();
    $conn->close();
    exit;
}

$stmt->close();

/* Hash new password */
$hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);

/* Update password */
$stmt = $conn->prepare(
    "UPDATE users SET password = ? WHERE email = ?"
);

$stmt->bind_param(
    "ss",
    $hashedPassword,
    $email
);

if ($stmt->execute()) {

    echo json_encode([
        "success" => true,
        "message" => "Password updated successfully"
    ]);

} else {

    echo json_encode([
        "success" => false,
        "message" => "Failed to update password"
    ]);
}

$stmt->close();
$conn->close();

?>