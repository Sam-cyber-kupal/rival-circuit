<?php
/**
 * RIVAL CIRCUIT — PHP API
 * Handles: game data, leaderboard read/write, replay metadata
 * Requires: PHP 7.4+, MySQL (for leaderboard)
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');

// ── DB CONFIG (update for your server) ──
define('DB_HOST', 'localhost');
define('DB_NAME', 'rival_circuit');
define('DB_USER', 'root');
define('DB_PASS', '');

$action = $_GET['action'] ?? $_POST['action'] ?? '';

switch ($action) {
    case 'gamedata':
        serveGameData();
        break;
    case 'leaderboard':
        getLeaderboard();
        break;
    case 'submit_score':
        submitScore();
        break;
    case 'save_replay':
        saveReplay();
        break;
    case 'get_replays':
        getReplays();
        break;
    default:
        echo json_encode(['error' => 'Unknown action', 'action' => $action]);
}

// ── Serve local JSON as API ──
function serveGameData() {
    $path = __DIR__ . '/../data/gamedata.json';
    if (file_exists($path)) {
        echo file_get_contents($path);
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'gamedata.json not found']);
    }
}

// ── DB Connection ──
function getDB() {
    try {
        $pdo = new PDO(
            'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
            DB_USER, DB_PASS,
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );
        return $pdo;
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'DB connection failed: ' . $e->getMessage()]);
        exit;
    }
}

// ── Create tables if not exist ──
function ensureTables($pdo) {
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
}

// ── GET Leaderboard ──
function getLeaderboard() {
    $pdo = getDB();
    ensureTables($pdo);
    $limit = min((int)($_GET['limit'] ?? 50), 100);
    $stmt = $pdo->prepare(
        "SELECT player_name, character_id, rival_points, wins, losses, clash_win_ratio, avg_lap_time
         FROM leaderboard ORDER BY rival_points DESC LIMIT :lim"
    );
    $stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
    $stmt->execute();
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['leaderboard' => $rows, 'count' => count($rows)]);
}

// ── POST Submit Score ──
function submitScore() {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    if (!$data) $data = $_POST;

    $name  = trim(substr($data['player_name'] ?? 'Player', 0, 32));
    $char  = trim(substr($data['character_id'] ?? 'unknown', 0, 20));
    $pts   = (int)($data['rival_points'] ?? 0);
    $wins  = (int)($data['wins'] ?? 0);
    $loss  = (int)($data['losses'] ?? 0);
    $cwr   = (float)($data['clash_win_ratio'] ?? 0);
    $lap   = (float)($data['avg_lap_time'] ?? 0);

    if (!$name) { echo json_encode(['error' => 'player_name required']); return; }

    $pdo = getDB();
    ensureTables($pdo);

    $stmt = $pdo->prepare("INSERT INTO leaderboard
        (player_name, character_id, rival_points, wins, losses, clash_win_ratio, avg_lap_time)
        VALUES (:name, :char, :pts, :wins, :loss, :cwr, :lap)
        ON DUPLICATE KEY UPDATE
            rival_points = rival_points + VALUES(rival_points),
            wins = wins + VALUES(wins),
            losses = losses + VALUES(losses),
            clash_win_ratio = (clash_win_ratio + VALUES(clash_win_ratio)) / 2,
            avg_lap_time = (avg_lap_time + VALUES(avg_lap_time)) / 2");
    $stmt->execute([':name'=>$name,':char'=>$char,':pts'=>$pts,':wins'=>$wins,':loss'=>$loss,':cwr'=>$cwr,':lap'=>$lap]);
    echo json_encode(['success' => true, 'player' => $name]);
}

// ── POST Save Replay ──
function saveReplay() {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    if (!$data) { echo json_encode(['error' => 'Invalid JSON']); return; }

    $matchId = $data['match_id'] ?? uniqid('match_');
    $pdo = getDB();
    ensureTables($pdo);

    $stmt = $pdo->prepare("INSERT IGNORE INTO replays
        (match_id, player1, player2, winner, char1, char2, circuit, duration_seconds, replay_data)
        VALUES (:mid, :p1, :p2, :win, :c1, :c2, :circ, :dur, :rdata)");
    $stmt->execute([
        ':mid'   => substr($matchId, 0, 64),
        ':p1'    => substr($data['player1'] ?? '', 0, 32),
        ':p2'    => substr($data['player2'] ?? '', 0, 32),
        ':win'   => substr($data['winner'] ?? '', 0, 32),
        ':c1'    => substr($data['char1'] ?? '', 0, 20),
        ':c2'    => substr($data['char2'] ?? '', 0, 20),
        ':circ'  => substr($data['circuit'] ?? '', 0, 40),
        ':dur'   => (int)($data['duration_seconds'] ?? 0),
        ':rdata' => json_encode($data['replay_data'] ?? []),
    ]);
    echo json_encode(['success' => true, 'match_id' => $matchId]);
}

// ── GET Replays ──
function getReplays() {
    $pdo = getDB();
    ensureTables($pdo);
    $limit = min((int)($_GET['limit'] ?? 20), 50);
    $stmt = $pdo->prepare(
        "SELECT match_id, player1, player2, winner, char1, char2, circuit, duration_seconds, created_at
         FROM replays ORDER BY created_at DESC LIMIT :lim"
    );
    $stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
    $stmt->execute();
    echo json_encode(['replays' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
}
