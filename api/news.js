
import Parser from 'rss-parser';

const parser = new Parser({
  timeout: 7000,
  headers: {
    'User-Agent': 'TheBengalJournal/4.0 (News Aggregator)'
  }
});

const TZ = 'Asia/Dhaka';

// ==========================================
// 1. NEWS SOURCES
// ==========================================

const SOURCE_LIST = [
  // Bangladesh — 20 newspapers
  { name: 'Prothom Alo', domain: 'prothomalo.com', feeds: ['https://www.prothomalo.com/feed/'] },
  { name: 'Bangladesh Pratidin', domain: 'bd-pratidin.com', feeds: ['https://www.bd-pratidin.com/rss.xml'] },
  { name: 'Jugantor', domain: 'jugantor.com', feeds: ['https://www.jugantor.com/feed/rss.xml', 'https://www.jugantor.com/rss.xml'] },
  { name: 'Kaler Kantho', domain: 'kalerkantho.com', feeds: ['https://www.kalerkantho.com/rss.xml'] },
  { name: 'The Daily Ittefaq', domain: 'ittefaq.com.bd', feeds: ['https://www.ittefaq.com.bd/rss.xml'] },
  { name: 'Samakal', domain: 'samakal.com', feeds: ['https://samakal.com/feed', 'https://samakal.com/rss.xml'] },
  { name: 'Janakantha', domain: 'dailyjanakantha.com', feeds: ['https://www.dailyjanakantha.com/rss.xml'] },
  { name: 'Amader Shomoy', domain: 'dainikamadershomoy.com', feeds: ['https://www.dainikamadershomoy.com/feed'] },
  { name: 'Manab Zamin', domain: 'mzamin.com', feeds: ['https://mzamin.com/rss.xml'] },
  { name: 'Bhorer Kagoj', domain: 'bhorerkagoj.com', feeds: ['https://www.bhorerkagoj.com/feed'] },
  { name: 'The Sangbad', domain: 'sangbad.net.bd', feeds: ['https://sangbad.net.bd/feed/'] },
  { name: 'Daily Inqilab', domain: 'dailyinqilab.com', feeds: ['https://www.dailyinqilab.com/feed'] },
  { name: 'Alokito Bangladesh', domain: 'alokitobangladesh.com', feeds: ['https://www.alokitobangladesh.com/feed'] },
  { name: 'Bonik Barta', domain: 'bonikbarta.net', feeds: ['https://bonikbarta.net/feed'] },
  { name: 'Desh Rupantor', domain: 'deshrupantor.com', feeds: ['https://www.deshrupantor.com/feed'] },
  { name: 'Ajker Patrika', domain: 'ajkerpatrika.com', feeds: ['https://www.ajkerpatrika.com/feed'] },
  { name: 'Daily Naya Diganta', domain: 'dailynayadiganta.com', feeds: ['https://www.dailynayadiganta.com/rss.xml'] },
  { name: 'Jaijaidin', domain: 'jaijaidinbd.com', feeds: ['https://www.jaijaidinbd.com/feed'] },
  { name: 'Kalbela', domain: 'kalbela.com', feeds: ['https://www.kalbela.com/feed'] },
  { name: 'Amar Desh', domain: 'amardesh.com', feeds: ['https://www.amardesh.com/feed'] },

  // International — 4 sources
  { name: 'BBC News', domain: 'bbc.com', feeds: ['https://feeds.bbci.co.uk/news/world/rss.xml'] },
  { name: 'The Guardian', domain: 'theguardian.com', feeds: ['https://www.theguardian.com/world/rss'] },
  { name: 'Al Jazeera', domain: 'aljazeera.com', feeds: ['https://www.aljazeera.com/xml/rss/all.xml'] },
  { name: 'Reuters', domain: 'reuters.com', feeds: ['https://feeds.reuters.com/reuters/worldNews'] }
];

const SOURCES = SOURCE_LIST.map((source, index) => ({
  ...source,
  type: index < 20 ? 'bangladesh' : 'international'
}));

// ==========================================
// 2. TEXT AND URL HELPERS
// ==========================================

