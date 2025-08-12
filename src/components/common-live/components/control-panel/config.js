// 3个基类 flowCtrl, generalCtrl, powerCtrl
// 通过这个三个基类生产出不同类型的子类
// 最后返回三个子类的集合

// flow 重置 回收 返航

const flowCtrl = [
  {
    apiName: "一键重置",
    api: "/nest/one/key/reset",
  },
  {
    apiName: "一键返航",
    api: "/nest/return/to/home",
  },
  {
    apiName: "一键回收",
    api: "/nest/one/key/recycle",
  },
  {
    apiName: "终止任务启动流程",
    api: "/nest/stop/start/up/process",
  },
  {
    apiName: "终止结束任务流程",
    api: "/nest/stop/finish/process",
  },
  {
    apiName: "终止一切飞行动作",
    api: "/nest/stop/all/process",
  },
  {
    apiName: "遥控器对频",
    api: "/nest/rc/pair",
  },
  {
    apiName: "磁罗盘校准开",
    api: "/nest/calibration/compass/true",
  },
  {
    apiName: "磁罗盘校准关",
    api: "/nest/calibration/compass/false",
  },

];
const generalCtrl = [
  {
    apiName: "打开空调",
    api: "/nest/on/air/conditioned",
  },
  {
    apiName: "关闭空调",
    api: "/nest/off/air/conditioned",
  },
  {
    apiName: "任务重发",
    api: "/mission/start/mission",
  },
  {
    apiName: "云台控制",
    api: "",
    type: "operate",
  },
  {
    apiName: "格式化基站数据",
    api: "/nest/format/cps/memory/card",
  },
  {
    apiName: "格式化无人机sd卡",
    api: "/nest/format/air/sd/card",
  },
  {
    apiName: "拍照",
    api: "/nest/start/photograph",
  },
  {
    apiName: "机巢网络检测",
    api: "/nest/detection/network/state",
    type: 'check'
  },
  {
    apiName: "清理DJI缓存文件",
    api: "/nest/clear/dji/cache/file",
  },
];
const powerCtrl = [
  {
    apiName: "驱动器电源开",
    api: "/nest/open/steer/power",
  },
  {
    apiName: "驱动器电源关",
    api: "/nest/close/steer/power",
  },
  {
    apiName: "CPS复位开关",
    api: "/nest/cps/reset",
  },
  {
    apiName: "MPS复位开关",
    api: "/nest/mps/reset",
  },
];

const g600Config = {
  flowCtrl: [ 
    {
      apiName: "打开舱门",
      api: "/nest/open/cabin",
    },
    {
      apiName: "关闭舱门",
      api: "/nest/close/cabin",
    },
    {
      apiName: "电池装载",
      api: "/nest/battery/load",
    },
    {
      apiName: "电池卸载",
      api: "/nest/battery/unload",
    },
    {
      apiName: "一键开启",
      api: "/nest/one/key/open",
    },
    ...flowCtrl,
  ],
  generalCtrl: [
    // {
    //   apiName: "打开天线",
    //   api: "/nest/open/antenna",
    // },
    // {
    //   apiName: "关闭天线",
    //   api: "/nest/close/antenna",
    // },
    {
      apiName: "RTK重连",
      api: "/nest/rtk/reconnect",
    },
    {
      apiName: "开关遥控器",
      api: "/nest/rc/on/off",
    },
    {
      apiName: "遥控器切档",
      api: "/nest/rc/switch",
    },
    ...generalCtrl,
  ],
  powerCtrl: [
    ...powerCtrl,
    {
      apiName: "总电源开关",
      api: "/nest/restart/power",
    },
  ],
};

