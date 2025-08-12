<template>
  <div
    class="sensor-panel"
    :style="styleObj"
    :class="{ show: isShowPanel }"
    v-if="sensorList.length"
  >
    <div class="sensor-panel-header">
      <span class="sensor-panel-header-title" @click="handleSensorPanel">
        <span
          class="sensor-panel-header-icon-left"
          v-show="!isShowPanel"
        ></span>
        <span
          class="sensor-panel-header-icon-left-rotate"
          v-show="isShowPanel"
        ></span>
        传感器面板
        <span
          class="sensor-panel-header-icon-right"
          v-show="!isShowPanel"
        ></span>
        <span
          class="sensor-panel-header-icon-right-rotate"
          v-show="isShowPanel"
        ></span>
      </span>
    </div>
    <div class="sensor-panel-main">
      <div class="sensor-panel-main-title">
        <span
          v-for="(item, i) in sensorList"
          :key="i"
          :class="{ active: curSensor === i }"
          @click="handleSensorClick(item, i)"
          >{{ item.label }}</span
        >
        <!-- <img
          class="sensor-panel-main-setting-icon"
          :src="require('./images/setting.png')"
          @click="handleSetting"
        />-->
      </div>
      <div
        :is="currentView"
        :nestId="curNest.id"
        :nest="curNest"
        :isShowPanel="isShowPanel"
      ></div>
    </div>
  </div>
</template>
<script>
import AudioSensor from "./components/audio/index";
import SearchlightSensor from "./components/searchlight-sensor";
import NightlightSensor from "./components/nightlight-sensor";

