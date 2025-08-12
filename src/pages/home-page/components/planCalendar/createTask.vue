<template>
  <el-drawer
    class="createTask"
    :title="JSON.stringify(this.planInfo) != '{}' ? '编辑任务' : '新建任务'"
    :visible.sync="createdTaskVisiable"
    :wrapperClosable="true"
    :show-close="true"
    :direction="direction"
    :modal="false"
    :before-close="handleClose"
  >
    <div
      :class="['left-list', { hide: showNestTask == false || hideNestTask }]"
      :style="{'width': !hasOneSmart ? '40%' : '20%'}"
    >
      <div class="nest-list" v-show="!hasOneSmart">
        <div class="nest-title">
          <span>基站</span>
        </div>
        <NestList
          :showStatus="true"
          :nestOrAppId="nestOrAppId"
          @showNestLive="handleNestInfo"
          @handleHasOneSmart="handleHasOneSmart"
          @mold="handleMold"
        ></NestList>
      </div>
      <div class="task-list"
        :style="{'width': !hasOneSmart ? '50%' : '100%'}"
      >
        <TaskList
          ref="tasklist"
          @airrouteInfo="handleAirrouteInfo($event)"
          @airInfo="handleAirInfo($event)"
          @allInfo="handleAllInfo(arguments)"
          @handlePanoramaTask="handlePanoramaTask"
          @handleUnifyTask="handleUnifyTask"
          @removeCurrentAir="handleRemoveCurrentAir"
          @selectTask="selectTask"
          :mold="mold"
          :nest="nest"
          :nestType="nestType"
          :nestId="nestId"
          :nestName="nestName"
          :unitId="unitId"
          :nestPosition="nestPosition"
          :planInfo="planInfo"
        >
        </TaskList>
      </div>
    </div>
    <!-- 航线信息 -->
    <div class="bottom-box" 
        :class="hideInfoBox"
        :style="{'width': !hasOneSmart ? '60%' : '80%',
          'left': !hasOneSmart ? '40%' : '20%',
        }"
    >
      <InfoBox ref="infobox" :info="airInfo" :showInfoTime="true"></InfoBox>
    </div>
    <!-- cesium -->
    <div class="map-container"
        :style="{'width': !hasOneSmart ? '60%' : '80%',
          'left': !hasOneSmart ? '40%' : '20%',
        }"
    >
      <Earth
        ref="earth"
        @pointNum="handlePointNum(arguments)"
        @lineLength="handleLineLength($event)"
        @lineTakeOffLandAltLength="handleLineTakeOffLandAltLength($event)"
        @edit="handleEdit(arguments)"
        @pointIndex="handlePointIndex($event)"
        @toggleRemoveBtn="showRemoveMeasureAll"
        :dafaultAlt="dafaultAlt"
        :mold="mold"
        :takeOffLandAlt="takeOffLandAlt"
      ></Earth>
      <div class="taskSet">
        <TaskOperate
          @handleGainDataMode="handleGainDataMode"
          @handleGainVideoMode="handleGainVideoMode"
          :planInfo="planInfo"
        ></TaskOperate>
        <div class="radioCheck">
          <el-radio-group v-model="flightState">
            <el-radio :label="0">安全优先</el-radio>
            <el-radio :label="1">效率优先</el-radio>
          </el-radio-group>
        </div>
      </div>
    </div>
    <div class="mode_container" v-if="showModeChange">
      <ModeChange
        :default-mode="planMode"
        @click="handleChangeMode"
      ></ModeChange>
    </div>
    <CycleSelect
      @cancel-plan="handleClose"
      @refreshPlanList="refreshPlanList"
      :selectedTaskInfo="selectedTaskInfo"
      :getGainDataMode="getGainDataMode"
      :getGainVideoMode="getGainVideoMode"
      :flightState="flightState"
      :planInfo="planInfo"
    ></CycleSelect>
  </el-drawer>
</template>

