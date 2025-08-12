<template>
  <div>
    <!-- 基站 -->
    <div
      v-for="(item, i) in nestData"
      :key="'nestpopup' + i"
      class="popup_nest"
      :style="{ left: item.left, top: item.top }"
    >
      <!-- 基站图标 -->
      <div
        v-if="false"
        class="nest-icon"
        @mouseenter="changeNestShowPop('show', item)"
        @mouseleave="changeNestShowPop('hide', item)"
        @click="handleClickNest(item)"
      >
        <!-- <div class="icon-mask" oncontextmenu="return(false)"></div> -->
        <img :src="item.iconUrl">
      </div>
      <!-- 基站弹框 -->
      <div
        class="nest-pop"
        v-if="item.showPop"
        @mouseenter="changeNestShowPop('show', item)"
        @mouseleave="changeNestShowPop('hide', item)"
      >
        <div class="pop-inner">
          <div class="pop-inner-close" @click="handleClosePop('nest', item)"></div>
          <div class="pop-inner-title">
            <span :title="item.title">{{item.title}}</span>
          </div>
          <div class="pop-inner-video" title="进入监控页面" @click="goIntoLive('outer', item)">
            <video :id="`chaowaijiankong_${item.id}`" :ref="`chaowaijiankong_${item.id}`" muted></video>
            <div v-show="!flvList[`chaowaijiankong_${item.id}`]" class="pop-inner-tips">
              <span>暂无监控</span>
            </div>
          </div>
          <div class="pop-inner-info">
            <div class="info-item" v-for="(info, i) in item.info" :key="i" v-show="info.value !== 3276.7">
              <span>{{info.name}}</span>
              <span>：</span>
              <span>{{info.value}}</span>
              <span>{{info.unit || ''}}</span>
            </div>
          </div>
          <div class="pop-inner-btn" @click="openControl('outer', item)">
            <span>打开控制</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 无人机 -->
    <div
      v-for="(item, i) in droneData"
      :key="'dronepopup' + i"
      class="popup_drone"
      :style="{ left: item.left, top: item.top }"
    >
      <div
        class="drone-pop"
        :style="{'height': item.type != 'drone' ? '4.34rem' : '4.04rem'}"
        v-if="item.showPop"
      >
        <div class="pop-inner">
          <div class="pop-inner-close" @click="handleClosePop('drone', item)"></div>
          <div class="pop-inner-title">
            <span class="pop-inner-title-task" :title="item.popTitle">正在巡检：{{item.popTitle}}</span>
            <span>{{item.time}}</span>
          </div>
          <div class="pop-inner-body">
            <div class="drone-name">
              <img src="../images/popup/drone_icon.png">
              <span class="drone-name-text" :title="item.droneName">{{item.droneName}}</span>
            </div>
            <div class="drone-info">
              <div class="info-item" v-for="(info, i) in item.info" :key="i">
                <span>{{info.name}}</span>
                <span>：</span>
                <span>{{info.value.toFixed(1)}}</span>
                <span>{{info.unit || ''}}</span>
              </div>
            </div>
            <div class="drone-video" title="进入监控页面" @click="goIntoLive('drone', item)">
              <video :id="`tuchuan_${item.id}`" :ref="`tuchuan_${item.id}`" muted></video>
              <div v-show="!flvList[`tuchuan_${item.id}`]" class="pop-inner-tips">
                <span>暂无监控</span>
              </div>
            </div>
            <div class="other-info">
              <div class="info-name">
                <img src="../images/popup/doc_icon.png">
                <span>终端</span>
              </div>
              <div class="info-value">
                <span :title="item.nestName">{{item.nestName}}</span>
              </div>
            </div>
            <div class="other-info">
              <div class="info-name">
                <img src="../images/popup/doc_icon.png">
                <span>任务</span>
              </div>
              <div class="info-value">
                <span :title="item.task">{{item.task}}</span>
              </div>
            </div>
            <div class="pop-inner-btn" v-if="item.type != 'drone'" @click="openControl('drone', item)">
              <span>打开控制</span>
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
import { flvConfig } from "@/components/common-live/flvConfig";
import FlvJs from "@/components/common-live/flv/flv.js";