export default {
  data() {
    return {
      sensorList: [],
      sensorComponents: {
        喊话器: AudioSensor,
        夜航灯: NightlightSensor,
        探照灯: SearchlightSensor
      },
      curNest: {},
      curSensor: 0,
      isShowPanel: false,
      currentView: null,
      styleObj: {
        transform: "translateX(-50%) translateY(2.55rem)"
      }
    };
  },
  components: {
    AudioSensor,
    SearchlightSensor,
    NightlightSensor
  },
  mounted() {
    const nest = sessionStorage.getItem("nest");
    this.curNest = JSON.parse(nest).data;
    this.$post(`/nestSensor/sensorListByNestId/${this.curNest.id||this.curNest.nestId}`)
      .then(({ code, param: { sensorEntity }, msg }) => {
        if (code === 20000) {
          if( sensorEntity.length ){
            let audioSettings = JSON.parse(localStorage.getItem("audioSettings")) || {}
            this.sensorList = sensorEntity.map(item => {
              if(item.name === "喊话器"){
                // 设置上次设置的音量和是否循环播放
                let setting = {
                  ...audioSettings,
                  [this.curNest.id] : {
                    ...audioSettings[this.curNest.id],
                    volume: item.volume || 0,
                    switchValue: item.repeat ? true : false
                  }
                }
                localStorage.setItem("audioSettings", JSON.stringify(setting));
              }
              return {
                id: item.id,
                label: item.name,
                component: this.sensorComponents[item.name]
              };
            })
            this.currentView = this.sensorList[0].component;
            if (this.sensorList[0].label !== "喊话器") {
              this.styleObj = {
                transform: "translateX(-50%) translateY(0.97rem)"
              };
            }
          } else {
            this.sensorList = []
          }
        } else {
          this.$message.error(msg);
        }
      })
      .catch(e => {
        console.log(e);
        this.$message.error("获取传感器列表错误，请刷新页面重试！");
      });
  },
  methods: {
    async handleSensorPanel() {
      this.isShowPanel = !this.isShowPanel; // 需要注释
    },
    handleSensorClick(item, i) {
      this.curSensor = i;
      this.currentView = item.component;
      if (item.label !== "喊话器") {
        this.styleObj = {
          transform: "translateX(-50%) translateY(0.97rem)"
        };
      } else {
        this.styleObj = {
          transform: "translateX(-50%) translateY(2.55rem)"
        };
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.sensor-panel {
  position: absolute;
  bottom: 0;
  left: 50%;
  // z-index: 8888;
  // 2.55 0.97 0.97
  // transform: translateX(-50%) ;
  transition: transform 1s;
  overflow: hidden;
  .sensor-panel-header {
    position: relative;
    text-align: center;
    @keyframes bounce-down {
      25% {
        opacity: 0.2;
        transform: translateY(2px);
      }
      50% {
        transform: translateY(0);
      }
      75% {
        opacity: 1;
        transform: translateY(-2px);
      }
      100% {
        transform: translateY(0);
      }
    }

    @keyframes bounce-up {
      25% {
        opacity: 0.2;
        transform: translateY(-2px);
      }
      50% {
        transform: translateY(0);
      }
      75% {
        opacity: 1;
        transform: translateY(2px);
      }
      100% {
        transform: translateY(0);
      }
    }
    .sensor-panel-header-icon-right,
    .sensor-panel-header-icon-right-rotate,
    .sensor-panel-header-icon-left,
    .sensor-panel-header-icon-left-rotate {
      position: absolute;
      top: 0.12rem;
      &::before,
      &::after {
        content: "";
        position: absolute;
        display: inline-block;
        height: 0.05rem;
        width: 0.05rem;
        border-width: 0.01rem 0.01rem 0 0;
        @include borderColor("mainColor");
        border-style: solid;
      }
    }
    .sensor-panel-header-icon-left {
      right: 0.42rem;
      &::before {
        transform: matrix(0.71, -0.71, 0.71, 0.71, 0, 0);
      }
      &::after {
        transform: matrix(0.71, -0.71, 0.71, 0.71, 0, 0);
        top: 0.05rem;
      }
    }

    .sensor-panel-header-icon-right {
      left: 0.36rem;
      &::before {
        transform: matrix(0.71, -0.71, 0.71, 0.71, 0, 0);
      }
      &::after {
        transform: matrix(0.71, -0.71, 0.71, 0.71, 0, 0);
        top: 0.05rem;
      }
    }

    .sensor-panel-header-icon-left-rotate {
      right: 0.42rem;
      &::before {
        transform: matrix(0.71, 0.71, 0.71, -0.71, 0, 0);
      }
      &::after {
        transform: matrix(0.71, 0.71, 0.71, -0.71, 0, 0);
        top: 0.05rem;
      }
    }
    .sensor-panel-header-icon-right-rotate {
      left: 0.36rem;
      &::before {
        transform: matrix(0.71, 0.71, 0.71, -0.71, 0, 0);
      }
      &::after {
        transform: matrix(0.71, 0.71, 0.71, -0.71, 0, 0);
        top: 0.05rem;
      }
    }

    .sensor-panel-header-icon-right,
    .sensor-panel-header-icon-left {
      animation: bounce-up 2s linear infinite;
    }

    .sensor-panel-header-icon-right-rotate,
    .sensor-panel-header-icon-left-rotate {
      animation: bounce-down 2s linear infinite;
    }

    .sensor-panel-header-title {
      position: relative;
      display: inline-block;
      padding: 0.09rem 0.5rem 0.09rem 0.5rem;
      @include fontColor("mainColor");
      cursor: pointer;
      &::before {
        content: "";
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        z-index: -1;
        background: rgba(5, 29, 40, 0.6);
        border-radius: 4px 4px 0 0;
        transform: scaleY(1.5) perspective(0.06rem) rotateX(5deg);
        transform-origin: bottom;
      }
    }
  }
  .sensor-panel-main {
    width: 8rem;
    // height: 2.55rem;
    background: rgba(5, 29, 40, 0.6);
    color: #fff;
    font-size: 0.14rem;
    margin: 0 auto;
    .sensor-panel-main-title {
      position: relative;
      height: 0.39rem;
      line-height: 0.39rem;
      text-align: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.2);
      span {
        margin-right: 0.2rem;
        cursor: pointer;
        &:last-child {
          margin-right: 0;
        }
      }

      .active {
        @include borderSolidBottom(2px, "mainColor");
      }

      .sensor-panel-main-setting-icon {
        position: absolute;
        top: 0.12rem;
        right: 0.16rem;
        width: 0.16rem;
        height: 0.16rem;
        cursor: pointer;
      }
    }
  }

  /deep/ .el-slider__bar {
    @include backgroundColor("mainColor");
  }
  /deep/ .el-slider__button {
    border: 2px solid transparent;
  }
}
.show {
  transform: translateX(-50%) translateY(0) !important;
}
</style>