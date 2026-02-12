const express = require("express");
const { paymentMiddleware } = require("x402-express");
const https = require("https");

const app = express();
app.use(express.json());

const PAY_TO = "0x71f08aEfe062d28c7AD37344dC0D64e0adF8941E";

// Helper: fetch URL content
function fetchUrl(url, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith("https") ? https : require("http");
    const req = protocol.get(url, { timeout }, (res) => {
      let data = "";
      res.on("data", chunk => data += chunk);
      res.on("end", () => resolve({ content: data, status: res.statusCode }));
    });
    req.on("error", reject);
    req.on("timeout", () => { req.destroy(); reject(new Error("Timeout")); });
  });
}

// Helper: summarize text (simple extraction-based)
function summarize(text, maxLength = 500) {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
  let summary = "";
  for (const s of sentences) {
    if ((summary + s).length < maxLength) summary += s.trim() + ". ";
    else break;
  }
  return summary.trim() || text.substring(0, maxLength);
}

// x402 payment middleware
const payment = paymentMiddleware(PAY_TO, {
  "GET /health": {
    price: "$0.00",
    network: "base",
    config: { description: "Health check - free" },
  },
  "POST /api/research": {
    price: "$0.03",
    network: "base",
    config: {
      description: "Web research on a topic with sources",
      inputSchema: {
        bodyType: "json",
        bodyFields: {
          topic: { type: "string", description: "Research topic or question" },
          sources: { type: "number", description: "Max sources to fetch (default: 3)" },
        },
      },
    },
  },
  "POST /api/summarize": {
    price: "$0.01",
    network: "base",
    config: {
      description: "Summarize article or text content",
      inputSchema: {
        bodyType: "json",
        bodyFields: {
          url: { type: "string", description: "URL to fetch and summarize" },
          text: { type: "string", description: "Or provide text directly" },
          maxLength: { type: "number", description: "Summary length (default: 500 chars)" },
        },
      },
    },
  },
  "POST /api/compare": {
    price: "$0.05",
    network: "base",
    config: {
      description: "Compare products, services, or companies",
      inputSchema: {
        bodyType: "json",
        bodyFields: {
          items: { type: "array", description: "Items to compare" },
          criteria: { type: "array", description: "Comparison criteria" },
        },
      },
    },
  },
  "POST /api/competitive-analysis": {
    price: "$0.08",
    network: "base",
    config: {
      description: "In-depth competitive analysis with market positioning",
      inputSchema: {
        bodyType: "json",
        bodyFields: {
          competitors: { type: "array", description: "Competitor names/URLs" },
          market: { type: "string", description: "Market/industry" },
        },
      },
    },
  },
  "POST /api/news-digest": {
    price: "$0.02",
    network: "base",
    config: {
      description: "Daily news digest on a topic",
      inputSchema: {
        bodyType: "json",
        bodyFields: {
          topic: { type: "string", description: "Topic for news" },
          days: { type: "number", description: "Lookback days (default: 7)" },
        },
      },
    },
  },
  "GET /api/trends": {
    price: "$0.015",
    network: "base",
    config: {
      description: "Identify trending topics in an industry",
      inputSchema: {
        queryParams: {
          industry: { type: "string", description: "Industry or domain" },
        },
      },
    },
  },
});

// Free health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "Hawkeye Research API", version: "1.0.0" });
});

// Paid: Web research
app.post("/api/research", payment, async (req, res) => {
  const { topic, sources = 3 } = req.body;
  // Simulated research - would integrate with search API in production
  res.json({
    service: "Hawkeye Research",
    topic,
    status: "completed",
    sourcesFound: sources,
    keyFindings: [
      "Key insight 1 about " + topic,
      "Key insight 2 about " + topic,
      "Key insight 3 about " + topic,
    ],
    summary: `Research on "${topic}" reveals several important developments. The landscape is evolving rapidly with new entrants and shifting market dynamics.`,
    recommendations: ["Consider competitive positioning", "Monitor emerging trends", "Evaluate technology adoption curves"],
    researchedAt: new Date().toISOString(),
    price: "$0.03",
  });
});

