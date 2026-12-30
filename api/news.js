
import Parser from 'rss-parser';

const parser = new Parser({
  timeout: 7000,
  headers: {
    'User-Agent': 'TheBengalJournal/4.0 (News Aggregator)'
  }
});

const TZ = 'Asia/Dhaka';

// Keep a short in-memory cache on warm serverless instances.
let cachedPayload = null;
let cachedUntil = 0;

// ==========================================
// 1. NEWS SOURCES
// ==========================================

const SOURCE_LIST = [
  // Bangladesh — Bangla-first publishers
  { name:'Prothom Alo', domain:'prothomalo.com', type:'bangladesh', feeds:['https://www.prothomalo.com/feed/','https://www.prothomalo.com/stories.rss','https://prod-qt-images.s3.amazonaws.com/production/prothomalo-bangla/feed.xml'] },
  { name:'Bangladesh Pratidin', domain:'bd-pratidin.com', type:'bangladesh', feeds:['https://www.bd-pratidin.com/rss.xml'] },
  { name:'Jugantor', domain:'jugantor.com', type:'bangladesh', feeds:['https://www.jugantor.com/feed/rss.xml','https://www.jugantor.com/rss.xml'] },
  { name:'Kaler Kantho', domain:'kalerkantho.com', type:'bangladesh', feeds:['https://www.kalerkantho.com/rss.xml'] },
  { name:'The Daily Ittefaq', domain:'ittefaq.com.bd', type:'bangladesh', feeds:['https://www.ittefaq.com.bd/rss.xml'] },
  { name:'Samakal', domain:'samakal.com', type:'bangladesh', feeds:['https://samakal.com/feed','https://samakal.com/rss.xml'] },
  { name:'Janakantha', domain:'dailyjanakantha.com', type:'bangladesh', feeds:['https://www.dailyjanakantha.com/rss.xml'] },
  { name:'Amader Shomoy', domain:'dainikamadershomoy.com', type:'bangladesh', feeds:['https://www.dainikamadershomoy.com/feed'] },
  { name:'Manab Zamin', domain:'mzamin.com', type:'bangladesh', feeds:['https://mzamin.com/rss.xml'] },
  { name:'Daily Inqilab', domain:'dailyinqilab.com', type:'bangladesh', feeds:['https://www.dailyinqilab.com/feed'] },
  { name:'Bonik Barta', domain:'bonikbarta.net', type:'bangladesh', feeds:['https://bonikbarta.net/feed'] },
  { name:'Ajker Patrika', domain:'ajkerpatrika.com', type:'bangladesh', feeds:['https://www.ajkerpatrika.com/feed'] },
  { name:'Daily Naya Diganta', domain:'dailynayadiganta.com', type:'bangladesh', feeds:['https://www.dailynayadiganta.com/rss.xml'] },
  { name:'Kalbela', domain:'kalbela.com', type:'bangladesh', feeds:['https://www.kalbela.com/feed'] },
  { name:'Bangla Tribune', domain:'banglatribune.com', type:'bangladesh', feeds:['https://www.banglatribune.com/feed/'] },
  { name:'Dhaka Post', domain:'dhakapost.com', type:'bangladesh', feeds:['https://www.dhakapost.com/feed','https://www.dhakapost.com/rss.xml'] },
  { name:'Jago News 24', domain:'jagonews24.com', type:'bangladesh', feeds:['https://www.jagonews24.com/rss/rss.xml'] },
  { name:'RisingBD', domain:'risingbd.com', type:'bangladesh', feeds:['https://www.risingbd.com/rss/rss.xml'] },
  { name:'Sarabangla', domain:'sarabangla.net', type:'bangladesh', feeds:['https://sarabangla.net/feed/'] },
  { name:'The Daily Star', domain:'thedailystar.net', type:'bangladesh', feeds:['https://www.thedailystar.net/frontpage/rss.xml','https://www.thedailystar.net/feeds/latest','https://www.thedailystar.net/news/rss.xml','https://www.thedailystar.net/rss'] },
  { name:'Dhaka Tribune', domain:'dhakatribune.com', type:'bangladesh', feeds:['https://www.dhakatribune.com/feed','https://www.dhakatribune.com/rss.xml'] },
  { name:'bdnews24.com', domain:'bdnews24.com', type:'bangladesh', feeds:['https://bdnews24.com/?widgetName=rssfeed&widgetId=1150&getXmlFeed=true','https://prod-qt-images.s3.amazonaws.com/production/bdnews24-english/feed.xml'] },
  { name:'The Business Standard', domain:'tbsnews.net', type:'bangladesh', feeds:['https://www.tbsnews.net/feed','https://www.tbsnews.net/top-news/rss.xml','https://www.tbsnews.net/rss.xml'] },
  { name:'New Age', domain:'newagebd.net', type:'bangladesh', feeds:['https://www.newagebd.net/feed','https://www.newagebd.net/rss.xml'] },
  { name:'The Financial Express', domain:'thefinancialexpress.com.bd', type:'bangladesh', feeds:['https://thefinancialexpress.com.bd/feed'] },
  { name:'BSS News', domain:'bssnews.net', type:'bangladesh', feeds:['https://www.bssnews.net/rss.xml','https://www.bssnews.net/feed'] },
  { name:'UNB', domain:'unb.com.bd', type:'bangladesh', feeds:['https://unb.com.bd/feed','https://unb.com.bd/rss.xml'] },
  { name:'Daily Observer', domain:'observerbd.com', type:'bangladesh', feeds:['http://observerbd.com/rss.php','https://www.observerbd.com/rss.xml'] },
  { name:'Dhaka Mail', domain:'dhakamail.com', type:'bangladesh', feeds:['https://dhakamail.com/feed'] },
  { name:'Somoy News', domain:'somoynews.tv', type:'bangladesh', feeds:['https://www.somoynews.tv/rss.xml'] },

  { name:'Bangla News 24', domain:'banglanews24.com', type:'bangladesh', feeds:['https://www.banglanews24.com/rss/rss.xml'] },
  { name:'BD24Live', domain:'bd24live.com', type:'bangladesh', feeds:['https://www.bd24live.com/feed','https://www.bd24live.com/bangla/feed'] },
  { name:'Barta24', domain:'barta24.com', type:'bangladesh', feeds:['https://barta24.com/feed/'] },
  { name:'Shomoyer Alo', domain:'shomoyeralo.com', type:'bangladesh', feeds:['https://www.shomoyeralo.com/rss','https://shomoyeralo.com/rss'] },
  { name:'BBC News Bangla', domain:'bbc.com/bengali', type:'international', feeds:['https://feeds.bbci.co.uk/bengali/rss.xml'] },
  { name:'Jamuna TV', domain:'youtube.com', type:'bangladesh', feeds:['https://www.youtube.com/feeds/videos.xml?channel_id=UCN6sm8iHiPd0cnoUardDAnw'] },
  { name:'BBC Sport Cricket', domain:'bbc.com/sport/cricket', type:'international', feeds:['https://feeds.bbci.co.uk/sport/cricket/rss.xml','https://feeds.bbci.co.uk/sport/rss.xml'] },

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
  { name:'ESPN', domain:'espn.com', type:'international', feeds:['https://www.espn.com/espn/rss/news','https://www.espn.com/espn/rss/soccer/news'] },
  { name:'Sky Sports', domain:'skysports.com', type:'international', feeds:['https://www.skysports.com/rss/12040','https://www.skysports.com/rss/11095','https://www.skysports.com/rss/12123'] },
  { name:'ICC Cricket', domain:'icc-cricket.com', type:'international', feeds:['https://www.icc-cricket.com/rss','https://www.cricinfo.com/rss/content/story/feeds/0.xml'] }
];
const SOURCES = SOURCE_LIST;

