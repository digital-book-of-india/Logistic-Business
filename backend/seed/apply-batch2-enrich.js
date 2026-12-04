require('dotenv').config();
const mongoose = require('mongoose');
const Business = require('../models/Business');

const updates = [
    { businessName: 'Lock N Load Paintball', coverImage: 'https://imgmediagumlet.lbb.in/media/2019/06/5d09fab7851a993abf9c7c84_1560935095014.jpg' },
    { businessName: 'Play Laser Tag', primaryContactNumber: '+91 70425 13648' },
    { businessName: 'Fun N Food Village', coverImage: 'https://imgmediagumlet.lbb.in/12568351_444100229126666_1007609502_n_1574754308130.jpg' },
    { businessName: 'Ice Skating Association Of India', coverImage: 'https://upload.wikimedia.org/wikipedia/en/3/3d/Ice_Skating_India_Logo.png' },
    { businessName: 'Timezone (Vegas Mall)', primaryContactNumber: '9549308309' },
    { businessName: 'Elite IAS Academy', coverImage: 'https://eliteias.in/wp-content/uploads/2025/05/cropped-eliteias-logo20.jpg', officialWhatsAppNumber: '+91 8810446682' },
    { businessName: 'Vajiram & Ravi', coverImage: 'https://vajiramandravi.com/_next/static/media/full_size_logo.35b80c22.svg' },
    { businessName: 'Drishti IAS', coverImage: 'https://www.drishtiias.com/frontend/img/drishti_logo_new.png' },
    { businessName: 'Vision IAS', primaryContactNumber: '+91 8468022022' },
    { businessName: 'FIITJEE', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/b/b3/FIITJEE_Logo.svg' },
    { businessName: 'Aakash Institute', coverImage: 'https://aakash.ac.in/images/AakashLogo.webp', officialWhatsAppNumber: '+91 9311914685' },
    { businessName: 'NIIT Ltd (Connaught Place)', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/d/d2/NIIT_logo.svg' },
    { businessName: 'Goethe-Institut / Max Mueller Bhavan', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/e/e5/Logo_GoetheInstitut_2011.svg' },
    { businessName: 'British Council New Delhi', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/c/c4/British_Council_logo_2020.svg' },
    { businessName: 'Alliance Française de Delhi', coverImage: 'https://upload.wikimedia.org/wikipedia/en/0/03/Alliancefrancaiselogo.png' },
    { businessName: 'Made Easy (GATE Coaching)', coverImage: 'https://www.madeeasy.in/assets/images/MADE-EASY-NEW-LOGO.png' },
    { businessName: 'Vidyamandir Classes (Pitampura)', primaryContactNumber: '01145221191', coverImage: 'https://vidyamandir.com/assets/images/logo/VMC-Logo.png' },
    { businessName: 'X Pins Down', coverImage: 'https://imgstaticcontent.lbb.in/lbbnew/wp-content/uploads/sites/1/2018/06/19162351/190618_Xpinsdown_011.jpg' },
    { businessName: 'Ernst & Young (EY) Worldmark Aerocity', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/3/34/EY_logo_2019.svg' },
    { businessName: 'IndiaLaw LLP (Delhi Office)', coverImage: 'https://www.indialaw.in/wp-content/uploads/IL.svg' },
    { businessName: 'CP Kukreja Architects', coverImage: 'https://www.cpkukreja.com/img/logow.png', gallery: ['https://www.cpkukreja.com/img/work/Yashobhoomi.jpg'] },
    { businessName: 'Leewayarch Private Limited', coverImage: 'https://3.imimg.com/data3/HE/ES/MY-6377879/images-projects-residences-thum3-125x125.jpg' },
    { businessName: 'Team Computers Pvt. Ltd.', coverImage: 'https://teamcomputers.com/wp-content/uploads/2026/07/Team-computers-logo-white.png' },
    { businessName: 'WalkingTree Technologies (Dwarka)', coverImage: 'https://walkingtree.tech/wp-content/uploads/2026/01/Walkingtree-1.png' },
    { businessName: 'Grant Thornton Bharat (Aerocity)', coverImage: 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f5/Grant_Thornton_International_logo.svg/250px-Grant_Thornton_International_logo.svg.png' },
    { businessName: 'ABC Consultants (Nehru Place)', coverImage: 'https://www.abcconsultants.in/wp-content/uploads/2025/07/logo.png' },
    { businessName: 'Sky Jumper Trampoline Park (Rohini)', primaryContactNumber: '08062986163', coverImage: 'https://cdn.skyjumper.in/images/57656bc8-5089-4bc5-8dcd-eb158b3c9bbf-SkyJumper%20Logo%20A%20Happy%20Place%20to%20be.webp', gallery: ['https://cdn.skyjumper.in/images/1a53bc45-ff17-4c0f-9664-e35c9f6ffd71-Indoor%20Amusement%20Park%20for%20Kids%20in%20Monsoon.webp'] },
    { businessName: 'Suraj Batra Associates', coverImage: 'https://2.imimg.com/data2/HE/JK/IMFCP-2808588/fashion-shows-125x125.png' },
    { businessName: 'Ram Singh Catering', coverImage: 'https://3.imimg.com/data3/CG/ER/MY-12052608/ram-singh-catering-logo-90x90.png' },
    { businessName: 'Debnath Caterers', coverImage: 'https://3.imimg.com/data3/RL/NR/MY-8929065/events-catering-services-125x125.jpg' },
    { businessName: 'The Game Palacio', coverImage: 'https://media.timeout.com/images/106347093/750/422/image.jpg' },
    { businessName: 'Maxposure Media Group India', primaryContactNumber: '+91 11 4301 1111', coverImage: 'https://maxposuremedia.com/wp-content/uploads/2023/10/maxposure.png' },
    { businessName: 'Ferns N Petals Events & Décor (Greater Kailash)', primaryContactNumber: '+91 9212422000' },
    { businessName: '72 Mad Street (Fun Zone)', coverImage: 'https://72madstreet.in/wp-content/uploads/2025/03/72MS_Web_1.png' }
];

(async () => {
    await mongoose.connect(process.env.MONGO_URI);
    let updated = 0;
    for (const u of updates) {
        const { businessName, ...fields } = u;
        const r = await Business.updateOne({ businessName, city: 'Delhi' }, { $set: fields });
        if (r.matchedCount) updated++; else console.log('NOT FOUND:', businessName);
    }
    console.log('Updated:', updated, '/', updates.length);
    await mongoose.disconnect();
})();