<script>
import {
  opeartedDataMap,
  opeartedRecordingMap,
} from "@/pages/dispatch-center-desc/unit/map";
import Earth from "@/pages/air-plan/components/earth.vue";
import NestList from "@/components/nest-list";
import TaskList from "@/pages/air-plan/components/taskList";
import InfoBox from "@/pages/air-plan/components/infoBox";
import ModeChange from "@/pages/misstionPage/mode-change/index";
import TaskOperate from '../nestControl/components/taskOperate.vue'
import CycleSelect from './cycleSelect.vue'
import DispatchMainLeftInfoTaskOpearted from "@/pages/dispatch-center-desc/components/DispatchMain/DispatchMainLeftInfo/DispatchMainLeftInfoTaskOpearted";
import { mapState, mapMutations } from "vuex";

export default {
  data() {
    return {
      opeartedDataMap,
      opeartedRecordingMap,
      flightStrategy: 0,
      selectedTaskInfo: [],
      mold: 0, //终端类型，0：机巢，1：移动终端
      nestId: null, //机巢id
      nestName: "", //机巢名称
      storageDataMode: 0,
      recordVideoMode: 1,
      lastTimeDataMap: 0,
      lastTimeRecordingMap: 1,
      nestAlt: 0,
      unitId: null, //区域id
      unitPosition: null,
      nest: null,
      nestType: null,
      currMap: 2,
      nestPosition: [],
      createTaskInfo: null,
      airInfo: null,
      allInfo: {},
      drawer: true,
      showNestTask: true,
      hideNestTask: false,
      tabId: -1, // 0:航点飞行， 1：倾斜摄影， 2：全景模式, 3：本地航线 4: 动态规划
      showToolbar: false,
      showTips: false,
      alreadySetMouseEvent: false,
      pointNum: 0, //航点数
      currPointList: [], //坐标列表
      lineLength: 0, //航线长度
      lineTakeOffLandAltLength: 0, //航线总长(有起降高度，不算返航，暂时线状巡视有用)
      editInfo: [], //编辑信息
      pointIndex: null,
      sceneMode: "2D",
      dafaultAlt: 75, //默认行高
      // 图层管理相关
      layer_change: ["影像", "地形", "模型", "航线", "矢量"],
      data: [],
      defaultProps: {
        children: "",
        label: "name",
        type: "type",
        id: "id",
      },
      layer_cg: false,
      isactive: 0,
      mapactive: 0,
      is3D: false,
      pcMeasure: false,
      showMeasureClearAll: false,
      measureTitle: "点云测量开关,右键停止",
      measureRemoveTitle: "清除所有测量",
      direction: "rtl",
      mapList: [
        {
          id: 1,
          name: "天地图",
          type: "satellite",
        },
        {
          id: 2,
          name: "openStreet地图",
          type: "street",
        },
      ],
      dynamicPlanShow: false, // 用于在动态模块显示infoBox
      planMode: 1,
      showModeChange: false,
      airInfoList: [],
      pointsList: [],
      takeOffLandAlt: 0, // 起降高度
      getGainDataMode: 0,
      getGainVideoMode: 1,
      flightState:0,
      hasOneSmart:false
    };
  },
  props: {
    createdTaskVisiable: {
      type: Boolean,
      default: false,
    },
    nestOrAppId:null,
    planInfo:{
      type:Object,
      default: function() {
        return {};
      }
    },
  },
  watch: {
    unitId(val) {
      // console.log("val: ", val);
      this.getUnitInfo(val);
    }
  },
  computed: {
    ...mapState(["isCreateTask"]),
    hideInfoBox() {
      if (this.dynamicPlanShow) {
        return "";
      } else if (!this.showNestTask || this.hideNestTask) {
        return "hide";
      }
    },
  },
  components: {
    Earth,
    NestList,
    TaskList,
    InfoBox,
    DispatchMainLeftInfoTaskOpearted,
    ModeChange,
    TaskOperate,
    CycleSelect
  },
  methods: {
    ...mapMutations(["setIsCreateTask"]),
    //  只有一台设备的时候隐藏设备列表
    handleHasOneSmart(){
      this.hasOneSmart = true
    },
    refreshPlanList(){
      this.$emit('refreshPlanList')
    },
    handleGainDataMode(index) {
      this.getGainDataMode = index;
    },
    handleGainVideoMode(index) {
      this.getGainVideoMode = index;
    },
    handleDataStorageModeClick(value) {
      this.storageDataMode = value;
    },
    handleRecordingVideoModeClick(value) {
      this.recordVideoMode = value;
    },
    selectTask(item) {
      this.selectedTaskInfo = item;
    },
    // 获取单位信息
    getUnitInfo(id) {
      this.fileList = [];
      this.$post("/sysUnit/getSysUnit", {
        id: id,
      }).then((res) => {
        // console.log("res.param: ", res.param);
        const { sysUnitEntity } = res.param;
        this.unitPosition = [
          sysUnitEntity.longitude,
          sysUnitEntity.latitude,
          1,
        ];
      });
    },
    showRemoveMeasureAll(flag) {
      this.showMeasureClearAll = flag;
    },
    // 关闭图层列表
    handleClose() {
      this.$emit("closeDrawer");
    },

    handleChangeMode(item) {
      this.planMode = item;
      this.airInfo = this.airInfoList[item - 1];
      let info = [];
      this.pointsList[item - 1].forEach((item) => {
        info.push(item.location.lng, item.location.lat, item.location.alt);
      });
      this.$refs.earth.removeAir();
      this.$refs.earth.drawAir(info, null, false);
    },
    // 切换显示基站与任务列表
    handleShowNestTask(obj) {
      this.$refs.earth.drawNest(this.nestPosition, this.nestList);
      this.$refs.earth.drawCircle(this.nestPosition);
      if (obj.showNestTask) {
        this.$refs.tasklist.refreshTaskList();
        this.showToolbar = false;
        this.showTips = false;
        this.$refs.earth.resetMouseEvent(false);
        this.clear();
      }
      this.tabId = obj.taskType;
      this.showNestTask = obj.showNestTask;
    },
    // 创建任务信息 - first
    handleCreateTaskInfo(info) {
      if (!this.alreadySetMouseEvent) {
        // this.$refs.earth.setMouseEvent();
        this.alreadySetMouseEvent = true;
      }
      this.tabId = info.taskType;
      this.createTaskInfo = info;
      this.$refs.earth.removeAir();

      if (info.taskType == 0 || info.taskType == 2) {
        this.showToolbar = true;
        this.showTips = true;
        this.$refs.earth.resetMouseEvent(true);
      }
      if (info.taskType === 1) {
        this.showToolbar = true;
        this.showTips = true;
      }
    },
    handlePanoramaTask(param) {
      this.showModeChange = false;
      this.$refs.infobox.resetAirInfo();
      if (param) {
        this.airInfo = {
          pointCount: param.pointCount,
          predictMiles: param.predictMiles || 0,
          predictFlyTime: param.predictFlyTime,
          photoCount: param.photoCount,
        };
        const {
          mapConfigs: { points },
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points.forEach((item) => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.$refs.earth.removeAir();
        this.$refs.earth.drawAir(info);
      }
    },
    handleUnifyTask(param) {
      this.$refs.infobox.resetAirInfo();
      if (param.taskType == 7) {
        this.showModeChange = true;
        this.planMode = 1;
        this.airInfo = param.multiMissionExtraList[0];
        const {
          mapConfigs: { points },
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points[0].forEach((item) => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.$refs.earth.removeAir();
        this.$refs.earth.drawAir(info);

        this.airInfoList = param.multiMissionExtraList;
        this.pointsList = points;
      } else {
        this.showModeChange = false;
        this.airInfo = {
          pointCount: param.pointCount,
          predictMiles: param.predictMiles || 0,
          predictFlyTime: param.predictFlyTime,
          photoCount: param.photoCount,
        };
        const {
          mapConfigs: { points },
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points[0].forEach((item) => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.$refs.earth.removeAir();
        this.$refs.earth.drawAir(info);
      }
    },
    // 航线信息
    handleAirInfo(info) {
      // if (!info) {
      //   this.$refs.infobox.resetAirInfo();
      //   this.$refs.earth.removeAir();
      //   return;
      // }
      this.$refs.infobox.resetAirInfo();
      this.$refs.earth.removeAir();
      if (!info) return;
      this.airInfo = info;
    },
    handleAllInfo(info) {
      this.allInfo = info[0];
      this.nestId = info[1];
    },
    // 若删除当前正在预览的任务，则移除航线
    handleRemoveCurrentAir() {
      this.showModeChange = false;
      this.$refs.earth.removeAir();
      this.$refs.infobox.resetAirInfo();
    },
    // 基站信息
    handleNestInfo(nest) {
      this.nest = nest;
      this.nest.mold = this.mold;
      this.nestType = nest.nestType;
      this.nestId = nest.id;
      this.nestName = nest.nestName;
      this.nestPosition = [nest.lon, nest.lat, nest.alt];
      this.unitId =
        this.mold === 0 ? Number(localStorage.getItem("unit")) : nest.unitId;
      this.nestAlt = nest.alt ? nest.alt : 0;
      // setTimeout(() => {
        this.$refs.earth.removeAir();
        if (this.nestPosition[0] != undefined) {
          this.$refs.earth.drawNest(this.nestPosition, this.nest);
          this.$refs.earth.drawCircle(this.nestPosition);
        }
      // }, 1000);
      this.$refs.infobox.resetAirInfo();
    },
    handleMold(mold) {
      this.mold = mold;
    },

    // 航线航点信息
    handleAirrouteInfo(info) {
      this.showModeChange = false;
      this.$refs.earth.drawAir(info);
    },

    // 航线编辑-航点数
    handlePointNum(value) {
      this.pointNum = value[0];
      this.currPointList = value[1];
    },
    // 航线长度
    handleLineLength(value) {
      this.lineLength = value;
    },
    // 航线长度(有起降高度，不算返航)
    handleLineTakeOffLandAltLength(value) {
      this.lineTakeOffLandAltLength = value;
    },
    // 航点变化
    handleEdit(value) {
      this.editInfo = [...value];
    },
    // 选中点
    handlePointIndex(value) {
      this.pointIndex = value;
    },
    // 清除航点
    clear() {
      console.log("clear");
      this.$refs.earth.removeAllPoints();
      this.$refs.planList && this.$refs.planList.clearEditPoint();
      this.$refs.panorama && this.$refs.panorama.clearAllPoints();
    },

    // 地图切换
    handleSwitch(id) {
      if (this.currMap == id) return;
      if (id == 1) {
        this.currMap = id;
        this.$refs.earth.handleSwitchMap(3, "street");
      }
      if (id == 2) {
        this.currMap = id;
        this.$refs.earth.handleSwitchMap(1, "satellite");
      }
    },
  },
  mounted() {
    this.setIsCreateTask(true);
    if (JSON.parse(localStorage.getItem("subMenuAuth"))[0].type == 1) {
      this.mold = 1;
    } else {
      this.mold = 0;
    }
    if(JSON.stringify(this.planInfo) != '{}'){
      this.getGainDataMode = Number(this.planInfo.gainDataMode)
      this.getGainVideoMode = Number(this.planInfo.gainVideo)
      this.flightState = Number(this.planInfo.flightStrategy)
      this.selectedTaskInfo = [{
        nestId:this.planInfo.nestId,
        taskId:this.planInfo.taskId
      }]
    }
  },
  destroyed() {
    this.setIsCreateTask(false);
  },
};
</script>

<style lang="scss" scoped>
// /deep/.el-drawer {
//   width: 18.5rem !important;
//   background: none;
// }
.createTask {
  width: 19.5rem !important;
  height: 100% !important;
  z-index: 100000 !important;
  /deep/.el-drawer {
    @include bgUrl("/img/", "/center_bgc.png");
    background-size: cover;
    width: 17rem !important;
    // background: none;
  }
  /deep/.el-drawer__wrapper {
    position: fixed;
    right: 0rem;
    left: initial;
    z-index: 401;
    user-select: none;
    width: 18rem !important;
    background: rgba(5, 29, 40, 0.6);
    box-sizing: border-box;
  }
  /deep/ .el-drawer__header {
    margin-bottom: 0;
    padding: 5px 12px;
    color: white;
    font-size: 14px;
    @include borderSolid(1px, "op2MainColor");
  }
  /deep/ .el-drawer__close-btn {
    font-size: 14px;
  }
}
.left-list {
  position: absolute;
  width: 40%;
  height: calc(100% - .85rem);
  // padding-top: 0.64rem;
  left: 0;
  // background: rgba(5, 29, 40, 1);
  // background: url(/img/localStorage.getItem('themes')/center_bgc.png);
  // background-size: cover;
  display: -webkit-inline-box;
  transition: left 0.3s linear;
  z-index: 999;
  &.hide {
    left: -30%;
  }
  // 基站列表
  .nest-list {
    width: 50%;
    height: 100%;
    // top: 0.64rem;
    position: relative;
    @include borderSolid(1px, "op2MainColor");
    box-sizing: border-box;
    // 基站列表标题
    .nest-title {
      height: 0.4rem;
      display: flex;
      padding: 0 0.16rem;
      align-items: center;
      @include borderSolidBottom(1px, "op2MainColor");
      justify-content: space-between;
      // @include backgroundColor("op04MainColor")
    }
    /deep/.el-tabs__header{
      display: none!important;
    }
    .nest-list-box{
      padding-bottom: 0;
      height: calc(100% - .42rem);
      /deep/.el-tabs__content{
        height: 100%;
      }
    }
  }
  // 任务列表
  .task-list {
    width: 50%;
    height: 100%;
    top: 0;
    left: 0;
    position: relative;
    @include borderSolid(1px, "op2MainColor");
    box-sizing: border-box;
    &.hide {
      left: -23%;
    }
    .plan-list {
      height: 100%;
    }
  }
}
.bottom-box {
  position: absolute;
  width: 60%;
  height: 1.2rem;
  left: 40%;
  bottom: .54rem;
  z-index: 999;
  transition: bottom 0.3s linear;
  &.hide {
    bottom: -1.2rem;
  }
}
// 地图容器
.map-container {
  position: absolute;
  left: 40%;
  width: 60%;
  height: calc(100% - .85rem);
  z-index: 0;
  // @include borderSolid(1px, "op2MainColor");
  border-left: none;
  box-sizing: border-box;
  /deep/.cesium-viewer-animationContainer {
    display: none;
  }
  /deep/.cesium-viewer-bottom{
    display: none;
  }
  .taskSet{
    width: 3.5rem;
    height: 1rem;
    background: rgba(0,0,0,0.8);
    position: absolute;
    top: .08rem;
    right: .08rem;
    .radioCheck{
      position: absolute;
      bottom: .16rem;
      left: .3rem;
      /deep/.el-radio__input.is-checked + .el-radio__label{
        @include fontColor("mainColor");
      }
      /deep/.el-radio__input.is-checked .el-radio__inner{
        @include borderSolid(1px, "mainColor");
        @include backgroundColor("mainColor");
      }
      /deep/.el-radio{
        color: #fff;
      }
    }
  }
}
.mode_container {
  position: absolute;
  bottom: 1.2rem;
  right: calc(34% - 0.7rem);
  width: 2.96rem;
  z-index: 999;
}
.right-box {
  width: 20%;
  position: relative;
  left: 80%;
  @include borderSolidLeft(1px, "op2MainColor");
  height: 100%;
  .item-content {
    // padding-left: 0.16rem;
    // padding-right: 0.16rem;
    .item-title {
      padding: 5px 10px;
      @include borderSolidBottom(1px, "op2MainColor");
    }
    &.hide {
      display: none;
    }
    .nest-box {
      height: 0.9rem;
      // margin-top: 0.16rem;
      border-radius: 0.02rem;
      transition: 0.05s linear;
      @include borderSolidBottom(1px, "op2MainColor");
      box-sizing: border-box;
      display: flex;
      // flex-direction: column;
      // justify-content: center;
      justify-content: space-between;
      align-items: center;
      padding-left: 0.24rem;
      padding-right: 0.24rem;
      &:first-child {
        margin-top: 0;
      }
      &.active {
        @include backgroundColor("op1MainColor");
        .nest-top {
          @include fontColor("mainColor");
        }
        .nest-bottom {
          @include fontColor("op6MainColor");
        }
      }
      .nest-top {
        margin-bottom: 0.06rem;
        font-weight: 400;
        color: #fff;
        width: 92%;
        .nest-name {
          width: 2.7rem;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 0.16rem;
          margin-right: 0.16rem;
          img {
            width: 0.2rem;
            position: relative;
            top: 0.04rem;
            margin-right: 0.1rem;
          }
        }
      }
      .dele-icon {
        width: 15px;
        height: 15px;
        cursor: pointer;
        position: relative;
        right: 8px;
      }
      .nest-bottom {
        color: rgba(255, 255, 255, 0.6);
        font-size: 0.14rem;
        width: 92%;
      }
      .nest-bottom,
      .nest-name {
        display: inline-block;
        width: 2.7rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .nest-arow {
        position: absolute;
        right: 0.32rem;
        display: inline-block;
        width: 0.2rem;
        height: 0.32rem;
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
  }
  .right-bottom {
    width: 100%;
    position: absolute;
    bottom: 0;
    .check-item-box {
      height: 0.4rem;
      font-size: 0.16rem;
      font-weight: 400;
      color: #fff;
      .flight-strategy {
        display: flex;
        justify-content: space-around;
        align-items: center;
        width: 100%;
        /deep/ .el-radio__input.is-checked .el-radio__inner {
          @include borderSolid(1px, "mainColor");
          @include backgroundColor("mainColor");
        }
        /deep/ .el-radio__input.is-checked + .el-radio__label {
          @include fontColor("mainColor");
        }
      }
    }
  }
}
.action-btn {
  display: flex;
  justify-content: space-around;
  padding: 0 10px;
  .save {
    width: 2rem;
  }
  .el-button {
    // width: 0.88rem;
    height: 0.32rem;
    line-height: 0.06rem;
    @include borderSolid(1px, "op2MainColor");
    opacity: 1;
    // border-radius: 4px;
    background: none;
    padding: 0.2rem;
    @include fontColor("mainColor");
    // margin-left: 0.4rem;
    margin-bottom: 5px;
    &:hover {
      background: none;
      @include fontColor("mainColor");
    }
  }
  .el-button.is-plain:focus,
  .el-button.is-plain:hover {
    background: none;
    @include fontColor("mainColor");
  }
  .save {
    @include backgroundColor("mainColor");
    color: #051d28 !important;
    &:hover {
      @include backgroundColor("mainColor");
      color: #051d28;
    }
  }
}
/deep/.taskParameter{
  bottom: auto;
  top: .16rem;
  .parameterRecording{
    width: 40% !important;
  }
}
</style>
<style lang="scss">
.el-tooltip__popper{
  z-index: 100002 !important;
}
:focus-visible{
  outline: none !important;
}
</style>