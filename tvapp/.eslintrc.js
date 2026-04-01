const path = require('path');

module.exports = {
  root: true,
  extends: '@react-native',
  parserOptions: {
    requireConfigFile: false,
    babelOptions: {
      babelrc: true,
      configFile: path.resolve(__dirname, './babel.config.js'),
    },
  },
};
