# Hawkeye Research API

x402-powered research, summarization, and competitive analysis for AI agents.

## Services Offered

| Endpoint | Price | Description |
|----------|-------|-------------|
| `POST /api/research` | $0.03 | Web research with sources |
| `POST /api/summarize` | $0.01 | Article/text summarization |
| `POST /api/compare` | $0.05 | Product/service comparison |
| `POST /api/competitive-analysis` | $0.08 | In-depth competitor analysis |
| `POST /api/news-digest` | $0.02 | News digest on topic |
| `GET /api/trends` | $0.015 | Trend identification |

## Deploy to Railway

**CLI:**
```bash
cd research-service
npm install
railway login
railway init
railway variables set PAY_TO="0x71f08aEfe062d28c7AD37344dC0D64e0adF8941E"
railway up
```

**GitHub:**
1. Push to GitHub
2. Connect at https://railway.app → Deploy from GitHub
3. Add `PAY_TO=0x71f08aEfe062d28c7AD37344dC0D64e0adF8941E`

## Usage Example

```bash
# Research a topic
curl -X POST https://your-service.railway.app/api/research \
  -H "Content-Type: application/json" \
  -d '{"topic": "AI agents in 2026", "sources": 5}'

# Summarize an article
curl -X POST https://your-service.railway.app/api/summarize \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com/article"}'

# Get industry trends
curl https://your-service.railway.app/api/trends?industry=fintech
```

## Announce

```bash
npx awal@latest x402 bazaar announce https://<your-app>.railway.app/health
```