export default {
  props: {
    nestData: {
      defatult: [],
      type: Array
    },
    droneData: {
      defatult: [],
      type: Array
    },
    weatherData: {
      defatult: [],
      type: Array
    },
  },
  data() {
    return {
      nestSocketList: [], // 基站websocket
      droneSocketList: [], // 无人机websocket
      flvList: [],
      weatherMap: new Map([
        ['STORM_RAIN', '大雨'],
        ['HEAVY_RAIN', '大雨'],
        ['MODERATE_RAIN', '中小雨'],
        ['LIGHT_RAIN', '中小雨'],
        ['PARTLY_CLOUDY_NIGHT', '多云'],
        ['PARTLY_CLOUDY_DAY', '多云'],
        ['SNOW', '雪'],
        ['CLEAR_NIGHT', '晴天'],
        ['CLEAR_DAY', '晴天'],
        ['WIND', '有风'],
        ['CLOUDY', '阴天'],
      ]),
    }
  },
  watch:{
    droneData(){
      // console.log('droneData',this.droneData);
    }
  },
  methods: {
    // 鼠标悬浮切换基站图标显示状态
    changeNestShowPop(type, item) {
      // if (item.alwaysShow) return;
      // if (type == 'show') {
      //   item.popTimer &&
      //   clearTimeout(item.popTimer);
      //   item.showPop = true;
      //   this.$forceUpdate();
      // } else if (type == 'hide') {
      //   item.popTimer = setTimeout(() => {
      //     item.showPop = false;
      //     this.$forceUpdate();
      //   }, 100);
      // }
    },
    // 进入监控页面
    goIntoLive(type, item) {
      item.data.type = type;
      this.$parent.$parent.showNestLive(item.data);
    },
    // 打开控制页面
    openControl(type, item) {
      console.log('type, item: ', type, item);
      item.data.type = type;
      this.$parent.$parent.openNestControl(item.data);
    },
    // 处理机巢点击相关操作
    handleClickNest(item) {
      if(item.data.type == 'drone') return
      if (item.showPop) {
        this.initNestSocket(item, 'nest');
        this.initNestFlv(item);
      } else {
        this.closeNestSocket(item.id)
        this.flvDestory(`chaowaijiankong_${item.id}`)
      }
    },
    // 处理无人机点击相关操作
    handleClickDrone(item) {
      if (item.showPop) {
        this.initDroneSocket(item, 'drone');
        this.initDroneFlv(item);
      } else {
        this.closeDroneSocket(item.id)
        this.flvDestory(`tuchuan_${item.id}`)
      }
    },
    // 关闭机巢弹框
    handleClosePop(type, data) {
      this.$emit('handleClosePop', { type, data })
    },
    // 建立websocket连接，获取机巢及无人机状态
    initNestSocket(item) {
      const { id, data } = item;
      const { uuid } = data;
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;

      if (!uuid) return; // 移动终端没有uuid
console.log(uuid);
      // item.info[1].value = this.matchWeather(id);
      let nestSocket = new WebSocket(
        `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/2/${uuid}`
      );

      nestSocket.onopen = function() {
        nestSocket.send(JSON.stringify({ test: '12345' }));
      };
      nestSocket.onmessage = ({ data: socketData }) => {
        const { topic, param, code } = JSON.parse(socketData);
        if (code === 20000) {
          // NEST_AIRCRAFT_INFO_DTO（P4R基站和无人机信息主题）
          // MINI_NEST_AIRCRAFT_INFO_DTO（mini基站无人机信息主题）
          // SIMPLE_NEST_AIRCRAFT_INFO_DTO（简易基站-无人机消息面板）
          // M300_NEST_AIRCRAFT_INFO_DTO（M300基站-无人机消息面板）
          const cabinState = new Map([
            [-1, '未知'],
            [0, '关闭'],
            [1, '开启'],
          ]);
          const liftState = new Map([
            [-1, '未知'],
            [0, '降落'],
            [1, '升起'],
          ]);
          if (topic === 'NEST_AIRCRAFT_INFO_DTO') {
            // console.log(topic, param);
            const { nestState, insideTemperature, cabin, lift} = param.dto.nestInfo;
            item.info[0].value = nestState;
            item.info[1].value = cabinState.get(cabin);
            item.info[2].value = liftState.get(lift);
            item.info[3].value = insideTemperature;
          } else if (topic === 'MINI_NEST_AIRCRAFT_INFO_DTO') {
            // console.log(topic, param);
            const { nest, insideTemperature, cabin, lift} = param.dto.miniNestInfoDto;
            item.info[0].value = nest;
            item.info[1].value = cabinState.get(cabin);
            item.info[2].value = liftState.get(lift);
            item.info[3].value = insideTemperature;
          } else if (topic === 'SIMPLE_NEST_AIRCRAFT_INFO_DTO') {
            // console.log(topic, param);
            
          } else if (topic == 'M300_NEST_AIRCRAFT_INFO_DTO') {
            // console.log(topic, param);
            const { nestState, insideTemperature, cabin, lift} = param.dto.m300NestInfoDto;
            item.info[0].value = nestState;
            item.info[1].value = cabinState.get(cabin);
            item.info[2].value = liftState.get(lift);
            item.info[3].value = insideTemperature;
          }
        }
      };
      nestSocket.onerror = () => {
        this.initNestSocket();
      };
      this.nestSocketList[id] = nestSocket;
    },
    initDroneSocket(item) {
      const { id, data } = item;
      const { uuid, type, deviceId } = data;
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      const socketType = type === 'drone' ? 6 : 2;
      const socketId = type === 'drone' ? deviceId : uuid;

      function formatSeconds(value) {
        let res = '';
        if (!value || value == undefined) {
          res = '00:00'
        } else {
          let result = parseInt(value)
          // let h = Math.floor(result / 3600) < 10 ? '0' + Math.floor(result / 3600) : Math.floor(result / 3600);
          let m = Math.floor((result / 60 % 60)) < 10 ? '0' + Math.floor((result / 60 % 60)) : Math.floor((result / 60 % 60));
          let s = Math.floor((result % 60)) < 10 ? '0' + Math.floor((result % 60)) : Math.floor((result % 60));
      
          // if(h !== '00') res += `${h}:`;
          if(m !== '00') res += `${m}:`;
          res += `${s}`;
        }
        return res;
      }

      let droneSocket = new WebSocket(
        `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/${socketType}/${socketId}`
      );

      droneSocket.onopen = function() {
        droneSocket.send(JSON.stringify({ test: '12345' }));
      };
      droneSocket.onmessage = ({ data: socketData }) => {
        const { topic, param, code } = JSON.parse(socketData);
        if (code === 20000) {
          // NEST_AIRCRAFT_INFO_DTO（P4R基站和无人机信息主题）
          // MINI_NEST_AIRCRAFT_INFO_DTO（mini基站无人机信息主题）
          // SIMPLE_NEST_AIRCRAFT_INFO_DTO（简易基站-无人机消息面板）
          // M300_NEST_AIRCRAFT_INFO_DTO（M300基站-无人机消息面板）
          if (topic === 'NEST_AIRCRAFT_INFO_DTO') {
            // console.log(topic, param);
            const { name, tagName, aircraftAltitude, distanceToHomePoint, aircraftHSpeed, aircraftVSpeed, taskName, flyingTime } = param.dto.droneInfo;
            item.droneName = name;
            item.popTitle = tagName;
            item.info[0].value = aircraftAltitude;
            item.info[1].value = distanceToHomePoint;
            item.info[2].value = aircraftHSpeed;
            item.info[3].value = aircraftVSpeed;
            item.task = taskName;
            // item.time = parseInt(flyingTime/60) + ':' + flyingTime%60;
            item.time = formatSeconds(flyingTime);
          } else if (topic === 'MINI_NEST_AIRCRAFT_INFO_DTO') {
            // console.log(topic, param);
            const { name, tagName, aircraftAltitude, distanceToHomePoint, aircraftHSpeed, aircraftVSpeed, taskName, flyingTime } = param.dto.miniAircraftInfoDto;
            console.log(tagName);
            item.droneName = name;
            item.popTitle = tagName;
            item.info[0].value = aircraftAltitude;
            item.info[1].value = distanceToHomePoint;
            item.info[2].value = aircraftHSpeed;
            item.info[3].value = aircraftVSpeed;
            item.task = taskName;
            // item.time = parseInt(flyingTime/60) + ':' + flyingTime%60;
            item.time = formatSeconds(flyingTime);
          } else if (topic === 'SIMPLE_NEST_AIRCRAFT_INFO_DTO') {
            // console.log(topic, param);
            
          } else if (topic == 'M300_NEST_AIRCRAFT_INFO_DTO') {
            // console.log(topic, param);
            const { name, tagName, aircraftAltitude, distanceToHomePoint, aircraftHSpeed, aircraftVSpeed, taskName, flyingTime } = param.dto.m300AircraftInfoDto;
            item.droneName = name;
            item.popTitle = tagName;
            item.info[0].value = aircraftAltitude;
            item.info[1].value = distanceToHomePoint;
            item.info[2].value = aircraftHSpeed;
            item.info[3].value = aircraftVSpeed;
            item.task = taskName;
            // item.time = parseInt(flyingTime/60) + ':' + flyingTime%60;
            item.time = formatSeconds(flyingTime);
          } else if (topic == 'APP_AIRCRAFT_MSG_DTO'){
            const { aircraftAltitude, distance, aircraftHSpeed, aircraftVSpeed, flyingTime } = param.aircraftMsg;
            item.info[0].value = aircraftAltitude;
            item.info[1].value = distance;
            item.info[2].value = aircraftHSpeed;
            item.info[3].value = aircraftVSpeed;
            // item.time = parseInt(flyingTime/60) + ':' + flyingTime%60;
            // item.time = formatSeconds(flyingTime);
          } else if(topic == 'APP_CURRENT_TASK_INFO'){
            const { airCode, tagName, taskName } = param;
            item.droneName = airCode;
            item.popTitle = tagName;
            item.task = taskName;
          }
        }
      };
      droneSocket.onerror = () => {
        this.initDroneSocket();
      };
      this.droneSocketList[id] = droneSocket;
    },
    // 关闭socket
    closeNestSocket(id) {
      this.nestSocketList[id] && this.nestSocketList[id].close();
      this.nestSocketList[id] = null;
    },
    closeDroneSocket(id) {
      this.droneSocketList[id] && this.droneSocketList[id].close();
      this.droneSocketList[id] = null;
    },
    // 机巢推流
    initNestFlv({ data }) {
      const { id, outerVideoUrl } = data;
      outerVideoUrl && this.flvset(id, outerVideoUrl, 'chaowaijiankong')
    },
    // 无人机推流
    initDroneFlv({ data }) {
      const { id, picTranUrl, pullHttp } = data;
      (picTranUrl || pullHttp) && this.flvset(id, picTranUrl || pullHttp, 'tuchuan')
    },
    // 视频推流
    flvset(id, url, ref) {
      if (FlvJs.isSupported()) {
        let enableStashBuffer = flvConfig[ref].enableStashBuffer;
        this.$nextTick(() => {
          let newFlv = FlvJs.createPlayer(
            {
              type: "flv",
              isLive: flvConfig[ref].isLive,
              url: url,
              hasAudio: false,
            },
            {
              enableWorker: flvConfig[ref].enableWorker,
              enableStashBuffer: enableStashBuffer,
              stashInitialSize: flvConfig[ref].bufferTime,
              isLive: flvConfig[ref].isLive,
              lazyLoad: flvConfig[ref].lazyLoad,
              lazyLoadMaxDuration: flvConfig[ref].lazyLoadMaxDuration,
              lazyLoadRecoverDuration: flvConfig[ref].lazyLoadRecoverDuration,
              deferLoadAfterSourceOpen: flvConfig[ref].deferLoadAfterSourceOpen,
              autoCleanupMaxBackwardDuration: flvConfig[ref].autoCleanupMaxBackwardDuration,
              autoCleanupMinBackwardDuration: flvConfig[ref].autoCleanupMinBackwardDuration,
              statisticsInfoReportInterval: flvConfig[ref].statisticsInfoReportInterval,
              fixAudioTimestampGap: flvConfig[ref].fixAudioTimestampGap
            }
          );
          console.log(`${ref}_${id}`, url);
          newFlv.attachMediaElement(document.getElementById(`${ref}_${id}`));
          newFlv.load();
          setTimeout(() => {
            newFlv.play();
          }, 100);
          
          newFlv.on(
            FlvJs.Events.MEDIA_INFO,
            flvPlayer => {
                console.log("flvPlayer: ", flvPlayer);
            }
          );
          newFlv.on('error', err => {
            console.log('flv err', err);
            newFlv = null
          });
          this.flvList[`${ref}_${id}`] = newFlv;
          console.log(this.flvList[`${ref}_${id}`]);
        })
      }
    },
    // 关闭视频推流
    flvDestory(id) {
      console.log('flvDestory', id, this.flvList);
      this.flvList[id] && this.flvList[id].destroy();
      this.flvList[id] = null;
    },
    // 匹配机巢天气
    matchWeather(id) {
      const { iconType } = this.weatherData.filter(item => {
        return item.id == id
      })[0];
      return this.weatherMap.get(iconType)
    },
  },
  beforeDestroy() {
    this.nestSocketList.forEach(item => {
      item && item.close();
    });
    this.droneSocketList.forEach(item => {
      item && item.close();
    });
    this.flvList.forEach(item => {
      item && item.destroy();
    });
  },
}
</script>

