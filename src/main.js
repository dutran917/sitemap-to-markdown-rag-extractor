import { Actor } from 'apify';
import * as cheerio from 'cheerio';

async function safeCharge(eventName, count = 1) {
  if (!count || count <= 0) return;
  try {
    if (typeof Actor.charge === 'function') {
      await Actor.charge({ eventName, count });
    }
  } catch (err) {
    console.log(`[Charge Info] ${eventName} (${count}): ${err.message}`);
  }
}

async function fetchText(url, timeoutMs = 10000) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    return { finalUrl: res.url || url, text: await res.text() };
  } catch {
    return null;
  }
}

function htmlToCleanMarkdown(url, html) {
  const $ = cheerio.load(html);
  $('script, style, noscript, nav, footer, header, svg, iframe, aside, form, [role="navigation"], [aria-hidden="true"]').remove();

  const title = ($('title').first().text() || $('h1').first().text() || url).replace(/\s+/g, ' ').trim();
  const root = $('main, article, [role="main"]').first().length ? $('main, article, [role="main"]').first() : $('body');

  let headingsCount = 0;
  let codeBlocksCount = 0;
  const blocks = [`# ${title}`, `Source: ${url}`, ''];

  root.find('h1, h2, h3, h4, p, pre, li, table').each((_, el) => {
    const tag = (el.tagName || '').toLowerCase();
    if (tag === 'pre') {
      const codeTxt = $(el).text().trim();
      if (codeTxt) {
        codeBlocksCount++;
        blocks.push('```', codeTxt, '```', '');
      }
      return;
    }
    if (tag === 'table') {
      const rows = [];
      $(el)
        .find('tr')
        .each((ri, tr) => {
          const cells = $(tr)
            .find('th, td')
            .map((__, c) => $(c).text().replace(/\s+/g, ' ').trim())
            .get();
          if (cells.length) {
            rows.push(`| ${cells.join(' | ')} |`);
            if (ri === 0) rows.push(`| ${cells.map(() => '---').join(' | ')} |`);
          }
        });
      if (rows.length) blocks.push(...rows, '');
      return;
    }
    const txt = $(el).text().replace(/\s+/g, ' ').trim();
    if (!txt) return;
    if (tag === 'h1' || tag === 'h2') {
      headingsCount++;
      blocks.push(`## ${txt}`, '');
    } else if (tag === 'h3' || tag === 'h4') {
      headingsCount++;
      blocks.push(`### ${txt}`, '');
    } else if (tag === 'li') {
      blocks.push(`- ${txt}`);
    } else if (txt.length >= 20) {
      blocks.push(txt, '');
    }
  });

  const markdown = blocks.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const wordCount = markdown ? markdown.split(/\s+/).length : 0;
  const estimatedTokens = Math.ceil(markdown.length / 4);

  return { title, markdown, wordCount, estimatedTokens, headingsCount, codeBlocksCount };
}

await Actor.init();

try {
  const input = (await Actor.getInput()) || {};
  const startUrls =
    Array.isArray(input.startUrls) && input.startUrls.length > 0
      ? input.startUrls
      : ['https://dutran917.github.io/tools/'];
  const maxPages = Math.min(10000, Math.max(1, Number(input.maxPages || 50)));
  const urlPathFilter = String(input.urlPathFilter || '').trim();
  const concurrency = Math.min(25, Math.max(1, Number(input.concurrency || 10)));

  const queue = [];
  const queuedSet = new Set();

  function enqueue(u) {
    if (!u || queuedSet.has(u) || queuedSet.size >= maxPages * 4) return;
    if (urlPathFilter && !u.includes(urlPathFilter)) return;
    if (/\.(png|jpg|jpeg|gif|webp|svg|pdf|zip|css|js|ico|woff2?)$/i.test(u.split('?')[0])) return;
    queuedSet.add(u);
    queue.push(u);
  }

  for (const rawStart of startUrls) {
    let entry;
    try {
      const clean = /^https?:\/\//i.test(String(rawStart).trim())
        ? String(rawStart).trim()
        : `https://${String(rawStart).trim()}`;
      entry = new URL(clean);
    } catch {
      continue;
    }

    if (entry.pathname.endsWith('.xml')) {
      const sm = await fetchText(entry.href, 10000);
      if (sm) {
        for (const m of sm.text.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) enqueue(m[1].trim());
      }
    } else {
      enqueue(entry.href);
      const basePath = entry.pathname && entry.pathname !== '/' ? entry.pathname.replace(/\/+$/, '') : '';
      const [rootSm, subSm] = await Promise.all([
        fetchText(`${entry.origin}/sitemap.xml`, 8000),
        basePath ? fetchText(`${entry.origin}${basePath}/sitemap.xml`, 8000) : Promise.resolve(null),
      ]);
      const smTxt = (subSm && subSm.text.includes('<loc>') ? subSm.text : '') || (rootSm ? rootSm.text : '');
      for (const m of smTxt.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) enqueue(m[1].trim());
    }
  }

  const allowedOrigins = new Set(
    startUrls
      .map((u) => {
        try {
          return new URL(/^https?:\/\//i.test(u) ? u : `https://${u}`).origin;
        } catch {
          return null;
        }
      })
      .filter(Boolean)
  );

  let extractedCount = 0;

  async function worker() {
    while (queue.length > 0 && extractedCount < maxPages) {
      const targetUrl = queue.shift();
      if (!targetUrl) break;
      const res = await fetchText(targetUrl, 10000);
      if (!res || !/<html|<body|<h1|<main/i.test(res.text)) continue;

      if (extractedCount >= maxPages) break;
      const doc = htmlToCleanMarkdown(res.finalUrl, res.text);
      if (doc.wordCount < 15) continue;

      extractedCount++;
      await Actor.pushData({
        url: res.finalUrl,
        title: doc.title,
        wordCount: doc.wordCount,
        estimatedTokens: doc.estimatedTokens,
        headingsCount: doc.headingsCount,
        codeBlocksCount: doc.codeBlocksCount,
        markdown: doc.markdown,
        extractedAt: new Date().toISOString(),
      });
      await safeCharge('MARKDOWN_PAGE_EXTRACTED', 1);

      if (queue.length < maxPages) {
        const $ = cheerio.load(res.text);
        $('a[href]').each((_, a) => {
          try {
            const next = new URL($(a).attr('href'), res.finalUrl);
            next.hash = '';
            if (allowedOrigins.has(next.origin)) enqueue(next.href);
          } catch {}
        });
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  console.log(`Extracted ${extractedCount} clean RAG Markdown pages.`);
} finally {
  await Actor.exit();
}
