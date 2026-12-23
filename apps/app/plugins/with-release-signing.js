const { withAppBuildGradle } = require("expo/config-plugins");

const RELEASE_SIGNING_CONFIG = `
        release {
            if (System.getenv("ANDROID_UPLOAD_KEYSTORE_FILE")) {
                storeFile file(System.getenv("ANDROID_UPLOAD_KEYSTORE_FILE"))
                storeType "pkcs12"
                storePassword System.getenv("ANDROID_UPLOAD_KEYSTORE_PASSWORD")
                keyAlias "upload"
                keyPassword System.getenv("ANDROID_UPLOAD_KEYSTORE_PASSWORD")
            }
        }`;

const RELEASE_SIGNING = 'signingConfig System.getenv("ANDROID_UPLOAD_KEYSTORE_FILE") ? signingConfigs.release : signingConfigs.debug';

function addReleaseSigning(gradle) {
  if (gradle.includes("ANDROID_UPLOAD_KEYSTORE_FILE")) return gradle;

  const signingConfigs = gradle.match(/\n    signingConfigs \{\n/);
  const releaseBuildType = gradle.match(/(\n    buildTypes \{[\s\S]*?\n        release \{[\s\S]*?)signingConfig signingConfigs\.debug/);
  if (!signingConfigs || !releaseBuildType) {
    throw new Error(
      "with-release-signing: android/app/build.gradle no longer has Expo's signingConfigs and release build type; update the plugin.",
    );
  }
  const withConfig = gradle.replace(signingConfigs[0], `${signingConfigs[0].slice(0, -1)}${RELEASE_SIGNING_CONFIG}\n`);
  return withConfig.replace(releaseBuildType[0], `${releaseBuildType[1]}${RELEASE_SIGNING}`);
}

module.exports = (config) =>
  withAppBuildGradle(config, (gradle) => {
    gradle.modResults.contents = addReleaseSigning(gradle.modResults.contents);
    return gradle;
  });
