<template>
  <div class="nestControl">
    <div class="titleSwith">
      <span>{{nestInfo.nestName}}</span>
      <img
        :src="require('../../img/' + $store.state.themes + '/exit.svg')"
        alt=""
        @click="exitNestControl"
      />
    </div>
    <div class="controlMain">
      <!-- 基站状态信息展示 -->
      <NestStatusLink 
        class="nestStatueLink"
        :stationLinkStatusMap="stationLinkStatusMap"
        :nestAircraftInfoDto="nestAircraftInfoDto"
        :nestInfo="nestInfo"
      ></NestStatusLink>
      <div class="videoBox">
        <div class="change">
          <div class="changeBox" @click="changeVideo('chaonei')" :class="{'active':videoActive == 'chaonei'}" v-if="!noHasInnerVideo">巢内监控</div>
          <div class="changeBox" @click="changeVideo('tuchuan')" :class="{'active':videoActive == 'tuchuan'}">飞行图传</div>
        </div>
        <div class="video" v-if="videoActive == 'chaonei' || videoActive == 'tuchuan'">
          <FlvVideo
            v-if="nestInfo.innerVideoUrl && !noHasInnerVideo && videoActive == 'chaonei'"
            :videoUrl="nestInfo.innerVideoUrl"
          ></FlvVideo>
          <FlvVideo
            v-if="nestInfo.picTranUrl && videoActive == 'tuchuan'"
            :videoUrl="nestInfo.picTranUrl"
          ></FlvVideo>
        </div>
      </div>
      <div class="taskTabChange">
        <div class="taskList" @click="taskTabChange('taskList')" :class="{'active':activeModal == 'taskList'}">任务列表</div>
        <div class="flyInfo" @click="taskTabChange('flyInfo')" :class="{'active':activeModal == 'flyInfo'}">飞行信息</div>
      </div>
      <TaskList 
        ref="taskList"
        v-show="activeModal == 'taskList'"
        :nestAircraftInfoDto="nestAircraftInfoDto"
        :nestInfo="nestInfo"
        @handle-perform-task="handlePerformTask"
        @handleGainDataMode="handleGainDataMode"
        @handleGainVideoMode="handleGainVideoMode"
        @drawSelectTaskPoint="drawSelectTaskPoint"
      ></TaskList>
      <div class="taskExecuting" v-if="activeModal == 'flyInfo'">
        <TaskInfo
          :selectedTaskList="selectedTaskList"
          :taskCurrentIndex="taskCurrentIndex"
          :flyTotalTime="flyTotalTime"
          :curSelectedTask="curSelectedTask"
          :missionProgressList="missionProgressList"
        ></TaskInfo>
        <DroneInfo
          :nestAircraftInfoDto="nestAircraftInfoDto"
          :droneDynamicState="
                nestAircraftInfoDto.aircraftInfoDto || {}
            "
        ></DroneInfo>
        <DroneControl
          :nestInfo="nestInfo"
          @handle-clound-contrl="handleCloundContrl"
        ></DroneControl>
      </div>
      <DispatchFlyCheck
        v-if="isShowFlyCheck"
        :flyCheck="startBeforeCheck"
        :flightStrategy="flightStrategy"
        :gainDataMode="gainDataMode"
        :batchTaskCountDown="batchTaskCountDown"
        @handle-recheck-status="handleReCheckStatus"
        @handle-cancel-fly="handelCancelFly"
        @handle-continue-fly="handleContinueFly"
        @handle-radio-change="(label) => flightStrategy = label"
        @handle-gain-data-mode-radio-change="(label) => gainDataMode = label"
      />
    </div>
    <div class="bottomSwith">
      <img
        :src="
          require('../../img/' + $store.state.themes + '/bottom_btn_close.png')
        "
        alt=""
        class="img"
        v-if="isFull"
      />
      <img
        :src="
          require('../../img/' + $store.state.themes + '/bottom_btn_open.png')
        "
        alt=""
        class="img"
        v-if="!isFull"
      />
    </div>
    <CloudPlatform
      v-if="cloundContrl"
      class="cloudPlatform"
      :nestId="nestInfo.id"
      :nestUuid="nestInfo.uuid"
      :nestType="nestInfo.nestType"
      :gimbalYaw="nestAircraftInfoDto.nestInfoDto.gimbalYaw"
      :gimbalPitch="nestAircraftInfoDto.nestInfoDto.gimbalPitch"
      @handle-close-cloud-platform="cloundContrl = !cloundContrl"
      @handle-cloud-platform-shoot="handleCloudPlatformShoot"
    />
  </div>