function cleanText(value = '') {
  return String(value)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/\s+/g, ' ')
    .trim();
}

function safeHttpUrl(value) {
  try {
    const url = new URL(String(value || ''));

    if (!['http:', 'https:'].includes(url.protocol)) {
      return '';
    }

    return url.href;
  } catch {
    return '';
  }
}

function googleFallback(source) {
  const query = encodeURIComponent(`site:${source.domain}`);

  if (source.type === 'international') {
    return `https://news.google.com/rss/search?q=${query}&hl=en&gl=US&ceid=US:en`;
  }

  return `https://news.google.com/rss/search?q=${query}&hl=bn&gl=BD&ceid=BD:bn`;
}

// ==========================================
// 3. RSS ARTICLE COLLECTION
// ==========================================

async function readFeed(feedUrl, source) {
  const response = await fetch(feedUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 TheBengalJournal/4.0',
      'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*'
    },
    signal: AbortSignal.timeout(7000)
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const xml = await response.text();

  if (!/<(rss|feed|rdf:RDF)(\s|>)/i.test(xml)) {
    throw new Error('Invalid RSS/Atom response');
  }

  const feed = await parser.parseString(xml);

  return (feed.items || []).map(item => {
    const title = cleanText(item.title);

    const summary = cleanText(
      item.contentSnippet ||
      item.summary ||
      item.description ||
      item.content ||
      ''
    );

    const url = safeHttpUrl(item.link || item.guid || '');

    const dateValue =
      item.isoDate ||
      item.pubDate ||
      item.date ||
      item.updated ||
      null;

    const parsedDate = dateValue ? new Date(dateValue) : null;

    if (
      !title ||
      title.length < 5 ||
      !url ||
      !summary ||
      summary.length < 25
    ) {
      return null;
    }

    return {
      title,
      summary: summary.slice(0, 650),
      url,
      published:
        parsedDate && !Number.isNaN(parsedDate.getTime())
          ? parsedDate.toISOString()
          : null,
      source: source.name,
      sources: [source.name],
      sourceType: source.type
    };
  }).filter(Boolean);
}

// ==========================================
// 4. SOURCE FETCH WITH FALLBACK
// ==========================================

async function fetchSource(source) {
  const urls = [
    ...source.feeds,
    googleFallback(source)
  ];

  try {
    const result = await Promise.any(
      urls.map(async url => {
        const articles = await readFeed(url, source);

        if (!articles.length) {
          throw new Error('No usable articles');
        }

        return {
          feed: url,
          articles
        };
      })
    );

    return {
      name: source.name,
      type: source.type,
      success: true,
      feed: result.feed,
      articles: result.articles,
      error: null
    };

  } catch (error) {
    const reasons =
      error instanceof AggregateError
        ? error.errors
        : [error];

    return {
      name: source.name,
      type: source.type,
      success: false,
      feed: null,
      articles: [],
      error: reasons
        .map(item => item?.message || 'Feed failed')
        .join('; ')
        .slice(0, 240)
    };
  }
}

// ==========================================
// 5. DUPLICATE ARTICLE REMOVAL
// ==========================================

function normalizeTitle(title) {
  return cleanText(title)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}

function canonicalUrl(value) {
  try {
    const url = new URL(value);

    url.hash = '';

    [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_term',
      'utm_content',
      'fbclid',
      'gclid'
    ].forEach(key => url.searchParams.delete(key));

    return url.href.replace(/\/$/, '');
  } catch {
    return value;
  }
}

function mergeDuplicates(items) {
  const byTitle = new Map();
  const byUrl = new Map();
  const output = [];

  for (const article of items) {
    const titleKey = `${article.sourceType}:${normalizeTitle(article.title)}`;
    const urlKey = canonicalUrl(article.url);

    const existing =
      byUrl.get(`${article.sourceType}:${urlKey}`) ||
      byTitle.get(titleKey);

    if (existing) {
      existing.sources = [
        ...new Set([
          ...(existing.sources || [existing.source]),
          ...(article.sources || [article.source])
        ])
      ];

      if (
        (article.summary || '').length >
        (existing.summary || '').length
      ) {
        existing.summary = article.summary;
      }

      if (!existing.published && article.published) {
        existing.published = article.published;
      }

      continue;
    }

    const copy = {
      ...article,
      sources: [...new Set(article.sources || [article.source])]
    };

    byTitle.set(titleKey, copy);
    byUrl.set(`${article.sourceType}:${urlKey}`, copy);

    output.push(copy);
  }

  return output;
}

