<?php
// ---- DADES DE PARTIDA ----
$nomBotiga = "DAW Shop";
$ivaPercentatge = 21;
$pressupost = 60.0;
$alias = null;
$metodeEnviament = "express"; // estandard | express | recollida

$client = [
    "nom" => "Marta Puig",
    "email" => "marta@example.com",
    "ciutat" => "Sabadell",
    "registrat" => true,
    "vip" => true
];

// Els preus arriben com a TEXT (com si vinguessin d'un formulari)
$productes = [
    ["nom" => "Teclat mecànic",      "categoria" => "perifèrics",  "preu" => "49.90",  "estoc" => 12],
    ["nom" => "Ratolí sense fil",    "categoria" => "perifèrics",  "preu" => "19.95",  "estoc" => 0],
    ["nom" => "Monitor 24 polzades", "categoria" => "pantalles",   "preu" => "129.00", "estoc" => 5],
    ["nom" => "Cable HDMI",          "categoria" => "cables",      "preu" => "7.50",   "estoc" => 40],
    ["nom" => "Webcam HD",           "categoria" => "perifèrics",  "preu" => "34.99",  "estoc" => 3],
    ["nom" => "Alfombreta",          "categoria" => "complements", "preu" => "9.90",   "estoc" => 25]
];

// "codi" = posició del producte dins de $productes. La quantitat també arriba com a TEXT.
$comanda = [
    ["codi" => 0, "quantitat" => "2"],
    ["codi" => 3, "quantitat" => "3"],
    ["codi" => 4, "quantitat" => "1"],
    ["codi" => 1, "quantitat" => "1"]
];

// Apartado 1
$hora = intval(date("H"));

// Apartado 2
$fitxaDeVariables = [
    ['$nomBotiga',$nomBotiga, gettype($nomBotiga)],
    ['$ivaPercentatge', $ivaPercentatge, gettype($ivaPercentatge)],
    ['$pressupost', $pressupost, gettype($pressupost)],
    ['$client["registrat"]', $client["registrat"]? "SI" : "NO", gettype($client["registrat"])],
    ['$comanda', "array de ". count($comanda)." elementos", gettype($comanda)],
    ['$alias', "sense valor", gettype($alias)]
];

// Apartado 4
$categories = [];
$preus = [];

$contador = 0;

foreach ($productes as $producte) {
    $preu = floatval($producte["preu"]);
    if (!in_array($producte["categoria"], $categories)) {
        $categories[] = $producte["categoria"];
    }
    $preus[] = $preu;
}
sort($categories);
rsort($preus);

// Apartado 5
// funcion para apartado 5 + 7
function numeraLinia() {
    static $numero = 0;
    $numero++;
    return $numero;
}

$subtotal = 0;
$avisos = [];
$resumLinies = "";
$liniesAcceptades = 0;
foreach ($comanda as $linia) {
    $producte = $productes[$linia["codi"]];
    $quantitat = intval($linia["quantitat"]);
    $preu = floatval($producte["preu"]);
    $numero = numeraLinia();

    if ($quantitat > $producte["estoc"]) {
        $avis = "Línia " . $numero . ": " . $producte["nom"] . " - sense estoc suficient (demanats " . $quantitat . ", disponibles " . $producte["estoc"] . ")";
        array_push($avisos, $avis);
    } else {
        $import = $preu * $quantitat;
        $subtotal += $import;
        $liniesAcceptades++;
        $resumLinies .= "Línia " . $numero . ": " . $producte["nom"] . " x " . $quantitat . " = " . number_format($import, 2) . " €<br>";
    }
}

// Apartado 6
// Funcion para apartado 6 + 7 
function calculaIVA($base, $percentatge) {
    $iva = $base * $percentatge / 100;
    return round($iva, 2);
}

