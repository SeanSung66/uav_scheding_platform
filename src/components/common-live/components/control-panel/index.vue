<template>
  <div class="ctrl-panel">
    <div
      v-for="(val, key) in getPanelConfig"
      :key="key"
      class="ctrl-panel-item"
    >
      <div class="api-name">{{ getConfigKeyNameMap(key) }}</div>
      <div class="api-content">
        <span
          v-for="(item, i) in val"
          :key="i"
          class="api-content-item"
          @click="handleApi(item)"
        >{{item.apiName}}</span>
      </div>
    </div>

    <el-dialog
      title="提示"
      width="30%"
      :visible.sync="dialogVisible"
    >
      <span
        v-for="(val, key) in networkCheckInfo"
        :key="key"
      >{{ getNetworkKeyMap(key) }} : {{ val }}</span>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button
          type="primary"
          @click="dialogVisible = false"
        >确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import { g600Config, s100Config, s100V2Config, t50Config } from "./config.js";

export default {
  props: {
    liveType: {
      type: String,
      require: true,
      default: "normal"
    },
    data: {
      type: Object,
      require: true,
      default: function() {
        return {};
      }
    },
    typeValue: {
      type: Number,
      default: -1
    },
    missionId: {
      type: Number
    },
    gainDataMode: {
      type: Number
    },
    gainVideo: {
      type: Number
    },
    flightStrategy: {
      type: Number
    }
  },
  computed: {
    handleS100V2Config() {
      if (this.typeValue === 2) {
        s100V2Config.generalCtrl = s100V2Config.generalCtrl.filter(
          item =>
            item.apiName !== "切换双光模式" || item.apiName !== "切换红外光模式"
        );
      } else if (this.typeValue === 4) {
        s100V2Config.flowCtrl = s100V2Config.flowCtrl.concat({
          apiName: "RTK重连",
          api: "/nest/rtk/reconnect"
        });
      }

      return s100V2Config;
    },
    getPanelConfig() {
      // nestType: 0固定， 1mini， 2： G900， 3简易， 5miniV2，
      const { nestType } = this.data;
      const nestTypePanelMap = {
        0: g600Config,
        1: s100Config,
        3: t50Config,
        5: this.handleS100V2Config
      };

      return nestTypePanelMap[nestType];
    }
  },
  data() {
    return {
      contrlMask: false,
      landPointStatus: false,
      contrl_text: "",
      alt: 0,
      dialogVisible: false,
      networkCheckInfo: null,
      post_contrl: null,
      contrlList: [
        {
          text: "流程控制",
          contrl: [
            {
              key: "一键重置",
              val: "/one/key/reset"
            },
            {
              key: "一键开启",
              val: "/one/key/open"
            },
            {
              key: "一键返航",
              val: "/return/to/home"
            },
            {
              key: "一键回收",
              val: "/one/key/recycle"
            },
            {
              key: "打开舱门",
              val: "/open/cabin"
            },
            {
              key: "关闭舱门",
              val: "/close/cabin"
            },
            {
              key: "电池装载",
              val: "/battery/load"
            },
            {
              key: "电池卸载",
              val: "/battery/unload"
            },
            //   {
            //   key: "起飞引导",
            //   val: "/start/boot",
            // },
            //  {
            //   key: "降落引导",
            //   val: "/shut/boot",
            // },
            {
              key: "终止任务启动流程",
              val: "/stop/start/up/process"
            },
            {
              key: "终止结束任务流程",
              val: "/stop/finish/process"
            },
            {
              key: "终止一切飞行动作",
              val: "/stop/all/process"
            },
            {
              key: "遥控器对频",
              val: "/rc/pair"
            },
            {
              key: "磁罗盘校准开",
              val: "/calibration/compass/true"
            },
            {
              key: "磁罗盘校准关",
              val: "/calibration/compass/false"
            }
          ]
        },
        {
          text: "常规控制",
          contrl: [
            {
              key: "打开天线",
              val: "/open/antenna"
            },
            {
              key: "关闭天线",
              val: "/close/antenna"
            },
            {
              key: "打开空调",
              val: "/on/air/conditioned"
            },
            {
              key: "关闭空调",
              val: "/off/air/conditioned"
            },
            {
              key: "RTK重连",
              val: "/rtk/reconnect"
            },
            {
              key: "任务重发",
              val: ""
            },
            {
              key: "云台控制",
              val: ""
            },
            {
              key: "格式化基站储存数据",
              val: "/format/cps/memory/card"
            },
            {
              key: "格式化无人机sd卡",
              val: "/format/air/sd/card"
            },
            {
              key: "开关遥控器",
              val: "/rc/on/off"
            },
            {
              key: "遥控器切档",
              val: "/rc/switch"
            },
            {
              key: "拍照",
              val: "/start/photograph"
            }
          ]
        },
        {
          text: "电源控制",
          contrl: [
            {
              key: "总电源开关",
              val: "/restart/power"
            },
            {
              key: "驱动器电源开",
              val: "/open/steer/power"
            },
            {
              key: "驱动器电源关",
              val: "/close/steer/power"
            },
            {
              key: "CPS复位开关",
              val: "/cps/reset"
            },
            {
              key: "MPS复位开关",
              val: "/mps/reset"
            }
          ]
        }
      ],
      contrlMiniList: [
        {
          text: "流程控制",
          contrl: [
            {
              key: "平台升起",
              val: "/mini/lift/rise"
            },
            {
              key: "平台降落",
              val: "/mini/lift/down"
            },
            {
              key: "打开舱门",
              val: "/mini/cabin/open"
            },
            {
              key: "关闭舱门",
              val: "/mini/cabin/close"
            },
            {
              key: "一键重置",
              val: "/one/key/reset"
            },
            {
              key: "一键回收",
              val: "/one/key/recycle"
            },
            {
              key: "一键返航",
              val: "/return/to/home"
            },
            {
              key: "一键开启",
              val: "/mini/one/key/open"
            },
            {
              key: "一键关闭",
              val: "/mini/one/key/close"
            },
            {
              key: "归中释放",
              val: "/mini/square/open"
            },
            {
              key: "归中收紧",
              val: "/mini/square/close"
            },
            {
              key: "重启系统",
              val: "/mini/restart/boards"
            },
            {
              key: "终止任务启动流程",
              val: "/stop/start/up/process"
            },
            {
              key: "终止结束任务流程",
              val: "/stop/finish/process"
            },
            {
              key: "终止一切飞行动作",
              val: "/stop/all/process"
            },
            {
              key: "遥控器对频",
              val: "/rc/pair"
            },
            {
              key: "磁罗盘校准开",
              val: "/calibration/compass/true"
            },
            {
              key: "磁罗盘校准关",
              val: "/calibration/compass/false"
            }
          ]
        },
        {
          text: "常规控制",
          contrl: [
            {
              key: "云台控制",
              val: ""
            },
            {
              key: "打开空调",
              val: "/on/air/conditioned"
            },
            {
              key: "关闭空调",
              val: "/off/air/conditioned"
            },
            {
              key: "切换可见光模式",
              val: "/mini/cameras/visible/mode"
            },
            {
              key: "切换双光模式",
              val: "/mini/cameras/msx/mode"
            },
            {
              key: "切换红外光模式",
              val: "/mini/cameras/thermal/mode"
            },
            {
              key: "格式化基站存储数据",
              val: "/format/cps/memory/card"
            },
            {
              key: "格式化无人机sd卡",
              val: "/format/air/sd/card"
            },
            {
              key: "任务重发",
              val: ""
            },
            // {
            //   key: "遥控器切档",
            //   val: "/rc/switch",
            // },
            {
              key: "拍照",
              val: "/start/photograph"
            }
          ]
        },
        {
          text: "电源控制",
          contrl: [
            {
              key: "充电/断电",
              val: "/mini/aircraft/charge/on/off"
            },
            {
              key: "无人机开关机",
              val: "/switch/mini/aircraft"
            },
            {
              key: "开关遥控器",
              val: "/rc/on/off"
            },
            {
              key: "驱动器电源开",
              val: "/open/steer/power"
            },
            {
              key: "驱动器电源关",
              val: "/close/steer/power"
            },
            {
              key: "CPS复位开关",
              val: "/cps/reset"
            },
            {
              key: "MPS复位开关",
              val: "/mps/reset"
            }
          ]
        }
      ],
      contrlMiniList_s: [
        {
          text: "流程控制",
          contrl: [
            {
              key: "平台升起",
              val: "/rise/lift/mini/v2"
            },
            {
              key: "平台降落",
              val: "/down/lift/mini/v2"
            },
            {
              key: "打开舱门",
              val: "/open/cabin/mini/v2"
            },
            {
              key: "关闭舱门",
              val: "/close/cabin/mini/v2"
            },
            {
              key: "一键重置",
              val: "/one/key/reset"
            },
            {
              key: "一键返航",
              val: "/return/to/home"
            },
            {
              key: "一键开启",
              val: "/mini/one/key/open"
            },
            {
              key: "一键关闭",
              val: "/mini/one/key/close"
            },
            {
              key: "归中释放",
              val: "/loose/square/mini/v2"
            },
            {
              key: "归中收紧",
              val: "/tight/square/mini/v2"
            },

            {
              key: "重启系统",
              val: "/mini/restart/boards"
            },
            {
              key: "开启备降",
              val: "/nest/set/back/land/point/fun",
              type: "switch"
            },
            {
              key: "立即前往备降点",
              val: "/nest/immediately/goto/back/land/point"
            },
            {
              key: "终止任务启动流程",
              val: "/stop/start/up/process"
            },
            {
              key: "终止结束任务流程",
              val: "/stop/finish/process"
            },
            {
              key: "终止一切飞行动作",
              val: "/stop/all/process"
            },
            {
              key: "遥控器对频",
              val: "/rc/pair"
            },
            {
              key: "磁罗盘校准开",
              val: "/calibration/compass/true"
            },
            {
              key: "磁罗盘校准关",
              val: "/calibration/compass/false"
            }
          ]
        },
        {
          text: "常规控制",
          contrl: [
            {
              key: "云台控制",
              val: ""
            },
            {
              key: "打开空调",
              val: "/on/air/conditioned"
            },
            {
              key: "关闭空调",
              val: "/off/air/conditioned"
            },
            {
              key: "切换可见光模式",
              val: "/mini/cameras/visible/mode"
            },
            {
              key: "切换双光模式",
              val: "/mini/cameras/msx/mode"
            },
            {
              key: "切换红外光模式",
              val: "/mini/cameras/thermal/mode"
            },
            {
              key: "格式化基站存储数据",
              val: "/format/cps/memory/card"
            },
            {
              key: "格式化无人机sd卡",
              val: "/format/air/sd/card"
            },
            {
              key: "任务重发",
              val: ""
            },
            // {
            //   key: "遥控器切档",
            //   val: "/rc/switch",
            // },
            {
              key: "拍照",
              val: "/start/photograph"
            },
            {
              key: "网络状态检测",
              val: ""
            },
            {
              key: "清理DJI缓存文件",
              val: ""
            }
          ]
        },
        {
          text: "电源控制",
          contrl: [
            {
              key: "充电/断电",
              val: "/mini/aircraft/charge/on/off"
            },
            {
              key: "无人机开机",
              val: "/on/aircraft/mini/v2"
            },
            {
              key: "无人机关机",
              val: "/off/aircraft/mini/v2"
            },
            {
              key: "开关遥控器",
              val: "/rc/on/off"
            },
            {
              key: "驱动器电源开",
              val: "/open/steer/power"
            },
            {
              key: "驱动器电源关",
              val: "/close/steer/power"
            },
            {
              key: "CPS复位开关",
              val: "/cps/reset"
            },
            {
              key: "MPS复位开关",
              val: "/mps/reset"
            }
          ]
        }
      ],
      contrlSimpleList: [
        {
          text: "流程控制",
          contrl: [
            {
              key: "一键返航",
              val: "/return/to/home"
            },
            {
              key: "云台控制",
              val: ""
            },
            {
              key: "任务暂停",
              val: "/mission/pause/mission"
            },
            {
              key: "任务继续",
              val: "/mission/continue/mission"
            },
            {
              key: "任务重发",
              val: ""
            },
            {
              key: "终止一切飞行动作",
              val: "/stop/all/process"
            },
            {
              key: "RTK重连",
              val: "/rtk/reconnect"
            },
            {
              key: "CPS复位",
              val: "/cps/reset"
            },
            {
              key: "格式化基站存储",
              val: "/format/cps/memory/card"
            },
            {
              key: "格式化无人机SD卡",
              val: "/format/air/sd/card"
            },
            {
              key: "开启虚拟摇杆",
              val: "/open/virtual/stick"
            },
            {
              key: "关闭虚拟摇杆",
              val: "/close/virtual/stick"
            }
          ]
        }
      ]
    };
  },
  methods: {
    getConfigKeyNameMap(key) {
      const nameMap = {
        flowCtrl: "流程控制",
        generalCtrl: "常规控制",
        powerCtrl: "电源控制"
      };
      return nameMap[key];
    },
    getNetworkKeyMap(key) {
      const nameMap = {
        host: "Ping 操作目标主机",
        receivedPackage: "Ping操作回包数",
        packageSize: "Ping操作包大小",
        timeSpent: "Ping操作总耗时",
        transmittedPackage: "Ping操作发包数",
        avgSpeed: "平均下载网速",
        avgTTL: "平均TTL",
        maxTTL: "最大TTL",
        minTTL: "最小TTL",
        lossPercent: "Ping操作丢包率"
      };
      return nameMap[key];
    },
    handleApi({ apiName, api, type, open }) {
      switch (type) {
        case "missionStart":
          this.combineConfirm(apiName, () => this.handleStartMission(api));
          break;
        case "missionContinue":
          this.combineConfirm(apiName, () => this.handleContinueMission(api));
          break;
        case "operate":
          this.combineConfirm(apiName, () =>
            this.$emit("handle-ctrl-panel-operate")
          );
          break;
        case "switch":
          this.combineConfirm(apiName, () => this.handleSwitch(api, open));
          break;
        case "input":
          this.combinePrompt(apiName, ({ value }) =>
            this.handleInputVal(api, value)
          );
          break;
        case "check":
          this.combineConfirm(apiName, () => this.handleCheck(api));
          break;
        default:
          this.combineConfirm(apiName, () => this.handleOther(api));
          break;
      }
    },
    combineConfirm(apiName, cb) {
      this.$confirm(`是否${apiName}`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(cb);
    },
    combinePrompt(apiName, cb) {
      this.$prompt(`是否${apiName}`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        inputPlaceholder: "请输入备降点高度",
        inputValidator: value => {
          if (value < 0 || !value) {
            return false;
          }
        },
        inputErrorMessage: "请输入正确的备降点高度！"
      }).then(cb);
    },
    async handleStartMission(api) {
      const { code, msg } = await this.$post(`${api}`, {
        missionId: this.missionId,
        gainDataMode: this.gainDataMode,
        gainVideo: this.gainVideo,
        flightStrategy: this.flightStrategy
      });

      if (code !== 20000) {
        return this.$message.error(msg);
      }
      this.$message.success(msg);
    },
     async handleContinueMission(api) {
      const { code, msg } = await this.$get(`${api}?nestId=${this.data.id}&breakPoint=true`);

      if (code !== 20000) {
        return this.$message.error(msg);
      }
      this.$message.success(msg);
    },
    async handleSwitch(api, open) {
      const nestId = this.data.id;
      const { code, msg } = await this.$post(`${api}`, {
        nestId,
        enable: open
      });

      if (code !== 20000) {
        return this.$message.error(msg);
      }
      this.$message.success(msg);
    },
    async handleInputVal(api, val) {
      const nestId = this.data.id;
      const { code, msg } = await this.$post(`${api}`, {
        nestId,
        alt: Number.parseFloat(val).toFixed(1)
      });

      if (code !== 20000) {
        return this.$message.error(msg);
      }
      this.$message.success(msg);
    },
    async handleCheck(api) {
      const nestId = this.data.id;
      const { code, param, msg } = await this.$post(`${api}`, {
        nestId,
        speed: true
      });
      if (code !== 20000) {
        return this.$message.error(msg);
      }
      this.dialogVisible = true;
      this.networkCheckInfo = param.netState;
    },
    async handleOther(api) {
      if (
        api == "/nest/format/cps/memory/card" ||
        api == "/nest/format/air/sd/card"
      ) {
        this.$emit("handle-refresh-space");
      }
      const nestId = this.data.id;
      const { code, msg } = await this.$post(`${api}/${nestId}`);
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.$message.success(msg);
    },
    async getLandPointStatus() {
      const { code, param, msg } = await this.$get(
        `/nest/get/back/land/point/fun/${this.data.id}`
      );

      if (code !== 20000) {
        return this.$message.error(`${msg || "查询备降功能失败"}`);
      }
      return param.enable;
    }
  }
};
</script>
<style lang="scss" scoped>
.ctrl-panel {
  position: absolute;
  //   top: 0.64rem;
  bottom: 0.64rem;
  right: 0.32rem;
  width: 4.48rem;
  padding: 0.24rem;
  background: rgba(5, 29, 40, 1);
  overflow: auto;
  @include borderSolid(1px, "op2MainColor");
  opacity: 1;
  box-sizing: border-box;
  z-index: 99999;
  .ctrl-panel-item {
    .api-name {
      font-size: 0.16rem;
      margin-bottom: 0.15rem;
    }
    .api-content {
      display: grid;
      grid-template-columns: repeat(3, 1.25rem);
      grid-row-gap: 0.1rem;
      grid-column-gap: 0.1rem;
      justify-items: stretch;
      justify-content: center;
      align-items: center;
      margin-bottom: 0.16rem;
      span {
        padding: 0.05rem 0.04rem;
        text-align: center;
        font-size: 0.13rem;
        @include fontColor("mainColor");
        @include borderSolid(1px, "op2MainColor");
        cursor: pointer;
      }
    }
  }

  .bottom-contrl-text {
    font-size: 0.16rem;
    margin-bottom: 0.15rem;
  }
  .contrl-btn {
    padding: 0.06rem;
    cursor: pointer;
    @include borderSolid(1px, "op2MainColor");
    opacity: 1;
    background: none;
    @include fontColor("mainColor");
    border-radius: 2px;
    margin-right: 0.16rem;
    margin-bottom: 0.16rem;
    box-sizing: border-box;
  }
  .beijiang {
    margin-left: 0.3rem;
    margin-top: 10px;
  }
}
.el-input-number--mini {
  width: pxToRem(76px);
}

/deep/ .el-input-number__decrease,
/deep/ .el-input-number__increase {
  background: transparent;
  @include borderColor("op6MainColor");
}
</style>