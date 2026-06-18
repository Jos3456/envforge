const crypto = require('crypto');
const prefix = 'ENVFORGE';
const segment = () => crypto.randomBytes(4).toString('hex').toUpperCase().substring(0, 4);
console.log(`${prefix}-${segment()}-${segment()}-${segment()}`);