// ==========================================
// 2. TEXT AND URL HELPERS
// ==========================================

function cleanText(value = '') {
  // RSS parsers may return namespaced fields as objects rather than strings.
  // Extract their textual payload safely instead of coercing an object to String.
  if (value == null) return '';
  if (Array.isArray(value)) value = value.map(cleanText).filter(Boolean).join(' ');
  else if (typeof value === 'object') {
    value = value.value ?? value._ ?? value['#text'] ?? value.content ?? value.text ?? '';
    if (typeof value === 'object') return cleanText(value);
  }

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

function googleFallbacks(source) {
  const language = source.type === 'international'
    ? { hl:'en', gl:'US', ceid:'US:en' }
    : { hl:'bn', gl:'BD', ceid:'BD:bn' };
  const queries = [
    `site:${source.domain}`,
    `"${source.name}" news`,
    source.type === 'international'
      ? `${source.name} latest news`
      : `${source.name} বাংলাদেশ খবর`
  ];
  return queries.map(query =>
    `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=${language.hl}&gl=${language.gl}&ceid=${language.ceid}`
  );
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

    const mediaGroup = item['media:group'] || item.mediaGroup || null;
    const mediaDescription = Array.isArray(mediaGroup)
      ? mediaGroup.map(group => group?.['media:description'] ?? group?.mediaDescription ?? '').filter(Boolean)
      : (mediaGroup?.['media:description'] ?? mediaGroup?.mediaDescription ?? '');

    const summaryCandidates = [
      item.contentSnippet,
      item['content:encoded'],
      item.summary,
      item.description,
      item.content,
      item['media:description'],
      mediaDescription,
      item['itunes:summary'],
      item['dc:description']
    ]
      .map(cleanText)
      .filter(text => text.length >= 20 && normalizeTitle(text) !== normalizeTitle(title))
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
      summary.length < 20 || normalizeTitle(summary) === normalizeTitle(title)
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
  // Try publisher feeds first, then several Google News RSS discovery queries.
  // This gives blocked or retired publisher feeds a replacement path without
  // silently relabelling another publisher's articles as the original source.
  const urls = [...new Set([...source.feeds, ...googleFallbacks(source)])];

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
// 4B. AGGREGATED PUBLISHER DISCOVERY FALLBACK
// ==========================================

// Publisher RSS endpoints are frequently blocked by hosting-provider IPs.
// Two low-volume Google News feeds provide a shared fallback; stories are
// attributed only when Google identifies a publisher matching our registry.
async function fetchAggregateGoogleSources(archiveDate) {
  const feeds = [
    'https://news.google.com/rss/search?q=Bangladesh%20when%3A7d&hl=en&gl=BD&ceid=BD%3Aen',
    'https://news.google.com/rss/search?q=%E0%A6%AC%E0%A6%BE%E0%A6%82%E0%A6%B2%E0%A6%BE%E0%A6%A6%E0%A7%87%E0%A6%B6%20when%3A7d&hl=bn&gl=BD&ceid=BD%3Abn'
  ];

  // Request a date-bounded archive for the third Last 72 Hours edition.
  // Google News' after/before operators use an exclusive upper date, so
  // add one day to before: to include the requested Bangladesh calendar day.
  if (archiveDate) {
    const [year, month, day] = archiveDate.split('-').map(Number);
    const nextDay = new Date(Date.UTC(year, month - 1, day + 1));
    const beforeDate = nextDay.toISOString().slice(0, 10);
    const range = `after:${archiveDate} before:${beforeDate}`;
    feeds.push(
      `https://news.google.com/rss/search?q=${encodeURIComponent(`Bangladesh ${range}`)}&hl=en&gl=BD&ceid=BD:en`,
      `https://news.google.com/rss/search?q=${encodeURIComponent(`বাংলাদেশ ${range}`)}&hl=bn&gl=BD&ceid=BD:bn`
    );
  }
  const grouped = new Map();

  const parsedFeeds = await Promise.allSettled(feeds.map(async feedUrl => {
    const response = await fetch(feedUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; TheBengalJournal/4.0)',
        'Accept': 'application/rss+xml, application/xml, text/xml, */*'
      },
      signal: AbortSignal.timeout(9000)
    });
    if (!response.ok) throw new Error(`Google News HTTP ${response.status}`);
    const xml = await response.text();
    if (!/<(rss|feed|rdf:RDF)(\\s|>)/i.test(xml)) throw new Error('Invalid aggregate RSS');
    return parser.parseString(xml);
  }));

  for (const result of parsedFeeds) {
    if (result.status !== 'fulfilled') continue;
    for (const item of result.value.items || []) {
      const publisher = cleanText(item.source || item['dc:creator'] || '');
      const sourceUrl = item.source?.$?.url || '';
      const publisherHost = (() => {
        try { return new URL(sourceUrl).hostname.replace(/^www\\./, ''); }
        catch { return ''; }
      })();
      const matched = SOURCES.find(source => {
        if (source.type !== 'bangladesh') return false;
        const name = normalizeTitle(source.name);
        const label = normalizeTitle(publisher);
        const domain = source.domain.replace(/^www\\./, '').split('/')[0];
        return (label && (label === name || label.includes(name) || name.includes(label))) ||
          (publisherHost && (publisherHost === domain || publisherHost.endsWith('.' + domain)));
      });
      if (!matched) continue;

      const title = cleanText(item.title);
      const summary = [
        item.contentSnippet,
        item.summary,
        item.description,
        item.content,
        item['content:encoded']
      ].map(cleanText).filter(value => value.length >= 20 && normalizeTitle(value) !== normalizeTitle(title))
       .sort((a, b) => b.length - a.length)[0] || '';
      const url = safeHttpUrl(item.link || '');
      if (!title || !summary || !url) continue;

      const dateValue = item.isoDate || item.pubDate || item.date || null;
      const parsedDate = dateValue ? new Date(dateValue) : null;
      const article = {
        title,
        summary: summary.slice(0, 520),
        url,
        published: parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : null,
        source: matched.name,
        sources: [matched.name],
        sourceType: matched.type
      };
      if (!grouped.has(matched.name)) grouped.set(matched.name, []);
      grouped.get(matched.name).push(article);
    }
  }

  return grouped;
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
  ['Cricket', /ক্রিকেট|ক্রিকেটার|উইকেট|ব্যাটসম্যান|বোলার|টেস্ট ক্রিকেট|টি-টোয়েন্টি|বিপিএল|আইপিএল|\bcricket\b|\bcricketer\b|\bwicket\b|\bbatter\b|\bbowler\b|\binning(s)?\b|\btest match\b|\bt20\b|\bipl\b|\bbpl\b/i],
  ['Football', /ফুটবল|সকার|গোলরক্ষক|ফিফা|উয়েফা|প্রিমিয়ার লিগ|চ্যাম্পিয়ন্স লিগ|\bfootball\b|\bsoccer\b|\bfifa\b|\buefa\b|\bpremier league\b|\bchampions league\b/i],
  ['Movies', /সিনেমা|চলচ্চিত্র|মুভি|বক্স অফিস|কান চলচ্চিত্র|অস্কার|ফিল্ম|\bmovie(s)?\b|\bfilm(s)?\b|\bbox office\b|\bcinema\b|\boscars?\b|\bcannes film\b/i],
  ['Entertainment', /বিনোদন|নাটক|সংগীত|গান|অভিনেতা|অভিনেত্রী|শিল্পী|তারকা|\bconcert(s)?\b|\bmusic\b|\bactor(s)?\b|\bactress(es)?\b|\bcelebrity\b|\bentertainment\b|\btelevision\b|\bstreaming\b|\bshowbiz\b/i],
  ['World Politics', /বিশ্ব রাজনীতি|আন্তর্জাতিক রাজনীতি|হোয়াইট হাউস|ক্রেমলিন|যুক্তরাষ্ট্রের নির্বাচন|ইউরোপীয় ইউনিয়ন|ন্যাটো|জাতিসংঘ|রাষ্ট্রপ্রধান|কূটনীতি|\bwhite house\b|\bkremlin\b|\bworld politics\b|\bgeopolitic(s)?\b|\bnato\b|\bunited nations\b|\bdiplomacy\b|\bsanctions\b|\bpresidential election\b|\bgovernment coalition\b/i],
  ['World Economy', /বিশ্ব অর্থনীতি|বৈশ্বিক অর্থনীতি|বিশ্ববাজার|শেয়ারবাজার|পুঁজিবাজার|সুদের হার|কেন্দ্রীয় ব্যাংক|মুদ্রাস্ফীতি|রপ্তানি|আমদানি|\bglobal economy\b|\bworld economy\b|\bstock market\b|\bmarkets?\b|\bcentral bank\b|\binterest rate\b|\binflation\b|\btariff(s)?\b|\bgdp\b|\brecession\b|\bfinance\b|\bfinancial\b|\bbusiness\b|\binvestment\b|\binvestor(s)?\b|\bbudget\b|\btrade war\b|\btrade deal\b|\btrade agreement\b/i],
  ['Science', /বিজ্ঞান|গবেষণা|আবিষ্কার|মহাকাশ|জ্যোতির্বিজ্ঞান|জীববিজ্ঞান|পদার্থবিজ্ঞান|\bscientific\b|\bscience\b|\bresearch\b|\bdiscovery\b|\bastronomy\b|\bbiology\b|\bphysics\b|\bspace exploration\b/i],
  ['Technology', /প্রযুক্তি|কৃত্রিম বুদ্ধিমত্তা|এআই|সাইবার|সফটওয়্যার|স্মার্টফোন|চিপ|রোবট|ইন্টারনেট|\bartificial intelligence\b|\btechnology\b|\btech\b|\bcyber\b|\bsoftware\b|\bsmartphone\b|\bchip(s)?\b|\brobot(s)?\b|\binternet\b|\bstartup(s)?\b|\bapp(s)?\b|\bsemiconductor(s)?\b/i]
];
function categorize(article) {
  // Use the headline as the primary classification signal.
  // RSS summaries can mention unrelated topics and create false positives.
  const title = article.title || '';
  for (const [category, pattern] of CATEGORY_RULES) {
    if (pattern.test(title)) return category;
  }
  return article.sourceType === 'international' ? 'Continental News' : 'National';
}
function detectContinent(article) {
  const title = article.title || '';
  const summary = article.summary || '';
  const regions = [
    ['North America', /united states|\busa\b|america|canada|mexico|greenland|north america|যুক্তরাষ্ট্র|আমেরিকা|কানাডা|মেক্সিকো|cuba|কিউবা/i],
    ['South America', /brazil|argentina|chile|colombia|peru|venezuela|uruguay|ecuador|south america|ব্রাজিল|আর্জেন্টিনা/i],
    ['Europe', /europe|ukraine|russia|france|germany|united kingdom|britain|italy|spain|poland|sweden|norway|finland|netherlands|belgium|switzerland|european union|ইউরোপ|রাশিয়া|ইউক্রেন|ফ্রান্স|জার্মানি/i],
    ['Africa', /africa|nigeria|kenya|ethiopia|sudan|south africa|egypt|ghana|somalia|congo|african union|আফ্রিকা|সুদান|মিশর/i],
    ['Asia', /bangladesh|india|pakistan|china|japan|south korea|north korea|taiwan|nepal|bhutan|sri lanka|myanmar|thailand|vietnam|indonesia|malaysia|singapore|philippines|afghanistan|iran|iraq|saudi|israel|palestine|gaza|qatar|uae|asia|ঢাকা|বাংলাদেশ|ভারত|চীন|পাকিস্তান|জাপান|ইরান|ইসরায়েল|ফিলিস্তিন/i],
    ['Oceania', /australia|new zealand|fiji|papua new guinea|oceania|অস্ট্রেলিয়া|নিউজিল্যান্ড/i]
  ];
  for (const [continent, pattern] of regions) if (pattern.test(title)) return continent;
  for (const [continent, pattern] of regions) if (pattern.test(summary)) return continent;
  return 'Global';
}
function isBanglaArticle(article) {
  return /[\u0980-\u09FF]/.test(`${article.title || ''} ${article.summary || ''}`);
}

