from datetime import datetime
from flask import Flask, jsonify, request
from flask_cors import CORS
import requests

app = Flask(__name__)
CORS(app)

GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"
WEATHER_URL = "https://api.open-meteo.com/v1/forecast"
TIMEOUT = 12

WEATHER_CODES = {
    0: "Céu limpo",
    1: "Predominantemente limpo",
    2: "Parcialmente nublado",
    3: "Nublado",
    45: "Nevoeiro",
    48: "Nevoeiro com depósito de gelo",
    51: "Garoa leve",
    53: "Garoa moderada",
    55: "Garoa intensa",
    56: "Garoa congelante leve",
    57: "Garoa congelante intensa",
    61: "Chuva fraca",
    63: "Chuva moderada",
    65: "Chuva forte",
    66: "Chuva congelante leve",
    67: "Chuva congelante forte",
    71: "Neve fraca",
    73: "Neve moderada",
    75: "Neve forte",
    77: "Grãos de neve",
    80: "Pancadas de chuva fracas",
    81: "Pancadas de chuva moderadas",
    82: "Pancadas de chuva violentas",
    85: "Pancadas de neve fracas",
    86: "Pancadas de neve fortes",
    95: "Trovoada",
    96: "Trovoada com granizo fraco",
    99: "Trovoada com granizo forte",
}

def api_get(url, params):
    response = requests.get(url, params=params, timeout=TIMEOUT)
    response.raise_for_status()
    return response.json()

@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "mensagem": "Academic Weather está funcionando."})

@app.get("/api/cidades")
def buscar_cidades():
    cidade = request.args.get("cidade", "").strip()
    if len(cidade) < 2:
        return jsonify({"erro": "Digite pelo menos duas letras para pesquisar."}), 400
    try:
        data = api_get(GEOCODING_URL, {
            "name": cidade, "count": 8, "language": "pt", "format": "json"
        })
        resultados = data.get("results", [])
        return jsonify({"resultados": [
            {
                "id": item.get("id"),
                "nome": item.get("name"),
                "pais": item.get("country", "País não informado"),
                "estado": item.get("admin1", ""),
                "latitude": item["latitude"],
                "longitude": item["longitude"],
                "fuso": item.get("timezone", "auto")
            } for item in resultados
        ]})
    except (requests.RequestException, ValueError, KeyError):
        return jsonify({"erro": "Não foi possível consultar a busca de cidades. Tente novamente."}), 502

@app.get("/api/clima")
def clima():
    cidade = request.args.get("cidade", "").strip()
    if not cidade:
        return jsonify({"erro": "Informe o nome de uma cidade."}), 400

    try:
        # Se latitude/longitude vierem da seleção do frontend, usa a cidade escolhida.
        lat = request.args.get("latitude", type=float)
        lon = request.args.get("longitude", type=float)
        nome = cidade
        pais = request.args.get("pais", "Não informado")
        estado = request.args.get("estado", "")

        if lat is None or lon is None:
            geo = api_get(GEOCODING_URL, {
                "name": cidade, "count": 1, "language": "pt", "format": "json"
            })
            encontrados = geo.get("results", [])
            if not encontrados:
                return jsonify({"erro": f'Cidade "{cidade}" não encontrada.'}), 404
            local = encontrados[0]
            lat, lon = local["latitude"], local["longitude"]
            nome = local.get("name", cidade)
            pais = local.get("country", "Não informado")
            estado = local.get("admin1", "")

        weather = api_get(WEATHER_URL, {
            "latitude": lat,
            "longitude": lon,
            "current": "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code",
            "timezone": "auto"
        })
        atual = weather.get("current")
        if not atual:
            return jsonify({"erro": "A API meteorológica retornou dados incompletos."}), 502

        codigo = atual.get("weather_code")
        return jsonify({
            "cidade": nome,
            "estado": estado,
            "pais": pais,
            "temperatura": atual.get("temperature_2m"),
            "sensacao_termica": atual.get("apparent_temperature"),
            "umidade": atual.get("relative_humidity_2m"),
            "vento": atual.get("wind_speed_10m"),
            "condicao": WEATHER_CODES.get(codigo, "Condição não identificada"),
            "codigo_clima": codigo,
            "horario": atual.get("time"),
            "fuso": weather.get("timezone", "Não informado"),
            "unidade_vento": weather.get("current_units", {}).get("wind_speed_10m", "km/h")
        })
    except (requests.RequestException, ValueError, KeyError, TypeError):
        return jsonify({"erro": "Falha ao consultar o serviço meteorológico. Verifique sua conexão e tente novamente."}), 502

@app.errorhandler(404)
def not_found(_error):
    return jsonify({"erro": "Endpoint não encontrado."}), 404

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
