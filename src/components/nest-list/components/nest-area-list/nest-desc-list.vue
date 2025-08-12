<template>
  <div
    :class="[
      'nest-desc-list',
      customClass,
      { selectedActive: !ctrlCenter && currentNest === nest.id },
      {
        active: ctrlCenter && nest.nestStatus === 1,
        normal: ctrlCenter && nest.nestStatus === 0,
        error: ctrlCenter && nest.nestStatus === 2,
        unknown: ctrlCenter && nest.nestStatus === -1,
      },
    ]"
    @click="showTask"
  >
  <div class="eyes" @click.stop="changeEyes(nest)" :class="{'noeyes':nest.showStatus==0}">
    <!-- <img src="./images/eyes.png" alt=""> -->
    <img :src="require('./images/'+$store.state.themes+'/eyes.png')" alt />
  </div>
    <div class="nest-top">
      <div :class="{'nest-left':ctrlCenter===true, 'nest-title': ctrlCenter===false}">
        <span class="nest-name" :title="nest.nestName">
          <img :src="nestIconUrl" />
          {{ nest.nestName }}
        </span>
      </div>
      <div>
        <slot name="status" class="nest-right"></slot>
        <img v-if="nest.maintenanceState == 1" class="nest-fix" src="./images/icon_fixing.png" alt="维修中">
        <img v-if="nest.maintenanceState == 2" class="nest-fix" src="./images/icon_update.png" alt="更新中">
        <img v-if="nest.alarmRainWeather == 1 || nest.alarmSpeedWeather == 1" class="nest-fix nest_weather_warning" src="./images/icon_weather_warning.svg" alt="天气告警" @click.stop="showWeatherData">
      </div>
      <div v-if="weatherDataVisable" class="weather_data" :class="{'no_raindata':(typeof nest.rain == 'string')&& nest.rain.includes('暂无')}">
        <!-- <div>雨量：4mm</div>
        <div>风速：6m/s</div> -->
        <div>雨量：{{nest.rain}}{{nest.rain&&(typeof nest.rain == 'string')&& nest.rain.includes('暂无')?'':'mm'}}</div>
        <div>风速：{{nest.speed}}m/s</div>
      </div>
    </div>
    <div class="nest-bottom" v-if="!ctrlCenter">{{ nest.nestAddress }}</div>
    <div v-show="nest.missionName && ctrlCenter" class="nest-bottom">正在执行：{{ nest.missionName }}</div>
    <slot name="icon"></slot>
  </div>
