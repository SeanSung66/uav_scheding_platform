/**
 * url用来匹配按钮
 * redirect用来跳转模块  样式相同的模块redirect相同
 */
const permissionsMenu = [
  {
    parentType:"变电站",
    url: "defecting",
    redirect: "TS",
    name: "缺陷识别",
    problemSource: 0
  },
  {
    parentType:"变电站",
    url: "meterReading",
    redirect: "TS",
    name: "表计读数",
    problemSource: 1
  },
  {
    parentType:"变电站",
    url: "thermometry",
    redirect: "TS",
    name: "红外测温",
    problemSource: 2
  },
  {
    parentType:"水务",
    url: "sewageMonitoring",
    redirect: "Traffic",
    name: "排污监测",
    problemSource: 3
  },
  {
    parentType:"配网",
    url: "pDefecting",
    redirect: "TS",
    name: "配网缺陷识别",
    problemSource: 31
  },
  {
    parentType:"配网",
    url: "pThermometry",
    redirect: "TS",
    name: "配网红外识别",
    problemSource: 32
  },
  {
    parentType:"输电",
    url: "pDefecting",
    redirect: "TS",
    name: "输电缺陷识别",
    problemSource: 33
  },
  {
    parentType:"输电",
    url: "sThermometry",
    redirect: "TS",
    name: "输电红外识别",
    problemSource: 34
  },
  {
    parentType:"水务",
    url: "river",
    redirect: "Traffic",
    name: "河道巡查",
    problemSource: 4
  },
  {
    parentType:"水务",
    url: "pipelineInspection",
    redirect: "Traffic",
    name: "管道巡查",
    problemSource: 5
  },
  {
    parentType:"水务",
    url: "reservoirInspection",
    redirect: "Traffic",
    name: "水库巡查",
    problemSource: 6
  },
  {
    parentType:"城管",
    url: "cityTour",
    redirect: "Traffic",
    name: "城市巡查",
    problemSource: 7
  },
  {
    parentType:"城管",
    url: "illegalBuilding",
    redirect: "IllegallyBuilt",
    name: "违建识别",
    problemSource: 8
  },
  {
    parentType:"城管",
    url: "illegalStalls",
    redirect: "Traffic",
    name: "非法摆摊",
    problemSource: 9
  },
  {
    parentType:"城管",
    url: "illegalConstruct",
    redirect: "Traffic",
    name: "违章建筑",
    problemSource: 25
  },
  {
    parentType:"公安",
    url: "policeTour",
    redirect: "Traffic",
    name: "公安巡查",
    problemSource: 10
  },
  {
    parentType:"公安",
    url: "illegalEvidence",
    redirect: "Traffic",
    name: "违法取证",
    problemSource: 11
  },
  {
    parentType:"公安",
    url: "policePatrols",
    redirect: "Traffic",
    name: "治安巡逻",
    problemSource: 12
  },
  {
    parentType:"应急",
    url: "emergencyTour",
    redirect: "Traffic",
    name: "应急巡查",
    problemSource: 13
  },
  {
    parentType:"应急",
    url: "accidentInvestigate",
    redirect: "Traffic",
    name: "事故勘察",
    problemSource: 14
  },
  {
    parentType:"应急",
    url: "emergency",
    redirect: "Traffic",
    name: "应急指挥",
    problemSource: 15
  },
  {
    parentType:"国土",
    url: "landTour",
    redirect: "Traffic",
    name: "国土巡查",
    problemSource: 16
  },
  {
    parentType:"国土",
    url: "illegalIdentify",
    redirect: "Landuse",
    name: "违章识别",
    problemSource: 17
  },
  {
    parentType:"国土",
    url: "forensics",
    redirect: "Traffic",
    name: "国土取证",
    problemSource: 18
  },
  {
    parentType:"国土",
    url: "constructionSite",
    redirect: "Site",
    name: "智慧工地",
    problemSource: 24
  },
  {
    parentType:"环保",
    url: "greenTour",
    redirect: "Traffic",
    name: "环保巡查",
    problemSource: 19
  },
  {
    parentType:"环保",
    url: "gasMonitoring",
    redirect: "WaterAffairs",
    name: "气体监测",
    problemSource: 20
  },
  {
    parentType:"环保",
    url: "sewageForensics",
    redirect: "Traffic",
    name: "排污取证",
    problemSource: 21
  },
  {
    parentType:"交通",
    url: "traffic",
    redirect: "Traffic",
    name: "交通巡查",
    problemSource: 22
  },
  {
    parentType:"交通",
    url: "accidentEvidence",
    redirect: "Traffic",
    name: "事故取证",
    problemSource: 23
  },
]

// 导航顺序
const menuOrder = new Map()
  .set("城管", 1)
  .set("水务", 2)
  .set("交通", 3)
  .set("环保", 4)
  .set("国土", 5)
  .set("应急", 6)
  .set("公安", 7)

// 按照顺序排序
const getOrderMenuList = (list) => {
  let orderIndex = 99
  let newList = list.map((item)=>{
    return {
      ...item,
      order: menuOrder.get(item.typeName) || orderIndex++
    }
  })
  return newList.sort((()=>{ 
    return (a, b)=>{
      return a.order - b.order
    }
  })())
}

// 获取当前tab对应的获取二三级的数据
const getCurrentTabUrl = (activeName) => {
  switch (activeName) {
    case "question":    // 分析应用问题(非变电站)
      return "/dataProblem/task/problem/photo/list"
      break
    case "TSQuestion":    // 分析应用问题(变电站)
      return "/dataProblem/task/problem/photo/list/electric"
      break
    default:    // 分析中台(非变电站)
      return "/dataProblem/task/photo/list"
      break
  }
} 

// 获取当前tab
const getCurrentTab = (activeName) => {
  let currentObj = {}
  permissionsMenu.forEach((item) => {
    if(typeof(activeName) === 'number') {
      if( activeName === item.problemSource){
        currentObj = item
      }
    } else {
      if( activeName === item.url || activeName === item.name){
        currentObj = item
      }
    }
  })
  return currentObj
}

// 识别状态列表
const statusList = [
  {
    name: "全部",
    index: -1
  },
  {
    name: "未识别",
    index: 0
  },
  {
    name: "无问题",
    index: 1
  },
  {
    name: "有问题",
    index: 2
  },
  {
    name: "已解决",
    index: 3
  }
]


export { permissionsMenu, getCurrentTab, getOrderMenuList, getCurrentTabUrl, statusList };