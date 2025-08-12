<template>
  <div
    class="dispatch-center-desc"
    :class="{'dispatch-center-desc-concision': concisionModal}"
  >
    <DispatchHeader
      :weatherInfo="weatherInfo"
      :diagnostics="diagnostics"
      :concisionModal="concisionModal"
      @handle-back="handleBack"
    />
    <DispatchMain
      ref="dispatchMain"
      :nestId="nestDesc.id"
      :nestList="nestDesc"
      :m300NestAircraftInfoDto="m300NestAircraftInfoDto"
      :nestServerLinkedState="nestServerLinkedState"
      :selectedTaskList="selectedTaskList"
      :isStartExecutedMission="isStartExecutedMission"
      :isShowMissionOpearte="isShowMissionOpearte"
      :airTaskRouteAry="airTaskRouteAry"
      :panoramaTaskRouteAry="panoramaTaskRouteAry"
      :aircraftLocation="aircraftLocation"
      :flyTotalTime="flyTotalTime"
      :taskCurrentIndex="taskCurrentIndex"
      :startMutliTaskList="startMutliTaskList"
      :reStartMutliTaskList="reStartMutliTaskList"
      :pauseMutliTaskList="pauseMutliTaskList"
      :gainDataMode="gainDataMode"
      :gainVideoMode="gainVideoMode"
      :nestExecutingState="nestExecutingState"
      :cloudPlatformState="cloudPlatformState"
      :flyToPlaceLatLng="flyToPlaceLatLng"
      :simpleNestDroneType="simpleNestDroneType"
      :isShowFlyDroneCtrl="isShowFlyDroneCtrl || isShowDistanceFly"
      @handle-task-opearted-cancel="handleTaskOpeartedCancel"
      @handle-task-executed="handleTaskExecuted"
      @handle-task-special-executed="handleTaskExecutedSpecial"
      @handle-re-start-mutli-task-list="handleReStartMutliTaskList"
      @handle-start-mutli-task-list="handleStartMutliTaskList"
      @handle-pause-mutli-task-list="handlePauseMutliTaskList"
      @handle-countinue-mutli-task-list="handleContinueMutliTaskList"
      @handle-cancel-mutli-task-list="handleCancelMutliTaskList"
      @handle-cancel-all-mutli-task-list="handleCancelAllMutliTaskList"
      @handle-data-storage-mode-click="handleDataStorageModeClick"
      @handle-recording-video-mode-click="handleRecordingVideoModeClick"
      @handle-seleted-mission-progress-list="
                handleSelectedMissionProgressList
            "
      @handle-manual-drone-task="handleManualDroneTask"
      @handle-re-start-mission="handleReStartMission"
      @handle-shoot-mode-active="handleShootModeActive"
      @handle-cloud-platform-shoot="handleCloudPlatformShoot"
      @handle-flight-operation="handleFlightOperation"
      @handle-close-cloud-platform="handleCloseCloudPlatform"
      @handle-change-stick-setting="handleChangeStickSetting"
    />

    <DispatchTaskModal
      v-if="isShowTaskModal"
      :nestId="nestDesc.id"
      :unitId="nestDesc.unitId"
      :saveAndExecute="saveAndExecute"
      @handle-task-modal-hide="handleTaskModalHide"
      @handle-select-checked-task="handleSelectCheckedTask"
    />

    <DispatchSpecialTaskModal
      v-if="isShowSpecialTaskModal"
      :nestDesc="nestDesc"
      :unitId="nestDesc.unitId"
      @handle-task-modal-hide="handleSpecialTaskModalHide"
      @handle-select-checked-task="handleSelectCheckedTask"
    />

    <!-- <DispatchFlyCtrl
      v-if="isShowFlyDroneCtrl"
      :nestInfo="nestDesc"
      @handle-close-fly-ctrl="handleCloseFlyCtrl"
      @handle-fly-to-place="handelFlyToPlace"
      @handle-change-height="handleChangeHeight"
      @handle-control-virtual-stick="handleBatchNestControlVirtualStick"
    /> -->

    <DispatchVirtualStick
      v-if="isShowFlyDroneCtrl || isShowDistanceFly"
      :nestId="nestDesc.id"
      :isPosDis="isShowDistanceFly"
      @handle-show-virtual-stick-tips="isShowVirtualStickTips = true"
      @handle-close-virtual-stick="handleCloseVirtualStick"
      @handle-control-virtual-stick="handleBatchNestControlVirtualStick"
    />

    <DispatchVirtualStickTips
      v-if="isShowVirtualStickTips"
      :isPosDis="isShowDistanceFly"
      @handle-close-virtual-stick-tips="isShowVirtualStickTips = false"
    />

    <!-- <DispatchUploadMedia
      v-if="isSyncUploadMedia"
      :syncUploadProgress="syncUploadProgress"
      :currentUploadMedia="currentUploadMedia"
      :totalUploadMedia="totalUploadMedia"
      @handle-stop-upload-media="handleMissionPhotoResultStopGetMedia"
    /> -->
    <DataSynchronization
      v-if="showSyncServer || showSyncCps"
      :syncData="syncData"
      @onstop="handleMissionPhotoResultStopGetMedia"
    ></DataSynchronization>
    <!-- v-if="morePlaneFlyCheckVisible"
      :checkVehiclesList="checkVehiclesList" -->
    <DispatchMorePlaneFlyCheck
      v-if="isShowFlyCheck"
      :checkVehiclesList="selectRoutesInfoList"
      :flyCheck="startBeforeCheck"
      :flightStrategy="flightStrategy"
      :gainDataMode="gainDataMode"
      :batchTaskCountDown="batchTaskCountDown"
      :nestDesc="nestDesc"
      @handle-recheck-status="handleReCheckStatus"
      @handle-cancel-fly="handleCancelFly"
      @handle-continue-fly="handleContinueFly"
      @handle-radio-change="(label) => flightStrategy = label"
      @handle-gain-data-mode-radio-change="(label) => gainDataMode = label"
    ></DispatchMorePlaneFlyCheck>

    <!-- v-if="isShowMissionOpearte" -->
    <!-- v-if="false" -->
    <DispatchMorePlaneControl
      v-if="droneConnected && $isOperation()"
      :nestDesc="nestDesc"
      :pauseOrExecute="m300NestAircraftInfoDto.m300NestInfoDto && m300NestAircraftInfoDto.m300NestInfoDto.pauseOrExecute"
      @handle-open-cloud-platform="handleOpenCloudPlatform"
    ></DispatchMorePlaneControl>

    <!-- 新任务弹窗，暂不使用----------- -->
    <!-- v-show="showMoreTaskModal" -->
    <DispatchMoreTaskChoose
      :style="{'z-index':showMoreTaskModal ? '1001' : '-1'}"
      v-if="moreTaskChooseVisible"
      :createdTaskVisiable="moreTaskChooseVisible"
      @closeTaskChoose="closeTaskChoose"
      @handleCheckVehiclesList="handleCheckVehiclesList"
    ></DispatchMoreTaskChoose>

    <DispatchMorePlaneChoose
      v-if="morePlaneChooseVisible"
      @handle-cancel="handlePlaneChooseCancel"
      @handle-confirm="handlePlaneChooseConfirm"
    ></DispatchMorePlaneChoose>
    <!-- 新任务弹窗，暂不使用-------------- -->

    <DispatchFlyPlace
      v-if="isShowFlyToPlace"
      :nestList="nestDesc"
      :droneInfo="m300NestAircraftInfoDto.m300AircraftInfoDto"
      @handle-close-fly-place="handleCloseFlyPlace"
      @handle-start-fly-to-place="handleStartFlyToPlace"
    />

    <!-- <DispatchDistanceFly
      v-if="isShowDistanceFly"
      :nestId="nestDesc.id"
      @handle-close-distance-fly="isShowDistanceFly = false"
    /> -->

    <el-dialog
      :title="flyDialogTitle"
      :visible.sync="flyDialogVisible"
      width="30%"
    >
      <div style="display: flex; align-items: center;">
        <span style="flex-shrink: 0; margin-right: 0.12rem;">飞行高度</span>
        <el-input
          placeholder="请输入高度"
          v-model="flyHeight"
        >
          <template slot="append">m</template>
        </el-input>
      </div>

      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="flyDialogVisible = false">取 消</el-button>
        <el-button
          type="primary"
          @click="handleFlyConfirm"
        >确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { NestHttp, TaskHttp, MissionHttp, OtherHttp } from "./unit/http";
