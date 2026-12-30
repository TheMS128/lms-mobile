const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Главы руководства (*.md) попадают в сборку как строки: справка нужна без сети и без входа.
config.resolver.sourceExts.push('md');
config.transformer.babelTransformerPath = require.resolve('./markdown-transformer');

module.exports = config;
