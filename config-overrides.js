const path = require(`path`);
const alias = require(`./aliases`);
const { aliasWebpack } = require('react-app-alias');
const webpack = require("webpack");

const SRC = `./src`;
const aliases = alias(SRC);

const resolvedAliases = Object.fromEntries(
  Object.entries(aliases).map(([key, value]) => [key, path.resolve(__dirname, value)])
);

const options = {
  alias: resolvedAliases,
};

module.exports = function override(config) {
  config.ignoreWarnings = [{ message: /Failed to parse source map/ }];
  config.resolve.fallback = {
    crypto: require.resolve('crypto-browserify'),
    stream: require.resolve("stream-browserify"),
    buffer: require.resolve("buffer/"),
    vm: require.resolve('vm-browserify'),
    process: require.resolve("process"),
  };

  config.plugins = [
    ...config.plugins,
    new webpack.ProvidePlugin({
      process: "process",
    }),
    new webpack.ContextReplacementPlugin(
      /typescript[\/\\]lib/,
      path.resolve(__dirname, "node_modules/typescript/lib")
    ),
  ];

  return aliasWebpack(options)(config);
};
