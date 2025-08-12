export let typeList = [
  {
    txt: "照片",
    num: 0,
    key: 0,
    keyName: "photos",
    url: require("./images/icon_photo.svg"),
    urlActive: require(`./images/${localStorage.getItem('themes')}/icon_photo_active.svg`),  // 统计页面的active
    centerActive: require("./images/icon_photo_black.svg"),   // 数据中心的active
    auto: true,
    upload: true,
    autoComponent: "Auto",
    uploadComponent: "Upload", // 起名一定要是 类型+Component  eg: autoComponent
  },
  {
    txt: "视频",
    num: 0,
    key: 1,
    keyName: "videos",
    url: require("./images/icon_play.svg"),
    urlActive: require(`./images/${localStorage.getItem('themes')}/icon_play_active.svg`),
    centerActive: require("./images/icon_play_black.svg"),
    auto: false,
    upload: true,
    autoComponent: "Auto",
    uploadComponent: "Upload"
  },
  {
    txt: "火情",
    num: 0,
    key: 7,
    keyName: "fire",
    url: require(`./images/${localStorage.getItem('themes')}/fire.svg`),
    urlActive: require(`./images/${localStorage.getItem('themes')}/fire_active.svg`),  // 统计页面的active
    centerActive: require(`./images/${localStorage.getItem('themes')}/fire_active.svg`),   // 数据中心的active
    auto: true,
    upload: true,
    autoComponent: "FireAuto",
    uploadComponent: "FireUpload", // 起名一定要是 类型+Component  eg: autoComponent
  },
  {
    txt: "过火",
    num: 0,
    key: 3,
    keyName: "fired",
    url: require(`./images/${localStorage.getItem('themes')}/fired.svg`),
    urlActive: require(`./images/${localStorage.getItem('themes')}/fired_active.svg`),
    centerActive: require(`./images/${localStorage.getItem('themes')}/fired_active.svg`),
    auto: true,
    upload: false,
    autoComponent: "FiredPage",
    uploadComponent: "Upload"
  },
  // {
  //   txt: "正射",
  //   num: 0,
  //   key: 2,
  //   keyName: "orthos",
  //   url: require("./images/icon_normal.svg"),
  //   urlActive: require(`./images/${localStorage.getItem('themes')}/icon_normal_active.svg`),
  //   centerActive: require("./images/icon_normal_black.svg"),
  //   auto: false,
  //   upload: true,
  //   uploadComponent: "Upload"
  // },{
  //   txt: "点云",
  //   num: 0,
  //   key: 3,
  //   keyName: "pointClouds",
  //   url: require("./images/icon_point.svg"),
  //   urlActive: require(`./images/${localStorage.getItem('themes')}/icon_point_active.svg`),
  //   centerActive: require("./images/icon_point_black.svg"),
  //   auto: false,
  //   upload: true,
  //   uploadComponent: "Upload"
  // },{
  //   txt: "倾斜",
  //   num: 0,
  //   key: 4,
  //   keyName: "tilts",
  //   url: require("./images/icon_bias.svg"),
  //   urlActive: require(`./images/${localStorage.getItem('themes')}/icon_bias_active.svg`),
  //   centerActive: require("./images/icon_bias_black.svg"),
  //   auto: false,
  //   upload: true,
  //   uploadComponent: "Upload"
  // },{
  //   txt: "矢量",
  //   num: 0,
  //   key: 5,
  //   keyName: "vectors",
  //   url: require("./images/icon_vector.svg"),
  //   urlActive: require(`./images/${localStorage.getItem('themes')}/icon_vector_active.svg`),
  //   centerActive: require("./images/icon_vector_black.svg"),
  //   auto: false,
  //   upload: true,
  //   uploadComponent: "Upload"
  // },{
  //   txt: "全景",
  //   num: 0,
  //   key: 6,
  //   keyName: "panorama",
  //   url: require("./images/icon_overall.svg"),
  //   urlActive: require(`./images/${localStorage.getItem('themes')}/icon_overall_active.svg`),
  //   centerActive: require("./images/icon_overall_black.svg"),
  //   auto: false,
  //   upload: true,
  //   uploadComponent: "Upload"
  // },
  // {
  //   txt: "气体",
  //   num: 0,
  //   key: 7,
  //   keyName: "airs",
  //   url: require("./images/icon_air.svg"),
  //   urlActive: require(`./images/${localStorage.getItem('themes')}/icon_air_active.svg`),
  //   centerActive: require("./images/icon_air_black.svg"),
  //   auto: true,
  //   upload: true,
  //   autoComponent: "Auto",
  //   uploadComponent: "Upload"
  // },
  // {
  //   txt: "污染网络",
  //   num: 0,
  //   key: 8,
  //   keyName: "polluteWeb",
  //   url: require("./images/icon_polluteWeb.svg"),
  //   urlActive: require(`./images/${localStorage.getItem('themes')}/icon_polluteWeb_active.svg`),
  //   centerActive: require("./images/icon_polluteWeb_black.svg"),
  //   auto: false,
  //   upload: true,
  //   uploadComponent: "Upload"
  // },
]

export let configTabList = [{   // 导航栏
  key: "auto",
  txt: "自动巡检"
}, {
  key: "upload",
  txt: "人工上传"
}]

export let showTypeList = [{
  name: "任务分组",
  key: "mission"
},{
  name: "时间排序",
  key: "date"
},]


export let videoTypeList = [  // (自动巡检)显示视频列表
  {    
    key: "screencap",
    label: "录屏"
  }, {  
    key: "HD",
    label: "高清"
  }, 
  // {  
  //   key: "upload",
  //   label: "人工上传"
  // }, {  
  //   key: "wideAngle",
  //   label: "超广角"
  // }, {  
  //   key: "zoom",
  //   label: "变焦"
  // }, {  
  //   key: "infrared",
  //   label: "红外"
  // }, {  
  //   key: "transfer",
  //   label: "图传"
  // }
]

export let HDVideoTypeList = [  // (自动巡检)高清视频列表，key暂时没有用
  {  
    key: "upload",
    label: "录频"
  },{  
    key: "upload",
    label: "高清"
  },{  
    key: "upload",
    label: "人工上传"
  }, {  
    key: "wideAngle",
    label: "超广角"
  }, {  
    key: "zoom",
    label: "变焦"
  }, {  
    key: "infrared",
    label: "红外"
  }, {  
    key: "transfer",
    label: "图传"
  }
]