require('dotenv').config();
const mongoose = require('mongoose');
const Business = require('../models/Business');

const updates = [
    { businessName: 'CSB Bank – Connaught Place Branch', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/CSB_Bank_New_Logo-02.svg/250px-CSB_Bank_New_Logo-02.svg.png' },
    { businessName: 'CSB Bank – Daryaganj Branch', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/CSB_Bank_New_Logo-02.svg/250px-CSB_Bank_New_Logo-02.svg.png' },
    { businessName: 'CSB Bank – Karol Bagh Branch', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/CSB_Bank_New_Logo-02.svg/250px-CSB_Bank_New_Logo-02.svg.png' },
    { businessName: 'CSB Bank – Kamla Nagar Branch', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/CSB_Bank_New_Logo-02.svg/250px-CSB_Bank_New_Logo-02.svg.png' },
    { businessName: 'CSB Bank – Model Town Branch', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/CSB_Bank_New_Logo-02.svg/250px-CSB_Bank_New_Logo-02.svg.png' },
    { businessName: 'CSB Bank – Patel Nagar Branch', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/CSB_Bank_New_Logo-02.svg/250px-CSB_Bank_New_Logo-02.svg.png' },
    { businessName: 'Shinhan Bank – South Extension Branch', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e9/Shinhan_Bank_Logo_%28ENG%29.svg/250px-Shinhan_Bank_Logo_%28ENG%29.svg.png' },
    { businessName: 'Syndicate Bank – Delhi South Block Branch', coverImage: 'https://upload.wikimedia.org/wikipedia/en/9/9f/Canara_bank_logo.svg' },
    { businessName: 'Syndicate Bank – Mohan Co-operative Industrial Estate Branch', coverImage: 'https://upload.wikimedia.org/wikipedia/en/9/9f/Canara_bank_logo.svg' },
    { businessName: 'Bajaj Allianz General Insurance – Nehru Place Office', coverImage: 'https://www.bajajgeneralinsurance.com/content/dam/revampbagic/homepage/BGIL-logo.gif' },
    { businessName: 'Bajaj Allianz General Insurance – Connaught Place Office', coverImage: 'https://www.bajajgeneralinsurance.com/content/dam/revampbagic/homepage/BGIL-logo.gif' },
    { businessName: 'TATA AIG General Insurance – New Friends Colony Office', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/0/03/TATA_AIG_logo.png' },
    { businessName: 'TATA AIG General Insurance – Kirti Nagar Office', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/0/03/TATA_AIG_logo.png' },
    { businessName: 'Birla Sun Life Insurance – Karol Bagh Office', coverImage: 'https://lifeinsurance.adityabirlacapital.com/uploads/LOB_Logo_6808a9002e_50f7457db2.webp' },
    { businessName: 'HDFC Bank – Janpath Branch', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/HDFC_Bank_Logo.svg/250px-HDFC_Bank_Logo.svg.png' },
    { businessName: 'HDFC Bank – East of Kailash II Branch', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/HDFC_Bank_Logo.svg/250px-HDFC_Bank_Logo.svg.png' },
    { businessName: 'State Bank of India – New Friends Colony Branch', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/State_Bank_of_India.svg/250px-State_Bank_of_India.svg.png' },
    { businessName: 'State Bank of India – Friends Colony East Branch', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/State_Bank_of_India.svg/250px-State_Bank_of_India.svg.png' },
    { businessName: 'RR Finance – Connaught Place Branch', coverImage: 'https://www.rrfinance.com/NewImage/logo.png' },
    { businessName: 'Akbar Travels', coverImage: 'https://dhiz4uvf5rpaq.cloudfront.net/in/V10/assets/svg/ATLogo.svg' },
    { businessName: 'Lotus India Holidays', coverImage: 'https://lotusindiaholidays.com/wp-content/uploads/2024/02/logo-1_bb33a849fcbc690aa2337a00c08ddee2.png' },
    { businessName: 'K2 Events & Promotions', coverImage: 'https://3.imimg.com/data3/XB/VQ/MY-3080675/road-shows-in-shop-activity-500x500.jpg', gallery: ['https://2.imimg.com/data2/DX/UH/MY-3080675/100_2315-500x500.jpg'] },
    { businessName: 'DTTDC Central Reservation Office', coverImage: 'https://www.delhitourism.gov.in/images/logo.png' },
    { businessName: 'Ashok Travels & Tours (ITDC)', coverImage: 'https://itdc.co.in/wp-content/uploads/2026/07/ITDC-Logo-2.webp' },
    { businessName: 'Adventurescape', coverImage: 'https://files.yappe.in/place/full/adventurescape-9890960.webp', gallery: ['https://files.yappe.in/place/full/adventurescape-9890961.webp', 'https://files.yappe.in/place/full/adventurescape-9890962.webp'] },
    { businessName: 'Paras Holidays', coverImage: 'https://files.yappe.in/place/full/paras-holidays-9860643.webp', gallery: ['https://files.yappe.in/place/full/paras-holidays-9860644.webp', 'https://files.yappe.in/place/full/paras-holidays-9860645.webp'] },
    { businessName: 'Riya Travel & Tours (India) Pvt Ltd', coverImage: 'https://riya.travel/wp-content/themes/RiyaTravels/assets/images/riya-logo.png', website: 'https://www.riya.travel' },
    { businessName: 'IRCTC Tourism Agent Cell', coverImage: 'https://www.irctctourism.com/assets/img/tourism-logo.webp' },
    { businessName: 'Swan Tours', coverImage: 'https://www.swantour.com/sites/default/files/new-logo.jpg', website: 'https://www.swantour.com' },
    { businessName: 'Alhind Tours and Travels', website: 'https://www.alhindmea.com' },
    { businessName: 'National Gallery of Modern Art', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Jaipur_House_Delhi.jpg/330px-Jaipur_House_Delhi.jpg' },
    { businessName: 'Lalit Kala Akademi', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Lalit_Kala_Akademi.jpg/250px-Lalit_Kala_Akademi.jpg' },
    { businessName: 'Triveni Kala Sangam', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Triveni_Kala_Sangam%2C_New_Delhi.jpg/250px-Triveni_Kala_Sangam%2C_New_Delhi.jpg' },
    { businessName: 'Vadehra Art Gallery', website: 'https://www.vadehraart.com' },
    { businessName: 'Art Heritage', coverImage: 'https://www.artheritagegallery.com/wp-content/uploads/2022/10/Art-Heritage-logo-main.png', gallery: ['https://www.artheritagegallery.com/wp-content/uploads/2026/08/Carousel-Image-Website-1.jpg'] },
    { businessName: 'Creativity Art Gallery', coverImage: 'https://files.yappe.in/place/full/creativity-art-gallery-4745105.webp', gallery: ['https://files.yappe.in/place/full/creativity-art-gallery-4745106.webp', 'https://files.yappe.in/place/full/creativity-art-gallery-4745107.webp'] },
    { businessName: 'Rang Art Gallery', coverImage: 'https://files.yappe.in/place/full/rang-art-gallery-6022369.webp', gallery: ['https://files.yappe.in/place/full/rang-art-gallery-6022370.webp', 'https://files.yappe.in/place/full/rang-art-gallery-6022375.webp'] },
    { businessName: 'Art Centrix Space', coverImage: 'https://files.yappe.in/place/full/art-centrix-space-4717574.webp', gallery: ['https://files.yappe.in/place/full/art-centrix-space-4717576.webp', 'https://files.yappe.in/place/full/art-centrix-space-4717578.webp'] },
    { businessName: 'Shri Ram Centre for Performing Arts', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Shri_Ram_Centre_for_Art_and_Culture%2C_Delhi.JPG/250px-Shri_Ram_Centre_for_Art_and_Culture%2C_Delhi.JPG' },
    { businessName: 'Crafts Museum', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/%E0%A4%B6%E0%A4%BF%E0%A4%B2%E0%A5%8D%E0%A4%AA_%E0%A4%B8%E0%A4%82%E0%A4%97%E0%A5%8D%E0%A4%B0%E0%A4%B9%E0%A4%BE%E0%A4%B2%E0%A4%AF_%E0%A4%95%E0%A4%BE_%E0%A4%AA%E0%A5%8D%E0%A4%B0%E0%A4%B5%E0%A5%85%E0%A4%B6_%E0%A4%A6%E0%A5%8D%E0%A4%B5%E0%A4%BE%E0%A4%B0.jpg/330px-%E0%A4%B6%E0%A4%BF%E0%A4%B2%E0%A5%8D%E0%A4%AA_%E0%A4%B8%E0%A4%82%E0%A4%97%E0%A5%8D%E0%A4%B0%E0%A4%B9%E0%A4%BE%E0%A4%B2%E0%A4%AF_%E0%A4%95%E0%A4%BE_%E0%A4%AA%E0%A5%8D%E0%A4%B0%E0%A4%B5%E0%A5%85%E0%A4%B6_%E0%A4%A6%E0%A5%8D%E0%A4%B5%E0%A4%BE%E0%A4%B0.jpg' },
    { businessName: 'Indira Gandhi Memorial Museum', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/Indira_Gandhi_Memorial_near_Safdarjung%2C_New_Delhi_32.jpg/250px-Indira_Gandhi_Memorial_near_Safdarjung%2C_New_Delhi_32.jpg' },
    { businessName: 'National Museum', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/India_national_museum_01.jpg/330px-India_national_museum_01.jpg' },
    { businessName: 'National Philatelic Museum', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/National_philatelic_Museum%2C_New_Delhi.jpg/250px-National_philatelic_Museum%2C_New_Delhi.jpg' },
    { businessName: 'National Rail Museum', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/National-Rail-Museum-Entr%C3%A9e.JPG/330px-National-Rail-Museum-Entr%C3%A9e.JPG' },
    { businessName: "Shankar's International Dolls Museum", coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/ShankarsInternationalDollsMuseum.jpg/330px-ShankarsInternationalDollsMuseum.jpg' },
    { businessName: 'Sangeet Natak Akademi', coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Rabindra_Bhawan%2C_Delhi.jpg/250px-Rabindra_Bhawan%2C_Delhi.jpg' },
    { businessName: 'Ghalib Auditorium (Aiwan-e-Ghalib)', coverImage: 'https://ghalib-institute.com/wp-content/uploads/2022/01/slider1.jpg', gallery: ['https://ghalib-institute.com/wp-content/uploads/2022/01/IMG_4891-1024x683.jpg'] },
    { businessName: 'Kamani Auditorium', gallery: ['https://kamaniauditorium.org/images/slide-1.jpg', 'https://kamaniauditorium.org/images/slide-2.jpg'] },
    { businessName: 'India Habitat Centre', coverImage: 'https://indiahabitat.org/uploads/1688374099_e0097c6d9d7e51af4a0d.jpg', gallery: ['https://indiahabitat.org/uploads/1690174090_87b0854f415073d490c9.jpg', 'https://indiahabitat.org/uploads/1686928977_1ec7e30e773b596d4d12.jpg'] },
    { businessName: 'Hotel Hari Piorko', coverImage: 'https://ak-d.tripcdn.com/images/0223o12000kxz4hay1B31_R_960_660_R5_D.jpg' },
    { businessName: 'Hotel Kingston Park Karol Bagh', coverImage: 'https://hotelkingstonpark.com/wp-content/uploads/2019/08/LOGO-H.png' },
    { businessName: 'Incredible Home Stay', coverImage: 'https://incrediblehomes.in/wp-content/uploads/2024/07/Incredible-Homes-Final.png' },
    { businessName: 'Grand Central Delhi', coverImage: 'https://hotelgrandcentral.in/wp-content/uploads/2026/01/Hotel-Grand-Central-CUP-DORI.png', website: 'https://www.hotelgrandcentral.in' },
    { businessName: 'The Hans', coverImage: 'https://assets.simplotel.com/simplotel/image/upload/f_auto,q_auto,w_1920/the-hans-hotels/the-hans-new-delhi-building.jpg', website: 'https://www.hanshotels.com/hans-delhi' },
    { businessName: 'Hotel Welcome Palace Karol Bagh', website: 'http://hotelwelcomepalace.chobs.in' },
    { businessName: 'Hotel The Class', website: 'https://hoteltheclass.com' }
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