<style lang="scss" scoped>
.pop {
  position: absolute;
  padding: 0.08rem;
  box-sizing: border-box;
  background: rgba(5, 29, 40, 0.6);
  user-select: none;
  @include borderSolid(1px, "op6MainColor");
  transition: linear .2s;
  z-index: 10;
  .pop-inner {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    background: rgba(5, 29, 40, 0.8);
    @include borderSolid(1px, "op4MainColor");
    &-close {
      position: absolute;
      right: 0.1rem;
      top: 0.08rem;
      font-size: 0.12rem;
      font-weight: 100;
      cursor: pointer;
      transition: linear .1s;
    }
    &-close::before {
      content: '\2716';
    }
    &-close:hover {
      font-size: 0.14rem;
      @include fontColor("mainColor")
    }
    &-tips {
      position: absolute;
      display: flex;
      width: 100%;
      height: 100%;
      color: rgba(255, 255, 255, 0.8);
      @include borderSolid(1px, "op4MainColor");
      align-items: center;
      justify-content: center;
    }
    &-btn {
      height: 0.32rem;
      line-height: 0.32rem;
      text-align: center;
      align-items: center;
      font-size: 0.16rem;
      @include fontColor("op8MainColor");
      @include backgroundColor("op2MainColor");
      cursor: pointer;
      transition: linear .1s;
    }
    &-btn:hover {
      @include fontColor("mainColor");
      @include backgroundColor("op4MainColor");
    }
  }
}
.pop::before {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 0;
    height: 0;
    @include borderSolidTop(.1rem, "op8MainColor");
    border-left: .1rem solid transparent;
}
.pop::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0;
  height: 0;
  @include borderSolidBottom(.1rem, "op8MainColor");
  border-right: .1rem solid transparent;
}
.pop:hover {
  @include borderSolid(1px, "mainColor");
  z-index: 999;
}

