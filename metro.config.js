const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Ignore the backend folder completely
config.watchFolders = [__dirname];
config.resolver.blockList = [
  /NestVet-Backend\/.*/,
  /\.\.\/NestVet-Backend\/.*/
];

module.exports = config;