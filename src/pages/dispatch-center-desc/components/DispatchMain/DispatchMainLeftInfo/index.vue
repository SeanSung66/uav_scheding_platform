<template>
  <InfoWrap>
    <ContentWrap
      v-if="nestType == 2 || nestType == 0 || nestType == 1 || nestType == 5 || nestType == 3"
      :height="nestType == 3 ? '40%' : '49.5%'"
      ref="wrap"
    >
      <HeaderWrap>
        <div class="nest-title">
          {{ nestDesc.nestName }}
          <img
            v-if="nestDesc.maintenanceState == 1"
            class="nest-fix"
            src="../../../image/icon_fixing.png"
            alt="维修中"
          >
        </div>
      </HeaderWrap>
      <div class="dcdm-info_station_status">
        <DispatchMainLeftInfoStatusLink :stationLinkStatusMap="stationLinkStatusMap" />
        <DispatchMainLeftInfoStatusOpearte
          :batteryList="batteryList"
          :nestDynamicState="nestDynamicState"
          :droneDynamicState="droneDynamicState"
          :stationRelatedStatusMap="stationRelatedStatusMap"
          :nestExecutingState="nestExecutingState"
          :nestId="nestDesc.id"
          :simpleNestDroneType="simpleNestDroneType"
        />
      </div>
    </ContentWrap>

    <ContentWrap
      v-if="nestType == 100"
      ref="wrap"
    >
      <HeaderWrap>
        <div class="nest-title">
          {{ nestDesc.nestName }}
        </div>
      </HeaderWrap>
      <div class="dcdm-info_station_status">
        <DispatchMainLeftInfoStatusLink :stationLinkStatusMap="cloudLinkStatusMap" />
        <div class="dcdm-isso_transform">
          <div class="dcdm-isso_transform_cabin">
            <span>编码状态：</span>
            <span>{{nestDynamicState.decodeState === 1 ? 'ON' : 'OFF'}}</span>
          </div>
          <div class="dcdm-isso_transform_platform">
            <span>解码状态：</span>
            <span>{{nestDynamicState.encodeState === 1 ? 'ON' : 'OFF'}}</span>
          </div>
        </div>
        <div class="cloud">
          <img
            class="cloud-img"
            src="../../../image/cloud.png"
          />
          <span class="cloud-fan">
            <img src="../../../image/icon_fan.png" />
            {{nestDynamicState.ccState === 1 ? 'ON' : 'OFF'}}
          </span>
        </div>
        <div class="cloud-cpu">
          <p class="cpu">
            <span>CPU</span>
            {{nestDynamicState.cpuTemperature}}℃
          </p>
          <ul class="list">
            <li
              v-for="(item, i) in nestDynamicState.cpuStateList"
              :key="i"
            >
              CPU {{i + 1}} <span>{{(item.utilizationRate * 100).toFixed(0)}}% {{item.mainFrequency}}GHz</span>
              <el-progress
                :percentage="item.utilizationRate * 100"
                :format="() => ''"
                :color="item.utilizationRate * 100 >= 80 ? '#ef2100' : '#fff'"
              ></el-progress>
            </li>
          </ul>
        </div>
        <div class="cloud-gpu">
          <p class="gpu">
            <span class="gpu-temperature">
              <span>GPU</span>
              {{nestDynamicState.gpuTemperature}}℃
            </span>

            <span class="gpu-usage">
              {{nestDynamicState.gpuState && (nestDynamicState.gpuState.utilizationRate * 100).toFixed(0)}}% {{nestDynamicState.gpuState && nestDynamicState.gpuState.mainFrequency}}MHz
            </span>
          </p>
          <el-progress
            :percentage="nestDynamicState.gpuState && nestDynamicState.gpuState.utilizationRate * 100"
            :format="() => ''"
            :color="nestDynamicState.gpuState && nestDynamicState.gpuState.utilizationRate * 100 >= 80 ? '#ef2100' : '#fff'"
          ></el-progress>
        </div>
      </div>
    </ContentWrap>

    <ContentWrap
      v-if="nestType == 10086"
      height="4.32rem"
      ref="wrap"
    >
      <HeaderWrap>
        <div class="nest-title">
          {{ nestDesc.nestName }}
        </div>
      </HeaderWrap>
      <div class="nest_station">
        <div class="nest_station_content">
          <div class="content">
            <img v-show="!smartList[0].isSelect" src="../../../image/nest_center.svg" alt="">
            <img v-show="smartList[0].isSelect" src="../../../image/nest_center_select.png" alt="">
            <div class="plane" v-show="item.type != 'nest'" :class="[item.type,{'plane_select':item.isSelect}]" v-for="(item,index) in smartList" :key="index"></div>
          </div>
        </div>
        <div class="nest_plane_change">
          <div class="title">-<span style="margin:0 .1rem">切换设备</span>-</div>
          <div class="more_smart">
            <div class="smart" v-for="(item,index) in smartList" :key="index">
              <img @click="checkToSmart(index)" v-show="!item.isSelect" :src='require(`../../../image/${item.type}.svg`)' alt="">
              <img v-show="item.isSelect" :src='require(`../../../image/${item.type}_select.svg`)' alt="">
            </div>
          </div>
        </div>
      </div>
    </ContentWrap>

    <ContentWrap :height="missionUnfoldHeight">
      <HeaderWrap>
        <div class="dcdm-info_header_mission">
          <span>任务详情</span>
          <span class="dcdm-info_header_mission_unfold">
            <i
              :style="{
                                backgroundPositionX: isMissionUnfold
                                    ? '-10.24rem'
                                    : '-9.92rem',
                            }"
              @click="handleMissionUnfold"
            />
          </span>
        </div>
      </HeaderWrap>
      <DispatchMainLeftInfoTaskProgress
        v-if="!isMorePlanes"
        :isMissionUnfold="isMissionUnfold"
        :selectedTaskList="selectedTaskList"
        :flyTotalTime="flyTotalTime"
        :taskCurrentIndex="taskCurrentIndex"
      />
      <DispatchMainLeftInfoMoreTask
        v-if="!isMorePlanes"
        v-show="selectedTaskListLength > 1"
        :isMissionUnfold="isMissionUnfold"
        :selectedTaskList="selectedTaskList"
        @handle-cancel-all-mutli-task-list="
                    handleCancelAllMutliTaskList
                "
      />
      <DispatchMainLeftInfoTaskOpearted
        v-if="!isMorePlanes"
        v-show="selectedTaskListLength"
        :selectedMissionId="selectedMissionId"
        :opeartedDataMap="opeartedDataMap"
        :opeartedRecordingMap="opeartedRecordingMap"
        :curSelectedTask="curSelectedTask"
        :selectedTaskListLength="selectedTaskListLength"
        :isStartExecutedMission="isStartExecutedMission"
        @handle-data-storage-mode-click="handleDataStorageModeClick"
        :gainDataMode="gainDataMode"
        :gainVideoMode="gainVideoMode"
        @handle-recording-video-mode-click="
                    handleRecordingVideoModeClick
                "
        @handle-task-opearted-cancel="handleTaskOpeartedCancel"
      />
      <DispatchMainLeftInfoTaskExecuteMission
        v-if="!isMorePlanes"
        :isMissionUnfold="isMissionUnfold"
        :selectedTaskListLength="selectedTaskListLength"
        :missionProgressList="missionProgressList"
        :isStartExecutedMission="isStartExecutedMission"
        :simpleNestDroneType="simpleNestDroneType"
        @handle-seleted-mission-progress-list="
                    handleSelectedMissionProgressList
                "
      />
      <DispatchMainLeftInfoTaskExecutedBtn
        v-if="!isMorePlanes"
        :nestDesc="nestDesc"
        :selectedTaskListLength="selectedTaskListLength"
        :isStartExecutedMission="isStartExecutedMission"
        :startMutliTaskList="startMutliTaskList"
        :reStartMutliTaskList="reStartMutliTaskList"
        :pauseMutliTaskList="pauseMutliTaskList"
        @handle-task-executed="handleTaskExecuted"
        @handle-task-special-executed="handleTaskExecutedSpecial"
        @handle-re-start-mutli-task-list="handleReStartMutliTaskList"
        @handle-start-mutli-task-list="handleStartMutliTaskList"
        @handle-pause-mutli-task-list="handlePauseMutliTaskList"
        @handle-countinue-mutli-task-list="handleContinueMutliTaskList"
        @handle-cancel-mutli-task-list="handleCancelMutliTaskList"
      />
      <!-- 一巢多机-------------------------------------- -->
      <DispatchMorePlaneTaskList
        v-if="isMorePlanes"
        :selectedTaskList="selectedTaskList"
        @handle-flight-operation="handleFlightOperation"
      ></DispatchMorePlaneTaskList>
    </ContentWrap>
  </InfoWrap>
