const fs = require('node:fs');
const path = require('node:path');
const webpack = require('webpack');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
fs.mkdirSync(output, { recursive: true });
fs.cpSync(path.join(root, 'public'), output, { recursive: true });
fs.copyFileSync(path.join(root, 'index.html'), path.join(output, 'index.html'));
fs.copyFileSync(path.join(root, 'src/styles.css'), path.join(output, 'styles.css'));
fs.copyFileSync(path.join(root, 'src/fidelity.css'), path.join(output, 'fidelity.css'));
// NODE_PATH can reuse installed packages for offline local verification. Deployments
// resolve the ordinary project node_modules created by npm install.
const dependencyRoot = path.dirname(path.dirname(require.resolve('react/package.json')));
webpack({
  mode: 'production',
  context: root,
  entry: './src/App.jsx',
  output: { path: output, filename: 'app.js', clean: false },
  resolve: { extensions: ['.js', '.jsx', '.json'], modules: [path.join(root, 'node_modules'), dependencyRoot, 'node_modules'] },
  module: { rules: [{ test: /\.jsx$/, exclude: /node_modules/, use: path.join(__dirname, 'jsx-loader.cjs') }] },
  performance: { hints: 'warning', maxEntrypointSize: 400000, maxAssetSize: 400000 },
}, (error, stats) => {
  if (error || stats.hasErrors()) {
    console.error(error || stats.toString({ all: false, errors: true }));
    process.exitCode = 1;
  } else console.log(stats.toString({ colors: false, modules: false, chunks: false }));
});
