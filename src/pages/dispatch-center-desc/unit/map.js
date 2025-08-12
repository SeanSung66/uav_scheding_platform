const weatherMap = [
  {
    key: "speed",
    value: "0.0",
    unit: "m/s",
  },
  {
    key: "direction",
    value: "",
    unit: "",
  },
  {
    key: "rainfall",
    value: "0",
    unit: "mm",
  },
  {
    key: "humidity",
    value: "0",
    unit: "%",
  },
  {
    key: "temperature",
    value: "0",
    unit: "°C",
  },
  {
    key: "pressure",
    value: "0",
    unit: "hPa",
  },
];

const mqttServerConnectedMap = new Map()
  .set(-1, "未知")
  .set(0, "服务器未连接")
  .set(1, "服务器已连接");

const nestConnectedMap = new Map()
  .set(-1, "未知")
  .set(0, "基站未连接")
  .set(1, "基站已连接");

const aircraftConnectedMap = new Map()
  .set(undefined, "未知")
  .set(-1, "未知")
  .set(0, "无人机未连接")
  .set(1, "无人机已连接");

const rcConnectedMap = new Map()
  .set(undefined, "未知")
  .set(-1, "未知")
  .set(0, "遥控器未连接")
  .set(1, "遥控器已连接");

const cloudConnectedMap = new Map()
  .set(undefined, "未知")
  .set(-1, "未知")
  .set(0, "云冠2未连接")
  .set(1, "云冠2已连接");

const signalLinkFor5GMap = new Map()
  .set(undefined, "未知")
  .set(-1, "未知")
  .set(0, "5g信号差")
  .set(1, "5g信号弱")
  .set(2, "5g信号中")
  .set(3, "5g信号强");
const stationLinkStatusMap = [
  {
    key: "mqttServerConnected",
    tips: mqttServerConnectedMap,
    value: "",
    type: "linkPoint",
  },
  {
    key: "nestConnected",
    tips: nestConnectedMap,
    value: "",
    type: "linkPoint",
  },
  {
    key: "rcConnected",
    tips: rcConnectedMap,
    value: "",
    type: "linkPoint",
  },
  {
    key: "aircraftConnected",
    tips: aircraftConnectedMap,
    value: "",
    type: "linkPoint",
  },
  {
    key: "airSdMemoryUseRate",
    tips: "无人机sd卡已用空间",
    value: "",
    type: "linkSlider",
  },
  {
    key: "cpsMemoryUseRate",
    tips: "cps已用空间",
    value: "",
    type: "linkSlider",
  },
];

const cloudLinkStatusMap = [
  {
    key: "mqttServerConnected",
    tips: "服务器已连接",
    value: 1,
    type: "linkPoint",
  },
  {
    key: "cloudConnectedMap",
    tips: "云冠2已连接",
    value: 1,
    type: "linkPoint",
  },
  {
    key: "rcConnected",
    tips: "遥控器已连接",
    value: 1,
    type: "linkPoint",
  },
  {
    key: "aircraftConnected",
    tips: "无人机已连接",
    value: 1,
    type: "linkPoint",
  },
  {
    key: "sdPercentage",
    tips: "无人机sd卡已用空间",
    value: 60,
    type: "linkSlider",
  },
  {
    key: "cpsPercentage",
    tips: "cps已用空间",
    value: 60,
    type: "linkSlider",
  },
  {
    key: "5g",
    tips: "5g信号强",
    value: "",
    type: "linkSignal",
  },
];
const batteryList = [
  {
    text: "电池1",
  },
  {
    text: "电池2",
  },
  {
    text: "电池3",
  },
  {
    text: "电池4",
  },
];
const mediaStateMap = new Map()
  .set("UNKNOWN", "未知")
  .set("IDLE", "空闲")
  .set("DOWNLOADING", "下载中")
  .set("UPLOADING", "上传中")
  .set("DOWNLOAD_UPLOAD_MEANWHILE", "边下载边上传")
  .set("FORMATTING", "格式化中")
  .set("DELETING", "删除中");