</template>

<script>
import HeaderWrap from "../common/HeaderWrap";
import ContentWrap from "../common/ContentWrap";
import InfoWrap from "../common/InfoWrap";
import DispatchMainLeftInfoStatusLink from "./DispatchMainLeftInfoStatusLink";
import DispatchMainLeftInfoStatusOpearte from "./DispatchMainLeftInfoStatusOpearte";
import DispatchMainLeftInfoTaskProgress from "./DispatchMainLeftInfoTaskProgress";
import DispatchMainLeftInfoMoreTask from "./DispatchMainLeftInfoMoreTask";
import DispatchMainLeftInfoTaskOpearted from "./DispatchMainLeftInfoTaskOpearted";
import DispatchMainLeftInfoTaskExecuteMission from "./DispatchMainLeftInfoTaskExecuteMission";
import DispatchMainLeftInfoTaskExecutedBtn from "./DispatchMainLeftInfoTaskExecutedBtn";
import DispatchMorePlaneTaskList from './DispatchMorePlaneTaskList.vue'

export default {
  props: {
    nestDesc: {
      type: Object,
      default: () => {}
    },
    nestDynamicState: {
      type: Object,
      default: () => {}
    },
    droneDynamicState: {
      type: Object,
      default: () => {}
    },
    isStartExecutedMission: {
      type: Boolean,
      default: false
    },
    batteryList: {
      type: Array,
      default: () => []
    },
    stationLinkStatusMap: {
      type: Array,
      default: () => []
    },
    stationRelatedStatusMap: {
      type: Array,
      default: () => []
    },
    cloudLinkStatusMap: {
      type: Array,
      default: () => []
    },
    opeartedDataMap: {
      type: Array,
      default: () => []
    },
    opeartedRecordingMap: {
      type: Array,
      default: () => []
    },
    selectedTaskList: {
      type: Array,
      default: () => []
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
      type: Boolean,
      default: false
    },
    pauseMutliTaskList: {
      type: Boolean,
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
    simpleNestDroneType: {
      type: String,
      default: '0'
    }
  },
  components: {
    HeaderWrap,
    ContentWrap,
    InfoWrap,
    DispatchMainLeftInfoStatusLink,
    DispatchMainLeftInfoStatusOpearte,
    DispatchMainLeftInfoTaskProgress,
    DispatchMainLeftInfoMoreTask,
    DispatchMainLeftInfoTaskOpearted,
    DispatchMainLeftInfoTaskExecuteMission,
    DispatchMainLeftInfoTaskExecutedBtn,
    DispatchMorePlaneTaskList
  },
  computed: {
    curSelectedTask() {
      if (this.selectedTaskList.length === 1) {
        return this.selectedTaskList[0];
      } else if (this.selectedTaskList.length > 1) {
        return this.selectedTaskList[this.taskCurrentIndex]
      }
      return {};
    },
    selectedTaskListLength() {
      return this.selectedTaskList.length;
    },
    missionUnfoldHeight() {
      if(this.nestType == 10086){
        return this.isMissionUnfold ? "100%" : "calc(100% - 4.4rem)";
      }else if(this.nestType == 3){
        return this.isMissionUnfold ? "100%" : "59%";
      }else{
        return this.isMissionUnfold ? "100%" : "49.5%";
      }
    },
    nestType() {
      return Number(this.$route.query.type);
    },
    isMorePlanes(){
      // return Number(this.$route.query.type) == 10086
      return false
    }
  },
  watch: {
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

        if (nextValue.length === 1 && this.missionProgressList.length === 1) {
          this.selectedMissionId = this.missionProgressList[0].missionId;
        }
      }
    },
    nestDesc() {
      this.getSecuringStatus();
    }
  },
  data() {
    return {
      selectedMissionId: 0,
      isMissionUnfold: false,
      state: false,
      missionProgressList: [],
      smartList:[
        {
          type:'nest',
          isSelect:true,
        },
        {
          type:'plane_01',
          isSelect:false,
        },
        {
          type:'plane_02',
          isSelect:false,
        },
        {
          type:'plane_03',
          isSelect:false,
        },
        
      ]
    };
  },
  beforeDestroy() {
    if (this.$refs.wrap.$el) {
      this.$refs.wrap.$el.removeEventListener("transitionend", null);
    }
  },
  mounted() {
      console.log("------------", this.nestDesc);
  },
  methods: {
    checkToSmart(index){
      this.smartList.forEach((item,sIndex)=>{
        item.isSelect = false
        if(sIndex == index){
          item.isSelect = true
        }
      })
      this.$emit('handle-check-smart',this.smartList[index])
    },
    handleFlightOperation(){
      this.$emit('handle-flight-operation')
    },
    getSecuringStatus() {
      this.$get(
        `maintenance/get/nest/maintenance/state/${this.nestDesc.id}`
      ).then(({ code, param }) => {
        if (code == 20000) {
          this.state = Boolean(Number(param.state));
        } else {
          this.$message.error("查询维保状态失败");
        }
      });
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
    handleCancelAllMutliTaskList() {
      this.$emit("handle-cancel-all-mutli-task-list");
    },
    handleDataStorageModeClick(value) {
      this.$emit("handle-data-storage-mode-click", value);
    },
    handleRecordingVideoModeClick(value) {
      this.$emit("handle-recording-video-mode-click", value);
    },
    handleTaskOpeartedCancel(taskId) {
      this.$emit("handle-task-opearted-cancel", taskId);
    },
    handleSelectedMissionProgressList(selectedItem,value, i) {
      this.selectedMissionId = selectedItem.missionId;
      this.$emit("handle-seleted-mission-progress-list", selectedItem,value, i);
    },
    handleMissionUnfold() {
      this.isMissionUnfold = !this.isMissionUnfold;
      if (this.isMissionUnfold) {
        this.$refs.wrap.$el.style.height = "0%";
        this.$refs.wrap.$el.addEventListener("transitionend", () => {
          this.$refs.wrap.$el.style.display = "none";
        });
      } else {
        this.$refs.wrap.$el.style.display = "inline-block";
        requestAnimationFrame(() => {
          if(this.nestType == 10086){
            this.$refs.wrap.$el.style.height = "4.32rem";
          }else if(this.nestType == 3){
            this.$refs.wrap.$el.style.height = "40%";
          }else{
            this.$refs.wrap.$el.style.height = "49.5%";
          }
        });
        this.$refs.wrap.$el.addEventListener("transitionend", () => {
          this.$refs.wrap.$el.style.display = "inline-block";
        });
      }
    }
  }
};
</script>