</template>
<script>
import { mapState, mapMutations, mapGetters } from "vuex";
export default {
  props: {
    type: String,
    customClass: String,
    currentNest: Number,
    nest: Object,
    ctrlCenter: Boolean
  },
  data() {
    return {
      state: true,
      weatherDataVisable: false,
    };
  },
  computed: {
    ...mapState(["maintenanceStateChanged"]),
    nestIconUrl() {
      const fixed = "./images/icon_";
      let suffix = "mini"
      if(this.nest.nestType === 0){
        suffix = "sit"
      }else if(this.nest.nestType === 2){
        suffix = "M300"
      }else if(this.nest.nestType === 3){
        suffix = "jianyi"
      }else{
        suffix = "mini"
      }
      let url = this.type === "station" ? fixed + suffix : fixed + "drone";
      return require(url + ".png");
    },
  },
  watch: {
    // currentNest: { // 手动获取维保状态，可及时更新，缺点是每次初始化要请求所有机巢维保状态接口
    //   handler(newV, oldV) {
    //     if (newV && this.nest.id == newV) {
    //       this.getSecuringStatus()
    //       this.setMaintenanceStateChanged(false)
    //     }
    //   },
    //   deep: true
    // },
    // nest: {
    //   handler() {
    //     this.$forceUpdate() // 从ws里获取维保状态，手动更新视图，会随ws延迟
    //     this.state = this.nest.maintenanceState
    //   },
    //   deep: true,
    //   immediate: true
    // },
    // maintenanceStateChanged() {
    //   // console.log('this.nest.id == this.currentNest: ', this.nest.id, this.currentNest);
    //   if (this.currentNest && this.nest.id == this.currentNest) {
    //     this.getSecuringStatus()
    //     this.setMaintenanceStateChanged(false)
    //   }
    // },
  },
  mounted(){
    this.state = this.nest.maintenanceState
    // this.$get(`maintenance/get/nest/maintenance/state/${this.nest.id}`).then(({code, param}) => {
    //   if (code == 20000) {
    //     this.state = Boolean(Number(param.state))
    //   } else {
    //     this.$message.error('查询维保状态失败')
    //   }
    // })
  },
  methods: {
    ...mapMutations(["setMaintenanceStateChanged"]),
    showWeatherData() {
      this.weatherDataVisable = !this.weatherDataVisable
    },
    getSecuringStatus() {
      this.$get(`maintenance/get/nest/maintenance/state/${this.currentNest}`).then(({code, param}) => {
        if (code == 20000) {
          this.state = param.state
          // this.state = Boolean(Number(param.state))
        } else {
          this.$message.error('查询维保状态失败')
        }
      })
    },
    showTask() {
      this.$emit("show-task", this.nest, this.type);
    },
    changeEyes(nest,status){
      nest.showStatus = !nest.showStatus
      this.$emit("change-eyes", nest, nest.showStatus);
    }
  }
};
</script>
<style lang="scss" scoped>
.nest-desc-list {
  height: 0.9rem;
  border-radius: 0.02rem;
  @include borderSolidTop(1px, "op2MainColor");
  box-sizing: border-box;
  position: relative;
  .weather_data {
    position: absolute;
    left: 2rem;
    top: -.7rem;
    background: rgba(0, 0, 0, 0.8);
    color: #FF2803;
    padding: 8px 16px;
    line-height: 14px;
  }
  .no_raindata {
    left: 1.3rem;
  }
  .eyes{
      position: absolute;
      left: -.3rem;
    &.noeyes{
      opacity: .3;
    }
  }
  &:first-child {
    margin-top: 0;
  }
  &.selectedActive {
    @include backgroundColor("op1MainColor");
    .nest-top {
      
      @include fontColor("mainColor");
    }
    .nest-bottom {
      @include fontColor("op6MainColor");
    }
  }
  &.normal {
    @include backgroundLinearColor(90deg, "op04MainColor", 0%, "op6MainColor", 100%);
    @include borderSolid(1px, "op2MainColor");
    @include borderSolidRight(1px, "op2MainColor");
  }
  &.active {
    background: linear-gradient(
      90deg,
      rgba(255, 221, 0, 0.04) 0%,
      rgba(255, 221, 0, 0.4) 100%
    );
    border: 1px solid rgba(255, 221, 0, 0.4);
    border-right: 1px solid rgba(255, 221, 0, 0.6);
  }
  &.error {
    background: linear-gradient(
      90deg,
      rgba(239, 33, 0, 0.04) 0%,
      rgba(239, 33, 0, 0.4) 100%
    );
    border: 1px solid rgba(239, 33, 0, 0.4);
    border-right: 1px solid rgba(239, 33, 0, 0.6);
  }
  &.unknown {
    background: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.04) 0%,
      rgba(255, 255, 255, 0.4) 100%
    );
    border: 1px solid rgba(255, 255, 255, 0.4);
    border-right: 1px solid rgba(255, 255, 255, 0.6);
  }
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-left: 0.24rem;
  padding-right: 0.24rem;
  .nest-top {
    margin-bottom: 0.06rem;
    font-weight: 400;
    color: #fff;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    width: 100%;
    white-space: nowrap;
    .nest-fix {
      width: 12px;
      margin-left: 5px;
    }
    .nest_weather_warning {
      margin-right: 12px;
    }
    .nest-left{
      width: 60%;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .nest-title{
      width: 100%;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .nest-name {
      font-size: 0.16rem;
      margin-right: 0.16rem;
      img {
        width: 0.2rem;
        position: relative;
        top: 0.04rem;
        margin-right: 0.1rem;
      }
    }
    .nest-status-icon {
      display: inline-block;
      width: 0.06rem;
      height: 0.06rem;
      border-radius: 0.06rem;
      margin-right: 0.08rem;
      position: relative;
      top: -0.02rem;
      &.normal {
        @include backgroundColor("mainColor");
      }
      &.active {
        background: #ffdd00;
      }
      &.error {
        background: #ef2100;
      }
      &.unknown {
        background: rgba(255, 255, 255, 0.6);
      }
    }
    .nest-status {
      font-size: 0.14rem;
    }
  }
  .nest-bottom {
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.14rem;
    width: 92%;
  }
  .nest-arow {
    position: absolute;
    right: 0;
    display: inline-block;
    width: 0.2rem;
    height: 0.3rem;
    cursor: pointer;
    &::before {
      content: "";
      position: absolute;
      right: 0.08rem;
      top: 0.1rem;
      width: 0.08rem;
      height: 0.08rem;
      border-top: 1px solid #fff;
      border-left: 1px solid #fff;
      transform: rotate(135deg);
      font-weight: bold;
    }
    &:hover {
      &::before {
        border-top: 2px solid #fff;
        border-left: 2px solid #fff;
      }
    }
  }
}

.nest-box {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-left: 0.24rem;
  padding-right: 0.24rem;
  margin: 0.16rem;
  border-radius: 0.02rem;
  box-sizing: border-box;
}
</style>
