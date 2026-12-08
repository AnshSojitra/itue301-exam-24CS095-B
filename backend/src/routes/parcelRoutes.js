const crypto = require('crypto');
const express = require('express');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const asyncHandler = require('../middleware/asyncHandler');
const validateParcel = require('../middleware/validateParcel');
const parcelEvents = require('../events/parcelEvents');

const router = express.Router();
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function makeTrackingId() {
  return `SP${Date.now()}${crypto.randomInt(1000, 10000)}`;
}

router.post('/', authGuard, authorize('customer'), validateParcel, asyncHandler(async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;
  const hub = await Hub.findById(originHubId);
  if (!hub || !hub.isOperational) {
    return res.status(400).json({ success: false, message: 'Origin hub does not exist or is not operational.' });
  }
  const baseCharge = 50 + 20 * weightKg;
  const charge = Math.round(baseCharge * (serviceType === 'express' ? 1.5 : 1));
  const parcel = await Parcel.create({
    trackingId: makeTrackingId(),
    customerId: req.user.id,
    originHubId,
    destinationCity: destinationCity.trim(),
    weightKg,
    serviceType,
    charge,
  });
  const customer = await Customer.findById(req.user.id).select('email');
  res.status(201).json({ success: true, parcel });
  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    email: customer ? customer.email : '',
  });
}));

router.get('/my', authGuard, authorize('customer'), asyncHandler(async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city');
  return res.json({ success: true, parcels });
}));

router.patch('/:id/cancel', authGuard, asyncHandler(async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found.' });
  if (parcel.customerId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can only cancel your own parcels.' });
  }
  if (parcel.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled.' });
  }
  parcel.status = 'cancelled';
  await parcel.save();
  return res.json({ success: true, parcel });
}));

router.patch('/:id/status', authGuard, authorize('agent'), asyncHandler(async (req, res) => {
  const { status } = req.body || {};
  if (!FLOW.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid parcel status.' });
  }
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found.' });
  const currentIndex = FLOW.indexOf(parcel.status);
  if (FLOW.indexOf(status) !== currentIndex + 1) {
    return res.status(400).json({ success: false, message: 'Parcel status must move forward by exactly one step.' });
  }
  parcel.status = status;
  await parcel.save();
  return res.json({ success: true, parcel });
}));

module.exports = router;
