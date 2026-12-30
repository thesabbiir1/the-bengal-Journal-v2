import Parser from 'rss-parser';

const parser = new Parser({
  timeout: 10000,
  headers: {
    'User-Agent': 'TheBengalJournal/3.0'
  }
});

const SOURCES = [
  { name: 'Prothom Alo', domain: 'prothomalo.com', feeds: ['https://www.prothomalo.com/feed/'] },
  { name: 'Bangladesh Pratidin', domain: 'bd-pratidin.com', feeds: ['https://www.bd-pratidin.com/rss.xml'] },
  { name: 'Jugantor', domain: 'jugantor.com', feeds: ['https://www.jugantor.com/feed/rss.xml'] },
  { name: 'Kaler Kantho', domain: 'kalerkantho.com', feeds: ['https://www.kalerkantho.com/rss.xml'] },
  { name: 'The Daily Ittefaq', domain: 'ittefaq.com.bd', feeds: ['https://www.ittefaq.com.bd/rss.xml'] },
  { name: 'Samakal', domain: 'samakal.com', feeds: ['https://samakal.com/feed'] },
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

  { name: 'BBC News', domain: 'bbc.com', feeds: ['https://feeds.bbci.co.uk/news/world/rss.xml'] },
  { name: 'The Guardian', domain: 'theguardian.com', feeds: ['https://www.theguardian.com/world/rss'] },
  { name: 'Al Jazeera', domain: 'aljazeera.com', feeds: ['https://www.aljazeera.com/xml/rss/all.xml'] },
  { name: 'Reuters', domain: 'reuters.com', feeds: ['https://feeds.reuters.com/reuters/worldNews'] }
];

const CATEGORIES = [
  { name: 'Political', words: ['রাজনীতি', 'নির্বাচন', 'সরকার', 'সংসদ', 'মন্ত্রী', 'দল', 'প্রধানমন্ত্রী', 'রাষ্ট্রপতি', 'politics', 'election', 'government', 'parliament'] },
  { name: 'National', words: ['বাংলাদেশ', 'জাতীয়', 'দেশে', 'ঢাকা', 'জেলা', 'পুলিশ', 'আদালত', 'শিক্ষা', 'স্বাস্থ্য', 'bangladesh', 'national'] },
  { name: 'International', words: ['বিশ্ব', 'আন্তর্জাতিক', 'যুক্তরাষ্ট্র', 'ভারত', 'চীন', 'ইরান', 'ইসরায়েল', 'জাতিসংঘ', 'world', 'international', 'global'] },
  { name: 'Business & Economy', words: ['অর্থনীতি', 'ব্যবসা', 'বাজার', 'শেয়ার', 'ব্যাংক', 'ডলার', 'রপ্তানি', 'আমদানি', 'মূল্যস্ফীতি', 'economy', 'business', 'market'] },
  { name: 'Science & Technology', words: ['প্রযুক্তি', 'বিজ্ঞান', 'কৃত্রিম বুদ্ধিমত্তা', 'এআই', 'মহাকাশ', 'গবেষণা', 'technology', 'science', 'artificial intelligence', 'space'] },
  { name: 'Sports', words: ['খেলা', 'ক্রিকেট', 'ফুটবল', 'বিশ্বকাপ', 'ম্যাচ', 'গোল', 'টেস্ট', 'sports', 'cricket', 'football', 'match'] },
  { name: 'Culture & Entertainment', words: ['বিনোদন', 'সিনেমা', 'চলচ্চিত্র', 'সংগীত', 'নাটক', 'অভিনেতা', 'সংস্কৃতি', 'entertainment', 'film', 'music', 'culture'] }
];

function clean(value = '') {
  return String(value)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function googleFallback(domain) {
  return `https://news.google.com/rss/search?q=${encodeURIComponent(`site:${domain}`)}&hl=bn&gl=BD&ceid=BD:bn`;
}

function categoryOf(article) {
  const text = `${article.title} ${article.summary}`.toLowerCase();

  let best = 'National';
  let highest = 0;

  for (const category of CATEGORIES) {
    const score = category.words.reduce(
      (sum, word) => sum + (text.includes(word.toLowerCase()) ? 1 : 0),
      0
    );

    if (score > highest) {
      highest = score;
      best = category.name;
    }
  }

  if (article.international && highest === 0) return 'International';
  return best;
}

function normalize(title) {
  return clean(title).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

function mergeDuplicates(items) {
  const map = new Map();

  for (const item of items) {
    const key = normalize(item.title);
    if (!key) continue;

    if (map.has(key)) {
      const old = map.get(key);
      old.sources = [...new Set([...old.sources, ...item.sources])];
      continue;
    }

    map.set(key, item);
  }

  return [...map.values()];
}

async function readFeed(feedUrl, source) {
  const response = await fetch(feedUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 TheBengalJournal/3.0',
      Accept: 'application/rss+xml, application/xml, text/xml, */*'
    },
    signal: AbortSignal.timeout(12000)
  });

  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const xml = await response.text();
  if (!xml.includes('<rss') && !xml.includes('<feed')) {
    throw new Error('Invalid RSS');
  }

  const feed = await parser.parseString(xml);

  return (feed.items || []).map(item => {
    const title = clean(item.title);
    const summary = clean(
      item.contentSnippet || item.description || item.content || title
    );

    const link = item.link || item.guid || '';
    const date = new Date(item.isoDate || item.pubDate || item.date || '');

    if (!title || !link) return null;

    return {
      title,
      summary: summary.slice(0, 500),
      url: link,
      published: Number.isNaN(date.getTime()) ? null : date.toISOString(),
      source: source.name,
      sources: [source.name],
      international: source.international || false
    };
  }).filter(Boolean);
}