$percentatgeDescompte = 0;
$missatgeDescompte = "";
if ($client["registrat"] == false) {
    $percentatgeDescompte = 0;
    $missatgeDescompte = "Cal registrar-se per tenir descompte";
} else {
    if ($subtotal >= 200) {
        $percentatgeDescompte = 15;
    } elseif ($subtotal >= 100) {
        $percentatgeDescompte = 10;
    } elseif ($subtotal >= 50) {
        $percentatgeDescompte = 5;
    } else {
        $percentatgeDescompte = 0;
    }

    if ($client["vip"] == true) {
        $percentatgeDescompte += 5;
    }
}
$importDescompte = round($subtotal * $percentatgeDescompte / 100, 2);
$baseImposable = $subtotal - $importDescompte;
$iva = calculaIVA($baseImposable, $ivaPercentatge);
switch ($metodeEnviament) {

    case "estandard":
        $costEnviament = 4.95;
        break;

    case "express":
        $costEnviament = 9.95;
        break;

    case "recollida":
        $costEnviament = 0;
        break;

    default:
        $costEnviament = 0;
        $missatgeEnviament = "Metodo de enviament no valid";
}

if ($metodeEnviament === "express") {
    $tipusEnviament = "Express";
} else {
    $tipusEnviament = $metodeEnviament;
}
$total = $baseImposable + $iva + $costEnviament;

$dia = date("N");
switch ($dia) {

    case 1:
    case 2:
    case 3:
    case 4:
    case 5:
        $missatgeLliurament = "Enviament en 24-48 h laborables";
        break;
    case 6:
    case 7:
        $missatgeLliurament = "La comanda sortirà dilluns";
        break;
}

// Apartado 7
// 2 funciones mas, numeraLinia y calculaIVA en apartado 6 y 7
function preuMig($llistaPreus) {
    $suma = 0;

    foreach ($llistaPreus as $preu) {
        $suma += $preu;
    }

    return $suma / count($llistaPreus);
}

function mostraAvis($text) {
    global $nomBotiga;

    echo "[" . $nomBotiga . "] " . $text . "<br>";
}
?>

