const path = require('path');
// 42.194.151.118
//42.194.151.118
// http://${BaseUrl}
const TerserPlugin = require("terser-webpack-plugin");
// const webpack = require('webpack')
// const CopyWebpackPlugin = require('copy-webpack-plugin');
// let cesiumSource = './node_modules/cesium/Source'
// let cesiumWorkers = '../Build/Cesium/Workers'

module.exports = {
  devServer: {
    host: '0.0.0.0',
    port: 8080
  },
  css: {
    loaderOptions: {
      scss: {
        additionalData: `
          @import "./src/assets/scss/_handle.scss";
          
        `
      }
    }
  },  
  productionSourceMap: false,
  configureWebpack: {
    // resolve: {
    //   alias: {
    //     'cesium': path.resolve(__dirname, cesiumSource)
    //   }
    // },
    // plugins: [
    //   new CopyWebpackPlugin([{ from: path.join(cesiumSource, cesiumWorkers), to: 'Workers' }]),
    //   new CopyWebpackPlugin([{ from: path.join(cesiumSource, 'Assets'), to: 'Assets' }]),
    //   new CopyWebpackPlugin([{ from: path.join(cesiumSource, 'Widgets'), to: 'Widgets' }]),
    //   new CopyWebpackPlugin([{ from: path.join(cesiumSource, 'ThirdParty/Workers'), to: 'ThirdParty/Workers' }]),
    //   new webpack.DefinePlugin({
    //     CESIUM_BASE_URL: JSON.stringify('./')
    //   })
    // ],
    devtool:'source-map',
    module: {
      unknownContextCritical: /^.\/.*$/,
      unknownContextCritical: false
    },
    performance: {
      hints: false
    },
    optimization: {
      minimizer: [
        new TerserPlugin({
          terserOptions: {
            ecma: undefined,
            warnings: false,
            parse: {},
            compress: {
              drop_console: true,
              drop_debugger: false,
              pure_funcs: ['console.log'] // 移除console
            }
          },
        }),
      ]
    },
  },
  chainWebpack: config => {
    config.resolve.alias.set('@', path.join(__dirname, 'src'));
    const oneOfsMap = config.module.rule('scss').oneOfs.store
    oneOfsMap.forEach(item => {
      item
        .use('sass-resources-loader')
        .loader('sass-resources-loader')
        .options({
          // 引入一个全局sass文件
          resources: [
            path.resolve('./src/assets/scss/_themes.scss'),
          ],
        })
        .end()
    })
  },
  lintOnSave: false
}