// ==========================================
// 6. NEWS CATEGORIES
// ==========================================

const CATEGORY_RULES = [
  ['Political', /নির্বাচন|ভোট|রাজনীতি|রাজনৈতিক|সংসদ|মন্ত্রিসভা|প্রধানমন্ত্রী|রাষ্ট্রপতি|বিএনপি|জামায়াত|ইসি|politic|election|parliament|minister|prime minister|president|government|opposition|diplomacy/i],

  ['Business & Economy', /অর্থনীতি|ব্যবসা|বাণিজ্য|শেয়ারবাজার|পুঁজিবাজার|ব্যাংক|ডলার|রেমিট্যান্স|রপ্তানি|আমদানি|মূল্যস্ফীতি|বাজেট|business|economy|market|stock|bank|dollar|currency|inflation|trade|export|import|finance|budget|gdp/i],

  ['Science & Technology', /প্রযুক্তি|বিজ্ঞান|কৃত্রিম বুদ্ধিমত্তা|এআই|ইন্টারনেট|সাইবার|মহাকাশ|গবেষণা|আবিষ্কার|রোবট|technology|science|artificial intelligence|\bAI\b|internet|cyber|space|research|robot|software|innovation/i],

  ['Sports', /খেলা|ক্রিকেট|ফুটবল|টেস্ট|টি-টোয়েন্টি|বিশ্বকাপ|অলিম্পিক|বিপিএল|আইপিএল|ম্যাচ|গোল|উইকেট|রান|sports|cricket|football|soccer|tennis|world cup|olympic|match|goal|wicket/i],

  ['Culture & Entertainment', /বিনোদন|সিনেমা|চলচ্চিত্র|নাটক|সংগীত|গান|অভিনেতা|অভিনেত্রী|শিল্পী|সংস্কৃতি|সাহিত্য|তারকা|entertainment|film|movie|cinema|music|actor|actress|culture|literature|celebrity|festival/i],

  ['International', /যুক্তরাষ্ট্র|আমেরিকা|চীন|রাশিয়া|ইউক্রেন|গাজা|ইসরায়েল|ফিলিস্তিন|জাতিসংঘ|ভারত|পাকিস্তান|মিয়ানমার|ইরান|আন্তর্জাতিক|united states|america|china|russia|ukraine|gaza|israel|palestine|united nations|india|pakistan|myanmar|iran|global|foreign/i]
];

function categorize(article) {
  const text = `${article.title || ''} ${article.summary || ''}`;

  for (const [category, pattern] of CATEGORY_RULES) {
    if (pattern.test(text)) {
      return category;
    }
  }

  if (article.sourceType === 'international') {
    return 'International';
  }

  return 'National';
}

// ==========================================
// 7. IMPORTANCE RANKING
// ==========================================

const IMPORTANCE_TERMS = [
  [/প্রধানমন্ত্রী|রাষ্ট্রপতি|সংসদ|নির্বাচন|জাতীয়|জরুরি|সুপ্রিম কোর্ট|prime minister|president|parliament|election|national emergency|supreme court/i, 5],

  [/যুদ্ধ|হামলা|বিস্ফোরণ|দুর্যোগ|ভূমিকম্প|ঘূর্ণিঝড়|বন্যা|মৃত্যু|নিহত|সংঘর্ষ|যুদ্ধবিরতি|war|attack|explosion|disaster|earthquake|cyclone|flood|killed|dead|ceasefire/i, 4],

  [/নীতি|চুক্তি|বাজেট|অর্থনীতি|ব্যাংক|মূল্যস্ফীতি|রায়|মামলা|প্রতিবাদ|ধর্মঘট|policy|agreement|budget|economy|bank|inflation|verdict|court|protest|strike/i, 3],

  [/উন্নয়ন|প্রকল্প|শিক্ষা|স্বাস্থ্য|গবেষণা|প্রযুক্তি|development|project|education|health|research|technology/i, 2]
];

