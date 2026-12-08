const bcrypt = require('bcrypt');
const express = require('express');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

router.post('/register', asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (!name || !email || typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ success: false, message: 'Name, valid email and a password of at least 8 characters are required.' });
  }
  const customer = await Customer.create({
    name,
    email,
    password: await bcrypt.hash(password, 12),
    phone,
    role: 'customer',
  });
  return res.status(201).json({
    success: true,
    customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone, role: customer.role },
  });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }
  const customer = await Customer.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!customer || !(await bcrypt.compare(password, customer.password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }
  const token = jwt.sign({ id: customer.id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  return res.json({
    success: true,
    token,
    role: customer.role,
    customer: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone, role: customer.role },
  });
}));

module.exports = router;
