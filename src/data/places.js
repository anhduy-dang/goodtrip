// Địa điểm khám phá (link Google Maps). Toạ độ lấy từ link Google Maps trong sheet
// CheckinFoodCafe; những chỗ sheet không có toạ độ được bổ sung theo vị trí công khai.
// cat: sight | food | cafe | stay | transit · went: tác giả đã ghé · rec: được đánh giá rất cao
// q: từ khoá tìm Google Maps (mặc định là name + vùng).

const P = (id, name, region, cat, lat, lng, extra = {}) => ({ id, name, region, cat, lat, lng, went: false, rec: false, ...extra });

export const PLACES = [
  // ——— Phú Sĩ ———
  P('narita', 'Narita Airport T2', 'tokyo', 'transit', 35.7720, 140.3929, { went: true, q: 'Narita International Airport Terminal 2' }),
  P('kawaguchiko-st', 'Kawaguchiko Station', 'fuji', 'transit', 35.4985, 138.7686, { went: true }),
  P('noborisaka', 'The Noborisaka Hotel', 'fuji', 'stay', 35.4972, 138.7640, { went: true }),
  P('lake-kawaguchiko', 'Lake Kawaguchiko', 'fuji', 'sight', 35.5171, 138.7518),
  P('oishi-park', 'Oishi Park', 'fuji', 'sight', 35.5214, 138.7414, { went: true }),
  P('music-forest', 'Kawaguchiko Music Forest Museum', 'fuji', 'sight', 35.5268, 138.7549),
  P('hoto-fudo', 'Hoto Fudo Higashikoiji', 'fuji', 'food', 35.4917, 138.7737, { went: true, note: { vi: 'Mì Houtou bí đỏ, kiến trúc mái vòm như đám mây.', en: 'Houtou pumpkin noodles in a cloud-shaped building.' } }),
  P('lawson-fuji', 'Lawson Fujikawaguchiko', 'fuji', 'sight', 35.4985, 138.7564, { went: true, note: { vi: 'Tiệm Lawson với Phú Sĩ phía sau, góc chụp nổi tiếng.', en: 'The Lawson with Fuji rising behind it.' } }),
  P('chureito', 'Chureito Pagoda', 'fuji', 'sight', 35.5014, 138.8016, { note: { vi: 'Chùa 5 tầng và Phú Sĩ, công viên Arakurayama Sengen.', en: 'Five-storey pagoda framing Fuji, Arakurayama Sengen Park.' } }),
  P('oshino', 'Oshino Hakkai', 'fuji', 'sight', 35.4601, 138.8325, { went: true, note: { vi: 'Làng cổ với 8 ao nước suối trong vắt, bánh gạo nướng.', en: 'Old village with eight spring-fed ponds and grilled rice cakes.' } }),
  P('yamanaka', 'Lake Yamanaka', 'fuji', 'sight', 35.4186, 138.8775, { went: true, note: { vi: 'Hồ thiên nga, trạm Deguchiyama-iriguchi.', en: 'Swan lake; Deguchiyama-iriguchi stop.' } }),
  P('starbucks-fuji', 'Starbucks Fuji (Fuji city)', 'fuji', 'cafe', 35.1591, 138.6202, { note: { vi: 'Rất xa khu Kawaguchiko.', en: 'Very far from Kawaguchiko.' }, q: 'Starbucks Coffee Fuji Mt. Fuji view' }),

  // ——— Tokyo ———
  P('busta', 'Busta Shinjuku', 'tokyo', 'transit', 35.6886, 139.7007, { went: true, q: 'Shinjuku Expressway Bus Terminal' }),
  P('shinjuku-st', 'Shinjuku Station', 'tokyo', 'transit', 35.6896, 139.7006, { went: true }),
  P('ichiran-shinjuku', 'ICHIRAN Shinjuku Central East Exit', 'tokyo', 'food', 35.6911, 139.7015, { went: true }),
  P('noboritei', 'Noboritei Shinjuku', 'tokyo', 'food', 35.6905, 139.7030, { went: true, note: { vi: 'Cơm lươn. Đi 2 người gọi 2 suất.', en: 'Eel rice; two people order two sets.' } }),
  P('lumine-est', 'Onitsuka Tiger LUMINE EST Shinjuku', 'tokyo', 'sight', 35.6913, 139.7008, { went: true, note: { vi: 'Tax free, hoàn thuế ở B1 khu F6.', en: 'Tax-free; refunds at B1, area F6.' } }),
  P('hatagaya', 'Sakura Hotel Hatagaya', 'tokyo', 'stay', 35.6767, 139.6762, { went: true }),
  P('paddlers', 'Paddlers Coffee', 'tokyo', 'cafe', 35.6789, 139.6790, { went: true, rec: true, note: { vi: 'Bánh mì xúc xích, cà phê 10/10.', en: 'Hot-dog sandwich and 10/10 coffee.' } }),
  P('sensoji', 'Senso-ji Temple', 'tokyo', 'sight', 35.7148, 139.7967, { went: true, note: { vi: 'Đến sớm trước 10h để tránh đông.', en: 'Come before 10am to beat the crowds.' } }),
  P('skytree', 'Tokyo Skytree', 'tokyo', 'sight', 35.7101, 139.8107, { went: true }),
  P('tsukiji', 'Tsukiji Outer Market', 'tokyo', 'food', 35.6654, 139.7707, { went: true }),
  P('ginza', 'Ginza', 'tokyo', 'sight', 35.6717, 139.7650, { went: true }),
  P('shibuya', 'Shibuya Crossing', 'tokyo', 'sight', 35.6595, 139.7006, { went: true }),
  P('shibuya-sky', 'Shibuya Sky', 'tokyo', 'sight', 35.6585, 139.7023),
  P('palace', 'Tokyo Imperial Palace', 'tokyo', 'sight', 35.6852, 139.7528),
  P('meiji', 'Meiji Jingu', 'tokyo', 'sight', 35.6764, 139.6993),
  P('nakameguro', 'Nakameguro / Meguro River', 'tokyo', 'sight', 35.6387, 139.7026, { note: { vi: 'Đẹp nhất mùa hoa anh đào.', en: 'Best in cherry-blossom season.' } }),
  P('tokyo-tower', 'Tokyo Tower', 'tokyo', 'sight', 35.6586, 139.7454),
  P('omoide', 'Omoide Yokocho', 'tokyo', 'food', 35.6930, 139.6996),
  P('gyoen', 'Shinjuku Gyoen', 'tokyo', 'sight', 35.6852, 139.7100, { went: true, note: { vi: 'Vé 500 ¥, có Starbucks trong công viên.', en: '¥500 entry, Starbucks inside.' } }),
  P('sen', 'Sen 遷', 'tokyo', 'food', 35.7027, 139.6647, { note: { vi: 'Xếp hàng ~1 tiếng.', en: '~1 hour queue.' } }),
  P('shinagawa', 'Shinagawa Station', 'tokyo', 'transit', 35.6285, 139.7387, { went: true }),

  // ——— Kyoto ———
  P('kyoto-st', 'Kyoto Station', 'kyoto', 'transit', 34.9858, 135.7588, { went: true }),
  P('ms-kyoto', 'M’s Hotel Kyoto Station Taruya', 'kyoto', 'stay', 34.9905, 135.7540, { went: true, q: "M's Inn Kyoto Station Taruya" }),
  P('kyoto-tower', 'Nidec Kyoto Tower', 'kyoto', 'sight', 34.9875, 135.7593, { went: true }),
  P('sanjusangendo', 'Sanjusangendo', 'kyoto', 'sight', 34.9879, 135.7718),
  P('kyoto-aquarium', 'Kyoto Aquarium', 'kyoto', 'sight', 34.9875, 135.7472),
  P('kikyo', 'Kikyo', 'kyoto', 'food', 34.9874, 135.7749),
  P('kiyomizu', 'Kiyomizu-dera', 'kyoto', 'sight', 34.9949, 135.7850),
  P('here-kiyomizu', 'Here Kyoto Kiyomizu', 'kyoto', 'cafe', 34.9961, 135.7809),
  P('fumon', 'Fumon-an & Fumon Chaya', 'kyoto', 'cafe', 34.9955, 135.7815),
  P('starbucks-ninenzaka', 'Starbucks Ninenzaka Yasaka Chaya', 'kyoto', 'cafe', 34.9983, 135.7808),
  P('fushimi', 'Fushimi Inari-taisha', 'kyoto', 'sight', 34.9671, 135.7727),
  P('vermillion', 'Vermillion Cafe', 'kyoto', 'cafe', 34.9684, 135.7742),
  P('inari-saryo', 'Inari Saryo 稲荷茶寮', 'kyoto', 'cafe', 34.9677, 135.7741),
  P('gion', 'Gion 祇園', 'kyoto', 'sight', 35.0037, 135.7751, { went: true }),
  P('heian', 'Heian-jingū', 'kyoto', 'sight', 35.0160, 135.7824, { went: true }),
  P('yasaka', 'Yasaka Shrine', 'kyoto', 'sight', 35.0036, 135.7785),
  P('nishiki', 'Nishiki Market', 'kyoto', 'food', 35.0050, 135.7649, { went: true }),
  P('tsujiri', 'Tsujiri Gion Honten', 'kyoto', 'cafe', 35.0037, 135.7745),
  P('koisus', 'Curry & Tempura Koisus', 'kyoto', 'food', 35.0003, 135.7712),
  P('bluebottle-kyoto', 'Blue Bottle Coffee Kyoto', 'kyoto', 'cafe', 35.0111, 135.7880, { went: true, note: { vi: 'Khoảng sân rất đẹp.', en: 'A beautiful courtyard.' } }),
  P('kinkakuji', 'Kinkaku-ji', 'kyoto', 'sight', 35.0394, 135.7292),
  P('hanamakiya', 'Hanamakiya', 'kyoto', 'food', 35.0391, 135.7337),
  P('mangetsu', 'Mangetsu Kinkakuji', 'kyoto', 'food', 35.0397, 135.7337),
  P('coffee-kobo', 'Coffee Kobo', 'kyoto', 'cafe', 35.0386, 135.7334),
  P('mamemasa', 'Mamemasa Kinkaku-ji', 'kyoto', 'food', 35.0394, 135.7313),
  P('saga-arashiyama', 'Saga-Arashiyama Station', 'kyoto', 'transit', 35.0182, 135.6810, { went: true }),
  P('arashiyama', 'Arashiyama Bamboo Grove & Tenryu-ji', 'kyoto', 'sight', 35.0170, 135.6713, { went: true, note: { vi: 'Rừng trúc, vườn Thiền, cầu Togetsukyo.', en: 'Bamboo, Zen garden, Togetsukyo Bridge.' } }),
  P('arabica', '% Arabica Arashiyama', 'kyoto', 'cafe', 35.0135, 135.6764, { went: true, note: { vi: 'Kyoto Latte.', en: 'Kyoto Latte.' } }),
  P('ex-cafe', 'eX cafe Kyoto Arashiyama', 'kyoto', 'cafe', 35.0147, 135.6781, { went: true, rec: true, note: { vi: 'Matcha kiểu Kyoto, rất nên thử.', en: 'Kyoto-style matcha; a must.' } }),
  P('pizzeria-mama', 'Pizzeria Mama', 'kyoto', 'food', 35.0112, 135.6795),
  P('itsukichaya', 'Arashiyama Itsukichaya', 'kyoto', 'cafe', 35.0121, 135.6798),
  P('kyo-baum', 'Kyo-Baum Arashiyama', 'kyoto', 'cafe', 35.0147, 135.6776),
  P('chavaty', 'CHAVATY Kyoto Arashiyama', 'kyoto', 'cafe', 35.0116, 135.6779),
  P('katsugyu', 'Gyukatsu Kyoto Katsugyu', 'kyoto', 'food', 34.9893, 135.7606, { went: true, rec: true }),
  P('mensho', 'Mensho Takamatsu', 'kyoto', 'food', 34.9981, 135.7479, { went: true, rec: true, note: { vi: 'Bất ngờ cực hợp khẩu vị.', en: 'A surprise favourite.' } }),
  P('dacotan', 'Amam Dacotan Kyoto', 'kyoto', 'cafe', 34.9979, 135.7340, { went: true, rec: true, note: { vi: 'Buổi sáng cần lấy số qua Instagram.', en: 'Morning visits need a ticket via Instagram.' } }),
  P('totaro', 'Totaro', 'kyoto', 'cafe', 34.9941, 135.7618, { went: true, rec: true, note: { vi: 'Mochi nướng, matcha latte. Xếp hàng ~30 phút.', en: 'Grilled mochi, matcha latte. ~30 min queue.' } }),
  P('gokago', 'GOKAGO', 'kyoto', 'cafe', 34.9923, 135.7458, { went: true, rec: true }),
  P('shokudo-days', 'Shokudo Days', 'kyoto', 'food', 34.9960, 135.7499, { went: true, rec: true }),
  P('hikiniku', 'Hikiniku to Come', 'kyoto', 'food', 34.9967, 135.7524, { rec: true }),
  P('rabbit-bagels', 'Rabbit Bagels', 'kyoto', 'cafe', 34.9974, 135.7431, { rec: true }),
  P('sabo-maeda', 'Sabo Maeda', 'kyoto', 'cafe', 35.0018, 135.7303, { rec: true }),
  P('chikujo', 'Chikujō Sō', 'kyoto', 'food', 34.9819, 135.7518, { rec: true }),
  P('gion-duck', 'Gion Duck Rice', 'kyoto', 'food', 35.0045, 135.7765, { rec: true }),
  P('inoichi', 'Menya Inoichi #3', 'kyoto', 'food', 35.0000, 135.7633, { rec: true }),
  P('genkaidon', 'Genkaidon Kawaramachi', 'kyoto', 'food', 35.0095, 135.7327, { rec: true }),
  P('tokichi', 'Nakamura Tokichi Byodo-in (Uji)', 'kyoto', 'cafe', 34.8915, 135.8066, { rec: true }),

  // ——— Nara ———
  P('nara-park', 'Nara Park & Todai-ji', 'kyoto', 'sight', 34.6851, 135.8430, { went: true, note: { vi: 'Hươu gật đầu, tượng Đại Phật.', en: 'Bowing deer and the Great Buddha.' } }),
  P('nakatanidou', 'Nakatanidou', 'kyoto', 'food', 34.6819, 135.8289, { rec: true, note: { vi: 'Mochi giã tay siêu tốc.', en: 'Famous high-speed mochi pounding.' } }),
  P('rokumei', 'Rokumei Coffee (Nara)', 'kyoto', 'cafe', 34.6836, 135.8275),
  P('mentouan', 'Mentouan (Nara)', 'kyoto', 'food', 34.6819, 135.8289),
  P('miyama', 'Miyama (Nara)', 'kyoto', 'food', 34.6838, 135.8396),

  P('kansai', 'Kansai Airport T1', 'kyoto', 'transit', 34.4320, 135.2304, { went: true, q: 'Kansai International Airport Terminal 1' }),
];

export const CATS = {
  sight: { vi: 'Tham quan', en: 'Sights', icon: '⛩' },
  food: { vi: 'Ăn uống', en: 'Food', icon: '🍜' },
  cafe: { vi: 'Cà phê & bánh', en: 'Cafés & sweets', icon: '☕' },
  stay: { vi: 'Khách sạn', en: 'Hotels', icon: '🛏' },
  transit: { vi: 'Ga & sân bay', en: 'Stations & airports', icon: '🚆' },
};

export const gmaps = (p) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.q || `${p.name} ${p.region === 'fuji' ? 'Fujikawaguchiko' : p.region === 'tokyo' ? 'Tokyo' : p.name.includes('Nara') ? 'Nara' : 'Kyoto'}`);
