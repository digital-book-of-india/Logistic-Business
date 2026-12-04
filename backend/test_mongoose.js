const mongoose = require('mongoose');

const schema = new mongoose.Schema({
    location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], required: false }
    }
});

const Model = mongoose.model('TestLocation', schema);

try {
    const doc = new Model({ location: '{"type":"Point","coordinates":[77,28]}' });
    const err = doc.validateSync();
    console.log("Validation error:", err ? err.message : "None");
} catch (e) {
    console.log("Threw exception:", e.message);
}