const squareMap = new Map()
  .set(undefined, "未知")
  .set(-1, "未知")
  .set(0, "收紧")
  .set(1, "释放");

const antennaMap = new Map()
  .set(undefined, "未知")
  .set(-1, "未知")
  .set(0, "关闭")
  .set(1, "开启");

const aircraftPowerStateMap = new Map()
  .set(undefined, "未知")
  .set(0, "未知")
  .set(1, "已关机")
  .set(2, "已开机")
  .set(3, "关机中")
  .set(4, "开机中")
  .set(5, "检测装置未到位")
  .set(6, "开机错误")
  .set(7, "关机错误");

const stationRelatedStatusMap = [
  {
    key: "insideTemperature",
    text: "舱内温度",
    value: "0",
    unit: " ℃",
  },
  {
    key: "square",
    text: "归中状态",
    map: squareMap,
    value: "",
    unit: "",
  },
  {
    key: "sendTraffic",
    text: "网速",
    value: "0",
    unit: " kb/s",
  },
  // {
  //   key: "aircraftPowerState",
  //   text: "无人机电源",
  //   map: aircraftPowerStateMap,
  //   value: "",
  //   unit: "",
  // },
  {
    key: "mediaState",
    text: "数据同步",
    map: mediaStateMap,
    value: "",
    unit: "",
  },
];

const stationRelatedStatusMapP4R = [
  {
    key: "insideTemperature",
    text: "舱内温度",
    value: "0",
    unit: "℃",
  },
  {
    key: "squareX",
    text: "归中X状态",
    map: squareMap,
    value: "",
    unit: "",
  },
  {
    key: "squareY",
    text: "归中Y状态",
    map: squareMap,
    value: "",
    unit: "",
  },
  // {
  //   key: "antenna",
  //   text: "天线状态",
  //   map: antennaMap,
  //   value: "",
  //   unit: "",
  // },
  {
    key: "sendTraffic",
    text: "网速",
    value: "0",
    unit: " kb/s",
  },
  {
    key: "mediaState",
    text: "数据同步",
    map: mediaStateMap,
    value: "",
    unit: "",
  },
];

const stationRelatedStatusMapSimple = [
  {
    key: "sendTraffic",
    text: "网速",
    value: "0",
    unit: " kb/s",
  },
  {
    key: "mediaState",
    text: "数据同步",
    map: mediaStateMap,
    value: "",
    unit: "",
  },
];

const liveStreamingMap = new Map()
  .set("NOT_FLYING", "N")
  .set(undefined, "未知")
  .set(-1, "未知")
  .set(0, "未推流")
  .set(1, "推流");

const compassErrorMap = new Map()
  .set("NOT_FLYING", "N")
  .set(undefined, "未知")
  .set(-1, "未知")
  .set(0, "正常")
  .set(1, "异常");

const deviceStatusMap = new Map()
  .set(undefined, "未知")
  .set(-1, "未知")
  .set(0, "遥控器")
  .set(1, "APP")
  .set(4, "osdk控制");

const signalStateMap = new Map()
  .set("NOT_FLYING", "N")
  .set(undefined, "未知")
  .set("GOOD", "信号良好")
  .set("MODERATE", "信号一般")
  .set("WEAK", "信号微弱")
  .set("UNKNOWN", "未知");

