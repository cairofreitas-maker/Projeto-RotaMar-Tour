
<?php

require_once "conexao.php";

header("Content-Type: application/json; charset=utf-8");

$sql = "SELECT
            origem.nome AS origem,
            destino.nome AS destino,
            h.horario_saida,
            h.horario_chegada,
            h.status
        FROM rotas r
        INNER JOIN terminais origem
            ON r.terminal_origem = origem.id_terminal
        INNER JOIN terminais destino
            ON r.terminal_destino = destino.id_terminal
        INNER JOIN horarios h
            ON r.id_rota = h.id_rota
        WHERE r.status = 'Ativa'
        AND h.status = 'Disponível'
        ORDER BY h.horario_saida";

$stmt = $pdo->query($sql);

echo json_encode(
    $stmt->fetchAll(PDO::FETCH_ASSOC),
    JSON_UNESCAPED_UNICODE
);

?>
