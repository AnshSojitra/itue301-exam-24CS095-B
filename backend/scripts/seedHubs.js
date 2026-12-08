require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('../src/models/Hub');

const hubs = [
  { name: 'Central Ahmedabad Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Vadodara Sorting Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
  { name: 'Surat South Hub', city: 'Surat', pincode: '395003', isOperational: false },
];

async function seed() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required.');
  await mongoose.connect(process.env.MONGO_URI);
  for (const hub of hubs) {
    await Hub.updateOne({ name: hub.name }, { $set: hub }, { upsert: true, runValidators: true });
  }
  console.log(`Seeded ${hubs.length} hubs.`);
}

seed()
  .catch((error) => {
    console.error('Unable to seed hubs:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });
