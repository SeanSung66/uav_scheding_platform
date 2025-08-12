<template>
  <div class="nest-info">
    <div
      class="nest-name"
      :class="{ mini: liveType == 'mini' }"
    >
      {{ nestInfo.name }}
      <i
        v-if="nestInfo.nestState === '错误'"
        class="el-icon-warning"
        @click="handleGetNestErrorCode"
      />
      <img
        v-if="nestInfo.maintenanceState == 1"
        class="nest-fix"
        src="./image/icon_fixing.png"
        alt="维修中"
      >
    </div>
    <div
      v-if="errorCode || requestErr"
      class="dcdm-isso_warning"
    >
      <i
        class="el-icon-close"
        @click="handelCloseErrorTips"
      />
      <div class="dcdm-isso_warning_title">
        <i class="el-icon-warning" />
        <h4>基站异常</h4>
      </div>
      <div class="dcdm-isso_warning_content">
        <span v-show="errorCode">错误码: {{errorCode}}</span>
        <span v-show="requestErr">基站错误提示: {{requestErr}}</span>
      </div>
    </div>
    <Battery
      v-if="liveType === 'normal'"
      :batteryList="nestInfo.batteryList"
    />
    <Concat
      ref="concat"
      :batteryList="nestInfo"
      :concat="concat"
      :liveType="liveType"
    />
    <M300Battery
      v-if="liveType === 'm300'"
      :noPosition="true"
      :batteryList="nestInfo.batteryList"
    />
    <div class="nest-info-item-box">
      <div
        class="nest-info-item"
        v-for="(item, i) of curNestInfoForLiveType"
        :key="i"
      >
        <div class="title">{{ item.title }}</div>
        <div class="info">{{ item.content }}</div>
      </div>
    </div>
  </div>
</template>
<script>
import Battery from "./battery.vue";
import Concat from "./concat.vue";
import M300Battery from "@/components/M300-battery";

const squareMap = new Map()
  .set(undefined, "未知")
  .set(-1, "未知")
  .set(0, "收紧")
  .set(1, "释放");

const aircraftPowerStateMap = new Map()
  .set(undefined, "未知")
  .set(0, "未知")
  .set(1, "已关机")
  .set(2, "已开机")
  .set(3, "关机中")
  .set(4, "开机中")
  .set(5, "归中释放")
  .set(6, "开机错误")
  .set(7, "关机错误");

