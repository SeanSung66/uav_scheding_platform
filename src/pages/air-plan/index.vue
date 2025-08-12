<template>
  <div class="main-box" @click="isclick = 0">
    <!-- 任务管理 -->
    <div
      :class="['left-list', 
      { hide: (showNestTask == false || hideNestTask) && !hasOneSmart,
        hasOneSmarthide: (showNestTask == false || hideNestTask) && hasOneSmart,}]"
      :style="{'width': !hasOneSmart ? '32%' : '16%'}"
    >
      <div class="nest-list" v-show="!hasOneSmart">
        <!-- <div class="nest-title">
          <span>基站列表</span>
        </div> -->
        <!-- <NestList @nestInfo="handleNestInfo($event)"></NestList> -->
        <NestList
          :nestOrAppId="nestOrAppId"
          @showNestLive="handleNestInfo"
          @mold="handleMold"
          @handleHasOneSmart="handleHasOneSmart"
        ></NestList>
      </div>
      <div class="task-list"
        :style="{'width': !hasOneSmart ? '50%' : '100%'}"
      >
        <TaskList
          ref="tasklist"
          @airrouteInfo="handleAirrouteInfo($event)"
          @showNestTask="handleShowNestTask"
          @createTaskInfo="handleCreateTaskInfo($event)"
          @airInfo="handleAirInfo($event)"
          @allInfo="handleAllInfo(arguments)"
          @handlePanoramaTask="handlePanoramaTask"
          @handleUnifyTask="handleUnifyTask"
          @handleEditPanoramaAriLine="handleEditPanoramaAriLine"
          @handleEditFineInspection="handleEditFineInspection"
          @removeCurrentAir="handleRemoveCurrentAir"
          @handleUpdateTask="handleUpdateTask"
          :mold="mold"
          :nestType ='nestType'
          :nestId="nestId"
          :unitId="unitId"
          :nest="nest"
          :nestPosition="nestPosition"
        >
        </TaskList>
      </div>
      <div class="change-show" @click="hideList(0)" v-if="showNestTask" style="top: 1.24rem">
        <img :src="require('./components/images/' + this.$store.state.themes + '/double-'+ imgurl +'.svg')" alt="" />
      </div>
    </div>
    <!-- 航线规划 -->
    <div
      :class="['right-list', { hide: showNestTask == true || hidePlanList }]"
    >
      <div class="plan-list">
        <!-- 本地航线 -->
        <LocalMission
          ref="localmission"
          v-if="tabId == 3"
          @showPlan="handleShowPlan($event)"
          @airPointList="handleLocalAirPointList($event)"
          @pointId="handlePointIdAir"
          @handleLineLength="handleLineLength"
          @handleSumAutoMiles="handleSumAutoMiles"
          :editTaskInfo="allInfo"
          :editNestId="nestId"
          :mold="mold"
          :unitId="unitId"
          :nestAlt="nestAlt"
          :nest="nest"
          :createInfo="createTaskInfo"
          :pointNumEdit="pointNum"
          :currPointListEdit="currPointList"
          :lineLength="lineLength"
          :sumAutoMiles="sumAutoMiles"
          :editInfo="editInfo"
          :pointIndex="pointIndex"
          :drones="drones"
        />
        <!-- 线状巡视 -->
        <LinearInspection
          ref="linerInspection"
          v-if="tabId == 2"
          @showPlan="handleShowPlan($event)"
          @airPointList="handleAirPointList"
          @pointId="handlePointId($event)"
          @pointAlt="handlePointAlt(arguments)"
          @dafaultAlt="handleDefaultAlt($event)"
          @takeOffLandAlt="handleTakeOffLandAlt"
          @pathToRed="pathToRed"
          @showTolongWarning="showTolongWarning"
          :editTaskInfo="allInfo"
          :editNestId="nestId"
          :nest="nest"
          :mold="mold"
          :unitId="unitId"
          :createInfo="createTaskInfo"
          :pointNumEdit="pointNum"
          :currPointListEdit="currPointList"
          :lineTakeOffLandAltLength="lineTakeOffLandAltLength"
          :taskLength="taskLength"
          :editInfo="editInfo"
          :pointIndex="pointIndex"
          :drones="drones"
        />
        <!-- 通道巡视 -->
        <ChannelInspection
          ref="channelInspection"
          v-if="tabId == 12"
          @showPlan="handleShowPlan($event)"
          @airPointList="handleAirPointList($event)"
          @pointId="handlePointId($event)"
          @pointAlt="handlePointAlt(arguments)"
          @dafaultAlt="handleDefaultAlt($event)"
          @takeOffLandAlt="handleTakeOffLandAlt"
          :editTaskInfo="allInfo"
          :editNestId="nestId"
          :nest="nest"
          :mold="mold"
          :unitId="unitId"
          :createInfo="createTaskInfo"
          :pointNumEdit="pointNum"
          :currPointListEdit="currPointList"
          :lineTakeOffLandAltLength="lineTakeOffLandAltLength"
          :taskLength="taskLength"
          :editInfo="editInfo"
          :pointIndex="pointIndex"
          :drones="drones"
        />
        <!-- 航点飞行 -->
        <PlanList
          ref="planList"
          v-if="tabId == 0"
          @showPlan="handleShowPlan($event)"
          @airPointList="handleAirPointList"
          @pointId="handlePointId($event)"
          @pointAlt="handlePointAlt(arguments)"
          @pathToRed="pathToRed"
          @showTolongWarning="showTolongWarning"
          @handleDividedTaskLength="handleDividedTaskLength"
          @dafaultAlt="handleDefaultAlt($event)"
          @checkAirRouteCross="checkAirRouteCross"
          :taskLengthList="taskLengthList"
          :editTaskInfo="allInfo"
          :editNestId="nestId"
          :nest="nest"
          :mold="mold"
          :unitId="unitId"
          :nestAlt="nestAlt"
          :createInfo="createTaskInfo"
          :pointNumEdit="pointNum"
          :currPointListEdit="currPointList"
          :lineLength="lineLength"
          :sumAutoMiles="sumAutoMiles"
          @handleLineLength="handleLineLength"
          @handleSumAutoMiles="handleSumAutoMiles"
          :editInfo="editInfo"
          :pointIndex="pointIndex"
          :evidenceCollection="evidenceCollection"
          :drones="drones"
          :airSafe="airSafe"
        />
        <!-- 动态规划 -->
        <DynamicPlan
          ref="DynamicPlan"
          v-if="tabId == 4"
          @showPlan="handleShowPlan"
          @airPointList="handleAirPointLists"
          @showInfoBox="showDynamicInfoBox"
          @changeflightNum="changeflightNum"
          :mold="mold"
          :nest="nest"
          :unitId="unitId"
          :editTaskInfo="allInfo"
          :editNestId="nestId"
          :createInfo="createTaskInfo"
        />
        <!-- 倾斜模型 -->
        <!-- <MisstionPage
          ref="planLists"
          v-if="tabId == 6"
          @showPlan="handleShowPlan($event)"
          :editTaskInfo="allInfo"
          :editNestId="nestId"
          :nest="nest"
          :createInfo="createTaskInfo"
          :pointNumEdit="pointNum"
          :currPointListEdit="currPointList"
          :lineLength="lineLength"
          :editInfo="editInfo"
          :pointIndex="pointIndex"/>  -->

        <Orthgraphic
          ref="orth"
          v-if="tabId === 6 || tabId === 7"
          :mold="mold"
          :nest="nest"
          :drones="drones"
          :unitId="unitId"
          :editTaskInfo="allInfo"
          :editNestId="nestId"
          :createInfo="createTaskInfo"
          :routePointInfo="currPointList"
          :rectPointList="rectPointList"
          @showPlan="handleShowPlan($event)"
          @airPointList="handleOrthAirPointList"
          @showInfoBox="showDynamicInfoBox"
          @changeflightNum="changeflightNum"
          @toggleOrthAirInfo="toggleOrthAirInfo"
          @changePlanMode="changePlanMode"
          @setDrones="setDrones"
          @getMutilRoutePoints="getMutilRoutePoints"
        />
        <!-- 全景采集 -->
        <Panorama
          ref="panorama"
          v-if="tabId === 1"
          :editPanoramaInfo="editPanoramaInfo"
          :editNestId="nestId"
          :nest="nest"
          :createInfo="createTaskInfo"
          :mold="mold"
          :unitId="unitId"
          :drones="drones"
          :fenceStore="fanceData"
          :banfly="banfly"
          @showPlan="handleShowPlan"
          @pathToRed="pathToRed"
          @showTolongWarning="showTolongWarning"
          @showBanFlyWarning="showBanFlyWarning"
        />
        <!-- 精细巡检 -->
        <FineInspection
          ref="fineInspect"
          v-if="tabId === 5"
          :mold="mold"
          :unitId="unitId"
          :editTaskInfo="allInfo"
          :editNestId="nestId"
          :createInfo="createTaskInfo"
          @showPlan="handleShowPlan($event)"
          @airPointList="handleFineInspectAirPointList"
          @showInfoBox="showDynamicInfoBox"
          @changeflightNum="changeflightNum"
          @toggleTxtPointCloud="toggleTxtPointCloud"
          @changeSceneModeFineIns="changeSceneModeFineIns"
          :nest="nest"
        />
        <Substation
          v-if="tabId === 10"
          :nest="nest"
          :unitId="unitId"
          :createInfo="createTaskInfo"
          :editTaskInfo="allInfo"
          :mold="mold"
          @localAirPointList="handleLocalAirPointList"
          @dynamicAirPointList="handleAirPointLists"
          @changeflightNum="changeflightNum"
          @showPlan="handleShowPlan"
        />
        <SurroundingTheFlight
          v-if="tabId === 11"
          :nest="nest"
          :unitId="unitId"
          :mold="mold"
          :editNestId="nestId"
          :surroundCircle="surroundCircle"
          @showPlan="handleShowPlan"
          @dafaultAlt="handleDefaultAlt($event)"
        />
      </div>
      <div class="change-show" @click="hideList(1)" v-if="!showNestTask">
        <img :src="require('./components/images/' + this.$store.state.themes + '/double-'+ imgurl +'.svg')" alt="" />
      </div>
    </div>
    <!-- 航线信息 -->
    <div class="bottom-box" :style="{'width': !hasOneSmart ? '68%' : '84%'}" :class="hideInfoBox" v-show="showInfoBoxBottom">
      <InfoBox ref="infobox" :info="airInfo" :showInfoTime="true"></InfoBox>
    </div>
    <!-- cesium -->
    <div class="map-container">
        <!-- v-show="tabId != 1" -->
      <Earth
        ref="earth"
        :defaultAlt="dafaultAlt"
        :mold="mold"
        :takeOffLandAlt="takeOffLandAlt"
        :drone="drones"
        :curPlanMode="curPlanMode"
        :banfly="banfly"
        @pointNum="handlePointNum(arguments)"
        @lineLength="handleLineLength($event)"
        @sumAutoMiles="handleSumAutoMiles($event)"
        @lineTakeOffLandAltLength="handleLineTakeOffLandAltLength($event)"
        @taskLength="handleTaskLength($event)"
        @edit="handleEdit(arguments)"
        @pointIndex="handlePointIndex($event)"
        @toggleRemoveBtn="showRemoveMeasureAll"
        @handle-surrounding-flight="handelSurroundingFlight"
        @handle-orth-model="handelOrthModel"
        @showTolongWarning="showTolongWarning"
        @showBanFlyWarning="showBanFlyWarning"
        @setFence="setFence"
        @handleSelectLocalPoint="handleSelectLocalPoint"
        :haveLayer="false"
      ></Earth>
      <!-- <MapUi v-if="tabId==1" ref="leftearth"></MapUi> -->
    </div>
    <!-- 工具栏 -->
    <div class="toolbar" v-show="showToolbar">
      <div class="tool-btn" @click="remove()">
        <img :src="require('./components/images/'+$store.state.themes+'/remove-default.svg')" title="删除航点" />
      </div>
      <div class="tool-btn" @click="clearAllPoints()">
        <img :src="require('./components/images/'+$store.state.themes+'/clear-default.svg')" title="清空航点" />
      </div>
      <div class="tool-btn" @click="locate()">
        <img :src="require('./components/images/'+$store.state.themes+'/locate-default.svg')" title="航线定位" />
      </div>
      <div class="tool-btn" @click="toggleBanfly()">
        <img v-if="banfly" class="ban-fly" :src="require('./components/images/'+$store.state.themes+'/isbanfly.png')" title="禁飞区规划开关" />
        <img v-else class="ban-fly" src='./components/images/nobanfly.png' title="禁飞区规划开关" />
      </div>
    </div>
    <div class="toolbar" v-show="showToolbarFine">
      <div class="tool-btn" @click="clearFine()">
        <img :src="require('./components/images/'+$store.state.themes+'/clear-default.svg')" title="清空航点选择" />
      </div>
      <div class="tool-btn" @click="locateFine()">
        <img :src="require('./components/images/'+$store.state.themes+'/locate-default.svg')" title="航线定位" />
      </div>
    </div>
    <div class="fine-legend" v-show="showToolbarFine">
      <div class="item">
        <div class="circle" style="background: green"></div>
        <span>起点</span>
      </div>
      <div class="item">
        <div class="circle" style="background: rgb(178,178,178)"></div>
        <span>辅助点</span>
      </div>
      <div class="item">
        <div class="circle" style="background: white"></div>
        <span>拍照点</span>
      </div>
      <div class="item">
        <div class="circle" style="background:rgb(178,178,178);border-color:yellow;width:.1rem;height:.1rem;margin-left:.025rem"></div>
        <span>设备拍照点</span>
      </div>
    </div>
    <div class="toolbar" v-show="showToolbarOrth">
      <!-- <div class="tool-btn" @click="setOrthAirLine('fastCircle')">
        <img src="./components/images/icon_circle.png" title="机巢圆形测区" />
      </div> -->
      <div class="tool-btn" v-if="taskType===6" @click="setOrthAirLine('fastRect')">
        <img src="./components/images/icon_fast.png" title="机巢矩形测区" />
      </div>
      <div class="tool-btn" @click="setOrthAirLine('remove')">
        <img src="./components/images/icon_remove.png" title="删除点" />
      </div>
      <div class="tool-btn" @click="setOrthAirLine('reset')">
        <img src="./components/images/icon_reset.png" title="重置" />
      </div>
      <div class="tool-btn" @click="setOrthAirLine('previous')">
        <img src="./components/images/icon_back.png" title="上一步" />
      </div>
      <div class="tool-btn" @click="setOrthAirLine('next')">
        <img src="./components/images/icon_front.png" title="下一步" />
      </div>
      <div class="tool-btn" @click="toggleBanfly()">
        <img v-if="banfly" class="ban-fly" :src="require('./components/images/'+$store.state.themes+'/isbanfly.png')" title="禁飞区规划开关" />
        <img v-else class="ban-fly" src='./components/images/nobanfly.png' title="禁飞区规划开关" />
      </div>
    </div>

    <!-- 小提示 -->
    <div class="tips" v-if="showTips && showTipsLarge">
      <div class="close-btn">
        <span @click="showTipsLarge = false">x</span>
      </div>
      <div class="textarea">
        <span>{{ tipsText1 }}</span>
      </div>
      <div class="textarea">
        <span>{{ tipsText2 }}</span>
      </div>
    </div>
    <div class="tipsIcon" v-if="showTips && !showTipsLarge">
      <img class="img"  @click="showTipsLarge = true" :src="require('./components/images/'+$store.state.themes+'/tips.svg')" />
    </div>
    <!-- 超过2km提示 -->
    <div class="tips2" v-show="show2kmWarning">
      <div class="icon-alert">
        <img src="./components/images/alert.png" />
      </div>
      <div class="close-btn">
        <span @click="closeTolongWarning">x</span>
      </div>
      <div class="textarea">
        <span>{{ warningText }}</span>
      </div>
    </div>
    <!-- 禁飞限高区提示 -->
    <div class="tips3" v-show="showBanWarning">
      <div class="icon-alert">
        <img src="./components/images/alert.png" />
      </div>
      <div class="close-btn">
        <span @click="closeBanWarning">x</span>
      </div>
      <div class="textarea">
        <span>{{ warningTextBan }}</span>
      </div>
    </div>

    <!-- 地图切换开关 -->
    <div class="change-layer-box" @click.stop="layer_cg = !layer_cg">
      <img :src="require(`./components/images/${$store.state.themes}/map.svg`)" alt="" />
    </div>
    <!-- 地图切换列表 -->
    <!-- <transition name="fade">
      <div class="change-lays" v-show="layer_cg == true">
        <div
          v-for="(item, i) in mapList"
          :key="i"
          :class="{ active: mapactive == i }"
          @click="mapchange(item, i)"
        >
          {{ item.name }}
        </div>
      </div>
    </transition> -->
    <MapSwitch
      class="change-lays"
      v-show="layer_cg"
      @mapChange="mapchange"
    />

    <div class="change-layer-box-e" title="显示隐藏禁飞区" @click="changeBanFly">
      <img v-if="!banFlyStatus" src="./components/images/banFly.svg" alt="" class="icon"/>
      <img v-else :src="require(`./components/images/${$store.state.themes}/banFly.svg`)" alt="" class="icon"/>
    </div>
    <div
      class="change-layer-box-b"
      @click="layer_management = !layer_management"
    >
      <img :src="require(`./components/images/${$store.state.themes}/tab-layer.svg`)" alt="" />
    </div>
    <!-- 删除全部测量开关 -->
    <div class="change-layer-box-f"
      @click="handleRemoveMeasureAll"
      v-bind:title="measureRemoveTitle"
      v-show="showMeasureClearAll"
    >
      <!-- <span>X</span> -->
      <img :src="require('./components/images/'+$store.state.themes+'/remove-default.svg')" title="清除所有测量点" />
    </div>
    <!-- 点云测量开关 -->
    <!-- <div class="change-layer-box-d" @click="handleMeasureMode" v-bind:title="measureTitle">
      <span v-if="pcMeasure">ON</span>
      <span v-if="!pcMeasure">OFF</span>
    </div> -->
    <div class="change-layer-box-d">
      <MeasureTools
        ref="measureTools"
        :viewerStr="'viewerLine'"
        :measureIconShow="true"
        :isAirPlan="tabId!==-1"
        :notMeasure="[0,1,2,6,7].includes(tabId)"
        :isMapping="isMapping"
        @continueAirPlan="continueAirPlan"
        @measureState="measureState"
      >

      </MeasureTools>
    </div>
    <div class="change-layer-box-g">
      <MappingTools
        ref="mappingTools"
        :viewerStr="'viewerLine'"
        :notMeasure="[0,1,2,6,7].includes(tabId)"
        :isMeasure="isMeasure"
        @mappingState="mappingState"
        :isAirPlan="tabId!==-1"
        @continueAirPlan="continueAirPlan"
      >

      </MappingTools>
    </div>
    <!-- 二三维切换 -->
    <div class="change-layer-box-c" @click="handleSceneMode">
      <span v-if="!is3D">3D</span>
      <span v-if="is3D">2D</span>
    </div>

    <!-- 图层列表 -->
    <LayerTree
      ref="layerTree"
      v-show="layer_management"
      @handle-check="handleCheck"
      @handle-remove-layer="hadleRemoveLayer"
      @handle-flyto-layer="handleFlytoLayer"
    ></LayerTree>

    <div class="mode_container" v-if="showModeChange">
      <ModeChange :default-mode="planMode" :modelListProps="modelListProps" @click="handleChangeMode"></ModeChange>
    </div>
  </div>
