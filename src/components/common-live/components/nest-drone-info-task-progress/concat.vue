<template>
  <div class="mini-nest" :class="{'ismini':liveType=='mini'}">
    <div @mouseenter="hidden_a = true" @mouseleave="hidden_a = false">
      <img src="./image/mqttServerConnected.png" />
      <span
        :class="{
          green: concat.mqttServerConnected == 1,
          red: concat.mqttServerConnected == 0,
        }"
      ></span>
    </div>
    <div class="hover-box1" v-show="hidden_a == true">
      {{ concat.mqttServerConnected == 1 ? "服务器已连接" : "服务器未连接" }}
    </div>
    <div @mouseenter="hidden_b = true" @mouseleave="hidden_b = false">
      <img src="./image/nestConnected.png" alt="111" />
      <span
        :class="{
          green: concat.nestConnected == 1,
          red: concat.nestConnected == 0,
        }"
      >
      </span>
    </div>
    <div class="hover-box2" v-show="hidden_b == true">
      {{ concat.nestConnected == 1 ? "基站已连接" : "基站未连接" }}
    </div>
    <div @mouseenter="hidden_c = true" @mouseleave="hidden_c = false">
      <img src="./image/rcConnected.png" alt />
      <span
        :class="{
          green: batteryList.rcConnected == 1,
          red: batteryList.rcConnected == 0,
        }"
      ></span>
    </div>
    <div class="hover-box3" v-show="hidden_c == true">
      {{ batteryList.rcConnected == 1 ? "遥控器已连接" : "遥控器未连接" }}
    </div>
    <div @mouseenter="hidden_d = true" @mouseleave="hidden_d = false" >
      <img src="./image/aircraftConnected.png" alt />
      <span
        :class="{
          green: batteryList.aircraftConnected == 1,
          red: batteryList.aircraftConnected == 0,
        }"
      ></span>
    </div>
    <div class="hover-box4" v-show="hidden_d == true">
      {{ batteryList.aircraftConnected == 1 ? "无人机已连接" : "无人机未连接" }}
    </div>
    <div @mouseenter="hidden_g = true" @mouseleave="hidden_g = false" style="margin-right:0" v-show="concat.nestConnected==1">
     <div class="greenSaber" v-if="sd_prgress<80">
        <el-slider
        v-model="sd_prgress"
        vertical
        :max="100"
        :show-tooltip="false"
        :min="0"
        :disabled='true'
        height=".2rem"
      ></el-slider>
     </div>
     <div class="redSaber" v-else>
        <el-slider
        v-model="sd_prgress"
        vertical
        :max="100"
        :show-tooltip="false"
        :min="0"
        :disabled='true'
        height=".2rem"
      ></el-slider>
     </div>
      <img src="./image/sdcard.png" class="jichao" alt />
    </div>
    <div class="hover-box6" v-show="hidden_g == true">
      {{  `sd卡已用空间${sd_prgress.toFixed(0)}%` }}
    </div>
    <div @mouseenter="hidden_e = true" @mouseleave="hidden_e = false" v-show="concat.nestConnected==1" style="margin-right:0">
     <div class="greenSaber" v-if="cps_progress<80">
        <el-slider
        v-model="cps_progress"
        vertical
        :max="100"
        :show-tooltip="false"
        :min="0"
        :disabled='true'
        height=".2rem"
      ></el-slider>
     </div>
     <div class="redSaber" v-else>
        <el-slider
        v-model="cps_progress"
        vertical
        :max="100"
        :show-tooltip="false"
        :min="0"
        :disabled='true'
        height=".2rem"
      ></el-slider>
     </div>
      <img src="./image/cipan.png" class="wurenji" alt />
    </div>
    <div class="hover-box5" v-show="hidden_e == true">
      {{`cps已用空间${cps_progress.toFixed(0)}%` }}
    </div>
  </div>