const droneRelatedStatusMap = [
  {
    key: "aircraftAltitude",
    text: "高度",
    value: "N",
    unit: "m",
    toFixed: true,
  },
  {
    key: "distanceToHomePoint",
    text: "距离",
    value: "N",
    unit: "m",
    toFixed: true,
  },
  {
    key: "uploadSignal",
    text: "上传信号",
    value: "N",
    unit: "",
  },
  {
    key: "downloadSignal",
    text: "下载信号",
    value: "N",
    unit: "",
  },
  {
    key: "satelliteCount",
    text: "卫星数量",
    value: "N",
    unit: "",
  },
  {
    key: "rtkSatelliteCount",
    text: "RTK卫星数量",
    value: "N",
    unit: "",
  },
  {
    key: "rtk",
    text: "RTK状态",
    value: "N",
    unit: "",
  },
  {
    key: "flightMode",
    text: "飞行模式",
    value: "N",
    unit: "",
  },
  {
    key: "compassError",
    text: "磁罗盘状态",
    map: compassErrorMap,
    value: "NOT_FLYING",
    unit: "",
  },
  {
    key: "liveStreaming",
    text: "推流状态",
    map: liveStreamingMap,
    value: "NOT_FLYING",
    unit: "",
  },
  {
    key: "avgFrequencyInterference",
    text: "信道干扰强度",
    value: "N",
    unit: "dBm",
    toFixed: true,
  },
  {
    key: "signalState",
    text: "图传信号",
    map: signalStateMap,
    value: "NOT_FLYING",
    unit: "",
  },
];

const cloudRelatedStatusMap = [
  {
    key: "aircraftAltitude",
    text: "高度",
    value: "N",
    unit: "m",
    toFixed: true,
  },
  {
    key: "distanceToHomePoint",
    text: "距离",
    value: "N",
    unit: "m",
    toFixed: true,
  },
  {
    key: "sinr",
    text: "sinr",
    value: "N",
    unit: "",
  },
  {
    key: "rsrp",
    text: "rsrp",
    value: "N",
    unit: "",
  },
  {
    key: "satelliteCount",
    text: "卫星数量",
    value: "N",
    unit: "",
  },
  {
    key: "rtkSatelliteCount",
    text: "RTK卫星数量",
    value: "N",
    unit: "",
  },
  {
    key: "rtk",
    text: "RTK状态",
    value: "N",
    unit: "",
  },
  {
    key: "flightMode",
    text: "飞行模式",
    value: "N",
    unit: "",
  },
  {
    key: "compassError",
    text: "磁罗盘状态",
    map: compassErrorMap,
    value: "NOT_FLYING",
    unit: "",
  },
  {
    key: "liveStreaming",
    text: "推流状态",
    map: liveStreamingMap,
    value: "NOT_FLYING",
    unit: "",
  },
  {
    key: "avgFrequencyInterference",
    text: "信道干扰强度",
    value: "N",
    unit: "dBm",
    toFixed: true,
  },
  {
    key: "signalState",
    text: "图传信号",
    map: signalStateMap,
    value: "NOT_FLYING",
    unit: "",
  },
  {
    key: "deviceStatus",
    text: "飞机控制模式",
    map: deviceStatusMap,
    value: -1,
    unit: "",
  },
  {
    key: "batteryVoltage",
    text: "电池电压",
    value: "",
    unit: "v",
  },
];

const droneRelatedStatusMapP4R = [
  {
    key: "aircraftAltitude",
    text: "高度",
    value: "N",
    unit: "m",
    toFixed: true,
  },
  {
    key: "distanceToHomePoint",
    text: "距离",
    value: "N",
    unit: "m",
    toFixed: true,
  },
  {
    key: "uploadSignal",
    text: "上传信号",
    value: "N",
    unit: "",
  },
  {
    key: "downloadSignal",
    text: "下载信号",
    value: "N",
    unit: "",
  },
  {
    key: "satelliteCount",
    text: "卫星数量",
    value: "N",
    unit: "",
  },
  {
    key: "rtkSatelliteCount",
    text: "RTK卫星数量",
    value: "N",
    unit: "",
  },
  {
    key: "rtk",
    text: "RTK状态",
    value: "N",
    unit: "",
  },
  {
    key: "flightMode",
    text: "飞行模式",
    value: "N",
    unit: "",
  },
  {
    key: "compassError",
    text: "磁罗盘状态",
    map: compassErrorMap,
    value: "NOT_FLYING",
    unit: "",
  },
  {
    key: "liveStreaming",
    text: "推流状态",
    map: liveStreamingMap,
    value: "NOT_FLYING",
    unit: "",
  },
  {
    key: "avgFrequencyInterference",
    text: "信道干扰强度",
    value: "N",
    unit: "dBm",
    toFixed: true,
  },
  {
    key: "signalState",
    text: "图传信号",
    map: signalStateMap,
    value: "NOT_FLYING",
    unit: "",
  },
];

