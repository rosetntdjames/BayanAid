const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Support for Skia and other assets
config.resolver.assetExts.push('glb', 'gltf');

module.exports = config;