import { Socket } from "./unit/socket";
import { Topic, StartBeforeCheck, SocketType, AirLineType } from "./unit/enum";
import DispatchHeader from "./components/DispatchHeader";
import DispatchMain from "./components/DispatchMain";
import DispatchTaskModal from "./components/DispatchTaskModal";
import DispatchSpecialTaskModal from "./components/DispatchSpecialTaskModal";
import DispatchFlyCheck from "./components/DispatchFlyCheck";
import DispatchMorePlaneFlyCheck from "./components/DispatchFlyCheck/morePlaneFlyCheck.vue";
import DispatchMorePlaneChoose from "./components/DispatchFlyCheck/morePlaneChoose.vue";
import DispatchUploadMedia from "./components/DispatchUploadMedia";
import DataSynchronization from "@/components/dataSynchronization";
import DispatchMoreTaskChoose from "./components/DispatchMoreTaskChoose";
import DispatchMorePlaneControl from "./components/DispatchContolDrone/planeControl.vue";
// import DispatchFlyCtrl from "./components/DispatchFlyCtrl";
import DispatchVirtualStick from "./components/DispatchVirtualStick";
import DispatchVirtualStickTips from "./components/DispatchVirtualStickTips";
import DispatchFlyPlace from "./components/DispatchFlyPlace";
import DispatchDistanceFly from "./components/DispatchDistanceFly";
import { getRoutesInfo, getHighestPoint } from "@/units.js";
import { degrees2radians } from "@turf/turf";

