# Sitemap to Markdown RAG Crawler (Clean LLM Docs & Token Counter)

> **Actively Maintained • Pinecone / Qdrant / Supabase / MCP Ready • `$3.00 / 1,000` Pages**

Convert **100 to 10,000+ documentation pages, sitemaps, and knowledge bases** into clean, noise-stripped **LLM Markdown** with exact word and token counts — ready for **RAG ingestion (`Pinecone`, `Qdrant`, `Weaviate`, `Supabase pgvector`), Claude Projects, Cursor Context, and MCP AI Agents**.

---

## 💰 Transparent Pay-Per-Event Pricing (1,600+ Pages Free With Monthly Apify Credit)

| Event | Free Tier Price | Starter / Scale / Business Discounts | 1,000 Pages Cost |
|---|---|---|---|
| `MARKDOWN_PAGE_EXTRACTED` | **$0.003 / page** | `$2.70` / `$2.40` / `$2.10` per 1,000 | **$3.00** *(covered by Apify's free $5/mo credit)* |
| Redirects / Non-HTML Assets | **$0.00** | **$0.00** | **$0.00** |

---

## 📦 Sample JSON Output

```json
{
  "url": "https://dutran917.github.io/tools/apify-b2b-cloud-apis/",
  "title": "5 Bulk B2B Web Data, Shopify, GEO & RAG Cloud APIs on Apify Store",
  "description": "Bulk B2B email & ad-pixel enrichment, Shopify catalog & price spy, Sitemap-to-Markdown RAG extractor...",
  "wordCount": 342,
  "estimatedTokens": 456,
  "markdown": "# 5 Bulk B2B Web Data, E-Commerce & AI RAG Cloud APIs (Pay-Per-Event)\n\nProduction-grade HTTP/JSON Cloud Actors & MCP-compatible endpoints...\n\n| Cloud Actor / MCP Tool | Core Bulk Output | Pay-Per-Event Price |\n| --- | --- | --- |\n| Bulk B2B Website Email, Social & Tech Stack Enricher | 100-10,000+ domains | $5.00 / 1,000 domains |",
  "extractedAt": "2026-12-28T02:20:19.882Z"
}
```

---

## 🔌 Connect to Claude / Cursor MCP, LangChain, LlamaIndex & n8n

### 1. Claude Desktop / Cursor MCP (`mcp.apify.com`)
```json
{
  "mcpServers": {
    "rag-markdown-crawler": {
      "url": "https://mcp.apify.com?actors=dutran917/sitemap-to-markdown-rag-extractor",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

### 2. n8n Vector Store Ingestion (Pinecone / Qdrant / Supabase)
- **Apify Node:** Run `dutran917/sitemap-to-markdown-rag-extractor` with `{"startUrls":["https://docs.example.com"],"maxPages":500}` → feed `{{$json.markdown}}` + metadata (`url`, `title`, `estimatedTokens`) directly into n8n's **Default Data Loader → Recursive Character Text Splitter → Embeddings → Vector Store** node!

---

## 🔗 Companion B2B Cloud APIs & Free Tools by [@dutran917](https://apify.com/dutran917)
- **[AI-SEO & llms.txt Auditor](https://apify.com/dutran917/apify-geo-llmstxt-auditor)** (`$15.00 / 1k` pages)
- **[YouTube Outlier & Hook Finder](https://apify.com/dutran917/apify-youtube-outlier-analyzer)** (`$5.00 / 1k` outliers)
- **[B2B Email & Ad Pixel Enricher](https://apify.com/dutran917/b2b-website-contact-tech-enricher)** (`$5.00 / 1k` domains)
- **[Shopify Price & Catalog Scraper](https://apify.com/dutran917/shopify-product-catalog-price-spy)** (`$1.50 / 1k` products)
- **[Full B2B API Guide](https://dutran917.github.io/tools/apify-b2b-cloud-apis/)** • **[Structured Pricing (`/pricing.md`)](https://dutran917.github.io/tools/pricing.md)**
