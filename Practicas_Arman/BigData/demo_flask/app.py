import os
from flask import Flask, render_template, request, jsonify, abort
from services.data_service import (
    load_data, getNivells, filterNivell, getCards, searchName,
    sortCards, getTerritorio, getYears, getInsights, sortYears,
    getInsightYears, get_all_barris_2025, get_rent_2025
)
from services.graph_service import createGraph, createGraphAno

app = Flask(__name__)

@app.route('/')
def dashboard():
    data = load_data()
    nivell = request.args.get("nivell", "tots")
    search = request.args.get("search", "")
    order = request.args.get("order", "lloguer")
    direccion = request.args.get("direccion", "desc")
    vista = request.args.get("vista", "tarjetas")

    cards = getCards(data)
    if nivell != "tots":
        cards = filterNivell(cards, nivell)
    if search:
        cards = searchName(cards, search)
    cards = sortCards(cards, order, direccion)
    insights = getInsights(cards)

    # Lista de barrios para el mapa
    barris = get_all_barris_2025()

    # ✅ Solo mostrar mapa cuando el filtro es "Barrio"
    mostrar_mapa = (nivell == "Barrio")

    if vista != "tarjetas" and nivell != "tots" and len(cards) > 0:
        createGraph(cards, nivell)

    return render_template(
        "dashboard.html",
        cards=cards,
        barris=barris,
        nivells=getNivells(data),
        nivell=nivell,
        search=search,
        order=order,
        direccion=direccion,
        vista=vista,
        insights=insights,
        mostrar_mapa=mostrar_mapa
    )

@app.route('/territorio/<nom>')
def detail(nom):
    data = load_data()
    item = getTerritorio(data, nom)
    if item is None:
        abort(404)

    order = request.args.get("order", "any")
    direccion = request.args.get("direccion", "asc")
    vista = request.args.get("vista", "ambos")

    years = getYears(item)
    insightYears = getInsightYears(years)

    if vista != "tarjetas" and len(years) > 0:
        createGraphAno(nom, years)

    years = sortYears(years, order, direccion)

    return render_template(
        "detail.html",
        nom=nom,
        nivell=item["nivell"],
        years=years,
        order=order,
        direccion=direccion,
        vista=vista,
        insightYears=insightYears,
    )

@app.route('/api/rent/<barri_name>')
def api_rent(barri_name):
    rent = get_rent_2025(barri_name)
    return jsonify({"barri": barri_name, "rent_2025": rent})

if __name__ == '__main__':
    app.run(debug=True)