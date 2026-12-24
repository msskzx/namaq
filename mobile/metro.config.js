const fs = require('fs');
const { gzipSync } = require('node:zlib');
const { createHash } = require('node:crypto');
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// The website and the app share pure logic and data in ../shared (no packages imported there).
config.watchFolders = [path.resolve(__dirname, '../shared')];
config.resolver.nodeModulesPaths = [path.resolve(__dirname, 'node_modules')];

const out = path.resolve(__dirname, '.appdata');
fs.mkdirSync(out, { recursive: true });
const phoneDb = path.resolve(__dirname, '../.cache/graph/phone/namaq.db');
function writeAsset(name, bytes) {
  const file = path.join(out, name);
  if (!fs.existsSync(file) || !fs.readFileSync(file).equals(bytes)) fs.writeFileSync(file, bytes);
}
if (fs.existsSync(phoneDb)) {
  const bytes = fs.readFileSync(phoneDb);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  writeAsset('namaq.db', bytes);
  writeAsset('namaq.dbz', gzipSync(bytes));
  writeAsset('namaq.json', Buffer.from(JSON.stringify({ size: bytes.length, sha256 })));
}
config.resolver.assetExts = [...config.resolver.assetExts, 'db', 'dbz', 'wasm', 'pack'];
const upstream = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName.includes('.appdata/namaq.') && !fs.existsSync(phoneDb)) throw new Error('The phone database is missing: run npm run graph:build -- --target=phone --offline in the repository root, then restart Metro.');
  return (upstream ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = config;
