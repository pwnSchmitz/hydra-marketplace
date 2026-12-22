const { randomBytes } = require('node:crypto');
if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
    throw new Error('Set JWT_SECRET before starting production');
}
module.exports = process.env.JWT_SECRET || randomBytes(32);