const opeartedDataMap = [
  {
    key: "不上传数据",
    value: 0,
    text: "不上传数据",
  },
  {
    key: "上传到基站",
    value: 1,
    text: "上传到基站",
  },
  {
    key: "上传到服务器",
    value: 2,
    text: "上传到服务器",
  },
];

const opeartedRecordingMap = [
  {
    key: "不录制视频",
    value: 0,
    text: "不录制视频",
  },
  {
    key: "录制视频",
    value: 1,
    text: "录制视频",
  },
];

const liveOpeartedMap = [
  {
    text: "流程控制",
    control: [
      [
        {
          key: "一键开启",
          val: "/nest/m300/one/key/open",
        },
        {
          key: "一键回收",
          val: "/nest/m300/one/key/close",
        },
      ],
      [
        {
          key: "电池装载",
          val: "/nest/m300/load/battery",
        },
        {
          key: "电池卸载",
          val: "/nest/m300/unload/battery",
        },
      ],
      [
        {
          key: "终止任务启动",
          val: "/nest/stop/start/up/process",
        },
        {
          key: "终止结束任务",
          val: "/nest/stop/finish/process",
        },
      ],
      [
        {
          key: "电池热替换",
          val: "/nest/m300/exchange/battery",
        },
      ],
      [
        {
          key: "一键重置",
          val: "/nest/m300/one/key/reset",
        }
      ],
    ],
  },
  {
    text: "常规控制",
    control: [
      [
        {
          key: "舱门打开",
          val: "/nest/m300/open/cabin",
        },
        {
          key: "舱门关闭",
          val: "/nest/m300/close/cabin",
        },
      ],
      [
        {
          key: "平台升起",
          val: "/nest/m300/rise/lift",
        },
        {
          key: "平台降落",
          val: "/nest/m300/down/lift",
        },
      ],
      [
        {
          key: "归中收紧",
          val: "/nest/m300/tight/square",
        },
        {
          key: "归中释放",
          val: "/nest/m300/loose/square",
        },
      ],
      [
        {
          key: "空调打开",
          val: "/nest/on/air/conditioned",
        },
        {
          key: "空调关闭",
          val: "/nest/off/air/conditioned",
        },
      ],
    ],
  },
  {
    text: "无人机控制",
    control: [
      [
        {
          key: "一键起飞",
          val: "/crest/batch/one/key/take/off"
        }
      ],
      [
        {
          key: "一键返航",
          val: "/nest/return/to/home",
        },
      ],
      [
        {
          key: "RTK重连",
          val: "/nest/rtk/reconnect",
        },
      ],
      [
        {
          key: "任务重发",
          val: "",
        },
      ],
      [
        {
          key: "遥控器对频",
          val: "/nest/rc/pair",
        },
      ],
      [
        {
          key: "终止一切飞行动作",
          val: "/nest/stop/all/process",
        },
      ],
      [
        {
          key: "磁罗盘校准开",
          val: "/nest/calibration/compass/true",
        },
        {
          key: "磁罗盘校准关",
          val: "/nest/calibration/compass/false",
        },
      ],
      [
        {
          key: "遥控器开关",
          val: "/nest/rc/on/off",
        },
        {
          key: "遥控器切档",
          val: "/nest/rc/switch",
        },
      ],
      [
        {
          key: "左云台图传",
          val: "/aircraft/g900/switch/live/source",
        },
        {
          key: "右云台图传",
          val: "/aircraft/g900/switch/live/source",
        },
        {
          key: "FPV视频",
          val: "/aircraft/g900/switch/live/source",
        },
      ],
    ],
  },
  {
    text: "系统功能",
    control: [
      [
        {
          key: "基站储存格式化",
          val: "/nest/format/cps/memory/card",
        },
        {
          key: "无人机SD卡格式化",
          val: "/nest/format/air/sd/card",
        },
      ],
      [
        {
          key: "网络状态检测",
          val: "/nest/detection/network/state",
        },
      ],
      [
        {
          key: "DJI缓存文件清理",
          val: "/nest/clear/dji/cache/file",
        },
      ],
    ],
  },
  {
    text: "电源控制",
    control: [
      [
        {
          key: "电源重启",
          val: "/nest/restart/power",
        },
      ],
      [
        {
          key: "CPS复位",
          val: "/nest/cps/reset",
        },
      ],
      [
        {
          key: "MPS复位",
          val: "/nest/mps/reset",
        },
      ],
      [
        {
          key: "系统自检",
          val: "/nest/system/self/check",
        },
      ],
    ],
  },
];

