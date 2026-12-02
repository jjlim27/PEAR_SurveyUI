module.exports = function (source) {
  return require('@babel/core').transformSync(source, {
    filename: this.resourcePath,
    babelrc: false,
    configFile: false,
    presets: [[require.resolve('@babel/preset-react'), { runtime: 'classic' }]],
  }).code;
};
