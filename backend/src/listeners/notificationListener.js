const parcelEvents = require('../events/parcelEvents');

const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

parcelEvents.on('parcel-booked', (details) => {
  (async () => {
    const timestamp = () => new Date().toISOString();
    console.log(`[NOTIFY] start ${timestamp()} trackingId=${details.trackingId}`);
    await delay(2000);
    console.log(`[NOTIFY] done ${timestamp()} trackingId=${details.trackingId}`);
  })().catch((error) => {
    console.error(`[NOTIFY] failed trackingId=${details.trackingId}:`, error);
  });
});