const liveOpeartedMapP4R = [
  {
    text: "流程控制",
    control: [
      [
        {
          key: "一键开启",
          val: "/nest/one/key/open",
        },
        {
          key: "一键回收",
          val: "/nest/one/key/recycle",
        },
      ],
      [
        {
          key: "电池装载",
          val: "/nest/battery/load",
        },
        {
          key: "电池卸载",
          val: "/nest/battery/unload",
        },
      ],
      [
        {
          key: "终止任务启动",
          val: "/nest/stop/start/up/process",
        },
        {
          key: "终止结束任务",
          val: "/nest/stop/finish/process",
        },
      ],
      [
        {
          key: "一键重置",
          val: "/nest/one/key/reset",
        },
      ]
    ],
  },
  {
    text: "常规控制",
    control: [
      [
        {
          key: "舱门打开",
          val: "/nest/open/cabin",
        },
        {
          key: "舱门关闭",
          val: "/nest/close/cabin",
        },
      ],
      [
        {
          key: "平台升起",
          val: "/debug/rise/lift",
        },
        {
          key: "平台降落",
          val: "/debug/drop/lift",
        },
      ],
      [
        {
          key: "归中X收紧",
          val: "/debug/close/square/x",
        },
        {
          key: "归中X释放",
          val: "/debug/open/square/x",
        },
      ],
      [
        {
          key: "归中Y收紧",
          val: "/debug/close/square/y",
        },
        {
          key: "归中Y释放",
          val: "/debug/open/square/y",
        },
      ],
      [
        {
          key: "空调打开",
          val: "/nest/on/air/conditioned",
        },
        {
          key: "空调关闭",
          val: "/nest/off/air/conditioned",
        },
      ],
    ],
  },
  {
    text: "无人机控制",
    control: [
      [
        {
          key: "一键起飞",
          val: "/crest/batch/one/key/take/off"
        }
      ],
      [
        {
          key: "一键返航",
          val: "/nest/return/to/home",
        },
      ],
      [
        {
          key: "RTK重连",
          val: "/nest/rtk/reconnect",
        },
      ],
      [
        {
          key: "任务重发",
          val: "/mission/start/mission",
        },
      ],
      [
        {
          key: "遥控器对频",
          val: "/nest/rc/pair",
        },
      ],
      [
        {
          key: "终止一切飞行动作",
          val: "/nest/stop/all/process",
        },
      ],
      [
        {
          key: "磁罗盘校准开",
          val: "/nest/calibration/compass/true",
        },
        {
          key: "磁罗盘校准关",
          val: "/nest/calibration/compass/false",
        },
      ], 
      [
        {
          key: "遥控器开关",
          val: "/nest/rc/on/off",
        },
        {
          key: "遥控器切档",
          val: "/nest/rc/switch",
        },
      ]
    ],
  },
  {
    text: "系统功能",
    control: [
      [
        {
          key: "基站存储格式化",
          val: "/nest/format/cps/memory/card",
        },
        {
          key: "无人机SD卡格式化",
          val: "/nest/format/air/sd/card",
        },
      ],
      [
        {
          key: "网络状态检测",
          val: "/nest/detection/network/state",
          type: 'check'
        },
      ],
      [
        {
          key: "DJI缓存文件清理",
          val: "/nest/clear/dji/cache/file",
        },
      ]
    ],
  },
  {
    text: "电源控制",
    control: [
      [
        {
          key: "电源重启",
          val: "/nest/restart/power",
        },
      ],
      [
        {
          key: "CPS复位",
          val: "/nest/cps/reset",
        },
      ],
      [
        {
          key: "MPS复位",
          val: "/nest/mps/reset",
        },
      ],
      [
        {
          key: "系统自检",
          val: "/nest/system/self/check",
        },
      ],
    ],
  },
];

