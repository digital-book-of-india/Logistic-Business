require('dotenv').config();
const mongoose = require('mongoose');
const PageDetail = require('../models/PageDetail');

const DESCRIPTION = `<p>The <strong>Elite Visibility Tier</strong> is our highest, invitation-only level&mdash;designed for businesses that want to become the landmark of their zone. If Growth Suite is the &ldquo;brain,&rdquo; Elite is the &ldquo;voice and face&rdquo; of the business.</p>
<h2>Super-Premium Features</h2>
<p><strong>Market Takeover:</strong> Get the Primary Banner &amp; Sponsor of the Day in your zone.</p>
<p><strong>Category Monopoly:</strong> Stand out with a Gold Animated Map Icon in broad category searches.</p>
<p><strong>Predictive Recommendations:</strong> AI proactively recommends your business to relevant customers.</p>
<p><strong>Immersive 360&deg; Tours:</strong> Professional 360&deg; virtual walkthroughs let customers explore before visiting.</p>
<h2>Visibility Hierarchy</h2>
<h3>Why Elite is the Ultimate Investment</h3>
<p><strong>1. Total Mindshare:</strong> Be the first choice across maps, banners, and AI recommendations.</p>
<p><strong>2. Prestige &amp; Trust:</strong> Elite status signals success, reliability, and leadership in your area.</p>
<p><strong>3. Hyper-Conversion:</strong> Elite placements can drive up to 10&times; more digital enquiries than standard verified listings.</p>
<p><strong>The Concept:</strong> Don&rsquo;t compete for the market &mdash; define the market.</p>
<h2>How to Qualify</h2>
<p><strong>1. Proven Performance:</strong> Strong ratings in our Realistic Review system.</p>
<p><strong>2. Operational Excellence:</strong> Use of Professional Growth Suite for seamless lead handling.</p>
<p><strong>3. Exclusive Slots:</strong> Only 3 Elite slots per market to maintain exclusivity and high ROI.</p>
<table><thead><tr><th><span class="th-icon"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>Feature</span></th><th><span class="th-icon"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>Badge Listing</span></th><th><span class="th-icon"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7Z"/><path d="M5 19h14"/></svg>Elite Visibility Tier</span></th></tr></thead><tbody>
<tr><td><span class="td-icon"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><strong>Search Rank</strong></span></td><td>Top 5 Results</td><td><strong>Absolute Rank #1 (pinned)</strong></td></tr>
<tr><td><span class="td-icon"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg><strong>Map Presence</strong></span></td><td>Standard Pin</td><td><strong>Gold Pulsing Animated Landmark</strong></td></tr>
<tr><td><span class="td-icon"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg><strong>User Reach</strong></span></td><td>Reactive (Search-based)</td><td><strong>Proactive (push Notifications &amp; Banners)</strong></td></tr>
<tr><td><span class="td-icon"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg><strong>Visuals</strong></span></td><td>Photo Gallery</td><td><strong>360&deg; VR Tour &amp; Drone Shots</strong></td></tr>
<tr><td><span class="td-icon"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg><strong>Exclusivity</strong></span></td><td>Unlimited per category</td><td><strong>Limited (only 3 Per Market Zone)</strong></td></tr>
</tbody></table>`;

async function run() {
    await mongoose.connect(process.env.MONGO_URI);
    const id = '69b8fc8577ecc346db60bb59';
    const before = await PageDetail.findById(id);
    if (!before) {
        console.error('PageDetail not found:', id);
        process.exit(1);
    }
    before.description = DESCRIPTION;
    await before.save();
    console.log('Updated PageDetail', id);
    await mongoose.disconnect();
}

run().catch((err) => {
    console.error(err);
    process.exit(1);
});