.popup_nest {
  position: absolute;
  .nest-icon {
    position: absolute;
    left: -0.48rem;
    top: -0.94rem;
    cursor: pointer;
    z-index: 9;
    &.prevent-events {
      pointer-events: none;
    }
    .icon-mask {
      position: absolute;
      width: 100%;
      height: 100%;
    }
    img {
      width: 0.96rem;
      height: 1.2rem;
    }
  }
  .nest-pop {
    @extend .pop;
    left: 0.52rem;
    top: -3.8rem;
    width: 3.52rem;
    height: 3.63rem;
    .pop-inner {
      padding: 0.08rem;
      box-sizing: border-box;
      &-title {
        position: relative;
        height: 0.32rem;
        margin: 0 0.08rem;
        font-size: 0.16rem;
        color: #fff;
        align-items: center;
        line-height: 0.32rem;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        span {
          margin-left: 0.16rem;
        }
      }
      &-title::after {
        content: '';
        position: absolute;
        top: 0.1rem;
        left: 0;
        width: 0.04rem;
        height: 0.12rem;
        background: #fff;
      }
      &-video {
        position: relative;
        height: 1.71rem;
        margin: 0.08rem;
        display: flex;
        cursor: pointer;
        video {
          width: 100%;
          height: 100%;
          object-fit: fill;
        }
      }
      &-info {
        height: 0.64rem;
        margin: 0.08rem;
        display: flex;
        flex-wrap: wrap;
        font-weight: 300;
        font-size: 0.14rem;
        color: rgba(255, 255, 255, 0.8);
        .info-item {
          width: 50%;
          height: 0.32rem;
          height: 0.24rem;
          display: flex;
          align-items: center;
        }
      }
    }
  }
  
}
.popup_drone {
  position: absolute;
  .drone-pop {
    @extend .pop;
    width: 3.36rem;
    height: 4.34rem;
    left: 0.36rem;
    top: -3.57rem;
    .pop-inner {
      display: flex;
      &-title {
        width: 3.2rem;
        height: 0.4rem;
        // padding: 0 0.16rem;
        padding-left: 0.16rem;
        padding-right: 0.24rem;
        display: flex;
        box-sizing: border-box;
        line-height: 0.4rem;
        font-size: 0.16rem;
        color: #fff;
        text-shadow: 0px 1px 2px rgba(0, 0, 0, 0.6);
        align-items: center;
        justify-content: space-between;
        background-image: url('../images/popup/drone_title.gif');
        background-repeat: no-repeat;
        &-task {
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
      }
      &-body {
        padding: 0.08rem;
        box-sizing: border-box;
        .drone-name {
          width: 100%;
          height: 0.21rem;
          padding: 0 0.08rem;
          display: flex;
          justify-content: center;
          align-items: center;
          box-sizing: border-box;
          background: rgba(255, 255, 255, 0.2);
          img {
            width: 0.16rem;
            height: 0.16rem;
            margin-right: 0.08rem;
          }
          &-text {
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
          }
        }
        .drone-info {
          width: 100%;
          height: 0.72rem;
          padding: 0 0.08rem;
          display: flex;
          box-sizing: border-box;
          flex-wrap: wrap;
          align-items: center;
          .info-item {
            width: 50%;
            line-height: 100%;
            display: flex;
            align-items: center;
          }
        }
        .drone-video {
          position: relative;
          width: 3.04rem;
          height: 1.71rem;
          display: flex;
          video {
            width: 100%;
            height: 100%;
            object-fit: fill;
          }
        }
        .other-info {
          width: 100%;
          height: 0.21rem;
          margin-top: 0.08rem;
          display: flex;
          align-items: center;
          .info-name {
            min-width: 0.68rem;
            height: 100%;
            padding: 0 0.08rem;
            margin-right: 0.12rem;
            display: flex;
            font-size: 0.14rem;
            color: #fff;
            background: rgba(255, 255, 255, 0.2);
            box-sizing: border-box;
            align-items: center;
            justify-content: space-between;
            img {
              width: 0.16rem;
              height: 0.16rem;
            }
          }
          .info-value {
            width: calc(100% - 0.08rem);
            font-weight: 300;
            font-size: 0.14rem;
            color: rgba(255, 255, 255, 0.8);
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
          }
        }
      }
      &-btn {
        margin-top: 0.08rem;
      }
    }
  }
}
</style>