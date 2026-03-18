<?php
/**
 * RIVAL CIRCUIT — Database Setup Script
 * Run this once: php/setup_db.php
 * Or open in browser: http://localhost/rival_circuit/php/setup_db.php
 */

define('DB_HOST', 'localhost');
define('DB_NAME', 'rival_circuit');
define('DB_USER', 'root');
define('DB_PASS', '');

try {
    // Create DB if not exists
    $pdo = new PDO('mysql:host=' . DB_HOST . ';charset=utf8mb4', DB_USER, DB_PASS,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `" . DB_NAME . "` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    $pdo->exec("USE `" . DB_NAME . "`");

    $pdo->exec("CREATE TABLE IF NOT EXISTS leaderboard (
        id INT AUTO_INCREMENT PRIMARY KEY,
        player_name VARCHAR(32) NOT NULL,
        character_id VARCHAR(20) NOT NULL,
        rival_points INT DEFAULT 0,
        wins INT DEFAULT 0,
        losses INT DEFAULT 0,
        clash_win_ratio FLOAT DEFAULT 0,
        avg_lap_time FLOAT DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_player (player_name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

    $pdo->exec("CREATE TABLE IF NOT EXISTS replays (
        id INT AUTO_INCREMENT PRIMARY KEY,
        match_id VARCHAR(64) NOT NULL UNIQUE,
        player1 VARCHAR(32),
        player2 VARCHAR(32),
        winner VARCHAR(32),
        char1 VARCHAR(20),
        char2 VARCHAR(20),
        circuit VARCHAR(40),
        duration_seconds INT,
        replay_data JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");

    // Seed leaderboard with sample data
    $pdo->exec("INSERT IGNORE INTO leaderboard (player_name, character_id, rival_points, wins, losses, clash_win_ratio, avg_lap_time) VALUES
        ('ShadowDrift', 'kaito', 2850, 57, 12, 0.78, 42.3),
        ('TacticianX', 'senna', 2640, 52, 18, 0.61, 47.1),
        ('GhostRider00', 'vex', 2410, 48, 20, 0.72, 44.8),
        ('IronForge', 'yuki', 2200, 44, 22, 0.65, 49.2),
        ('WarDog_Rex', 'rex', 1980, 39, 25, 0.80, 45.5)
    ");

    echo "<h2>✓ RIVAL CIRCUIT — Database setup complete!</h2>";
    echo "<p>Database: <strong>" . DB_NAME . "</strong></p>";
    echo "<p>Tables created: <strong>leaderboard, replays</strong></p>";
    echo "<p>Sample data inserted.</p>";
    echo "<p><a href='../index.html'>← Back to app</a></p>";

} catch (PDOException $e) {
    echo "<h2>✗ Setup failed</h2><pre>" . $e->getMessage() . "</pre>";
    echo "<p>Check DB_HOST, DB_USER, DB_PASS in this file.</p>";
}
