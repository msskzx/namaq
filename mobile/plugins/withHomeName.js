const { AndroidConfig, withInfoPlist, withStringsXml } = require('expo/config-plugins');

module.exports = (config, { name }) => {
  const withIos = withInfoPlist(config, ios => {
    ios.modResults.CFBundleDisplayName = name;
    return ios;
  });
  return withStringsXml(withIos, android => {
    android.modResults = AndroidConfig.Strings.setStringItem([{ $: { name: 'app_name', translatable: 'false' }, _: name }], android.modResults);
    return android;
  });
};
