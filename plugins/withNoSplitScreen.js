const { withAndroidManifest } = require('@expo/config-plugins');

// L'app est verrouillée en portrait et pensée pour téléphone (pas de support tablette) —
// des bugs de mise en page réels et récurrents en écran partagé Android (05-06/09/2026) ont
// mené à bloquer purement et simplement cette fonctionnalité plutôt que de la supporter.
// Depuis Android 12, ce flag est ignoré sur les grands écrans (tablettes/pliables), mais
// reste respecté sur téléphone, seul public visé.
module.exports = function withNoSplitScreen(config) {
  return withAndroidManifest(config, (config) => {
    const application = config.modResults.manifest.application?.[0];
    const mainActivity = application?.activity?.find(
      (activity) => activity.$['android:name'] === '.MainActivity'
    );
    if (mainActivity) {
      mainActivity.$['android:resizeableActivity'] = 'false';
    }
    return config;
  });
};
