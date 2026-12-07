<?php
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
$conn = new mysqli(getenv('DB_HOST'), getenv('DB_USER'), getenv('DB_PASS'), getenv('DB_NAME'));

$result = $conn->query("SELECT id, nom, email FROM alumnes ORDER BY id");

echo "<h1>Alumnes</h1><ul>";
while ($row = $result->fetch_assoc()) {
    echo "<li>" . $row['id'] . ": " . htmlspecialchars($row['nom'])
       . " (" . htmlspecialchars($row['email']) . ")</li>";
}
echo "</ul>";