<!DOCTYPE html>
<html>
<head>
    <title>DAW SHOP</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        table { border-collapse: collapse; margin-bottom: 15px; }
        th, td { border: 1px solid #999; padding: 5px 10px; text-align: left; }
    </style>

</head>
<body>
    <!-- Apartado 1 -->
    <h1><?php echo strtoupper($nomBotiga) ?></h1>
    <h2>1. Capçalera i salutació</h2>
    <p>Hoy es: <?php echo date("d/m/Y") ?></p>
    <p>
        <?php 
        if ($hora < 12) {
            $salutacio = "Buenas dias";
        } elseif ($hora < 20) {
            $salutacio = "Buenas tardes";
        } else {
            $salutacio = "Buenas noches";
        }
        echo $salutacio. ",". $client["nom"];
        ?>
    </p>

     <!-- Apartado 2 -->
    <h2>2. Fitxa de variables i tipus</h2>
    <table>
        <tr>
            <th>Variable</th>
            <th>Valor</th>
            <th>Tipus</th>
        </tr>
        <?php foreach ($fitxaDeVariables as $fila){?>
            <tr>
                <td><?php echo $fila[0];?></td>
                <td><?php echo $fila[1];?></td>
                <td><?php echo $fila[2];?></td>
            </tr>
      <?php } ?>
    </table>
    <h3>Difrerencia entre cometes simples y dobles</h3>
    <p><?php echo "Cometes dobles: la botiga es $nomBotiga"?></p>
    <p><?php echo 'Cometes simples: la botiga es $nomBotiga'?></p>
    <h3> Comparar la quantitat amb el número 2 abans de convertir-la (=== 2)</h3>
    <p><?php var_dump($comanda[0]["quantitat"] === 2); ?></p>
    <h3>Després de convertir-la amb intval().</h3>
    <p><?php var_dump(intval($comanda[0]["quantitat"]) === 2); ?></p>
      
       <!-- Apartado 3 -->
    <h2>Apartat 3. Dades del client</h2>
    <ul>
        <?php foreach ($client as $clau => $valor){?>
        <li><?php echo $clau . ":". (is_bool($valor) ? ($valor ? "SI" : "NO") : $valor); ?></li>
        <?php } ?>
    </ul>

    <!-- Apartado 4 -->
    <h2>Apartat 4. Catàleg </h2>
    <table>
        <tr>
            <th>#</th>
            <th>Nom</th>
            <th>Categoria</th>
            <th>Preu (€)</th>
            <th>Estoc</th>
            <th>Desponibilidad</th>
            <th>Seccio</th>
        </tr>
        <?php foreach ($productes as $producte) { 
            $contador++;
            $preu = floatval($producte["preu"]);
            $disponibilitat = ($producte["estoc"] > 0) ? "Disponible" : "Esgotat";
            switch ($producte["categoria"]) {
                case "perifèrics":
                    $seccio = "A";
                    break;

                case "pantalles":
                    $seccio = "B";
                    break;

                case "cables":
                case "complements":
                    $seccio = "C";
                    break;

                default:
                    $seccio = "Sense assignar";
            }
            ?>

        <tr>
            <td><?php echo $contador; ?></td>
            <td><?php echo $producte["nom"]; ?></td>
            <td><?php echo $producte["categoria"]; ?></td>
            <td><?php echo number_format($preu, 2); ?></td>
            <td><?php echo $producte["estoc"]; ?></td>
            <td><?php echo $disponibilitat; ?></td>
            <td><?php echo $seccio; ?></td>
        </tr>
        <?php } ?>
    </table>
    <h3>Categories diferents</h3>
    <p><?php echo implode(", ", $categories); ?></p>
    <p> Nombre de categories: <?php echo count($categories); ?></p>
    <h3>Els tres preus més alts</h3>
    <p><?php for ($i = 0; $i < 3; $i++) {
            echo number_format($preus[$i], 2) . " €<br>";
        } ?>
    </p>

    <!-- Apartado 5 -->
    <h2>Apartat 5. Resum de la comanda</h2>
    <p><?php echo $resumLinies; ?></p>
    <p>Linias acceptades: <?php echo $liniesAcceptades; ?></p>
    <p> Numero de avisos: <?php echo count($avisos); ?> </p>
    <?php foreach ($avisos as $aviso) {
        mostraAvis($aviso);
    } ?>

    <!-- Apartat 6 -->
    <h2>Apartat 6. Càlcul de l'import final</h2>
    <p>Subtotal: <?php echo number_format($subtotal, 2); ?> €</p>
    <p>Percentatge de descompte: <?php echo $percentatgeDescompte; ?> %</p>
    <p>Import del descompte: <?php echo number_format($importDescompte, 2); ?> €</p>
    <p>Base imposable: <?php echo number_format($baseImposable, 2); ?> €</p>
    <p>IVA: <?php echo number_format($iva, 2); ?> €</p>
    <p>Enviament: <?php echo number_format($costEnviament, 2); ?> €</p>
    <p><strong>Total: <?php echo number_format($total, 2); ?> €</strong></p>
    <p><?php echo $missatgeDescompte; ?></p>
    <p>Mètode d'enviament: <?php echo $tipusEnviament; ?></p>
    <?php if (isset($missatgeEnviament)) {
        echo $missatgeEnviament; 
    } ?>
    <p><?php echo $missatgeLliurament; ?></p>
    <p> Client VIP: <?php echo $client["vip"] ? "Sí" : "No"; ?></p>

    <!-- Apartado 7 -->
    <h2>Apartat 7. Bucles i funcions</h2>
    <h3>Descomptes per volum (For)</h3>
    <?php for ($unitats = 5; $unitats <= 25; $unitats += 5) {
        $descompte = $unitats / 5;
        echo "A partir de " . $unitats . " unitats: " . $descompte . " % de descompte<br>";
    } ?>
    <h3>Cables HDMI amb 60 € (while)</h3>
    <?php $preuCable = floatval($productes[3]["preu"]);
    $pressupostRestant = $pressupost;
    $unitatsCable = 0;
    
    while ($pressupostRestant >= $preuCable) {
        $pressupostRestant -= $preuCable;
        $unitatsCable++;
    }
    echo "Unitats: " . $unitatsCable . "<br>";
    echo "Pressupost que sobra: " . number_format($pressupostRestant, 2) . " €";
    ?>
    <h3>Simulacion del pagament (do while)</h3>
    <?php $intents = 0;
    do {
        $intents++;
        if ($intents < 3) {
            echo "Intent de pagament " . $intents . ": error<br>";
        } else {
            echo "Intent de pagament " . $intents . ": correcte<br>";
        }
    } while ($intents < 3);
    echo "Total d'intents: " . $intents;
    ?>




</body>
</html>