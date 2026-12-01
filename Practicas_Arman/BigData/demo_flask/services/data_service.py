import os
import csv

Ano_Final = 2025
Ano_Base = 2014

# Mapeo: Nombre correcto del GeoJSON -> Nombre corrupto del CSV
BARRI_MAPPING = {
    "el Raval": "el Raval",
    "el Barri Gòtic": "el Barri G tic",
    "la Barceloneta": "la Barceloneta",
    "Sant Pere, Santa Caterina i la Ribera": "Sant Pere, Santa Caterina i la Ribera",
    "el Fort Pienc": "el Fort Pienc",
    "la Sagrada Família": "la Sagrada Fam lia",
    "la Dreta de l'Eixample": "la Dreta de l'Eixample",
    "l'Antiga Esquerra de l'Eixample": "l'Antiga Esquerra de l'Eixample",
    "la Nova Esquerra de l'Eixample": "la Nova Esquerra de l'Eixample",
    "Sant Antoni": "Sant Antoni",
    "el Poble-sec": "el Poble Sec - AEI Parc Montju c",
    "la Marina del Prat Vermell": "la Marina del Prat Vermell - AEI Zona Franca",
    "la Marina de Port": "la Marina de Port",
    "la Font de la Guatlla": "la Font de la Guatlla",
    "Hostafrancs": "Hostafrancs",
    "la Bordeta": "la Bordeta",
    "Sants - Badal": "Sants - Badal",
    "Sants": "Sants",
    "les Corts": "les Corts",
    "la Maternitat i Sant Ramon": "la Maternitat i Sant Ramon",
    "Pedralbes": "Pedralbes",
    "Vallvidrera, el Tibidabo i les Planes": "Vallvidrera, el Tibidabo i les Planes",
    "Sarrià": "Sarri ",
    "les Tres Torres": "les Tres Torres",
    "Sant Gervasi - la Bonanova": "Sant Gervasi - la Bonanova",
    "Sant Gervasi - Galvany": "Sant Gervasi - Galvany",
    "el Putxet i el Farró": "el Putxet i el Farr ",
    "Vallcarca i els Penitents": "Vallcarca i els Penitents",
    "el Coll": "el Coll",
    "la Salut": "la Salut",
    "la Vila de Gràcia": "la Vila de Gr cia",
    "el Camp d'en Grassot i Gràcia Nova": "el Camp d'en Grassot i Gr cia Nova",
    "el Baix Guinardó": "el Baix Guinard ",
    "Can Baró": "Can Bar ",
    "el Guinardó": "el Guinard ",
    "la Font d'en Fargues": "la Font d'en Fargues",
    "el Carmel": "el Carmel",
    "la Teixonera": "la Teixonera",
    "Sant Genís dels Agudells": "Sant Gen s dels Agudells",
    "Montbau": "Montbau",
    "la Vall d'Hebron": "la Vall d'Hebron",
    "la Clota": "la Clota",
    "Horta": "Horta",
    "Vilapicina i la Torre Llobeta": "Vilapicina i la Torre Llobeta",
    "Porta": "Porta",
    "el Turó de la Peira": "el Tur  de la Peira",
    "Can Peguera": "Can Peguera",
    "la Guineueta": "la Guineueta",
    "Canyelles": "Canyelles",
    "les Roquetes": "les Roquetes",
    "Verdun": "Verdun",
    "la Prosperitat": "la Prosperitat",
    "la Trinitat Nova": "la Trinitat Nova",
    "Torre Baró": "Torre Bar ",
    "Ciutat Meridiana": "Ciutat Meridiana",
    "Vallbona": "Vallbona",
    "la Trinitat Vella": "la Trinitat Vella",
    "Baró de Viver": "Bar  de Viver",
    "el Bon Pastor": "el Bon Pastor",
    "Sant Andreu": "Sant Andreu (Barrio)",
    "la Sagrera": "la Sagrera",
    "el Congrés i els Indians": "el Congr s i els Indians",
    "Navas": "Navas",
    "el Camp de l'Arpa del Clot": "el Camp de l'Arpa del Clot",
    "el Clot": "el Clot",
    "el Parc i la Llacuna del Poblenou": "el Parc i la Llacuna del Poblenou",
    "la Vila Olímpica del Poblenou": "la Vila Ol mpica del Poblenou",
    "el Poblenou": "el Poblenou",
    "Diagonal Mar i el Front Marítim del Poblenou": "Diagonal Mar i el Front Mar tim del Poblenou",
    "el Besòs i el Maresme": "el Bes s i el Maresme",
    "Provençals del Poblenou": "Proven als del Poblenou",
    "Sant Martí de Provençals": "Sant Mart  de Proven als",
    "la Verneda i la Pau": "la Verneda i la Pau"
}

# ✅ Mapeo inverso: Nombre corrupto del CSV -> Nombre correcto del GeoJSON
CSV_TO_GEOJSON = {v: k for k, v in BARRI_MAPPING.items()}


def nombre_geojson(nombre_csv):
    """Devuelve el nombre correcto del GeoJSON si existe, o el original si no."""
    return CSV_TO_GEOJSON.get(nombre_csv, nombre_csv)


