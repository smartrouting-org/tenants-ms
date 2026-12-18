const { join } = require('path')
const { merge } = require('webpack-merge')
// eslint-disable-next-line @nx/enforce-module-boundaries
const commonConfig = require('../../webpack.app.config')

module.exports = merge(commonConfig, {
  output: {
    path: join(__dirname, '../../dist/apps/tenants-ms'),
  },
})
