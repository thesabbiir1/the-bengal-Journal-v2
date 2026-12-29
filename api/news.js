
import Parser from 'rss-parser';

const parser = new Parser({
  timeout: 10000,
  headers: {
    'User-Agent': 'TheBengalJournal/2.0 (News Aggregator)'
  }
});

// 20 Bangladeshi newspaper sources
const SOURCES = [
  {
    name: 'Prothom Alo',
    domain: 'prothomalo.com',
    feeds: ['https://www.prothomalo.com/feed/']
  },
  {
    name: 'Bangladesh Pratidin',
    domain: 'bd-pratidin.com',
    feeds: ['https://www.bd-pratidin.com/rss.xml']
  },
  {
    name: 'Jugantor',
    domain: 'jugantor.com',
    feeds: [
      'https://www.jugantor.com/feed/rss.xml',
      'https://www.jugantor.com/rss.xml'
    ]
  },
  {
    name: 'Kaler Kantho',
    domain: 'kalerkantho.com',
    feeds: ['https://www.kalerkantho.com/rss.xml']
  },
  {
    name: 'The Daily Ittefaq',
    domain: 'ittefaq.com.bd',
    feeds: ['https://www.ittefaq.com.bd/rss.xml']
  },
  {
    name: 'Samakal',
    domain: 'samakal.com',
    feeds: [
      'https://samakal.com/feed',
      'https://samakal.com/rss.xml'
    ]
  },
  {
    name: 'Janakantha',
    domain: 'dailyjanakantha.com',
    feeds: ['https://www.dailyjanakantha.com/rss.xml']
  },
  {
    name: 'Amader Shomoy',
    domain: 'dainikamadershomoy.com',
    feeds: ['https://www.dainikamadershomoy.com/feed']
  },
  {
    name: 'Manab Zamin',
    domain: 'mzamin.com',
    feeds: ['https://mzamin.com/rss.xml']
  },
  {
    name: 'Bhorer Kagoj',
    domain: 'bhorerkagoj.com',
    feeds: ['https://www.bhorerkagoj.com/feed']
  },
  {
    name: 'The Sangbad',
    domain: 'sangbad.net.bd',
    feeds: ['https://sangbad.net.bd/feed/']
  },
  {
    name: 'Daily Inqilab',
    domain: 'dailyinqilab.com',
    feeds: ['https://www.dailyinqilab.com/feed']
  },
  {
    name: 'Alokito Bangladesh',
    domain: 'alokitobangladesh.com',
    feeds: ['https://www.alokitobangladesh.com/feed']
  },
  {
    name: 'Bonik Barta',
    domain: 'bonikbarta.net',
    feeds: ['https://bonikbarta.net/feed']
  },
  {
    name: 'Desh Rupantor',
    domain: 'deshrupantor.com',
    feeds: ['https://www.deshrupantor.com/feed']
  },
  {
    name: 'Ajker Patrika',
    domain: 'ajkerpatrika.com',
    feeds: ['https://www.ajkerpatrika.com/feed']
  },
  {
    name: 'Daily Naya Diganta',
    domain: 'dailynayadiganta.com',
    feeds: ['https://www.dailynayadiganta.com/rss.xml']
  },
  {
    name: 'Jaijaidin',
    domain: 'jaijaidinbd.com',
    feeds: ['https://www.jaijaidinbd.com/feed']
  },
  {
    name: 'Kalbela',
    domain: 'kalbela.com',
    feeds: ['https://www.kalbela.com/feed']
  },
  {
    name: 'Amar Desh',
    domain: 'amardesh.com',
    feeds: ['https://www.amardesh.com/feed']
  }
];

// Google News RSS fallback
function googleFallback(domain) {
  const query = encodeURIComponent(`site:${domain}`);
  return `https://news.google.com/rss/search?q=${query}&hl=bn&gl=BD&ceid=BD:bn`;
}

