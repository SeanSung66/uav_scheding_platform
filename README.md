# uni-uav-cms

## Project setup
```
yarn install
```

### Compiles and hot-reloads for development
```
yarn serve
```

### Compiles and minifies for production
```
yarn build
```

### Lints and fixes files
```
yarn lint
```

### Customize configuration
See [Configuration Reference](https://cli.vuejs.org/config/).


## 主题色相关
0. sass-loader：版本要10.0.5以上（package.json已配置，再yarn install一遍就行）
1. 主题色配置：目前有blue和green两个主题，主题色配置是在 src/assets/scss/_themes.scss 文件里
2. 主题变量获取：$store.state.themes（localstorage里也有，不方便在template里使用）
3. 图片位置：需要适配主题色的图片，在图片文件夹下创建不同主题色对应的文件夹，目前都是blue和green文件夹
4. css属性共用方法创建：在 src/assets/scss/_handle.scss 文件里创建，该文件已全局引入，常用属性如边框、背景、字体已创建
5. css中路径引用：在 scss mixin 中可以获取主题变量 ($theme-name)，在_handle.scss 文件里创建后便可在页面里引用