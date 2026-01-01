module.exports = { 
  eslint: {
    enable: false,
  },
  style: {
    postcssOptions: {},
  },
  webpack: {
    
      configure: {
        resolve: {
          fallback: {
            crypto: require.resolve('crypto-browserify'),
            stream: require.resolve("stream-browserify"),
            buffer: require.resolve("buffer/"),
            vm: require.resolve('vm-browserify'),
            process: require.resolve("process"),
          }
        },
      ignoreWarnings: [{ message: /Failed to parse source map/ }],
    },
  },
};