// Clean HTML and RSS text
function cleanText(value = '') {
  return String(value)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

// Read RSS feed and keep only articles with summaries
async function readFeed(url, sourceName) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 TheBengalJournal/2.0',
      'Accept': 'application/rss+xml, application/xml, text/xml, */*'
    },
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const xml = await response.text();

  if (!xml.includes('<rss') && !xml.includes('<feed')) {
    throw new Error('Invalid RSS response');
  }

  const feed = await parser.parseString(xml);

  return (feed.items || []).map(item => {
    const title = cleanText(item.title);

    const summary = cleanText(
      item.contentSnippet ||
      item.description ||
      item.content ||
      ''
    );

    const url = item.link || item.guid || '';

    // Skip articles without a proper summary
    if (
      !title ||
      !url ||
      !summary ||
      summary.length < 40
    ) {
      return null;
    }

    const dateValue =
      item.isoDate ||
      item.pubDate ||
      item.date ||
      null;

    const parsedDate = dateValue ? new Date(dateValue) : null;

    return {
      title,
      summary: summary.slice(0, 500),
      url,
      published:
        parsedDate && !Number.isNaN(parsedDate.getTime())
          ? parsedDate.toISOString()
          : null,
      source: sourceName,
      sources: [sourceName],
      category: 'সর্বশেষ'
    };
  }).filter(Boolean);
}

// Fetch each source with automatic fallback
async function fetchSource(source) {
  const urls = [
    ...source.feeds,
    googleFallback(source.domain)
  ];

  for (const url of urls) {
    try {
      const articles = await readFeed(url, source.name);

      if (articles.length > 0) {
        return {
          name: source.name,
          success: true,
          articles
        };
      }
    } catch (error) {
      // Try the next feed automatically.
    }
  }

  return {
    name: source.name,
    success: false,
    articles: []
  };
}

// Normalize titles for duplicate detection
function normalizeTitle(title) {
  return cleanText(title)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}

// Remove duplicate news
function mergeDuplicates(articles) {
  const unique = new Map();

  for (const article of articles) {
    const key = normalizeTitle(article.title);

    if (!key) continue;

    if (unique.has(key)) {
      const existing = unique.get(key);

      existing.sources = [
        ...new Set([
          ...existing.sources,
          ...article.sources
        ])
      ];

      continue;
    }

    unique.set(key, article);
  }

  return [...unique.values()];
}

// Main API handler
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'GET') {
    return res.status(405).json({
      error: 'Method not allowed'
    });
  }

  try {
    const results = await Promise.allSettled(
      SOURCES.map(source => fetchSource(source))
    );

    const successfulSources = [];
    const allArticles = [];

    for (const result of results) {
      if (result.status !== 'fulfilled') continue;

      const data = result.value;

      if (data.success) {
        successfulSources.push(data.name);
        allArticles.push(...data.articles);
      }
    }

    // Keep only summarized and unique articles
    const articles = mergeDuplicates(allArticles);

    // Sort newest first
    articles.sort((a, b) => {
      const dateA = a.published
        ? new Date(a.published).getTime()
        : 0;

      const dateB = b.published
        ? new Date(b.published).getTime()
        : 0;

      return dateB - dateA;
    });

    const now = new Date();

    return res.status(200).json({
      top: articles.slice(0, 12),
      more: articles.slice(12, 72),

      sourcesConfigured: SOURCES.length,
      sourcesWorking: successfulSources.length,

      workingSources: successfulSources,

      date: now.toLocaleDateString('bn-BD', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }),

      total: articles.length,
      updatedAt: now.toISOString(),

      note:
        articles.length === 0
          ? 'পর্যাপ্ত সারাংশসহ কোনো সংবাদ পাওয়া যায়নি।'
          : successfulSources.length < SOURCES.length
            ? 'কিছু সংবাদ উৎস সাময়িকভাবে কাজ করছে না।'
            : null
    });

  } catch (error) {
    console.error('News API Error:', error);

    return res.status(500).json({
      error: 'News server failed',
      message: 'সংবাদ সংগ্রহ করতে সমস্যা হয়েছে।'
    });
  }
}

