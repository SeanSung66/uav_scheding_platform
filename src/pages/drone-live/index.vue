<template>
  <div class="drone-live">
    <!-- :dynamicPointLine="pointList"
      :dynamicPointLineAlt="pointListAlt" -->
    <Cesium
      ref="earth"
      :class="['td-map-box', `${frontViewConfig['map']}-box`]"
      :nestLists="drone"
      :haveLayer="false"
      :twoWeeksWeather="twoWeeksWeather"
      :isTrackedEntity="frontViewConfig['drone'] === 'zero'"
      :layerConfig="{layerOperationConfigType: 'live'}"
      @changeFrontView="changeLayout"
      @handle-attr-box-show="handleAttrBoxShow"
      @handle-layer-info-box="handleLayerInfoBox"
    ></Cesium>
    <span
      class="go-back"
      @click="goBack"
    >返回</span>
    <!-- 对接 喊话器 -->
    <div 
      class="megaphone-button"
      @click="handleSensorPanelShow"
      v-show="megaphoneButtonShow"
    >
      <img src="./image/megaphone.png">
      <span>喊话器</span>
    </div>
    <!-- <transition name="el-fade-in-linear"> -->
    <SensorPanel
      ref="sensorPanel"
      v-show="sensorPanelShow"
      :sensorPanelShow="sensorPanelShow"
      :audioList = "audioList"
      :subType="subType"
      :megaphoneButtonShow = "megaphoneButtonShow"
      @handle-close-sensor-panel="handleCloseSensorPanel"
      @handle-sensor-list="handleSensorList"
    ></SensorPanel>
    <!-- </transition> -->
    <div
      class="tool-btn"
      @click="locate"
    >
      <img
        :src="require('../air-plan/components/images/'+$store.state.themes+'/locate-default.svg')"
        title="定位飞机"
      />
    </div>
    <div class="drone-info">
      <div class="drone-title">无人机信息</div>
      <div class="drone-content">
        <h3 class="drone-header">{{ drone.nestName }}
          <p
            v-show="linkMsg"
            style="font-size: 0.12rem; color: red;"
          >({{linkMsg}})</p>
        </h3>
        <div class="drone-main">
          <div
            class="drone-main-info"
            v-for="(item, i) in aircraftInfo"
            :key="i"
          >
            <div>{{ item.name }}</div>
            <div class="value">
              {{ item.value }} {{ item.unit || "" }}
            </div>
          </div>
        </div>
      </div>
    </div>
    <div
      :class="['drone-live', `${frontViewConfig['drone']}-box`]"
      @click="changeLayout('drone')"
      @dbclick="viewFullScreen($event)"
    >
      <VideoPlayer
        v-if="!isDroneReload"
        :usePlayer="1"
        :playerOptions="playerOptions"
        @handle-reload-video="handleReloadVideo"
      />
      <div
        class="live-text"
        @click="changeLayout('drone')"
      >
        无人机图传
      </div>
      <div
        class="live-refresh"
        @click.stop="handleReloadVideo"
        title="刷新"
      >
        <i class="el-icon-refresh-left" />
      </div>
      <div class="is_not_living" v-if="!isLiving">
        <div class="live_text">
          <img src="./image/live.png" alt="">
          <span>视频信号未连接</span>
        </div>
        <!-- 隐藏开启直播按钮（需要显示时，取消v-show即可）-->
        <el-button
          class="start-live"
          @click.stop="handelStartLive(true)"
        >开启直播</el-button>
      </div>
    </div>
    <!-- 接入AI视频窗口 -->
    <div
      :class="['drone-live',  `${frontViewConfig['AI']}-box`]"
      @click="changeAILayout('AI')"
      @dbclick="viewFullScreen($event)"
    >
      <VideoPlayer
        v-if="!isDroneReload"
        :usePlayer="1"
        :playerOptions="aiPlayOptions"
        @handle-reload-video="handleReloadAIVideo"
      />
      <div
        class="live-text"
        @click="changeAILayout('AI')"
      >
        AI图传
      </div>
      <div
        class="live-refresh"
        @click.stop="handleReloadAIVideo"
        title="刷新"
      >
        <i class="el-icon-refresh-left" />
      </div>
      <!-- <div class="is_not_living" v-if="!isLiving">
        <div class="live_text">
          <img src="./image/live.png" alt="">
          <span>视频信号未连接</span>
        </div>
        <el-button
          class="start-live"
          @click.stop="handelStartLive(true)"
        >开启直播</el-button>
      </div> -->
    </div>


    <LayerOperation
      :mold="mold"
      layerOperationConfigType="live"
      :styleObj="layerOperationStyle"
      @handle-transform-dimension="handelTransformDimension"
      @handle-preload-modal="handlePreloadModal"
      @handle-flyto-entity="handelFlytoEntity"
      @handle-other-type-flyto-position="handleOtherTypeFlytoPosition"
      @handle-remove-air="handleRemoveAir"
      @handle-del-entity="handleDelEntities"
    />
    <FireMonitor
      :drone="drone"
      :frontViewConfig="frontViewConfig"
      @add-fire-or-smoke="addFireOrSmoke"
    >
    </FireMonitor>
    <!-- 视频 可见光/红外切换 按钮 -->
    <div 
      class="dcdm-live_main_shoot_mode"
      v-if="infraredCameraList.indexOf(cameraName)!== -1"
      v-show="isLiving"
    >
      <ul class="dcdm-live_main_shoot_mode_wrap">
        <li
          v-for="(item, i) in shootMode"
          :key="i"
          :class="{
                            'dcdm-live_main_shoot_mode_wrap_active':
                                i===cameraType - 1,
                        }"
          @click="handleShootModeActive(i)"
        >
          {{ item.mode }}
        </li>
      </ul>
      <div class="dcdm-live_main_shoot_mode_slider">
        <div
          class="dcdm-live_main_shoot_mode_slider_rect"
          :style="{
                            transform: `translateX(${(cameraType>0 ? cameraType - 1 : 0)*100}%)`,
                        }"
        ></div>
      </div>
    </div>
    <div class="vector-layer-attr-container">
      <WOVectorLayerAttr
        ref="WOVectorLayerAttr"
      >
      </WOVectorLayerAttr>
    </div>
    <audio
      id="audioPlay"
      ref="audioPlay"
      src="../home-page/music/warning.mp3"
      muted="muted"
    ></audio>
    <span
      ref="audioBtn"
      @click="playAlarm"
    ></span>
    <!-- <div class="alarm-container"
      v-show="confirmedInfo.length"
    >
      <div 
        class="alarm-item"
        v-for="item in confirmedInfo"
        @click="goToNestLive(item)"
      >
        {{item.name}}--发现异常
      </div>
    </div> -->
  </div>