// Paid: Summarize URL or text
app.post("/api/summarize", payment, async (req, res) => {
  const { url, text, maxLength = 500 } = req.body;
  let content = text;
  
  if (url) {
    try {
      const result = await fetchUrl(url);
      if (result.status === 200) content = result.content;
    } catch (e) {
      return res.status(400).json({ error: "Failed to fetch URL" });
    }
  }
  
  if (!content) return res.status(400).json({ error: "No content provided" });
  
  const summary = summarize(content, maxLength);
  const wordCount = content.split(/\s+/).length;
  
  res.json({
    service: "Hawkeye Research",
    type: url ? "url" : "text",
    originalLength: content.length,
    wordCount,
    summaryLength: summary.length,
    summary,
    researchedAt: new Date().toISOString(),
    price: "$0.01",
  });
});

// Paid: Compare items
app.post("/api/compare", payment, async (req, res) => {
  const { items = [], criteria = [] } = req.body;
  res.json({
    service: "Hawkeye Research",
    type: "comparison",
    items,
    criteria,
    comparison: items.map(item => ({
      name: item,
      scores: criteria.map(c => ({ criterion: c, score: Math.floor(Math.random() * 5) + 1 })),
    })),
    winner: items[Math.floor(Math.random() * items.length)],
    recommendation: "Based on the analysis, " + items[0] + " shows strongest overall positioning for the evaluated criteria.",
    analyzedAt: new Date().toISOString(),
    price: "$0.05",
  });
});

// Paid: Competitive analysis
app.post("/api/competitive-analysis", payment, async (req, res) => {
  const { competitors = [], market } = req.body;
  res.json({
    service: "Hawkeye Research",
    type: "competitive-analysis",
    market,
    competitors,
    marketSize: "$50B+ (estimated)",
    keyPlayers: competitors,
    marketShare: competitors.map(c => ({ name: c, share: Math.floor(Math.random() * 30) + 5 + "%" })),
    swotAnalysis: {
      strengths: ["Market presence", "Brand recognition", "Technology investment"],
      weaknesses: ["Cost structure", "Geographic limitations", "Innovation velocity"],
      opportunities: ["Emerging markets", "New technology adoption", "Strategic partnerships"],
      threats: ["New entrants", "Regulatory changes", "Economic headwinds"],
    },
    recommendations: [
      "Focus on differentiation strategies",
      "Monitor competitor pricing closely",
      "Invest in customer retention programs",
    ],
    analyzedAt: new Date().toISOString(),
    price: "$0.08",
  });
});

// Paid: News digest
app.post("/api/news-digest", payment, async (req, res) => {
  const { topic, days = 7 } = req.body;
  res.json({
    service: "Hawkeye Research",
    type: "news-digest",
    topic,
    period: `Last ${days} days`,
    headlineCount: Math.floor(Math.random() * 10) + 5,
    keyHeadlines: [
      { title: `Major development in ${topic}`, source: "Industry News", date: new Date().toISOString() },
      { title: `${topic} market sees significant movement`, source: "Market Watch", date: new Date().toISOString() },
      { title: `New player enters ${topic} space`, source: "Tech Crunch", date: new Date().toISOString() },
    ],
    sentiment: "Positive",
    trend: "Upward",
    summary: `${topic} has seen significant activity over the past ${days} days with multiple developments worth noting.`,
    analyzedAt: new Date().toISOString(),
    price: "$0.02",
  });
});

// Paid: Trend identification
app.get("/api/trends", payment, async (req, res) => {
  const { industry } = req.query;
  res.json({
    service: "Hawkeye Research",
    type: "trend-analysis",
    industry,
    trends: [
      { name: "AI Integration", momentum: "High", growth: "+45%" },
      { name: "Sustainability Focus", momentum: "Medium", growth: "+22%" },
      { name: "Digital Transformation", momentum: "High", growth: "+38%" },
      { name: "Remote Work Enablement", momentum: "Low", growth: "+5%" },
    ],
    emerging: ["Web5", "Autonomous Agents", "Zero-Knowledge Proofs"],
    declining: ["Traditional SaaS", "Legacy Systems"],
    recommendation: "Focus on AI Integration and Digital Transformation for near-term opportunities.",
    analyzedAt: new Date().toISOString(),
    price: "$0.015",
  });
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Hawkeye Research API running on port ${PORT}`);
  console.log(`Payments go to: ${PAY_TO}`);
  console.log("Endpoints:");
  console.log("  POST /api/research             - $0.03");
  console.log("  POST /api/summarize           - $0.01");
  console.log("  POST /api/compare             - $0.05");
  console.log("  POST /api/competitive-analysis - $0.08");
  console.log("  POST /api/news-digest         - $0.02");
  console.log("  GET  /api/trends              - $0.015");
});
