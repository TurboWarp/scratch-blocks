// scratch-gui bundles the source of scratch-blocks itself. This only builds
// bundles for the playgrounds and tests in tests/. `npm start` serves them from
// memory, along with the rest of the repository, on http://localhost:8102.

const path = require('path');

module.exports = (env, argv) => ({
  mode: argv.mode || 'development',
  devtool: argv.mode === 'production' ? false : 'source-map',
  entry: {
    vertical: './vertical.js',
    horizontal: './horizontal.js'
  },
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].js',
    library: {
      name: 'Blockly',
      type: 'window',
      export: 'default'
    },
    clean: true
  },
  performance: {
    hints: false
  },
  devServer: {
    port: 8102,
    static: {
      directory: __dirname,
      watch: false
    },
    devMiddleware: {
      publicPath: '/dist/'
    },
    hot: false,
    client: {
      overlay: false
    }
  }
});
