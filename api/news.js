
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
  // Bangladesh — Bangla-first publishers
  { name:'Prothom Alo', domain:'prothomalo.com', type:'bangladesh', feeds:['https://www.prothomalo.com/feed/'] },
  { name:'Bangladesh Pratidin', domain:'bd-pratidin.com', type:'bangladesh', feeds:['https://www.bd-pratidin.com/rss.xml'] },
  { name:'Jugantor', domain:'jugantor.com', type:'bangladesh', feeds:['https://www.jugantor.com/feed/rss.xml','https://www.jugantor.com/rss.xml'] },
  { name:'Kaler Kantho', domain:'kalerkantho.com', type:'bangladesh', feeds:['https://www.kalerkantho.com/rss.xml'] },
  { name:'The Daily Ittefaq', domain:'ittefaq.com.bd', type:'bangladesh', feeds:['https://www.ittefaq.com.bd/rss.xml'] },
  { name:'Samakal', domain:'samakal.com', type:'bangladesh', feeds:['https://samakal.com/feed','https://samakal.com/rss.xml'] },
  { name:'Janakantha', domain:'dailyjanakantha.com', type:'bangladesh', feeds:['https://www.dailyjanakantha.com/rss.xml'] },
  { name:'Amader Shomoy', domain:'dainikamadershomoy.com', type:'bangladesh', feeds:['https://www.dainikamadershomoy.com/feed'] },
  { name:'Manab Zamin', domain:'mzamin.com', type:'bangladesh', feeds:['https://mzamin.com/rss.xml'] },
  { name:'Bhorer Kagoj', domain:'bhorerkagoj.com', type:'bangladesh', feeds:['https://www.bhorerkagoj.com/feed'] },
  { name:'The Sangbad', domain:'sangbad.net.bd', type:'bangladesh', feeds:['https://sangbad.net.bd/feed/'] },
  { name:'Daily Inqilab', domain:'dailyinqilab.com', type:'bangladesh', feeds:['https://www.dailyinqilab.com/feed'] },
  { name:'Alokito Bangladesh', domain:'alokitobangladesh.com', type:'bangladesh', feeds:['https://www.alokitobangladesh.com/feed'] },
  { name:'Bonik Barta', domain:'bonikbarta.net', type:'bangladesh', feeds:['https://bonikbarta.net/feed'] },
  { name:'Desh Rupantor', domain:'deshrupantor.com', type:'bangladesh', feeds:['https://www.deshrupantor.com/feed'] },
  { name:'Ajker Patrika', domain:'ajkerpatrika.com', type:'bangladesh', feeds:['https://www.ajkerpatrika.com/feed'] },
  { name:'Daily Naya Diganta', domain:'dailynayadiganta.com', type:'bangladesh', feeds:['https://www.dailynayadiganta.com/rss.xml'] },
  { name:'Jaijaidin', domain:'jaijaidinbd.com', type:'bangladesh', feeds:['https://www.jaijaidinbd.com/feed'] },
  { name:'Kalbela', domain:'kalbela.com', type:'bangladesh', feeds:['https://www.kalbela.com/feed'] },
  { name:'Amar Desh', domain:'amardesh.com', type:'bangladesh', feeds:['https://www.amardesh.com/feed'] },
  { name:'Bangla Tribune', domain:'banglatribune.com', type:'bangladesh', feeds:['https://www.banglatribune.com/feed'] },
  { name:'Dhaka Post', domain:'dhakapost.com', type:'bangladesh', feeds:['https://www.dhakapost.com/rss.xml'] },
  { name:'Jago News 24', domain:'jagonews24.com', type:'bangladesh', feeds:['https://www.jagonews24.com/rss/rss.xml'] },
  { name:'RisingBD', domain:'risingbd.com', type:'bangladesh', feeds:['https://www.risingbd.com/rss/rss.xml'] },
  { name:'Sarabangla', domain:'sarabangla.net', type:'bangladesh', feeds:['https://sarabangla.net/feed/'] },
  { name:'The Daily Star', domain:'thedailystar.net', type:'bangladesh', feeds:['https://www.thedailystar.net/frontpage/rss.xml','https://www.thedailystar.net/news/rss.xml'] },
  { name:'Dhaka Tribune', domain:'dhakatribune.com', type:'bangladesh', feeds:['https://www.dhakatribune.com/feed'] },
  { name:'bdnews24.com', domain:'bdnews24.com', type:'bangladesh', feeds:['https://bdnews24.com/?widgetName=rssfeed&widgetId=1150&getXmlFeed=true'] },
  { name:'The Business Standard', domain:'tbsnews.net', type:'bangladesh', feeds:['https://www.tbsnews.net/rss.xml'] },
  { name:'New Age', domain:'newagebd.net', type:'bangladesh', feeds:['https://www.newagebd.net/rss.xml'] },
  { name:'The Financial Express', domain:'thefinancialexpress.com.bd', type:'bangladesh', feeds:['https://thefinancialexpress.com.bd/feed'] },
  { name:'BSS News', domain:'bssnews.net', type:'bangladesh', feeds:['https://www.bssnews.net/rss.xml'] },
  { name:'UNB', domain:'unb.com.bd', type:'bangladesh', feeds:['https://unb.com.bd/rss.xml'] },
  { name:'Daily Observer', domain:'observerbd.com', type:'bangladesh', feeds:['https://www.observerbd.com/rss.xml'] },
  { name:'Dhaka Mail', domain:'dhakamail.com', type:'bangladesh', feeds:['https://dhakamail.com/feed'] },
  { name:'Somoy News', domain:'somoynews.tv', type:'bangladesh', feeds:['https://www.somoynews.tv/rss.xml'] },

  // International — global, business, science and sport
  { name:'BBC News', domain:'bbc.com', type:'international', feeds:['https://feeds.bbci.co.uk/news/world/rss.xml'] },
  { name:'The Guardian', domain:'theguardian.com', type:'international', feeds:['https://www.theguardian.com/world/rss'] },
  { name:'Al Jazeera', domain:'aljazeera.com', type:'international', feeds:['https://www.aljazeera.com/xml/rss/all.xml'] },
  { name:'Reuters', domain:'reuters.com', type:'international', feeds:['https://feeds.reuters.com/reuters/worldNews'] },
  { name:'Associated Press', domain:'apnews.com', type:'international', feeds:['https://apnews.com/hub/ap-top-news?output=rss'] },
  { name:'CNN', domain:'cnn.com', type:'international', feeds:['http://rss.cnn.com/rss/edition_world.rss'] },
  { name:'NPR', domain:'npr.org', type:'international', feeds:['https://feeds.npr.org/1004/rss.xml'] },
  { name:'France 24', domain:'france24.com', type:'international', feeds:['https://www.france24.com/en/rss'] },
  { name:'DW News', domain:'dw.com', type:'international', feeds:['https://rss.dw.com/rdf/rss-en-all'] },
  { name:'The Washington Post', domain:'washingtonpost.com', type:'international', feeds:['https://feeds.washingtonpost.com/rss/world'] },
  { name:'The New York Times', domain:'nytimes.com', type:'international', feeds:['https://rss.nytimes.com/services/xml/rss/nyt/World.xml'] },
  { name:'The Independent', domain:'independent.co.uk', type:'international', feeds:['https://www.independent.co.uk/news/world/rss'] },
  { name:'The Economist', domain:'economist.com', type:'international', feeds:['https://www.economist.com/the-world-this-week/rss.xml'] },
  { name:'CNBC', domain:'cnbc.com', type:'international', feeds:['https://www.cnbc.com/id/100003114/device/rss/rss.html'] },
  { name:'Financial Times', domain:'ft.com', type:'international', feeds:['https://www.ft.com/world?format=rss'] },
  { name:'The Verge', domain:'theverge.com', type:'international', feeds:['https://www.theverge.com/rss/index.xml'] },
  { name:'ScienceDaily', domain:'sciencedaily.com', type:'international', feeds:['https://www.sciencedaily.com/rss/all.xml'] },
  { name:'ESPN', domain:'espn.com', type:'international', feeds:['https://www.espn.com/espn/rss/news'] },
  { name:'Sky Sports', domain:'skysports.com', type:'international', feeds:['https://www.skysports.com/rss/12040'] },
  { name:'ICC Cricket', domain:'icc-cricket.com', type:'international', feeds:['https://www.icc-cricket.com/rss'] }
];
const SOURCES = SOURCE_LIST;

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

    const summaryCandidates = [
      item.contentSnippet,
      item['content:encoded'],
      item.summary,
      item.description,
      item.content
    ]
      .map(cleanText)
      .filter(text => text.length >= 40 && normalizeTitle(text) !== normalizeTitle(title))
      .sort((a,b) => b.length - a.length);
    const summary = summaryCandidates[0] || '';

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
      summary.length < 40 || normalizeTitle(summary) === normalizeTitle(title)
    ) {
      return null;
    }

    return {
      title,
      summary: summary.slice(0, 520),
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
  ['Cricket', /ক্রিকেট|ক্রিকেটার|উইকেট|ব্যাটসম্যান|বোলার|রান|টেস্ট ক্রিকেট|টি-টোয়েন্টি|বিপিএল|আইপিএল|cricket|cricketer|wicket|batter|bowler|innings|test match|t20|ipl|bpl/i],
  ['Football', /ফুটবল|সকার|গোলরক্ষক|গোল|ফিফা|উয়েফা|প্রিমিয়ার লিগ|চ্যাম্পিয়ন্স লিগ|football|soccer|fifa|uefa|premier league|champions league/i],
  ['Movies', /সিনেমা|চলচ্চিত্র|মুভি|বক্স অফিস|কান চলচ্চিত্র|অস্কার|ফিল্ম|movie|film|box office|cinema|oscars|cannes film/i],
  ['Entertainment', /বিনোদন|নাটক|সংগীত|গান|অভিনেতা|অভিনেত্রী|শিল্পী|তারকা|concert|music|actor|actress|celebrity|entertainment|television|streaming|showbiz/i],
  ['World Politics', /বিশ্ব রাজনীতি|আন্তর্জাতিক রাজনীতি|হোয়াইট হাউস|ক্রেমলিন|যুক্তরাষ্ট্রের নির্বাচন|ইউরোপীয় ইউনিয়ন|ন্যাটো|জাতিসংঘ|রাষ্ট্রপ্রধান|কূটনীতি|white house|kremlin|world politics|geopolitic|nato|united nations|diplomacy|sanctions|presidential election|government coalition/i],
  ['World Economy', /বিশ্ব অর্থনীতি|বৈশ্বিক অর্থনীতি|বিশ্ববাজার|শেয়ারবাজার|পুঁজিবাজার|সুদের হার|কেন্দ্রীয় ব্যাংক|মুদ্রাস্ফীতি|রপ্তানি|আমদানি|global economy|world economy|stock market|markets|central bank|interest rate|inflation|trade|tariff|gdp|recession|finance|business/i],
  ['Science', /বিজ্ঞান|গবেষণা|আবিষ্কার|মহাকাশ|জ্যোতির্বিজ্ঞান|জীববিজ্ঞান|পদার্থবিজ্ঞান|scientific|science|research|discovery|astronomy|biology|physics|space exploration/i],
  ['Technology', /প্রযুক্তি|কৃত্রিম বুদ্ধিমত্তা|এআই|সাইবার|সফটওয়্যার|স্মার্টফোন|চিপ|রোবট|ইন্টারনেট|artificial intelligence|technology|tech|cyber|software|smartphone|chip|robot|internet|startup|app|semiconductor/i]
];
function categorize(article) {
  const text = `${article.title || ''} ${article.summary || ''}`;
  for (const [category, pattern] of CATEGORY_RULES) if (pattern.test(text)) return category;
  return article.sourceType === 'international' ? 'Continental News' : 'National';
}
function detectContinent(article) {
  const text = `${article.title || ''} ${article.summary || ''}`.toLowerCase();
  const regions = [
    ['Asia', /bangladesh|india|pakistan|china|japan|south korea|north korea|taiwan|nepal|bhutan|sri lanka|myanmar|thailand|vietnam|indonesia|malaysia|singapore|philippines|afghanistan|iran|iraq|saudi|israel|palestine|gaza|qatar|uae|asia|ঢাকা|বাংলাদেশ|ভারত|চীন|পাকিস্তান|জাপান|ইরান|ইসরায়েল|ফিলিস্তিন/i],
    ['Europe', /europe|ukraine|russia|france|germany|united kingdom|britain|italy|spain|poland|sweden|norway|finland|netherlands|belgium|switzerland|european union|ইউরোপ|রাশিয়া|ইউক্রেন|ফ্রান্স|জার্মানি/i],
    ['Africa', /africa|nigeria|kenya|ethiopia|sudan|south africa|egypt|ghana|somalia|congo|african union|আফ্রিকা|সুদান|মিশর/i],
    ['North America', /united states|\busa\b|america|canada|mexico|greenland|north america|যুক্তরাষ্ট্র|আমেরিকা|কানাডা|মেক্সিকো/i],
    ['South America', /brazil|argentina|chile|colombia|peru|venezuela|uruguay|ecuador|south america|ব্রাজিল|আর্জেন্টিনা/i],
    ['Oceania', /australia|new zealand|fiji|papua new guinea|oceania|অস্ট্রেলিয়া|নিউজিল্যান্ড/i]
  ];
  for (const [continent, pattern] of regions) if (pattern.test(text)) return continent;
  return 'Global';
}
function isBanglaArticle(article) {
  return /[\u0980-\u09FF]/.test(`${article.title || ''} ${article.summary || ''}`);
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
    // Fetch in bounded batches to keep the 56-source edition within server limits.
    const results = [];
    for (let i = 0; i < SOURCES.length; i += 20) {
      const batch = await Promise.all(SOURCES.slice(i, i + 20).map(fetchSource));
      results.push(...batch);
    }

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

    // Separate domestic and international reporting.
    const nationalArticles = articles.filter(article => article.sourceType === 'bangladesh');
    const internationalArticles = articles.filter(article => article.sourceType === 'international');
    const sortLatest = (a,b) => new Date(b.published || 0) - new Date(a.published || 0);
    for (const article of articles) {
      article.continent = article.sourceType === 'international' ? detectContinent(article) : 'Bangladesh';
    }

    const top20 = articles
      .filter(article => !article.published || (nowMs - new Date(article.published).getTime()) <= 48 * 3600000)
      .sort((a,b) => b.importance - a.importance || sortLatest(a,b))
      .slice(0,20);
    const todayNews = nationalArticles
      .filter(article => dateInDhaka(article.published) === today)
      .sort(sortLatest).slice(0,50);
    const todayTop = nationalArticles
      .filter(article => dateInDhaka(article.published) === today)
      .sort((a,b) => b.importance - a.importance || sortLatest(a,b)).slice(0,20);
    const recent = nationalArticles.slice(0,50);
    const international = internationalArticles.slice(0,50);

    const categoryKeys = ['Cricket','Football','Movies','Entertainment','World Politics','World Economy','Science','Technology'];
    const categories = Object.fromEntries(categoryKeys.map(key => {
      const matching = articles.filter(article => article.category === key).sort(sortLatest);
      if (key === 'Cricket' || key === 'Football') {
        matching.sort((a,b) => Number(isBanglaArticle(b)) - Number(isBanglaArticle(a)) || sortLatest(a,b));
      }
      return [key, matching.slice(0,60)];
    }));
    const continental = internationalArticles
      .map(article => ({...article, category:'Continental News'}))
      .sort(sortLatest).slice(0,60);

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
      top20,
      today: todayNews,
      todayTop,
      recent,
      international,
      categories,
      continental,

      // Compatibility fields.
      top: todayTop.slice(0, 12),
      more: recent,

      sourcesConfigured: SOURCES.length,
      sourcesByType: { bangladesh: SOURCES.filter(s => s.type === 'bangladesh').length, international: SOURCES.filter(s => s.type === 'international').length },
      sourcesWorking: workingSources.length,
      workingSources,
      sourceDiagnostics,

      total: articles.length,
      categoryCounts: Object.fromEntries(Object.entries(categories).map(([key,value]) => [key,value.length])),
      continentalCount: continental.length,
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
