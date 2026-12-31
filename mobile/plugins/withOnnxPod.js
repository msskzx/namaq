const { withPodfile } = require('expo/config-plugins');

const POD = "  pod 'onnxruntime-c', :podspec => '../plugins/onnxruntime-c.podspec.json'";

module.exports = config =>
  withPodfile(config, ios => {
    const { contents } = ios.modResults;
    if (contents.includes(POD)) return ios;
    const withPod = contents.replace(/^target .+ do$/m, line => `${line}\n${POD}`);
    if (withPod === contents) throw new Error('withOnnxPod found no target in the Podfile');
    ios.modResults.contents = withPod;
    return ios;
  });
