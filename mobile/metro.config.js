const fs = require('fs');
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// The website and the app share pure logic and data in ../shared (no packages imported there).
config.watchFolders = [path.resolve(__dirname, '../shared')];
config.resolver.nodeModulesPaths = [path.resolve(__dirname, 'node_modules')];

const out = path.resolve(__dirname, '.appdata');
fs.mkdirSync(out, { recursive: true });
const phoneDb = path.resolve(__dirname, '../.cache/graph/phone/namaq.db');
const shippedDb = path.join(out, 'namaq.db');
if (fs.existsSync(phoneDb) && (!fs.existsSync(shippedDb) || !fs.readFileSync(shippedDb).equals(fs.readFileSync(phoneDb)))) fs.copyFileSync(phoneDb, shippedDb);
config.resolver.assetExts = [...config.resolver.assetExts, 'db', 'wasm'];
const upstream = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName.endsWith('.appdata/namaq.db') && !fs.existsSync(phoneDb)) throw new Error('The phone database is missing: run npm run phone:db in the repository root, then restart Metro.');
  return (upstream ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = config;
