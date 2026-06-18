// Vercel serverless function
export default async function handler(req, res) {
  const { key } = req.query;
  if (!key) {
    return res.status(400).json({ valid: false, error: 'Missing key' });
  }

  // Load valid keys from environment variable
  const validKeys = (process.env.VALID_KEYS || '')
    .split(',')
    .map(k => k.trim().toUpperCase());

  const valid = validKeys.includes(key.toUpperCase());
  return res.status(200).json({ valid });
}