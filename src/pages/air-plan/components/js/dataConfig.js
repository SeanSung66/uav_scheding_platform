const data = {
  "mode": "CUSTOM（自定义）",//模式"PANORAMA（全景采集）","LINEAR（线状巡视）","DELICACY（精细巡检）"，"ORTHOPHOTO（正射影像）","SLOPEPHOTO（倾斜摄影）"
  "mapConfigs": { //地图绘制参数
    "points": //地图点
      [
        {
          "location": {
            "lat": 23.010101001,//纬度
            "lng": 113.00020202,//经度
            "alt": 60 //高度
          },
          "towerIcon": true,//是否显示杆塔图标
          "cirlclePoint": false,//是否是圆形航线的点
          "customActions": [ //自定义操作,自由自定义模式的时候才会有的参数
            {
              "actionType": "STAY",//动作类型
              "value": 1000, //操作值,单位ms
            },
            {
              "actionType": "START_TAKE_PHOTO",//动作类型
              "value": 0, //操作值
            },
            {
              "actionType": "START_RECORD",//动作类型
              "value": 0, //操作值
            },
            {
              "actionType": "STOP_RECORD", //动作类型
              "value": 0, //操作值
            },
            {
              "actionType": "ROTATE_AIRCRAFT",//动作类型
              "value": 80, //操作值,单位°,范围（-180°-->180°）
            },
            {
              "actionType": "GIMBAL_PITCH",//动作类型
              "value": -78, //操作值,单位°，范围（-90°--> 0°）
            }
          ]
        },
        {
          "location": {
            "lat": 23.010101001,//纬度
            "lng": 113.00020202,//经度
            "alt": 60 //高度
          },
          "towerIcon": true,//是否显示杆塔图标
          "cirlclePoint": false,//是否是圆形航线的点
          "customActions": [ //自定义操作,自由自定义模式的时候才会有的参数
            {
              "actionType": "STAY",//动作类型
              "value": 1000, //操作值,单位ms
            },
            {
              "actionType": "START_TAKE_PHOTO",//动作类型
              "value": 0, //操作值
            },
            {
              "actionType": "START_RECORD",//动作类型
              "value": 0, //操作值
            },
            {
              "actionType": "STOP_RECORD", //动作类型
              "value": 0, //操作值
            },
            {
              "actionType": "ROTATE_AIRCRAFT",//动作类型
              "value": 80, //操作值,单位°,范围（-180°-->180°）
            },
            {
              "actionType": "GIMBAL_PITCH",//动作类型
              "value": -78, //操作值,单位°，范围（-90°--> 0°）
            }
          ]
        }
      ]
  },
  "lineConfigs": { //航线设置参数
    //自定义
    "CUSTOM": {

    },
    //正射影像
    "ORTHOPHOTO": {
      "resolution": 17.77, //分辨率,单位cm
      "speed": 15,//速度,单位m/s
      "sideOverlap": 0.55,//旁向重叠度
      "courseOverlap": 0.75,//航向重叠度
      "rotate90": "true/false",//旋转90°或者不旋转,单位°
      "lineAlt": 80,//航线高度,单位m
      "takeOffLandAlt": 85,//起降航高,单位m
      "surveyDatumAlt": -325//测绘基准面高度,单位m
    },
    //倾斜摄影
    "SLOPEPHOTO": {
      "resolution": 17.77, //分辨率,单位cm
      "speed": 15,//速度,单位m/s
      "sideOverlap": 0.55,//旁向重叠度
      "courseOverlap": 0.75,//航向重叠度
      "lineAlt": 80,//航线高度,单位m
      "takeOffLandAlt": 85,//起降航高,单位m
      "tiltAngle": 45,//倾斜角度°
      "surveyDatumAlt": -325//测绘基准面高度,单位m
    },
    //全景采集
    "PANORAMA": {
      "type": "MANUAL/AUTO", //手动或者自动
      "lineAlt": 20, //航线高度m
      "takeOffLandAlt": 30, //起降航高m
      "resolution": 8.99,
      "speed": 8080//分辨率,单位cm
    },
    //线状巡视
    "LINEAR":{ //线状巡视
      "taskMode":"VIDEO_CAPTURE/CAMERA_TIMER",//
      "returnMode":"LINE/ORIGINAL",//
      "resolution":4.79,//分辨率
      "takeOffRecord":"true/false",//起飞录制
      "lineAlt":80,//航线高度,单位m
      "takeOffLandAlt":85,//起降航高,单位m
      "gimbalPitch":0,//云台角度,单位°
      "speed":15,//速度,单位m/s
      "routeOverlap":0.75,
      "heading":99//飞机旋转，单位°
     },
    //精细巡检
    "DELICACY": {
      "taskMode": "INSPECTION/STUDY", //巡检模式or学习模式
      "flightStrategy": "EFFICIENCY/SAFETY", //飞行策略:效率优先、安全优先
      "inspectionMode": "IMAGE/VEDIO", //巡检模式:图片拍摄、视频录像
      "reverseAirLine": "true/false", //反转航线
      "aroundTowerSpeed": 10,//绕塔速度
      "betweenTowerSpeed": 5,//塔间速度
    }
  }
}