</template>
<script>
export default {
  props: {
    batteryList: {
      type: Object,
      require: true,
      default: {},
    },
    concat: {
      type: Object,
      require: true,
    },
    liveType: {
      type: String,
      require: true,
      default: "normal",
    }
  },
  created() {
    this.batteryList.concat = {};
    // 在成果页面播放视频的时候用到了组件，暂时不需要做任何操作，所以直接跳过，防止报错
    if(this.$route.path != '/data-manage'){
      this.nestId = JSON.parse(sessionStorage.getItem("nest")).data.id||JSON.parse(sessionStorage.getItem("nest")).data.nestId;
    }
  },
  async mounted() {
    if(this.$route.path != '/data-manage'){
      this.refreshSpace();
      this.timer = setInterval(() => {
        this.refreshSpace();
      }, 1000 * 60 * 1);
    }
  },
  data() {
    return {
      hidden_a: false,
      hidden_b: false,
      hidden_c: false,
      hidden_d: false,
      hidden_e: false,
      nestConnected:false,
      aircraftConnected:false,
      hidden_f: false,
      hidden_g: false,
      hidden_h: false,
      cps_progress: -1,
      sd_prgress: -1,
      batteryHide: false,
      nestId: null,
      timer:null,
    };
  },
  methods: {
    battery() {
      this.batteryHide = !this.batteryHide;
    },
    customColorMethod(percentage) {
      if (percentage < 80) {
        return "#3AC932";
      } else if (percentage > 80) {
        return "#EF2100";
      }
    },
    refreshSpace(){
      this.$get(`nest/get/cps/memory/remian/space/${this.nestId}`).then(
        (res) => {
          if(res.code == 20000){
            this.cps_progress = res.param.percentage.toFixed(2) * 100;
          }else{
            this.cps_progress = 0
          }
        }
      );
      this.$get(`nest/get/air/sd/card/remain/space/${this.nestId}`).then(
        (res) => {
          if(res.code == 20000){
            this.sd_prgress = res.param.percentage * 100;
          }else{
            this.sd_prgress = 0
          }
        }
      );
    }
  },
  beforeDestroy() {
    clearInterval(this.timer);
  },
  watch: {
    concat(i, v) {
      if(this.$route.path == '/data-manage'){
        this.cps_progress = this.concat.cpsMemoryPercentage.toFixed(2) * 100;
        this.sd_prgress = this.concat.droneMemoryPercentage * 100;
      }
    },
  },
};
</script>
<style lang="scss" scoped>
/deep/.el-slider__button-wrapper{
  display: none;
}
/deep/.greenSaber{
  .el-slider__runway.disabled .el-slider__bar{
    background-color: #3AC932;
    z-index: 9999;
  }
}
/deep/.redSaber{
  .el-slider__runway.disabled .el-slider__bar{
    background-color: #EF2100;
    z-index: 9999;
  }
}
/deep/.el-slider.is-vertical .el-slider__runway{
  width: 4px;
}
/deep/.el-slider.is-vertical .el-slider__bar{
  width: 4px;
}
/deep/.el-slider.is-vertical .el-slider__runway{
  margin: 0;
  margin: 0 .05rem 0 .13rem;
}
/deep/.el-slider.is-vertical{
  top: 0.03rem;
    margin-left: .05rem;
    margin-right: 0;
}
.mini-nest{
  display: flex;
}
.wurenji {
  position: absolute;
  left: 0;
  bottom: 0;
}
.hover-box1 {
  position: absolute !important;
  height: 0.5rem;
  background: #333333;
  opacity: 1;
  top: -0.6rem;
  left: 0rem;
  display: flex;
  align-items: center;
  padding: 0 0.1rem;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  line-height: 19px;
  color: #ffffff;
  justify-content: center;
  color: white;
}
.hover-box2 {
  position: absolute !important;
  height: 0.5rem;
  background: #333333;
  opacity: 1;
  top: -0.6rem;
  left: 0.4rem;
  display: flex;
  align-items: center;
  padding: 0 0.1rem;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  line-height: 19px;
  color: #ffffff;
  justify-content: center;
  color: white;
}
.hover-box3 {
  position: absolute !important;
  height: 0.5rem;
  background: #333333;
  opacity: 1;
  top: -0.6rem;
  display: flex;
  align-items: center;
  padding: 0 0.1rem;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  line-height: 19px;
  color: #ffffff;
  justify-content: center;
  color: white;
  left: 0.8rem;
}
.hover-box4 {
  position: absolute !important;
  height: 0.5rem;
  background: #333333;
  opacity: 1;
  top:-0.6rem;
  display: flex;
  align-items: center;
  padding: 0 0.1rem;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  white-space: nowrap;
  line-height: 19px;
  color: #ffffff;
  justify-content: center;
  color: white;
  left: 1.2rem;
}
.hover-box5 {
  position: absolute !important;
  height: 0.5rem;
  background: #333333;
  opacity: 1;
  top: -0.6rem;
  display: flex;
  align-items: center;
  padding: 0 0.1rem;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  white-space: nowrap;
  line-height: 19px;
  color: #ffffff;
  justify-content: center;
  color: white;
  left: 1.6rem;
}
.hover-box6 {
  position: absolute !important;
  height: 0.5rem;
  background: #333333;
  opacity: 1;
  top: -0.6rem;
  display: flex;
  align-items: center;
  padding: 0 0.1rem;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  white-space: nowrap;
  line-height: 19px;
  color: #ffffff;
  justify-content: center;
  color: white;
  left: 2rem;
}
div {
    position: relative;
    margin-right: 0.16rem;
    margin-bottom: 0.05rem;
  }
  img {
    width: 0.25rem;
    height: 0.25rem;

    position: relative;
  }
  .wurenji {
    position: absolute;
    left: 13%;
    top: 47%;
    width: 0.25rem;
    height: 0.25rem;
    margin-right: .1rem;

    transform: translate(-50%, -50%);
  }
  .jichao {
    position: absolute;
    left: 13%;
    top: 47%;
    width: 0.25rem;
    height: 0.25rem;
    transform: translate(-50%, -50%);
  }
  .green {
    position: absolute;
    width: 0.1rem;
    height: 0.1rem;
    background: #3ac932;
    border-radius: 50%;
    opacity: 1;
    right: 0;
    bottom: 15%;
  }
  .red {
    position: absolute;
    width: 0.1rem;
    height: 0.1rem;
    background: #ef2100;
    border-radius: 50%;
    opacity: 1;
    right: 0;
    bottom: 15%;
  }
