require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./src/app');
require('./src/listeners/notificationListener');

const port = Number(process.env.PORT) || 3000;

async function start() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required.');
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required.');
  await mongoose.connect(process.env.MONGO_URI);
  app.listen(port, () => console.log(`SwiftParcel API listening on port ${port}`));
}

start().catch((error) => {
  console.error('Unable to start SwiftParcel API:', error.message);
  process.exitCode = 1;
});
