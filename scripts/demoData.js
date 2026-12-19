// SAMPLE DATA for demonstrating HarvestLink. None of this is real.
// Names, phone numbers, prices and quantities are invented.

const DEMO_PASSWORD = 'HarvestDemo1';

// The first three are farmers, the last three are buyers.
const users = [
  { name: 'Ama Mensah',    email: 'farmer@harvestlink.test',  role: 'farmer', region: 'Ashanti',       market: 'Kejetia',        phone: '0240000001' },
  { name: 'Kofi Boateng',  email: 'farmer2@harvestlink.test', role: 'farmer', region: 'Bono East',     market: 'Techiman',       phone: '0240000002' },
  { name: 'Abdul Karim',   email: 'farmer3@harvestlink.test', role: 'farmer', region: 'Northern',      market: 'Tamale Central', phone: '0240000003' },
  { name: 'Efua Owusu',    email: 'buyer@harvestlink.test',   role: 'buyer',  region: 'Greater Accra', market: 'Makola',         phone: '0240000011' },
  { name: 'Yaw Darko',     email: 'buyer2@harvestlink.test',  role: 'buyer',  region: 'Ashanti',       market: 'Kumasi Central', phone: '0240000012' },
  { name: 'Mariam Issah',  email: 'buyer3@harvestlink.test',  role: 'buyer',  region: 'Northern',      market: 'Tamale Central', phone: '0240000013' },
];

// Inquiry shorthand: [buyer (0-2), quantity, status, message, seller note]
// Listing fields: farmer (0-2), produce, variety, starting stock, stock left, unit,
// price, freshness, days available, and optional threshold / notes / removed / inquiries.
// Stock left = starting stock minus every ACCEPTED inquiry, so the numbers add up.
const listings = [
  // Ama, Kumasi
  { farmer: 0, produce: 'Plantain', variety: 'Apem', start: 200, left: 200, unit: 'bunch', price: 35, fresh: 'sell_soon', days: 3, notes: 'Ripening fast, best sold this week',
    inq: [[1, 40, 'pending', 'Can I collect on Tuesday?']] },
  { farmer: 0, produce: 'Cassava', variety: 'Bankye', start: 120, left: 50, unit: 'bag', price: 120, fresh: 'fresh_harvest', days: 14, threshold: 60, notes: 'Freshly harvested',
    inq: [[0, 70, 'accepted', 'I will take 70 bags', 'Ready for pickup from Monday']] },
  { farmer: 0, produce: 'Tomatoes', variety: 'Pectomech', start: 100, left: 100, unit: 'crate', price: 450, fresh: 'fresh_harvest', days: 7, notes: 'Firm and red, picked this morning',
    inq: [[1, 20, 'pending', 'Interested in 20 crates'], [0, 10, 'pending', 'Can you deliver to Makola?']] },
  { farmer: 0, produce: 'Garden eggs', variety: '', start: 80, left: 80, unit: 'basket', price: 60, fresh: 'fresh_harvest', days: 6 },
  { farmer: 0, produce: 'Cocoyam', variety: 'Mankani', start: 60, left: 0, unit: 'bag', price: 210, fresh: 'sold_out', days: 0, notes: 'Sold out, new harvest next month',
    inq: [[2, 60, 'accepted', 'All 60 please', 'Thank you']] },

  // Kofi, Techiman
  { farmer: 1, produce: 'Maize', variety: 'White', start: 150, left: 150, unit: 'bag', price: 180, fresh: 'fresh_harvest', days: 21, notes: 'Dried to storage level',
    inq: [[2, 50, 'pending', 'Do you have a moisture reading?']] },
  { farmer: 1, produce: 'Maize', variety: 'Yellow', start: 100, left: 100, unit: 'bag', price: 175, fresh: 'fresh_harvest', days: 21 },
  { farmer: 1, produce: 'Yam', variety: 'Pona', start: 400, left: 300, unit: 'tuber', price: 18, fresh: 'fresh_harvest', days: 20, notes: 'Large tubers',
    inq: [[0, 100, 'accepted', '100 tubers for the weekend', 'Okay, call me to arrange']] },
  { farmer: 1, produce: 'Tomatoes', variety: 'Pectomech', start: 40, left: 40, unit: 'crate', price: 4500, fresh: 'sell_soon', days: 4, notes: 'Sample listing: this price looks wrong, for the admin demo.' },
  { farmer: 1, produce: 'Pepper', variety: 'Hot', start: 30, left: 8, unit: 'basket', price: 150, fresh: 'fresh_harvest', days: 5, threshold: 10, notes: 'Almost finished',
    inq: [[1, 22, 'accepted', '22 baskets', 'Ready now']] },
  { farmer: 1, produce: 'Onion', variety: '', start: 90, left: 90, unit: 'sack', price: 320, fresh: 'fresh_harvest', days: 30 },
  { farmer: 1, produce: 'Plantain', variety: 'Apantu', start: 120, left: 120, unit: 'bunch', price: 45, fresh: 'sell_soon', days: 3,
    inq: [[2, 30, 'declined', 'Need it delivered to Tamale', 'Sorry, we cannot deliver that far']] },

  // Abdul, Tamale
  { farmer: 2, produce: 'Rice', variety: 'Local', start: 500, left: 500, unit: 'kg', price: 62, fresh: 'fresh_harvest', days: 40, notes: 'Stone-free, milled this week' },
  { farmer: 2, produce: 'Groundnuts', variety: '', start: 100, left: 100, unit: 'bag', price: 400, fresh: 'fresh_harvest', days: 30 },
  { farmer: 2, produce: 'Yam', variety: 'Pona', start: 200, left: 0, unit: 'tuber', price: 20, fresh: 'sold_out', days: 0, notes: 'Sold out',
    inq: [[2, 200, 'accepted', 'Whole lot', 'Deal']] },
  { farmer: 2, produce: 'Soya beans', variety: '', start: 60, left: 60, unit: 'bag', price: 380, fresh: 'fresh_harvest', days: 25 },
  { farmer: 2, produce: 'Millet', variety: '', start: 70, left: 70, unit: 'bag', price: 290, fresh: 'fresh_harvest', days: 25 },
  { farmer: 2, produce: 'Cassava', variety: 'Bankye', start: 150, left: 150, unit: 'bag', price: 110, fresh: 'sell_soon', days: 4,
    inq: [[1, 30, 'pending', 'Need this week']] },
  { farmer: 2, produce: 'Maize', variety: 'White', start: 200, left: 200, unit: 'bag', price: 170, fresh: 'fresh_harvest', days: 30,
    inq: [[0, 40, 'declined', 'Is a discount possible?', 'Price is fixed this week']] },

  // A removed listing, so the admin "Removed" filter has something to show
  { farmer: 0, produce: 'Tomatoes', variety: 'Roma', start: 30, left: 30, unit: 'crate', price: 480, fresh: 'sell_soon', days: 2, removed: true, notes: 'Removed by an admin for the demo' },
];

module.exports = { DEMO_PASSWORD, users, listings };