.ismini{
  display: flex;
  .hover-box1 {
  position: absolute !important;
  height: 0.5rem;
  background: #333333;
  opacity: 1;
  top: 0.2rem;
  left: 0rem;
  display: flex;
  align-items: center;
  padding: 0 0.1rem;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  line-height: 19px;
  color: #ffffff;
  justify-content: center;
  color: white;
}
.hover-box2 {
  position: absolute !important;
  height: 0.5rem;
  background: #333333;
  opacity: 1;
  top: 0.2rem;
  left: 0.4rem;
  display: flex;
  align-items: center;
  padding: 0 0.1rem;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  line-height: 19px;
  color: #ffffff;
  justify-content: center;
  color: white;
}
.hover-box3 {
  position: absolute !important;
  height: 0.5rem;
  background: #333333;
  opacity: 1;
  top: 0.2rem;
  display: flex;
  align-items: center;
  padding: 0 0.1rem;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  line-height: 19px;
  color: #ffffff;
  justify-content: center;
  color: white;
  left: 0.8rem;
}
.hover-box4 {
  position: absolute !important;
  height: 0.5rem;
  background: #333333;
  opacity: 1;
  top: .2rem;
  display: flex;
  align-items: center;
  padding: 0 0.1rem;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  white-space: nowrap;
  line-height: 19px;
  color: #ffffff;
  justify-content: center;
  color: white;
  left: 1.2rem;
}
.hover-box5 {
  position: absolute !important;
  height: 0.5rem;
  background: #333333;
  opacity: 1;
  top: 0.2rem;
  display: flex;
  align-items: center;
  padding: 0 0.1rem;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  white-space: nowrap;
  line-height: 19px;
  color: #ffffff;
  justify-content: center;
  color: white;
  left: 1.6rem;
}
.hover-box6 {
  position: absolute !important;
  height: 0.5rem;
  background: #333333;
  opacity: 1;
  top: 0.2rem;
  display: flex;
  align-items: center;
  padding: 0 0.1rem;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  white-space: nowrap;
  line-height: 19px;
  color: #ffffff;
  justify-content: center;
  color: white;
  left: 2rem;
}
  div {
    position: relative;
    margin-right: 0.16rem;
    margin-bottom: 0.05rem;
  }
  img {
    width: 0.25rem;
    height: 0.25rem;

    position: relative;
  }
  .wurenji {
    position: absolute;
    left: 13%;
    top: 47%;
    width: 0.25rem;
    height: 0.25rem;
    margin-right: .1rem;

    transform: translate(-50%, -50%);
  }
  .jichao {
    position: absolute;
    left: 13%;
    top: 47%;
    width: 0.25rem;
    height: 0.25rem;
    transform: translate(-50%, -50%);
  }
  .green {
    position: absolute;
    width: 0.1rem;
    height: 0.1rem;
    background: #3ac932;
    border-radius: 50%;
    opacity: 1;
    right: 0;
    bottom: 15%;
  }
  .red {
    position: absolute;
    width: 0.1rem;
    height: 0.1rem;
    background: #ef2100;
    border-radius: 50%;
    opacity: 1;
    right: 0;
    bottom: 15%;
  }
}
// 电池信息
.battery-info {
  position: relative;
  height: 0.5rem;
  line-height: 0.5rem;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.14rem;
  img {
    margin-right: 0.2rem;
  }
  .battery-list {
    position: absolute;
    top: 0.2rem;
    left: 1.6rem;
    padding: 0.24rem;
    padding-right: 0.2rem;
    z-index: 99999;
    padding-left: 0.2rem;
    justify-content: space-between;
    box-sizing: border-box;
    display: flex;
    font-size: 0.16rem;
    width: 3.8rem;
    background: rgba(5, 29, 40, 1);
    @include borderSolid(1px, "op2MainColor");
    opacity: 1;
    color: rgba(255, 255, 255, 1);
    font-family: Microsoft YaHei;
    font-weight: 400;
    ul,
    li {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    ul {
      text-align: center;
      width: 20%;
    }
    .blueStatus {
      @include fontColor("mainColor");
    }
    .yellowStatus {
      color: rgba(255, 221, 0, 1);
    }
  }
  .battery-info {
    .blueStatus {
      @include fillColor("mainColor");
    }
  }
}
</style>