const liveOpeartedMapMINI = [
  {
    text: "流程控制",
    control: [
      [
        {
          key: "一键开启",
          val: "/nest/mini/one/key/open",
        },
        {
          key: "一键回收",
          val: "/nest/mini/one/key/close",
        },
      ],
      [
        {
          key: "终止任务启动",
          val: "/nest/stop/start/up/process",
        },
        {
          key: "终止结束任务",
          val: "/nest/stop/finish/process",
        },
      ],
      [
        {
          key: "一键重置",
          val: "/nest/one/key/reset",
        },
      ]
    ],
  },
  {
    text: "常规控制",
    control: [
      [
        {
          key: "舱门打开",
          val: "/nest/mini/cabin/open",
        },
        {
          key: "舱门关闭",
          val: "/nest/mini/cabin/close",
        },
      ],
      [
        {
          key: "平台升起",
          val: "/nest/mini/lift/rise",
        },
        {
          key: "平台降落",
          val: "/nest/mini/lift/down",
        },
      ],
      [
        {
          key: "归中收紧",
          val: "/nest/mini/square/close",
        },
        {
          key: "归中释放",
          val: "/nest/mini/square/open",
        },
      ],
      [
        {
          key: "空调打开",
          val: "/nest/on/air/conditioned",
        },
        {
          key: "空调关闭",
          val: "/nest/off/air/conditioned",
        },
      ],
    ],
  },
  {
    text: "无人机控制",
    control: [
      [
        {
          key: "一键起飞",
          val: "/crest/batch/one/key/take/off",
        }
      ],
      [
        {
          key: "一键返航",
          val: "/nest/return/to/home",
        },
      ],
      [
        {
          key: "RTK重连",
          val: "/nest/rtk/reconnect",
        },
      ],
      [
        {
          key: "任务重发",
          val: "/mission/start/mission",
        },
      ],
      [
        {
          key: "遥控器对频",
          val: "/nest/rc/pair",
        },
      ],
      [
        {
          key: "终止一切飞行动作",
          val: "/nest/stop/all/process",
        },
      ],
      [
        {
          key: "磁罗盘校准开",
          val: "/nest/calibration/compass/true",
        },
        {
          key: "磁罗盘校准关",
          val: "/nest/calibration/compass/false",
        },
      ],
      [
        // {
        //   key: "开始充电",
        //   val: "/nest/mini/aircraft/charge/on/off",
        // },
        // {
        //   key: "停止充电",
        //   val: "/nest/mini/aircraft/charge/on/off",
        // },
        {
          key: "充电/断电",
          val: "/nest/mini/aircraft/charge/on/off",
        },
      ],
      [
        {
          key: "无人机开关机",
          val: "/nest/switch/mini/aircraft",
        },
      ],
      [
        {
          key: "前往备降点",
          val: "",
        },
      ],
      [
        {
          key: "遥控器开关",
          val: "/nest/rc/on/off",
        },
        {
          key: "遥控器切档",
          val: "/nest/rc/switch",
        },
      ]
    ],
  },
  {
    text: "系统功能",
    control: [
      [
        {
          key: "基站存储格式化",
          val: "/nest/format/cps/memory/card",
        },
        {
          key: "无人机SD卡格式化",
          val: "/nest/format/air/sd/card",
        },
      ],
      [
        {
          key: "网络状态检测",
          val: "/nest/detection/network/state",
          type: 'check'
        },
      ],
      [
        {
          key: "DJI缓存文件清理",
          val: "/nest/clear/dji/cache/file",
        },
      ]
    ],
  },
  {
    text: "电源控制",
    control: [
      [
        {
          key: "电源重启",
          val: "/nest/restart/power",
        },
      ],
      [
        {
          key: "CPS复位",
          val: "/nest/cps/reset",
        },
      ],
      [
        {
          key: "MPS复位",
          val: "/nest/mps/reset",
        },
      ],
      [
        {
          key: "系统自检",
          val: "/nest/system/self/check",
        },
      ],
    ],
  },
];

