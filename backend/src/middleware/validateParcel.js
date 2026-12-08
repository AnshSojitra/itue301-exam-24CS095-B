module.exports = function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body || {};
  const validWeight = typeof weightKg === 'number' && Number.isFinite(weightKg);
  if (
    typeof destinationCity !== 'string' || !destinationCity.trim() ||
    !validWeight ||
    !['standard', 'express'].includes(serviceType)
  ) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity, numeric weightKg and valid serviceType are required.',
    });
  }
  return next();
};
