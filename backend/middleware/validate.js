const { validationResult } = require('express-validator');

// runs after a chain of express-validator checks; replies 400 with the first problem
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
}

module.exports = validate;