const liveOpeartedMapMINIV2 = [
  {
    text: "流程控制",
    control: [
      [
        {
          key: "一键开启",
          val: "/nest/mini/one/key/open",
        },
        {
          key: "一键回收",
          val: "/nest/mini/one/key/close",
        },
      ],
      [
        {
          key: "终止任务启动",
          val: "/nest/stop/start/up/process",
        },
        {
          key: "终止结束任务",
          val: "/nest/stop/finish/process",
        },
      ],
      [
        {
          key: "一键重置",
          val: "/nest/one/key/reset",
        },
      ]
    ],
  },
  {
    text: "常规控制",
    control: [
      [
        {
          key: "舱门打开",
          val: "/nest/open/cabin/mini/v2",
        },
        {
          key: "舱门关闭",
          val: "/nest/close/cabin/mini/v2",
        },
      ],
      [
        {
          key: "平台升起",
          val: "/nest/rise/lift/mini/v2",
        },
        {
          key: "平台降落",
          val: "/nest/down/lift/mini/v2",
        },
      ],
      [
        {
          key: "归中收紧",
          val: "/nest/tight/square/mini/v2",
        },
        {
          key: "归中释放",
          val: "/nest/loose/square/mini/v2",
        },
      ],
      [
        {
          key: "空调打开",
          val: "/nest/on/air/conditioned",
        },
        {
          key: "空调关闭",
          val: "/nest/off/air/conditioned",
        },
      ],
    ],
  },
  {
    text: "无人机控制",
    control: [
      [
        {
          key: "一键起飞",
          val: "/crest/batch/one/key/take/off"
        }
      ],
      [
        {
          key: "一键返航",
          val: "/nest/return/to/home",
        },
      ],
      [
        {
          key: "RTK重连",
          val: "/nest/rtk/reconnect",
        },
      ],
      [
        {
          key: "任务重发",
          val: "/mission/start/mission",
        },
      ],
      [
        {
          key: "遥控器对频",
          val: "/nest/rc/pair",
        },
      ],
      [
        {
          key: "终止一切飞行动作",
          val: "/nest/stop/all/process",
        },
      ],
      [
        {
          key: "磁罗盘校准开",
          val: "/nest/calibration/compass/true",
        },
        {
          key: "磁罗盘校准关",
          val: "/nest/calibration/compass/false",
        },
      ],
      [
        // {
        //   key: "开始充电",
        //   val: "/nest/mini/aircraft/charge/on/off",
        // },
        // {
        //   key: "停止充电",
        //   val: "/nest/mini/aircraft/charge/on/off",
        // },
        {
          key: "充电/断电",
          val: "/nest/mini/aircraft/charge/on/off",
        },
      ],
      [
        {
          key: "无人机开机",
          val: "/nest/on/aircraft/mini/v2",
        },
        {
          key: "无人机关机",
          val: "/nest/off/aircraft/mini/v2",
        },
      ],
      [
        {
          key: "前往备降点",
          val: "",
        },
      ],
      [
        {
          key: "遥控器开关",
          val: "/nest/rc/on/off",
        },
        {
          key: "遥控器切档",
          val: "/nest/rc/switch",
        },
      ]
    ],
  },
  {
    text: "系统功能",
    control: [
      [
        {
          key: "基站存储格式化",
          val: "/nest/format/cps/memory/card",
        },
        {
          key: "无人机SD卡格式化",
          val: "/nest/format/air/sd/card",
        },
      ],
      [
        {
          key: "网络状态检测",
          val: "/nest/detection/network/state",
          type: 'check'
        },
      ],
      [
        {
          key: "DJI缓存文件清理",
          val: "/nest/clear/dji/cache/file",
        },
      ]
    ],
  },
  {
    text: "电源控制",
    control: [
      [
        {
          key: "电源重启",
          val: "/nest/restart/power",
        },
      ],
      [
        {
          key: "CPS复位",
          val: "/nest/cps/reset",
        },
      ],
      [
        {
          key: "MPS复位",
          val: "/nest/mps/reset",
        },
      ],
      [
        {
          key: "系统自检",
          val: "/nest/system/self/check",
        },
      ],
    ],
  },
];