export default {
  name: "dispathCenterDesc",
  components: {
    DispatchHeader,
    DispatchMain,
    DispatchTaskModal,
    DispatchSpecialTaskModal,
    DispatchFlyCheck,
    DispatchMorePlaneFlyCheck,
    DispatchMorePlaneChoose,
    DispatchUploadMedia,
    DataSynchronization,
    DispatchMoreTaskChoose,
    DispatchMorePlaneControl,
    // DispatchFlyCtrl,
    DispatchVirtualStick,
    DispatchVirtualStickTips,
    DispatchFlyPlace,
    DispatchDistanceFly
  },
  data() {
    return {
      concisionModal: sessionStorage.getItem("concisionModal"),
      nestDesc: JSON.parse(sessionStorage.getItem("nest")).data,
      isShowTaskModal: false,
      isShowSpecialTaskModal: false,
      isShowFlyCheck: false,
      isShowFlyToPlace: false,
      isShowVirtualStickTips: false,
      flyDialogVisible: false,
      flyHeight: "",
      flyDialogTitle: "一键起飞",
      isShowMissionOpearte: false, // 架次执行操作按钮显示隐藏， 需要开始任务后才显示
      isStartExecutedMission: false, // 正在执行架次
      isShowVirtualStick: false, // 是否显示虚拟摇杆
      isShowDistanceFly: false,
      weatherInfo: {},
      nestAircraftInfo: {},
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
      nestServerLinkedState: {},
      selectedTaskList: [],
      gainDataMode: 2,
      gainVideoMode: 1,
      singleMissionId: null,
      singleMissionRecordId: null,
      m300NestAircraftInfoDto: {},
      airTaskRouteAry:
        JSON.parse(sessionStorage.getItem("airTaskRouteAry")) || [],
      panoramaTaskRouteAry:
        JSON.parse(sessionStorage.getItem("panoramaTaskRouteAry")) || [],
      aircraftLocation: null,
      batchTaskCountDown: 0,
      flyTotalTime: null,
      taskCurrentIndex: 0,
      startMutliTaskList: true,
      reStartMutliTaskList: false,
      pauseMutliTaskList: true,
      isStartBeforeCheck: false,
      diagnostics: "",

      // isSyncUploadMedia: false,
      // syncUploadProgress: 0,
      // currentUploadMedia: 0,
      // totalUploadMedia: 0,
      showSyncServer: false, // 数据同步-平台
      serverCurrent: 0,
      serverTotal: 0,
      serverRemainTime: 0,
      serverCurrentSize: 0,
      serverTotalSize: 0,
      serverProgress: 0,
      showSyncCps: false, // 数据同步-基站
      cpsCurrent: 0,
      cpsTotal: 0,
      cpsRemainTime: 0,
      cpsCurrentSize: 0,
      cpsTotalSize: 0,
      cpsProgress: 0,

      airLineFirstLoad: true,
      nestExecutingState: {},
      flightStrategy: 0,
      unifyTaskPoints: null,
      dynamicTaskPoints: null,
      nestInfoSocket: null,
      taskInfoSocket: null,
      nestExecutingStateSocket: null,
      isNotify: false,
      notifyEntity: null,
      selectRoutesInfoList: [],
      showMoreTaskModal: false, // 多机任务选择显示隐藏
      moreTaskChooseVisible: false, // 多机任务选择
      morePlaneChooseVisible: false, // 多机选择飞机
      morePlaneFlyCheckVisible: false, // 多机飞行前检查
      checkVehiclesList: [], // 已选架次
      drawCheckTaskList: [], // 已选架次
      cloudPlatformState: false,
      isShowFlyDroneCtrl: false,
      flyToPlaceLatLng: null,
      simpleNestDroneType: "0", //  0 精灵  2 经纬  1 御  3 道通
      saveAndExecute: true
    };
  },
  computed: {
    droneConnected() {
      const { m300NestInfoDto = {} } = this.m300NestAircraftInfoDto;
      return m300NestInfoDto.aircraftConnected === 1;
    },
    isBatchTask() {
      return this.selectedTaskList.length > 1;
    },
    syncData() {
      return {
        cps: {
          show: this.showSyncCps,
          currentSize: this.cpsCurrentSize,
          totalSize: this.cpsTotalSize,
          progress: this.cpsProgress,
          currentNum: this.cpsCurrent,
          totalNum: this.cpsTotal,
          remainTime: this.cpsRemainTime
        },
        server: {
          show: this.showSyncServer,
          currentSize: this.serverCurrentSize,
          totalSize: this.serverTotalSize,
          progress: this.serverProgress,
          currentNum: this.serverCurrent,
          totalNum: this.serverTotal,
          remainTime: this.serverRemainTime
        }
      };
    }
  },
  watch: {
    isShowFlyCheck(nextValue) {
      if (nextValue) {
        // console.log('this.selectedTaskList: ', this.selectedTaskList);
        // 飞行前检查数据整合
        this.selectRoutesInfoList = [];

        this.selectedTaskList.forEach(async item => {
          let routesInfo = await getRoutesInfo(item);
          if (!routesInfo.length) {
            return;
          }
          item.missionProgressDtoList.forEach((vitem, vindex) => {
            if (!this.isBatchTask) {
              if (vitem.missionId == this.singleMissionId) {
                vitem.heightPoint = getHighestPoint(routesInfo, item, vindex);
                this.selectRoutesInfoList.push({ ...vitem });
              }
            } else {
              vitem.heightPoint = getHighestPoint(routesInfo, item, vindex);
              this.selectRoutesInfoList.push({ ...vitem });
            }
          });
          // console.log('this.selectRoutesInfoList: ', this.selectRoutesInfoList);
        });
        this.handleMissionTestTaskBeforeCheck();
      }
    },
    morePlaneFlyCheckVisible() {
      this.handleMissionTestTaskBeforeCheck();
    },
    nestType() {
      return Number(this.$route.query.type);
    }
  },
  async created() {
    const { uuid } = this.nestDesc;
    this.nestInfoSocket = this.getSocketNestInfo(uuid);
    this.taskInfoSocket = this.getSocketTaskInfo(uuid);
    this.nestExecutingStateSocket = this.getSocketNestExecutingState(uuid);
  },
  async mounted() {
    // if(this.nestType == 3){
    this.getDroneType();
    // }
    if (this.$route.params.taskId) {
      this.isShowTaskModal = true;
    }
    const { id: nestId } = this.nestDesc;
    const [err] = await NestHttp.nestActiveSlientMode(nestId);
    if (err) {
      this.$message.error("静默模式开始失败！");
    }
    // 国标接口
    this.$get(`nest/get/gb/flv/${this.nestDesc.id}`).then(res => {
      if (res.code == 20000) {
        if (res.param.useGb) {
          res.param.outerGbFlv
            ? (this.nestDesc.outerVideoUrl = res.param.outerGbFlv)
            : "";
          res.param.innerGbFlv
            ? (this.nestDesc.innerVideoUrl = res.param.innerGbFlv)
            : "";
          // setTimeout(()=>{
          // },1000)
        }
      }
      this.$refs.dispatchMain.$refs.centerLive.refreshVideo();
    });
  },
  beforeDestroy() {
    sessionStorage.removeItem("airTaskRouteAry");
    sessionStorage.removeItem("panoramaTaskRouteAry");
    this.nestInfoSocket && this.nestInfoSocket.close();
    this.taskInfoSocket && this.taskInfoSocket.close();
    this.nestExecutingStateSocket && this.nestExecutingStateSocket.close();
    this.notifyEntity && this.notifyEntity.close();
  },
  methods: {
    // 关闭虚拟摇杆
    async handleCloseVirtualStick() {
      if (this.isShowFlyDroneCtrl) {
        await this.handleCloseFlyCtrl();
        this.isShowFlyDroneCtrl = false;
      }

      this.isShowDistanceFly = false;
    },
    // 关闭云台控制
    handleCloseCloudPlatform() {
      this.cloudPlatformState = false;
    },
    // 打开云台控制
    handleOpenCloudPlatform() {
      this.cloudPlatformState = !this.cloudPlatformState;
    },
    // 飞行作业
    handleFlightOperation() {
      this.moreTaskChooseVisible = true;
      this.showMoreTaskModal = true;
    },
    // 取消选择飞机
    handlePlaneChooseCancel() {
      this.morePlaneChooseVisible = false;
      this.showMoreTaskModal = true;
    },
    // 确认飞机
    handlePlaneChooseConfirm() {
      this.morePlaneChooseVisible = false;
      this.morePlaneFlyCheckVisible = true;
    },
    // 取消执行
    // handleCancelFly(){
    //   this.showMoreTaskModal = false
    //   this.morePlaneFlyCheckVisible = false
    //   // this.moreTaskChooseVisible = false
    // },
    // 任务选择完成，进行分配
    handleCheckVehiclesList(value) {
      this.checkVehiclesList = value.vehiclesList;
      this.drawCheckTaskList = value.drawCheckTaskList;
      if (this.nestType == 10086) {
        this.morePlaneChooseVisible = true;
      } else {
        this.morePlaneFlyCheckVisible = true;
      }

      this.showMoreTaskModal = false;
    },
    // 关闭任务选择弹窗
    closeTaskChoose() {
      this.moreTaskChooseVisible = false;
      this.showMoreTaskModal = false;
    },

    // 上面一巢三机--------------------------------

    getDroneType() {
      let droneTypeObj = {
        0: [7, 8, 9, 10, 1, 11, 12, 13],
        2: [5, 18, 19, 20, 21, 22, 23, 24, 25],
        1: [2, 3, 4, 14, 15, 16, 17, 31],
        3: [6]
      };
      this.$get(`/aircraft/get/aircraft/type/value/${this.nestDesc.id}`).then(
        res => {
          if (res.code == 20000) {
            for (let key in droneTypeObj) {
              if (droneTypeObj[key].indexOf(res.param.typeValue) != -1) {
                this.simpleNestDroneType = key;
              }
            }
          }
        }
      );
    },
    getSocketNestInfo(uuid) {
      const server = new Socket(SocketType.NEST_INFO, uuid);
      server.init(res => {
        this.handleTopicTypeNestStateMsg({ ...res });
      });
      return server;
    },
    getSocketTaskInfo(uuid) {
      const server = new Socket(SocketType.TASK_INFO, uuid);
      server.init(res => {
        this.handleTopicTypeNestTaskMsg({
          ...res
        });
      });
      return server;
    },
    getSocketNestExecutingState(uuid) {
      const server = new Socket(SocketType.EXECUTE_STATE, uuid);
      server.init(({ topic, param, code }) => {
        if (topic === "MISSION_STATE" && code === 20000) {
          this.nestExecutingState = param.dto;

          // this.nestExecutingState = {
          //   errorDiagnosis: {
          //     errorMessage: "错误信息",
          //     solution: '解决方案'
          //   }
          // }
          let errorMessage =
            this.nestExecutingState.errorDiagnosis &&
            this.nestExecutingState.errorDiagnosis.errorMessage;
          let solution =
            this.nestExecutingState.errorDiagnosis &&
            this.nestExecutingState.errorDiagnosis.solution;

          // 只要有错误就会一直推送
          if (errorMessage && solution && !this.isNotify) {
            this.isNotify = true;
            this.notifyEntity = this.$notify.error({
              title: errorMessage,
              message: solution,
              duration: 0
            });
          }
          if (!errorMessage && !solution) {
            this.isNotify = false;
          }
        }
      });
      return server;
    },
    handleTopicTypeNestStateMsg({ topic, param, msg }) {
      switch (topic) {
        case Topic.NEST_AIRCRAFT_INFO_DTO:
          this.m300NestAircraftInfoDto = {
            m300NestInfoDto: param.dto.nestInfo,
            m300AircraftInfoDto: param.dto.droneInfo
          };
          break;
        case Topic.CLOUD_CROWN_AIRCRAFT_INFO_DTO:
          this.m300NestAircraftInfoDto = {
            m300NestInfoDto: param.dto.cloudCrownInfo,
            m300AircraftInfoDto: param.dto.aircraftInfoDto
          };
          break;

        case Topic.NEST_SERVER_LINKED_STATE:
          this.nestServerLinkedState = param.dto;
          break;

        case Topic.MINI_NEST_AIRCRAFT_INFO_DTO:
          this.m300NestAircraftInfoDto = {
            m300NestInfoDto: param.dto.miniNestInfoDto,
            m300AircraftInfoDto: param.dto.miniAircraftInfoDto
          };
          break;

        case Topic.SIMPLE_NEST_AIRCRAFT_INFO_DTO:
          this.m300NestAircraftInfoDto = {
            m300NestInfoDto: param.dto,
            m300AircraftInfoDto: param.dto
          };
          break;

        case Topic.FIX_DEBUG_PANEL:
          this.fixDebugPanel = param.dto;
          break;

        case Topic.M300_NEST_AIRCRAFT_INFO_DTO:
          this.m300NestAircraftInfoDto = {
            m300NestInfoDto: param.dto.m300NestInfoDto,
            m300AircraftInfoDto: param.dto.m300AircraftInfoDto
          };
          this.isShowMissionOpearte = !!param.dto.m300NestInfoDto
            .pauseBtnPreview;
          break;
        default:
          console.log(msg);
      }
    },
    handleTopicTypeNestTaskMsg({ topic, param, code, msg }) {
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
              taskBodyList = []
            } = param.batchTaskBody;

            this.flyTotalTime = flyTotalTime;
            this.taskCurrentIndex = taskCurrentIndex;
            this.startMutliTaskList = startOrStop === 0;
            this.reStartMutliTaskList = startOrStop === 2;
            this.pauseMutliTaskList = pauseOrContinue;

            // 刷新页面 批量任务直接替换 selectedTaskList
            if (!this.selectedTaskList.length) {
              this.selectedTaskList = taskBodyList.map(item => {
                return {
                  ...item,
                  missionProgressDtoList: item.missionBodyList
                };
              });
            } else {
              // 刷新页面后或者原先有任务直接执行selectedTaskList
              this.selectedTaskList = this.selectedTaskList.map(item => {
                const { missionBodyList, ...otherTaskInfo } =
                  taskBodyList.length &&
                  taskBodyList.find(
                    taskItem => taskItem.taskId === item.taskId
                  );
                return {
                  ...item,
                  ...otherTaskInfo,
                  missionProgressDtoList: missionBodyList
                };
              });
            }
          }
          break;

        case Topic.TASK_PROGRESS_DTO:
          {
            const hasSelectedTaskList = this.selectedTaskList.length;
            let taskProgressDto = param.dto;
            const {
              taskId,
              multiTask,
              taskType,
              missionProgressDtoList: missionProgressList
            } = taskProgressDto;

            const curExecutingMissionIndex = missionProgressList.findIndex(
              ({ missionState }) => missionState === 0
            );

            const curExecutingMission = missionProgressList.find(
              ({ missionState }) => missionState === 0
            );
            const curExecutingMissionAry = missionProgressList.filter(
              ({ missionState }) => missionState === 0
            );
            // const curExecutedMissionAry = missionProgressList.filter(
            //   ({ missionState }) => missionState === 1
            // );
            const curExecutedMissionAry = missionProgressList.filter(
              ({ missionPercentage }) => missionPercentage === 1
            );

            this.isStartExecutedMission = !!curExecutingMissionAry.length;
            const missionLength = curExecutedMissionAry.length;

            if (hasSelectedTaskList && !multiTask) {
              this.selectedTaskList = this.selectedTaskList.map(item => {
                if (taskId === item.taskId) {
                  return {
                    ...taskProgressDto,
                    taskPercentage: missionLength
                  };
                } else {
                  return item;
                }
              });
            } else if (!hasSelectedTaskList && !multiTask) {
              // 这里只会执行一次
              this.selectedTaskList.push({
                ...taskProgressDto,
                taskPercentage: missionLength
              });

              // 获取当前正在飞行的任务设置刷新后是否存储数据和录屏
              this.gainVideoMode =
                curExecutingMission && curExecutingMission.gainVideo;
              this.gainDataMode =
                curExecutingMission && curExecutingMission.gainDataMode;
            }

            if (this.airLineFirstLoad) {
              this.airLineFirstLoad = false;
              if (
                taskType === AirLineType.AIR_POINT_LINE ||
                taskType === AirLineType.AIR_LOCAL_LINE ||
                taskType === AirLineType.AIR_DYNAMIC_LINE
              ) {
                this.handleTaskFindTaskDetails(taskId);
              } else if (taskType === AirLineType.AIR_FINE_LINE) {
                this.handleTaskFindFineTaskDetail(taskId, taskType);
              } else {
                this.handleTaskFindUnifyTaskDetail(
                  taskId,
                  curExecutingMissionIndex
                );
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
              missionRecordId,
              mediaState: { currentState, uploadState = {}, downloadState = {} }
            } = param;

            if (currentState === "IDLE") {
              this.showSyncServer = false;
              this.showSyncCps = false;
              return;
            }

            if (uploadState.uploadProgress) {
              // 刷新页面后防止missionId丢失，无法取消同步
              this.singleMissionRecordId = missionRecordId;
              let {
                uploadOverallProgress = {},
                uploadProgress = {}
              } = uploadState;
              let { current, total, remainTime } = uploadOverallProgress;
              let { currentSize, totalSize } = uploadProgress;

              if (current) {
                this.serverProgress = currentSize
                  ? Number((currentSize / totalSize).toFixed(2)) * 100
                  : 0;
                this.serverCurrent = current;
                this.serverTotal = total;
                this.serverRemainTime = remainTime || 0;
                this.serverCurrentSize = (
                  currentSize / Math.pow(2, 20)
                ).toFixed(2);
                this.serverTotalSize = (totalSize / Math.pow(2, 20)).toFixed(2);
                this.showSyncServer = true;
              }
            }

            if (downloadState.downloadProgress) {
              // 刷新页面后防止missionId丢失，无法取消同步
              this.singleMissionRecordId = missionRecordId;
              this.showSyncCps = true;
              let {
                downloadOverallProgress: { current, total, remainTime },
                downloadProgress: { currentSize, totalSize }
              } = downloadState;

              this.cpsCurrent = current;
              this.cpsTotal = total;
              this.cpsRemainTime = remainTime || 0;
              this.cpsCurrentSize = currentSize
                ? (currentSize / Math.pow(2, 20)).toFixed(2)
                : 0;
              this.cpsTotalSize = totalSize
                ? (totalSize / Math.pow(2, 20)).toFixed(2)
                : 0;
              this.cpsProgress = currentSize
                ? Number((currentSize / totalSize).toFixed(2)) * 100
                : 0;
              this.showSyncCps = true;
            }
          }
          break;

        case Topic.UPLOAD_MEDIA_TO_SERVER_TIP:
          {
            this.showSyncServer = false;
            this.showSyncCps = false;
            this.serverProgress = 0;
            this.cpsProgress = 0;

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
                downloadState = {}
              }
            } = param;
            let { currentSize, totalSize } = downloadProgress;
            let {
              downloadOverallProgress: { current, total, remainTime } = {}
            } = downloadState;

            if (currentState === "IDLE") {
              return (this.showSyncCps = false);
            }

            if (current) {
              this.cpsCurrent = current;
              this.cpsTotal = total;
              this.cpsRemainTime = remainTime || 0;
              this.cpsCurrentSize = currentSize
                ? (currentSize / Math.pow(2, 20)).toFixed(2)
                : 0;
              this.cpsTotalSize = totalSize
                ? (totalSize / Math.pow(2, 20)).toFixed(2)
                : 0;
              this.cpsProgress = currentSize
                ? (currentSize / totalSize).toFixed(2) * 100
                : 0;
              this.showSyncCps = true;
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
    handleBack() {
      this.$router.push("/home-page");
    },
    handleChangeStickSetting({ text }) {
      switch (text) {
        case "一键起飞":
          this.flyDialogTitle = text;
          this.flyDialogVisible = true;
          break;
        case "虚拟摇杆":
          this.handleManualDroneTask();
          break;
        case "定距飞行":
          this.isShowFlyDroneCtrl = false;
          this.isShowDistanceFly = !this.isShowDistanceFly;
          break;
        case "指点飞行":
          this.handelFlyToPlace();
          break;
        case "改变高度":
          this.flyDialogTitle = text;
          this.flyDialogVisible = true;
          break;
        case "一键悬停":
          this.$confirm("确定要一键悬停吗？", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          }).then(() => {
            this.$post(`/crest/batch/one/key/hover`, [this.nestDesc.id], {
              "Content-type": "application/json"
            }).then(res => {
              if (res.code == 20000) {
                this.$message.success(res.msg);
              } else {
                this.$message.error(res.msg);
              }
            });
          });
          break;
      }
    },
    async crestTakeOff() {
      const { code, msg } = await this.$post(
        "/crest/batch/one/key/take/off",
        [{ nestId: this.nestDesc.id, height: this.flyHeight, confirm: true }],
        { "Content-type": "application" }
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.$message.success(msg);
    },
    // async nestTakeOff() {
    //   const { code, msg } = await this.$post(
    //     "/nest/control/distance/take/off",
    //     { nestId: this.nestDesc.id, altitude: this.flyHeight },
    //     { "Content-type": "application" }
    //   );
    //   if (code !== 20000) {
    //     return this.$message.error(msg);
    //   }
    // },
    handleFlyDrone() {
      // 需要调用一键起飞接口
      this.flyDialogVisible = true;
    },
    handleFlyConfirm() {
      if (!this.flyHeight) {
        return this.$message.warning("请输入高度");
      }
      if (this.flyDialogTitle === "一键起飞") {
        this.$confirm("是否要一键起飞?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(() => {
          this.crestTakeOff();

          // if (this.$route.query.type == 100) {
          // } else {
          //   this.nestTakeOff();
          // }
          this.flyDialogVisible = false;
        });
      } else {
        this.$confirm("是否要改变高度?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(async () => {
          const { code, msg } = await this.$post(
            "/crest/batch/switch/height",
            [{ nestId: this.nestDesc.id, height: this.flyHeight }],
            {
              "Content-type": "application/json"
            }
          );
          if (code !== 20000) {
            return this.$message.error(msg);
          }

          this.flyDialogVisible = false;
        });
      }
    },
    async handleCloseFlyCtrl() {
      const { code, msg } = await this.$post(
        "/crest/batch/close/virtual/stick",
        [this.nestDesc.id],
        { "Content-type": "application/json" }
      );

      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.isShowFlyDroneCtrl = false;
      this.flyDialogTitle = "一键起飞";
    },
    handelFlyToPlace() {
      // this.isShowFlyDroneCtrl = false;
      this.isShowFlyToPlace = true;
    },
    handleCloseFlyPlace() {
      // this.isShowFlyDroneCtrl = true;
      this.isShowFlyToPlace = false;
    },
    handleStartFlyToPlace(lat, lng) {
      this.flyToPlaceLatLng = {
        lat,
        lng
      };
      // this.isShowFlyDroneCtrl = true;
      this.isShowFlyToPlace = false;
    },
    handleChangeHeight() {
      this.flyDialogTitle = "改变高度";
      this.flyDialogVisible = true;
    },

    async handleBatchNestControlVirtualStick({ pitch, roll, yaw, throttle }) {
      const { code, msg } = await this.$post(
        "/crest/batch/control/virtual/stick",
        {
          nestIdList: [this.nestDesc.id],
          pitch,
          roll,
          yaw,
          throttle
        },
        { "Content-type": "application/json" }
      );
      if (code !== 20000) {
        // return this.$message.error(msg);
      }
    },
    handleSelectedMissionProgressList(selectedItem, value, i) {
      this.singleMissionId = selectedItem.missionId;

      // let data = this.unifyTaskPoints;
      // debugger;
      // 多架次任务切换任务航线
      if (
        this.unifyTaskPoints &&
        this.unifyTaskPoints.taskType !== 2 &&
        this.unifyTaskPoints.taskType !== 4
      ) {
        const curPoints = this.unifyTaskPoints.points[i];
        this.$set(this.panoramaTaskRouteAry, 0, {
          ...this.panoramaTaskRouteAry[0],
          points: curPoints
        });
      }

      // 动态航线切换架次
      if (this.dynamicTaskPoints && this.dynamicTaskPoints.taskType == 4) {
        const curPoints = this.dynamicTaskPoints.map[
          this.dynamicTaskPoints.keys[i]
        ];
        // let airLineMap = {};
        // airLineMap[i] = curPoints;
        // this.airTaskRouteAry = [{
        //   ...this.airTaskRouteAry[0],
        //   airLineMap
        // }]
        this.$set(this.airTaskRouteAry, 0, {
          ...this.airTaskRouteAry[0],
          airLineMap: { "123": curPoints }
        });
      }

      if (value && value == "执行") {
        this.handleTaskExecuted();
      }
    },
    handleTaskExecutedSpecial() {
      if (!this.selectedTaskList.length) {
        if (this.nestDesc.maintenanceState === 1) {
          this.$confirm(
            "基站维护中，请确认是否飞行！是则继续，否则取消",
            "提示",
            {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning"
            }
          ).then(() => {
            this.isShowSpecialTaskModal = true;
          });
        } else {
          this.isShowSpecialTaskModal = true;
        }
      }
      // else {
      //   // 执行任务
      //   if (this.singleMissionId) {
      //     this.isShowFlyCheck = true;
      //   } else {
      //     this.$message.warning("请选择架次！");
      //   }
      // }
    },
    handleTaskExecuted() {
      if (!this.selectedTaskList.length) {
        if (this.nestDesc.maintenanceState === 1) {
          this.$confirm(
            "基站维护中，请确认是否飞行！是则继续，否则取消",
            "提示",
            {
              confirmButtonText: "继续",
              cancelButtonText: "取消",
              type: "warning"
            }
          ).then(() => {
            this.isShowTaskModal = true;
          });
        } else {
          this.isShowTaskModal = true;
        }
      } else {
        // 执行任务
        if (this.singleMissionId) {
          this.isShowFlyCheck = true;
        } else {
          this.$message.warning("请选择架次！");
        }
      }
    },
    handleReStartMutliTaskList() {
      // 重新开始批量任务 ???
      // this.isShowFlyCheck = true;
      this.$confirm("此操作将重新开始批量任务, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.handleMissionRestartBatchTask();
        })
        .catch(() => {
          this.$message.info("取消重新开始！");
        });
    },
    handleStartMutliTaskList() {
      // 开始批量任务
      this.isShowFlyCheck = true;
    },
    handlePauseMutliTaskList() {
      // 暂停批量任务
      this.$confirm("此操作将暂停批量任务执行, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.handleMissionPauseBatchTask();
          this.pauseMutliTaskList = false;
        })
        .catch(() => {
          this.$message.info("取消暂停！");
        });
    },
    async handleContinueMutliTaskList() {
      // 继续批量任务
      this.$confirm("此操作将继续批量任务, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(async () => {
          await this.handleMissionContinueBatchTask();
          this.pauseMutliTaskList = true;
        })
        .catch(() => {
          this.$message.info("取消继续！");
        });
    },
    handleCancelMutliTaskList() {
      // 结束批量任务，重新开始
      this.$confirm("此操作将终止批量任务执行, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(async () => {
          await this.handleMissionStopBatchTask();
          this.startMutliTaskList = true;

          this.taskCurrentIndex = 0;
        })
        .catch(() => {
          this.$message.info("取消终止！");
        });
    },
    handleDataStorageModeClick(value) {
      this.gainDataMode = value;
    },
    handleRecordingVideoModeClick(value) {
      this.gainVideoMode = value;
    },
    handleTaskOpeartedCancel(taskId) {
      this.$confirm("此操作将中止该任务, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(async () => {
          await this.handleMissionTestStopMission(taskId);
          this.selectedTaskList = [];
          this.isStartExecutedMission = false;
          this.gainDataMode = 2;
          this.gainVideoMode = 1;
          this.unifyTaskPoints = null;
          this.dynamicTaskPoints = null;
          this.$refs.dispatchMain.handleRemoveAirLine();
        })
        .catch(() => {
          this.$message.info("取消中止！");
        });
    },
    handleCancelAllMutliTaskList() {
      // 结束整个任务进度
      this.$confirm("此操作将结束所有批量任务执行, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(async () => {
          await this.handleMissionEndBatchTask();
          this.selectedTaskList = [];
          this.isStartExecutedMission = false;
          this.flyTotalTime = null;
          this.$refs.dispatchMain.handleRemoveAirLine();
        })
        .catch(() => {
          this.$message.info("取消结束！");
        });
    },
    handleTaskModalHide() {
      this.isShowTaskModal = false;
    },
    handleSpecialTaskModalHide() {
      this.isShowSpecialTaskModal = false;
    },
    handleSelectCheckedTask(selectedTaskList, execute = false) {
      this.saveAndExecute = false;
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
            photoCount: vhItem.photoCount,
            takeOffLandAlt: vhItem.takeOffLandAlt,
            videoLength: vhItem.videoLength,
            missionState: -1,
            missionPercentage: 0
          }))
        };
      });

      this.panoramaTaskRouteAry = [];
      this.airTaskRouteAry = [];
      this.selectedTaskList.forEach(item => {
        if (
          item.taskType === AirLineType.AIR_POINT_LINE ||
          item.taskType === AirLineType.AIR_LOCAL_LINE ||
          item.taskType === AirLineType.AIR_DYNAMIC_LINE
        ) {
          this.handleTaskFindTaskDetails(item.taskId, execute);
        } else if (item.taskType === AirLineType.AIR_FINE_LINE) {
          this.handleTaskFindFineTaskDetail(item.taskId, item.taskType);
        } else {
          this.handleTaskFindUnifyTaskDetail(item.taskId);
        }
      });
      this.isShowTaskModal = false;
    },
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
    handleCancelFly() {
      this.isShowFlyCheck = false;
      if (this.isBatchTask) {
        this.handleMissionBatchTaskBeforeCheckCancelExec();
      }
    },
    handleReStartMission() {
      this.handleMissionStartMission();
    },
    async handleContinueFly(countDownTime) {
      // this.morePlaneFlyCheckVisible = false
      // this.isShowFlyCheck = false;
      // return
      this.isShowFlyCheck = false;
      sessionStorage.setItem(
        "airTaskRouteAry",
        JSON.stringify(this.airTaskRouteAry)
      );
      sessionStorage.setItem(
        "panoramaTaskRouteAry",
        JSON.stringify(this.panoramaTaskRouteAry)
      );

      // 批量任务
      if (this.isBatchTask) {
        if (countDownTime === 0) {
          // 批量任務每次執行
          await this.handleMissionBatchTaskBeforeCheckContinueExec();
        } else {
          // 批量任務開始執行
          let batchTaskIds = this.selectedTaskList.map(item => item.taskId);
          await this.handleMissionStartBatchTask(batchTaskIds);
          this.pauseMutliTaskList = true;
        }
      } else {
        // 单任务
        await this.handleMissionStartMission();
      }
    },
    handleManualDroneTask() {
      // 手动操作无人机
      if (!this.isShowFlyDroneCtrl) {
        this.$confirm("该操作存在风险, 是否要切换到手动操控模式?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(() => {
          this.isShowDistanceFly = false;
          this.handleOpenBatchStick();
          // this.handleNestOpenVirtualStick();
        });
      } else {
        this.isShowDistanceFly = false;
        this.handleCloseFlyCtrl();
      }
    },
    async handleOpenBatchStick() {
      const { code, msg } = await this.$post(
        "/crest/batch/open/virtual/stick",
        [this.nestDesc.id],
        { "Content-type": "application" }
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }
      this.isShowFlyDroneCtrl = true;
    },
    async handleCloudPlatformDirection(isPitch, pitchAngle, rollAngle) {
      const [err, { code, msg }] = await OtherHttp.nestControlGimbal({
        nestId: this.nestDesc.id,
        isPitch,
        pitchAngle,
        rollAngle
      });
      if (err || code !== 20000) {
        console.error(err);
        return this.$message.error(msg);
      }

      this.$message.success(msg);
    },
    async handleShootModeActive(model) {
      const { id: nestId } = this.nestDesc;
      const [err, { code, msg }] = await OtherHttp.nestM300SwitchCamera({
        nestId,
        model
      });

      if (err || code !== 20000) {
        return this.$message.error(msg);
      }

      this.$message.success(msg);
    },
    async handleCloudPlatformShoot() {
      const { id: nestId } = this.nestDesc;
      const [err, { code, msg }] = await OtherHttp.nestStartPhotograph(nestId);

      if (err || code !== 20000) {
        console.error(err);
        return this.$message.error(msg);
      }

      this.$message.success(msg);
    },
    async handleMissionCancelTaskOfOne({ id: taskId }) {
      const { id: nestId } = this.nestDesc;
      const [
        err,
        { code, msg }
      ] = await MissionHttp.missionCancelBatchTaksOfOne({
        nestId,
        taskId
      });

      if (err || code !== 20000) {
        console.error(err);
        return this.$message.error("取消失败重试");
      }

      this.$message.success(msg);
    },
    async handleNestOpenVirtualStick() {
      const { id: nestId } = this.nestDesc;
      const [err, { code, msg }] = await NestHttp.nestOpenVirtualStick(nestId);

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "打开虚拟摇杆失败，请重试！");
      }

      // this.isShowVirtualStick = true;
      this.isShowFlyDroneCtrl = true;
      this.$message.success(msg);
    },
    async handleCloseDroneControl() {
      const { id: nestId } = this.nestDesc;
      const [err, { code, msg }] = await NestHttp.nestCloseVirtualStick(nestId);

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "关闭虚拟摇杆失败，请重试！");
      }

      this.isShowVirtualStick = false;
      // this.$message.success(msg);
    },
    async handleNestControlVirtualStick({ pitch, roll, yaw, throttle }) {
      const { id: nestId } = this.nestDesc;
      const [err, { code, msg }] = await NestHttp.nestControlVirtualStick({
        nestId,
        pitch,
        roll,
        yaw,
        throttle
      });

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "操作虚拟摇杆失败！");
      }

      // this.$message.success(msg);
    },
    async handleTaskFindTaskDetails(taskId, exe = false) {
      const [err, { code, param, msg }] = await TaskHttp.taskFindTaskDetails(
        taskId
      );

      if (err || code !== 20000) {
        console.error(err);
        return this.$message.error(msg || "获取任务详情错误，请重试！");
      }

      const {
        taskDetailsDto: { airLineType, airLineMap, taskType }
      } = param;

      if (taskType == 4) {
        this.dynamicTaskPoints = {
          keys: Object.keys(airLineMap),
          map: airLineMap,
          taskType
        };
      }
      this.airTaskRouteAry.push({
        taskId,
        airLineType,
        airLineMap:
          taskType == 4
            ? { "123": airLineMap[this.dynamicTaskPoints.keys[0]] }
            : airLineMap
      });
      if (exe && this.airTaskRouteAry.keys.length <= 1) {
        this.handleTaskExecuted();
      }
    },
    async handleTaskFindUnifyTaskDetail(taskId, curExecutingMissionIndex = 0) {
      const [
        err,
        { code, param, msg }
      ] = await TaskHttp.taskFindUnifyTaskDetail(taskId);

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(
          msg || "获取统一查询任务详情接口失败，请重试！"
        );
      }
      const {
        unifyTaskDto: { unifyAirLineJson, taskType }
      } = param;

      // const dataJson = JSON.parse(unifyAirLineJson);
      // let points = dataJson;
      // if (taskType !== 4) {
      //   points = dataJson.mapConfigs.points;
      // }
      // // debugger;
      const {
        mapConfigs: { points }
      } = JSON.parse(unifyAirLineJson);

      this.unifyTaskPoints = {
        taskType,
        points
      };

      // console.log(JSON.parse(unifyAirLineJson), '?');
      // points [[], []]
      // 只要获取points其中一个数组
      this.panoramaTaskRouteAry.push({
        taskId,
        taskType,
        points:
          taskType === 2 || taskType === 1
            ? points
            : points[curExecutingMissionIndex]
      });
    },
    async handleTaskFindFineTaskDetail(taskId, airLineType) {
      const [
        err,
        { code, param, msg }
      ] = await TaskHttp.taskFindUnifyTaskDetail(taskId);

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(
          msg || "获取统一查询任务详情接口失败，请重试！"
        );
      }
      // debugger;
      const {
        unifyTaskDto: { unifyAirLineJson }
      } = param;

      // const data = JSON.parse(unifyAirLineJson);
      // console.log(data);
      this.airTaskRouteAry.push({
        taskId,
        airLineType,
        airLineMap: { "123": unifyAirLineJson }
      });
    },
    async handleTaskListTaskOfManageNoPage(nestId) {
      const [
        err,
        { code, param, msg }
      ] = await TaskHttp.taskListTaskOfManageNoPage(nestId);

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "获取任务管理接口失败，请重试！");
      }

      const { list } = param;
      console.log(list);
    },
    async handleMissionStartMission() {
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
      this.isStartExecutedMission = true;
      this.isShowMissionOpearte = true;

      this.$message.success(msg);
    },
    async handleMissionStopMission() {
      const { id: nestId } = this.nestDesc;
      const [err, { code, msg }] = await MissionHttp.missionStopMission(nestId);

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "中止任务失败，请重试！");
      }

      this.$message.success(msg);
    },
    async handleMissionPauseBatchTask() {
      const { id: nestId } = this.nestDesc;
      const [err, { code, msg }] = await MissionHttp.missionPauseBatchTask(
        nestId
      );

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "暂停统一任务失败，请重试！");
      }

      this.$$message.success(msg);
    },
    async handleMissionStopBatchTask() {
      const { id: nestId } = this.nestDesc;
      const [err, { code, msg }] = await MissionHttp.missionStopBatchTask(
        nestId
      );

      if (err || code !== 20000) {
        console.error(err) || msg;
        return this.$message.error(msg || "中止统一任务失败，请重试！");
      }

      this.$message.success(msg);
    },
    async handleMissionContinueBatchTask() {
      const { id: nestId } = this.nestDesc;
      const [err, { code, msg }] = await MissionHttp.missionContinueBatchTask(
        nestId
      );

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "跳过统一任务失败，请重试！");
      }

      this.$message.success(msg);
    },
    async handleMissionEndBatchTask() {
      const { id: nestId } = this.nestDesc;
      const [err, { code, msg }] = await MissionHttp.missionEndBatchTask(
        nestId
      );

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "结束统一任务失败，请重试！");
      }

      this.$message.success(msg);
    },
    async handleMissionRestartBatchTask() {
      const { id: nestId } = this.nestDesc;
      const [err, { code, msg }] = await MissionHttp.missionRestartBatchTask(
        nestId
      );

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "重新开始统一任务失败，请重试！");
      }

      this.$message.success(msg);
    },
    async handleNestAircraftRepush() {
      const { id: nestId } = this.nestDesc;
      const [err, { code, msg }] = await NestHttp.nestAircraftRepushStream(
        nestId
      );

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "重新推流失败，请重试！");
      }

      this.$message.success(msg);
    },
    async handleGisdataFileRoute() {
      const [err, { code, param, msg }] = await OtherHttp.gisDataFileRouteBy();

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "获取图层列表错误，请重试！");
      }

      const { gisdataFileRouteEntityList } = param;
      console.log(gisdataFileRouteEntityList);
    },
    async handleMissionTestStopMission(taskId) {
      const [err, { code, msg }] = await MissionHttp.missionTestStopMission(
        taskId
      );

      if (err || code !== 20000) {
        console.log(err);
        return this.$message.error(err || msg || "终止任务失败请重试！");
      }

      this.$message.success(msg);
    },
    async handleMissionBatchTaskBeforeCheckContinueExec() {
      const { id: nestId } = this.nestDesc;
      const [
        err,
        { code, msg }
      ] = await MissionHttp.missionBatchTaskBeforeCheckContinueExec(nestId);

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "任务批量启动失败，请重试！");
      }

      this.$message.success(msg);
    },
    async handleMissionBatchTaskBeforeCheckCancelExec() {
      const { id: nestId } = this.nestDesc;
      const [
        err,
        { code, msg }
      ] = await MissionHttp.missionBatchTaskBeforeCheckCancelExec(nestId);

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "任务批量取消失败，请重试！");
      }

      this.$message.success(msg);
    },
    async handleMissionStartBatchTask(taskIdList) {
      const [err, { code, msg }] = await MissionHttp.missionStartBatchTask({
        taskIdList,
        flightStrategy: this.flightStrategy,
        gainDataMode: 0,
        gainVideo: 1
      });

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "暂停批量任务失败，请重试！");
      }

      this.$message.success(msg);
    },
    async handleMissionPhotoResultStopGetMedia() {
      const [
        err,
        { code, msg }
      ] = await MissionHttp.missionPhotoResultStopGetMedia({
        nestUuid: this.nestDesc.uuid,
        missionRecordId: this.singleMissionRecordId
      });

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "暂停获取任务结果失败，请重试！");
      }

      this.showSyncServer = false;
      this.showSyncCps = false;
      this.$message.success(msg);
    },
    async handleMissionTestTaskBeforeCheck() {
      const { uuid } = this.nestDesc;
      const [err, { code, msg }] = await MissionHttp.missionTestTaskBeforeCheck(
        uuid
      );

      if (err || code !== 20000) {
        console.error(err);
        return this.$message.error(msg || "重新检查失败，请重试！");
      }
    }
  }
};
</script>

<style lang="scss" scoped>
@import "./base.scss";

.dispatch-center-desc {
  height: calc(100% - #{$subtractNav});
  padding-top: 0.7rem;
  background-color: rgba($color: #000000, $alpha: 0.1);
  position: relative;
}
.dispatch-center-desc-concision {
  height: calc(100% - 0.2rem);
  padding-top: 0.1rem;
}
</style>  