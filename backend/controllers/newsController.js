const axios = require('axios');
const { XMLParser } = require('fast-xml-parser');
const cheerio = require('cheerio');
const { redisClient: redis } = require('../config/redis');

const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    processEntities: true
});

const FALLBACK_IMAGES = [
    "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1444653614773-995cb1ef9efa?w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1579532537598-459ecdaf39cc?w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=800&auto=format&fit=crop",
];

async function getOgImage(url) {
    if (!url) return null;
    const cacheKey = `news_image:${url}`;
    try {
        const cached = await redis.get(cacheKey);
        if (cached) return cached;
    } catch (e) {}

    try {
        const response = await axios.get(url, { 
            timeout: 2500, 
            headers: { 
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36',
            } 
        });
        const $ = cheerio.load(response.data);
        const ogImage = $('meta[property="og:image"]').attr('content') || 
                        $('meta[name="twitter:image"]').attr('content') ||
                        $('meta[name="thumbnail"]').attr('content');
        
        if (ogImage) {
            try { await redis.set(cacheKey, ogImage, 'EX', 86400 * 7); } catch(e) {}
            return ogImage;
        }
    } catch (err) {}
    return null;
}

const fetchAndCacheNews = async () => {
    try {
        const feeds = [
            { url: 'https://economictimes.indiatimes.com/news/business/rssfeeds/1898055.cms', source: 'ET' },
            { url: 'https://economictimes.indiatimes.com/markets/rssfeeds/1977021561.cms', source: 'ET Markets' },
            { url: 'https://feeds.feedburner.com/ndtvnews-business', source: 'NDTV' },
            { url: 'https://www.moneycontrol.com/rss/latestnews.xml', source: 'Moneycontrol' },
            { url: 'https://www.business-standard.com/rss/latest-news-1.rss', source: 'B.Standard' },
            { url: 'https://www.businesstoday.in/rss/home', source: 'B.Today' },
            { url: 'https://www.livemint.com/rss/markets', source: 'Mint' },
            { url: 'https://www.financialexpress.com/feed/', source: 'F.Express' },
            { url: 'https://www.indiatoday.in/rss/1206514', source: 'India Today' },
            { url: 'https://timesofindia.indiatimes.com/rssfeeds/1898055.cms', source: 'TOI' },
            { url: 'https://www.thehindu.com/business/feeder/default.rss', source: 'Hindu' },
            { url: 'https://zeenews.india.com/rss/business-news.xml', source: 'Zee News' },
            { url: 'https://www.news18.com/rss/business.xml', source: 'News18' }
        ];

        let allArticles = [];
        
        // Get a cutoff date (e.g., 48 hours ago) so we always have a full feed of news,
        // preventing the "repeating news" or "disappearing news" issue on slow news days.
        const now = new Date();
        const cutoffTime = new Date(now.getTime() - 48 * 60 * 60 * 1000);

        for (const feed of feeds) {
            try {
                const response = await axios.get(feed.url, { timeout: 8000 });
                if (!response.data) continue;

                const jsonObj = parser.parse(response.data);
                let items = jsonObj.rss?.channel?.item || jsonObj.feed?.entry || jsonObj.channel?.item || [];
                if (!Array.isArray(items)) items = [items];

                const articles = items.map(item => {
                    let title = item.title?.["#text"] || item.title || "";
                    if (typeof title !== 'string') title = title.toString();
                    
                    let link = item.link?.["@_href"] || item.link || "";
                    if (Array.isArray(link)) link = link[0];
                    if (typeof link === 'object') link = link["#text"] || link["@_href"] || "";

                    const pubDate = item.pubDate || item.published || item.updated || item["dc:date"] || "";
                    let description = item.description || item.summary?.["#text"] || item.summary || "";
                    if (typeof description !== 'string') description = description?.toString() || "";

                    if (!title || !pubDate || !link) return null;

                    // Filter out Hindi
                    if (/[\u0900-\u097F]/.test(title)) return null;

                    // Date Filter (Last 48 Hours)
                    const itemDate = new Date(pubDate);
                    if (isNaN(itemDate.getTime())) return null;
                    if (itemDate.getTime() < cutoffTime.getTime()) return null;

                    let banner = "";
                    const mediaContent = item["media:content"];
                    if (mediaContent) banner = Array.isArray(mediaContent) ? mediaContent[0]["@_url"] : mediaContent["@_url"];
                    if (!banner && item.enclosure) banner = item.enclosure["@_url"];
                    if (!banner && item["media:thumbnail"]) {
                        const mt = item["media:thumbnail"];
                        banner = Array.isArray(mt) ? mt[0]["@_url"] : mt["@_url"];
                    }
                    if (!banner && description) {
                        const match = description.match(/src="([^"]+\.(jpg|jpeg|png|webp))"/i);
                        if (match) banner = match[1];
                    }

                    return {
                        title: title.trim(),
                        description: description.replace(/<[^>]*>?/gm, '').substring(0, 150).trim(),
                        banner,
                        link: typeof link === 'string' ? link.trim() : link,
                        pubDate,
                        source: feed.source
                    };
                }).filter(a => a !== null);
                allArticles = [...allArticles, ...articles];
            } catch (err) {
                console.error(`Feed Error [${feed.source}]:`, err.message);
            }
        }

        // De-duplicate by link
        const uniqueArticles = Array.from(new Map(allArticles.map(a => [a.link, a])).values());
        uniqueArticles.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
        
        const topArticles = uniqueArticles.slice(0, 100);

        // Process images in small batches to avoid 500/timeouts
        const enrichedArticles = [];
        const batchSize = 10;
        for (let i = 0; i < topArticles.length; i += batchSize) {
            const batch = topArticles.slice(i, i + batchSize);
            const processedBatch = await Promise.all(batch.map(async (article, idx) => {
                if (!article.banner) {
                    article.banner = await getOgImage(article.link);
                }
                if (article.banner && article.banner.startsWith('//')) article.banner = 'https:' + article.banner;
                if (!article.banner) article.banner = FALLBACK_IMAGES[(i + idx) % FALLBACK_IMAGES.length];
                return article;
            }));
            enrichedArticles.push(...processedBatch);
        }

        await redis.set('cached_news_feed', JSON.stringify(enrichedArticles), 'EX', 600);
        console.log(`News Update Success: ${enrichedArticles.length} articles`);
        return enrichedArticles;
    } catch (error) {
        console.error('Background News Fetch Critical Error:', error);
        return [];
    }
};

setInterval(fetchAndCacheNews, 300000);
fetchAndCacheNews();

exports.getLiveNews = async (req, res) => {
    try {
        const cached = await redis.get('cached_news_feed');
        if (cached) {
            const data = JSON.parse(cached);
            return res.status(200).json({ success: true, count: data.length, data });
        }

        const data = await fetchAndCacheNews();
        res.status(200).json({ success: true, count: data.length, data });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching live news', error: error.message });
    }
};
