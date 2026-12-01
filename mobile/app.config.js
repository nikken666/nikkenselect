// Extends app.json. EXPO_WEB_BASE=/app builds the web preview that the shop site serves at /app.
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...(config.experiments || {}), ...(process.env.EXPO_WEB_BASE ? { baseUrl: process.env.EXPO_WEB_BASE } : {}) },
});