<style lang="scss" scoped>
@import "../../../base.scss";

.dcdm-info_header_mission {
  display: flex;
  justify-content: space-between;
  padding: 0 pxToRem(10px);
  align-items: center;
  &_unfold {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    height: pxToRem(24px);
    width: pxToRem(104px);
    background: rgba(5, 29, 40, 0.6);
    clip-path: polygon(100% 0, 100% 70%, 92% 100%, 0 100%, 0 0);
    > i {
      // @include baseIconImage(-1024px, -32px);
      @include baseIconImage(-992px, -32px);
      margin-right: pxToRem(12px);
      @include baseIconStyle(16px, 16px);
      cursor: pointer;
    }
  }
}
.nest-title {
  display: flex;
  align-items: center;
  justify-content: center;
  .nest-fix {
    width: 12px;
    margin-left: 3px;
  }
}
.nest_station{
  height: calc(100% - .48rem);
  padding: 0 .08rem;
  box-sizing: border-box;
  .nest_station_content{
    position: relative;
    width: 100%;
    height: 2.64rem;
    background-image: url('../../../image/nest_bg.svg');
    background-size: 100% 100%;
    .content{
      position: absolute;
      width: 100%;
      height: 100%;
      img{
        position: absolute;
        width: 100%;
        height: 100%;
      }
      .plane{
        position: absolute;
        width: 1.5rem;
        height: .5rem;
        background-image: url('../../../image/nest_plane.svg');
      }
      .plane_01{
        bottom: .17rem;
        left: 50%;
        transform: translateX(-50%);
      }
      .plane_02{
        left: -.22rem;
        top: .63rem;
        transform: rotate(120deg);
      }
      .plane_03{
        right: -.22rem;
        top: .63rem;
        transform: rotate(240deg);
      }
      .plane_select{
        background-image: url('../../../image/nest_plane_select.svg');
      }
    }
  }
  .nest_plane_change{
    margin-top: .08rem;
    .title{
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      height: .21rem;
      background-color: rgba(255, 255, 255, 0.1);
    }
    .more_smart{
      display: flex;
      align-items: center;
      height: .8rem;
      .smart{
        margin-left: -.08rem;
        &:first-child {
          margin-left: 0rem;
        }
        &:nth-child(2n){
          margin-top: .12rem;
        }
        img{
          width: .72rem;
          height: .68rem;
          cursor: pointer;
        }
      }
    }
  }
}
.dcdm-info_station_status{
  height: calc(100% - .48rem);
}

