<template>
  <el-drawer
    class="batchTask"
    title="批量任务"
    :visible.sync="batchTaskVisiable"
    :wrapperClosable="true"
    :show-close="true"
    :direction="direction"
    :modal="false"
    :before-close="handleClose"
  >
    <!-- 任务管理
    :with-header="false" -->
    <div :class="['left-list', { hide: showNestTask == false || hideNestTask }]">
      <div class="nest-list">
        <div class="nest-title">
          <span>基站列表</span>
        </div>
        <NestList
          :showStatus="true"
          :nestOrAppId="nestOrAppId"
          @showNestLive="handleNestInfo"
          @mold="handleMold"
        ></NestList>
      </div>
      <!-- @createTaskInfo="handleCreateTaskInfo($event)"
          @showNestTask="handleShowNestTask" -->
      <div class="task-list">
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
          :nest='nest'
          :nestType='nestType'
          :nestId="nestId"
          :nestName="nestName"
          :unitId="unitId"
          :nestPosition="nestPosition"
          :lastTimeSelectedTask="lastTimeSelected.nestMissionList"
        >
        </TaskList>
      </div>
    </div>
    <!-- 航线信息 -->
    <div
      class="bottom-box"
      :class="hideInfoBox"
    >
      <InfoBox
        ref="infobox"
        :info="airInfo"
        :showInfoTime="true"
      ></InfoBox>
    </div>
    <!-- cesium -->
    <div class="map-container">
      <!-- v-show="tabId != 1" -->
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
      <!-- <MapUi v-if="tabId==1" ref="leftearth"></MapUi> -->
    </div>
    <div
      class="mode_container"
      v-if="showModeChange"
    >
      <ModeChange
        :default-mode="planMode"
        @click="handleChangeMode"
      ></ModeChange>
    </div>
    <div class="right-box">
      <div :class="['item-content']">
        <div class="item-title">
          <span>已选任务</span>
        </div>
        <div
          v-for="nest in selectedTaskInfo"
          :key="nest.nestId"
          :class="['nest-box']"
        >
          <div class="nest-left">
            <div class="nest-top">
              <span
                class="nest-name"
                :title="nest.nestName"
              >
                <img :src="
                    require('../../../air-plan/components/images/icon_' +
                      (nest.nestType == 0
                        ? 'sit'
                        : nest.nestType == 1
                        ? 'mini'
                        : 'sit') +
                      '.png')
                  " />
                {{ nest.nestName }}
              </span>
            </div>
            <div
              class="nest-bottom"
              :title="nest.taskName"
            >{{ nest.taskName }}</div>
          </div>
          <img
            :src="require('../../img/'+$store.state.themes+'/close.svg')"
            class="dele-icon"
            @click="deleSelectedTask(nest)"
          >
        </div>
      </div>
      <div class="right-bottom">
        <!-- v-show="selectedTaskInfo.length" -->
        <DispatchMainLeftInfoTaskOpearted
          :opeartedDataMap="opeartedDataMap"
          :opeartedRecordingMap="opeartedRecordingMap"
          :batchTaskDataMap="lastTimeSelected.gainDataMode"
          :batchTaskRecordingMap="lastTimeSelected.gainVideo"
          :selectedTaskListLength="selectedTaskInfo.length"
          @handle-data-storage-mode-click="handleDataStorageModeClick"
          @handle-recording-video-mode-click="handleRecordingVideoModeClick"
        />

        <div class="check-item-box">
          <div class="flight-strategy">
            <el-radio
              v-model="flightStrategy"
              :label="0"
            >安全优先</el-radio>
            <el-radio
              v-model="flightStrategy"
              :label="1"
            >效率优先</el-radio>
          </div>
        </div>
        <div class="action-btn">
          <el-button
            size="small"
            @click="reset"
          >重置</el-button>
          <el-button
            size="small"
            class="save"
            @click="confirmSelect"
          >确定选择</el-button>
        </div>
      </div>
    </div>
  </el-drawer>
</template>

