module.exports = {
  presets: [
    '@vue/cli-plugin-babel/preset'
  ],
  // "presets": [
  //   "@vue/app",
  //   ["@babel/preset-env", { "modules": false }]
  // ],
  "plugins": [["component", // 删掉[]
    {
      "libraryName": "element-ui",
      "styleLibraryName": "theme-chalk"
    }
  ],'@babel/plugin-transform-runtime','transform-vue-jsx']
}