function sortBanglaFirst(items, latestComparator) {
  return [...items].sort((a, b) =>
    Number(isBanglaArticle(b)) - Number(isBanglaArticle(a)) || latestComparator(a, b)
  );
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
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=60');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (cachedPayload && Date.now() < cachedUntil) {
    return res.status(200).json(cachedPayload);
  }

  if (req.method !== 'GET') {
    return res.status(405).json({
      error: 'Method not allowed'
    });
  }

  try {
    const now = new Date();
    const nowMs = now.getTime();
    const today = dhakaDate(now);
    const dayBeforeYesterdayDate = dhakaDate(new Date(new Date(today + 'T00:00:00+06:00').getTime() - 2 * 86400000));

    // Start the dated archive request alongside the publisher RSS batches.
    // This avoids adding its full network latency after all source requests.
    const aggregatePromise = fetchAggregateGoogleSources(dayBeforeYesterdayDate);

    // Fetch in bounded batches to keep the 56-source edition within server limits.
    const results = [];
    for (let i = 0; i < SOURCES.length; i += 20) {
      const batch = await Promise.all(SOURCES.slice(i, i + 20).map(fetchSource));
      results.push(...batch);
    }

    // Use shared Google News feeds to backfill publishers whose own RSS
    // endpoints are blocked, and explicitly retrieve the older calendar day.
    const aggregateByPublisher = await aggregatePromise;
    for (const result of results) {
      const fallbackArticles = aggregateByPublisher.get(result.name) || [];
      if (!fallbackArticles.length) continue;

      if (result.success) {
        // Keep publisher-feed coverage, but supplement it with Google News
        // results so older calendar-day sections are not limited to the
        // short rolling window exposed by some publisher RSS feeds.
        result.articles = [...result.articles, ...fallbackArticles];
      } else {
        result.success = true;
        result.feed = 'Google News aggregate fallback';
        result.articles = fallbackArticles;
        result.error = null;
      }
    }

    // Collect all available articles.
    const allArticles = results.flatMap(
      result => result.articles
    );

    const articles = mergeDuplicates(allArticles);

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
      .sort((a,b) => Number(isBanglaArticle(b)) - Number(isBanglaArticle(a)) || b.importance - a.importance || sortLatest(a,b))
      .slice(0,20);
    // Last 72 Hours is split into three Dhaka calendar-day sections.
    // Today remains a rolling 24-hour window; the other two sections are
    // the complete previous Dhaka calendar days.
    const todayArticles = nationalArticles.filter(article => {
      if (!article.published) return false;
      const age = (nowMs - new Date(article.published).getTime()) / 3600000;
      return age >= 0 && age <= 24;
    });
    const yesterdayDate = dhakaDate(new Date(new Date(today + 'T00:00:00+06:00').getTime() - 86400000));
    const yesterdayArticles = nationalArticles.filter(article => dateInDhaka(article.published) === yesterdayDate);
    const dayBeforeYesterdayArticles = nationalArticles.filter(article => dateInDhaka(article.published) === dayBeforeYesterdayDate);
    const todayNews = sortBanglaFirst(todayArticles, sortLatest).slice(0,50);
    const yesterdayNews = sortBanglaFirst(yesterdayArticles, sortLatest).slice(0,50);
    const dayBeforeYesterdayNews = sortBanglaFirst(dayBeforeYesterdayArticles, sortLatest).slice(0,50);
    const todayTop = sortBanglaFirst(todayArticles, (a,b) => b.importance - a.importance || sortLatest(a,b)).slice(0,20);
    const recent = sortBanglaFirst([...todayArticles, ...yesterdayArticles, ...dayBeforeYesterdayArticles], sortLatest).slice(0,150);
    const international = sortBanglaFirst(internationalArticles, sortLatest).slice(0,50);

    const categoryKeys = ['Cricket','Football','Movies','Entertainment','World Politics','World Economy','Science','Technology'];
    const categories = Object.fromEntries(categoryKeys.map(key => {
      const matching = sortBanglaFirst(articles.filter(article => article.category === key), sortLatest);
      if (key === 'Cricket' || key === 'Football') {
        // sortBanglaFirst already prioritizes Bangla headlines.
      }
      return [key, matching.slice(0,60)];
    }));
    const continental = sortBanglaFirst(internationalArticles.map(article => ({...article, category:'Continental News'})), sortLatest).slice(0,60);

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
    const payload = {
      top20,
      today: todayNews,
      yesterday: yesterdayNews,
      dayBeforeYesterday: dayBeforeYesterdayNews,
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
    };
    cachedPayload = payload;
    cachedUntil = Date.now() + 5 * 60 * 1000;
    return res.status(200).json(payload);

  } catch (error) {
    console.error('News API Error:', error);

    return res.status(500).json({
      error: 'News server failed',
      message: 'সংবাদ সংগ্রহ করতে সমস্যা হয়েছে।'
    });
  }
}
