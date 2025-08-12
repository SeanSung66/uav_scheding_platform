<template>
  <main class="dispatch-center-desc-main">
    <DispatchMainLeftInfo
      :stationRelatedStatusMap="computedStationRelatedStatusMap"
      :nestDesc="nestList"
      :nestDynamicState="m300NestAircraftInfoDto.m300NestInfoDto || {}"
      :droneDynamicState="m300NestAircraftInfoDto.m300AircraftInfoDto || {}"
      :batteryList="batteryList"
      :stationLinkStatusMap="stationLinkStatusMap"
      :opeartedDataMap="opeartedDataMap"
      :opeartedRecordingMap="opeartedRecordingMap"
      :cloudLinkStatusMap="computedCloudLinkStatusMap"
      :selectedTaskList="selectedTaskList"
      :isStartExecutedMission="isStartExecutedMission"
      :flyTotalTime="flyTotalTime"
      :taskCurrentIndex="taskCurrentIndex"
      :startMutliTaskList="startMutliTaskList"
      :reStartMutliTaskList="reStartMutliTaskList"
      :pauseMutliTaskList="pauseMutliTaskList"
      :gainDataMode="gainDataMode"
      :gainVideoMode="gainVideoMode"
      :nestExecutingState="nestExecutingState"
      :simpleNestDroneType="simpleNestDroneType"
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
      @handle-flight-operation="handleFlightOperation"
      @handle-check-smart="handleCheckSmart"
    />
    <DispatchMainCenterLive
      ref="centerLive"
      :isFlying="isFlying"
      :isAircraftConnected="isAircraftConnected"
      :nestList="nestList"
      :liveOpeartedMap="liveOpeartedMap"
      :airTaskRouteAry="airTaskRouteAry"
      :panoramaTaskRouteAry="panoramaTaskRouteAry"
      :aircraftLocation="aircraftLocation"
      :droneDynamicState="
                m300NestAircraftInfoDto.m300AircraftInfoDto || {}
            "
      :isShowShootPhotoPanel="isShowShootPhotoPanel"
      :selectedTaskList="selectedTaskList"
      :nestExecutingState="nestExecutingState"
      :cloudPlatformState="cloudPlatformState"
      :flyToPlaceLatLng="flyToPlaceLatLng"
      :stationLinkStatusMap="stationLinkStatusMap"
      :simpleNestDroneType="simpleNestDroneType"
      :isShowFlyDroneCtrl="isShowFlyDroneCtrl"
      @handle-re-start-mission="handleReStartMission"
      @handle-shoot-mode-active="handleShootModeActive"
      @handle-cloud-platform-shoot="handleCloudPlatformShoot"
      @handle-manual-drone-task="handleManualDroneTask"
      @handle-close-cloud-platform="handleCloseCloudPlatform"
      @handle-change-stick-setting="handleChangeStickSetting"
    />
    <DispatchMainRightInfo
      v-if="(nestType == 10086 && morePlaneMainRight != 'nest') || nestType != 10086"
      :nestId="nestId"
      :isAircraftConnected="isAircraftConnected"
      :droneRelatedStatusMap="computedDroneRelatedStatusMap"
      :droneFilghtInfoMap="droneFilghtInfoMap"
      :pauseOrExecute="m300NestAircraftInfoDto.m300NestInfoDto && m300NestAircraftInfoDto.m300NestInfoDto.pauseOrExecute"
      :droneDynamicState="
                m300NestAircraftInfoDto.m300AircraftInfoDto || {}
            "
      :isShowMissionOpearte="isShowMissionOpearte"
      @handle-manual-drone-task="handleManualDroneTask"
      @handle-shoot-photo-drone-task="handleShootPhotoDroneTask"
    />
    <DispatchMainRightMorePlaneInfo
      v-if="nestType == 10086 && morePlaneMainRight == 'nest'"
      :nestDesc="nestList"
      :nestDynamicState="m300NestAircraftInfoDto.m300NestInfoDto || {}"
      :batteryList="batteryList"
      :stationLinkStatusMap="stationLinkStatusMap"
      :stationRelatedStatusMap="computedStationRelatedStatusMap"
    ></DispatchMainRightMorePlaneInfo>
  </main>
</template>

<script>
import { NestHttp } from "../../unit/http";

import {
  batteryList,
  stationLinkStatusMap,
  stationRelatedStatusMap,
  stationRelatedStatusMapP4R,
  stationRelatedStatusMapSimple,
  droneRelatedStatusMap,
  cloudRelatedStatusMap,
  droneRelatedStatusMapP4R,
  opeartedDataMap,
  opeartedRecordingMap,
  liveOpeartedMap,
  droneFilghtInfoMap,
  cloudLinkStatusMap
} from "../../unit/map";
import DispatchMainLeftInfo from "./DispatchMainLeftInfo/index";
import DispatchMainCenterLive from "./DispatchMainCenterLive/index";
import DispatchMainRightInfo from "./DispatchMainRightInfo";
import DispatchMainRightMorePlaneInfo from './DispatchMainRightMorePlaneInfo.vue';