</template>
<script>
import Cesium from "../../pages/air-plan/components/earth-center";
import LayerOperation from "@/components/layer-operation";
import VideoPlayer from "@/pages/dispatch-center-desc/components/DispatchMain/DispatchMainCenterLive/videoCommon.vue";
import SensorPanel from "../dispatch-center-desc/components/DispatchMain/DispatchMainCenterLive/SensorPanel/index.vue";
import FireMonitor from './FireMonitor.vue'
import WOVectorLayerAttr from "../drone-live/woVectorLayerAttr.vue";
import { mapState , mapMutations} from "vuex";
const aircraftAry = [
  { name: "图传信号", key: "ptSignal" },
  { name: "遥控信号", key: "rcSignal" },
  { name: "电量", key: "batteryLevels" },
  { name: "卫星数量", key: "satelliteCount" },
  { name: "RTK状态", key: "rtkState" },
  { name: "RTK卫星数量", key: "rtkSatelliteCount" },
  { name: "云台角度", key: "aircraftPitch", unit: "°" },
  { name: "飞机朝向", key: "aircraftHeadDirection", unit: "°" },
  { name: "水平速度", key: "aircraftHSpeed", unit: "m/s" },
  { name: "垂直速度", key: "aircraftVSpeed", unit: "m/s" },
  { name: "高度", key: "aircraftAltitude", unit: "m" },
  { name: "距离", key: "distance", unit: "m" },
  { name: "推流状态", key: "isLiving" },
];