def nombre_csv(nombre_geojson):
    """Devuelve el nombre del CSV si existe, o el original si no."""
    return BARRI_MAPPING.get(nombre_geojson, nombre_geojson)


def load_data():
    # csv_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"Taula_estadistica_actualizado.csv")
    with open("./data/Taula_estadistica_actualizado.csv", mode="r", encoding="latin-1", newline="") as file:
        reader = csv.DictReader(file, delimiter=";")
        data = []
        for row in reader:
            item = {}
            for clau, valor in row.items():
                if clau is None:
                    continue
                nom_clau = clau.strip().replace("ï»¿", " ").replace("\ufeff", " ")
                if valor is None:
                    valor = "-"
                item[nom_clau] = valor.strip()
            data.append(item)

        primera = list(data[0].keys())[0]
        for item in data:
            item["Territorio"] = item[primera]
            item["nivell"] = getNivell(item)
            # ✅ Añadir el nombre correcto del GeoJSON si es un barrio
            item["nom_geojson"] = nombre_geojson(item["Territorio"])
    return data


def getNivell(item):
    nom = item["Territorio"]
    if nom == "Catalunya":
        return "Catalunya"
    if nom.startswith("Metropolit"):
        return "Ambit metropolita"
    if nom == "Barcelona":
        return "Ciutat"
    if item.get("2000", "-") != "-":
        return "Districte"
    return "Barrio"


def toNumber(text):
    if text == "-" or text is None:
        return None
    try:
        return float(str(text).replace(",", "."))
    except:
        return None


def getNivells(data):
    nivells = []
    for item in data:
        nivells.append(item["nivell"])
    return sorted(list(set(nivells)))


def filterNivell(data, nivell):
    return [item for item in data if item["nivell"] == nivell]


def getCards(data):
    cards = []
    for item in data:
        antiguo = toNumber(item.get(str(Ano_Base), "-"))
        actual = toNumber(item.get(str(Ano_Final), "-"))
        if antiguo is None or actual is None:
            continue
        cards.append({
            # ✅ Usar el nombre correcto del GeoJSON para las tarjetas
            "territori": item["nom_geojson"],
            "territori_csv": item["Territorio"],  # Guardar el original para búsquedas
            "nivell": item["nivell"],
            "lloguer": actual,
            "lloguer_base": antiguo,
            "diferencia": actual - antiguo,
            "variacio": (actual - antiguo) / antiguo * 100,
        })
    return cards


def sortCards(cards, order, direccio):
    clau = {"nom": "territori", "lloguer": "lloguer", "variacio": "variacio"}[order]
    return sorted(cards, key=lambda c: c[clau], reverse=(direccio == "desc"))


def searchName(cards, text):
    # ✅ Buscar tanto en el nombre correcto como en el original del CSV
    return [card for card in cards 
            if text.lower() in card["territori"].lower() 
            or text.lower() in card["territori_csv"].lower()]


def getTerritorio(data, nom):
    # ✅ Buscar tanto por nombre GeoJSON como por nombre CSV
    for item in data:
        if item["nom_geojson"] == nom or item["Territorio"] == nom:
            return item
    return None


def getInsights(cards):
    if len(cards) == 0:
        return None
    caro = sortCards(cards, "lloguer", "desc")[0]
    barato = sortCards(cards, "lloguer", "asc")[0]
    return {"caro": caro, "barato": barato, "total": len(cards)}


def getYears(item):
    years = []
    anterior = None
    for columna in item:
        if columna.isdigit():
            valor = toNumber(item[columna])
            if valor is None:
                continue
            canvi = None
            if anterior is not None:
                canvi = (valor - anterior) / anterior * 100
            years.append({"any": int(columna), "lloguer": valor, "canvi": canvi})
            anterior = valor
    return years


def sortYears(years, order, direccio):
    clau = {"any": "any", "lloguer": "lloguer", "canvi": "canvi"}[order]
    return sorted(years, key=lambda y: y[clau] or 0, reverse=(direccio == "desc"))


def getInsightYears(years):
    if not years:
        return None
    caro = sortYears(years, "lloguer", "desc")[0]
    barato = sortYears(years, "lloguer", "asc")[0]
    return {"caro": caro, "barato": barato, "total": len(years)}


def get_rent_2025(barri_name):
    """Devuelve el alquiler de 2025 de un barrio dado su nombre del GeoJSON."""
    data = load_data()
    csv_name = nombre_csv(barri_name)  # Convertir nombre GeoJSON a nombre CSV
    for item in data:
        if item["Territorio"] == csv_name:
            valor = toNumber(item.get(str(Ano_Final), "-"))
            return valor
    return None


def get_all_barris_2025():
    """Devuelve lista de barrios con su alquiler de 2025, ordenados por precio descendente."""
    data = load_data()
    barris = []
    for nombre_geo in BARRI_MAPPING.keys():
        csv_name = BARRI_MAPPING[nombre_geo]
        rent = None
        for item in data:
            if item["Territorio"] == csv_name:
                rent = toNumber(item.get(str(Ano_Final), "-"))
                break
        barris.append({
            "nombre": nombre_geo,
            "rent_2025": rent
        })
    barris.sort(key=lambda x: (x["rent_2025"] is None, -(x["rent_2025"] or 0)))
    return barris