</template>

<script>
import Earth from "./components/earth.vue";
// import NestList from "./components/nestList";
import NestList from "@/components/nest-list";
import MapSwitch from "@/components/common/mapSwitch";
import MeasureTools from "@/components/common/measureTools";
import TaskList from "./components/taskList";
import PlanList from "./components/planList";
import DynamicPlan from "./components/dynamicPlan";
import LinearInspection from "./components/linearInspection";
import ChannelInspection from "./components/channelInspection";
import LocalMission from "./components/localMission";
import InfoBox from "./components/infoBox";
// import MisstionPage from "../misstionPage";
import Panorama from "./components/panorama";
import FineInspection from './components/fineInspection';
import Substation from './components/substation';
import SurroundingTheFlight from './components/surroundingTheFlight';
import Orthgraphic from './components/orthgraphic';
import ModeChange from '../misstionPage/mode-change/index';
import LayerTree from './components/common/layer';
import MappingTools from "@/components/common/mappingTools";
import { mapMutations } from "vuex";

export default {
  data() {
    return {
      mold: 0,//终端类型，0：机巢，1：移动终端
      nestId: null,//机巢id
      nestOrAppId: -1,
      nestAlt: 0,
      unitId: null,//区域id
      unitPosition: null,
      nest:null,
      nestType:null,
      currMap: 2,
      nestPosition: [],
      createTaskInfo: null,
      airInfo: null,
      allInfo: {},
      editPanoramaInfo: null,
      drawer: true,
      showNestTask: true,
      hideNestTask: false,
      hidePlanList: false,
      imgurl: 'left',
      tabId: -1, // 0:航点飞行， 1：倾斜摄影， 2：全景模式, 3：本地航线 4: 动态规划
      showToolbar: false,
      showToolbarOrth: false,
      showToolbarFine: false,
      showTips: false,
      showTipsLarge: true,
      show2kmWarning: false,
      showBanWarning: false,
      checked:[],
      alreadySetMouseEvent: false,
      pointNum: 0, //航点数
      currPointList: [], //坐标列表
      rectPointList: [],
      lineLength: 0, //航线长度 -->航线总长
      sumAutoMiles:[], // 往返长度 目前航点给行有在用
      taskLengthList:[], //分段的任务长度，只有航点飞行在用
      lineTakeOffLandAltLength: 0, //航线总长(有起降高度，不算返航，暂时线状巡视有用)
      taskLength:0, // 单纯的航线长度， 使用到lineTakeOffLandAltLength 有在用
      editInfo: [], //编辑信息
      pointIndex: null,
      sceneMode: "2D",
      dafaultAlt: 75,//默认行高
      // 图层管理相关
      // layer_change: ["影像", "地形", "模型", "航线", "矢量"],
      // data: [],
      // defaultProps: {
      //   children: "nestInfo",
      //   label: "name",
      //   type: "type",
      //   id: "id",
      // },
      layer_management: false,
      banFlyStatus: false,
      layer_cg: false,
      // isactive: 0,
      mapactive: 0,
      is3D: false,
      pcMeasure: false,
      showMeasureClearAll: false,
      measureTitle: "点云测量开关,右键停止",
      measureRemoveTitle: "清除所有测量",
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
      takeOffLandAlt: 0,  // 起降高度
      surroundCircle: { dis: 100, entryPoint: { disToCenter: 0 } },
      evidenceCollection: false,
      modelListProps: [],
      drones: null,
      taskType: -1,
      curPlanMode: 1,
      warningText: "",
      warningTextBan: "",
      showInfoBoxBottom: true,
      fanceData: {},
      isMeasure: false,
      isMapping: false,
      banfly: true,
      hasOneSmart: false,
      airSafe: true
    };
  },
  watch: {
    unitId(val) {
      this.getUnitInfo(val);
    },
    nestId(){
      if(this.showModeChange){
        this.showModeChange =false;
      }
    },
    layer_management(val) {
      this.showInfoBoxBottom = !val;
    }
  },
  computed: {
    hideInfoBox() {
      if (this.dynamicPlanShow) {
        return "";
      } else if (!this.showNestTask || this.hideNestTask) {
        return "hide";
      }
    },
    tipsText1() {
      if (this.taskType === 0 || this.taskType === 2 || this.taskType === 1) {
        // planlist and linear text
        return "鼠标左键点击地图空白添加航点，左键点击选中航点，可拖拽";
      } else if (this.taskType === 6 || this.taskType === 7) {
        // orth text
        return "鼠标左键点击选中区域点，可拖拽";
      }
      return "";
    },
    tipsText2() {
      if (this.taskType === 0 || this.taskType === 2 || this.taskType === 1) {
        // planlist and linear text
        return "鼠标右键点击航点可快速删除";
      } else if (this.taskType === 6 || this.taskType === 7) {
        // orth text
        return "鼠标右键点击删除区域点";
      }
      return "";
    }
  },
  components: {
    Earth,
    NestList,
    TaskList,
    LinearInspection,
    ChannelInspection,
    PlanList,
    LocalMission,
    DynamicPlan,
    InfoBox,
    // MisstionPage,
    // MapUi,
    Panorama,
    FineInspection,
    Substation,
    ModeChange,
    SurroundingTheFlight,
    LayerTree,
    Orthgraphic,
    MeasureTools,
    MappingTools,
    MapSwitch
  },
  methods: {
    ...mapMutations(['changeMappingToolPos']),    
    //  只有一台设备的时候隐藏设备列表
    handleHasOneSmart(){
      this.hasOneSmart = true
    },
    setDrones(val) {
      this.drones = { ...val, autoFlyLength: 0 };
    },
    // 航线安全检查
    checkAirRouteCross(list) {
      let flag = this.$refs.earth.crossTest(list);
      console.log("航线安全检查:", list, flag);
      if (flag===false) {
        //
      } else {
        this.airSafe = false;
      }
    },
    handelSurroundingFlight(surroundCircle) {
      this.surroundCircle = surroundCircle
    },
    handelOrthModel(airInfo) {
      this.$refs.orth.updateRouteInfo(airInfo);
    },
    // 获取单位信息
    getUnitInfo(id) {
      this.fileList = [];
      this.$post('/sysUnit/getSysUnit', {
        id: id
      }).then(res => {
        const {sysUnitEntity} = res.param;
        this.unitPosition = [sysUnitEntity.longitude, sysUnitEntity.latitude, 1];
      })
    },
    changemap() {
      this.tabId = -1;
    },
    // 动态规划的任务信息
    showDynamicInfoBox(obj) {
      if (obj) {
        this.dynamicPlanShow = true;
        this.airInfo = obj;
      } else {
        this.dynamicPlanShow = false;
      }
    },
    /**
     * 图层管理相关方法（开始）
     */
    // 地图切换
    // mapchange(item, i) {
    //   this.mapactive = i;
    //   this.$refs.earth.handleSwitchMap(item.id, item.type);
    // },
    mapchange(mapList, i) {
      // this.mapactive = i;
      this.$refs.earth.handleSwitchMap(mapList, i, 0);
    },
    changeSceneModeFineIns() {
      this.handleSceneMode();
    },
    // 二三维切换
    handleSceneMode() {
      this.is3D = !this.is3D;
      this.$refs.earth.changeSceneMode(this.is3D);
      // if(this.is3D==true){
      //   this.$message({
      //     type:"success",
      //     message:"切换至3D模式"
      //   })
      // }
      // else{
      //   this.$message({
      //     type:"success",
      //     message:"切换至2D模式"
      //   })
      // }
    },
    showRemoveMeasureAll(flag) {
      this.showMeasureClearAll = flag;
    },
    changeBanFly() {
      this.banFlyStatus = !this.banFlyStatus;
      this.$nextTick(()=>{
        this.$refs.earth.showBanFly(this.banFlyStatus)
        // this.$refs.earth.changeFenceShow()
      })
    },
    handleRemoveMeasureAll() {
      this.$refs.earth.clearPCMeasure();
    },
    handleMeasureMode() {
      this.pcMeasure = !this.pcMeasure;
      this.$refs.earth.pointcloudMeasure(this.pcMeasure);
      if (!this.pcMeasure) {
        this.$refs.earth.clearPCMeasure();
      }
    },
    // 图层管理-勾选
    handleCheck(item) {
      if (item.type == 2) {
        this.$refs.earth.addModel(
          {
            modelDirPath: item.route,
            modelExtraParam: 1,
          },
          item.id
        );
      } else if (item.type == 1) {
        let url = item.route;
        this.$refs.earth.initTerrain(url);
      } else if (item.type == 0) {
        let range = item.layerRange ? JSON.parse(item.layerRange) : null;
        this.$refs.earth.orthophoto(item.route, item.id, range, item.hierarchy, item.viewAltitude);
      } else if (item.type == 4) {
        if (item.route.substr(item.route.length - 4, 4) == 'json') {
          // this.toggleTubeJson(id, name);
          this.$refs.earth.toggleTubeJson(item.id, item.name);
        } else {
          this.$refs.earth.toggleKml(item.id, item.route);
        }
      } else if (item.type == 3) {
        this.$refs.earth.drawAir(item.airPointList, false, item.id)
      }
    },
    // 图层管理-移除
    hadleRemoveLayer(item) {
      if (item.type == 3 && item.nestInfo == null) {
        this.$refs.earth.delentities(item.id, item.type);
      } else {
        this.$refs.earth.delentities(item.id, item.type);
      }
    },
    // 图层管理-定位
    handleFlytoLayer(data) {
      if (data.latitude == null) {
        this.$refs.earth.flyToLayerEntity(data.id, 2, data.type);
      } else {
        let position = [data.longitude, data.latitude, data.altitude];
        this.$refs.earth.flyToPosition(position, 2);
      }
    },

    /**
     * 图层管理相关方法（结束）
     */

    hideList(key) {
      if (key == 0) {
        this.hideNestTask = !this.hideNestTask;
      }
      if ((key = 1)) {
        this.hidePlanList = !this.hidePlanList;
      }
      if (this.imgurl == 'left') {
        this.imgurl = 'right'
      } else {
        this.imgurl = 'left'
      }
    },
    handleEditFineInspection(key) {
      this[key] = true;
      this.showModeChange = false;
    },
    handleEditPanoramaAriLine(editData, nestId) {
      this.tabId = 1;
      this.nestId = nestId;
      this.editPanoramaInfo = editData;
      this.showToolbar = true;
      this.showTips = true;
      this.showNestTask = false;
      this.$refs.earth.drawNest(this.nestPosition, this.nestList, this.mold);
      this.$refs.earth.drawCircle(this.nestPosition, this.mold);
      this.$refs.earth.removeAir();
    },
    // 切换显示基站与任务列表
    handleShowNestTask(obj) {
      this.$refs.earth.drawNest(this.nestPosition, this.nestList, this.mold);
      this.$refs.earth.drawCircle(this.nestPosition, this.mold);

      if (obj.taskType === 11) {
        // 画出圆还有正方形
        this.$refs.earth.drawCircleForSurroundingFlight(this.nestPosition);
      }

      if (obj.showNestTask) {
        this.$refs.tasklist.refreshTaskList();
        this.showToolbar = false;
        this.showToolbarFine = false;
        this.showToolbarOrth = false;
        this.showTips = false;
        this.$refs.earth.resetMouseEvent(false);
        this.clear();
      }
      this.tabId = obj.taskType;
      this.showNestTask = obj.showNestTask;
    },
    // 切换显示任务编辑列表
    handleShowPlan(tag) {
      this.$refs.earth.drawNest(this.nestPosition, '', this.mold);
      this.$refs.earth.drawCircle(this.nestPosition, this.mold);
      if (tag) {
        this.$refs.tasklist.refreshTaskList();
        this.$refs.infobox.resetAirInfo();
        this.createTaskInfo = null;
      }
      this.showNestTask = tag;
      if (this.tabId===3) {
        this.$refs.earth.localMissionChoose(false);
      }
      this.tabId = -1;
      this.dynamicPlanShow = false;
      this.showToolbar = false;
      this.showToolbarFine = false;
      this.showToolbarOrth = false;
      this.showTips = false;
      this.banfly = true;
      this.allInfo = {};
      this.editPanoramaInfo = null;
      this.$refs.earth.removeAir();
      this.$refs.earth.resetMouseEvent(false);
      this.$refs.earth.handleEditCircle(false);
      this.clear();
      this.evidenceCollection = false;
      this.$refs.earth.clearBanflyData();
    },
    // 航点列表
    handleAirPointList(airPointList, flyTo=false) {
      // console.log('handleAirPointList');
      this.$refs.earth.removeAir();
      this.$refs.earth.drawEditAir(airPointList, flyTo);
      this.showToolbar = true;
      // this.showTips = true;
      if (!this.alreadySetMouseEvent) {
        // this.$refs.earth.setMouseEvent();
        this.alreadySetMouseEvent = true;
      }
      this.$refs.earth.resetMouseEvent(true);
      // this.$refs.earth.drawAir(airPointList);
    },
    handleLocalAirPointList(airPointList, flyTo=false) {
      this.$refs.earth.removeAir();
      this.$refs.earth.drawAir(airPointList, flyTo);
      // this.$refs.earth.drawUploadAirLine(airPointList);
    },
    handleOrthAirPointList(list) {
      this.$refs.earth.initRoute(list);
    },
    handleFineInspectAirPointList(airPointList, id, optType, npos) {
      // if (optType === "remove") {
      //   this.$refs.earth.removeAir(id);
      // }
      // if (optType === "add") {
      //   this.$refs.earth.drawAir(airPointList, flyTo, id);
      // }
      this.$refs.earth.toggleFineInspectAir(airPointList, id, optType, npos);
    },
    // 多架次航点列表
    handleAirPointLists(airPointList, color, key) {
      !airPointList.length && this.$refs.earth.removeAir();
      this.$refs.earth.drawAirs(airPointList, color, key);
    },
    // 控制航线显示隐藏
    changeflightNum(list, allList) {
      // list是当前需要操作的航线key值数组
      // allList是所有航线的key值，可传可不传
      allList &&
        allList.forEach((id) => {
          this.$refs.earth.showHideAir(id, false);
        });
      list.forEach((id) => {
        this.$refs.earth.showHideAir(id, true);
      });
    },
    // 切换点
    handlePointId(id) {
      this.$refs.earth.switchPoint(id);
    },
    handlePointIdAir(id, flyTo) {
      this.$refs.earth.switchPointAir(id, flyTo);
    },
    handleSelectLocalPoint(id) {
      this.$refs.localmission.changePointNum(id, false);
    },
    // 调整航点高度
    handlePointAlt(pointAlt) {
      this.$refs.earth.updatePointAlt(pointAlt[0], pointAlt[1]);
    },
    // 航线高度（默认航点高度）
    handleDefaultAlt(dafaultAlt) {
      this.dafaultAlt = dafaultAlt;
    },
    // 起降高度
    handleTakeOffLandAlt(height){
      this.takeOffLandAlt = height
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
      this.showModeChange = false;
      this.taskType = info.taskType;

      if (info.taskType == 0 || info.taskType == 2 ) {
        this.showToolbar = true;
        this.showTips = true;
        this.$refs.earth.resetMouseEvent(true);
      }

      if (info.taskType === 11) {
        this.$refs.earth.handleEditCircle(true);
        this.$refs.earth.resetMouseEvent(true);
      }

      if (info.taskType === 1) {
        this.showToolbar = true;
        this.showTips = true;
      }
      if (info.taskType === 5) {
        this.showToolbarFine = true;
      }
      // if (info.taskType === 6) {
      if (info.taskType === 6 || info.taskType === 7) {
        this.showToolbarOrth = true;
        this.showTips = true;
        this.banfly = false;
        setTimeout(() => {
          if (this.$refs.earth) {
            this.$refs.earth.initRoute();
          }
        }, 200);
      }

      if (info.taskType === 3) {
        if (this.$refs.earth) {
          this.$refs.earth.localMissionChoose(true);
        }
      }
    },
    handlePanoramaTask(param) {
      // debugger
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
        this.$refs.earth.drawAir(info, true);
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
        this.modelListProps = points.map((item, idx) => idx + 1);
        let info = [];
        points[0].forEach((item) => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.$refs.earth.removeAir();
        this.$refs.earth.drawAir(info, true);

        this.airInfoList = param.multiMissionExtraList;
        this.pointsList = points;
      } else if (param.taskType === 6) {
        let propsModeList = [];
        for (let i=0; i<param.multiMissionExtraList.length; i++) {
          propsModeList.push(i+1);
        }
        this.modelListProps = propsModeList;
        if (propsModeList.length > 1) {
          this.showModeChange = true;
          this.planMode = 1;
        } else {
          this.showModeChange = false;
        }
        this.airInfo = param.multiMissionExtraList[0];
        let paramInput = JSON.parse(param.unifyAirLineJson);
        // const {
        //   mapConfigs: { points },
        // } = paramInput;
        const points = paramInput.mapConfigs.points;
        let info = [], potData = points;
        if (Array.isArray(points[0])) {
          potData = points[0];
        }
        potData.forEach((item) => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });        
        this.$refs.earth.removeAir();
        this.$refs.earth.drawAir(info, true);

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
        this.$refs.earth.drawAir(info, true);
      }
    },
    handleChangeMode(item) {
      this.planMode = item;
      this.airInfo = this.airInfoList[item-1];
      let info = [];
      this.pointsList[item-1].forEach((item) => {
        info.push(item.location.lng, item.location.lat, item.location.alt);
      });
      this.$refs.earth.removeAir();
      this.$refs.earth.drawAir(info, true, false);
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
      // 编辑时也显示右上角小提示
      // debugger;
      if (info[0] && ([0, 1, 2, 6].includes(info[0].taskType))) {
        this.taskType = info[0].taskType;
        this.showTips = true;
      }
      this.allInfo = info[0];
      this.nestId = info[1];
      this.$refs.earth.removeAir(info[0].id);
    },
    // 若删除当前正在预览的任务，则移除航线
    handleRemoveCurrentAir() {
      this.showModeChange = false;
      this.$refs.earth.removeAir();
      this.$refs.infobox.resetAirInfo();
    },
    // 删除、新增任务时，更新图层管理-航线
    handleUpdateTask(ids) {
      this.$refs.layerTree.updateAirTree(this.nestId, ids);
    },
    // 基站信息
    handleNestInfo(nest) {
      console.log("handleNestInfo: " + nest)
      // if (nest.id !== this.nestId) {
      //   this.getNestCamera();
      // }
      // debugger;
      this.nest = nest;
      this.nest.mold = this.mold;
      this.nestType = nest.nestType;
      this.nestId = nest.id;
      this.getNestCamera();
      this.nestPosition = [nest.lon, nest.lat, nest.alt];
      this.unitId = this.mold === 0 ? Number(localStorage.getItem('unit')) : nest.unitId;
      this.nestAlt = nest.alt ? nest.alt : 0;
      setTimeout(() => {
        this.$refs.earth.removeAir();
        if (this.nestPosition[0] != undefined) {
          this.$refs.earth.drawNest(this.nestPosition, this.nest, this.mold);
          this.$refs.earth.drawCircle(this.nestPosition, this.mold);
        }
        // else {
        //   this.$refs.earth.drawNest(this.unitPosition);
        //   this.$refs.earth.drawCircle(this.unitPosition);
        // }
      }, 1000);
      this.$refs.infobox.resetAirInfo();
    },
    // 基站相机信息
    async getNestCamera() {
      const { nestId, mold } = this;
      // 请求相机参数
      let url = `/aircraft/get/camera/param/app/${nestId}`;
      if (mold === 0) {
        url = `/aircraft/get/camera/param/${nestId}`;
      }
      try {
        //
        const { code, param, msg } = await this.$get(url);
        if (code === 20000) {
          // if (param.cameraName.includes("M300")) {
            // this.initDrones(param, "H20");
          // } else {
            this.initDrones(param);
          // }
        } else {
          // this.$message.error(msg+" 请到基站管理设置相机！");
          this.initDrones();
        }
      } catch(e) {
        //
        // this.$message.error(e+" 请到基站管理设置相机！");
        this.initDrones();
      }
    },
    initDrones(param=null, type=null) {
      // 初始化相机，默认p4r参数
      this.drones = {
        focalLength: (param && param.focalLength) || 8.8,
        cameraName: (param && param.cameraName) || "未知",
        sensorWidth: (param && param.sensorWidth) || 13.2,
        sensorHeight: (param && param.sensorHeight) || 8.8,
        pixelSizeWidth: (param && param.pixelSizeWidth) || 2.412,
        deltaTime: (param && param.batteryLifeTime) || 30,
        speed: 15,
        autoFlyLength: 0
      };
      
      if (type) {
        if (type.includes("P1")) {
          this.drones.focalLength = 35;
          this.drones.sensorWidth = 35.9;
          this.drones.sensorHeight = 24;
          this.drones.pixelSizeWidth = 4.4;
          this.drones.cameraName = "Zenmuse P1 35mm";
          this.drones.deltaTime = 55;
        } else if (type.includes("H20")) {
          // wide
          this.drones.focalLength = 4.5;
          this.drones.sensorWidth = 6.16;
          this.drones.sensorHeight = 4.62;
          this.drones.pixelSizeWidth = 1.519;
          this.drones.cameraName = "Zenmuse H20 WIDE";
          this.drones.deltaTime = 55;
          // zoom
          // this.focalLength = 6.830;
          // this.sensorWidth = 7.600;
          // this.sensorHeight = 5.700;
          // this.pixelSizeWidth = 1.466;
          //this.drones.cameraName = "Zenmuse H20 ZOOM";
        }
      }
      // this.$emit("setDrones", this.drones);
    },
    handleMold(mold) {
      // console.log(mold, 'mold');
      this.mold = mold;
    },

    // 航线航点信息
    handleAirrouteInfo(info) {
      this.showModeChange = false;
      // console.log("get info", info);
      // this.$refs.earth.removeAir();
      // let airPointList = [];
      // info.forEach(item => {
      //   airPointList.push(item.aircraftLocationLongitude, item.aircraftLocationLatitude, item.aircraftLocationAltitude)
      // });
      this.$refs.earth.drawAir(info, true);
    },

    // 航线编辑-航点数
    handlePointNum(value) {
      this.pointNum = value[0];
      this.currPointList = value[1];
      if (value[2]) {
        this.rectPointList = value[2];
      }
    },
    // 航线长度
    handleLineLength(value) {
      this.lineLength = value;
    },
    handleDividedTaskLength(pointList){
      this.taskLengthList = this.$refs.earth.handleDividedTaskLength(pointList)
    },
    handleSumAutoMiles(value) {
      this.sumAutoMiles=value;
    },
    // 航线长度(有起降高度，不算返航)
    handleLineTakeOffLandAltLength(value){
      this.lineTakeOffLandAltLength = value;
    },
    handleTaskLength(value){
      this.taskLength=value;
    },
    // 航点变化
    handleEdit(value) {
      this.editInfo = [...value];
    },
    // 选中点
    handlePointIndex(value) {
      this.pointIndex = value;
    },
    // 撤销操作
    cancel() {},
    // 删除航点
    remove() {
      console.log("remove");
      this.$refs.earth.removePoint();
      this.$refs.panorama && this.$refs.panorama.removePoint();
    },
    // 编辑状态下的删除全部航点添加二次确认
    clearAllPoints(){
      this.$confirm("确定要删除全部航点吗", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.clear();
      })
    },
    // 清除航点
    clear() {
      console.log("clear");
      this.$refs.earth.removeAllPoints();
      this.$refs.earth.removeSurroundingCircle();
      this.$refs.earth.surroundCircle.dis = 100;
      this.$refs.planList && this.$refs.planList.clearEditPoint();
      this.$refs.panorama && this.$refs.panorama.clearAllPoints();
      this.$refs.linerInspection && this.$refs.linerInspection.clearEditPoint();
    },
    // 定位航线
    locate() {
      this.$refs.earth.flyToAirRoute();
      this.$refs.panorama && this.$refs.panorama.flyToAirRoute();
    },
    locateFine() {
      this.$refs.earth.toggleFineInspectAir([],"","flyTo");
    },
    clearFine() {
      this.$refs.fineInspect.highlightPot(-1);
      this.$refs.earth.toggleFineInspectAir([],"","clearHighlight");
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
    // handleSceneMode(i) {
    //   if(i == 1) {
    //     this.sceneMode = '2D';
    //     this.$refs.earth.changeSceneMode('2D');
    //   };
    //   if(i == 2) {
    //     this.sceneMode = '3D';
    //     this.$refs.earth.changeSceneMode('3D');
    //   };
    // }

    // 处理文件点云
    toggleTxtPointCloud() {
      // console.log("toggleTxtPointCloud:", arguments);
      this.$refs.earth.toggleTxtPointCloud(...arguments);
    },
    toggleOrthAirInfo(item) {
      this.$refs.earth.toggleOrthLine(item);
    },
    setOrthAirLine(info) {
      this.$refs.earth.setOrthAirLine(info);
      if (info === "fastCircle" || info === "fastRect") {
        this.$refs.orth.fastMode();
      }
    },
    showTolongWarning(text, duration=5000) {
      if (text === "close") {
        this.closeTolongWarning();
        return;
      }
      this.warningText = text;
      if (this.warnTimer) {
        clearTimeout(this.warnTimer);
      } else {
        this.show2kmWarning = true;
      }
      this.warnTimer = setTimeout(() => {
        this.show2kmWarning = false;
        this.warnTimer = null;
      }, duration);
    },
    closeTolongWarning() {
      if (this.warnTimer) {
        clearTimeout(this.warnTimer);
        this.warnTimer = null;
      }
      this.show2kmWarning = false;
    },
    showBanFlyWarning(text, duration=5000) {
      if (text === "close") {
        this.closeBanWarning();
        return;
      }
      this.warningTextBan = text;
      if (this.warnTimerBan) {
        clearTimeout(this.warnTimerBan);
      } else {
        this.showBanWarning = true;
      }
      this.warnTimerBan = setTimeout(() => {
        this.showBanWarning = false;
        this.warnTimerBan = null;
      }, duration);
    },
    closeBanWarning() {
      if (this.warnTimerBan) {
        clearTimeout(this.warnTimerBan);
        this.warnTimerBan = null;
      }
      this.showBanWarning = false;
    },
    changePlanMode(val) {
      this.curPlanMode = val;
    },
    getMutilRoutePoints() {
      // 
      this.$refs.earth.getMutilRoutePoints();
    },
    pathToRed(flag) {
      this.$refs.earth.pathToRedOrRecovery(flag);
    },

    // 获取电子围栏
    async getFenceList() {
      let unitId = localStorage.getItem('unit');
      const { code, param: { list } } = await this.$get(`/electronicFence/all/list?unitId=${unitId}`)
      let fenceList = [];
      if (code == 20000) {
        list.forEach(item => {
          if (item.state == 1) {
            fenceList.push({
              key: item.id,
              show: item.state == 1,
              ...item,
            })
          }
        })
      }
      console.log("fenceList:", fenceList);

      const res = await this.$get(`/sysUnitFence/get/fence/range?unitId=${unitId}`);

      let banRange = 5, suitRange = 2;
      if (code == 20000) {
        if (res.param.data) {
          banRange = res.param.data.banRange;
          suitRange = res.param.data.suitRange;
        }
      }

      fenceList.forEach(item => {
        item.show = true;
        this.$refs.earth.addFence({
          ...item,
          pointList: item.coordinate.split(',').map(item => {
            return Number(item)
          }),
          banRange,
          suitRange,
        })
      });
      this.$refs.earth.setAllFence();
    },
    setFence(val) {
      this.fanceData = val;
    },

    continueAirPlan(flag) {
      this.$refs.earth.resetMouseEvent(flag);
    },
    measureState(val) {
      this.isMeasure = val;
    },
    mappingState(val) {
      this.isMapping = val;
    },
    toggleBanfly() {
      if (!this.banfly) {
        this.$message.warning("禁飞区禁止规划航线");
      } else {
        this.$message.success("禁飞区允许规划航线");
      }
      this.banfly = !this.banfly;
    }
  },
  mounted() {
    this.$store.commit('changeMappingToolPos',{top:'0.9rem', right:'0.4rem'});
    if(JSON.parse(localStorage.getItem('subMenuAuth'))[0].type==1){
      this.mold=1
    }else{
      this.mold=0
    }
    if (this.$route.params.nestId) {
      this.nestOrAppId = this.$route.params.nestId;
    }
    if (this.$route.params.createTaskInfo) {
      let createTaskInfo = this.$route.params.createTaskInfo;
      this.evidenceCollection = true;
      this.handleShowNestTask(createTaskInfo);
      this.handleCreateTaskInfo(createTaskInfo);
      this.$refs.earth.addPictureIcon(createTaskInfo.evidencePosition)
    }

    this.getFenceList()
  },
};
</script>

