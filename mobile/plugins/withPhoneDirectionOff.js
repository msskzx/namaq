const { withAppDelegate, withMainApplication } = require('expo/config-plugins');

const after = (file, anchor, line) => {
  if (file.contents.includes(line.trim())) return file.contents;
  const changed = file.contents.replace(anchor, found => `${found}\n${line}`);
  if (changed === file.contents) throw new Error(`withPhoneDirectionOff found no ${anchor}`);
  return changed;
};

// The screens set their own right-to-left. When the phone's language adds it too, React Native swaps every left and right in them.
// index.ts says the same, but only from the second launch.
module.exports = config => {
  const withIos = withAppDelegate(config, ios => {
    ios.modResults.contents = after(ios.modResults, /didFinishLaunchingWithOptions[^{]*\{/, '    RCTI18nUtil.sharedInstance().allowRTL(false)');
    return ios;
  });
  return withMainApplication(withIos, android => {
    android.modResults.contents = after(android.modResults, /super\.onCreate\(\)/, '    com.facebook.react.modules.i18nmanager.I18nUtil.instance.allowRTL(this, false)');
    return android;
  });
};
