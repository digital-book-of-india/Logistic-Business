const Business = require('../models/Business');

// Public: categories that actually have approved listings, each with a real listing photo.
// Used by the home page strip under "Register Your Business".
exports.getCategoryShowcase = async (req, res) => {
    try {
        const rows = await Business.aggregate([
            { $match: { approvalStatus: 'approved', isActive: true, businessCategory: { $nin: [null, ''] } } },
            { $sort: { createdAt: 1 } },
            {
                $group: {
                    _id: '$businessCategory',
                    count: { $sum: 1 },
                    images: {
                        $push: {
                            $cond: [{ $regexMatch: { input: { $ifNull: ['$coverImage', ''] }, regex: /^https?:\/\/(?!.*logo).+\.(jpe?g|webp|png)(\?.*)?$/i } }, '$coverImage', '$$REMOVE']
                        }
                    }
                }
            },
            { $match: { 'images.0': { $exists: true } } },
            { $project: { _id: 0, name: '$_id', count: 1, image: { $arrayElemAt: ['$images', 0] } } },
            { $sort: { count: -1 } },
            { $limit: 24 }
        ]);
        // Hand-picked listing photos where the first listing's cover is a poor fit (a logo, an old archive photo).
        // Both URLs are cover images of listings already in the database.
        const WM = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/';
        const TAIL = '?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail';
        const PREFERRED = {
            'Real Estate': `${WM}6/6e/DLF_Center_New_Delhi.jpg/960px-DLF_Center_New_Delhi.jpg${TAIL}`,
            'Financial Services': `${WM}d/d4/PNB_Head_Office.jpg/960px-PNB_Head_Office.jpg${TAIL}`
        };
        rows.forEach((r) => {
            if (PREFERRED[r.name]) r.image = PREFERRED[r.name];
        });
        // Show the categories with the best-looking photos first, in this order; any others follow.
        const ORDER = [
            'Hotels', 'Restaurants', 'Real Estate', 'Religious Organizations', 'Financial Services', 'Event Planning & Services',
            'Arts & Entertainment', 'Shopping', 'Home & Garden', 'Health & Beauty', 'All Pets', 'More Activities'
        ];
        const rank = (n) => { const i = ORDER.indexOf(n); return i === -1 ? 1000 : i; };
        rows.sort((a, b) => rank(a.name) - rank(b.name) || b.count - a.count);
        res.set('Cache-Control', 'public, max-age=60');
        res.json({ success: true, data: rows });
    } catch (e) {
        res.status(500).json({ success: false, error: 'Failed to load categories' });
    }
};