function importanceScore(article, nowMs) {
  const text = `${article.title || ''} ${article.summary || ''}`;

  let score = 0;

  for (const [pattern, points] of IMPORTANCE_TERMS) {
    if (pattern.test(text)) {
      score += points;
    }
  }

  const ageHours = article.published
    ? Math.max(
        0,
        (nowMs - new Date(article.published).getTime()) / 3600000
      )
    : 36;

  score += Math.max(0, 5 - ageHours / 5);

  score += Math.min(
    2,
    Math.max(0, (article.sources?.length || 1) - 1)
  );

  return Number(score.toFixed(2));
}

// ==========================================
// 8. BANGLADESH DATE HELPERS
// ==========================================

function dhakaDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(date);

  const get = type =>
    parts.find(part => part.type === type)?.value;

  return `${get('year')}-${get('month')}-${get('day')}`;
}

function dateInDhaka(value) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return dhakaDate(date);
}

// ==========================================
// 9. MAIN API HANDLER
// ==========================================

export const config = {
  maxDuration: 30
};

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'GET') {
    return res.status(405).json({
      error: 'Method not allowed'
    });
  }

  try {
    // Fetch all 24 sources concurrently.
    const results = await Promise.all(
      SOURCES.map(fetchSource)
    );

    // Collect all available articles.
    const allArticles = results.flatMap(
      result => result.articles
    );

    const articles = mergeDuplicates(allArticles);

    const now = new Date();
    const nowMs = now.getTime();
    const today = dhakaDate(now);

    // Add category and importance.
    for (const article of articles) {
      article.category = categorize(article);
      article.importance = importanceScore(article, nowMs);
    }

    // Separate National and International.
    const nationalArticles = articles.filter(
      article => article.sourceType === 'bangladesh'
    );

    const internationalArticles = articles.filter(
      article => article.sourceType === 'international'
    );

    // Latest publication first.
    const sortLatest = (a, b) =>
      new Date(b.published || 0) -
      new Date(a.published || 0);

    nationalArticles.sort(sortLatest);
    internationalArticles.sort(sortLatest);

    // Today's Top 20 — Bangladesh only.
    const todayTop = nationalArticles
      .filter(article =>
        dateInDhaka(article.published) === today
      )
      .sort((a, b) =>
        b.importance - a.importance ||
        sortLatest(a, b)
      )
      .slice(0, 20);

    // Latest 25 Bangladesh articles.
    const recent = nationalArticles.slice(0, 25);

    // Latest 25 International articles.
    const international = internationalArticles.slice(0, 25);

    // Source diagnostics.
    const sourceDiagnostics = results.map(result => ({
      name: result.name,
      type: result.type,
      status: result.success ? 'working' : 'failed',
      articles: result.articles.length,
      feed: result.feed,
      error: result.error
    }));

    const workingSources = results
      .filter(result => result.success)
      .map(result => result.name);

    // Final response.
    return res.status(200).json({
      todayTop,
      recent,
      international,

      // Compatibility fields.
      top: todayTop.slice(0, 12),
      more: recent,

      sourcesConfigured: SOURCES.length,
      sourcesWorking: workingSources.length,
      workingSources,
      sourceDiagnostics,

      total: articles.length,
      nationalTotal: nationalArticles.length,
      internationalTotal: internationalArticles.length,

      date: now.toLocaleDateString('bn-BD', {
        timeZone: TZ,
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }),

      updatedAt: now.toISOString()
    });

  } catch (error) {
    console.error('News API Error:', error);

    return res.status(500).json({
      error: 'News server failed',
      message: 'সংবাদ সংগ্রহ করতে সমস্যা হয়েছে।'
    });
  }
}