const droneStatusMap = new Map()
  .set("0", droneRelatedStatusMapP4R)
  .set("1", droneRelatedStatusMapP4R)
  .set("2", droneRelatedStatusMap)
  .set("3", droneRelatedStatusMapP4R)
  .set("5", droneRelatedStatusMapP4R)
  .set("10086", droneRelatedStatusMap)
  .set("100", cloudRelatedStatusMap);
const stationStatusMap = new Map()
  .set("0", stationRelatedStatusMapP4R)
  .set("1", stationRelatedStatusMapP4R)
  .set("2", stationRelatedStatusMap)
  .set("3", stationRelatedStatusMapSimple)
  .set("5", stationRelatedStatusMapP4R)
  .set("10086", stationRelatedStatusMap)
  .set("100", stationRelatedStatusMap);

export default {
  name: "DispatchMainCenter",
  components: {
    DispatchMainLeftInfo,
    DispatchMainCenterLive,
    DispatchMainRightInfo,
    DispatchMainRightMorePlaneInfo,
  },
  props: {
    nestId: {
      type: Number,
      required: true
    },
    simpleNestDroneType: {
      type: String,
      default: '0'
    },
    nestList: {
      type: Object,
      default: () => {}
    },
    isShowMissionOpearte: {
      type: Boolean,
      default: false
    },
    cloudPlatformState: {
      type: Boolean,
      default: false
    },
    isStartExecutedMission: {
      type: Boolean,
      default: false
    },
    m300NestAircraftInfoDto: {
      type: Object,
      required: true,
      default: () => {}
    },
    nestServerLinkedState: {
      type: Object,
      required: true,
      default: () => {}
    },
    selectedTaskList: {
      type: Array,
      default: () => {}
    },
    airTaskRouteAry: {
      type: Array,
      default: () => []
    },
    panoramaTaskRouteAry: {
      type: Array,
      default: () => []
    },
    aircraftLocation: {
      type: Object,
      default: () => {}
    },
    flyTotalTime: {
      type: Number,
      default: 0
    },
    taskCurrentIndex: {
      type: Number,
      default: 0
    },
    startMutliTaskList: {
      type: Boolean,
      default: false
    },
    reStartMutliTaskList: {
      tpye: Boolean,
      default: false
    },
    pauseMutliTaskList: {
      tpye: Boolean,
      default: false
    },
    gainDataMode: {
      type: Number,
      default: 0
    },
    gainVideoMode: {
      type: Number,
      default: 1
    },
    nestExecutingState: {
      type: Object,
      default: () => {}
    },
    flyToPlaceLatLng: {
      type: Object,
      default: () => {}
    },
    isShowFlyDroneCtrl: {
      type: Boolean,
      default: false,
    }
  },
  computed: {
    nestType() {
      return Number(this.$route.query.type);
    },
    droneRelatedStatusMap() {
      return droneStatusMap.get(String(this.$route.query.type));
    },
    stationRelatedStatusMap() {
      return stationStatusMap.get(String(this.$route.query.type));
    },
    computedLinkState() {
      const {
        m300NestInfoDto: { aircraftConnected, rcConnected, airSdMemoryUseRate, cpsMemoryUseRate } = {}
      } = this.m300NestAircraftInfoDto;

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
    computedStationRelatedStatusMap() {
      const {
        m300NestInfoDto = {},
        m300AircraftInfoDto = {}
      } = this.m300NestAircraftInfoDto;
      // sendTraffic
      return Object.keys(m300NestInfoDto).length ||
        Object.keys(m300AircraftInfoDto).length
        ? this.stationRelatedStatusMap.map(item => ({
            ...item,
            value: (m300NestInfoDto[item.key] || m300NestInfoDto[item.key] == 0) ? m300NestInfoDto[item.key] : m300AircraftInfoDto[item.key]
          }))
        : this.stationRelatedStatusMap;
    },
    computedCloudLinkStatusMap() {
      return cloudLinkStatusMap;
    },
    computedDroneRelatedStatusMap() {
      const { m300AircraftInfoDto = {} } = this.m300NestAircraftInfoDto;
      let isAircraftConnected =
        Number(this.$route.query.type) === 100
          ? true
          : this.isAircraftConnected;
      return Object.keys(m300AircraftInfoDto).length && isAircraftConnected
        ? this.droneRelatedStatusMap.map(item => ({
          ...item,
            value:
              (item.key === "alt" ||
              item.key === "aircraftAltitude" ||
              item.key === "distanceToHomePoint" || 
              item.key === "avgFrequencyInterference") && 
              m300AircraftInfoDto[item.key]
                ? m300AircraftInfoDto[item.key].toFixed(2)
                : m300AircraftInfoDto[item.key]
          }))
        : this.droneRelatedStatusMap;
    },
    isFlying() {
      const { m300NestInfoDto = {} } = this.m300NestAircraftInfoDto;
      return !!m300NestInfoDto.flying;
    },
    isAircraftConnected() {
      const { m300NestInfoDto = {} } = this.m300NestAircraftInfoDto;
      return (
        m300NestInfoDto.aircraftConnected === 1 ||
        Number(this.$route.query.type) === 100
      );
    }
  },
  watch: {
    async computedLinkState(nextValue) {
      const linkStatusUpdateValue = {
        ...nextValue
      };

      this.stationLinkStatusMap = this.stationLinkStatusMap.map(item => ({
        ...item,
        value: linkStatusUpdateValue[item.key] || 0
      }));
        // console.log('this.stationLinkStatusMap: ', this.stationLinkStatusMap);

    }
  },
  data() {
    return {
      batteryList,
      stationLinkStatusMap,
      opeartedDataMap,
      opeartedRecordingMap,
      liveOpeartedMap,
      droneFilghtInfoMap,
      cpsPercentage: 0,
      sdPercentage: 0,
      isShowShootPhotoPanel: false,
      timer: null,
      morePlaneMainRight:'nest'
    };
  },
  beforeDestroy() {
    clearInterval(this.timer);
  },
  methods: {    
    handleCheckSmart(value){
      this.morePlaneMainRight = value.type
      if(value.type == 'nest'){
        this.$refs.centerLive.handleMainModeChange(0)
      }else{
        this.$refs.centerLive.handleMainModeChange(1)
      }
    },
    handleCloseCloudPlatform(){
      this.$emit('handle-close-cloud-platform')
    },
    handleFlightOperation(){
      this.$emit('handle-flight-operation')
    },
    handleChangeStickSetting(item) {
      this.$emit('handle-change-stick-setting', item);
    },
    handleShootPhotoDroneTask() {
      this.isShowShootPhotoPanel = !this.isShowShootPhotoPanel;
    },
    handleShootModeActive(modal) {
      this.$emit("handle-shoot-mode-active", modal);
    },
    handleCloudPlatformShoot() {
      this.$emit("handle-cloud-platform-shoot");
    },
    handleCancelAllMutliTaskList() {
      this.$emit("handle-cancel-all-mutli-task-list");
    },
    handleTaskExecuted() {
      this.$emit("handle-task-executed");
    },
    handleTaskExecutedSpecial() {
      this.$emit("handle-task-special-executed");
    },
    handleReStartMutliTaskList() {
      this.$emit("handle-re-start-mutli-task-list");
    },
    handleStartMutliTaskList() {
      this.$emit("handle-start-mutli-task-list");
    },
    handlePauseMutliTaskList() {
      this.$emit("handle-pause-mutli-task-list");
    },
    handleContinueMutliTaskList() {
      this.$emit("handle-countinue-mutli-task-list");
    },
    handleCancelMutliTaskList() {
      this.$emit("handle-cancel-mutli-task-list");
    },
    handleTaskOpeartedCancel(taskId) {
      this.$emit("handle-task-opearted-cancel", taskId);
    },
    handleRemoveAirLine() {
      this.$refs.centerLive.removeAirLine();
    },
    handleDataStorageModeClick(value) {
      this.$emit("handle-data-storage-mode-click", value);
    },
    handleRecordingVideoModeClick(value) {
      this.$emit("handle-recording-video-mode-click", value);
    },
    handleSelectedMissionProgressList(selectedItem, value, i) {
      this.$emit(
        "handle-seleted-mission-progress-list",
        selectedItem,
        value,
        i
      );
    },
    handleManualDroneTask() {
      this.$emit("handle-manual-drone-task");
    },
    handleReStartMission() {
      this.$emit("handle-re-start-mission");
    },
  }
};
</script>

<style lang="scss" scoped>
@import "../../base.scss";

.dispatch-center-desc-main {
  display: flex;
  justify-content: space-around;
  width: 100%;
  padding: 0 .08rem;
  box-sizing: border-box;
  height: calc(100% - #{pxToRem(28px)});
  // padding-top: pxToRem(8px);
  // border: 1px solid red;
  background: {
    image: url(../../image/dispatch_cetner_bg.png);
    // color: $baseMainBackgroundColor;
  }
}
</style>