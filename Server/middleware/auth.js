const admin = require('firebase-admin');

const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });
    
    // For development - skip Firebase verification
    // In production, uncomment the Firebase verification below
    
    // Development mode - extract user info from token payload
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
    req.user = { uid: payload.user_id || payload.sub };
    next();
    
    // Production Firebase verification (uncomment when ready)
    // const decodedToken = await admin.auth().verifyIdToken(token);
    // req.user = decodedToken;
    // next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

module.exports = { verifyToken };