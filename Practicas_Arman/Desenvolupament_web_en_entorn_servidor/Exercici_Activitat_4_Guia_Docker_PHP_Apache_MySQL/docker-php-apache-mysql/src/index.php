<?php
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    $conn = new mysqli(getenv('DB_HOST'), getenv('DB_USER'), getenv('DB_PASS'), getenv('DB_NAME'));
    echo "<h1>Connexió correcta a MySQL!</h1>";
    echo "<p>PHP " . PHP_VERSION . " · MySQL " . $conn->server_info . "</p>";
} catch (mysqli_sql_exception $e) {
    echo "<h1>Connexió fallida</h1>";
    echo "<p>" . htmlspecialchars($e->getMessage()) . "</p>";
}

echo '<p><a href="info.php">Veure phpinfo()</a></p>';