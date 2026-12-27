'use strict';

function validate(validateFn, { isPartial = false } = {}) {
  return (req, res, next) => {
    const body = req.body;

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({
        error: {
          status: 400,
          message: 'Validation failed',
          details: ['Request body must be a JSON object'],
        },
      });
    }

    const { errors, cleanData } = validateFn(body, { isPartial });

    if (errors.length > 0) {
      return res.status(400).json({
        error: {
          status: 400,
          message: 'Validation failed',
          details: errors,
        },
      });
    }

    req.validatedBody = cleanData;
    next();
  };
}

module.exports = validate;
