
const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const VisitorAnalytics = require('../models/VisitorAnalytics');

(async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const collection = VisitorAnalytics.collection;
        const legacyDocs = await collection
            .find({ sessionId: { $exists: false } })
            .toArray();

        console.log(`Found ${legacyDocs.length} legacy visitor documents`);

        let migrated = 0;
        for (const doc of legacyDocs) {
            const visitedAt = doc.timestamp || doc.createdAt || new Date();
            await collection.updateOne(
                { _id: doc._id },
                {
                    $set: {
                        sessionId: `legacy-${doc._id}`,
                        ipAddress: doc.ip || 'unknown',
                        firstVisit: visitedAt,
                        lastVisit: visitedAt,
                        pageViewCount: 1,
                        totalSessionDuration: 0,
                        isActive: false,
                        pages: doc.path
                            ? [{ path: doc.path, enteredAt: visitedAt, timeSpent: 0 }]
                            : []
                    }
                }
            );
            migrated++;
        }

        console.log(`Migration complete: ${migrated} documents upgraded`);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
})();