</template>

<script>
import NestStatusLink from "../../../dispatch-center-desc/components/DispatchMain/DispatchMainLeftInfo/DispatchMainLeftInfoStatusLink.vue";
import TaskList from './components/taskList.vue'
import TaskInfo from './components/taskInfo.vue'
import DroneInfo from './components/droneInfo.vue'
import DroneControl from './components/droneControl.vue'
import DispatchFlyCheck from '../../../dispatch-center-desc/components/DispatchFlyCheck'
import CloudPlatform from "@/components/cloud-platform/new-index.vue";
import FlvVideo from '@/components/common/flvJs.vue'
import { Socket } from "../../../dispatch-center-desc/unit/socket";
import { stationLinkStatusMap } from '../../../dispatch-center-desc/unit/map'
import { NestHttp, MissionHttp, OtherHttp } from '../../../dispatch-center-desc/unit/http'
import {
  Topic,
  StartBeforeCheck,
  SocketType,
  AirLineType,
} from "../../../dispatch-center-desc/unit/enum";
export default {
  props:{
    nestInfo:{
      type:Object,
      default(){
        return {}
      }
    }
  },  
  data() {
    return {
      videoActive:'chaonei',
      isFull: true,
      nestStatus:[],
      nestAircraftInfoDto:{
        nestInfoDto: {},
        aircraftInfoDto: {}
      },
      nestServerLinkedState:{},
      fixDebugPanel:{},
      isShowMissionOpearte:'',
      stationLinkStatusMap,
      cpsPercentage:0,
      sdPercentage:0,
      timer:null,
      nestInfoSocket:null,
      taskInfoSocket:null,
      nestExecutingStateSocket:null,
      isShowFlyCheck:false,
      startBeforeCheck: {
        nest: {
            status: null,
            msg: "正在检查"
        },
        weather: {
            status: null,
            msg: "正在检查"
        },
        battery: {
          status: null,
          msg: "正在检查"
        }
      },
      flightStrategy:0,
      gainDataMode:2,
      gainVideoMode:1,
      batchTaskCountDown: 0,
      singleMissionId:null,
      isPerformTask:true,
      selectedTaskList:[],
      taskCurrentIndex:0,
      flyTotalTime:0,
      missionProgressList:[],
      waitPerformTask:{},
      cloundContrl:false,
      noHasInnerVideoList:[1,3,4,5],
      noHasInnerVideo:false,
      activeModal:'taskList'
    };
  },
  created() {
    console.log('nestInfo',this.nestInfo);
    const { uuid, nestType } = this.nestInfo;
    this.noHasInnerVideo = this.noHasInnerVideoList.indexOf(nestType) != -1
    if(this.noHasInnerVideo){
      this.videoActive = 'tuchuan'
    }
    this.nestInfoSocket = this.getSocketNestInfo(uuid);
    this.taskInfoSocket = this.getSocketTaskInfo(uuid);
    // this.nestExecutingStateSocket = this.getSocketNestExecutingState(uuid);
  },
  mounted(){
    // this.getRemainSpace();
    // this.timer = setInterval(() => {
    //   this.getRemainSpace();
    // }, 1000 * 60 * 3);
  },
  computed:{
    computedLinkState() {
      const {
        nestInfoDto: { aircraftConnected, rcConnected, airSdMemoryUseRate, cpsMemoryUseRate } = {}
      } = this.nestAircraftInfoDto;

      const { mqttServerConnected, nestConnected } = this.nestServerLinkedState;

      return {
        aircraftConnected,
        rcConnected,
        airSdMemoryUseRate,
        cpsMemoryUseRate,
        mqttServerConnected,
        nestConnected
      };
    },
    curSelectedTask() {
      return this.selectedTaskList.length ? this.selectedTaskList[0] : {};
    },
  },
  watch: {
    async computedLinkState(nextValue) {
      const linkStatusUpdateValue = {
        ...nextValue,
      };
      this.stationLinkStatusMap = this.stationLinkStatusMap.map(item => ({
        ...item,
        value: linkStatusUpdateValue[item.key] || 0
      }));
    },
    isShowFlyCheck(nextValue) {
      if (nextValue) {
          this.handleMissionTestTaskBeforeCheck();
      }
    },
    selectedTaskList(nextValue) {
      if (nextValue.length) {
        // 获取 状态不等于2 的数组
        /**
         * 任务状态
         * 0 -> 未执行
         * 1 -> 执行中
         * 2 -> 执行完成
         * 3 -> 取消执行
         * 4 -> 执行异常
         */
        let filterTaskStateCompletedAry = nextValue.filter(
          item => item.taskState !== 2
        );
        this.missionProgressList = filterTaskStateCompletedAry.length
          ? filterTaskStateCompletedAry[0].missionProgressDtoList
          : nextValue[nextValue.length - 1].missionProgressDtoList;

        // console.log('this.missionProgressList: ', this.missionProgressList);
        if (nextValue.length === 1 && this.missionProgressList.length === 1) {
          this.selectedMissionId = this.missionProgressList[0].missionId;
        }
      }
    },
  },
  methods: {    
    taskTabChange(value){
      this.activeModal = value
    },
    drawSelectTaskPoint(value){
      this.$emit('drawSelectTaskPoint',value)
    },
    changeVideo(value){
      if(this.videoActive == value) return
      this.videoActive = ''
      this.$nextTick(()=>{
        this.videoActive = value
      })
    },
    handleCloundContrl(){
      this.cloundContrl = true
    },
    async handleCloudPlatformShoot() {
      const { id: nestId } = this.nestInfo;
      const [err, { code, msg }] = await OtherHttp.nestStartPhotograph(nestId);

      if (err || code !== 20000) {
        console.error(err);
        return this.$message.error(msg);
      }

      this.$message.success(msg);
    },
    handleSelectCheckedTask(selectedTaskList) {
        this.selectedTaskList = selectedTaskList.map(item => {
            return {
                taskId: item.id,
                taskName: item.name,
                taskType: item.type,
                taskPercentage: 0, // 单任务进度
                flyTime: 0, // 单任务执行时间
                missionProgressDtoList: item.vehicles.map(vhItem => ({
                    missionId: vhItem.id,
                    missionName: vhItem.code,
                    missionState: -1,
                    missionPercentage: 0
                }))
            };
        });

        // this.panoramaTaskRouteAry = [];
        // this.airTaskRouteAry = [];
        // this.selectedTaskList.forEach(item => {
        //     if (
        //         item.taskType === AirLineType.AIR_POINT_LINE ||
        //         item.taskType === AirLineType.AIR_LOCAL_LINE
        //     ) {
        //         this.handleTaskFindTaskDetails(item.taskId);
        //     } else if (item.taskType === AirLineType.AIR_FINE_LINE) {
        //         this.handleTaskFindFineTaskDetail(item.taskId, item.taskType);
        //     } else {
        //         this.handleTaskFindUnifyTaskDetail(item.taskId);
        //     }
        // });
        // this.isShowTaskModal = false;
    },
    handleGainDataMode(type){
      this.gainDataMode = type
    },
    handleGainVideoMode(type){
      this.gainVideoMode = type
    },
    // 立即执行
    handlePerformTask(item){
      this.waitPerformTask = item
      this.singleMissionId = item.vehicles[0].id
      this.isShowFlyCheck = true;
    },
    // 起飞前检查
    handleReCheckStatus() {
      this.startBeforeCheck = {
        nest: {
          status: null,
          msg: "正在检查"
        },
        weather: {
          status: null,
          msg: "正在检查"
        },
        battery: {
          status: null,
          msg: "正在检查"
        }
      };
      this.handleMissionTestTaskBeforeCheck();
    },
    // 取消执行
    handelCancelFly() {
      this.isShowFlyCheck = false;
      this.waitPerformTask = {}
    },
    // 继续执行
    handleContinueFly(){
      this.isShowFlyCheck = false;
      this.isPerformTask = false
      this.activeModal = 'flyInfo'
      this.handleSelectCheckedTask([this.waitPerformTask])
      this.handleMissionStartMission()
    },
    getSocketNestInfo(uuid) {
      const server = new Socket(SocketType.NEST_INFO, uuid);
      server.init((res) => {
        this.handleTopicTypeNestStateMsg({ ...res });
      });
      return server
    },
    getSocketTaskInfo(uuid) {
      const server = new Socket(SocketType.TASK_INFO, uuid);
      server.init((res) => {
        this.handleTopicTyepNestTaskMsg({
          ...res,
        });
      });
      return server
    },
    getSocketNestExecutingState(uuid) {
      const server = new Socket(SocketType.EXECUTE_STATE, uuid);
      server.init(({ topic, param, msg, code }) => {
        if (topic === "MISSION_STATE" && code === 20000) {
          this.nestExecutingState = param.dto;
        }
      });
      return server
    },
    handleTopicTypeNestStateMsg({ topic, param, msg }) {
      switch (topic) {
        case Topic.NEST_AIRCRAFT_INFO_DTO:
          this.nestAircraftInfoDto = {
            nestInfoDto: param.dto.nestInfo,
            aircraftInfoDto: param.dto.droneInfo,
          };
          break;
        case Topic.CLOUD_CROWN_AIRCRAFT_INFO_DTO:
          this.nestAircraftInfoDto = {
            nestInfoDto: param.dto.cloudCrownInfo,
            aircraftInfoDto: param.dto.aircraftInfoDto,
          };
          break;

        case Topic.NEST_SERVER_LINKED_STATE:
          this.nestServerLinkedState = param.dto;
          break;

        case Topic.MINI_NEST_AIRCRAFT_INFO_DTO:
          this.nestAircraftInfoDto = {
            nestInfoDto: param.dto.miniNestInfoDto,
            aircraftInfoDto: param.dto.miniAircraftInfoDto,
          };
          break;

        case Topic.SIMPLE_NEST_AIRCRAFT_INFO_DTO:
          // simpleNestAircraftInfoDto = param.dto;
          break;

        case Topic.FIX_DEBUG_PANEL:
          this.fixDebugPanel = param.dto;
          break;

        case Topic.M300_NEST_AIRCRAFT_INFO_DTO:
          this.nestAircraftInfoDto = {
            nestInfoDto: param.dto.m300NestInfoDto,
            aircraftInfoDto: param.dto.m300AircraftInfoDto,
          };
          this.isShowMissionOpearte =
            !!param.dto.m300NestInfoDto.pauseBtnPreview;
          break;
        default:
          console.log(msg);
      }
    },
    handleTopicTyepNestTaskMsg({ topic, param, code, msg }) {
      switch (topic) {
        case Topic.BATCH_TASK_COUNT_DOWN:
          this.batchTaskCountDown = param.countDownTimeInSecond;
          this.isShowFlyCheck = true;
          break;

        case Topic.BATCH_TASK_END:
          // batchTaskEnd = param.msg;
          this.$message.info(param.msg);
          this.selectedTaskList = [];
          break;

        case Topic.BATCH_TASK_LIST:
          {
            const {
              flyTotalTime = null,
              taskCurrentIndex = 0,
              startOrStop = 0,
              pauseOrContinue = 0,
              taskBodyList = [],
            } = param.batchTaskBody;

            this.flyTotalTime = flyTotalTime;
            this.taskCurrentIndex = taskCurrentIndex + 1;
            this.startMutliTaskList = startOrStop === 0;
            this.reStartMutliTaskList = startOrStop === 2;
            this.pauseMutliTaskList = pauseOrContinue;
            // let taskBodyTaskIds = taskBodyList.map(
            //     item => item.taskId
            // );

            // 批量任务直接替换 selectedTaskList
            if (!this.selectedTaskList.length) {
              this.selectedTaskList = taskBodyList.map((item) => {
                return {
                  ...item,
                  missionProgressDtoList: item.missionBodyList,
                };
              });
            } else {
              console.log(taskBodyList, "taskBodyList");
              this.selectedTaskList.forEach((item, i) => {
                if (item.taskId === taskBodyList[i].taskId) {
                  const {
                    flyTime,
                    missionBodyList,
                    missionCurrentIndex,
                    taskState,
                    taskType,
                    taskName,
                    taskId,
                  } = taskBodyList[i];

                  item.flyTime = flyTime;
                  item.missionProgressDtoList = missionBodyList;
                  item.missionCurrentIndex = missionCurrentIndex;
                  item.taskState = taskState;
                  item.taskType = taskType;
                  item.taskName = taskName;
                  item.taskId = taskId;
                }
              });
            }
          }
          break;

        case Topic.TASK_PROGRESS_DTO:
          {
            const hasSeletedTaskList = this.selectedTaskList.length;
            let taskProgressDto = param.dto;
            const {
              taskId,
              multiTask,
              taskType,
              currentMissionId,
              missionProgressDtoList: missionProgressList,
            } = taskProgressDto;

            // this.singleMissionId = currentMissionId;

            const missionLength = missionProgressList.filter(
              ({ missionState }) => missionState === 1
            ).length;

            this.isStartExecutedMission = !!missionProgressList.filter(
              ({ missionState }) => missionState === 0
            ).length;

            if (hasSeletedTaskList && !multiTask) {
              this.selectedTaskList = this.selectedTaskList.map((item) => {
                if (taskId === item.taskId) {
                  return {
                    ...taskProgressDto,
                    taskPercentage: missionLength,
                  };
                } else {
                  return item;
                }
              });
            } else if (!hasSeletedTaskList && !multiTask) {
              this.selectedTaskList.push({
                ...taskProgressDto,
                taskPercentage: missionLength,
              });
            }

            // console.log(this.selectedTaskList, 'selectedTaskList');

            // console.log(taskType, this.airLineFirstLoad, 'airLineFirstLoad');

            if (this.airLineFirstLoad) {
              this.airLineFirstLoad = false;
              if (
                taskType === AirLineType.AIR_POINT_LINE ||
                taskType === AirLineType.AIR_LOCAL_LINE
              ) {
                this.handleTaskFindTaskDetails(taskId);
              } else if (taskType === AirLineType.AIR_FINE_LINE) {
                this.handleTaskFindFineTaskDetail(taskId, taskType);
              } else {
                this.handleTaskFindUnifyTaskDetail(taskId);
              }
            }
          }
          break;

        case Topic.START_BEFORE_CHECK:
          {
            const { checkType, pass, msg } = param.dto;
            switch (checkType) {
              case StartBeforeCheck.NEST_CHECK:
                this.startBeforeCheck.nest.status = pass;
                this.startBeforeCheck.nest.msg = msg;
                break;
              case StartBeforeCheck.AEROGRAPH_CHECK:
                this.startBeforeCheck.weather.status = pass;
                this.startBeforeCheck.weather.msg = msg;
                break;
              case StartBeforeCheck.BATTERY_CHECK:
                this.startBeforeCheck.battery.status = pass;
                this.startBeforeCheck.battery.msg = msg;
                break;
            }
          }
          break;

        case Topic.AEROGRAPHY_INFO_DTO:
          this.weatherInfo = param.dto;
          break;

        case Topic.UPLOAD_MEDIA_TO_SERVER:
          {
            let {
              mediaState: { currentState, uploadState = {} },
            } = param;
            let { uploadOverallProgress = {}, uploadProgress = {} } =
              uploadState;
            let { current, total } = uploadOverallProgress;
            let { currentSize, totalSize } = uploadProgress;

            if (currentState === "IDLE") {
              this.isSyncUploadMedia = false;
              return;
            }

            if (current) {
              this.syncUploadProgress =
                (currentSize / totalSize).toFixed(2) * 100;
              this.currentUploadMedia = current;
              this.totalUploadMedia = total;
              this.isSyncUploadMedia = true;
            }
          }
          break;

        case Topic.UPLOAD_MEDIA_TO_SERVER_TIP:
          {
            this.isSyncUploadMedia = false;
            this.syncUploadProgress = 0;

            if (code !== 20000) {
              return this.$message.warning(msg, 100);
            }

            this.$message.success("数据同步完成", 100);
          }

          break;

        case Topic.UPLOAD_MEDIA_TO_CPS:
          {
            let {
              mediaState: {
                currentState,
                downloadProgress = {},
                downloadState = {},
              },
            } = param;
            let { currentSize, totalSize } = downloadProgress;
            let { downloadOverallProgress: { current, total } = {} } =
              downloadState;

            if (currentState === "IDLE") {
              return (this.isSyncUploadMedia = false);
            }

            if (current) {
              this.syncUploadProgress =
                (currentSize / totalSize).toFixed(2) * 100;
              this.currentUploadMedia = current;
              this.totalUploadMedia = total;
              this.isSyncUploadMedia = true;
            }
          }
          break;

        case Topic.UPLOAD_MEDIA_TO_CPS_TIP:
          // uploadMediaToCpsTip = param.dto;
          break;

        case Topic.STARTING_CHECK:
          // startingCheck = param.dto;
          break;

        case Topic.DIAGNOSTICS:
          this.diagnostics =
            param.dto.length && param.dto[0].indexOf("电池不在位") != -1
              ? "电池不在位，请确认电池是否插好。"
              : "";
          break;

        case Topic.TASK_START_PROGRESS_RESULT:
          // taskStartProgressResult = param.dto;
          break;

        case Topic.AIRCRAFT_LOCATION:
          this.aircraftLocation = param.dto;
          break;
        default:
          console.log(msg);
      }
    },
    // 起飞前检查
    async handleMissionTestTaskBeforeCheck() {
        const { uuid } = this.nestInfo;
        const [
            err,
            { code, msg }
        ] = await MissionHttp.missionTestTaskBeforeCheck(uuid);

        if (err || code !== 20000) {
            console.error(err);
            return this.$message.error(msg || "重新检查失败，请重试！");
        }
    },
    // 开始任务
    async handleMissionStartMission() {
      console.log('this.flightStrategy: ', this.flightStrategy);
      console.log('this.singleMissionId: ', this.singleMissionId);
      console.log('this.gainDataMode: ', this.gainDataMode);
      console.log('this.gainVideoMode: ', this.gainVideoMode);
      // return
      const [err, { code, msg }] = await MissionHttp.missionStartMission({
          flightStrategy: this.flightStrategy,
          missionId: this.singleMissionId,
          gainDataMode: this.gainDataMode,
          gainVideo: this.gainVideoMode
      });

      if (err || code !== 20000) {
          console.error(err || msg);
          return this.$message.error(msg || "任务开始失败，请重试！");
      }

      this.$message.success(msg);
    },
    // 退出机巢控制
    exitNestControl(){
      this.$emit('exitNestControl',this.nestInfo)
    },
    // 快速巡查
    handleExecuteQuickPatrol() {
      if (this.$refs.taskList) {
        this.$refs.taskList.handleExecuteQuickPatrol();
      } else {
        setTimeout(() => {
          this.handleExecuteQuickPatrol()
        }, 100);
      }
    }
  },
  components: {
    NestStatusLink,
    TaskList,
    DispatchFlyCheck,
    TaskInfo,
    DroneInfo,
    DroneControl,
    CloudPlatform,
    FlvVideo
  },    
  beforeDestroy() {
    this.nestInfoSocket && this.nestInfoSocket.close()
    this.taskInfoSocket && this.taskInfoSocket.close()
    this.nestExecutingStateSocket && this.nestExecutingStateSocket.close()
    clearInterval(this.timer)
  },
};
</script>

