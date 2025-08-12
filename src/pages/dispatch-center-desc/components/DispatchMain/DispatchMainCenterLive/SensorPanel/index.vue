<template>
  <div class="sensor_panel">
    <div :class="{'sensor_panel_one': sensorList.length == 1, 'sensor_panel_more': sensorList.length > 1}">
      <div 
        class="sensor_panel_main" 
        :class="{'is_nightlight':currentView == '夜航灯',
                'is_searchlight':currentView == '探照灯',
                'is_audio':currentView == '喊话器' || currentView == '气体监测'
        }" 
      >
        <div class="header">
          <div class="sensor_one" v-show="sensorList.length == 1">{{currentView}}</div>
          <div class="sensor_more" v-show="sensorList.length > 1">
            <span 
              :class="{'sensor_active':item.label == currentView}" 
              v-for="(item,index) in sensorList" 
              :key="index"
              @click="handleSensorClick(item)"
              >{{item.label}}
            </span>
          </div>
          <i class="el-icon-close" @click="closeSensorPanel"></i>
        </div>
        <div class="content" v-if="sensorPanelShow">
          <SearchlightSensor :nest="curNest" v-if="currentView == '探照灯'"></SearchlightSensor>
          <NightlightSensor :nest="curNest" v-if="currentView == '夜航灯'"></NightlightSensor>
          <Audio :nest="curNest" :audioList="audioList" :subType="subType" v-if="currentView == '喊话器'"></Audio>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import Audio from "./components/audio/index";
import SearchlightSensor from "./components/searchlight-sensor";
import NightlightSensor from "./components/nightlight-sensor";

export default {
  data() {
    return {
      sensorList: [{
        "id": 1,
        "nestId": null,
        "sensorId": null,
        "name": "喊话器",
        "volume": 100,
        "repeat": 0,
        "createUserId": null,
        "createTime": null,
        "modifyTime": null,
        "deleted": null
      },],
      sensorComponents: {
        喊话器: Audio,
        夜航灯: NightlightSensor,
        探照灯: SearchlightSensor
      },
      curNest: {},
      curSensor: 0,
      currentView: '喊话器',
    };
  },
  props:{
    sensorPanelShow:{
      type:Boolean,
      default:false
    },
    audioList: Array,
    subType:Number,
    megaphoneButtonShow:Boolean,

  },
  components: {
    Audio,
    SearchlightSensor,
    NightlightSensor
  },
  mounted() {
    const nest = sessionStorage.getItem("nest");
    this.curNest = JSON.parse(nest).data;
    if(this.megaphoneButtonShow){
      let setting = {
        ...audioSettings,
        [this.curNest.deviceId] : {
          ...audioSettings[this.curNest.deviceId],
          volume: item.volume || 0,
          switchValue: item.repeat ? true : false
        }
      }
      localStorage.setItem("audioSettings", JSON.stringify(setting));
    }
   
    // this.$post(`/nestSensor/sensorListByNestId/${this.curNest.id||this.curNest.nestId}`)
    //   .then(({ code, param: { sensorEntity }, msg }) => {
    //     console.log('sensorEntity: ', sensorEntity);
    //     if (code === 20000) {
    //       localStorage.setItem("audioSettings", JSON.stringify(setting));
    //       if( sensorEntity.length ){
    //         let audioSettings = JSON.parse(localStorage.getItem("audioSettings")) || {}
    //         this.sensorList = sensorEntity.map(item => {
    //           if(item.name === "喊话器"){
    //             // 设置上次设置的音量和是否循环播放
    //             let setting = {
    //               ...audioSettings,
    //               [this.curNest.deviceId] : {
    //                 ...audioSettings[this.curNest.deviceId],
    //                 volume: item.volume || 0,
    //                 switchValue: item.repeat ? true : false
    //               }
    //             }
    //             localStorage.setItem("audioSettings", JSON.stringify(setting));
    //           }
    //           return {
    //             id: item.id,
    //             label: item.name,
    //             component: this.sensorComponents[item.name]
    //           };
    //         })
    //         // this.currentView = this.sensorList[0].label;
    //         console.log('this.currentView: ', this.currentView);
    //       } else {
    //         // this.sensorList = []
    //       }
    //     } else {
    //       this.$message.error(msg);
    //     }
    //     // this.$emit('handle-sensor-list',this.sensorList)
    //   })
    //   .catch(e => {
    //     console.log(e);
    //     this.$emit('handle-sensor-list',[])
    //     this.$message.error("获取传感器列表错误，请刷新页面重试！");
    //   });
  },
  methods: {
    closeSensorPanel(){
      this.$emit('handle-close-sensor-panel')
    },  
    handleSensorClick(item) {
      this.currentView = item.label;
    }
  }
};
</script>