const s100Config = {
  flowCtrl: [
    {
      apiName: "平台升起",
      api: "/nest/mini/lift/rise",
    },
    {
      apiName: "平台降落",
      api: "/nest/mini/lift/down",
    },
    {
      apiName: "归中释放",
      api: "/nest/mini/square/open",
    },
    {
      apiName: "归中收紧",
      api: "/nest/mini/square/close",
    },
    {
      apiName: "重启系统",
      api: "/nest/mini/restart/boards",
    },
    {
      apiName: "打开舱门",
      api: "/nest/mini/cabin/open",
    },
    {
      apiName: "关闭舱门",
      api: "/nest/mini/cabin/close",
    },
    {
      apiName: "一键开启",
      api: "/nest/mini/one/key/open",
    },
    {
      apiName: "一键关闭",
      api: "/nest/mini/one/key/close",
    },
    ...flowCtrl,
  ],
  generalCtrl: [
    ...generalCtrl,
    {
      apiName: "切换可见光模式",
      api: "/nest/mini/cameras/visible/mode",
    },
    {
      apiName: "切换双光模式",
      api: "/nest/mini/cameras/msx/mode",
    },
    {
      apiName: "切换红外光模式",
      api: "/nest/mini/cameras/thermal/mode",
    },
  ],
  powerCtrl: [
    {
      apiName: "充电/断电",
      api: "/nest/mini/aircraft/charge/on/off",
    },
    {
      apiName: "无人机开关机",
      api: "/nest/switch/mini/aircraft",
    },
    {
      apiName: "开关遥控器",
      api: "/nest/rc/on/off",
    },
    ...powerCtrl,
  ],
};

const s100V2Config = {
  flowCtrl: [
    {
      apiName: "平台升起",
      api: "/nest/rise/lift/mini/v2",
    },
    {
      apiName: "平台降落",
      api: "/nest/down/lift/mini/v2",
    },
    {
      apiName: "打开舱门",
      api: "/nest/open/cabin/mini/v2",
    },
    {
      apiName: "关闭舱门",
      api: "/nest/close/cabin/mini/v2",
    },
    {
      apiName: "一键开启",
      api: "/nest/mini/one/key/open",
    },
    {
      apiName: "一键关闭",
      api: "/nest/mini/one/key/close",
    },
    {
      apiName: "归中释放",
      api: "/nest/loose/square/mini/v2",
    },
    {
      apiName: "归中收紧",
      api: "/nest/tight/square/mini/v2",
    },
    {
      apiName: "重启系统",
      api: "/nest/mini/restart/boards",
    },
    {
      apiName: "开启备降点",
      api: "/nest/set/back/land/point/fun",
      open: true,
      type: 'switch'
    },
    {
      apiName: "关闭关备降点",
      api: "/nest/set/back/land/point/fun",
      open: false,
      type: 'switch'
    },
    {
      apiName: "立即前往备降点",
      api: "/nest/immediately/goto/back/land/point",
      type: 'input'
    },
    ...flowCtrl,
  ],
  generalCtrl: [
    ...generalCtrl,
    {
      apiName: "切换可见光模式",
      api: "/nest/mini/cameras/visible/mode",
    },
    {
      apiName: "切换双光模式",
      api: "/nest/mini/cameras/msx/mode",
    },
    {
      apiName: "切换红外光模式",
      api: "/nest/mini/cameras/thermal/mode",
    },
  ],
  powerCtrl: [
    {
      apiName: "充电/断电",
      api: "/nest/mini/aircraft/charge/on/off",
    },
    {
      apiName: "无人机开机",
      api: "/nest/on/aircraft/mini/v2"
    },
    {
      apiName: "无人机关机",
      api: "/nest/off/aircraft/mini/v2"
    },
    {
      apiName: "开关遥控器",
      api: "/nest/rc/on/off",
    },
    ...powerCtrl,
  ],
};

const t50Config = {
  flowCtrl: [
    {
      apiName: "一键返航",
      api: "/nest/return/to/home",
    },
    {
      apiName: "任务暂停",
      api: "/mission/pause/mission",
    },
    {
      apiName: "任务继续",
      api: "/mission/continue/mission",
      type: "missionContinue"
    },
    {
      apiName: "任务重发",
      api: "/mission/start/mission",
      type: "missionStart",
    },
    {
      apiName: "终止一切飞行动作",
      api: "/nest/stop/all/process",
    },
  ],
  generalCtrl: [
    {
      apiName: "云台控制",
      api: "",
      type: "operate",
    },
    {
      apiName: "RTK重连",
      api: "/nest/rtk/reconnect",
    },
    {
      apiName: "格式化基站数据",
      api: "/nest/format/cps/memory/card",
    },
    {
      apiName: "格式化无人机sd卡",
      api: "/nest/format/air/sd/card",
    },
  ],
  powerCtrl: [
    {
      apiName: "CPS复位开关",
      api: "/nest/cps/reset",
    },
  ],
};

export { g600Config, s100Config, s100V2Config, t50Config };