<style lang="scss" scoped>
.nestControl {
  width: 100%;
  height: calc(100% - .2rem) !important;
  display: flex;
  flex-direction: column;
  position: relative;
  .titleSwith {
    width: 100%;
    height: 0.42rem;
    @include bgUrl("../../img/", "/top_bg.png");
    background-repeat: no-repeat;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.16rem;
    padding: 0 0.16rem 0 0.24rem;
    box-sizing: border-box;
    span {
      margin-top: 0.08rem;
    }
    img {
      width: 0.16rem;
      height: 0.16rem;
      margin-top: 0.05rem;
      cursor: pointer;
    }
  }
  .taskTabChange{
    width: 100%;
    height: .34rem;
    @include borderSolidTop(1px, "op2MainColor");
    @include borderSolidBottom(1px, "op2MainColor");
    display: flex;
    justify-content: space-around;
    align-items: center;
    padding: 0 .5rem;
    box-sizing: border-box;
    .taskList,.flyInfo{
      height: 100%;
      padding:0 .1rem;
      display: flex;
      align-items: center;
      font-size: .14rem;
      color: rgba(255, 255, 255, 0.6);
      cursor: pointer;
      box-sizing: border-box
    }
    .active{
      @include fontColor("mainColor"); 
      @include borderSolidBottom(2px, "mainColor");
    }
  }
  .controlMain {
    flex: 1;
    width: 100%;
    height: 0;
    box-sizing: border-box;
    background: rgba(5, 29, 40, 0.8);
    @include borderSolid(1px, "op2MainColor");
    .nestStatueLink{
      height: .34rem;
    }
    .videoBox{
      width: 100%;
      height: 2.36rem;
      position: relative;
      padding: .08rem;
      box-sizing: border-box;
      .change{
        position: absolute;
        top: .18rem;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        z-index: 1;
        .changeBox{
          padding: .04rem .08rem;
          background: rgba(0,0,0,0.6);
          cursor: pointer;
          border: 1px solid rgba(255,255,255,0.4);
          font-size: .14rem
        }
        .active{
          @include fontColor("mainColor");
          @include borderSolid(1px, "mainColor");
        }
      }
      .video{
        width: 100%;
        height: 100%;
        background-color: #000;
      }
    }
    .taskExecuting{
      width: 100%;
      height: calc(100% - 3.03rem);
      padding: 0 .16rem;
      padding-top: .16rem;
      position: relative;
      box-sizing: border-box;
    }
  }
  .bottomSwith {
    width: 100%;
    height: 0.23rem;
    img {
      width: 100%;
      height: 100%;
    }
  }
  .cloudPlatform{
    position: absolute;
    left: -1.28rem;
  }
}
</style>