<style lang="scss">
.sensor_panel {
  position: absolute;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  .sensor_panel_one,.sensor_panel_more{
    .sensor_panel_main{
      display: flex;
      flex-direction: column;
      align-items: center;
      .header{
        width: 94%;
        height: .4rem;
        line-height: .4rem;
        text-align: center;
        color: #fff;
        font-size: .14rem;
        @include borderSolidBottom(1px, "op2MainColor");
        .sensor_more{
          span{
            padding: .02rem .08rem;
            margin: 0 .1rem;
            border-radius: .02rem;
            cursor: pointer;
          }
          .sensor_active{
            color: #051D28;
            @include backgroundColor("mainColor");
          }
        }
        .el-icon-close{
          position: absolute;
          right: .3rem;
          top: .1rem;
          cursor: pointer;
          &:hover{
            font-size: .16rem;
          }
        }
      }
      .content{
        height: calc(100% - .4rem);
      }
    }
  }
  .sensor_panel_one{
    .is_nightlight{
      width: 3.2rem;
      height: 1.04rem;
      @include bgUrl("../../../../image/", "/nightlight_bg.png");
      background-size: 100% 100%;
    }
    .is_searchlight{
      width: 3.2rem;
      height: 1.44rem;
      @include bgUrl("../../../../image/", "/searchlight_bg.png");
      background-size: 100% 100%;
    }
    .is_audio{
      width: 4.8rem;
      height: 2.34rem;
      @include bgUrl("../../../../image/", "/audio_bg.png");
      background-size: 100% 100%;
    }
  }
  .sensor_panel_more{
    .sensor_panel_main{
      width: 4.8rem;
      height: 2.34rem;
      @include bgUrl("../../../../image/", "/audio_bg.png");
      background-size: 100% 100%;
    }
  }
  // width: 100%;
  // .sensor-panel-header {
  //   position: relative;
  //   text-align: center;
  //   @keyframes bounce-down {
  //     25% {
  //       opacity: 0.2;
  //       transform: translateY(2px);
  //     }
  //     50% {
  //       transform: translateY(0);
  //     }
  //     75% {
  //       opacity: 1;
  //       transform: translateY(-2px);
  //     }
  //     100% {
  //       transform: translateY(0);
  //     }
  //   }

  //   @keyframes bounce-up {
  //     25% {
  //       opacity: 0.2;
  //       transform: translateY(-2px);
  //     }
  //     50% {
  //       transform: translateY(0);
  //     }
  //     75% {
  //       opacity: 1;
  //       transform: translateY(2px);
  //     }
  //     100% {
  //       transform: translateY(0);
  //     }
  //   }
  //   .sensor-panel-header-icon-right,
  //   .sensor-panel-header-icon-right-rotate,
  //   .sensor-panel-header-icon-left,
  //   .sensor-panel-header-icon-left-rotate {
  //     position: absolute;
  //     top: 0.12rem;
  //     &::before,
  //     &::after {
  //       content: "";
  //       position: absolute;
  //       display: inline-block;
  //       height: 0.05rem;
  //       width: 0.05rem;
  //       border-width: 0.01rem 0.01rem 0 0;
  //       @include borderColor("mainColor");
  //       border-style: solid;
  //     }
  //   }
  //   .sensor-panel-header-icon-left {
  //     right: 0.42rem;
  //     &::before {
  //       transform: matrix(0.71, -0.71, 0.71, 0.71, 0, 0);
  //     }
  //     &::after {
  //       transform: matrix(0.71, -0.71, 0.71, 0.71, 0, 0);
  //       top: 0.05rem;
  //     }
  //   }

  //   .sensor-panel-header-icon-right {
  //     left: 0.36rem;
  //     &::before {
  //       transform: matrix(0.71, -0.71, 0.71, 0.71, 0, 0);
  //     }
  //     &::after {
  //       transform: matrix(0.71, -0.71, 0.71, 0.71, 0, 0);
  //       top: 0.05rem;
  //     }
  //   }

  //   .sensor-panel-header-icon-left-rotate {
  //     right: 0.42rem;
  //     &::before {
  //       transform: matrix(0.71, 0.71, 0.71, -0.71, 0, 0);
  //     }
  //     &::after {
  //       transform: matrix(0.71, 0.71, 0.71, -0.71, 0, 0);
  //       top: 0.05rem;
  //     }
  //   }
  //   .sensor-panel-header-icon-right-rotate {
  //     left: 0.36rem;
  //     &::before {
  //       transform: matrix(0.71, 0.71, 0.71, -0.71, 0, 0);
  //     }
  //     &::after {
  //       transform: matrix(0.71, 0.71, 0.71, -0.71, 0, 0);
  //       top: 0.05rem;
  //     }
  //   }

  //   .sensor-panel-header-icon-right,
  //   .sensor-panel-header-icon-left {
  //     animation: bounce-up 2s linear infinite;
  //   }

  //   .sensor-panel-header-icon-right-rotate,
  //   .sensor-panel-header-icon-left-rotate {
  //     animation: bounce-down 2s linear infinite;
  //   }

  //   .sensor-panel-header-title {
  //     position: relative;
  //     display: inline-block;
  //     padding: 0.09rem 0.5rem 0.09rem 0.5rem;
  //     @include fontColor("mainColor");
  //     cursor: pointer;
  //     &::before {
  //       content: "";
  //       position: absolute;
  //       top: 0;
  //       right: 0;
  //       bottom: 0;
  //       left: 0;
  //       z-index: -1;
  //       background: rgba(5, 29, 40, 0.6);
  //       border-radius: 4px 4px 0 0;
  //       transform: scaleY(1.5) perspective(0.06rem) rotateX(5deg);
  //       transform-origin: bottom;
  //     }
  //   }
  // }
  // .sensor-panel-main {
  //   width: 100%;
  //   // height: 2.55rem;
  //   color: #fff;
  //   font-size: 0.14rem;
  //   .sensor-panel-main-title {
  //     position: relative;
  //     height: 0.39rem;
  //     line-height: 0.39rem;
  //     text-align: center;
  //     border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  //     span {
  //       margin-right: 0.2rem;
  //       cursor: pointer;
  //       &:last-child {
  //         margin-right: 0;
  //       }
  //     }

  //     .active {
  //       @include borderSolidBottom(2px, "mainColor");
  //     }

  //     .sensor-panel-main-setting-icon {
  //       position: absolute;
  //       top: 0.12rem;
  //       right: 0.16rem;
  //       width: 0.16rem;
  //       height: 0.16rem;
  //       cursor: pointer;
  //     }
  //   }
  // }

  // .el-slider__bar {
  //   @include backgroundColor("mainColor");
  // }
  // .el-slider__button {
  //   border: 2px solid transparent;
  // }
}
.show {
  transform: translateX(-50%) translateY(0) !important;
}
</style>