async function fetchSource(source) {
  const urls = [...source.feeds, googleFallback(source.domain)];

  for (const url of urls) {
    try {
      const articles = await readFeed(url, source);

      if (articles.length) {
        return {
          name: source.name,
          success: true,
          articles
        };
      }
    } catch {
      // Try next feed.
    }
  }

  return {
    name: source.name,
    success: false,
    articles: []
  };
}

function scoreArticle(article, allArticles) {
  const text = `${article.title} ${article.summary}`.toLowerCase();
  let score = article.sources.length * 5;

  const important = [
    'প্রধানমন্ত্রী', 'রাষ্ট্রপতি', 'নির্বাচন', 'যুদ্ধ',
    'সংকট', 'মৃত্যু', 'চুক্তি', 'বিশ্বকাপ', 'অর্থনীতি',
    'breaking', 'election', 'war', 'crisis', 'president',
    'prime minister', 'agreement'
  ];

  for (const word of important) {
    if (text.includes(word)) score += 3;
  }

  if (article.published) {
    const age = Date.now() - new Date(article.published).getTime();
    if (age < 6 * 60 * 60 * 1000) score += 5;
    else if (age < 24 * 60 * 60 * 1000) score += 2;
  }

  return score;
}

function groupByCategory(articles) {
  return CATEGORIES.map(category => ({
    category: category.name,
    articles: articles.filter(a => a.category === category.name)
  })).filter(group => group.articles.length > 0);
}

function dateKey(date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);
}

async function redisRequest(command, args = []) {
  const endpoint = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!endpoint || !token) return null;

  const response = await fetch(
    `${endpoint}/${command}/${args.map(encodeURIComponent).join('/')}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8000)
    }
  );

  if (!response.ok) throw new Error(`Redis HTTP ${response.status}`);

  return response.json();
}

async function saveArchive(key, articles) {
  try {
    await redisRequest('set', [key, JSON.stringify(articles)]);
    await redisRequest('expire', [key, '2592000']);
  } catch (error) {
    console.error('Archive save failed:', error.message);
  }
}

async function loadArchive(key) {
  try {
    const result = await redisRequest('get', [key]);
    return result?.result ? JSON.parse(result.result) : [];
  } catch (error) {
    console.error('Archive read failed:', error.message);
    return [];
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const results = await Promise.allSettled(
      SOURCES.map(fetchSource)
    );

    const successfulSources = [];
    const failedSources = [];
    const allArticles = [];

    for (const result of results) {
      if (result.status !== 'fulfilled') continue;

      const data = result.value;

      if (data.success) {
        successfulSources.push(data.name);
        allArticles.push(...data.articles);
      } else {
        failedSources.push(data.name);
      }
    }

    const now = new Date();
    const todayKey = dateKey(now);
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);

    const yesterdayKey = dateKey(yesterday);

    const articles = mergeDuplicates(allArticles)
      .map(article => ({
        ...article,
        category: categoryOf(article)
      }))
      .sort((a, b) => {
        return new Date(b.published || 0) - new Date(a.published || 0);
      });

    const todayArticles = articles.filter(article =>
      article.published &&
      dateKey(new Date(article.published)) === todayKey
    );

    const ranked = todayArticles
      .map(article => ({
        ...article,
        importance: scoreArticle(article)
      }))
      .sort((a, b) => b.importance - a.importance);

    const todayTop20 = ranked.slice(0, 20);
    const recent = articles.slice(0, 35);

    const archiveKey = `tbj:archive:${todayKey}`;

    const previousArchive = await loadArchive(archiveKey);
    const archiveMap = new Map();

    for (const item of [...previousArchive, ...articles]) {
      archiveMap.set(normalize(item.title), item);
    }

    await saveArchive(
      archiveKey,
      [...archiveMap.values()].slice(0, 500)
    );

    const yesterdayArchive = await loadArchive(
      `tbj:archive:${yesterdayKey}`
    );

    const yesterdayTop20 = yesterdayArchive
      .map(article => ({
        ...article,
        importance: scoreArticle(article)
      }))
      .sort((a, b) => b.importance - a.importance)
      .slice(0, 20);

    return res.status(200).json({
      todayTop20,
      recent,
      yesterdayTop20,

      top: todayTop20,
      more: recent,

      groups: {
        today: groupByCategory(todayTop20),
        recent: groupByCategory(recent),
        yesterday: groupByCategory(yesterdayTop20)
      },

      sourcesConfigured: SOURCES.length,
      sourcesWorking: successfulSources.length,
      workingSources: successfulSources,
      failedSources,

      total: articles.length,
      updatedAt: now.toISOString(),
      archiveEnabled: Boolean(
        process.env.UPSTASH_REDIS_REST_URL &&
        process.env.UPSTASH_REDIS_REST_TOKEN
      ),

      date: now.toLocaleDateString('bn-BD', {
        timeZone: 'Asia/Dhaka',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    });

  } catch (error) {
    console.error('News API Error:', error);

    return res.status(500).json({
      error: 'News server failed',
      message: 'সংবাদ সংগ্রহ করতে সমস্যা হয়েছে।'
    });
  }
}
