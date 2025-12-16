module.exports = function (req, res, next) {
  const { name, price, category, quantity } = req.body;
  if (!name || price === undefined || !category || quantity === undefined) {
    return res.status(400).json({ message: 'Missing fields. name, price, category, quantity are required.' });
  }
  if (isNaN(price) || isNaN(quantity)) {
    return res.status(400).json({ message: 'price and quantity must be numbers' });
  }
  next();
};