export default {
  props: {
    liveType: {
      type: String,
      require: true,
      default: "normal"
    },
    nestInfo: {
      require: true
    },
    concat: {
      require: true
    },
    droneInfo: {
      type: Object,
      require: true,
      default: function() {
        return {};
      }
    },
    nestExecutingState: {
      type: Object,
      default: () => {}
    },
    nestData: {
      type: Object,
      default: () => {}
    }
  },
  components: {
    Battery,
    Concat,
    M300Battery
  },
  computed: {
    curNestInfoForLiveType() {
      let info;
      switch (this.liveType) {
        case "normal":
          info = this.combineNestInfo;
          break;
        case "mini":
          info = this.combineMiniNestInfo;
          break;
        case "m300":
          info = this.combineM300NestInfo.filter(item => item.value < 100);
          break;
      }
      return info;
    },
    combineNestInfo() {
      return [
        {
          title: "舱门状态",
          content:
            this.nestInfo.cabin == 0
              ? "关闭"
              : this.nestInfo.cabin == 1
              ? "开启"
              : "未知"
        },
        {
          title: "平台状态",
          content:
            this.nestInfo.lift == 0
              ? "降落"
              : this.nestInfo.lift == 1
              ? "升起"
              : "未知"
        },
        {
          title: "舱内温度",
          content: (() => {
            if (this.nestInfo.insideTemperature > 200) {
              return "NA";
            } else {
              return this.nestInfo.insideTemperature == "未知"
                ? "未知"
                : (this.nestInfo.insideTemperature || 0) + " ℃";
            }
          })()
        },
        {
          title: "归中X状态",
          content: this.squareList[this.nestInfo.squareX + 1]
        },
        {
          title: "归中Y状态",
          content: this.squareList[this.nestInfo.squareY + 1]
        },
        // {
        //   title: "天线状态",
        //   content:
        //     this.nestInfo.antenna == 0
        //       ? "关闭"
        //       : this.nestInfo.antenna == 1
        //       ? "打开"
        //       : "未知"
        // },
        {
          title: "基站状态",
          content: this.nestInfo.nestState
        },
        {
          title: "数据同步状态",
          content: this.mediaStateList[this.nestInfo.mediaState]
        },
        {
          title: "网速",
          content: (this.droneInfo.sendTraffic || 0) + "kb/s"
        }
      ];
    },
    combineMiniNestInfo() {
      return [
        {
          title: "无人机电池信息",
          content:
            this.droneInfo.batteryPercentage == "未知"
              ? "未知"
              : this.droneInfo.batteryPercentage + " %"
        },
        {
          title: "运行状态",
          content: this.nestInfo.nest || "未知"
        },
        {
          title: "平台状态",
          content:
            this.nestInfo.lift == 0
              ? "降落"
              : this.nestInfo.lift == 1
              ? "升起"
              : "未知"
        },
        {
          title: "空调状态",
          content: this.nestInfo.airStateStr
        },
        {
          title: "充电状态",
          content: this.nestInfo.chargeStr
        },
        {
          title: "归中装置",
          content:
            this.nestInfo.square == "0"
              ? "收紧"
              : this.nestInfo.square == "1"
              ? "释放"
              : "未知"
        },
        {
          title: "舱门情况",
          content:
            this.nestInfo.cabin == 0
              ? "关闭"
              : this.nestInfo.cabin == 1
              ? "打开"
              : "未知"
        },
        {
          title: "舱内温度",
          content: (() => {
            if (this.nestInfo.insideTemperature > 200) {
              return "NA";
            } else {
              return this.nestInfo.insideTemperature == "未知"
                ? "未知"
                : (this.nestInfo.insideTemperature || 0) + " ℃";
            }
          })()
        },
        {
          title: "电流",
          content:
            this.nestInfo.current === -1 ? "未知" : this.nestInfo.current + " A"
        },
        {
          title: "电压",
          content:
            this.nestInfo.voltage === -1 ? "未知" : this.nestInfo.voltage + " V"
        },
        {
          title: "电池温度",
          content: this.nestInfo.batteryTemperature + " ℃"
        },
        {
          title: "无人机电源状态",
          content: aircraftPowerStateMap.get(this.nestInfo.aircraftPowerState)
        },
        {
          title: "数据同步状态",
          content: this.mediaStateList[this.nestInfo.mediaState]
        },
        {
          title: "网速",
          content: (this.droneInfo.sendTraffic || 0) + "kb/s"
        }
      ];
    },
    combineM300NestInfo() {
      return [
        {
          key: "insideTemperature",
          title: "舱内温度",
          value: this.nestInfo.insideTemperature,
          content: this.nestInfo.insideTemperature + "℃",
          unit: "℃"
        },
        {
          key: "square",
          title: "归中状态",
          content: squareMap.get(this.nestInfo.square),
          value: "",
          unit: ""
        },
        {
          key: "mediaState",
          title: "数据同步状态",
          content: this.mediaStateList[this.nestInfo.mediaState]
        },
        {
          title: "网速",
          content: (this.droneInfo.sendTraffic || 0) + "kb/s"
        }
      ];
    }
  },
  data() {
    return {
      squareList: ["未知", "关闭", "打开", "错误"],
      state: false,
      errorCode: "",
      requestErr: "",
      mediaStateList: {
        UNKNOWN: "未知",
        IDLE: "空闲",
        DOWNLOADING: "下载中",
        UPLOADING: "上传中",
        DOWNLOAD_UPLOAD_MEANWHILE: "边下载边上传",
        FORMATTING: "格式化中",
        DELETING: "删除中"
      }
    };
  },
  methods: {
    getSecuringStatus() {
      this.$get(
        `maintenance/get/nest/maintenance/state/${this.nestInfo.id}`
      ).then(({ code, param }) => {
        if (code == 20000) {
          this.state = Boolean(Number(param.state));
        } else {
          this.$message.error("查询维保状态失败");
        }
      });
    },
    async handleGetNestErrorCode() {
      const { code, param, msg } = await this.$get(
        `/nest/get/err/${this.nestData.id}`
      );
      if (code === 20000) {
        this.errorCode = param.errorInfo;
        this.requestErr = param.requestErr;
      } else {
        this.$message.error(msg);
      }
    },
    handelCloseErrorTips() {
      this.errorCode = "";
      this.requestErr = "";
    }
  }
};
</script>
<style lang="scss" scoped>
.mini-nest {
  img {
    width: 0.25rem;
    height: 0.25rem;
    margin-right: 0.16rem;
    margin-bottom: 0.05rem;
    position: relative;
  }
  .green::after {
    content: "";
    position: absolute;
    width: 6px;
    height: 6px;
    background: #3ac932;
    border-radius: 50%;
    opacity: 1;
    right: 0;
    bottom: 0;
  }
}

.nest-info {
  // position: absolute;
  .nest-name {
    display: flex;
    align-items: center;
    white-space: nowrap;
    font-size: 0.18rem;
    color: #fff;
    margin: 0.16rem 0;
    .nest-fix {
      width: 12px;
      margin-left: 5px;
    }
    .el-icon-warning {
      color: #ef2100;
      cursor: pointer;
    }
  }
  .nest-info-item-box {
    overflow: hidden;
    .nest-info-item {
      float: left;
      width: 1.2rem;
      height: 0.5rem;
      margin-bottom: 0.1rem;
      .info {
        font-size: 0.18rem;
        color: #fff;
        margin-bottom: 0.04rem;
      }
      .title {
        font-size: 0.14rem;
        color: rgba(255, 255, 255, 0.6);
      }
    }
  }
}

.dcdm-isso_warning {
  position: fixed;
  left: 2.8rem;
  top: 1.45rem;
  width: 3.04rem;
  // height: 151rem;
  padding: 0.16rem;
  background: rgba(5, 29, 40, 0.9);
  @include borderSolid(0.01rem, "op2MainColor");
  font-size: 0.14rem;
  z-index: 888;
  .el-icon-close {
    position: absolute;
    top: 0.08rem;
    right: 0.1rem;
    @include fontColor("mainColor");
    font-size: 0.14rem;
    cursor: pointer;
  }
  &_title {
    display: flex;
    align-items: center;
    color: #ef2100;
    font-size: 0.16rem;
    > h4 {
      margin-left: 0.03rem;
    }
  }
  &_content {
    margin-top: 0.08rem;
    line-height: 0.22rem;
    color: rgba(255, 255, 255, 0.6);
  }
}
</style>