<script>
import {
  opeartedDataMap,
  opeartedRecordingMap
} from "@/pages/dispatch-center-desc/unit/map";
import Earth from "@/pages/air-plan/components/earth.vue";
import NestList from "@/components/nest-list";
import TaskList from "@/pages/air-plan/components/taskList";
import InfoBox from "@/pages/air-plan/components/infoBox";
import ModeChange from "@/pages/misstionPage/mode-change/index";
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
      nestOrAppId: null,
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
        id: "id"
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
          type: "satellite"
        },
        {
          id: 2,
          name: "openStreet地图",
          type: "street"
        }
      ],
      dynamicPlanShow: false, // 用于在动态模块显示infoBox
      planMode: 1,
      showModeChange: false,
      airInfoList: [],
      pointsList: [],
      takeOffLandAlt: 0 // 起降高度
    };
  },
  props: {
    batchTaskVisiable: {
      type: Boolean,
      default: false
    },
    lastTimeSelected: {
      type: Object,
      default: function() {
        return {};
      }
    }
  },
  watch: {
    unitId(val) {
      this.getUnitInfo(val);
    },
    lastTimeSelected(value) {
      this.selectedTaskInfo = value.nestMissionList;
    }
  },
  computed: {
    ...mapState(["isBatchTask"]),
    hideInfoBox() {
      if (this.dynamicPlanShow) {
        return "";
      } else if (!this.showNestTask || this.hideNestTask) {
        return "hide";
      }
    }
  },
  components: {
    Earth,
    NestList,
    TaskList,
    InfoBox,
    DispatchMainLeftInfoTaskOpearted,
    ModeChange
  },
  methods: {
    ...mapMutations(["setIsBatchTask"]),
    handleDataStorageModeClick(value) {
      console.log("value: ", value);
      this.storageDataMode = value;
      this.lastTimeSelected.gainDataMode = value;
    },
    handleRecordingVideoModeClick(value) {
      this.recordVideoMode = value;
      this.lastTimeSelected.gainVideo = value;
    },
    reset() {
      this.selectedTaskInfo = [];
      this.lastTimeSelected.gainDataMode = 0;
      this.lastTimeSelected.gainVideo = 1;
      this.storageDataMode = 0;
      this.recordVideoMode = 1;
      this.$refs.tasklist.setSelectTaskInfo([]);
    },
    confirmSelect() {
      let temp = {
        sysUserId: localStorage.getItem("sysUserId"),
        gainDataMode: this.storageDataMode,
        gainVideo: this.recordVideoMode,
        nestMissionList: this.selectedTaskInfo,
        flightStrategy: this.flightStrategy
      };
      this.$post("task/save/multi/nest/mission", temp).then(res => {
        if (res.code == 20000) {
          this.$message.success("保存任务成功");
          this.$emit("closeDrawer");
        } else {
          this.$message.error(`${res.msg || "保存任务失败"}`);
        }
      });
    },
    deleSelectedTask(nest) {
      this.$confirm("确认删除此任务?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        closeOnClickModal: true,
        customClass: "customMesgBox"
      })
        .then(() => {
          this.selectedTaskInfo.forEach((item, index) => {
            if (item.nestId == nest.nestId) {
              this.selectedTaskInfo.splice(index, 1);
              this.$refs.tasklist.setSelectTaskInfo(this.selectedTaskInfo);
              console.log("this.$refs.tasklist: ", this.$refs.tasklist);
            }
          });
        })
        .catch(() => {});
    },
    selectTask(item) {
      // console.log('item: ', item);
      // let temp = []
      // Object.keys(item).forEach(key => {
      //   temp.push(item[key])
      // })
      // this.selectedTaskInfo = temp
      this.selectedTaskInfo = item;
      console.log("this.selectedTaskInfo: ", this.selectedTaskInfo);
    },
    // 获取单位信息
    getUnitInfo(id) {
      this.fileList = [];
      this.$post("/sysUnit/getSysUnit", {
        id: id
      }).then(res => {
        const { sysUnitEntity } = res.param;
        this.unitPosition = [
          sysUnitEntity.longitude,
          sysUnitEntity.latitude,
          1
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
      this.pointsList[item - 1].forEach(item => {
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
          photoCount: param.photoCount
        };
        const {
          mapConfigs: { points }
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points.forEach(item => {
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
          mapConfigs: { points }
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points[0].forEach(item => {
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
          photoCount: param.photoCount
        };
        const {
          mapConfigs: { points }
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points[0].forEach(item => {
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
      this.unitId = nest.unitId;
      this.nestAlt = nest.alt ? nest.alt : 0;
      setTimeout(() => {
        this.$refs.earth.removeAir();
        if (this.nestPosition[0] != undefined) {
          this.$refs.earth.drawNest(this.nestPosition, this.nest);
          this.$refs.earth.drawCircle(this.nestPosition);
        }
        // else {
        //   this.$refs.earth.drawNest(this.unitPosition);
        //   this.$refs.earth.drawCircle(this.unitPosition);
        // }
      }, 1000);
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
    }
  },
  mounted() {
    this.setIsBatchTask(true);
    if (JSON.parse(localStorage.getItem("subMenuAuth"))[0].type == 1) {
      this.mold = 1;
    } else {
      this.mold = 0;
    }
    if (this.$route.params.nestId) {
      this.nestOrAppId = this.$route.params.nestId;
    }
  },
  destroyed() {
    this.setIsBatchTask(false);
  }
};
</script>

<style lang="scss" scoped>
// /deep/.el-drawer {
//   width: 18.5rem !important;
//   background: none;
// }
.batchTask {
  width: 19.5rem !important;
  top: 0.64rem !important;
  height: calc(100% - 0.64rem) !important;
  /deep/.el-drawer {
    // background: url(/img/localStorage.getItem('themes')/center_bgc.png);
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
  height: calc(100%);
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
  width: 40%;
  height: 1.2rem;
  left: 40%;
  bottom: 0;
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
  width: 40%;
  height: 100vh;
  z-index: 0;
  // @include borderSolid(1px, "op2MainColor");
  border-left: none;
  box-sizing: border-box;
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
    max-height: 74vh;
    overflow-y: auto;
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
</style>