.dcdm-isso_transform {
  display: flex;
  justify-content: space-between;
  padding: pxToRem(8px) pxToRem(16px);
  &_cabin,
  &_platform {
    width: pxToRem(120px);
    min-height: pxToRem(32px);
    line-height: pxToRem(32px);
    @include borderSolid(1px, "op2MainColor");
    text-align: center;
    font-size: pxToRem(14px);
    span:last-child {
      @include fontColor("mainColor");
    }
  }
  &_cabin {
    margin-right: pxToRem(8px);
  }
}

.cloud {
  position: relative;
  text-align: center;
  &-img {
    height: pxToRem(80px);
    width: pxToRem(144px);
  }
  &-fan {
    position: absolute;
    bottom: pxToRem(7px);
    right: pxToRem(16px);
    @include fontColor("mainColor");
  }
  &-cpu {
    padding: 0 pxToRem(16px);
    .cpu {
      margin-bottom: pxToRem(10px);
      font-size: pxToRem(14px);
      span {
        display: inline-block;
        width: pxToRem(42px);
        height: pxToRem(20px);
        line-height: pxToRem(20px);
        margin-right: pxToRem(8px);
        border-radius: pxToRem(2px);
        text-align: center;
        @include backgroundColor("mainColor");
        @include borderSolid(1px, "mainColor");
        color: #000;
      }
    }
    .list {
      display: flex;
      flex-wrap: wrap;
      li {
        width: 46%;
        margin-right: pxToRem(8px);
        margin-bottom: pxToRem(8px);
        span {
          color: rgba(255, 255, 255, 0.6);
        }
      }
    }
  }
  &-gpu {
    padding: 0 pxToRem(16px);
    // margin-top: pxToRem(16px);
    .gpu {
      margin-bottom: pxToRem(10px);
      display: flex;
      justify-content: space-between;
      align-items: center;
      &-temperature {
        font-size: pxToRem(14px);
        span {
          display: inline-block;
          width: pxToRem(42px);
          height: pxToRem(20px);
          line-height: pxToRem(20px);
          margin-right: pxToRem(8px);
          border-radius: pxToRem(2px);
          text-align: center;
          @include backgroundColor("mainColor");
          @include borderSolid(1px, "mainColor");
          color: #000;
        }
      }
      &-usage {
        font-size: pxToRem(12px);
        color: rgba(255, 255, 255, 0.6);
      }
    }
  }
}

/deep/ .el-progress {
  .el-progress-bar {
    padding: 0;
  }
  .el-progress-bar__outer {
    background-color: rgba(255, 255, 255, 0.2);
  }
}
</style>