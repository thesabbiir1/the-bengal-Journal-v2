
export const config = { maxDuration: 30 };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Fetch all National and International RSS sources.
    const results = await Promise.all(SOURCES.map(fetchSource));

    const allArticles = results.flatMap(result => result.articles);
    const articles = mergeDuplicates(allArticles);

    const now = new Date();
    const nowMs = now.getTime();
    const today = dhakaDate(now);

    // Add category and importance score.
    for (const article of articles) {
      article.category = categorize(article);
      article.importance = importanceScore(article, nowMs);
    }

    // Separate National and International news.
    const nationalArticles = articles.filter(
      article => article.sourceType === 'bangladesh'
    );

    const internationalArticles = articles.filter(
      article => article.sourceType === 'international'
    );

    // Sort both groups by publication time.
    const sortLatest = (a, b) =>
      new Date(b.published || 0) - new Date(a.published || 0);

    nationalArticles.sort(sortLatest);
    internationalArticles.sort(sortLatest);

    // 1. Today's Top 20: National news published today in Dhaka.
    const todayTop = nationalArticles
      .filter(article => dateInDhaka(article.published) === today)
      .sort((a, b) =>
        b.importance - a.importance ||
        new Date(b.published || 0) - new Date(a.published || 0)
      )
      .slice(0, 20);

    // 2. Recent: Latest 25 National news articles.
    const recent = nationalArticles.slice(0, 25);

    // 3. International: Latest 25 International news articles.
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

    return res.status(200).json({
      todayTop,
      recent,
      international,

      // Backward compatibility with older frontend fields.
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