export default {
  name: "drone-live",
  components: {
    SensorPanel,
    Cesium,
    LayerOperation,
    VideoPlayer,
    FireMonitor,
    WOVectorLayerAttr,
  },
  watch:{
    cameraType(newVal){
      this.switchCLS(newVal);
    },
  },
  data() {
    return {
      megaphoneButtonShow:false,
      stickList: [
        {
          text: "虚拟摇杆"
        },
        {
          text: "定距飞行"
        },
        {
          text: "指点飞行"
        },
        {
          text: "一键悬停"
        }
      ],
      shootModeTransformWidth: 0,
      shootMode: [
        {
          mode: "可见光",
          active: true
        },
        {
          mode: "红外光",
          active: false
        },
      ],
      cameraType:1,
      cameraName:null,
      infraredCameraList:["Mavic 2 Enterprise Advanced", "Mavic 2 Enterprise Dual-Visual","Zenmuse H20T", "M300"],
      clsButtonState:{name:"切换红外", state:""},
      sensorPanelShow: false,
      sensorList:[
        {
          component:"Index",
          id:1,
          label: "喊话器"
        },
        {
          component:"NightlightSensoe",
          id:2,
          label: "夜航灯"
        },
        {
          component:"SearchlightSensor",
          id:3,
          label: "探照灯"
        },
        {
          id:4,
          label: "气体监测"
        },
      ],
      settingShow:false,
      status: 1,
      mold:1,
      drone: null,
      polyline: null,
      mapLats: {
        lat: 0,
        lon: 0,
        flying: 0
      },
      aircraftYaw: null,
      frontViewConfig: {
        map: "zero",
        drone: "second",
        AI:"third",
      },
      aircraftInfo: [],
      mapline: [],
      rotate: null,
      playerOptions: {},
      aiPlayOptions:{},
      pointList: [],
      pointListAlt: [],
      is3D: false,
      twoWeeksWeather: {},
      isLiving: false,
      // isAILiving:false,
      isDroneReload: false,
      taskId: null,
      flyToPositionAry: [],
      linkMsg: "",
      missionRecordId: null, // 任务进度ID
      appLocalRoute: null,
      refrashPlaneTimer: null,
      layerOperationStyle:{
        right:'calc(1% + 3.3rem)'
      },
      confirmedInfo:[
        // {deviceId:"DD0D1F2630E45F5C",name:"森林防火无人机2"}
      ],
      audioList:[],
      subType:0,
    };
  },
  computed:{
    ...mapState(["confirmedInfoAll"]),
    nestStatus(){
      if(this.drone){
        return this.drone.nestStatus
      }else{
        return 0
      }
    }
  },
  watch: {
    // mapLats: {
    //   handler: function(nextValue, prevValue) {
    //     if (prevValue.length && nextValue.length) {
    //       let nextFlying = nextValue[0].flying;
    //       let prevFlying = prevValue[0].flying;
    //       if (!prevFlying && nextFlying === 1) {
    //         this.drawAircraft();
    //         // setTimeout(() => {
    //         //   this.$refs.earth.drawDynamicLineAlt();
    //         // }, 1000);
    //       }
    //     }
    //   },
    //   deep: true
    // },
    // 通过无人机状态 控制 相机 切换按钮的显示
    nestStatus(newVal){
      if(newVal === -1){
        this.isLiving =false;
      }
    },
    appLocalRoute(){
      if(this.appLocalRoute == 1){
        this.performLocalAir()
      }
    },
    isLiving(nextValue) {
      if (nextValue) {
        this.handleReloadVideo();
      }else{
        this.isDroneReload = true;
      }
    },
    taskId(nextId, prevId) {
      // console.log('nextId, prevId: ', nextId, prevId);
      if (!prevId && nextId) {
        this.$refs.earth.hangxiandetail({
          taskType: this.taskType,
          id: this.taskId
        })
      }
      // else if( prevId && (nextId != prevId)){
      //   this.$refs.earth.removeAir(prevId);
      //   this.$refs.earth.removeRealTimeTrack();
      //   this.$refs.earth.hangxiandetail({
      //     taskType: this.taskType,
      //     id: this.taskId
      //   })
      // }
      // else if(!nextId){
      //   this.$refs.earth.removeRealTimeTrack();
      //   this.$refs.earth.removeAir(prevId);
      // }
    },
    flyToPositionAry(nextValue, prevValue) {
      if (nextValue.length && !prevValue.length) {
        setTimeout(()=>{
          this.$refs.earth.flyToPosition(nextValue, 2);
        },1000)
      }
    },
  },
  created() {
    const { data } = JSON.parse(sessionStorage.getItem("nest"));
    // console.log('=================',data);
    this.drone = { ...data, type: "drone" };
    this.playerOptions = {
      sources: [
        {
          src: this.drone.picSendUrl || this.drone.pullHttp,
          type: "video/x-flv"
        }
      ]
    };
    this.aiPlayOptions = {
      sources: [
        {
          // src: "http://139.159.204.196:18000/live/aifile.flv",
          src:this.drone.aiSendUrl || this.drone.aiPullHttp,
          type: "video/x-flv"
        }
      ]
    }
    this.initSocket();
    this.initWebSocket();
  },
  mounted() {
    const { lat, lon, deviceId, id } = this.drone;
    this.mapLats = [
      {
        lat,
        lon,
        id: deviceId,
        nestId: id,
        altitude: 0,
        flying: 1
      }
    ];
    this.drawAircraft();
    this.getMobileStationDescInfo(id);
    if(this.confirmedInfoAll && this.confirmedInfoAll.length){
      console.log("this.confirmedInfoAll in droneLive", this.confirmedInfoAll)
      // 过滤掉本终端的报警信息otherConfirmedInfo
      this.confirmedInfo = this.confirmedInfoAll.filter(item=>{
        return item.deviceId !== this.drone.deviceId;
      })
      this.setConfirmedInfo(this.confirmedInfo);
      if(this.confirmedInfo.length){
        this.$refs.audioBtn.click();
      }
    }
    this.initConfirmedInfoWS();
  },
  methods: {
    ...mapMutations(["setConfirmedInfo",]),
    // 传感器的ws连接
    initWebSocket() {
      this.sensorWs = new WebSocket(
        // `${this.wsProtocol}//${this.wsBaseUrl}ws/${localStorage.getItem("account")}/8/${this.nest.uuid}`
        `${this.wsProtocol}//${this.wsBaseUrl}ws/${localStorage.getItem("account")}/14/${this.drone.deviceId}`
      );
      this.sensorWs.onmessage = (e) => {
        let jsonData = JSON.parse(e.data);
        // console.log("传感器ws接收数据", jsonData);
        const { topic, param} = jsonData;
        if(topic == "SPEAKER_STATUS_ACCESSORY"){
          // 不同的消息 param 不同
          if(param.runningState && param.runningState!=="UNKNOWN"){
            this.megaphoneButtonShow=true;
          }
        }
        if(topic == "SPEAKER_OPERATE_CALLBACK"){
          if(param.isSuccess){
            if(param.PMessageType){
              let PMessageType = param.PMessageType;
              if(PMessageType===18005 && param.PMBody){
                let PMBody = param.PMBody;
                this.audioList = [];
                PMBody.forEach(audio=>{
                  if(!this.audioList.includes(audio)){
                    // 不包含
                    this.audioList.push(
                      {
                        fileName:audio.fileName,
                        fileStatus:audio.fileStatus,
                        isPlay:audio.isPlay,
                        type:audio.type,
                      }
                    )
                  }
                })
                this.$message.success("从喊话器中获取音频列表");
              }
              if(PMessageType===18004){
                this.$message.success("重置喊话器成功");
              }      
              if(PMessageType===18006){
                this.$message.success("喊话器开始播放音频");
              }
              if(PMessageType===18008){
                this.$message.success("停止播放音频成功");
              }
              if(PMessageType===18009){

                this.$message.success("删除音频音频成功");
              }
              if(PMessageType===18010){
                this.$message.success("设置/取消重复播放成功");
              }
              if(PMessageType===18011){
                this.$message.success("调整音量大小成功");
              }
              if(PMessageType===18012){
                this.$message.success("音频重命名成功");
              }
              if(PMessageType===18013){
                this.$message.success("音频推送到喊话器成功");
              }
              if(PMessageType===18001){
                const { param : {PMessageType, isSuccess} } = jsonData;
                if(PMessageType && isSuccess){
                  this.subType = PMessageType;
                }
              }
              if(PMessageType===18002){
                if(param.PMBody.isLocalStopRealAudio){
                  this.$message.success("实时喊话结束，飞控端已停止喊话");
                  this.subType = PMessageType;
                  // console.log(this.$refs.sensorPanel.$refs.audio.$refs.record);
                  // this.$refs.sensorPanel.$refs.audio.$refs.record.stop();
                }else{
                  this.$message.success("实时喊话结束")
                }
                const { param : {PMessageType, isSuccess} } = jsonData;
                if(PMessageType && isSuccess){
                  this.subType = PMessageType;
                }
              }
            }
          }else{
            if(param.error && param.error!==''){
              if(param.PMessageType===18002){
                console.log("跳过此报错");
              }else{
                this.$message.error(param.error, "请重置喊话器");
              }
            }
          }
        }
      }
    },
    initConfirmedInfoWS(){
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      this.socket = new WebSocket(
        `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/5/12345`
      );
      this.socket.onopen = () => {};
      this.socket.onmessage = (e) => {
        let rData = JSON.parse(e.data);
        if(rData.topic==="REAL_TIME_CONFIRM_AI_STREAM_INFO"){
          rData.param.list.forEach(item=>{
            if(item.deviceId!==this.drone.deviceId){
              this.confirmedInfo.push(rData.param.list[0]);
              this.$refs.audioBtn.click();
            }
          })
          
        }
      };
      this.socket.onerror = () => {
        this.initSocket();
      };
      this.socket.onclose = () => {
        this.deviceAlarmList = [];
      };
    },
    handleAttrBoxShow(){
      this.$refs.WOVectorLayerAttr.openOSMLayerAttrBoxShow();
    },
    handleLayerInfoBox(data){
      this.$refs.WOVectorLayerAttr.setData(data);
    },
    /**
     * 获取无人机相机信息（无人机信息）
     */
    getMobileStationDescInfo(id){
      this.$get(`/sysApp/getSysApp/${id}`).then(res=>{
        if(res.code=== 20000){
          const data = res.param && res.param.sysAppEntity;
          this.cameraName = data.cameraName;
        }
      })
      .catch(err=>{
        console.log("drone-live 获取无人机信息失败," ,err)
      })
    },
    /**
     * 切换相机，cameraType=1可见光和cameraType=2红外互相切换
     */
    handleShootModeActive(index){
      // this.shootModeTransformWidth = index * 100;
      // this.shootMode = this.shootMode.map((item, i) => ({
      //   ...item,
      //   active: i === index
      // }));
      // if(index===0) {
      //   // 切换到红外
      //   this.cameraType = 1;
      //   this.switchCLS();
      // } else {
      //   this.cameraType = 2;
      //   this.switchCLS();
      // }
      if(index === this.cameraType-1){
        return 
      }else{
        this.cameraType = index + 1;
        this.switchCLS(index + 1);
      }
      
    },
    addFireOrSmoke(info){
      let pos = [info.lng, info.lat]
      if(info && info.type){
        info.type=="fire" ? this.$refs.earth.createFire2(pos) : this.$refs.earth.createSmoke(pos);
      } 
    },
    handleSensorList(value) {
      console.log("handleSensorList")
      this.sensorList = value;
    },
    handleCloseSensorPanel() {
      this.sensorPanelShow = false;
    },
    handleSensorPanelShow() {
      this.sensorPanelShow = !this.sensorPanelShow;
    },
    handleSettingShow(){
      console.log("handleSettingShow");
      this.settingShow=!this.settingShow;
    },
    initSocket() {
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      this.socket = new WebSocket(
        `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/6/${this.drone.deviceId}`
      );
      this.socket.onopen = () => {
        // this.socket.send(JSON.stringify({ test: 12345 }));
      };

      this.socket.onmessage = e => {
        const {
          topic,
          param: { aircraftMsg, taskType, taskId, appLocalRoute, missionId, missionRecordId} = {
            aircraftMsg: "",
            taskType: "",
            taskId: "",
            appLocalRoute: "",
            missionRecordId: "",
            missionId: ""
          }
        } = JSON.parse(e.data);

        if (topic === "MOBILE_APP_OFF_LINE") {
          this.linkMsg = "连接丢失，请在APP重新选择调度模式";
        }

        if (topic === "APP_START_MISSION_RES") {
          this.$refs.earth.removeAir(this.taskId);
          this.$refs.earth.removeAir(this.drone.id);
          this.$refs.earth.removeRealTimeTrack();
          this.taskId = null
          this.missionRecordsId = null
          if (appLocalRoute === 1) {
            // 移动终端本地航线
            this.performLocalAir()
          }
        }
        if (topic === "APP_FINISH_MISSION_RES") {
        }

        if (topic === "APP_AIRCRAFT_MSG_DTO") {
          this.linkMsg = "";
          this.cameraType = aircraftMsg.cameraType;
          if (aircraftMsg.lng && aircraftMsg.lat) {
            this.flyToPositionAry = [aircraftMsg.lng, aircraftMsg.lat];
            // 无人机位置变化再更新轨迹
            // if(this.mapLats[0].lat !== aircraftMsg.lat || this.mapLats[0].lon !== aircraftMsg.lng || this.mapLats[0].altitude !== aircraftMsg.alt){
              this.mapLats = [
                {
                  lat: aircraftMsg.lat || 23.148258,
                  lon: aircraftMsg.lng || 113.302885,
                  altitude: aircraftMsg.alt,
                  id: this.drone.deviceId,
                  uuid: this.drone.deviceId,
                  nestId: this.drone.id,
                  flying: 1,
                  missionRecordsId: this.missionRecordsId,
                  isApp: true
                }
              ];
              if(this.refrashPlaneTimer) return
              this.refrashPlaneTimer = setTimeout(() => {
                this.$refs.earth.refrashPlane(
                  this.mapLats,
                  aircraftMsg.aircraftYaw
                );
                this.refrashPlaneTimer = null
              }, 100);
            // }
          }

          this.aircraftYaw = aircraftMsg.aircraftYaw;

          this.isLiving = aircraftMsg.isLiving;

          let liveMap = {
            true: "推流中",
            false: "未推流"
          };
          this.aircraftInfo = aircraftAry.map(item => {
            let value =
              item.key === "aircraftAltitude" ||
              item.key === "distance" ||
              item.key === "aircraftHSpeed" ||
              item.key === "aircraftVSpeed" ||
              item.key === "aircraftPitch"
                ? aircraftMsg[item.key].toFixed(1)
                : item.key === "isLiving"
                ? liveMap[aircraftMsg[item.key]]
                : aircraftMsg[item.key];
            return {
              ...item,
              name: item.name,
              value
            };
          });
        }

        if (topic === 'APP_CURRENT_TASK_INFO' ){
          if(appLocalRoute == 0){
            this.appLocalRoute = 0
            this.missionRecordsId = missionRecordId
            this.taskType = taskType
            this.taskId = taskId
          }else{
            this.appLocalRoute = 1
          }
        }
      };

      this.socket.onerror = () => {
        this.initSocket();
      };
    },
    // 执行移动终端本地航线
    performLocalAir(){
      this.$get(`/sysApp/get/app/local/route/${this.drone.id}`).then(
        ({ code, param }) => {
          if (code === 20000) {
            const { appLocalRoute } = param;
            let tempAppLocalRoute = appLocalRoute.map(item => [
              item.lng,
              item.lat,
              item.alt
            ]);
            this.$refs.earth.drawAir(
              this.drone.id,
              tempAppLocalRoute.flat()
            );
          }
        }
      );
    },
    /**
     * 切换相机类型， 
     * @param : 1-可见光， 2-红外光
     */
    async switchCLS(type) {
      console.log("SwitchCLS")
      let form = new FormData();
      form.append("appId", this.drone.id);
      form.append("cameraType", type);
      const { code, msg } = await this.$post(
        "/sysApp/set/app/camera/type",
        form,
        { "content-type": "application/x-www-form-urlencoded" }
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }
      // this.$message.success(msg);
      this.$message({
        message:msg,
        type:"success",
        duration:500,
      })
    },
    async handelStartLive(isLiving = true) {
      let form = new FormData();
      form.append("appId", this.drone.id);
      form.append("enable", isLiving);
      // form.append("cameraType", this.cameraType);
      const { code, msg } = await this.$post(
        "/sysApp/set/app/push/stream",
        form,
        { "content-type": "application/x-www-form-urlencoded" }
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }
      // this.$message.success(msg);
      this.$message({
        message:msg,
        type:"success",
        duration:500
      })
      this.isLiving = true;
    },

    handleReloadVideo() {
      this.isDroneReload = true;
      this.$nextTick(() => {
        this.isDroneReload = false;
      });
    },
    handleReloadAIVideo() {
      this.isDroneReload = true;
      this.$nextTick(() => {
        this.isDroneReload = false;
      });
    },
    changeLayout(type) {
      const tempType = type === "drone" ? "map" : "drone";
      this.frontViewConfig = {
        [type]: "zero",
        [tempType]: "second",
        "AI":"third",
      };
    },
    changeAILayout(type) {
      const tempType = type === "AI" ? "map" : "AI";
      this.frontViewConfig = {
        [type]: "zero",
        [tempType]: "third",
        "drone" : "second",
      };
    },
    goBack() {
      this.$router.go(-1);
    },
    locate() {
      this.$refs.earth.flyToPosition(this.flyToPositionAry, 2);
    },
    drawAircraft() {
      setTimeout(() => {
        this.$refs.earth.drawAircraft(this.mapLats);
      }, 1000);
    },
    viewFullScreen(event) {
      let el = event.path[1];
      if (this.status === 1) {
        if (el.requestFullscreen) {
          el.requestFullscreen();
        } else if (el.mozRequestFullScreen) {
          el.mozRequestFullScreen();
        } else if (el.msRequestFullscreen) {
          el.msRequestFullscreen();
        } else if (el.webkitRequestFullscreen) {
          el.webkitRequestFullScreen();
        }
        this.status = 2;
      } else if (this.status === 2) {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.msExitFullscreen) {
          document.msExitFullscreen();
        } else if (document.mozCancelFullScreen) {
          document.mozCancelFullScreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
        this.status = 1;
      }
    },
    handelTransformDimension(is3D) {
      this.is3D = is3D;
      this.$refs.earth.changeSceneMode(is3D);
      this.$refs.earth.removeDynamicLineEntities();
      // if (this.is3D) {
      //   this.$refs.earth.drawDynamicLineAlt();
      // } else {
      //   this.$refs.earth.drawDynamicLine();
      // }
    },
    handlePreloadModal(checkedNodes) {
      // console.log("handlePreloadModal in drone live")
      const { id, type, route, layerRange, geometricError } = checkedNodes;
      if (type === 0) {
        const range = layerRange ? JSON.parse(layerRange) : null;
        this.$refs.earth.orthophoto(route, id, range);
      }

      if (type === 1) {
        this.$refs.earth.initTerrain(route);
      }

      if (type === 2) {
        this.$refs.earth.addModel(
          {
            modelDirPath: route,
            maximumScreenSpaceError: geometricError,
            modelExtraParam: 0
          },
          id
        );
      }

      if (type == 3) {
        if (checkedNodes.nestInfo == null) {
          this.hangxiandetail(checkedNodes);
        }
      }

      if (type == 4) {
        if (route.substr(route.length - 4, 4) == "json") {
          this.$refs.earth.toggleTubeJson(id, name);
        } else {
          this.$refs.earth.toggleKml(id, route);
        }
      }
    },
    hangxiandetail(item) {
      if (item.taskType == 3 || item.taskType == 0 || item.taskType == 5) {
        this.$get(`/task/find/task/details/${item.id}`).then(res => {
          if (res.code != 20000) {
            // this.msgWarning(res.msg);
          } else {
            let taskDetails = res.param.taskDetailsDto;
            this.airrouteInfo = taskDetails.airLineMap;
            if (this.airrouteInfo.length == 0) {
              console.log("no airroute");
              return;
            }
            for (let key in this.airrouteInfo) {
              this.handleAirroute(
                this.airrouteInfo[key],
                taskDetails.airLineType,
                item.id
              );
            }
          }
        });
      } else if (item.taskType == 1 || item.taskType == 2) {
        this.choosePanoramaTask(item.id);
      } else if (item.taskType == 4) {
        this.chooseDynamicTask(item.id);
      } else if (item.taskType == 6 || item.taskType == 7) {
        // 正射、倾斜
        this.chooseUnifyTask(item.id);
      } else if (item.taskType == 10) {
        // 变电站
        this.chooseSubstationTask(item);
      }
    },
    async chooseUnifyTask(id) {
      console.log("chooseUnifyTask", id);
      const { code, param, msg } = await this.$get(
        `task/find/unify/task/detail/${id}`
      );
      if (code === 20000) {
        const { unifyTaskDto } = param;
        // this.$emit('handleUnifyTask', unifyTaskDto);
        this.handleUnitfyTask(id, unifyTaskDto);
      } else {
        this.msgError(msg);
      }
    },
    handleUnitfyTask(id, param) {
      console.log(id, param);
      if (param.taskType == 7) {
        this.showModeChange = true;
        this.planMode = 1;
        this.airInfo = param.multiMissionExtraList[0];
        const {
          mapConfigs: { points }
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points[0].forEach(item => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });

        this.$refs.earth.drawAir(id, info);

        this.airInfoList = param.multiMissionExtraList;
        this.pointsList = points;
      } else {
        this.showModeChange = false;
        this.airInfo = {
          pointCount: param.pointCount,
          predictMiles: param.predictMiles || 0,
          predictFlyTime: param.predictFlyTime,
          photoCount: param.photoCount
        };
        const {
          mapConfigs: { points }
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points[0].forEach(item => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });

        this.$refs.earth.drawAir(id, info);
      }
    },
    chooseSubstationTask(item) {
      const SUB_LOCAL = 0,
        SUB_DYNAMIC = 1;
      if (item.subType === SUB_LOCAL) {
        this.choosePointTask(item.id);
      } else if (item.subType === SUB_DYNAMIC) {
        this.chooseDynamicTask(item.id);
      }
    },
    async choosePanoramaTask(id) {
      // this.currentTask = id;
      const { code, param, msg } = await this.$get(
        `task/find/unify/task/detail/${id}`
      );
      if (code === 20000) {
        const { unifyTaskDto } = param;
        this.handlePanoramaTask(id, unifyTaskDto);
      } else {
        this.$message.error(msg);
      }
    },
    chooseDynamicTask(id) {
      this.$get(`task/find/unify/task/detail/${id}`).then(res => {
        console.log(res);
        if (res.code == 20000) {
          const { unifyTaskDto } = res.param;
          let airInfo = {
            pointCount: unifyTaskDto.pointCount,
            predictMiles: unifyTaskDto.predictMiles,
            predictFlyTime: unifyTaskDto.predictFlyTime,
            photoCount: unifyTaskDto.photoCount
          };
          this.$emit("airInfo", airInfo);
          let unifyAirLineJson = JSON.parse(unifyTaskDto.unifyAirLineJson);
          let airPointList = [];
          unifyAirLineJson.forEach(item => {
            airPointList.push(
              item.aircraftLocationLongitude,
              item.aircraftLocationLatitude,
              item.aircraftLocationAltitude
            );
          });
          this.$emit("airrouteInfo", airPointList);
        } else {
          this.msgError(res.msg);
        }
      });
    },
    handlePanoramaTask(id, param) {
      if (param) {
        this.airInfo = {
          pointCount: param.pointCount,
          predictMiles: param.predictMiles || 0,
          predictFlyTime: param.predictFlyTime,
          photoCount: param.photoCount
        };
        const {
          mapConfigs: { points }
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points.forEach(item => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.$refs.earth.drawAir(id, info);
      }
    },
    handleAirroute(airrouteInfo, airLineType, id) {
      let fromatData = [],
        airPointList = [];
      let airData =
        typeof airrouteInfo === "string"
          ? eval("(" + airrouteInfo + ")")
          : airrouteInfo;
      if (airLineType == 3) {
        airData.forEach(item => {
          airPointList.push(
            item.wayPointLongitude,
            item.wayPointLatitude,
            item.wayPointAltitude
          );
        });
      } else {
        airData.forEach(item => {
          airPointList.push(
            item.aircraftLocationLongitude,
            item.aircraftLocationLatitude,
            item.aircraftLocationAltitude
          );
        });
      }
      // this.positonList.push(id, airPointList);
      this.$refs.earth.drawAir(id, airPointList);
    },
    handelFlytoEntity(id, type) {
      this.$refs.earth.flyToEntity(id, 2, type);
    },
    handleOtherTypeFlytoPosition(positionOrId) {
      //   if (typeof positionOrId === "object") {
      //     this.$refs.earth.flyToPsition(positionOrId, 2);
      //   } else {
      //     // this.nestList.forEach(item => {
      //     //     if (item.nestId === positionOrId) {
      //     //         let position = [item.lon, item.lat, 1000];
      //     //     }
      //     // });
      //     // this.$refs.earth.flyToPsition(position, 2);
      //   }
    },
    handleRemoveAir(id) {
      this.$refs.earth.removeAir(id);
    },
    handleDelEntities(id, type) {
      this.$refs.earth.delentities(id, type);
    },
    // 冬奥会方法
    handleOpen(key, keyPath) {
      console.log("subMenu open")
      console.log(key, keyPath);
    },
    handleClose(key, keyPath) {
      console.log("subMenu close")
      console.log(key, keyPath);
    },
    handleOSMMethodSelect(index, indexPath){
      console.log(index, indexPath);
      switch (index) {
        case '1-1':
          this.intersectAnalysis();
          break;
      
        default:
          break;
      }
    },
    intersectAnalysis(){
      //获取图层
      this.$refs.earth.OWGAnalysis(114);
      //TODO: 检查方框?
    },
    handleOSMToolButton(){
      console.log("OSMToolButton", this.isCollapse);
      this.isCollapse =!this.isCollapse;
    },
    // 播放警报声音
    playAlarm() {
      if (this.isPlayAlarm) {
        return;
      }
      console.log("playAlarm");
      let player = this.$refs.audioPlay;
      player.play();
      this.isPlayAlarm = true;
      player.muted = false;
      player.onended = function() {
        player.play();
      };
    },
    // 停止警报声音
    stopAlarm() {
      this.isPlayAlarm = false;
      let player = this.$refs.audioPlay;
      player.pause();
    },

  },
  beforeDestroy() {
    localStorage.setItem(this.drone.deviceId, JSON.stringify(this.pointList));
    localStorage.setItem(
      this.drone.deviceId + "Alt",
      JSON.stringify(this.pointListAlt)
    );
    localStorage.removeItem(this.drone.id);
    // this.handelStartLive(false);
    this.socket && this.socket.close();
    // this.droneVideo && this.droneVideo.destroy();
    this.setConfirmedInfo(this.confirmedInfo);
  }
};
</script>

<style lang="scss" scoped>
/deep/.el-message-box__message p {
  color: white;
}

/deep/.icon {
  position: relative;
  left: 0.1rem;
  top: 0.1rem;
  transform: rotate(180deg);
}
/deep/.leaflet-bottom {
  display: none;
}
/deep/.leaflet-left {
  display: none;
}

.drone-live {
  .go-back {
    position: absolute;
    display: inline-block;
    width: 0.46rem;
    left: 0.16rem;
    top: 0.8rem;
    text-align: right;
    font-size: 0.14rem;
    font-weight: 300;
    @include fontColor("mainColor");
    z-index: 888;
    cursor: pointer;
    &:hover {
      font-weight: bold;
      &::before {
        @include borderSolidLeft(0.02rem, "mainColor");
        @include borderSolidTop(0.02rem, "mainColor");
      }
    }
    &::before {
      content: "";
      position: absolute;
      left: 0.02rem;
      top: 0.05rem;
      width: 0.08rem;
      height: 0.08rem;
      @include borderSolidLeft(0.01rem, "mainColor");
      @include borderSolidTop(0.01rem, "mainColor");
      transform: rotate(-45deg);
    }
  }

  .tool-btn {
    position: absolute;
    top: 0.8rem;
    right: 0.16rem;
    display: flex;
    height: 0.32rem;
    width: 0.32rem;
    margin: 0 0.08rem;
    cursor: pointer;
    &:hover {
      border-radius: 50%;
      @include backgroundColor("op2MainColor");
    }
    > img {
      width: 0.32rem;
      height: 0.32rem;
      margin: auto;
    }
  }
  .td-map-box {
    overflow: hidden;
  }
  .zero-box {
    position: absolute;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    background: #051d28;
    .live_text {
      display: none;
    }
  }

  .second-box {
    width: 3.2rem;
    height: 1.8rem;
    position: absolute;
    right: 1.2%;
    bottom: 2.0rem;
    background: #051d28;
    z-index: 402;
    cursor: pointer;
    overflow: hidden;
  }
  .third-box {
    width: 3.2rem;
    height: 1.8rem;
    position: absolute;
    right: 1.2%;
    bottom: 0.1rem;
    background: #051d28;
    z-index: 402;
    cursor: pointer;
    overflow: hidden;
  }

  .drone-info {
    position: absolute;
    top: 1.5rem;
    left: 0.4rem;
    width: 2.4rem;
    z-index: 898;
    background:rgba(5,51,71,.4);
    padding:.2rem;
    .drone-title {
      height: 0.24rem;
      line-height: 0.24rem;
      padding-left: 0.08rem;
      @include backgroundColor("mainColor");
    }
    .drone-content {
      // @include backgroundColor("op4MainColor");
      
      margin-top: 0.19rem;
      color: #fff;
      .drone-header {
        margin-bottom: 0.15rem;
        font-size: 0.18rem;
        font-weight: normal;
      }
      .drone-main {
        width: 100%;
        display: flex;
        justify-content: space-between;
        flex-wrap: wrap;
        .drone-main-info {
          width: 50%;
          margin-bottom: 0.23rem;
          div:first-child {
            margin-bottom: 0.02rem;
          }
          .value {
            font-size: 0.18rem;
          }
        }
      }
    }
  }

  .drone-live {
    position: absolute;
    // z-index: 889;
    .live-text {
      position: absolute;
      top: 0.1rem;
      left: 0.1rem;
      font-size: 0.16rem;
      color: #fff;
      z-index:999;
    }
    .live-refresh {
      position: absolute;
      top: 0.09rem;
      right: 0.09rem;
      font-size: 0.18rem;
      @include fontColor("mainColor");
      cursor: pointer;
    }
    .is_not_living {
      display: flex;
      flex-direction: column;
      align-items: center;
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%,-36%);
      color: rgba(255, 255, 255, 0.6);
      font-size: .14rem;
      z-index: 888;
      .live_text{
        display: flex;
        align-items: center;
        margin-bottom: .16rem;
        img{
          margin-right: .08rem;
        }
      }
      .start-live{
        width: .88rem;
        height: .32rem;
        line-height: 1;
        padding: 0;
        background-color: transparent;
        @include borderSolid(1px, "op9MainColor");
        @include fontColor("mainColor");
        &:hover{
          @include borderSolid(1px, "mainColor");
        }
        &:active{
          @include borderSolid(1px, "op6MainColor");
        }
      }
    }

    .change-layer-box-b {
      position: fixed;
      right: 0.3rem;
      bottom: 0.76rem;
      width: 0.4rem;
      display: flex;
      border-radius: 4px;
      align-items: center;
      z-index: 9999;
      cursor: pointer;
      @include borderSolid(1px, "op5MainColor");
      color: rgba(255, 255, 255, 0.8);

      justify-content: center;
      height: 0.4rem;
      background: rgba(0, 0, 0, 0.6);
    }
    .change-layer-box-c {
      position: fixed;
      right: 0.3rem;
      bottom: 1.32rem;
      width: 0.4rem;
      color: rgba(255, 255, 255, 0.8);
      display: flex;
      border-radius: 4px;
      align-items: center;
      z-index: 9999;

      justify-content: center;
      @include borderSolid(1px, "op5MainColor");
      cursor: pointer;
      height: 0.4rem;
      background: rgba(5, 29, 40, 0.8);
    }
  }
  .megaphone-button{
    position: absolute;
    bottom: 0.3rem;
    right: 49%;
    margin: auto;
    display: flex;
    align-items:center;
    color: #1296db;
    background-color: rgba(5, 29, 40, 0.8);
    padding: 0.03rem 0.08rem 0.03rem 0.08rem;
    border: dashed 1px rgba(255, 255, 255, 0.6);
    border-radius:4px;
    img {
      width: 00.15rem;
      margin-right:0.1rem;
      border: dashed 1px rgba(255, 255, 255, 0.6);
    }
  }
  .dcdm-live_main_shoot_mode {
    position: absolute;
    top: 0.8rem;
    left: 50%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 1.5rem;
    height: 0.25rem;
    margin-left: -1.04rem;
    padding: 0.04rem;
    border-radius: 0.16rem;
    background: rgba(5, 29, 40, 0.8);
    z-index: 300;
    cursor: pointer;
    &_wrap {
      display: flex;
      width: 100%;
      color: #fff;
      li {
        flex: 1;
        text-align: center;
        font-size: 0.14rem;
        z-index: 1;
      }
      &_active {
        transition: color 0.4s ease-in-out;
        color: #051d28;
      }
    }
    &_slider {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      padding: 0.04rem;
      &_rect {
        width: 50%;
        height: 0.24rem;
        line-height: 0.24rem;
        border-radius: 0.12rem;
        @include backgroundColor("mainColor");
        transition: transform 0.4s ease-in-out;
      }
    }
  }
  .vector-layer-attr-container{
    position: absolute;
    left: 18%;
    top:10%;
  }
  .alarm-container{
    position:absolute;
    top: 0.68rem;
    // height: calc(100% - 0.2rem);
    right:3.8rem;
    width:2.3rem;
    animation: fade 600ms infinite;
    -webkit-animation: fade 600ms infinite;
    .alarm-item{
      height:0.5rem;
      background-image:url('./image/fire-alarm-bg.png');
      background-size: 100% 100%;
      margin-top:0.1rem;
      text-align:center;
      line-height: 0.5rem;
      font-size: 0.5vw; 
      white-space:nowrap;
      cursor:pointer;
      color:white;
    }
  }
}

</style>