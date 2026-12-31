module.exports = ({ config }) =>
  process.env.STORE_RELEASE ? { ...config, runtimeVersion: { policy: 'fingerprint' } } : config;