<style lang="scss" scoped>
.fade-enter-active {
  animation: bounce-in 0.25s;
}
.fade-leave-active {
  animation: bounce-out 0.25s;
}
@keyframes bounce-in {
  0% {
    opacity: 0;
  }
  50% {
    opacity: 0.5;
  }
  100% {
    opacity: 1;
  }
}
@keyframes bounce-out {
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
  100% {
    opacity: 0;
  }
}
.mode_container {
  position: absolute;
  bottom: 1.2rem;
  right: calc(34% - 1.48rem);
  width: 2.96rem;
  z-index: 999;
}
.change-layer-box {
  position: fixed;
  right: 0.3rem;
  bottom: 0.2rem;
  cursor: pointer;
  width: 0.4rem;
  display: flex;
  align-items: center;
  @include borderSolid(1px, "op5MainColor");
  z-index: 9999;

  justify-content: center;
  height: 0.4rem;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.6);
}
.change-lays {
  position: fixed;
  right: 0.8rem;
  bottom: 0.2rem;
  padding-top: 0.08rem;
  width: 1.4rem;
  background: #051d28;
  z-index: 9999;

  @include borderSolid(1px, "op2MainColor");
  opacity: 1;
  // div {
  //   width: 1.4rem;
  //   height: 0.32rem;
  //   display: flex;
  //   justify-content: center;
  //   color: white;
  //   align-items: center;
  //   margin-bottom: 0.08rem;
  //   background: rgba(5, 29, 40, 1);
  //   &.active {
  //     @include fontColor("mainColor");
  //   }
  // }
}
.change-layer-box-d {
  position: fixed;
  right: 0.31rem;
  bottom: 1.88rem;
  width: 0.4rem;
  display: flex;
  border:none;
  // border-radius: 4px;
  align-items: center;
  z-index: 9999;
  cursor: pointer;
  // @include borderSolid(1px, "op5MainColor");
  color: rgba(255, 255, 255, 0.8);

  justify-content: center;
  height: 0.4rem;
  background: rgba(0, 0, 0, 0.6);
}
.change-layer-box-g {
  position: fixed;
  right: 0.32rem;
  bottom: 3rem;
  width: 0.4rem;
  display: flex;
  border:none;
  border-radius: 4px;
  align-items: center;
  z-index: 9999;
  cursor: pointer;
  // @include borderSolid(1px, "op5MainColor");
  color: rgba(255, 255, 255, 0.8);
  justify-content: center;
  height: 0.4rem;
  background: rgba(0, 0, 0, 0.6);
  
}
.change-layer-box-e {
  position: fixed;
  right: 0.3rem;
  bottom: 2.44rem;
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
  .icon {
    width: .2rem;
    height: .2rem;
  }
}
.change-layer-box-f {
  position: fixed;
  right: 0.3rem;
  bottom: 2.99rem;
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
/deep/.el-drawer__wrapper {
  position: fixed;
  right: 0rem;
  top: 0rem;
  left: initial;
  z-index: 401;
  user-select: none;
  width: 3.2rem;
  background: rgba(5, 29, 40, 0.6);
  height: 100%;
  box-sizing: border-box;
}
/deep/.el-drawer {
  width: 3.2rem !important;
}
/deep/.el-drawer {
  background: none;
}
.component-fade-enter-active,
.component-fade-leave-active {
  transition: opacity 0.3s ease;
}
.component-fade-enter, .component-fade-leave-to
/* .component-fade-leave-active for below version 2.1.8 */ {
  opacity: 0;
}

::-webkit-scrollbar {
  display: none;
}
.cesium-widget-credits {
  display: none !important;
  visibility: hide !important;
}


.main-box {
  height: calc(100% - .64rem);
  // height: 100%;
  position: relative;
  display: flex;
  color: white;
  margin-top: .64rem;
}
.change-show {
  cursor: pointer;
  position: relative;
  display: flex;
  top: 0.6rem;
  width: 0.2rem;
  height: 0.32rem;
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px;
  background: rgba(3, 31, 28, 0.8);
  img {
    margin-left: auto;
    margin-right: auto;
    width: 0.16rem;
  }
}
.change-show:hover {
  background: rgba(45, 134, 167, 0.74);
}
.left-list {
  position: absolute;
  width: 32%;
  height: calc(100% + .6rem);
  // padding-top: 0.64rem;
  left: 0;
  @include bgUrl("/img/", "/center_bgc.png");
  background-size: cover;
  display: -webkit-inline-box;
  transition: cubic-bezier(0, 0, 0.2, 1) .3s;
  z-index: 999;
  &.hide {
    left: -32%;
  }
  &.hasOneSmarthide{
    left: -16%;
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
      left: -32%;
    }
    .plan-list {
      height: 100%;
    }
  }
}
.right-list {
  position: absolute;
  // overflow: auto;
  // padding-top: 0.64rem;
  display: -webkit-inline-box;
  width: 23%;
  height: 100%;
  background: rgba(5, 29, 40, 1);
  z-index: 999;
  transition: cubic-bezier(0, 0, 0.2, 1) .3s;
  left: 0;
  &.wider {
    width: 4.8rem;
    &.hide {
      left: -4.8rem;
    }
  }
  &.hide {
    left: -23%;
  }
  .plan-list {
    height: 100%;
    width: 100%;
  }
}
.bottom-box {
  position: absolute;
  width: 68%;
  height: 1.2rem;
  right: 0;
  bottom: 0;
  z-index: 400;
  transition: cubic-bezier(0, 0, 0.2, 1) .3s;
  &.hide {
    bottom: -1.2rem;
  }
}
// 地图容器
.map-container {
  position: absolute;
  width: 100%;
  height: 100vh;
  z-index: 0;
  // @include borderSolid(1px, "op2MainColor");
  border-left: none;
  box-sizing: border-box;
}
.leaflet-container {
  height: 100vh;
  width: 100%;
}
// 工具栏
.toolbar {
  top: 0.1rem;
  right: 0.16rem;
  // background: rgba(5, 29, 40, 0.8);
  // @include borderSolid(1px, "op2MainColor");
  position: absolute;
  display: flex;
  .tool-btn {
    height: 0.32rem;
    width: 0.32rem;
    margin: 0 0.08rem;
    display: flex;
    cursor: pointer;
    // align-items: center;
    img {
      width: 0.32rem;
      height: 0.32rem;
      margin: auto;
    }
    // .ban-fly {
    //   width: 0.24rem;
    //   height: 0.24rem;
    //   margin: auto;
    // }
  }
  .tool-btn:hover {
    border-radius: 50%;
    @include backgroundColor("op2MainColor");
  }
}
.fine-legend {
  position: absolute;
  top: .1rem;
  right: 1.26rem;
  padding: .05rem .15rem;
  background-color: rgba(0, 0, 0, 0.6);
  .item {
    display: flex;
    align-items: center;
    justify-content: left;
    height: .3rem;
    .circle {
      height: .15rem;
      width: .15rem;
      border-radius: 50%;
      margin-right: .15rem;
      border: .02rem #fff solid;
    }
    span {
      color: #fff;
      text-align: center;
    }
  }
}
// 地图切换
.layer-bar {
  width: 88px;
  height: 88px;
  bottom: 0.2rem;
  right: 0.2rem;
  position: absolute;
  display: grid;
  z-index: 9999;
  .layer-inline {
    width: 88px;
    height: 44px;
    display: flex;
    .scene-item {
      cursor: pointer;
      width: 34px;
      height: 34px;
      margin: 5px;
      border-radius: 4px;
      background: rgba(5, 29, 40, 0.8);
      @include borderSolid(1px, "op5MainColor");
      display: flex;
      span {
        width: 100%;
        text-align: center;
        margin-top: auto;
        margin-bottom: auto;
        color: rgba(255, 255, 255, 0.8);
      }
      &.active {
        background: rgba(15, 134, 134, 0.8);
        border: 1px solid rgba(14, 228, 199, 0.8);
      }
    }
    .layer-item {
      cursor: pointer;
    }
  }
}
//提示
.tips {
  // height: 2rem;
  top: 1.6rem;
  right: 0.2rem;
  // padding-bottom: 0.1rem;
  background: rgba(5, 29, 40, 0.8);
  @include borderSolid(1px, "op2MainColor");
  position: absolute;
  .close-btn {
    text-align: end;
    padding: 0.05rem 0.1rem;
    span {
      cursor: pointer;
      font-size: 0.14rem;
      color: rgba(255, 255, 255, 0.8);
    }
  }
  .textarea {
    display: flex;
    padding: 0rem 0.15rem 0.1rem 0.1rem;
    span {
      color: rgba(255, 255, 255, 0.8);
      width: 2rem;
      font-size: .14rem;
    }
  }
}
.tipsIcon {
  position: absolute;
  top: 1.6rem;
  right: 0.2rem;
  .img {
    width: .24rem;
    height: .24rem;
    cursor: pointer;
  }
}
.tips2, .tips3 {
  // height: 2rem;
  top: 0.7rem;
  right: 0.2rem;
  // padding-bottom: 0.2rem;
  background: rgba(5, 29, 40, 0.8);
  // @include borderSolid(1px, "op2MainColor");
  border: 1px #f00 solid;
  position: absolute;
  .close-btn {
    text-align: end;
    padding: 0.05rem 0.1rem;
    span {
      cursor: pointer;
      font-size: 0.14rem;
      color: rgba(255, 255, 255, 0.8);
    }
  }
  .textarea {
    display: flex;
    padding: 0.05rem 0.15rem 0.1rem 0.1rem;
    span {
      // color: #f00;
      width: 2rem;
      font-size: .14rem;
    }
  }
  .icon-alert {
    position: absolute;
    left: 0.1rem;
    top: 0.05rem;
    img {
      width: .2rem;
      height: .2rem;
    }
  }
}
.tips3 {
  top: 2.85rem;
}
</style>
