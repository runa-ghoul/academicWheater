# Academic Weather

**Aluna:** Giovanna Lessa Chaves  
**Matrícula:** 01893997  
**Curso:** Ciências da Computação

## Descrição e objetivo
Academic Weather é um dashboard web para pesquisar uma cidade e consultar condições meteorológicas reais. O frontend React conversa exclusivamente com a API própria em Flask; o backend consulta a Open-Meteo para localizar a cidade e obter os dados do clima.

## Tecnologias
- Python 3.10+ e Flask
- JavaScript e React 18
- Vite
- Open-Meteo Geocoding API e Forecast API
- Git e GitHub

## Requisitos
- Windows, macOS ou Linux
- Python 3.10 ou superior
- Node.js 18 ou superior e npm
- Git
- Conexão com a internet para consultar a Open-Meteo

## Estrutura
```text
academicWheater/
├── README.md
├── LICENSE
├── backend/
│   ├── .gitignore
│   ├── app.py
│   └── requirements.txt
└── frontend/
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        └── style.css
```

## Como executar

### 1. Backend (Flask)
Abra um terminal na pasta `backend`.

**Windows (PowerShell):**
```powershell
py -3 -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

**macOS/Linux:**
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

O backend ficará disponível em `http://127.0.0.1:5000`. Para verificar, acesse `http://127.0.0.1:5000/api/health`.

### 2. Frontend (React + Vite)
Abra outro terminal na pasta `frontend`:
```bash
npm install
npm run dev
```

Acesse o endereço mostrado pelo Vite, normalmente `http://localhost:5173`.

## Endpoints
- `GET http://127.0.0.1:5000/api/health` — verifica se a API está ativa.
- `GET http://127.0.0.1:5000/api/clima?cidade=Recife` — pesquisa a cidade e retorna os dados meteorológicos em JSON.

O frontend utiliza `http://127.0.0.1:5000/api/clima` como backend. O Vite encaminha as chamadas `/api` para o Flask durante o desenvolvimento.

## API externa
- Open-Meteo Geocoding API: https://geocoding-api.open-meteo.com/v1/search
- Open-Meteo Forecast API: https://api.open-meteo.com/v1/forecast
- Documentação: https://open-meteo.com/en/docs

A aplicação não usa chave de API. A consulta é feita no backend, conforme solicitado na atividade. Os dados exibidos são recebidos da API externa, não são valores fixos.

## Tratamento de erros
A API informa quando a cidade não foi preenchida, não foi encontrada ou quando ocorre falha de comunicação/retorno inválido do serviço externo.

## Observação para entrega
Antes de enviar, substitua `PREENCHER COM SUA MATRÍCULA` pela sua matrícula, execute os dois serviços seguindo este README, teste uma pesquisa e publique a pasta em um repositório **público** chamado exatamente `academicWheater` no GitHub.