const droneFilghtInfoMap = [
  {
    key: "H",
    text: "H",
    value: "45.6",
    unit: "m",
  },
  {
    key: "D",
    text: "D",
    value: "145.6",
    unit: "m",
  },
  {
    key: "V.S",
    text: "V.S",
    value: "4.6",
    unit: "m/s",
  },
  {
    key: "H.S",
    text: "H.S",
    value: "1.6",
    unit: "m/s",
  },
];

const liveOpeartedMapSimple = [
  {
    text: "无人机控制",
    control: [
      [
        {
          key: "一键返航",
          val: "/nest/return/to/home",
        },
      ],
      [
        {
          key: "RTK重连",
          val: "/nest/rtk/reconnect",
        },
      ],
      [
        {
          key: "任务重发",
          val: "",
        },
      ],
      [
        {
          key: "遥控器对频",
          val: "/nest/rc/pair",
        },
      ],
      [
        {
          key: "终止一切飞行动作",
          val: "/nest/stop/all/process",
        },
      ],
      [
        {
          key: "磁罗盘校准开",
          val: "/nest/calibration/compass/true",
        },
        {
          key: "磁罗盘校准关",
          val: "/nest/calibration/compass/false",
        },
      ],
      [
        {
          key: "遥控器开关",
          val: "/nest/rc/on/off",
        },
        {
          key: "遥控器切档",
          val: "/nest/rc/switch",
        },
      ],
    ],
  },
  {
    text: "系统功能",
    control: [
      [
        {
          key: "基站储存格式化",
          val: "/nest/format/cps/memory/card",
        },
        {
          key: "无人机SD卡格式化",
          val: "/nest/format/air/sd/card",
        },
      ],
      [
        {
          key: "网络状态检测",
          val: "/nest/detection/network/state",
        },
      ],
      [
        {
          key: "DJI缓存文件清理",
          val: "/nest/clear/dji/cache/file",
        },
      ],
    ],
  },
  {
    text: "电源控制",
    control: [
      [
        {
          key: "CPS复位",
          val: "/nest/cps/reset",
        },
      ]
    ],
  },
];

export { 
  weatherMap, 
  batteryList, 
  stationLinkStatusMap, 
  stationRelatedStatusMap, 
  stationRelatedStatusMapP4R, 
  stationRelatedStatusMapSimple,
  droneRelatedStatusMap, 
  cloudRelatedStatusMap, 
  droneRelatedStatusMapP4R, 
  opeartedDataMap, 
  opeartedRecordingMap, 
  liveOpeartedMap, 
  liveOpeartedMapP4R,
  liveOpeartedMapMINI,
  liveOpeartedMapMINIV2,
  liveOpeartedMapSimple,
  droneFilghtInfoMap, 
  cloudLinkStatusMap };
