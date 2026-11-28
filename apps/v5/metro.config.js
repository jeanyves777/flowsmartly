const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const getExpoTransformOptions = config.transformer.getTransformOptions;

config.transformer.getTransformOptions = async (entries, options, getDependencies) => {
  const defaults = await getExpoTransformOptions(entries, options, getDependencies);
  // Expo's static exporter also builds a separate web renderer for Node.
  const isBrowserEntry = entries.some((entry) => /[/\\]expo-router[/\\]entry\.js$/.test(entry));
  if (options.platform !== 'web' || options.dev || !isBrowserEntry) return defaults;
  return { ...defaults, transform: { ...defaults.transform, inlineRequires: true } };
};

module.exports = config;
