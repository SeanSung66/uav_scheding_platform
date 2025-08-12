<template>
  <div class="earthComponent" :id="id + 'Component'" @click="change('map')">
    <!-- <iframe :id="id" src="/earth-task.html" /> -->
    <div :id="id" class="earthContainer">
      <div
        id="legend"
        :class="['legend', {'bottom': from == 'waterAffairs' || typeActive == 7}]"
        :style="`left: ${isAbnormal ? 4.2 : 0.15}rem;`"
        v-if="from == 'waterAffairs' || (from == 'monitor' && showLegend) || typeActive == 7"
      >
        <span class="color_box"></span>
        <div class="legend_scale">
          <!-- <span>{{maxlegend.toFixed(4)}}</span> -->
          <el-input-number
            v-model="maxlegend"
            size="mini"
            :controls="false"
            :precision="4"
            @blur="changeMaxlegend(maxlegend)"
            @keyup.enter.native="changeMaxlegend(maxlegend)"
          ></el-input-number>
          <span>{{(maxlegend * 3 / 4).toFixed(4)}}</span>
          <span>{{(maxlegend / 2).toFixed(4)}}</span>
          <span>{{(maxlegend / 4).toFixed(4)}}</span>
          <span>0.0000</span>
        </div>
      </div>
    </div>

    <div class="vue_cesium_popup" v-if="false">
      <div
        v-for="(item, index) in propblemData"
        class="popup_propblem"
        :key="'propblempop' + index"
        :style="{ 'left': item.left, 'top': item.top}"
      >
        <!-- 图标 -->
        <div class="icon-container">
          <div
            class="icon"
            :style="{'z-index': item.zIndex}"
            @mouseenter="mouseEnter(index)"
            @mouseleave="mouseLeave(index)"
            @click="handleClickPhoto(index)"
          >
            <img :src="item.icon" />
          </div>
        </div>
        <!-- 分析应用弹窗 -->
        <div
          :class="['pop-container', {'bigger': industryType !== '变电站' && (!isTraffic || item.photoList[item.photoIndex].name !== '未发现问题')}]"
          :style="{ 'z-index': item.zIndex - 1 }"
          v-show="item.showPop"
          @mouseenter="mouseEnter(index)"
          @mouseleave="mouseLeave(index)"
        >
          <img
            class="background"
            :src="item.photoList[item.photoIndex].backgroundUrl"
            alt="bg"
          />
          <img
            class="btn left_btn"
            v-if="(!isTraffic || item.photoList[item.photoIndex].name !== '未发现问题') && typeActive !== 1"
            :src="item.photoList[item.photoIndex].btnUrl.left"
            alt="left"
            @click="switchPhoto('left', item)"
          />
          <img
            class="btn right_btn"
            v-if="(!isTraffic || item.photoList[item.photoIndex].name !== '未发现问题') && typeActive !== 1"
            :src="item.photoList[item.photoIndex].btnUrl.right"
            alt="right"
            @click="switchPhoto('right', item)"
          />
          <div class="title_container">
            <span  :title="getProblemName(item.photoList[item.photoIndex].info)">{{
              getProblemName(item.photoList[item.photoIndex].info)
            }}</span>
          </div>
          <div class="description" :class="typeActive !== -1?'noBtn':''">
            <span v-if="typeActive === -1">{{ item.photoList[item.photoIndex].info.createTime }}</span>
            <span calss v-else>{{ item.photoList[item.photoIndex].info.timeCreated }}</span>
          </div>
          <div class="btn_container" v-if="typeActive === -1 && !isExport && industryType !== '变电站' && (!isTraffic || item.photoList[item.photoIndex].name !== '未发现问题')">
            <span v-if="$isOperation()" @click="handleEvidenceCollection(item.photoList[item.photoIndex].info)">现场取证</span>
            <span v-if="item.typeId===17||item.typeId===8" @click="handleProblemMark(item.photoList[item.photoIndex].info)">问题标记</span>
          </div>
          <!-- 数据展示 -->
          <div class="pic_container" v-if="item.showPop && !item.photoList[item.photoIndex].info.srtJson">
            <VideoBoxPopup
              style="margin-top: 0.2rem;"
              v-if="item.photoList[item.photoIndex].info.videoUrl"
              :id="item.photoList[item.photoIndex].info.id"
              :src="`http://${wsBaseUrl}${item.photoList[item.photoIndex].info.videoUrl}`"
              @fullscreen="handleFullscreen"
            ></VideoBoxPopup>
            <img
              v-else-if="item.photoList[item.photoIndex].info.type !== 1 && item.photoList && item.photoList.length"
              @click="showAllPic(item.photoList, item.photoIndex)"
              :src="item.photoList[item.photoIndex].thumbnailUrl"
              alt="photo"
            />
            <div class="noPic" v-else>暂未上传数据</div>
          </div>
          <!-- 数据管理 -->
          <div class="pic_container" v-if="item.showPop && item.photoList[item.photoIndex].info.srtJson">
            <VideoBoxPopup
              style="margin-top: 0.2rem; position: relative;"
              v-if="typeActive === 1"
              :id="item.photoList[item.photoIndex].info.id"
              :src="`http://${wsBaseUrl}${item.photoList[item.photoIndex].info.videoUrl}`"
              @handleVideoEvent="handleVideoEvent"
              @fullscreen="handleFullscreen"
            ></VideoBoxPopup>
          </div>
        </div>
      </div>
      <!-- 实时天气弹框 -->
      <div
        v-for="(item, index) in weatherIconList"
        :key="'weatherpop' + index"
        class="popup_weather"
        :style="{ left: item.left, top: item.top }"
        @click="changeWeatherDetailVisiable(item)"
        v-show="(is3D&&item.showPop&& item.rightside)||(!is3D&&item.showPop)"
      >
        <!-- 图标 -->
        <div class="warning_icon">
          <img v-if="item.iconType == 'STORM_RAIN' || item.iconType == 'HEAVY_RAIN'" src="./images/HEAVY_RAIN.gif" alt="大雨">
          <img v-else-if="item.iconType == 'MODERATE_RAIN' || item.iconType == 'LIGHT_RAIN'" src="./images/LIGHT_RAIN.gif" alt="中小雨">
          <img v-else-if="item.iconType == 'PARTLY_CLOUDY_NIGHT' || item.iconType == 'PARTLY_CLOUDY_DAY'" src="./images/PARTLY_CLOUDY_DAY.gif" alt="多云">
          <img v-else-if="item.iconType&&item.iconType.includes('SNOW')" src="./images/SNOW.gif" alt="雪">
          <img v-else-if="item.iconType == 'CLEAR_NIGHT' || item.iconType == 'CLEAR_DAY'" src="./images/CLEAR_DAY.gif" alt="晴天">
          <img v-else-if="item.iconType == 'WIND'" src="./images/WIND.gif" alt="有风">
          <img v-else-if="item.iconType == 'CLOUDY'" src="./images/CLOUDY.gif" alt="阴天">
        </div>
        <div class="warning_day" v-if="item.earlyWarningDay > 0">{{item.earlyWarningDay}}</div>
      </div>
      <!-- 当前图标未来十四天天气详情弹窗 -->
      <div
        class="detail"
        v-if="showWeatherDetail"
      >
        <div class="detail_title">
          {{weatherData[0]&&weatherData[0].nestName || '基站名称'}}
          <span class="closeIcon" @click="closeWeatherPop">x</span>
        </div>
        <div class="detail_content">
          <div
            :class="['detail_content_item', {'active': activeWeatherData == `${item.id}_${i}`}]"
            v-for="(item, i) in weatherData"
            :key="'weatherpopup' + i"
            @click="handleClickWeather(item, i)"
          >
            <div class="date">{{item.date}} {{item.weekDay}}</div>
            <!-- <div class="date">{{item.date}}</div> -->
            <div class="icon" :class="[(item.tptStatus==1||item.windStatus==1||item.rainStatus==1)?'yellow_icon':'blue_icon']">
              <img v-if="item.iconType == 'STORM_RAIN' || item.iconType == 'HEAVY_RAIN'" src="./images/popup/HEAVY_RAIN.svg" alt="大雨">
              <img v-else-if="item.iconType == 'MODERATE_RAIN' || item.iconType == 'LIGHT_RAIN'" src="./images/popup/LIGHT_RAIN.svg" alt="中小雨">
              <img v-else-if="item.iconType == 'PARTLY_CLOUDY_NIGHT' || item.iconType == 'PARTLY_CLOUDY_DAY'" src="./images/popup/PARTLY_CLOUDY_DAY.svg" alt="多云">
              <img v-else-if="item.iconType&&item.iconType.includes('SNOW')" src="./images/popup/SNOW.svg" alt="雪">
              <img v-else-if="item.iconType == 'CLEAR_NIGHT' || item.iconType == 'CLEAR_DAY'" src="./images/popup/CLEAR_DAY.svg" alt="晴天">
              <img v-else-if="item.iconType == 'WIND'" src="./images/popup/WIND.svg" alt="有风">
              <img v-else-if="item.iconType == 'CLOUDY'" src="./images/popup/CLOUDY.svg" alt="阴天">
            </div>
            <div class="weather" :class="[item.tptStatus==1?'yellow_text':'normal_text']">{{item.minTpt}} / {{item.maxTpt}}°C </div>
            <div class="rain" :class="[item.rainStatus==1?'yellow_text':'normal_text']">降雨 {{item.rainAverage}}mm</div>
            <div class="wind" :class="[item.windStatus==1?'yellow_text':'normal_text']">风速 {{item.windSpeed}}m/s</div>
          </div>
        </div>
      </div>
      <!-- 查看图片 -->
      <div id="images" v-viewer v-show="false">
        <img
          v-for="(item, index) in viewerList"
          :key="index"
          :src="item.photoUrl"
          alt=""
        />
      </div>

      <!-- 基站及信息弹框 -->
      <NestPop
        ref="nestPop"
        :nestData="nestData"
        :droneData="droneData"
        :weatherData="weatherIconList"
        @handleClosePop="handleClosePop"
      />
      <!-- 标题弹框 -->
      <TitlePop
        :data="titleList"
      />
      
      <!-- 聚合图标 -->
      <div
        class="cluster-icon"
        :style="{ left: item.left, top: item.top }"
        v-for="(item, i) in clusterIconList"
        :key="i"
        @click="handleClickCluster(i)"
      >
        <span class="number">{{item.num}}</span>
        <span class="name">{{item.name}}</span>
      </div>
    </div>

    <div class="schema" v-if="from == 'waterAffairs' || (from == 'monitor' && showLegend)" style="margin-bottom:15px">
      <el-button :class="schemaflag==0? 'schema-bt_active' : 'schema-bt' " @click="changeSchema(0)" size="small">2D图斑</el-button>
      <el-button :class="schemaflag==1? 'schema-bt_active' : 'schema-bt' " @click="changeSchema(1)" size="small">3D柱状</el-button>
      <!-- <el-button :class="schemaflag==2? 'schema-bt_active' : 'schema-bt' " @click="changeSchema(2)" size="small">点云</el-button> -->
    </div>

    <div class="top-bar" v-if="typeActive == 7">
      <div class="schema-btn">
        <div :class="['btn-item', {'active': schemaflag == item.id}]" v-for="(item, i) in schemaBtnList" :key="i" @click="changeSchema(item.id)">
          <span>{{item.label}}</span>
        </div>
      </div>
      <div class="gas_item" :style="isAbnormal ? 'right: 4rem' : 'right: 0.15rem'">
        <el-select
          v-model="blockItemIndex"
          placeholder="请选择"
        >
          <el-option
            v-for="(item, index) in chartInfoLists"
            :key="index"
            :label="item.title"
            :value="item.key"
          >
          </el-option>
        </el-select>
      </div>
    </div>
    <div class="right-bar" v-if="typeActive == 7 && this.schemaflag !== 3" :style="isAbnormal ? 'right: 4rem' : 'right: 0.15rem'">
      <div class="grid-slider">
        <span>网格</span>
        <div class="slider-btn" @click="handleSlider('add')">
          <span>+</span>
        </div>
        <el-slider
          v-model="girdSize"
          vertical
          height="1.8rem"
          @input="handleSliderChange"
        >
        </el-slider>
        <div class="slider-btn" @click="handleSlider('reduce')">
          <span>-</span>
        </div>
      </div>
    </div>

    <div 
      v-for="(item, i) in markList"
      v-show="item.isShowMark"
      :key="i" 
      :style="{ top: item.top + 'rem', left: item.left + 'rem' }"
      class="mark"
    >
      <div class="header">
        <span>编辑兴趣点</span>
        <i class="el-icon-close" @click="handelCanelMarkLabel(i)"/>
      </div>
      <div class="content">
        <div class="input">
          <span>标题: </span>
          <el-input
              v-model="item.label"
              type="text"
              placeholder="请输入标题" 
              maxlength="10"
              size="mini"
              show-word-limit
              @input="(value) => handelInputMarkLabel(value, i)"
           />
        </div>
        <div class="button">
          <el-button size="mini" @click="handelDelMarkLabel(i)">删除</el-button>
          <el-button size="mini" @click="handelCanelMarkLabel(i)">取消</el-button>
          <!-- <el-button size="mini" @click="handelSaveMarkLabel">保存</el-button> -->
        </div>
      </div>
    </div>

    <LayerOperation
      v-if="haveLayer"
      v-show="isBigMap"
      :styleObj="layerConfig.styleObj"
      :layerOperationConfigType="layerConfig.layerOperationConfigType"
      :alpha="layerConfig.alpha"
      :notMeasure="notMeasure"
      @handle-transform-dimension="handelTransformDimension"
      @handle-preload-modal="handlePreloadModal"
      @handle-flyto-entity="handelFlytoEntity"
      @handle-other-type-flyto-position="handleOtherTypeFlytoPosition"
      @handle-remove-air="handleRemoveAir"
      @handle-del-entity="handleDelEntities"
      @handle-show-layer-manage="handleShowLayerManage"
      @handle-map-change="handleMapChange"
      @toolState="handleToolState"
    ></LayerOperation>

    <NestSelector
      :visible="showNestSelector"
      :evidenceInfo="evidenceInfo"
      :evidenceNestList="evidenceNestList"
      @handle-close-dialog="handleCloseDialog"
    ></NestSelector>

    <!-- 鼠标实时经纬度 -->
    <div v-show="ctrlCenter" :class="['position-show', {'home': ctrlCenter, 'default': ctrlCenter && haveRightArea, 'right': !haveRightArea}]">
      <span>{{ `${currPosition.length ? lngLatChange(currPosition[0])[0] : ""}° 
                ${currPosition.length ? lngLatChange(currPosition[0])[1] : ""}′
                ${currPosition.length ? lngLatChange(currPosition[0])[2] : ""}″
                &nbsp
                ${currPosition.length ? lngLatChange(currPosition[1])[0] : ""}° 
                ${currPosition.length ? lngLatChange(currPosition[1])[1] : ""}′
                ${currPosition.length ? lngLatChange(currPosition[1])[2] : ""}″
              `
            }}</span>
    </div>

    <!-- <img id="example1" src="./images/effects/hah.gif" rel:auto_play="1" width="467" height="375" rel:rubbable="1" /> -->
  </div>
</template>
<script>
import LayerOperation from "@/components/layer-operation";
import NestSelector from './common/nestSelector';
import VideoBoxPopup from '../../resultManage/dataCenter/components/upload/components/videoBox';
import NestPop from './common/nestPop.vue';
import TitlePop from './common/titlePop.vue'
import { mapState, mapMutations } from "vuex";
import * as turf from '@turf/turf'; // 地理坐标计算库

import droneImg from '../../air-plan/components/images/drone.png';
import waterpool from "./images/waterpool.png";
import waterfactory from "./images/waterfactory.png";
import waterpump from "./images/waterpump.png";
// 分析应用图标
// 未识别
import icon_no from '../../abnormal-find/images/popup/icon_no.png'
// 无缺陷
import icon_notyet from '../../abnormal-find/images/popup/icon_notyet.png'
// 有问题
import defecting from '../../abnormal-find/images/popup/icon_缺陷识别.png'
import meterReading from '../../abnormal-find/images/popup/icon_表计读数.png'
import thermometry from '../../abnormal-find/images/popup/icon_红外测温.png'
import river from '../../abnormal-find/images/popup/icon_河道巡查.png'
import sewageMonitoring from '../../abnormal-find/images/popup/icon_排污监测.png'
import pipelineInspection from '../../abnormal-find/images/popup/icon_管道巡查.png'
import reservoirInspection from '../../abnormal-find/images/popup/icon_水库巡查.png'
import cityTour from '../../abnormal-find/images/popup/icon_城市巡查.png'
import illegalBuilding from '../../abnormal-find/images/popup/icon_违建识别.png'
import illegalStalls from '../../abnormal-find/images/popup/icon_非法摆摊.png'
import policeTour from '../../abnormal-find/images/popup/icon_公安巡查.png'
import illegalEvidence from '../../abnormal-find/images/popup/icon_违法取证.png'
import policePatrols from '../../abnormal-find/images/popup/icon_治安巡逻.png'
import emergencyTour from '../../abnormal-find/images/popup/icon_应急巡查.png'
import accidentInvestigate from '../../abnormal-find/images/popup/icon_事故勘察.png'
import emergency from '../../abnormal-find/images/popup/icon_应急指挥.png'
import landTour from '../../abnormal-find/images/popup/icon_国土巡查.png'
import illegalIdentify from '../../abnormal-find/images/popup/icon_违章识别.png'
import forensics from '../../abnormal-find/images/popup/icon_国土取证.png'
import greenTour from '../../abnormal-find/images/popup/icon_环保巡查.png'
import gasMonitoring from '../../abnormal-find/images/popup/icon_气体监测.png'
import sewageForensics from '../../abnormal-find/images/popup/icon_排污取证.png'
import traffic from '../../abnormal-find/images/popup/icon_交通巡查.png'
import accidentEvidence from '../../abnormal-find/images/popup/icon_事故取证.png'
// 无问题
import defecting_remove from '../../abnormal-find/images/popup/icon_缺陷识别_消除.png'
import meterReading_remove from '../../abnormal-find/images/popup/icon_表计读数_消除.png'
import thermometry_remove from '../../abnormal-find/images/popup/icon_红外测温_消除.png'
import river_remove from '../../abnormal-find/images/popup/icon_河道巡查_消除.png'
import sewageMonitoring_remove from '../../abnormal-find/images/popup/icon_排污监测_消除.png'
import pipelineInspection_remove from '../../abnormal-find/images/popup/icon_管道巡查_消除.png'
import reservoirInspection_remove from '../../abnormal-find/images/popup/icon_水库巡查_消除.png'
import cityTour_remove from '../../abnormal-find/images/popup/icon_城市巡查_消除.png'
import illegalBuilding_remove from '../../abnormal-find/images/popup/icon_违建识别_消除.png'
import illegalStalls_remove from '../../abnormal-find/images/popup/icon_非法摆摊_消除.png'
import policeTour_remove from '../../abnormal-find/images/popup/icon_公安巡查_消除.png'
import illegalEvidence_remove from '../../abnormal-find/images/popup/icon_违法取证_消除.png'
import policePatrols_remove from '../../abnormal-find/images/popup/icon_治安巡逻_消除.png'
import emergencyTour_remove from '../../abnormal-find/images/popup/icon_应急巡查_消除.png'
import accidentInvestigate_remove from '../../abnormal-find/images/popup/icon_事故勘察_消除.png'
import emergency_remove from '../../abnormal-find/images/popup/icon_应急指挥_消除.png'
import landTour_remove from '../../abnormal-find/images/popup/icon_国土巡查_消除.png'
import illegalIdentify_remove from '../../abnormal-find/images/popup/icon_违章识别_消除.png'
import forensics_remove from '../../abnormal-find/images/popup/icon_国土取证_消除.png'
import greenTour_remove from '../../abnormal-find/images/popup/icon_环保巡查_消除.png'
import gasMonitoring_remove from '../../abnormal-find/images/popup/icon_气体监测_消除.png'
import sewageForensics_remove from '../../abnormal-find/images/popup/icon_排污取证_消除.png'
import traffic_remove from '../../abnormal-find/images/popup/icon_交通巡查_消除.png'
import accidentEvidence_remove from '../../abnormal-find/images/popup/icon_事故取证_消除.png'
//  交通图标
// import trafficWhite from "./images/icon_white.png";
import trafficRed from "./images/icon_red.png";
import trafficBlue from "./images/icon_blue.png";
// 成果视频

import noProblemPopupBg from "./images/popup/noProblem.png";
import noDiscriminatePopupBg from "./images/popup/noDiscriminatePopupBg.png";
import problemBg from './images/popup/problempopup.png';
import problemBiggerBg from './images/popup/problempopup_bigger.png';
import problemSolveBg from './images/popup/problempopup_solve.png';
import problemSolveBiggerBg from './images/popup/problempopup_solve_bigger.png';
import redBtnLeft from './images/popup/leftbtn.png';
import redBtnRight from './images/popup/rightbtn.png';
import blackBtnLeft from './images/popup/no_problem_left.png';
import blackBtnRight from './images/popup/no_problem_right.png';
import noImg from './images/popup/noImg.png';
import blueBg from './images/popup/blue/normalBg.png';

// 冬奥会图标
import treeIcon from './images/OSM/tree1.png'
import camphoraPng from './images/OSM/樟树s.png'
import sprucePng from './images/OSM/云杉.png'
import firePng from './images/effects/fire.png';
import fireIconPng from './images/effects/fire-icon.png'
import smokeIconPng from './images/effects/smoke-icon.png'
import smokePng from './images/effects/smoke.png';
import peoplePng from './images/effects/peoples2.png';
// 冬奥会图标
import cunIcon from "./images/cun.png";
import billboardIcon from "./images/WObillboard.png";
import FaceRecognitionPoint from "./images/FaceRecognitionPoint.png";
import FireWaterTank from "./images/FireWaterTank.png";
import MountainDetectionPoint from "./images/MountainDetectionPoint.png";
import MountainDetectionPoint2 from "./images/MountainDetectionPoint2.png"
import wangshanbaFan from "./images/wangshanbaFan.png";
import datangFan from "./images/datangFan.png";
import guodianFan from "./images/guodianFan.png";
import dianzhiqingFan from "./images/dianzhiqingFan.png";
import jiaocheshanFan from "./images/jiaocheshanFan.png";
import MultifunctionalMonitoringStation from "./images/MultifunctionalMonitoringStation.png"
import MonitoringStation from "./images/MonitoringStation.png";
import wallPng from "./images/wall.png"
import cunIconHighlight from "./images/cunHighlight.png";
import billboardIconHighlight from "./images/WObillboardHighlight.png";
import FaceRecognitionPointHighlight from "./images/FaceRecognitionPointHighlight.png";
import FireWaterTankHighlight from "./images/FireWaterTankHighlight.png";
import MountainDetectionPointHighlight from "./images/MountainDetectionPointHighlight.png";
import MountainDetectionPoint2Highlight from "./images/MountainDetectionPoint2Highlight.png"
import wangshanbaFanHighlight from "./images/wangshanbaFanHighlight.png";
import datangFanHighlight from "./images/datangFanHighlight.png";
import guodianFanHighlight from "./images/guodianFanHighlight.png";
import dianzhiqingFanHighlight from "./images/dianzhiqingFanHighlight.png";
import jiaocheshanFanHighlight from "./images/jiaocheshanFanHighlight.png";
import MultifunctionalMonitoringStationHighlight from "./images/MultifunctionalMonitoringStationHighlight.png"
import MonitoringStationHighlight from "./images/MonitoringStationHighlight.png";
import ForestFireThing from "./images/ForestFireThing.png"
import ForestFireThingHighlight from "./images/ForestFireThingHighlight.png"
import ForestTypeHighlight from "./images/ForestTypeHighlight.png"
import ForestType from "./images/ForestType.png"
import NoTypePoint from "./images/NoTypePoint.png"
import yangbenyinzi from "./images/yangbenyinzi.png"
import yangbenyinziHighlight from "./images/yangbenyinziHighlight.png"
          
import { getCurrentTab } from '../../analyse-center/permissions'
import axios from "axios";

// 从大僵获取的禁飞区数据
import banFlyData from "./json/banFly.json"
// 地理分析
// import {lineString, polygon} from '@turf/turf'

function debounce(func, wait) {
  let timeout;
  return function () {
      let context = this;
      let args = arguments;
      if (timeout) clearTimeout(timeout);
      
      timeout = setTimeout(() => {
          func.apply(context, args)
      }, wait);
  }
}
// 冬奥会特效 显示高度(if(camera.height < spacialEffectShowHeight)显示火灾和烟雾的粒子特效， else 显示图标)
const spacialEffectShowHeight = 1000;
export default {
  data() {
    return {
      flyToPlace: null,
      flyToPath: null,
      schemaflag: 0,
      haveTerrain: false,
      is3D: false,
      isref: false,
      dynamicLine: null,
      MapConfig: {
        defaultSrc: 0,
        defaultType: "satellite", //"street", //
        maximumLevel: 18,
        mapList: [
          {
            name: "天地图",
            url:
              "http://t0.tiandit.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
            satellite:
              "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
            subdomains: "",
          },
          // {
          //   name: "mapbox",
          //   street:
          //     "http://api.mapbox.com/v4/mapbox.streets-basic/{z}/{x}/{y}.png?access_token=pk.eyJ1IjoiZWx2aXNsY29kZSIsImEiOiJjamZya3RvdmUyMmF0MzNtZGp5ejlqMTN4In0.p3fWkV591iMyammqDjYaMQ",
          //   satellite:
          //     "http://api.mapbox.com/v4/mapbox.streets-satellite/{z}/{x}/{y}.png?access_token=pk.eyJ1IjoiZWx2aXNsY29kZSIsImEiOiJjamZya3RvdmUyMmF0MzNtZGp5ejlqMTN4In0.p3fWkV591iMyammqDjYaMQ",
          //   subdomains: "",
          // },
          // {
          //   name: "deepcolor",
          //   street:
          //     "http://map.geoq.cn/ArcGIS/rest/services/ChinaOnlineStreetPurplishBlue/MapServer/tile/{z}/{y}/{x}",
          //   subdomains: "1234",
          // },
        ],
        orginMap: {
          mapUrl: "http://mt{s}.google.cn/maps/vt?lyrs=s@737&x={x}&y={y}&z={z}",
          mapSubdomains: "0123",
          lableUrl:
            "http://t{s}.tianditu.cn/DataServer?T=cva_w&X={x}&Y={y}&L={z}",
          lableSubdomains: "01234567",
        },
      },
      propblemData: [],
      savePhotoList: [], // 异常列表存档
      viewerList: [],
      // trafficWhite,
      trafficRed,
      trafficBlue,
      iconUrlMap: new Map([
        ['defecting', defecting],
        ['defecting_remove', defecting_remove],
        ['meterReading', meterReading],
        ['meterReading_remove', meterReading_remove],
        ['thermometry', thermometry],
        ['thermometry_remove', thermometry_remove],
        ['river', river],
        ['river_remove', river_remove],
        ['sewageMonitoring', sewageMonitoring],
        ['sewageMonitoring_remove', sewageMonitoring_remove],
        ['pipelineInspection', pipelineInspection],
        ['pipelineInspection_remove', pipelineInspection_remove],
        ['reservoirInspection', reservoirInspection],
        ['reservoirInspection_remove', reservoirInspection_remove],
        ['cityTour', cityTour],
        ['cityTour_remove', cityTour_remove],
        ['illegalBuilding', illegalBuilding],
        ['illegalBuilding_remove', illegalBuilding_remove],
        ['illegalStalls', illegalStalls],
        ['illegalStalls_remove', illegalStalls_remove],
        ['policeTour', policeTour],
        ['policeTour_remove', policeTour_remove],
        ['illegalEvidence', illegalEvidence],
        ['illegalEvidence_remove', illegalEvidence_remove],
        ['policePatrols', policePatrols],
        ['policePatrols_remove', policePatrols_remove],
        ['emergencyTour', emergencyTour],
        ['emergencyTour_remove', emergencyTour_remove],
        ['accidentInvestigate', accidentInvestigate],
        ['accidentInvestigate_remove', accidentInvestigate_remove],
        ['emergency', emergency],
        ['emergency_remove', emergency_remove],
        ['landTour', landTour],
        ['landTour_remove', landTour_remove],
        ['illegalIdentify', illegalIdentify],
        ['illegalIdentify_remove', illegalIdentify_remove],
        ['forensics', forensics],
        ['forensics_remove', forensics_remove],
        ['greenTour', greenTour],
        ['greenTour_remove', greenTour_remove],
        ['gasMonitoring', gasMonitoring],
        ['gasMonitoring_remove', gasMonitoring_remove],
        ['sewageForensics', sewageForensics],
        ['sewageForensics_remove', sewageForensics_remove],
        ['traffic', traffic],
        ['traffic_remove', traffic_remove],
        ['accidentEvidence', accidentEvidence],
        ['accidentEvidence_remove', accidentEvidence_remove],
      ]),
      showLayer: true,
      evidenceInfo: {},
      evidenceNestList: [],
      showNestSelector: false,
      showWeatherDetail: false,
      markList: [],
      trackDrone: false,
      droneEntityList: [],
      nestData: [], // 基站信息
      droneData: [], // 无人机信息
      showDrone: false, // 无人机显示开关
      showNest: true, // 机巢显示开关
      titleList: [],
      layerAttrData:[],
      OSMLayerList:{
        "vector":{
          "云杉":[],
          "樟子松":[],
          "慢生杨":[],
          "桦树":[],
          "金叶榆":[],
          "落叶松":[],
        },
        "pointCloud":[],
        "module":[],
        "DOM":[],
        "DSM":[],
        "SpecialEffict":[],
      },
      weatherData: [],
      heatmapCanvas: null,
      schemaBtnList: [
        {
          id: 0,
          label: "2D图斑",
        },{
          id: 3,
          label: "2D等值线",
        },{
          id: 1,
          label: "3D柱形",
        },{
          id: 2,
          label: "3D点云",
        },
      ],
      blockItemIndex: 'temperature',
      chartInfoLists: [
        {
          title: '温度(℃)',
          key: 'temperature',
          unit: '℃',
        },
        {
          title: '湿度(%)',
          key: 'humidity',
          unit: '%'
        },
        {
          title: 'PM1.0(μg/m³)',
          key: 'PM1.0',
          unit: 'μg/m3',
        },
        {
          title: 'PM2.5(μg/m³)',
          key: 'PM2.5',
          unit: 'μg/m3',
        },
        {
          title: 'PM10(μg/m³)',
          key: 'PM10',
          unit: 'μg/m3',
        },
        {
          title: 'CO(mg/m³)',
          key: 'CO',
          unit: 'μg/m3',
        },
        {
          title: 'NO2(μg/m³)',
          key: 'NO2',
          unit: 'μg/m3',
        },{
          title: 'O3+NO2(ug/m3)',
          key: 'O3+NO2',
          unit: 'μg/m3',
        },
        {
          title: 'SO2(μg/m³)',
          key: 'SO2',
          unit: 'μg/m3',
        },
        {
          title: 'VOCs(μg/m³)',
          key: 'VOCs',
          unit: 'μg/m³',
        },
      ],
      girdSize: 50,
      toggleRefreshWeather: false,
      initialPopZIndex: 15,  // 当前点击显示的点
      autoChangeLegend: true,
      maxlegend: 100,
      maxTempretureValue: 100,
      isDragging: false,
      realTimeTrackId: null,
      realTimeTrackPointList:[],
      activeWeatherData: null,
      loadingTerrain: true,
      flyAreaEditMode: null, // disable:禁飞区规划，enable:适航区规划
      fenceColor: {
        disable: {
          areaColor: {
            r: 255, g: 107, b: 0
          },
          lineColor: {
            r1: 238, g1: 52, b1: 17
          },
        },
        enable: {
          areaColor: {
            r: 255, g: 221, b: 0
          },
          lineColor: {
            r1: 64, g1: 200, b1: 49
          },
        }
      },
      notMeasure: false,
      mapToolState: false, // 是否在使用地图工具
      pathRed: false,
      banFlyAreaList: [],
      currPosition: [], // 鼠标实时位置
      lastSrtPosition: null,
      minDistance: 50,
      entityClustering: false,
      clusterIconList: [],
      firstCluster: true,
      spacialEffectList:[],
    };
  },
  components: {
    LayerOperation,
    NestSelector,
    VideoBoxPopup,
    NestPop,
    TitlePop,
  },
  beforeCreate() {},
  props: {
    isHandleGoHome: {
      type: Boolean,
      default: true
    },
    nestLists: {},
    droneDynamicState: {},
    showAircraft: {},
    currEntityId: {},
    dynamicPointLine: {},
    dynamicPointLineAlt: {},
    centerNestActiveList: {},
    ctrlCenter: {},
    isTraffic: {},
    from: {},
    autoLocateGasData: {
      type: Boolean,
      default: true,
    }, // 是否定位气体
    tempretureData: {},
    activeName: {},
    typeActive: {   //  数据中心
      type: Number,
      default: -1,
    },
    isExport: {   // 分析应用导出报告
      type: Boolean,
      default: false,
    },
    showLegend: {},
    nodeInfo: {},
    clickNum: {},
    isTrackedEntity: {},
    isAbnormal: {},
    haveLayer: {
      type: Boolean,
      default: false,
    },
    tabActive:Number,
    layerConfig: {
      type: Object,
      default: () => {
        return {
          styleObj: {
            right: '.15rem',
            bottom: '.15rem',
          },
          layerOperationConfigType: 'defaults',
          alpha: true
        }
      }
    },
    industryType: String,
    isMarkInMap: {
      type: Boolean,
      default: false,
    },
    isFlyToPlace: {
      type: Boolean,
      default: false,
    },
    id: {
      default: 'iearth',
      type: String
    },
    haveStreetInfo: {
      default: false,
      type: Boolean
    },
    innerMapUrl: {
      type: String,
      default: "",
    },
    twoWeeksWeather: {
      type: Object,
      default: () => {},
    },
    weatherIconList: {
      type: Array,
      default: () => [],
    },
    gasDataList: { // 气体数据
      type: Object,
      default: () => {},
    },
    isBigMap:{
      type:Boolean,
      default:true
    },
    defaultAlt: Number,
    mold: Number,
    takeOffLandAlt: Number,
    showNestEllipse: {
      type: Boolean,
      default: false,
    },
    banRange: {
      type: Number,
      default: 5,
    },
    suitRange: {
      type: Number,
      default: 2,
    },
    banfly: {
      type: Boolean,
      default: true
    },
    haveRightArea: {
      type: Boolean,
      default: true,
    },
    OSMLayerAttrBoxShow:Boolean,
    layerPropertityInfo:Array,
    aircraftConnected: {
      type: Number,
      default: 0,
    },
  },
  watch: {
    nestLists: {
      handler: function (val, oldval) {
        if (!this.showNest) {
          // 关闭机巢显示
          this.updateNestData([]);
          return
        }
        // 开启机巢显示
        let list = val;
        if (this.ctrlCenter) {
          list = list.filter(item => {
            return this.centerNestActiveList.includes(item.nestStatus)
          })
        }

        this.updateNestData(list);
        this.updateDroneData(list);
      },
    },
    weatherIconList() {
      // this.toggleRefreshVueCesiumPopup(true)
      if (window.viewer) {
        let viewer = this.viewer, Cesium = this.Cesium, scene = window.viewer.scene, camera = window.viewer.camera, left = 0, top = 0;
        let weatherIconListCopy = JSON.parse(JSON.stringify(this.weatherIconList))
        // console.log('weatherIconListCopy: ', weatherIconListCopy);
        if (weatherIconListCopy && weatherIconListCopy[0] && !weatherIconListCopy[0].hasCalPosition) { // 没计算过位置的计算，计算过就不用计算了
          weatherIconListCopy && weatherIconListCopy.forEach(icon => {
            const p = Cesium.Cartesian3.fromDegrees(
              Number(icon.position[0]),
              Number(icon.position[1]),
              Number(icon.position[2]),
              // 1.7
            );
            const canvasPosition = scene.cartesianToCanvasCoordinates(
              p,
              new Cesium.Cartesian2()
            );
            if (Cesium.defined(canvasPosition)) {
              left = parseFloat(canvasPosition.x) + "px";
              top = parseFloat(canvasPosition.y) + "px";
              let j = camera.position,
                n = scene.globe.ellipsoid.cartesianToCartographic(j).height;
              if (
                !((n += 1 * scene.globe.ellipsoid.maximumRadius),
                Cesium.Cartesian3.distance(j, p) > n)
              ) {
                icon.rightside = true;
                // console.log('rightside: ', true);
              } else {
                icon.rightside = false;
                // console.log('rightside: ', false);
              }
            }
            icon.left = left
            icon.top = top
            icon.hasCalPosition = true
          })
          // this.$emit('update:changeWeatherIconList', weatherIconListCopy) // 这么写竟然不是响应式的
          this.$emit('changeWeatherIconList', weatherIconListCopy)
          // this.$forceUpdate()
        }
        if (this.weatherIconList && this.weatherIconList.length && !this.toggleRefreshWeather) {
          this.toggleRefreshVueCesiumPopup(true);
        }
      }
    },
    tempretureData: {
      handler: function (val, oldVal) {
        this.schemaflag = 0;
        this.autoChangeLegend = true;
        // console.log('tempretureData', val);
        this.getTemperatureBlock();
      },
      deep: true,
    },
    gasDataList: {
      handler: function (val) {
        this.getMultiTemperatureBlock(val);
      },
      deep: true,
    },
    blockItemIndex(val, oldVal) {
      if(val != oldVal) {
        this.blockList = [];
        this.already_weathers = [];
        this.autoChangeLegend = true;
        this.getTemperatureBlock();
      }
    },
    clickNum(){
      if(this.nodeInfo){
        let photoId = this.nodeInfo.data.id
        this.propblemData.forEach((item)=>{
          if(item.showPop){
            let hasId = item.photoIdList.indexOf(photoId)
            if(hasId != -1){
              let index = null
              item.photoList.some((t,i)=>{
                if(t.id == photoId){
                  index = i
                  return true
                }
              })
              if(index != null){
                let photo = item.photoList[index]
                item.photoList.splice(index,1)
                item.photoList.unshift(photo)
                item.photoIndex = 0
                this.$forceUpdate()
              }
            }
          }
        })
      }
    },
    nestData(val, oldVal) {
      if (val.length !== oldVal.length) {
        this.toggleRefreshVueCesiumPopup(true);
        setTimeout(() => {
          this.entityCluster();
        }, 500);
      }
    },
    droneData(val, oldVal) {
      if (val.length !== oldVal.length) {
        this.toggleRefreshVueCesiumPopup(true);
      }
    },
    showNestEllipse(val) {
      this.handleShowNestEllipse(val);
    },
    haveRightArea(val) {
      document.getElementsByClassName("distance-legend")[0].style.right = val ? "0.16rem" : "4.2rem";
    },
    maxlegend(val) {
      this.$emit("maxlegendChange", val);
    },
    aircraftConnected(val) {
      if (val !== 1) {
        console.log("无人机断开连接");
        this.realTimeTrackId = null;
      }
    },
    // clusterIconList(val, oldVal) {
    //   if (val.length !== oldVal.length) {
    //     this.toggleRefreshVueCesiumPopup(true);
    //   }
    // },
    deep: true,
  },
  created() {
    this.store = {};
    this.stores = {};
    this.entites = {};
    this.airEntitiesList = [];
    this.nestList = [];
    this.AirCollection = null;
    this.NestCollection = null;
    this.aircraftList = [];
    this.tubeList = [];
    this.pathList = [];
    this.terrainProvider = null;

    this.droneDataSource = null;
    this.nestDataSource = null;
    this.ellipseDataSource = null;
    this.clusterDataSource = null;

    this.already_weathers = [];
    this.blockList = [];

    this.nestScanList = [];
    this.droneScaneList = [];
    
    this.nestListStore = {};
    this.droneListStore = {};
    this.weatherIconStore = {};
    // this.toggleRefreshVueCesiumPopup(true);
    this.banFlyStore = []

    this.gasListStroe = {}

    //保存编辑中的航线
    this.pointEditEntity = {
      markerList: [],
      pathList: [],
      labelList: [],
    };
    this.pathEditCollection = null;
    this.pointEditCollection = null;
    this.pointDraged = null; // 当前拖拽的点
    this.pointSelected = null; // 当前选中的点
    this.canEditPoint = false; // 是否可编辑航线
    // this.currPosition = []; // 鼠标实时位置
    this.currPointList = [];
    this.isMovingPoint = false; // 是否正在拖动点
    this.isMovingCirClePoint = false;
    this.pointNum = 0; // 航点数
    this.pointIndex = 0; // 航点序号
    this.pathIndex = 0; // 航线序号
    this.lineLength = 0; // 航线总长(没有起降高度)
    this.lineTakeOffLandAltLength = 0; // 航线总长(有起降高度，不算返航，暂时线状巡视有用)
    this.coordList = [];

    this.ellipseStore = {};

    // 编辑中的电子围栏
    this.drawingFenceObj = {
      fencePoints: [],
      fenceArea: null,
      labelList: [],
    };
    this.fenceStore = {}; // 电子围栏
    this.notifyList = {};
    this.droneSrtStore = {}; // 任务轨迹
    this.realTimeTrackLine = null; // 实时轨迹
    this.clusterPositionList = [];
    this.clusterNestList = [];
    this.clusterIconDataList = [];
    this.isSample = this.$route.query.type == undefined;
    this.storesModel={};
  },
  computed:{
    ...mapState(['mapCfg']),
    getProblemName() {
      return function (info) {
        return ( info.problemName?.split('.')[0] || info.name?.split('.')[0] ) ?? ""
      };
    }
  },
  mounted() {
    // 初始化地图配置信息
    this.$get('/mapManage/listAll')
    .then(params => {
      const result = params.param.result;
      let mapConfigList = result.map(item => item);
      let curIndex = result.findIndex(item =>item.checked);
      // 判断是否切换底图
      // console.log("判断是否初始化切换底图");
      if(result[curIndex].name!==this.mapCfg.mapList[this.mapCfg.defaultSrc].name){
        // console.log("初始化切换底图:", this.mapCfg.mapList[this.mapCfg.defaultSrc].name, '->', result[curIndex].name);
        // console.log(mapConfigList, curIndex);
        let mapConf={};
        mapConf.mapList=mapConfigList;
        this.handleSwitchMap(mapConf, curIndex, 0);
      }else{
        // console.log("初始化时未切换底图");
      }
      this.setMapConfig({mapConfigList, curIndex})
    })
    .catch(e=>{console.log(e);})
   
    this.initEarthNew();
    if (
      (Object.prototype.toString.call(this.nestLists) === "[object Object]") ==
      true
    ) {
      let position = [
        this.nestLists.lon,
        this.nestLists.lat,
        this.nestLists.alt,
      ];
      this.drawMoreNest(position, this.nestLists);
    }
    
    // 按下空格键，初始化地图视角
    let _this = this;
    document.onkeydown = () => {
      let key = window.event.keyCode;
      if (key == 32) {
        _this.goHome();
      }
    };

    // this.cesiumWeather();
    if (this.isHandleGoHome) {
          let _this = this;
          document.onkeydown = () => {  
            let key = window.event.keyCode;
            if (key == 32) {
              _this.goHome();
            }
          };
    }

  },
  methods: {

    ...mapMutations(
      [
      "setMapConfig"
      ]
    ),
    /**
     * 经纬度转换，小数点转为度分秒
     * @value : 包含8位小数的数值
     */
    lngLatChange(value){
      let degree = Math.floor(value)
      let minute = Math.floor((value - degree)*60)
      let second = Number((((value-degree)*60 - minute)*60).toFixed(0))
      return [degree, minute, second]
    },
    GISAnalysis(){
      this.$get('/mapPlotting/page').then(function (res) {
        res.param.result.records.forEach(item=>{
          let pointList=item.pointList;
          let latList=[], lngList=[];
          console.log(pointList)
          for(let i=0; i<pointList.length; i+=3){
            latList.push(pointList[i+1])
            lngList.push(pointList[i])
          }
          let maxLat = Math.max(...latList);
          let minLat = Math.min(...latList);
          let maxLng = Math.max(...lngList);
          let minLng = Math.min(...lngList);
          console.log(maxLng, minLng, maxLat, minLat);
          var widget = new Cesium.CesiumWidget('iearthComponent');
          let pickedFeature;
          let viewer = window.viewer;
          let havedFeature=undefined;
          let i=0;
          for(let lat=minLat; lat<maxLat; lat+=0.001){
            for(let lng=minLng; lng<maxLng; lng+=0.001) {
              //TODO: 
              let pos = widget.scene.cartesianToCanvasCoordinates(Cesium.Cartesian3.fromDegrees(lng, lat));
              // let pos = Cesium.Cartesian2.fromCartesian3(Cesium.Cartesian3.fromDegrees(lng, lat, 0))
              pickedFeature = viewer.scene.pick(pos);
              if(havedFeature !== pickedFeature){
                console.log(i);
                i++;
                console.log(lat, lng)
                havedFeature = pickedFeature;
                havedFeature.color = Cesium.Color.RED;
              }
              // pickedFeature.color = Cesium.Color.RED;
              // if(!Cesium.defined(viewer.selectedEntity) && viewer.scene.pick(movement.position))
            }
          }
        })
      })
    },
    // 限飞区数据
    toggleBanFly(){
      let Cesium = this.Cesium
      // console.log(this.getCenterPosition(),111111)
      let resData = banFlyData
      const resMap = new Map();
      let res = resData.filter(
        list => !resMap.has(list.name) && resMap.set(list.name, 1)
      );
      if(res.length > 0){
        res.forEach((item, index)=>{
          if(item.sub_areas && item.sub_areas.length){
            item.sub_areas.forEach((subItem, subIndex)=>{
              if(subItem.polygon_points) {
                const hiera = subItem.polygon_points[0].reduce((prev, cur)=>{return prev.concat(cur)},[]);
                let enti = this.viewer.entities.add({
                  // type: 'banFly',
                  type: subItem.height === 0 ? 'banFly' : 'banFlyHeight',
                  banflyHeight: subItem.height,
                  polygon: {
                    hierarchy: Cesium.Cartesian3.fromDegreesArray(hiera),
                    fill: true,
                    material: Cesium.Color.fromCssColorString(subItem.color).withAlpha(0.5),
                  },
                  polyline: {
                    positions: Cesium.Cartesian3.fromDegreesArray(hiera),
                    material: Cesium.Color.fromCssColorString(subItem.color),
                    width: 2.0
                  },
                  show: true,
                  // type: 'banFly',
                  // label: {
                  //   //文字标签
                  //   text: item.name,
                  //   font: "500 30px Helvetica", // 15pt monospace
                  //   scale: 0.5,
                  //   style: Cesium.LabelStyle.FILL,
                  //   fillColor: Cesium.Color.WHITE,
                  //   backgroundColor: Cesium.Color.fromRgba('0xff281D05'),
                  //   pixelOffset: new Cesium.Cartesian2(0, -50), //偏移量
                  //   showBackground: true,
                  //   // scaleByDistance: new Cesium.NearFarScalar(1000, 1, 8000, 0),
                  //   // scaleByDistance: new Cesium.NearFarScalar(0, 0, 10000, 0),
                  //   disableDepthTestDistance: Number.POSITIVE_INFINITY,
                  //   show: false,
                  // },
                });
                this.banFlyStore.push(enti);
              }
            })
          }
        })
      }
    },
    // 禁飞区显示隐藏
    showBanFly(show) {
      if (show) {
        this.toggleBanFly()
      } else {
        this.banFlyStore.forEach(item => {
          this.viewer.entities.remove(item)
        });
        this.banFlyStore = []
      }
    },
    handelInputMarkLabel: debounce(function (value, i) {
      this.$set(this.markList, i, { ...this.markList[i], label: value });
      this.markList.find((item, index) => i === index).mark.label.text = value;
    }, 300),
    handelDelMarkLabel(i) {
      this.handelCanelMarkLabel(i);
      let curEntity = this.markList.find((item, index) => index === i);
      window.viewer.entities.remove(curEntity.mark);
      this.markList = this.markList.filter((item, index) => index !== i);
      this.markList.forEach((item, index) => {
        item.mark.index = index;
      });
      this.$emit('handel-del-mark-label', curEntity.id);
    },
    handelCanelMarkLabel(i) {
      this.markList[i].isShowMark = false;
    },
    getNestList(evidencePosition) {
      this.$get("/nest/list/nest/region").then((res) => {
        let nestList = [...res.param.list];
        nestList.forEach((item, i) => {
          let positonList = [...evidencePosition, item.lon, item.lat, item.alt]
          nestList[i].distance = this.getTwoPointsDistance(positonList)[0]
        });
        
        function compare(property){
          return function(a, b) {
            let value1 = a[property];
            let value2 = b[property];
            return value1 - value2;
          }
        }
        nestList = nestList.sort(compare('distance'));

        this.evidenceNestList = nestList;
      });
    },
    handelTransformDimension(is3D) {
      this.is3D = is3D
        this.changeSceneMode(is3D);
        this.removeDynamicLineEntities();
        if (is3D) {
            this.drawDynamicLineAlt();
        } else {
            this.drawDynamicLine();
        }
    },
    handlePreloadModal(checkedNodes) {
      const { id, type, geometricError, route, layerRange, hierarchy, viewAltitude} = checkedNodes;
      if (window.viewer == undefined) {
        console.log('viewer 未初始化，延后加载默认勾选图层');
        setTimeout(() => {
          this.handlePreloadModal({ id, type, geometricError, route, layerRange });
        }, 500);
        return
      }
      if (type === 0) {
          const range = layerRange ? JSON.parse(layerRange) : null;
          this.orthophoto(route, id, range, hierarchy, viewAltitude);
      }

      if (type === 1) {
          this.initTerrain(route);
      }

      if (type === 2) {
          this.addModel(
              {
                  modelDirPath: route,
                  // maximumScreenSpaceError: geometricError,
                  modelExtraParam: 1
              },
              id
          );
      }

      if (type == 3) {
        // if (checkedNodes.nestInfo == null) {
        if (checkedNodes.nestInfo == null || !checkedNodes.nestInfo) { // 增加checkedNodes.nestInfo==undefined条件
          this.hangxiandetail(checkedNodes);
        }
      }

      if (type == 4) {
        if (route.substr(route.length - 4, 4) == 'json') {
          this.toggleTubeJson(id, name);
        } else {
          this.toggleKml(id, route);
        }
      }
    },
    hangxiandetail(item) {
      if (item.taskType == 3 || item.taskType == 0 || item.taskType == 5) {
        this.choosePointTask(item)
      } else if (item.taskType == 1 || item.taskType == 2) {
        this.choosePanoramaTask(item);
      } else if (item.taskType == 4) {
        this.chooseDynamicTask(item);
      } else if (item.taskType == 6 || item.taskType == 7) {
        // 正射、倾斜
        this.chooseUnifyTask(item)
      } else if (item.taskType == 10) {
        // 变电站
        this.chooseSubstationTask(item)
      }
    },
    choosePointTask(item) {
      this.$get(`/task/find/task/details/${item.id}`).then((res) => {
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
              item
            );
          }
        }
      });
    },
    async chooseUnifyTask(item) {
      const { code, param, msg }  = await this.$get(`task/find/unify/task/detail/${item.id}`);
      if (code === 20000) {
        const { unifyTaskDto } = param;
        // console.log('unifyTaskDto: ', unifyTaskDto);
        // this.$emit('handleUnifyTask', unifyTaskDto);
        this.handleUnitfyTask(item, unifyTaskDto)
      } else {
        this.msgError(msg)
      }
    },
    handleUnitfyTask(item1, param) {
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
        this.drawAir(item1, info, item1.name);

        this.airInfoList = param.multiMissionExtraList;
        this.pointsList = points;
      }else {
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
        if(item1.homeTaskType == 'homeTask'){
          points[item1.flightsId].forEach((item) => {
            info.push(item.location.lng, item.location.lat, item.location.alt);
          });
        }else{
          for (let i = 0; i < points.length; i++) {
            points[i].forEach((item) => {
              info.push(item.location.lng, item.location.lat, item.location.alt);
            });
          }
        }
        this.drawAir(item1, info, item1.name);
      }
    },
    chooseSubstationTask(item) {
      const SUB_LOCAL = 0, SUB_DYNAMIC = 1;
      if (item.subType === SUB_LOCAL) {
        this.choosePointTask(item);
      }else if (item.subType === SUB_DYNAMIC) {
        this.chooseDynamicTask(item);
      }
    },
    async choosePanoramaTask(item) {
      // this.currentTask = id;
      const { code, param, msg } = await this.$get(
        `task/find/unify/task/detail/${item.id}`
      );
      if (code === 20000) {
        const { unifyTaskDto } = param;
        this.handlePanoramaTask(item, unifyTaskDto);
      } else {
        this.$message.error(msg);
      }
    },
    chooseDynamicTask(item) {
      this.$get(`task/find/unify/task/detail/${item.id}`).then((res) => {
        if (res.code == 20000) {
          const { unifyTaskDto } = res.param;
          let airInfo = {
            pointCount: unifyTaskDto.pointCount,
            predictMiles: unifyTaskDto.predictMiles,
            predictFlyTime: unifyTaskDto.predictFlyTime,
            photoCount: unifyTaskDto.photoCount,
          };
          this.$emit("airInfo", airInfo);
          let unifyAirLineJson = JSON.parse(unifyTaskDto.unifyAirLineJson);
          let airPointList = [];
          unifyAirLineJson.forEach((item) => {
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
    handlePanoramaTask(item1, param) {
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
        this.removeAir();
        this.drawAir(item1, info, item1.name);
      }
    },
    handleAirroute(airrouteInfo, airLineType, item) {
      let fromatData = [],
        airPointList = [];
      let airData =
        typeof airrouteInfo === "string"
          ? eval("(" + airrouteInfo + ")")
          : airrouteInfo;
      if (airLineType == 3) {
        airData.forEach((item) => {
          airPointList.push(
            item.wayPointLongitude,
            item.wayPointLatitude,
            item.wayPointAltitude
          );
        });
      } else {
        airData.forEach((item) => {
          airPointList.push(
            item.aircraftLocationLongitude,
            item.aircraftLocationLatitude,
            item.aircraftLocationAltitude
          );
        });
      }
      // this.positonList.push(id, airPointList);
      this.drawAir(item, airPointList, item.name);
    },
    // 炸机区域分析
    explosionAnalysis(pos, horizontalSpeed, verticalSpeed=0, angle) {
      /**argument
       * pos: 最后一个点的坐标：[lng, lat, alt]
       * horizontalSpeed: 水平方向的速度
       * verticalSpeed: 水平方向的速度，上为负，下为正
       * angle: 方位角
       */
      console.log("explosionAnalysis");
      const dt = 0.5, G = 9.6, vminus = 0.5, _this = this;
      function getNextPos(curPos, times, vv0) {
        let horizDis = (horizontalSpeed - times * vminus) * dt;
        // let vertiDis = times * dt * G * dt + 0.5 * G * dt * dt;
        let vertiDis = vv0 * dt + 0.5 * G * dt * dt;
        let dLng = horizDis * Math.cos(angle);
        let dLat = horizDis * Math.sin(angle);
        // console.log(_this.distToAngle(dLng, curPos[1] * Math.PI / 180), _this.distToAngle(dLat));
        return [
          _this.distToAngle(dLng, curPos[1] * Math.PI / 180) + curPos[0],
          _this.distToAngle(dLat) + curPos[1],
          curPos[2] - vertiDis
        ];
      }
      let pos0 = pos, time = 0, v0 = verticalSpeed, pos1 = getNextPos(pos0, time, v0), zeroMinPot = pos0;
      let flag = this.crossTest([...pos0, ...pos1]);
      let polylineList=[];
      while(flag === false && pos1[2] > -50) {
        // if (time < 4) console.log("flag: ", flag, pos0, pos1);
        polylineList.push(this.drawPolyline(pos0, pos1));
        time += 1;
        pos0 = pos1;
        v0 = v0 + G * dt;
        pos1 = getNextPos(pos0, time, v0);
        if (pos0[2] > 0) {
          zeroMinPot = pos0;
        }
        flag = this.crossTest([...pos0, ...pos1]);
      }
      let targetPot = [flag[1], flag[2], flag[3]];
      if (flag === false) {
        this.$message.warning("无交点！");
        targetPot = zeroMinPot;
      }
      let pot = this.viewer.entities.add({
        position: Cesium.Cartesian3.fromDegrees(...targetPot),
        // point: {
        //   pixelSize: 50,
        //   color: Cesium.Color.YELLOW,
        // }
        ellipse: {
          semiMinorAxis: 100.0,
          semiMajorAxis: 100.0,
          material: Cesium.Color.RED.withAlpha(0.3)

        }
      });
      return [pot, polylineList]
    },
    distToAngle(dist, lat=0) {
      // 地球最大周长为40030173m
      return (360 / (40030173 * Math.cos(lat))) * dist;
    },
    // 碰撞检测
    crossTest(list, addPot = false) {
      this.viewer.scene.globe.depthTestAgainstTerrain = true;
      // debugger;
      let start = Cesium.Cartesian3.fromDegrees(list[0], list[1], list[2]);
      let end = Cesium.Cartesian3.fromDegrees(list[3], list[4], list[5]);
      let direction = Cesium.Cartesian3.normalize(Cesium.Cartesian3.subtract(end, start, new Cesium.Cartesian3()), new Cesium.Cartesian3());
      let ray = new Cesium.Ray(start, direction);

      let excludeObjects = [];
      if (this.terrainProvider) {
        excludeObjects.push(this.terrainProvider);
      }
      Object.keys(this.storesModel).forEach(name=>{
        excludeObjects.push(this.storesModel[name]);
      });
      let res = this.viewer.scene.pickFromRay(ray, excludeObjects); // this.stores[this.name]); // drillPickFromRay
      // Object.keys(this.storesModel).forEach(name=>{
      //   let tileRes = this.viewer.scene.drillPickFromRay(ray, this.storesModel[name]);
      //   res.push(...tileRes);
      // });
      console.log("求交信息", res, this.baseHeigth);
      if (Cesium.defined(res)) {
        // debugger;
        if (!res[0]) {
          this.viewer.scene.globe.depthTestAgainstTerrain = false;
          return false;
        }
        let potPos = null;
        res.forEach(item=>{
          if (item.position) {
            potPos = item.position;
          }
        });
        if (!potPos) {
          this.viewer.scene.globe.depthTestAgainstTerrain = false;
          return false;
        }
        // 判断交点是否在线上
        let cartographic = this.viewer.scene.globe.ellipsoid.cartesianToCartographic(potPos);
        let lat = Cesium.Math.toDegrees(cartographic.latitude);
        let lng = Cesium.Math.toDegrees(cartographic.longitude);
        if ((lng - list[0])*(lng - list[3]) < 0 && (lat - list[1])*(lat - list[4]) < 0) {
          addPot && this.viewer.entities.add({
            position: potPos,
            point: {
              pixelSize: 8,
              color: Cesium.Color.RED,
            }
          });
          // console.log("求交信息点", potPos);
          this.viewer.scene.globe.depthTestAgainstTerrain = false;
          return [true, lng, lat, cartographic.height];
        } else {
          console.log("有交点，但交点不在线上");
        }
      }
      this.viewer.scene.globe.depthTestAgainstTerrain = false;
      return false;
    },
    drawPolyline(pos1, pos2) {
      let polyline = this.viewer.entities.add({
        position: Cesium.Cartesian3.fromDegrees(...pos1),
        point: {
          pixelSize: 8,
          color: Cesium.Color.RED,
        },
        polyline: {
          positions: Cesium.Cartesian3.fromDegreesArrayHeights([...pos1, ...pos2]),
          width: 4,
          material: Cesium.Color.GREEN
        },
      });
      return polyline
    },
    remvoePot(pot){
      this.viewer.entities.remove(pot[0]);
      pot[1].forEach(item=>{
        this.viewer.entities.remove(item);
      })
    },
    handelFlytoEntity(id, type) {
      this.flyToEntity(id, 2, type);
    },
    handleOtherTypeFlytoPosition(positionOrId) {
      this.flyToPosition(positionOrId, 2);
    },
    handleRemoveAir(id) {
      console.log('this.stores[key]',this.stores[id]);
        this.removeAir(id);
    },
    handleDelEntities(id, type) {
        this.delentities(id, type);
    },
    handleShowLayerManage(value) {
      this.$emit(
        'handle-layer-operation',
        {
          type: 'showLayerManage',
          data: {
            isShowLayerManage: value
          }
        }
      )
    },

    handleSlider(type) {
      if (type == 'add') {
        this.girdSize = this.girdSize == 100 ? 100 : this.girdSize + 1;
      } else {
        this.girdSize = this.girdSize == 0 ? 0 : this.girdSize - 1;
      }
    },
    handleSliderChange() {
      this.autoChangeLegend = false;
      this.getTemperatureBlock();
    },
    changeSchema(flag) {
      // if (flag == 0) {
      //   this.girdSize = 50;      
      // } else {
      //   this.girdSize = 20;
      // }
      this.girdSize = 50;
      this.blockList = [];
      this.already_weathers = [];
      this.schemaflag = flag;
      this.autoChangeLegend = false;
      this.getTemperatureBlock();
    },
    changeMaxlegend(maxlegend) {
      this.$forceUpdate();
      if (this.tempretureData) {
        this.deleteGasEntities();
        this.getSingleTemperatureBlock(0, this.tempretureData);
      } else if (this.gasDataList) {
        this.getMultiTemperatureBlock(this.gasDataList)
      }
    },
    updateLegend() {
      return new Promise((resolve, reject) => {
        if (!this.autoChangeLegend) {
          resolve(this.maxlegend)
        } else {
          let max = 100;
          if (this.tempretureData && this.tempretureData[this.blockItemIndex].length) {
            let list = this.tempretureData[this.blockItemIndex].map(item => { return item.tempreture });
            max = Math.max(...list);
          } else if (this.gasDataList) {
            let list = [];
            for (let key in this.gasDataList) {
              if (this.gasDataList[key]) {
                list = [...list, ...this.gasDataList[key][this.blockItemIndex].map(item => { return item.tempreture })];
              }
            }
            max = Math.max(...list);
          } else {
            reject('error')
          }
          this.maxlegend = (max == Infinity || max == -Infinity) ? 100 : max;
          this.maxTempretureValue = this.maxlegend;
          this.$forceUpdate();
          resolve(max);
        }
      })
    },
    showAllPic(list, photoIndex) {
      if (this.typeActive === 6) {
        return this.$emit('handle-show-pans', list);
      }
      this.viewerList = list;
      const viewer = this.$el.querySelector("#images").$viewer;
      viewer.index = photoIndex;
      viewer.show();
    },
    // 地图添加异常照片数据,需对邻近点做合并操作
    toggleProblemPhoto(list) {
      let sameList = this.getArrSame(this.savePhotoList, list);
      let addList = this.getArrDifference(list, sameList, "id");
      let removeList = this.getArrDifference(this.savePhotoList, sameList, "id");
      this.removePhoto(removeList);
      this.addPhoto(addList);
      this.savePhotoList = list;
      this.toggleRefreshVueCesiumPopup(true);
    },
    // 获取数组中的相同元素
    getArrSame(arr1, arr2) {
      let newArr = [];
      for (let i = 0; i < arr2.length; i++) {
        for (let j = 0; j < arr1.length; j++) {
          if (arr1[j].id === arr2[i].id) {
            newArr.push(arr1[j]);
          }
        }
      }
      return newArr;
    },
    // 获取数组中的不同元素
    getArrDifference(arr1, arr2, prop) {
      let newArr = arr1.concat(arr2)
      let idArr = newArr.map((item)=>{
        return item[prop]
      })
      idArr = idArr.filter((v, i, arr) => {
        return arr.indexOf(v) === arr.lastIndexOf(v);
      });
      return newArr.filter((item)=>{
        return idArr.indexOf(item.id) !== -1
      }) || []
    },
    // 异常图片名称
    getErrorPicType(item){
      let name = ''
      if(item.meterNum){
        name = '表计异常'
      }else if(item.maxTemperature){
        name = '红外异常'
      }else{
        if(item.defectInfoEntityList && item.defectInfoEntityList.length){
          let arr = []
          item.defectInfoEntityList.forEach(item=>{
            arr.push(item.type)
          })
          arr = [...new Set(arr)]
          name = arr.join('、')
        }else{
          if(this.isTraffic){
            if(item.status === 1){
              name = '未发现问题'
            } else {
              name = '未识别'
            }
          }else{
            name = '未知'
          }
        }
      }
      return name
    },
    // 弹框背景图片
    getBackgroundUrl(item) {
      let name = this.getErrorPicType(item);
      let isStation = this.industryType == '变电站', 
          isProblem = !this.isTraffic || name !== '未发现问题' || name !== '未识别', 
          isSolved = item.status == 3;

      if(this.typeActive === 0 || this.typeActive === 1 || this.typeActive === 6){
        return require(`./images/popup/${this.$store.state.themes}/normalBg.png`)
      }
      if (this.isTraffic && name == '未识别') {
        return noDiscriminatePopupBg
      }
      if (this.isTraffic && name == '未发现问题') {
        return noProblemPopupBg
      }
      if (isStation && isProblem && !isSolved) {
        return problemBg
      }
      if (!isStation && isProblem && !isSolved) {
        return problemBiggerBg
      }
      if (isStation && isProblem && isSolved) {
        return problemSolveBg
      }
      if (!isStation && isProblem && isSolved) {
        return problemSolveBiggerBg
      }
    },
    // 照片切换按钮
    getBtnUrl(item) {
      let name = this.getErrorPicType(item);
      let isStation = this.industryType == '变电站', isProblem = !this.isTraffic || name !== '未发现问题', isSolved = item.status == 3;
      let redBtn = {
        left: redBtnLeft,
        right: redBtnRight,
      };
      let blackBtn = {
        left: blackBtnLeft,
        right: blackBtnRight,
      };
      if (this.isTraffic && name == '未发现问题') {
        return blackBtn
      }
      if (isSolved) {
        return blackBtn
      }
      return redBtn
    },
    // 新增照片
    addPhoto(list) {
      list.forEach((item, index) => {
        let longitude = item.longitude || item.lng || item.log || 113.302885;
        let latitude = item.latitude || item.lat || 23.148258;
        if((longitude && latitude)  || longitude == 0 || latitude == 0) {
          let position = [longitude , latitude, 1],
            sameIndex = null;
          this.propblemData.forEach((data, i) => {
            let pointList = [...position, data.position[0], data.position[1], 1];
            let distance = this.getTwoPointsDistance(pointList);
            if (distance[0] < 1) {
              sameIndex = i;
            }
          });
          if (sameIndex !== null) {
            console.log(`已有异常点 ${sameIndex}, 更新照片列表`);
            let url = item.problemUrl || item.recordUrl || item.photoUrl || item.videoThumbnail;
            let thumbnailUrl = item.problemUrl || item.thumbnailUrl || item.photoThumbUrl
            this.propblemData[sameIndex].photoIdList.push(item.id)
            if (url) { // 国土和城管可能没有照片
              this.propblemData[sameIndex].photoList.push({
                id: item.id,
                // name: item.defectContent || "未知",
                name: this.getErrorPicType(item),
                photoUrl: `http://${this.wsBaseUrl}` + url,
                thumbnailUrl: `http://${this.wsBaseUrl}` + thumbnailUrl,
                info: item,
                picName: item.name,
                backgroundUrl: this.getBackgroundUrl(item),
                btnUrl: this.getBtnUrl(item),
              });
            }
          } else {
            // console.log("新增异常点");
            let url = item.problemUrl || item.recordUrl || item.photoUrl || item.videoThumbnail || item.videoUrl;
            let thumbnailUrl = item.problemUrl || item.thumbnailUrl || item.photoThumbUrl
            let icon = ''
            if(this.activeName){    // 分析中台页面地图
              // 表计读数、红外、违建、违章用flag判断
              if(item.type === 1 || item.type === 2 || item.type === 32 || item.type === 34 || item.problemSource === 8 || item.problemSource === 17){
                if(item.flag === 1){
                  icon = this.iconUrlMap.get(this.activeName)
                } else if(item.flag === 0){
                  icon = icon_no
                }
              } else {
                switch(item.status){
                  case 0:  // 未识别
                    icon = icon_notyet
                    break
                  case 1:  // 无缺陷
                    icon = icon_no
                    break
                  case 2:  // 有缺陷
                    icon = this.iconUrlMap.get(this.activeName)
                    break
                  case 3:  // 已解决
                    icon = this.iconUrlMap.get(`${this.activeName}_remove`)
                    break
                  default:  // null
                    icon = icon_notyet
                    break 
                }
              }
            } else if(this.typeActive === 0 || this.typeActive === 1 || this.typeActive === 6){  // 数据中心
              if(this.typeActive === 0){
                icon = trafficBlue
              } else {
                icon = require(`./images/${this.$store.state.themes}/icon_${this.typeActive}_active.svg`)
              }
            } else {    // 分析应用页面地图
              if(item.typeName){
                // 表计读数、红外、违章、国土用flag判断
                if(item.type === 1 || item.type === 2 || item.type === 8 || item.type === 17){
                  if(item.flag === 1){
                    icon = this.iconUrlMap.get(getCurrentTab(item.typeName).url)
                  } else if(item.flag === 0){
                    icon = icon_no
                  }
                } else {
                  switch(item.status){
                    case 0:  // 未识别
                      icon = icon_notyet
                      break
                    case 1:  // 无缺陷
                      icon = icon_no
                      break
                    case 2:  // 有缺陷
                      icon = this.iconUrlMap.get(getCurrentTab(item.typeName).url)
                      break
                    case 3:  // 已解决
                      icon = this.iconUrlMap.get(`${getCurrentTab(item.typeName).url}_remove`)
                      break
                    default:  // null
                      icon = icon_notyet
                      break 
                  }
                }
              } else {
                icon = this.iconUrlMap.get('defecting')
              }
            }

            if (url || item.problemSource === 8 || item.problemSource === 17 || item.keyUrl) { // 违建和国土直接加载点
              if (item.srtJson) {
                // let srtJson = JSON.parse(item.srtJson);
                // let lng = Number(srtJson[1].split(',')[0]), lat = Number(srtJson[1].split(',')[1]);
                longitude = item.lng;
                latitude = item.lat;
              }
              this.propblemData.push({
                photoIdList:[item.id], // 用来记录当前列表中的照片id
                showPop: false,
                alwaysShow: false,
                position: [longitude, latitude],
                left: 0,
                top: 0,
                icon,
                photoIndex: 0,
                photoList: [
                  {
                    id: item.id,
                    name:this.getErrorPicType(item),
                    photoUrl: url ? (`http://${this.wsBaseUrl}` + url) : noImg,
                    thumbnailUrl: thumbnailUrl ? (`http://${this.wsBaseUrl}` + thumbnailUrl) : noImg,
                    info: item,
                    picName: item.name,
                    backgroundUrl: this.getBackgroundUrl(item),
                    btnUrl: this.getBtnUrl(item),
                  },
                ],
                id: Math.random(),
                typeId: item.type,
              });
            }
          }
          if (item.srtJson) {
            let list = [], srtJson = JSON.parse(item.srtJson);
            // let lng = Number(srtJson[1].split(',')[0]), lat = Number(srtJson[1].split(',')[1]);
            for(let key in srtJson) {
              let pot = srtJson[key].split(',');
              if (key >= 0) {
                list.push({
                  lon: Number(pot[0]),
                  lat: Number(pot[1]),
                  height: Number(pot[2])
                })
              }
            }
            let lng = list[0].lng, lat = list[0].lat;
            position = [lng, lat];
            longitude = lng;
            latitude = lat;
            this.drawDroneLine({
              id: item.id,
              posList: list,
              flyTo: false,
            })
          }
        }
      })
    },
    // 移除照片
    removePhoto(list) {
      for(let y = 0; y < list.length; y++){
        b:
        for(let i = 0; i < this.propblemData.length; i++){
          for(let j = 0; j < this.propblemData[i].photoIdList.length; j++){
            if (list[y].id === this.propblemData[i].photoIdList[j]) {
              // console.log("移除异常点");
              if (this.propblemData[i].photoList[j].info.srtJson) {
                this.stopFlyAndRemove(this.propblemData[i].photoList[j].info.id)
              }
              this.propblemData[i].photoList = this.getArrDifference(
                this.propblemData[i].photoList,
                [this.propblemData[i].photoList[j]],
                "id"
              );
              this.propblemData[i].photoIdList = this.propblemData[i].photoList.map((item)=>{
                return item.id
              })
              list[y].photoIndex = j == 0 ? 0 : j - 1;
              if (this.propblemData[i].photoList.length == 0) {
                this.propblemData = this.getArrDifference(
                  this.propblemData,
                  [this.propblemData[i]],
                  "id"
                );
              }
              break b;
            }
          }
        }
      }
    },
    // 切换异常点图片
    switchPhoto(option, item) {
      if (option === "left") {
        item.photoIndex =
          item.photoIndex == 0
            ? (item.photoIndex = item.photoList.length - 1)
            : item.photoIndex - 1;
      }
      if (option === "right") {
        item.photoIndex =
          item.photoIndex == item.photoList.length - 1
            ? 0
            : item.photoIndex + 1;
      }
      // console.log(item.photoList, item.photoList[item.photoIndex]);
    },
    // 鼠标移入，显示异常详情弹框
    mouseEnter(i) {
      if (this.propblemData[i].alwaysShow) return;
      this.$set(this.propblemData, i, {
        ...this.propblemData[i],
        zIndex: this.initialPopZIndex
      })
      this.initialPopZIndex = this.initialPopZIndex + 2
      this.propblemData[i].popTimer &&
      clearTimeout(this.propblemData[i].popTimer);
      this.propblemData[i].showPop = true;
      this.$forceUpdate();
    },
    // 鼠标移出，隐藏异常详情弹框
    mouseLeave(i) {
      if (this.propblemData[i].alwaysShow) return;
      this.propblemData[i].popTimer = setTimeout(() => {
        this.propblemData[i].showPop = false;
        this.$forceUpdate();
      }, 100);
    },
    // 点击异常点,切换弹框固定显示状态
    handleClickPhoto(i) {
      this.propblemData[i].alwaysShow = !this.propblemData[i].alwaysShow;
    },
    // 点击异常列表,定位异常照片位置
    clickProblemPhoto(info) {
      let longitude = info.longitude || info.lng || info.log || 113.302885;
      let latitude = info.latitude || info.lat || 23.148258;
      if(!longitude && longitude !== 0 || !latitude && latitude !== 0 ){
        this.$message.warning("当前点缺失经纬度，无法跳转到该点位置");
        return
      }
      this.flyToPosition([longitude, latitude], 1);
    },
    // 弹窗位置随视野变化方法
    toggleRefreshVueCesiumPopup(flag) {
      clearTimeout(this.popTimer);
      if (!window.viewer) {
        this.popupTimer = setTimeout(() => {
          this.toggleRefreshVueCesiumPopup(flag)
        }, 100);
        return
      }
      this.isBackHide = false;
      const scene = window.viewer.scene,
        camera = window.viewer.camera,
        viewer = window.viewer,
        // Cesium = this.Cesium,
        problemContainer = this.propblemData,
        nestContainer = this.nestData,
        droneContainer = this.droneData,
        weatherContainer = this.weatherIconList,
        titleContainer = this.titleList,
        clusterContainer = this.clusterIconList,
        scratch = new Cesium.Cartesian2(),
        that = this;
      if (flag) {
        if (this.poplistener) {
          this.poplistener.call();
          this.poplistener = undefined;
        }
        this.poplistener = scene.preRender.addEventListener(function () {
          for (let i = 0; i < problemContainer.length; i++) {
            // console.log(problemContainer[i]);
            const p = Cesium.Cartesian3.fromDegrees(
              Number(problemContainer[i].position[0]),
              Number(problemContainer[i].position[1])
            );
            const canvasPosition = scene.cartesianToCanvasCoordinates(
              p,
              scratch
            );
            if (Cesium.defined(canvasPosition)) {
              problemContainer[i].left = parseFloat(canvasPosition.x) + "px";
              problemContainer[i].top = parseFloat(canvasPosition.y) + "px";
              if (that.isBackHide) {
                let j = camera.position,
                  n = scene.globe.ellipsoid.cartesianToCartographic(j).height;
                if (
                  !((n += 1 * scene.globe.ellipsoid.maximumRadius),
                  Cesium.Cartesian3.distance(j, p) > n)
                ) {
                  problemContainer[i].showPop = true;
                } else {
                  problemContainer[i].showPop = false;
                }
              }
            }
          }
          for (let i = 0; i < nestContainer.length; i++) {
            const p = Cesium.Cartesian3.fromDegrees(
              Number(nestContainer[i].position[0]),
              Number(nestContainer[i].position[1]),
              Number(nestContainer[i].position[2]),
            );
            // console.log('item.position', nestContainer[i].position[2]);
            //   console.log('p: ', p);
            const canvasPosition = scene.cartesianToCanvasCoordinates(
              p,
              scratch
            );
            if (Cesium.defined(canvasPosition)) {
              nestContainer[i].left = parseFloat(canvasPosition.x) + "px";
              // console.log('nestContainer[i].left: ', nestContainer[i].left);
              nestContainer[i].top = parseFloat(canvasPosition.y) + "px";
              if (that.isBackHide) {
                let j = camera.position,
                  n = scene.globe.ellipsoid.cartesianToCartographic(j).height;
                if (
                  !((n += 1 * scene.globe.ellipsoid.maximumRadius),
                  Cesium.Cartesian3.distance(j, p) > n)
                ) {
                  nestContainer[i].showPop = true;
                } else {
                  nestContainer[i].showPop = false;
                }
              }
            }
          }
          for (let i = 0; i < droneContainer.length; i++) {
            const p = Cesium.Cartesian3.fromDegrees(
              Number(droneContainer[i].position[0]),
              Number(droneContainer[i].position[1]),
              Number(droneContainer[i].position[2]),
              // 0
            );
            const canvasPosition = scene.cartesianToCanvasCoordinates(
              p,
              scratch
            );
            if (Cesium.defined(canvasPosition)) {
              droneContainer[i].left = parseFloat(canvasPosition.x) + "px";
              droneContainer[i].top = parseFloat(canvasPosition.y) + "px";
              if (that.isBackHide) {
                let j = camera.position,
                  n = scene.globe.ellipsoid.cartesianToCartographic(j).height;
                if (
                  !((n += 1 * scene.globe.ellipsoid.maximumRadius),
                  Cesium.Cartesian3.distance(j, p) > n)
                ) {
                  droneContainer[i].showPop = true;
                } else {
                  droneContainer[i].showPop = false;
                }
              }
            }
          }
          for (let i = 0; i < weatherContainer.length; i++) {
            that.toggleRefreshWeather = true
            // console.log('weatherContainer[i].position: ', weatherContainer[i].position);
            if (weatherContainer[i].position) {
              const p = Cesium.Cartesian3.fromDegrees(
                Number(weatherContainer[i].position[0]),
                Number(weatherContainer[i].position[1]),
                Number(weatherContainer[i].position[2]),
                // 1.7
              );
              const canvasPosition = scene.cartesianToCanvasCoordinates(
                p,
                new Cesium.Cartesian2()
              );
              // console.log('p: ', p);
              // console.log('canvasPosition: ', canvasPosition);
              if (Cesium.defined(canvasPosition)) {
                weatherContainer[i].left = parseFloat(canvasPosition.x) + "px";
                weatherContainer[i].top = parseFloat(canvasPosition.y) + "px";
                // console.log('weatherContainer[i].left: ', weatherContainer[i].left);
                // if (that.isBackHide) {
                  let j = camera.position,
                    n = scene.globe.ellipsoid.cartesianToCartographic(j).height;
                  if (
                    !((n += 1 * scene.globe.ellipsoid.maximumRadius),
                    Cesium.Cartesian3.distance(j, p) > n)
                  ) {
                    weatherContainer[i].rightside = true;
                    // console.log('rightside: ', true);
                  } else {
                    weatherContainer[i].rightside = false;
                    // console.log('rightside: ', false);
                  }
                // }
              }
            }
          }
          for (let i = 0; i < titleContainer.length; i++) {
            const canvasPosition = scene.cartesianToCanvasCoordinates(titleContainer[i].position, scratch);
            if (Cesium.defined(canvasPosition)) {
              titleContainer[i].left = parseFloat(canvasPosition.x) + "px";
              titleContainer[i].top = parseFloat(canvasPosition.y) + "px";
            }
          }
          for (let i = 0; i < clusterContainer.length; i++) {
            const p = new Cesium.Cartesian3.fromDegrees(
              clusterContainer[i].position[0],
              clusterContainer[i].position[1],
              clusterContainer[i].position[2],
            )
            const canvasPosition = scene.cartesianToCanvasCoordinates(p, scratch);
            if (Cesium.defined(canvasPosition)) {
              clusterContainer[i].left = parseFloat(canvasPosition.x) + "px";
              clusterContainer[i].top = parseFloat(canvasPosition.y) + "px";
            }
          }
        });
      }
      if (!flag && this.poplistener) {
        this.poplistener.call();
        this.poplistener = undefined;
      }
    },
    // 现场取证
    handleEvidenceCollection(evidenceInfo) {
      this.evidenceInfo = evidenceInfo;
      const { taskName, tagId, longitude, latitude, altitude, lat, lng, alt, missionId} = evidenceInfo;
      // if (taskName == null || taskName == undefined) {
      //   this.$message.warning('此照片无绑定任务', 2);
      //   // return
      // };
      this.showNestSelector = true;
      let evidencePosition = [longitude || lng, latitude || lat, altitude || alt || 0];
      this.getNestList(evidencePosition);
    },
    // 问题标记
    handleProblemMark(evidenceInfo) {
      this.$cancel()
      this.$router.push({ 
        name: "analyse-center",
        params:{
          typeName: this.industryType,
          activeName: evidenceInfo.typeName,
          bid: "73", // evidenceInfo.beforeFileId,
          aid: "72", // evidenceInfo.afterFileId,
          pid: evidenceInfo.id
        }
      });
    },
    handleCloseDialog(val) {
      this.showNestSelector = val;
    },

    change(dom) {
      this.$emit("changeFrontView", dom);
    },
    handleSwitchMap(MapConfigIn, idx, type) {
      let Cesium = this.Cesium,
        viewer = window.viewer,
        map = MapConfigIn.mapList[idx],
        layer;
      // console.log("switch map:", idx);
      viewer.imageryLayers.remove(this.backMap);
      layer = new Cesium.UrlTemplateImageryProvider({
        maximumLevel: map.maximumLevel,
        url: map.url,
        // subdomains: map.subdomains,
      });
      this.backMap = viewer.imageryLayers.addImageryProvider(layer, 0);
    },
    handleSwitchMapByUrl(item) {
      let Cesium = this.Cesium,
        viewer = this.viewer,
        layer;
      // viewer.imageryLayers.removeAll();
      viewer.imageryLayers.remove(this.backMap);
      layer = new Cesium.UrlTemplateImageryProvider({
        maximumLevel: 18,
        url: item.url,
        subdomains: item.subdomains,
      });
      this.backMap = viewer.imageryLayers.addImageryProvider(layer, 0);
    },

    // 气体数据加载
    getTemperatureBlock(id = 0, tempretureData = this.tempretureData) {
      if (this.tempretureData) {
        this.deleteGasEntities();
        this.updateLegend();
        this.getSingleTemperatureBlock(id, tempretureData);
      } else if (this.gasDataList) {
        this.getMultiTemperatureBlock(this.gasDataList)
      }
    },
    getSingleTemperatureBlock(id, tempretureData) {
      // console.log("tempretureData: ", tempretureData);
      if (this.viewer && tempretureData) {
        let alpha = 0.5; // 图层透明度
        let bouding_rectangle = {
          west: 180,
          east: -180,
          north: -90,
          south: 90,
        }; // 图层区域范围
        let now_data = tempretureData[this.blockItemIndex]; // 当前类型气体数据
        if (!now_data || !now_data.length) return;

        // 保存图层数据
        if (!this.gasListStroe[id]) {
          this.gasListStroe[id] = {
            boudingRectangle: null,
            rectangle: [],
            cylinder: [],
            box: [],
            heatmap: null,
          }
        }

        // 数据归一化
        now_data.forEach(data => {
          // 计算当前数据点对应网格
          let position = this.calculatePostion(data.lng, data.lat, data.alt, this.girdSize == 0 ? 1 : this.girdSize);
          bouding_rectangle.west = Math.min(bouding_rectangle.west, position.west);
          bouding_rectangle.east = Math.max(bouding_rectangle.east, position.east);
          bouding_rectangle.north = Math.max(bouding_rectangle.north, position.north);
          bouding_rectangle.south = Math.min(bouding_rectangle.south, position.south);

          // 判断网格是否已存在数据点
          let index = this.chargeRepetition(position, this.blockList);
          if (index !== -1) {
            this.blockList[index].tempretureList.push(data.tempreture);
          } else {
            this.blockList.push({
              position: position,
              tempretureList: [data.tempreture],
            });
          }
        })
        this.boudingRectangle = bouding_rectangle;
        this.gasListStroe[id].boudingRectangle = bouding_rectangle;

        // 处理网格数据
        let heatmapValue = [];
        this.blockList.forEach(item => {
          const { tempretureList } = item;
          let sum = 0;
          for (let i = 0; i < tempretureList.length; i++) {
            sum += tempretureList[i]
          }
          let tempreture = Number((sum / tempretureList.length).toFixed(4));
          item.tempreture = tempreture;
          item.max = Math.max(...tempretureList);
          item.min = Math.min(...tempretureList);
          heatmapValue.push({
            x: item.position.center_lng,
            y: item.position.center_lat,
            value: item.tempreture
          })
        })

        // 加载图层
        if (this.schemaflag == 3) {
          // 热力图
          // let heatmapValue = [];
          // now_data.forEach(item => {
          //   const { tempreture, lat, lng } = item;
          //   if (lng !== 180 && lng !== -180 && lat !== 90 && lat !== -90) {
          //     heatmapValue.push({
          //       x: lng,
          //       y: lat,
          //       value: tempreture/this.maxlegend,
          //     })
          //   }
          // })

          this.updateCesiumHeatMap({
            id: id,
            bounds: bouding_rectangle,
            data: heatmapValue,
          })
        } else {

          if (this.schemaflag == 0) {
            // 2D图斑
            this.blockList.forEach((item, i) => {
              const { position, tempreture } = item;
  
              let rectangle = this.viewer.entities.add({
                // id: `rectangle_${id}_${i}`,
                rectangle: {
                  coordinates: this.Cesium.Rectangle.fromDegrees(position.west, position.south, position.east, position.north), // (西，南，东，北)
                  material: this.getColor(tempreture, alpha),
                  height: 0,
                  outlineColor: Cesium.Color.BLACK.withAlpha(0.1),
                  outline: true,
                }
              });
  
              let font = `500 ${20*(this.girdSize == 0 ? 1 : this.girdSize)/100}px Helvetica`;
              let distance = 25.7*this.girdSize - 0.11*Math.pow(this.girdSize, 2) + 30;
              let text = this.viewer.entities.add({
                // id: `text_${id}_${i}`,
                position: this.Cesium.Cartesian3.fromDegrees(position.center_lng, position.center_lat, 0),
                label: {
                  font: font,
                  text : tempreture.toString(),
                  distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, distance),
                  outline: true,
                  outlineColor: Cesium.Color.BLACK,
                  outlineWidth: 4,
                },
              });
              
              this.gasListStroe[id].rectangle[i] = {
                rectangle: rectangle,
                text: text
              }
            })
          } else if (this.schemaflag == 1) {
            // 3D柱形
            this.blockList.forEach((item, i) => {
              const { position, tempreture } = item;
              let radius = this.girdSize < 5 ? 5 : Number((this.girdSize / 2.6).toFixed(2));
  
              var val = (1000 * Math.abs(tempreture / this.maxlegend, 2)).toFixed(4);
              let cylinder = this.viewer.entities.add({
                // id: `cylinder_${id}_${i}`,
                position: this.Cesium.Cartesian3.fromDegrees(position.center_lng, position.center_lat, val*0.5),
                cylinder: {
                  length: val,
                  topRadius: radius,
                  bottomRadius: radius,
                  // bottomRadius: 5.0,
                  outline: false,
                  // outline: true,
                  // outlineColor: this.getColor(tempreture, 0.1),
                  material: this.getColor(tempreture, alpha),
                },
                ellipse: {
                  fill: true,
                  outline: false,
                  // outlineColor: this.getColor(tempreture, alpha),
                  semiMinorAxis: radius,
                  semiMajorAxis: radius,
                  material: this.getColor(tempreture, alpha),
                }
              });  
              let text = this.viewer.entities.add({
                // id: `text_${id}_${i}`,
                position: this.Cesium.Cartesian3.fromDegrees(position.center_lng, position.center_lat, val * 2 + 5),
                label: {
                  text : tempreture.toString(),
                  scaleByDistance : new this.Cesium.NearFarScalar(0, 2, 500, 0.0),
                  outlineColor: Cesium.Color.BLACK,
                  outlineWidth: 4,
                },
              });
  
              this.gasListStroe[id].cylinder[i] = {
                cylinder: cylinder,
                text: text
              }
            })
          } else if (this.schemaflag == 2) {
            // 3D点云
            this.blockList.forEach((item, i) => {
              const { position, tempreture } = item;
              let width = this.girdSize < 10 ? 10 : Number((this.girdSize / 1.5).toFixed(2));
              let box = viewer.entities.add({
                // id: `box_${id}_${i}`,
                position: this.Cesium.Cartesian3.fromDegrees(position.center_lng, position.center_lat, position.alt),
                box: {
                  // dimensions: new Cesium.Cartesian3(15, 15, 15),
                  dimensions: new Cesium.Cartesian3(width, width, width),
                  material: this.getColor(tempreture, alpha),
                  outline: true,
                  outlineColor: this.getColor(tempreture, 0.8),
                  // outlineColor: Cesium.Color.BLACK,
                },
              });
              let text = this.viewer.entities.add({
                // id: `text_box_${id}_${i}`,
                position: this.Cesium.Cartesian3.fromDegrees(position.center_lng, position.center_lat, position.alt),
                label: {
                  text : tempreture.toString(),
                  scaleByDistance : new this.Cesium.NearFarScalar(0, 2, 500, 0.0),
                  outline: true,
                  outlineColor: Cesium.Color.BLACK,
                  outlineWidth: 4,
                },
              });
              this.gasListStroe[id].box[i] = {
                box: box,
                text: text,
              }
            })
          }
          // 定位图层
          this.autoLocateGasData && this.flyToGasData(id, bouding_rectangle);
        }
      }
    },
    // 多期气体数据加载
    getMultiTemperatureBlock(gasData) {
      this.updateLegend().then(() => {
        for (let key in gasData) {
          this.deleteGasEntities(key);
          gasData[key] && this.getSingleTemperatureBlock(key, gasData[key]);
        }
      })
    },
    deleteGasEntities(id = 0) {
      let entityList = this.gasListStroe[id];
      for (let key in entityList) {
        if (key !== 'boudingRectangle') {
          if (key == 'heatmap') {
            let heatmap = this.gasListStroe[id].heatmap;
            heatmap && heatmap._layer && this.viewer.entities.remove(heatmap._layer);
          } else {
            entityList[key].forEach(item => {
              for (let key in item) {
                this.viewer.entities.remove(item[key]);
              }
            })
          }
        }
      }
      this.gasListStroe[id] = null;

      this.blockList = [];
      this.already_weathers = [];
    },
    flyToGasData(id) {
      console.log("flyToGasData");
      let bouding_rectangle = this.gasListStroe[id].boudingRectangle;
      if (this.schemaflag == 1) {
        let entityList = this.gasListStroe[id].cylinder.map(item => {
          return item.cylinder
        })
        this.viewer.flyTo(entityList, {
          duration: 0,
        })
      } else if (this.schemaflag == 2) {
        let entityList = this.gasListStroe[id].box.map(item => {
          return item.box
        })
        this.viewer.flyTo(entityList, {
          duration: 0,
        })
      } else if (bouding_rectangle.west < bouding_rectangle.east) {
        var rectangle = new this.Cesium.Rectangle.fromDegrees(bouding_rectangle.west, bouding_rectangle.south, bouding_rectangle.east, bouding_rectangle.north);
        this.viewer.camera.flyTo({
          destination: rectangle,
          duration: 0
        });
      }
    },
    
    // 计算用于气体报告导出的网格数据
    getGasBlockData() {
      let data = {
        styleName: this.schemaBtnList.filter(item => {
          return item.id == this.schemaflag
        })[0].label,
        avgStr: this.girdSize + '米 × ' + this.girdSize + '米 (' + Math.pow(this.girdSize, 2) + '平方米)',
        lngLatStr: ((this.boudingRectangle.east + this.boudingRectangle.west) / 2) + ' E, ' + ((this.boudingRectangle.north + this.boudingRectangle.south) / 2) + ' N',
      };

      this.chartInfoLists.forEach(item => {
        let blockData = this.calculateBlock(item.key);
        let min = blockData[0], max = blockData[blockData.length-1];
        data[item.title.split('(')[0] + '-max'] = max.tempreture + item.unit + ' (' + max.position.center_lng + ' E, ' + max.position.center_lat + ' N' + ')';
        data[item.title.split('(')[0] + '-min'] = min.tempreture + item.unit + ' (' + min.position.center_lng + ' E, ' + min.position.center_lat + ' N' + ')';
        data['areaStr'] = Math.pow(this.girdSize, 2) * blockData.length + ' (平方米)';
      })
      console.log('----------', data);
      return data
    },
    // 数据网格计算
    calculateBlock(blockItemIndex) {
      let gasData = this.tempretureData[blockItemIndex]; // 当前类型气体数据
      let blockList = [];

      // 数据归一化
      gasData.forEach(data => {
        // 计算当前数据点对应网格
        let position = this.calculatePostion(data.lng, data.lat, data.alt, this.girdSize == 0 ? 1 : this.girdSize);

        // 判断网格是否已存在数据点
        let index = this.chargeRepetition(position, blockList);
        if (index !== -1) {
          blockList[index].tempretureList.push(data.tempreture);
        } else {
          blockList.push({
            position: position,
            tempretureList: [data.tempreture],
          });
        }
      })

      // 处理网格数据
      blockList.forEach(item => {
        const { tempretureList } = item;
        let sum = 0;
        for (let i = 0; i < tempretureList.length; i++) {
          sum += tempretureList[i]
        }
        let tempreture = Number((sum / tempretureList.length).toFixed(4));
        item.tempreture = tempreture;
        item.max = Math.max(...tempretureList);
        item.min = Math.min(...tempretureList);
      })

      // 排序
      blockList.sort((a, b) => {
        return a.tempreture - b.tempreture
      })

      return blockList
    },
    getCurrGasName() {
      let schema = this.schemaBtnList.filter(item => {
        return item.id == this.schemaflag
      })
      let gasType =  this.chartInfoLists.filter(item => {
        return item.key == this.blockItemIndex
      })
      return gasType[0].title.split('(')[0] + '-' + schema[0].label;
    },

    resetView(duration = 0) {
      console.log('resetView');
      // 初始视角
      window.viewer.camera.flyTo({
        destination: this.Cesium.Cartesian3.fromDegrees(
          105.40916166609138,
          36.75031448584436,
          23000000
        ), //camera的最终位置
        duration: duration,
      });
    },

    initEarthNew() {
      Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIyMzZiYjczOS0wZTEwLTQ2NjUtYWUwZS0xYTY3NTZiNzdlYWIiLCJpZCI6MzQzMDYsImlhdCI6MTYwMDE0MTU2Mn0.wsGeEZTK4Ois0WN_XyLvislgSJCquZwmTm7wMHRbbQg'
      let viewer = new Cesium.Viewer(this.id, {
        fullscreenButton: false,
        geocoder: false,
        homeButton: false,
        infoBox: false, //矢量点选的信息栏
        sceneModePicker: false,
        selectionIndicator: false,
        timeline: false,
        shouldAnimate : false,
        navigationHelpButton: false,
        baseLayerPicker: false,
        contextOptions: {
          webgl: {
            //通过canvas.toDataURL()实现截图需要将该项设置为true
            preserveDrawingBuffer: true,
          }
        },
      });

      document.getElementsByClassName("cesium-viewer-bottom")[0].style.display = "none";
      document.getElementsByClassName("cesium-viewer-animationContainer")[0].style.display = "none";

      viewer.scene.screenSpaceCameraController.minimumZoomDistance = 10; //相机的高度的最小值
      viewer.scene.screenSpaceCameraController.maximumZoomDistance = 20000000; //相机高度的最大值
      viewer.scene.globe.baseColor = Cesium.Color.BLACK;

      viewer.scene.screenSpaceCameraController.tiltEventTypes = [Cesium.CameraEventType.PINCH, Cesium.CameraEventType.RIGHT_DRAG, Cesium.CameraEventType.MIDDLE_DRAG];
      viewer.scene.screenSpaceCameraController.zoomEventTypes  = [Cesium.CameraEventType.PINCH, Cesium.CameraEventType.WHEEL];
      viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK); // 去除双击事件
      viewer.scene.mode = Cesium.SceneMode.SCENE3D;//默认为3D模式
      // viewer.extend(Cesium.viewerCesiumInspectorMixin); // cesium调试工具
      // viewer.sceneModePicker.viewModel.duration = 0.0;//关闭二三维切换动画效果
      // viewer.scene.globe.enableLighting = false;
      // viewer.shadows = false;

      window.viewer = viewer;
      window.Cesium = Cesium;
      this.viewer = viewer;
      this.Cesium = Cesium;

      //初始化指北针
      let options = {}
      // 用于在使用重置导航重置地图视图时设置默认视图控制。接受的值是Cesium.Cartographic 和 Cesium.Rectangle.
      // options.defaultResetView = Cesium.Rectangle.fromDegrees(112.6923215, 37.926471, 20500)
      // 用于启用或禁用罗盘。true是启用罗盘，false是禁用罗盘。默认值为true。如果将选项设置为false，则罗盘将不会添加到地图中。
      options.enableCompass = false
      // 用于启用或禁用距离图例。true是启用，false是禁用。默认值为true。如果将选项设置为false，距离图例将不会添加到地图中。
      options.enableDistanceLegend = true
      // 用于启用或禁用指南针外环。true是启用，false是禁用。默认值为true。如果将选项设置为false，则该环将可见但无效。
      options.enableCompassOuterRing = false
      CesiumNavigation.umd(viewer, options)
      let nav = document.getElementsByClassName('navigation-controls')[0]
      nav.style.display = 'none'
      let compass = document.getElementsByClassName('compass')[0]
      // console.log(compass);
      compass.style.top = '130px';
      
      if(this.ctrlCenter) {
        document.getElementsByClassName('compass')[0].className += ' compassHomePage';
        document.getElementsByClassName('distance-legend')[0].className += ' distance-legend-HomePage';
      } else {
        document.getElementsByClassName('distance-legend')[0].className += ' distance-legend-hide';
      }

      // 添加底图
      // let defaultMap = this.MapConfig.mapList[this.MapConfig.defaultSrc];
      const M = this.$store.state.mapCfg,
        baseImg = M.mapList[M.defaultSrc];
      let provider = new Cesium.UrlTemplateImageryProvider({
        maximumLevel: baseImg.maximumLevel,
        url: baseImg.url,
        hasAlphaChannel: false,
      });
      window.viewer.imageryLayers.removeAll();
      this.backMap = window.viewer.imageryLayers.addImageryProvider(
        provider,
        0
      );

      if (this.$store.state.innerImgUrl) {
        let provider = new Cesium.UrlTemplateImageryProvider({
          maximumLevel: 16,
          url: this.$store.state.innerImgUrl,
          hasAlphaChannel: true,
          // rectangle: Cesium.Rectangle(
          //     113.504852056503 / 180 * Math.PI,
          //     22.6351581243109 / 180 * Math.PI,
          //     114.258810281754 / 180 * Math.PI,
          //     23.1517446041107 / 180 * Math.PI
          // )
        });
        viewer.imageryLayers.addImageryProvider(
          provider,1
        );
        let delta = 0.1;
        console.log("initEarthNew, fly to a position")
        viewer.camera.flyTo(
        {
          destination: Cesium.Rectangle.fromDegrees(
            113.881831169 - delta,
            22.893451364 - delta,
            113.881831169 + delta,
            22.893451364 + delta
          ),  
          duration: 0 
        });
      } else {
        this.initTerrain();
      }
      
      // 屏幕空间误差
      if (localStorage.getItem("spaceError")) {
          let spaceError = Number(localStorage.getItem("spaceError"));
          if (!isNaN(spaceError)) {
              viewer.scene.globe.maximumScreenSpaceError = spaceError;
          }
      }

      // console.log('add backMap', that.backMap);

      this.$emit("viewer", viewer);
      this.goHome();
      this.toggleRefreshVueCesiumPopup(true);
      this.setMouseEvent(); // 鼠标事件

      if (this.haveStreetInfo) {
        let domLayer = new Cesium.UrlTemplateImageryProvider({
          url: 'http://t0.tianditu.gov.cn/cia_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cia&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c',
        });
        this.viewer.imageryLayers.addImageryProvider(domLayer);
      }

      // window.viewer.scene.globe.depthTestAgainstTerrain = true; //开启深度检测

      this.droneDataSource = new Cesium.CustomDataSource('droneDataSource');
      this.nestDataSource = new Cesium.CustomDataSource('nestDataSource');
      this.ellipseDataSource = new Cesium.CustomDataSource('ellipseDataSource');
      this.clusterDataSource = new Cesium.CustomDataSource('clusterDataSource');
      viewer.dataSources.add(this.droneDataSource);
      viewer.dataSources.add(this.nestDataSource);
      viewer.dataSources.add(this.clusterDataSource);
      // viewer.dataSources.add(this.nestDataSource).then(dataSource => {
      //   dataSource.clustering.enabled = true; // 开启聚类
      //   dataSource.clustering.pixelRange = 1;
      //   dataSource.clustering.minimumClusterSize = 20;
      //   function customStyle() {
      //     if (Cesium.defined(customStyle.removeListenter)) {
      //       this.customStyle.removeListenter()
      //       customStyle.removeListenter = undefined;
      //     } else {
      //       customStyle.removeListenter = dataSource.clustering.clusterEvent.addEventListener(function(clusteredEntities, cluster) {
      //         cluster.label.show = true;
      //         cluster.label.font = "500 15px Helvetica";
      //         cluster.label.showBackground = true;
      //         cluster.label.backgroundColor = Cesium.Color.fromRgba('0xff281D05');
      //         cluster.label.disableDepthTestDistance = Number.POSITIVE_INFINITY;
      //         cluster.label.pixelOffset = new Cesium.Cartesian2(0, -50), //偏移量

      //         cluster.billboard.show = true;
      //         cluster.billboard.id = cluster.label.id;
      //         cluster.billboard.width = 45;
      //         cluster.billboard.height = 45;
      //         cluster.billboard.verticalOrigin = Cesium.VerticalOrigin.BOTTOM;
      //         cluster.billboard.image = require(`../../air-plan/components/images/nest/0_0.png`);
      //         cluster.billboard.disableDepthTestDistance = Number.POSITIVE_INFINITY;
      //       });
      //     }
      //     var pixelRange = dataSource.clustering.pixelRange;
      //     dataSource.clustering.pixelRange = 0;
      //     dataSource.clustering.pixelRange = pixelRange;
      //   }
      //   customStyle(dataSource);
      // });
      viewer.dataSources.add(this.ellipseDataSource);
      this.orthophotoCollection = new Cesium.ImageryLayerCollection();
    },

    setMark({ latLngPos: [lng, lat, alt], pickPos, label = '', id }) {
      let Cesium = this.Cesium;
      let entities = window.viewer.entities
      let mark = entities.add({
        index: this.markList.length,
        type: 'mark',
        name: 'markIcon',
        position: new Cesium.Cartesian3.fromDegrees(
          lng,
          lat,
          alt
        ),
        point: {
          pixelSize: 0,
          disableDepthTestDistance: 0 //Number.POSITIVE_INFINITY,
        },
        billboard: {
          //图标
          image: require('./images/icon_mark.png'),
          scale: 1.5,
          pixelOffset: new Cesium.Cartesian2(0, 0),
          scaleByDistance: new Cesium.NearFarScalar(100, 1, 5000, 0.5),
          disableDepthTestDistance: 0 //Number.POSITIVE_INFINITY
        },
        label: {
          text: label,
          font: "500 30px Helvetica", // 15pt monospace
          scale: 0.8,
          showBackground:true,
          backgroundColor:Cesium.Color.BLACK,    //背景颜色
          style: Cesium.LabelStyle.FILL,
          fillColor: Cesium.Color.WHITE,
          outlineWidth : 2,      
          pixelOffset: new Cesium.Cartesian2(0, 30), //偏移量
          scaleByDistance: new Cesium.NearFarScalar(1000, 1, 8000, 0),
        },
      });
      
      this.markList.push({
        id,
        mark,
        label,
        position: [lng, lat, alt],
        top: pickPos.y / 100,
        left : pickPos.x / 100,
        isShowMark: false,
      });
    },

    removeMark() {
      this.markList.forEach(item => {
        window.viewer.entities.remove(item.mark);
      });
    },

    setFlyToPlace(curPosition) {
      this.removeFlyToPlace();
      
      const [lng, lat, alt] = curPosition;
      let Cesium = this.Cesium;
      let entities = this.viewer.entities;



      let prevPosition = [this.droneDynamicState.lng, this.droneDynamicState.lat, this.droneDynamicState.aircraftAltitude];
      const linePos = [...prevPosition, ...curPosition];
      const path = entities.add({
        key: "path",
        type: "path",
        polyline: {
         positions:  new Cesium.CallbackProperty(() => {
              return new Cesium.Cartesian3.fromDegreesArrayHeights(linePos);
            }, false),
          width: 2,
          material: new Cesium.Color.fromRgba(0xfff1ff11),
          clampToGround: false,
          eyeOffset: new Cesium.Cartesian3(0, 0, 0), //3D偏移
          disableDepthTestDistance: Number.POSITIVE_INFINITY
        }
      });


      // let place = entities.add({
      //   index: this.markList.length,
      //   type: 'place',
      //   name: 'placeIcon',
      //   position: new Cesium.Cartesian3.fromDegrees(
      //     lng,
      //     lat,
      //     alt
      //   ),
      //   point: {
      //     pixelSize: 0,
      //     disableDepthTestDistance: 0 //Number.POSITIVE_INFINITY,
      //   },
      //   billboard: {
      //     image: require('./images/icon_mark.png'),
      //     scale: 1.5,
      //     pixelOffset: new Cesium.Cartesian2(0, 0),
      //     scaleByDistance: new Cesium.NearFarScalar(100, 1, 5000, 0.5),
      //     disableDepthTestDistance: 0 //Number.POSITIVE_INFINITY
      //   },
      // });


    let place = entities.add({
        type: "place",
        position: new Cesium.Cartesian3.fromDegrees(
          lng,
          lat,
          alt
        ),
        point: {
          pixelSize: 18,
          color: Cesium.Color.LIME,
          outlineColor: Cesium.Color.WHITE,
          outlineWidth: 2,
          clampToGround: false,
          scaleByDistance: new Cesium.NearFarScalar(4000, 0.8, 4001, 0.5)
          }
      });
      this.flyToPlace = place;
      this.flyToPath = path;
      const distance = this.getTwoPointsDistance(linePos)[0];
      this.$emit('handle-fly-to-place', lng, lat, distance);
    },
    removeFlyToPlace() {
        if (this.flyToPlace && this.flyToPath) {
        window.viewer.entities.remove(this.flyToPlace);
        window.viewer.entities.remove(this.flyToPath);
      }
    },
    /**********判断是否包含重复点***********/
    chargeRepetition(position, blockList) {
      for (let i = 0; i < blockList.length; i++) {
          var pos = blockList[i].position;
          if (Math.abs(pos.column - position.column) < 0.0000001 && Math.abs(pos.row - position.row) < 0.0000001) {
              return i;
          }
      }
      return -1;
    },

    /**********计算点所处的等经纬度网格位置********/
    calculatePostion(lng, lat, alt, girdSize) {
      let degree_unit = 360 / 40000000 * girdSize;

      var collumn = Math.abs(lng) / degree_unit;
      var row = Math.abs(lat) / degree_unit;
      
      var center_collumn = (Math.floor(collumn) + Math.ceil(collumn)) / 2;
      var center_row = (Math.floor(row) + Math.ceil(row)) / 2;

      if((Math.floor(collumn) - Math.ceil(collumn)) == 0) {
        var west = lng / Math.abs(lng) * Math.floor(collumn) * degree_unit;
        var east = lng / Math.abs(lng) * (Math.ceil(collumn)-1) * degree_unit;
        var south = lat / Math.abs(lat) * Math.floor(row) * degree_unit;
        var north = lat / Math.abs(lat) * (Math.ceil(row)-1) * degree_unit;
      }else{
        var west = lng / Math.abs(lng) * Math.floor(collumn) * degree_unit;
        var east = lng / Math.abs(lng) * Math.ceil(collumn) * degree_unit;
        var south = lat / Math.abs(lat) * Math.floor(row) * degree_unit;
        var north = lat / Math.abs(lat) * Math.ceil(row) * degree_unit;
      }

      var center_lng = (west + east) / 2;
      var center_lat = (south + north) / 2;

      return {
        west: west,
        east: east,
        south: south,
        north: north,
        center_lng: center_lng,
        center_lat: center_lat,
        column: center_collumn,
        row: center_row,
        alt: alt,
      }
    },

    /*******分带设色******/
    getColor(input_tempreture, alpha){
        var output_temperture;
        var interval = this.maxlegend / 4;

        var r,g,b,alpha;
        let Cesium = this.Cesium;
        alpha = alpha;

        if(input_tempreture <= interval){ // (0,0,255)->(0,255,255) 0->25
            var nowValue = input_tempreture - 0;
            var radio = nowValue/interval;
            var component = radio * 255;

            r = Cesium.Color.byteToFloat(0);
            g = Cesium.Color.byteToFloat(component);
            b = Cesium.Color.byteToFloat(255);

            return new Cesium.Color(r,g,b,alpha);
        }else if (input_tempreture <= interval * 2) {// (0,255,255)->(0,255,0) 25->50
            var nowValue = input_tempreture - interval;
            var radio = nowValue / interval;
            var component = radio * 255;

            r = Cesium.Color.byteToFloat(0);
            g = Cesium.Color.byteToFloat(255);
            b = Cesium.Color.byteToFloat(255 - component);

            return new Cesium.Color(r,g,b,alpha);
        }else if (input_tempreture <= interval * 3) {// (0,255,0)->(255,255,0) 50->75
            var nowValue = input_tempreture - interval * 2;
            var radio = nowValue/interval;
            var component = radio * 255;

            // console.log("radio",radio);

            r = Cesium.Color.byteToFloat(component);
            g = Cesium.Color.byteToFloat(255);
            b = Cesium.Color.byteToFloat(0);

            return new Cesium.Color(r,g,b,alpha);
        }else{// (255,255,0)->(255,0,0) 75->100
            var nowValue = input_tempreture - interval * 3;
            var radio = nowValue/interval;
            var component = radio * 255;

            // console.log("radio",radio);

            r = Cesium.Color.byteToFloat(255);
            g = Cesium.Color.byteToFloat(255 - component);
            b = Cesium.Color.byteToFloat(0);

            return new Cesium.Color(r,g,b,alpha);
        }
    },
    /*******分带设色-end********/

    /*********************** 设置加载3dTiles的参数**********************/
    createBDZModel(scene, url) {
      let Cesium = this.Cesium;
      var tileset = scene.primitives.add(
          new Cesium.Cesium3DTileset({
              url: url,
              skipLevelOfDetail: false,
              baseScreenSpaceError: 1024,
              skipScreenSpaceErrorFactor: 16,
              skipLevels: 2,
              immediatelyLoadDesiredLevelOfDetail: true,
              cullWithChildrenBounds: true,
              maximumScreenSpaceError: 0.1,

              //dynamicScreenSpaceError: true,
              //dynamicScreenSpaceErrorDensity: 0.00278,
              //dynamicScreenSpaceErrorFactor: 4.0,
              //dynamicScreenSpaceErrorHeightFalloff: 0.25
          }));
      
      tileset.style = new Cesium.Cesium3DTileStyle({
          pointSize : '3'
      });
      
      return tileset;
    },
    /*********************** 设置加载3dTiles的参数end**********************/

    /* 获取camera高度  */
    getHeight() {
      let viewer = this.viewer;
        if (viewer) {
            var scene = viewer.scene;
            var ellipsoid = scene.globe.ellipsoid;
            var height = ellipsoid.cartesianToCartographic(viewer.camera.position).height;
            return height;
        }
    },

    /* 获取camera中心点坐标 */
    getCenterPosition() {
      let viewer = this.viewer, Cesium = this.Cesium;
        var result = viewer.camera.pickEllipsoid(new Cesium.Cartesian2(viewer.canvas.clientWidth / 2, viewer.canvas
            .clientHeight / 2));
        var curPosition = Cesium.Ellipsoid.WGS84.cartesianToCartographic(result);
        var lon = curPosition.longitude * 180 / Math.PI;
        var lat = curPosition.latitude * 180 / Math.PI;
        var height = this.getHeight();
        return {
            lon: lon,
            lat: lat,
            height: height
        };
    },

    getCurrentExtent() {
      let viewer = this.viewer, Cesium = this.Cesium;
        // 范围对象
        var extent = {};

        // 得到当前三维场景
        var scene = viewer.scene;

        // 得到当前三维场景的椭球体
        var ellipsoid = scene.globe.ellipsoid;
        var canvas = scene.canvas;

        // canvas左上角
        var car3_lt = viewer.camera.pickEllipsoid(new Cesium.Cartesian2(0, 0), ellipsoid);

        // canvas右下角
        var car3_rb = viewer.camera.pickEllipsoid(new Cesium.Cartesian2(canvas.width, canvas.height), ellipsoid);

        // 当canvas左上角和右下角全部在椭球体上
        if (car3_lt && car3_rb) {
            var carto_lt = ellipsoid.cartesianToCartographic(car3_lt);
            var carto_rb = ellipsoid.cartesianToCartographic(car3_rb);
            extent.xmin = Cesium.Math.toDegrees(carto_lt.longitude);
            extent.ymax = Cesium.Math.toDegrees(carto_lt.latitude);
            extent.xmax = Cesium.Math.toDegrees(carto_rb.longitude);
            extent.ymin = Cesium.Math.toDegrees(carto_rb.latitude);
        }

        // 当canvas左上角不在但右下角在椭球体上
        else if (!car3_lt && car3_rb) {
            var car3_lt2 = null;
            var yIndex = 0;
            do {
                // 这里每次10像素递加，一是10像素相差不大，二是为了提高程序运行效率
                yIndex <= canvas.height ? yIndex += 10 : canvas.height;
                car3_lt2 = viewer.camera.pickEllipsoid(new Cesium.Cartesian2(0, yIndex), ellipsoid);
            } while (!car3_lt2);
            var carto_lt2 = ellipsoid.cartesianToCartographic(car3_lt2);
            var carto_rb2 = ellipsoid.cartesianToCartographic(car3_rb);
            extent.xmin = Cesium.Math.toDegrees(carto_lt2.longitude);
            extent.ymax = Cesium.Math.toDegrees(carto_lt2.latitude);
            extent.xmax = Cesium.Math.toDegrees(carto_rb2.longitude);
            extent.ymin = Cesium.Math.toDegrees(carto_rb2.latitude);
        }

        // 获取高度
        extent.height = Math.ceil(viewer.camera.positionCartographic.height);
        return extent;
    },

    changeSceneMode(is3D) {
      this.is3D = is3D
      let Cesium = this.Cesium, scene = this.viewer.scene;
      let {lon, lat, height} = this.getCenterPosition();
      // 为避免切换23D时视角出现过大变化，故在切换前对视角进行调整
      if (is3D == false && scene.mode == 3) {
        this.cameraHeight = height;
        this.viewer.camera.setView({
          destination: Cesium.Cartesian3.fromDegrees(lon, lat, height*1.2), // 设置位置
          orientation: {
            pitch : Cesium.Math.toRadians(-90.0),// 倾斜角度
          }
        })
        scene.mode = Cesium.SceneMode.SCENE2D;
      } else if (is3D == true && scene.mode !== 3) {
        this.viewer.camera.setView({
          destination: Cesium.Cartesian3.fromDegrees(lon, lat, this.cameraHeight), // 设置位置
        })
        scene.mode = Cesium.SceneMode.SCENE3D;

        // 机巢图标强制重新聚类
        // let pixelRange = this.nestDataSource.clustering.pixelRange;
        // if (pixelRange) {
        //   this.nestDataSource.clustering.pixelRange = 0;
        //   this.nestDataSource.clustering.pixelRange = pixelRange;
        // }
      }

      for (let key in this.tubeList) {
        this.tubeList[key].forEach(item => {
          if (item._polygon) {
            item.polygon.extrudedHeight = scene.mode == 2 ? 0 : undefined;
            // console.log(scene.mode, item._polygon);
            // if (scene.mode == 2) {
            //   // item.polygon.height = 0.0;
            //   item.polygon.extrudedHeight = 1;
            //   // item.polygon.heightReference = Cesium.HeightReference.RELATIVE_TO_GROUND;
            //   // item.polygon.extrudedHeightReference = Cesium.HeightReference.CLAMP_TO_GROUND;
            // } else {
            //   // item.polygon.height = undefined;
            //   item.polygon.extrudedHeight = undefined;
            //   // item.polygon.heightReference = Cesium.HeightReference.NONE;
            //   // item.polygon.extrudedHeightReference = Cesium.HeightReference.NONE;
            // }
          }
        })
        for (let key in this.fenceStore) {
          this.fenceStore[key].entities.fence.polygon.extrudedHeight = scene.mode == 2 ? 0 : undefined;
        }
      }

      if (this.currEntityId != null) {
        this.flyToEntity(this.currEntityId, 2);
      } else {
        // this.goHome()
      }///
    },
    addModel(model, id, name=null) {
      // if (!this.Cesium) {
      //   setTimeout(() => {
      //     this.addModel(model,name)
      //   }, 1000);
      //   return
      // };
      // console.log("model", model);
      let Cesium = this.Cesium,
        viewer = window.viewer;
      if (this.stores[id]) {
        return;
      }
      let tileset = viewer.scene.primitives.add(
        new Cesium.Cesium3DTileset({
          url: model.modelDirPath,
          // skipLevelOfDetail : true,
          // baseScreenSpaceError : 1024,
          // skipScreenSpaceErrorFactor : 16,
          // skipLevels : 1,
          // immediatelyLoadDesiredLevelOfDetail : false,
          // loadSiblings : false,
          // cullWithChildrenBounds : true,
          // maximumMemoryUsage:5120,
          maximumScreenSpaceError:1,
          // maximumScreenSpaceError: model.maximumScreenSpaceError,
          // immediatelyLoadDesiredLevelOfDetail: true,
        })
      );
      this.stores[id] = tileset;
      // return;

      tileset.readyPromise.then((tileset) => {
        let heightOffset = model.modelExtraParam || 0;
        let boundingSphere = tileset.boundingSphere;
        let cartographic = Cesium.Cartographic.fromCartesian(
          boundingSphere.center
        );
        let surface = Cesium.Cartesian3.fromRadians(
          cartographic.longitude,
          cartographic.latitude,
          0.0
        );
        let offset = Cesium.Cartesian3.fromRadians(
          cartographic.longitude,
          cartographic.latitude,
          heightOffset
        );
        let translation = Cesium.Cartesian3.subtract(
          offset,
          surface,
          new Cesium.Cartesian3()
        );
        tileset.modelMatrix = Cesium.Matrix4.fromTranslation(translation);
        // 小班矢量添加渲染
        if(name==="小班（大范围）" || id===158) {
          this.viewer.scene.globe.depthTestAgainstTerrain = false; //关闭深度检测
          let conditions = [
            ["(${优势树种} === '慢生杨')", "color('#FF7A45' ,0.5)"],
            ["(${优势树种} === '樟子松')", "color('#FFA940' ,0.5)"],
            ["(${优势树种} === '落叶松')", "color('#A4FF73' ,0.5)"],
            ["(${优势树种} === '灌杂')", "color('#3CB446' ,0.5)"],
            ["(${优势树种} === '云杉')", "color('#FFC53D' ,0.5)"],
            ["(${优势树种} === '油松')", "color('#FFEC3D' ,0.5)"],
            ["(${优势树种} === '山杏')", "color('#BAE637' ,0.5)"],
            ["(${优势树种} === '榛柴')", "color('#36CFC9' ,0.5)"],
            ["(${优势树种} === '山杨')", "color('#40A9FF' ,0.5)"],
            ["(${优势树种} === '杏扁')", "color('#597EF7' ,0.5)"],
            ["(${优势树种} === '苹果')", "color('#9254DE' ,0.5)"],
            ["(${优势树种} === '柠条')", "color('#6495ED' ,0.5)"],
            ["(${优势树种} === '沙棘')", "color('#00FFFF' ,0.5)"],
            ["(${优势树种} === '桦树')", "color('#00FFFF' ,0.5)"],
            ["true", "color('#FFFFFF' ,0.5)"],
          ];
          // inspectorViewModel.tileset = tileset;
          tileset.style = new Cesium.Cesium3DTileStyle({
            color: { conditions},
          });
        } else if(id===172){
          this.viewer.scene.globe.depthTestAgainstTerrain = false; //关闭深度检测
          let conditions = [
            ["(${可燃物类型} === '易燃类型')", "color('#dc143c' ,0.8)"],
            ["(${可燃物类型} === '较易燃类型')", "color('#ff8c00' ,0.8)"],
            ["(${可燃物类型} === '可燃类型')", "color('#A4FF73' ,0.8)"],
            ["(${可燃物类型} === '难燃类型')", "color('#00bfff' ,0.8)"],
            ["(${可燃物类型} === '其他')", "color('#adff2f' ,0.8)"],
            ["true", "color('#FFFFFF' ,0.8)"],
          ];
          // inspectorViewModel.tileset = tileset;
          tileset.style = new Cesium.Cesium3DTileStyle({
            color: { conditions},
          });
        }
      });
    },
    //切换地形
    initTerrain(urls) {
      // console.log('current cesium: ', this.Cesium);
      if (this.Cesium) {

        this.$emit("cesiumLoad", true);
        let Cesium = this.Cesium,
          viewer = window.viewer;
        if (urls) {
          this.haveTerrain = true;
          this.loadingTerrain = true;
          console.log("start add terrain");
          let terrainProvidere = new Cesium.CesiumTerrainProvider({
            url: urls,
          });
          viewer.scene.terrainProvider = terrainProvidere;
          this.terrainProvider = terrainProvidere;
          for (let key in this.tubeList) {
            let entitiesList = this.tubeList[key];
            if (entitiesList[0].billboard) {
              this.refreshPoint(entitiesList);
            }
          }
          terrainProvidere.readyPromise.then((res) => {
            this.loadingTerrain = false;
            // console.log('set terrainProvider: ', res);
            // console.log('finish initTerrain with: ', urls);
          });
        } else {
          this.haveTerrain = false;
          this.loadingTerrain = false;
          // viewer.scene.terrainProvider = new Cesium.EllipsoidTerrainProvider({})
          let terrainProvider = new Cesium.EllipsoidTerrainProvider({});
          viewer.scene.terrainProvider = terrainProvider;
          for (let key in this.tubeList) {
            let entitiesList = this.tubeList[key];
            if (entitiesList[0].billboard) {
              this.refreshPoint(entitiesList);
            }
          }
          terrainProvider.readyPromise.then((res) => {
            this.terrainProvider = null;
            // console.log('init terrainProvider', res);
          });
        }
      } else {
        // console.log("cesium还未加载");
        // setTimeout(() => {
        //   this.initTerrain(urls);
        // }, 200);
      }
    },
    //正射影像
    orthophoto(url, name, range, hierarchy, viewAltitude) {
      let Cesium = this.Cesium,
        viewer = window.viewer;
      // let url =  urls+"/{z}/{x}/{y}.png";
        // console.log(viewer, this.store, '?????');

      // if (this.store[name]) {
      //   return;
      // }
      if (Cesium) {
        let domLayer = null;
        if (range && range.west && range.east && range.south && range.north) {
          domLayer = new Cesium.UrlTemplateImageryProvider({
            url,
            // maximumLevel: 10,
            rectangle: new Cesium.Rectangle(
              (range.west / 180) * Math.PI,
              (range.south / 180) * Math.PI,
              (range.east / 180) * Math.PI,
              (range.north / 180) * Math.PI
            ),
          });
        } else {
          domLayer = new Cesium.UrlTemplateImageryProvider({
            url,
            // maximumLevel: 10,
          });
        }
        // let domLayer2 = viewer.imageryLayers.addImageryProvider(domLayer, hierarchy);
        let domLayer2 = this.orthophotoCollection.addImageryProvider(domLayer, hierarchy);
        domLayer2.height = viewAltitude;
        viewer.imageryLayers.add(domLayer2, hierarchy);

        this.store[name] = domLayer2;
      } else {
        setTimeout(() => {
          this.orthophoto(url, name, range, hierarchy, viewAltitude);
        }, 100);
      }
    },
    // 地图初始视角
    goHome(duration = 0.5) {
      let Cesium = this.Cesium, viewer = window.viewer;
      viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(105, 30, 20000000),
        duration: duration,
      });
      this.entityCluster(20000000);
    },
    //手动添加跳转事件
    clicked() {
      let Cesium = this.Cesium,
        viewer = window.viewer;
      // console.log(viewer);
      var that = this;
      //鼠标移动事件
      //鼠标点击事件
      //判断是否为中台页面
      if (
        (Object.prototype.toString.call(this.nestLists) ===
          "[object Object]") ==
        false
      ) {

        const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);

        handler.setInputAction(function (movement) {
          const pickedObject = viewer.scene.pick(movement.endPosition);
          if (Cesium.defined(pickedObject) === true && pickedObject.id && (pickedObject.id.type == 'nest' || pickedObject.id.type == 'banFly')) {
            that.entites = pickedObject.id;
            that.nestDataSource._entityCollection.values.forEach(item => {
              item._label.show = false;
            })
            if (pickedObject.id.label) {
              // pickedObject.id.label.scaleByDistance = null;
              pickedObject.id.label.show = true;
            }
          } else {
            that.entites = {};
            window.viewer.entities.values.forEach((item, i) => {
              // if (item.label && item.label.scaleByDistance != undefined && item.type == 'nest') {
              //   item.label.scaleByDistance = new Cesium.NearFarScalar(1000, 1, 8000, 0);
              // } else {
              //   return;
              // }
              if (item.label && (item.type == 'nest' || item.type == 'banFly')) {
                // item.label.scaleByDistance = new Cesium.NearFarScalar(1000, 1, 8000, 0);
                item.label.show = false
              }
            });
            that.nestDataSource._entityCollection.values.forEach(item => {
              item._label.show = false;
            })
          }
        }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

      }
      // 调整视角结束事件监听
      viewer.scene.camera.moveEnd.addEventListener(() => {
        // 获取当前相机高度，修改正射影像显示状态
        const height = Math.ceil(viewer.camera.positionCartographic.height);
        this.orthophotoCollection._layers.forEach(item => {
          item.show = item.height && (height > item.height) ? false : true;
        })
      })
    },
    // 点击机巢图标跳转到监控页面
    goToNestLive() {
      let viewer = window.viewer;
      let that = this;
      if (
        !(Object.prototype.toString.call(this.nestLists) === "[object Object]") && viewer.selectedEntity
      ) {
        that.$parent.showNestLive(viewer.selectedEntity.data);
      } else {
        return;
      }
    },
    drawMoreNest(latLon, nest) {
      // return;
      // console.log("机巢坐标:", latLon, nest);
      if (latLon.length == 0) return;
      let Cesium = this.Cesium, viewer = window.viewer;
      if (viewer) {
        this.NestCollection = viewer.entities;
      } else {
        this.time1 = setTimeout(() => {
          this.drawMoreNest(latLon, nest);
        }, 1000);
        return;
      }
      // nestType: 0固定， 1mini， 2： G900， 3简易， 5mini，
      // nestStatus： -1未知， 0正常， 1执行任务， 2错误
      let img = require(`../../air-plan/components/images/nest/0_${nest.nestStatus}.png`);
      if(nest.type == 'drone'){ 
        img = require(`../../air-plan/components/images/nest/drone.png`);
      }

      function getColor(nestStatus, alpha) {
        switch (nestStatus) {
          case -1:
            return new Cesium.Color.fromBytes(255, 255, 255).withAlpha(alpha)
          case 0:
            return new Cesium.Color.fromBytes(28, 193, 255).withAlpha(alpha)
          case 1:
            return new Cesium.Color.fromBytes(255, 221, 0).withAlpha(alpha)
          case 2:
            return new Cesium.Color.fromBytes(239, 33, 0).withAlpha(alpha)
        }
      }
      let ellipseMaterial = getColor(nest.nestStatus, 0.2);

      let point = this.nestDataSource.entities.add({
        // 测量点
        type: 'nest',
        data: nest,
        name: nest.nestId,
        position: new Cesium.Cartesian3.fromDegrees(
          latLon[0],
          latLon[1],
          latLon[2] || 0
        ),
        billboard: {
          //图标
          image: img,
          scale: 1,
          pixelOffset: new Cesium.Cartesian2(0, -30),
          scaleByDistance: new Cesium.NearFarScalar(1000, 1, 5000, 0.4),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          // translucencyByDistance: new Cesium.NearFarScalar(),
          translucencyByDistance: new Cesium.NearFarScalar(0, 0.8, 1, 0.9),
        },
        label: {
          //文字标签
          text: nest.unitName,
          font: "500 30px Helvetica", // 15pt monospace
          scale: 0.5,
          style: Cesium.LabelStyle.FILL,
          fillColor: Cesium.Color.WHITE,
          backgroundColor: Cesium.Color.fromRgba('0xff281D05'),
          pixelOffset: new Cesium.Cartesian2(0, -50), //偏移量
          showBackground: true,
          // scaleByDistance: new Cesium.NearFarScalar(1000, 1, 8000, 0),
          // scaleByDistance: new Cesium.NearFarScalar(0, 0, 10000, 0),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          show: false,
        },
      });

      let ellipse = this.ellipseDataSource.entities.add({
        type: 'ellipse',
        // name: nest.nestId,
        position: new Cesium.Cartesian3.fromDegrees(
          latLon[0],
          latLon[1],
          latLon[2] || 0
        ),
        ellipse: {
          // height: 0,
          fill: true,
          outline: true,
          outlineColor: Cesium.Color.fromRgba(0xfff2decf0),
          outlineWidth: 10,
          semiMinorAxis: 3000.0,
          semiMajorAxis: 3000.0,
          material: ellipseMaterial,
        },
        show: this.showNestEllipse,
      })

      this.nestList.push(point);
      this.nestListStore[nest.nestId] = point;
      this.ellipseStore[nest.nestId] = ellipse;
      // 分析应用暂时不调整地图
      if(this.isAbnormal){
        return
      }
      // console.log("drawMoreNest, fly to nestList");
      if (!this.isref && this.nestList.length == this.nestLists.length) {
        // viewer.flyTo(this.nestList, { duration: 0 }).then((res) => {
        //   if (res) {
        //     this.isref = true;
        //   }
        // });
        this.isref = true;
      }
      if ((Object.prototype.toString.call(this.nestLists) ===
            "[object Object]") ==
          true) {
        viewer.flyTo(this.nestList, {
          duration: 0,
          offset: {
            heading: Cesium.Math.toRadians(0.0),
            pitch: Cesium.Math.toRadians(-45.0),
            range: 2000,
          },
        }).then((res) => {
          if (res) {
            this.isref = true;
          }
        });
      }
      // if (!this.isref) {
      //   if (
      //     (Object.prototype.toString.call(this.nestLists) ===
      //       "[object Object]") ==
      //     true
      //   ) {
      //     viewer
      //       .flyTo(this.nestList, {
      //         duration: 0,
      //         offset: {
      //           heading: Cesium.Math.toRadians(0.0),
      //           pitch: Cesium.Math.toRadians(-45.0),
      //           range: 2000,
      //         },
      //       })
      //       .then((res) => {
      //         if (res) {
      //           this.isref = true;
      //         }
      //       });
      //   } else {
      //     if (this.nestList.length <= 5 && this.nestList.length > 1) {
      //       viewer
      //         .flyTo(this.nestList, {
      //           duration: 0,
      //           offset: {
      //             heading: Cesium.Math.toRadians(0.0),
      //             pitch: Cesium.Math.toRadians(-45.0),
      //             range: 2000,
      //           },
      //         })
      //         .then((res) => {
      //           if (res) {
      //             this.isref = true;
      //           }
      //         });
      //     } else {
      //       viewer.flyTo(this.nestList, { duration: 0 }).then((res) => {
      //         if (res) {
      //           this.isref = true;
      //         }
      //       });
      //     }
      //   }
      // }
    },
    flytoNest() {
      console.log("flytoNest")
      viewer.flyTo(this.nestList[0], {
        duration: 0,
        offset: {
          heading: Cesium.Math.toRadians(0.0),
          pitch: Cesium.Math.toRadians(-45.0),
          range: 2000,
        },
      });
    },
    // 定位至实体
    flyToEntity(id, duration, type, pitch = -15, range = 800) {
      console.log("flyToEntity")
      let Cesium = this.Cesium,
        viewer = window.viewer;
      if (type == 3) {
        if (this.stores[id]) {
          this.flyToItem(this.stores[id].markerList, duration == 0 ? 0 : duration || 2, pitch, range);
          viewer.trackedEntity = this.stores[id].aircraft;
          return true
        }
        return false
      } else if (type == 4) {
        if (this.tubeList[id]) {
          viewer.flyTo(this.tubeList[id][0], {
            duration: 0,
            offset: {
              heading: Cesium.Math.toRadians(0.0),
              pitch: Cesium.Math.toRadians(-90.0)
            }
          });
        } else {
          let vdatas = this.viewer.dataSources;
          for(let i = 0; i < vdatas.length; i++) {
            let data = vdatas.get(i);
            if(data.name === id) {
              this.viewer.flyTo(data, {
                duration: 1,
                offset: {
                  heading: Cesium.Math.toRadians(0.0),
                  pitch: Cesium.Math.toRadians(-90.0),
                },
              })
            }
          }
        }
      } else {
        this.flyToItem(this.stores[id], duration || 2);
        // this.flyToTileset(this.stores[id])
      }
      // this.currEntityId = id;
    },
    flyToItem(item, duration, pitch = -45, range = 800) {
      console.log("flyToItem")
      let Cesium = this.Cesium,
        viewer = window.viewer;
      viewer.flyTo(item, {
        duration: duration,
        offset: {
          heading: Cesium.Math.toRadians(0.0),
          pitch: Cesium.Math.toRadians(pitch),
          range: range,
        },
      });
    },
    //定位tileset
    // flyToTileset(item) {
    //   let Cesium = this.Cesium, viewer = window.viewer;
    //   item.readyPromise
    //   .then(function() {
    //     var boundingSphere = tileset.boundingSphere;
    //     viewer.camera.viewBoundingSphere(boundingSphere, new Cesium.HeadingPitchRange(0.0, -0.5, boundingSphere.radius));
    //     viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY)
    //   })
    //   .otherwise(function(error) {
    //     throw error
    //   })
    // },

    //基站定位
    flyToed(it) {
      console.log("flyToed")
      let Cesium = this.Cesium,
        viewer = window.viewer;
      window.viewer.entities.values.forEach((item, i) => {
        if (item.name == it) {
          window.viewer.flyTo(item, {
            duration: 2,
            offset: {
              heading: Cesium.Math.toRadians(0),
              pitch: Cesium.Math.toRadians(-45),
              range: 800,
            },
          });
        }
      });
      // this.currEntityId = null;
    },
    // 定位至坐标
    flyToPosition(position, duration) {
      // console.log("flyToPostion")
      window.viewer.camera.flyTo({
        destination: this.Cesium.Cartesian3.fromDegrees(
          position[0] || 113.302885,
          position[1] || 23.148258,
          position[2] || 800
        ), //摄像机的最终位置
        duration: duration,
      });
    },
    flyToReactangle({ west, south, east, north }, duration) {
      window.viewer.camera.flyTo({
        destination: new this.Cesium.Rectangle(
          (west / 180) * Math.PI,
          (south / 180) * Math.PI,
          (east / 180) * Math.PI,
          (north / 180) * Math.PI
        ), //摄像机的最终位置
        duration: duration,
      });
    },
    // 定位至图层管理相关实体
    flyToLayerEntity(id, duration, type) {
      this.currentFlyToEntity
      let Cesium = this.Cesium, viewer = this.viewer;
      if (type == 3) {
        this.flyToEntity(this.airLayerStore[id].markerList, duration || 2)
      }
      else if (type == 4) {
        if (this.tubeList[id]) {
          viewer.flyTo(this.tubeList[id])
        } else {
          let vdatas = this.viewer.dataSources;
          for(let i = 0; i < vdatas.length; i++) {
            let data = vdatas.get(i);
            if(data.name === id) {
              this.viewer.flyTo(data, {
                duration: 1,
                offset: {
                  heading: Cesium.Math.toRadians(0.0),
                  pitch: Cesium.Math.toRadians(-90.0),
                },
              })
            }
          }
        }
      }
      else {
        this.flyToEntity(this.stores[id], duration || 2)
      }
    },
    drawDynamicLineAlt() {
      // console.log(this.dynamicPointLine.flat(), 'check-------------')
      const Cesium = this.Cesium,
        viewer = window.viewer;
      if (Cesium && viewer && this.dynamicPointLineAlt && this.dynamicPointLineAlt.length) {
        this.dynamicPointLineAltEntities = viewer.entities.add({
          polyline: {
            positions: new Cesium.CallbackProperty(() => {
              return new Cesium.Cartesian3.fromDegreesArrayHeights(
                this.dynamicPointLineAlt.flat()
              );
            }, false),
            width: 2,
            material: Cesium.Color.fromRgba(0xfff1ff11),
          },
        });
      }
      // viewer.entities.remove(path);
    },
    drawDynamicLine() {
      const Cesium = this.Cesium,
        viewer = window.viewer;
      if (Cesium && viewer && this.dynamicPointLine && this.dynamicPointLine.length) {
        this.dynamicPointLineEntities = viewer.entities.add({
          polyline: {
            positions: new Cesium.CallbackProperty(() => {
              return new Cesium.Cartesian3.fromDegreesArray(
                this.dynamicPointLine.flat()
              );
            }, false),
            width: 2,
            material: Cesium.Color.fromRgba(0xfff1ff11),
          },
        });
      }
    },
    removeDynamicLineEntities() {
      window.viewer.entities.remove(this.dynamicPointLineEntities);
      window.viewer.entities.remove(this.dynamicPointLineAltEntities);
    },
    // 加载航线
    drawAir(item1, pointList, taskName) {
      this.$emit('ondrawAir', item1, pointList, taskName)
      let Cesium = this.Cesium
      let aircraft = null;
      let distanceList = this.getTwoPointsDistance(pointList), lnear = 29, lfar = 30;
      this.AirCollection = window.viewer.entities;
      // console.log(pointList.slice(310, 374), 'pointList, earth-center');
      if (pointList.length === 0) {
        return;
      }
      //添加线
      let path = this.AirCollection.add({
        // id: key,
        polyline: {
          positions: Cesium.Cartesian3.fromDegreesArrayHeights(pointList),
          // positions: new Cesium.CallbackProperty(() => {
          //   return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
          // }, false),
          width: 2,
          // material: Color.fromRgba(0xff005cfb),
          material: Cesium.Color.fromRgba(0xfff1ff11),
          disableDepthTestDistance: Number.POSITIVE_INFINITY - 1,
        },
      });
      let airEntities = {
        item: path,
        model: aircraft,
        markerList: [],
        pointList,
        labelList: [],
        taskLabelList: []
      };
      //添加点和标记
      for (let i = 0, j = 0; i < pointList.length; i += 3, j++) {
        if (i == 0) {
          let point = this.AirCollection.add({
            position: new Cesium.Cartesian3.fromDegrees(
              pointList[i],
              pointList[i + 1],
              pointList[i + 2]
            ),
            point: {
              pixelSize: 15,
              color: Cesium.Color.fromRgba(0xff58ca1f),
              outlineColor: Cesium.Color.WHITE,
              outlineWidth: 2,
              // scaleByDistance: new Cesium.NearFarScalar(100, 1, 800, 0.4),
              scaleByDistance: new Cesium.NearFarScalar(10, 0.8, 400, 0.4),
              // disableDepthTestDistance: Number.POSITIVE_INFINITY,
              // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
              //   0,
              //   1000
              // ),
            },
            label: {
              text: "航点" + (j + 1),
              font: "15px sans-serif",
              fillColor: Cesium.Color.WHITE,
              showBackground: true,
              backgroundColor: Cesium.Color.DARKSLATEGRAY,
              verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
              pixelOffset: new Cesium.Cartesian2(0, 30),
              eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              // disableDepthTestDistance: 0,
              scaleByDistance: new Cesium.NearFarScalar(lnear, 0.7, lfar, 0),
              // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
              //   0,
              //   100
              // ),
            },
          });
          airEntities.markerList.push(point);
        } 
        else {
          // console.log(j);
          let point = this.AirCollection.add({
            position: new Cesium.Cartesian3.fromDegrees(
              pointList[i],
              pointList[i + 1],
              pointList[i + 2]
            ),
            point: {
              pixelSize: 15,
              color: Cesium.Color.fromRgba(0xffffffff),
              // outlineColor : Cesium.Color.fromRgba(0xD4D3CB),
              outlineColor: Cesium.Color.WHITE,
              outlineWidth: 2,
              // scaleByDistance: new Cesium.NearFarScalar(100, 1, 800, 0.4),
              scaleByDistance: new Cesium.NearFarScalar(10, 0.8, 400, 0.4),
              // disableDepthTestDistance: Number.POSITIVE_INFINITY,
              // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
              //   0,
              //   1000
              // ),
            },
            label: {
              text: "#" + (j + 1),
              font: "15px sans-serif",
              fillColor: Cesium.Color.WHITE,
              showBackground: true,
              backgroundColor: Cesium.Color.DARKSLATEGRAY,
              verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
              pixelOffset: new Cesium.Cartesian2(0, 30),
              eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              // disableDepthTestDistance: 0,
              scaleByDistance :distanceList[j-1]>10 ? new Cesium.NearFarScalar(50, 0.8, 1000, 0.5) : 
                                        (distanceList[j-1]>5 ? new Cesium.NearFarScalar(49, 0.8, 50, 0) : new Cesium.NearFarScalar(39, 0.8, 40, 0)), 
              distanceDisplayCondition: distanceList[j-1]>10 ? new Cesium.DistanceDisplayCondition(0, 1000) : 
                                        (distanceList[j-1]>5 ? new Cesium.DistanceDisplayCondition(0, 50) : new Cesium.DistanceDisplayCondition(0, 40)), 
              // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
              //   0,
              //   100
              // ),
            },
          });
          airEntities.markerList.push(point);
        }
      }
      //添加航点距离label
      for (let i = 0, j = 0; i < pointList.length - 3; i += 3, j++) {
        let label = this.AirCollection.add({
          position: new Cesium.Cartesian3.fromDegrees(
            (pointList[i] + pointList[i + 3]) / 2,
            (pointList[i + 1] + pointList[i + 4]) / 2,
            (pointList[i + 2] + pointList[i + 5]) / 2
          ),
          label: {
            text: distanceList[j] + "m" || "unknow",
            font: "15px sans-serif",
            fillColor: Cesium.Color.WHITE,
            showBackground: true,
            // backgroundColor: Cesium.Color.Black,
            backgroundColor: Cesium.Color.DARKSLATEGRAY,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            // pixelOffset: new Cesium.Cartesian2(0, 35),
            eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            // disableDepthTestDistance: 0,
            scaleByDistance : distanceList[j]>10 ? new Cesium.NearFarScalar(50, 0.8, 1000, 0.5) : new Cesium.NearFarScalar(49, 0.8, 50, 0),
            distanceDisplayCondition:  distanceList[j]>10 ? new Cesium.DistanceDisplayCondition(0, 1000) : new Cesium.DistanceDisplayCondition(0, 50),
            // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
            //   0,
            //   100
            // ),
          },
          show: true,
        });
        airEntities.labelList.push(label);
      }


      let taskLabel = this.AirCollection.add({
        position: new Cesium.Cartesian3.fromDegrees(
          pointList[0],
          pointList[1],
          pointList[2]
        ),
        label: {
            text: taskName,
            font: "15px sans-serif",
            fillColor: Cesium.Color.WHITE,
            showBackground: true,
            // backgroundColor: Cesium.Color.Black,
            backgroundColor: Cesium.Color.DARKSLATEGRAY,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            // pixelOffset: new Cesium.Cartesian2(0, 35),
            eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            // disableDepthTestDistance: 0,
            scaleByDistance: new Cesium.NearFarScalar(100, 0.8, 1000, 1),
            // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
            //   0,
            //   1000
            // ),
          },
          show: true,
      });

      airEntities.taskLabelList.push(taskLabel);

      // this.airEntitiesList.push(airEntities);
      if(item1.homeTaskType == 'homeTask'){
        this.stores[item1.onlyId] = airEntities;   
        viewer.flyTo(airEntities.markerList,{
          duration: 1,
          offset: {
            heading: Cesium.Math.toRadians(0),
            pitch: Cesium.Math.toRadians(-90),
            range: 800,
          },
        });
      } else if (item1.taskId) {
        this.stores[item1.taskId] = airEntities;
      } else {
        this.stores[item1.id || item1] = airEntities;
      }
      // console.log(this.stores);
      // console.log(this.airEntitiesList);
      // this.flyToEntity(airEntities.markerList, 2);
    },
    closeFly() {
      console.log("close");
      let viewer = window.viewer;
      if (viewer && viewer.clock != undefined) {
        viewer.clock.shouldAnimate = false;
      }
    },
    isNullLonLat(obj) {
      if (obj === null || obj === undefined || Number(obj) === 0) {
        return true;
      }
      return false;
    },
    // 添加无人机模拟飞行
    drawAircraft(pointList) {
      let Cesium = this.Cesium,
        viewer = window.viewer;
      this.removePlane(pointList);
      viewer.clock.shouldAnimate = false;
      // 通过修改时间进行光照调整
      let start = Cesium.JulianDate.fromDate(new Date(2021, 9, 16, 11, 0, 0, 0));
      viewer.clock.currentTime = start.clone();

      pointList.forEach((item) => {
        if (item.altitude === "undefined") {
          item.altitude = 0;
        }
        if (item.flying == 1) {
          //静态方法：度转为弧度
          let droneName = "drone" // Number(this.$route.query.type) === 2 ? 'M300-d' : 'drone'
          var heading = Cesium.Math.toRadians(45);
          var pitch = Cesium.Math.toRadians(0);
          var roll = Cesium.Math.toRadians(0);
          //创建hpr对象，其中h,p,r均为弧度制
          var hpr = new Cesium.HeadingPitchRoll(heading, pitch, roll);
          if (this.isNullLonLat(item.lon) || this.isNullLonLat(item.lat)) {
            console.log("添加飞机经纬度为空");
            return;
          }
          var position = Cesium.Cartesian3.fromDegrees(
            item.lon,
            item.lat,
            item.altitude || 0
          );
          //position：局部坐标系的原点
          //由HeadingPitchRoll创建的旋转矩阵Matrix3（或者四元数表示的）是把相机坐标系中的点坐标转换为原坐标系中（不一定是世界坐标系）的坐标。
          //headingPitchRollQuaternion中默认的是Transforms.eastNorthUpToFixedFrame，所以默认是把相机坐标系转为世界坐标系（WGS84）
          //cesium中的旋转矩阵：点或矢量随坐标系一起旋转
          var orientation = Cesium.Transforms.headingPitchRollQuaternion(
            position,
            hpr
          );
          let maxModelDistance = 3000;
          let maxIconDistance = 500000;
          let aircraft = viewer.entities.add({
            ids: item.id,
            position: position,
            orientation: orientation,
            model: {
              uri:
              // `http://123.206.104.110:8086/gisdataDisk/model/drone/${droneName}.glb`,
              './plane3d.glb',
              // './arrow2.glb',
              // disableDepthTestDistance : Number.POSITIVE_INFINITY,
              eyeOffset:new Cesium.Cartesian3(0,0,-100),
              // lightColor:new Cesium.Color.BLUE,
              scale: 0.0002,
              shadows: Cesium.ShadowMode.DISABLE, //无阴影
              // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
              //   0,
              //   maxIconDistance
              // ),
              minimumPixelSize : 40,
              maximumPixelSize : 40,
              show:true,
            },
          //   billboard: {
          //     image: wurenji,
          //     // disableDepthTestDistance : Number.POSITIVE_INFINITY,
          //     eyeOffset: new Cesium.Cartesian3(0, 0, -100),
          //     distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
          //       0,
          //       maxIconDistance
          //     ),
          //     scaleByDistance: new Cesium.NearFarScalar(
          //       100,
          //       0.01,
          //       maxModelDistance,
          //       1
          //     ),
          //   },
          });
          this.aircraftList[item.nestId] = aircraft;
        } 
        return false;
      });
    },
    async refrashPlane(position, head, taskType) {
      let Cesium = this.Cesium,
        viewer = window.viewer,
        altTypeList = [3, 4, 5, 10];
      viewer.clock.shouldAnimate = true;
      this.aircraftList.forEach((item) => {
        position.forEach((items) => {
          if (item && item.ids == items.uuid) {
            var heading = Cesium.Math.toRadians(head-(this.isSample ? 180 : 90));
            var pitch = Cesium.Math.toRadians(0);
            var roll = Cesium.Math.toRadians(0);
            //创建hpr对象，其中h,p,r均为弧度制
            var hpr = new Cesium.HeadingPitchRoll(heading, pitch, roll);
            
            let alt = items.relativeAltitude || items.altitude;
            if (altTypeList.includes(taskType)) {
              alt = items.altitude || alt;
            }
            if (this.isNullLonLat(items.lon) || this.isNullLonLat(items.lat)) {
              console.log("刷新飞机经纬度为空");
              return;
            }
            var positions = Cesium.Cartesian3.fromDegrees(
              items.lon,
              items.lat,
              alt
            );
            //position：局部坐标系的原点
            //由HeadingPitchRoll创建的旋转矩阵Matrix3（或者四元数表示的）是把相机坐标系中的点坐标转换为原坐标系中（不一定是世界坐标系）的坐标。
            //headingPitchRollQuaternion中默认的是Transforms.eastNorthUpToFixedFrame，所以默认是把相机坐标系转为世界坐标系（WGS84）
            //cesium中的旋转矩阵：点或矢量随坐标系一起旋转
            var orientation = Cesium.Transforms.headingPitchRollQuaternion(
              positions,
              hpr
            );
            item.position = new Cesium.Cartesian3.fromDegrees(
              items.lon,
              items.lat,
              alt
            );
            item.orientation=orientation;
            // let rotation = Cesium.Matrix3.fromRotationZ(-heading - 1.57);
            // let matrix = Cesium.Matrix4.multiplyByMatrix3(
            //   Cesium.Transforms.eastNorthUpToFixedFrame(positions),
            //   rotation,
            //   new Cesium.Matrix4());
            // item.primCustom.o_modelMatrix = matrix;
          }
        });
         if (this.isTrackedEntity) {
            this.viewer.trackedEntity = item;
            item.viewFrom = new Cesium.Cartesian3(0, 0, 200)
          } else {
            this.viewer.trackedEntity = null;
          }
      });
      
      // 保存实时的位置信息用于绘制轨迹
      const { lon, lat, relativeAltitude, altitude, missionRecordsId, isApp } = position[0];
      if(!missionRecordsId) return
      if (this.isNullLonLat(lon) || this.isNullLonLat(lat)) {
        console.log("位置异常，经纬度未知");
        this.minDistance += 30;
        return
      }

      let _this = this;
      function comparePosition(fromPos, toPos) {
        var from = turf.point(fromPos);
        var to = turf.point(toPos);
        var options = {units: 'kilometers'};
        var distance = turf.rhumbDistance(from, to, options) * 1000;
        if (distance > _this.minDistance) {
          console.log(`位置异常，与上一位置相距：${distance}m，超过${_this.minDistance}m`);
          _this.minDistance += 30;
          return true;
        }
        return false;
      }

      // return
      if (!this.realTimeTrackId || this.realTimeTrackId !== missionRecordsId) {
        this.minDistance = 50;
        this.realTimeTrackPointList = [];

        this.realTimeTrackId = missionRecordsId;
        let list = await this.hadleMissionSrt(missionRecordsId, isApp ? 'app' : 'nest');
        // let list = await this.handleAppMossionSrt(missionRecordsId)
        let fromPos = [list[list.length-3], list[list.length-2]], toPos = [lon, lat];
        if (comparePosition(fromPos, toPos)) return;
        this.realTimeTrackPointList = [...list];
      } else {
        if(!this.lastSrtPosition) return
        let fromPos = [this.lastSrtPosition.lon, this.lastSrtPosition.lat], toPos = [lon, lat];
        if (comparePosition(fromPos, toPos)) return;
        this.realTimeTrackPointList.push(lon, lat, relativeAltitude || altitude);
      }

      // 绘制实时轨迹
      this.RealtimeTrack(isApp);

        // console.log('this.realTimeTrackPointList: ', this.realTimeTrackPointList);
      this.minDistance = 50;
      this.lastSrtPosition = {
        lon: this.realTimeTrackPointList[this.realTimeTrackPointList.length-3],
        lat: this.realTimeTrackPointList[this.realTimeTrackPointList.length-2],
      }
    },
    // 获取飞行轨迹
    async hadleMissionSrt(recordId, from = 'nest') {
      console.log("hadleMissionSrt");
      let nestRecordUrl = `missionRecords/list/nest/drone/logs/${recordId}`
      let appRecordUrl = `missionRecords/list/app/air/msg/${recordId}`
      const { code, param: { logs } } = await this.$get(`${from == 'nest' ? nestRecordUrl : appRecordUrl}`)
      let srtList = [];
      if (code == 20000) {
        logs.forEach(item => {
          const { lng, lat, alt } = from == 'nest' ?  item.msg.aircraftMsg : JSON.parse(item.msg);
          if (!this.isNullLonLat(lng) && !this.isNullLonLat(lat)) {
            srtList.push(lng, lat, alt)
          }
        })
      }
      return srtList;
    },
    // 任务轨迹
    async handleDoneSrt(id) {
      let list = await this.hadleMissionSrt(id, "app");
      this.droneSrtStore[id] = this.viewer.entities.add({
        polyline: {
          positions: new Cesium.Cartesian3.fromDegreesArrayHeights(list),
          width: 1.5,
          material: Cesium.Color.fromBytes(58,201,50,255),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
      });
    },
    removeDoneSrt(id) {
      return new Promise((resolve, reject) => {
        let interval = setInterval(() => {
          if (this.droneSrtStore[id]) {
            this.viewer.entities.remove(this.droneSrtStore[id]);
            this.droneSrtStore[id] = null;
          }
          clearInterval(interval)
          resolve("finish");
        }, 200);
      })
    },
    // 实时轨迹
    RealtimeTrack(isApp) {
      // 此方法轨迹会出现异常线，未找到原因
      // if (this.realTimeTrackLine) return;
      // this.realTimeTrackLine = this.viewer.entities.add({
      //   polyline: {
      //     positions: new Cesium.CallbackProperty(() => {
      //       return new Cesium.Cartesian3.fromDegreesArrayHeights(this.realTimeTrackPointList);
      //     }, false),
      //     width: 1.5,
      //     material: Cesium.Color.fromBytes(73, 248, 63, 255),
      //     disableDepthTestDistance: Number.POSITIVE_INFINITY,
      //   },
      // });
      // 重绘轨迹
      let realTimeTrackLine = this.viewer.entities.add({
        polyline: {
          positions: new Cesium.Cartesian3.fromDegreesArrayHeights(this.realTimeTrackPointList),
          width: 1.5,
          material: Cesium.Color.fromBytes(73, 248, 63, 255),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
      });
      // 移动终端轨迹会闪烁，未找到原因
      if(isApp){
        setTimeout(() => {
          this.realTimeTrackLine && this.viewer.entities.remove(this.realTimeTrackLine);
          this.realTimeTrackLine = realTimeTrackLine;
        }, 10);
      }else{
        this.realTimeTrackLine && this.viewer.entities.remove(this.realTimeTrackLine);
        this.realTimeTrackLine = realTimeTrackLine;
      }
    },
    removeRealTimeTrack() {
      this.realTimeTrackId = null;
      if(this.realTimeTrackLine) {
        this.viewer.entities.remove(this.realTimeTrackLine);
        this.realTimeTrackLine = null;
      }
    },
    // 移除航线
    removeAir(key) {
      if (!this.stores[key]) return;
      this.$emit('onremoveAir', key);

      let { item, model, markerList, labelList, taskLabelList } = this.stores[key];

      window.viewer.entities.remove(item);
      window.viewer.entities.remove(model);
      markerList.forEach((point) => {
        window.viewer.entities.remove(point);
      });
      labelList.forEach((point) => {
        window.viewer.entities.remove(point);
      });

      taskLabelList.forEach((label) => {
        window.viewer.entities.remove(label)
      })
      
      this.stores[key] = [];
      this.aircraftList[key] = null;

      delete this.stores[key]
      delete this.aircraftList[key]
    },
    removePlane(planeList) {
      this.aircraftList.forEach((item) => {
        window.viewer.entities.remove(item);
        if(item.primCustom)
          viewer.scene.primitives.remove(item.primCustom);
      });
    },
    flyToAirEntity(id, duration) {
      let Cesium = this.Cesium,
        viewer = window.viewer;
      viewer.flyTo(this.stores[id], {
        duration: duration,
        offset: {
          heading: Cesium.Math.toRadians(0.0),
          pitch: Cesium.Math.toRadians(-15.0),
          range: 800,
        },
      });
      // this.currEntityId = id;
      viewer.trackedEntity = this.stores[id].aircraft;
    },
    changeAircraftShow(showAircraft) {
      for (let key in this.aircraftList) {
        this.aircraftList[key].show = showAircraft;
      }
      // if (showAircraft && this.currEntityId != null) {
      //   viewer.trackedEntity = this.stores[this.currEntityId].aircraft;
      // }
    },
    addLine(id, pointList, name=null) {
      // console.log('addLine', pointList);
      let Cesium = this.Cesium,
        viewer = window.viewer;
      let width=2, material=Cesium.Color.fromRgba(0xfff1ff11), distanceDisplayCondition;
      if(name==="river"){
        width=3;
        material=Cesium.Color.DODGERBLUE;
        // distanceDisplayCondition=new Cesium.DistanceDisplayCondition(0,1000000);
      }else if(name==="FireEscape"){
        width=3;
        material=Cesium.Color.FIREBRICK;
        // material = new Cesium.ImageMaterialProperty({
        //   image:wallPng,
        // });
        distanceDisplayCondition=new Cesium.DistanceDisplayCondition(0,500000);
      }
      let path = viewer.entities.add({
        polyline: {
          positions: Cesium.Cartesian3.fromDegreesArrayHeights(pointList),
          width: width,
          material: material,
          // eyeOffset: new Cesium.Cartesian3(0, 0, 0), //3D偏移
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          clampToGround: true, //开启贴地
          distanceDisplayCondition:distanceDisplayCondition,
        },
      });
      this.pathList.push(path);
      this.tubeList[id] = this.pathList;
      // viewer.flyTo(path);
    },

    // 添加kml弹框
    addKmlTitlePop(id, entities) {
      for (let i = 0; i < entities.length; i++) {
        let entity = entities[i];

        if (Cesium.defined(entity.polygon) && Cesium.defined(entity.name)) {
          //console.log('name', entity.name);
          let polyPositions = entity.polygon.hierarchy.getValue(
            Cesium.JulianDate.now()
          ).positions;

          let sumX = 0, sumY = 0, sumZ = 0;
          for(let i = 0; i < polyPositions.length; i++){
            sumX += polyPositions[i].x;
            sumY += polyPositions[i].y;
            sumZ += polyPositions[i].z;
          }
          let polyCenter = new Cesium.Cartesian3(
            sumX / polyPositions.length,
            sumY / polyPositions.length,
            sumZ / polyPositions.length
          );
          this.titleList.push({
            id: entity.id,
            key: id,
            label: entity.name,
            position: polyCenter,
            left: 0,
            top: 0,
            showPop: false,
            alwaysShow: false,
          })
        }
      }
      //console.log(this.titleList);
      this.toggleRefreshVueCesiumPopup(true)
    },
    changeKmlPopShow(id, show) {
      for (let i = 0; i < this.titleList.length; i++) {
        if (this.titleList[i].id == id) {
          this.titleList[i].showPop = show
        } else {
          this.titleList[i].showPop = false
        }
      }
    },
    handleClickKml(pickedEntity) {
      for (let i = 0; i < this.titleList.length; i++) {
        if (this.titleList[i].id == pickedEntity.id) {
          this.titleList[i].alwaysShow = !this.titleList[i].alwaysShow
        }
      }
    },

    // 添加kml中多边形标签以及鼠标移入多边形高亮事件
    kmlLabelAndMouse(dataSource){
      let viewer = this.viewer, Cesium = this.Cesium;
      let entities = dataSource.entities.values;
        
        for (let i = 0; i < entities.length; i++) {
          let entity = entities[i];
          entity.kmlEntity = true;
          entity.type = 'kml';
          let lineWidth = 1, lineColor = Cesium.Color.WHITE;
          if (entity.polygon) {
            //console.log(entity.name);
            if(!entity.polygon.fill || entity.polygon.fill == 0){
              entity.polygon.fill = 1;
              entity.polygon.material = new Cesium.Color(0.0, 0.0, 0.0, 0.0);
            }
            //设置轮廓线
            if(entity.polygon.outlineWidth){
              lineWidth = entity.polygon.outlineWidth.getValue(
                Cesium.JulianDate.now());
            } else {
              lineWidth = 1;
            }           
            //console.log(entity.polygon.outlineColor)
             if(entity.polygon.outlineColor){
              lineColor = entity.polygon.outlineColor.getValue(Cesium.JulianDate.now());
            } else {
              lineColor = Cesium.Color.WHITE;
            }
            // console.log(lineWidth);
            // console.log(lineColor);
            
            entity.polyline = {
              positions: entity.polygon.hierarchy._value.positions,
              width: lineWidth,
              material: lineColor,
              clampToGround: true, //开启贴地
            };
            //显示指定字段的标签 kmlShowLabel(entity, property = entity.name)
            // this.kmlShowLabel(entity, entity.name); 
          }
          if (entity.polyline) {
            entity.polyline = {
              positions: entity._polyline.positions,
              width: lineWidth,
              material: entity.polyline.material,
              clampToGround: true, //开启贴地
            };
          }
          if (entity.billboard) {
            entity.billboard.disableDepthTestDistance = Number.POSITIVE_INFINITY;
            entity.billboard.scaleByDistance = new Cesium.NearFarScalar(2000, 1, 5000, 0.8);
          }
          if (entity._label) {
            entity._label.disableDepthTestDistance = Number.POSITIVE_INFINITY;
            entity._label.distanceDisplayCondition = new Cesium.DistanceDisplayCondition(0, 7000);
          }
        }
    },

    toggleKml(id, url, loloading = this.loadingTerrain) {
      // console.log("toggleKml in earth-center")
      if (!loloading) {
        let viewer = this.viewer, Cesium = this.Cesium;
        let options = {
          camera : viewer.scene.camera,
          canvas : viewer.scene.canvas,
          clampToGround: true,
        };
        let kml = Cesium.KmlDataSource.load(url, options);

        viewer.dataSources.add(kml);
        kml.then(dataSource => {
          dataSource.name = id;
          this.kmlLabelAndMouse(dataSource);     
          
          // 添加kml弹框
          this.addKmlTitlePop(id, dataSource.entities.values);
        });
        return
      } else {
        console.log('-----------------------loadingTerrain');
        setTimeout(() => {
          this.toggleKml(id, url, this.loadingTerrain);
        }, 100);
      }
      
    },
    // 加载矢量图层
    async toggleTubeJson(id, name, radius) {
      /**
       * id: 图层id
       * name: 图层名称
       * radius: 管线半径
       * 统一使用带有名字的geojson数据
       */
      let viewer = window.viewer;
      if (viewer) {
        // console.log('addTubeJson', id);
        // let Cesium = this.Cesium;
        this.$post("/gisdataFileRoute/getAirline", { id }).then((res) => {
          if (res.code != 20000) {
            return;
          }
          // debugger
          // let layerUrl = res.param.jsonBody
          // this.$get(layerUrl, {headers:{Accept:'/'}}).then(res=>{
          //   debugger
          //   console.log(res)
          // })
          let data = JSON.parse(res.param.jsonBody);
          let type = data.features ? data.features[0].geometry.type : data.geometries[0].type,
            featureName = data.name || null;
          // 矢量类型为点
          if (type == "Point") {
            let imgUrl = "";
            switch (featureName) {
              case "水厂矢量":
                imgUrl = waterfactory;
                break;
              case "水池矢量":
                imgUrl = waterpool;
                break;
              case "汞站矢量":
                imgUrl = waterpump;
                break;
              case "cun":
                imgUrl = cunIcon;
                break
              case "Billboard":
                imgUrl = billboardIcon;
                break
              case "FaceRecognitionPoint":
                imgUrl = FaceRecognitionPoint;
                break
              case "FireWaterTank":
                imgUrl = FireWaterTank;
                break
              case "MountainDetectionPoint":
                imgUrl = MountainDetectionPoint;
                break
              case "MountainDetectionPoint2":
                imgUrl = MountainDetectionPoint2;
                break
              case "wangshanbafengji":
                imgUrl = wangshanbaFan;
                break
              case "datangFan":
                imgUrl = datangFan;
                break
              case "dianzhiqingFan":
                imgUrl = dianzhiqingFan;
                break
              case "jiaocheshanFan":
                imgUrl = jiaocheshanFan;
                break
              case "guodianFan":
                imgUrl = guodianFan;
                break
              case "MultifunctionalMonitoringStation":
                imgUrl = MultifunctionalMonitoringStation;
                break
              case "MonitoringStation":
                imgUrl = MonitoringStation;
                break
              case "森林可燃物归类样本":
                imgUrl = ForestFireThing;
                break
              case "森林类型样本点":
                imgUrl = ForestType;
                break
              // case "林分生物量":
              //   imgUrl = NoTypePoint;
              //   break
              case "基本因子":
                imgUrl = yangbenyinzi;
                break
              default:
                imgUrl = '';
                break;
            }
            let pointList = [];
            data.features.forEach((item) => {
              // 区分添加的点是否具有属性
              if(!item.properties){
                pointList.push(item.geometry.coordinates);
              }else{
                pointList.push({"pos":item.geometry.coordinates,"properties":item.properties})
              }
            });
            this.addPoint(id, pointList, imgUrl, "WOPoint", featureName);
          }
          // 矢量类型为线
          if (type == "MultiLineString") {
            this.pathList = [];
            data.features.forEach((item) => {
              let pointList = [];
              let list = item.geometry.coordinates[0];
              for (let i = 0; i < list.length; i++) {
                pointList.push(list[i][0], list[i][1], list[i][2]);
              }
              this.addLine(id, pointList,featureName);
            });
          }
          // this.addTubeEntities(id, data.features, name, radius || 100);

          if (type === "LineString") {
            const [
              {
                geometry: { coordinates },
              },
            ] = data.features;
            this.addLine(id, coordinates.flat()); // [[1, 2], [3,4]] => [1, 2, 3, 4];
          }

          // 矢量类型为面
          if (type === 'MultiPolygon' || type === 'Polygon') {
            // console.log("polygon:", data.features);
            if (data.features.length === 1) {
              const [{ geometry: { coordinates } }] = data.features;
              // viewer.scene.globe.depthTestAgainstTerrain = true;
              this.addPolygon(id, coordinates.flat(Infinity)); // [[1, 2], [3,4]] => [1, 2, 3, 4];
            } else {
              // 多个面的，直接绘制线框
              this.addLinesPolygon(id, data.features, featureName);
            }
          }
        });

      } else {
        setTimeout(() => {
          this.toggleTubeJson(id, name, radius);
        }, 100);
      }
    },
    /**
     * 加载矢量Json数据 
     * 
     */
    toggleVectorJson(url){
      let viewer = window.viewer;
      if (viewer) {
        this.$get(url).then((res)=>{
          if(res.code!==20000){
            return
          }else{
            let data = JSON.parse(res.param.jsonBody);
            let type = data.features[0].geometry.type,
              featureName = data.name; 
            if (type === 'MultiPolygon' || type === 'Polygon') {
              // console.log("polygon:", data.features);
              if (data.features.length === 1) {
                const [{ geometry: { coordinates } }] = data.features;
                // viewer.scene.globe.depthTestAgainstTerrain = true;
                this.addPolygon(id, coordinates.flat(Infinity)); // [[1, 2], [3,4]] => [1, 2, 3, 4];
              } else {
                // 多个面的，直接绘制线框
                this.addLinesPolygon(id, data.features);
              }
            }
          }
        })
      }
    },
    realTimeDrawLine(pointList){
      // console.log('this.viewer: ', this.viewer);
      this.viewer.entities.add({
         polyline: {
            positions: new Cesium.Cartesian3.fromDegreesArrayHeights(pointList),
            width: 1.5,
            material: Cesium.Color.fromRgba(0xffffc11c),
            // eyeOffset: new Cesium.Cartesian3(0, 0, 0), //3D偏移
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
             // clampToGround: this.active === "area" ? true : false
          },
       });
    },
    // 计算格网条数
    caculateGridNum(rect, deltaGridX, deltaGridY){
      let minX = rect[0], minY = rect[1], maxX = rect[4], maxY = rect[5];
      //console.log(rect);
      let X = (maxX - minX)/deltaGridX;
      let Y = (maxY - minY)/deltaGridY;
      let gridNum = [X, Y];
      //console.log("gridNum:",gridNum);
      return gridNum;
    },
    // addPolygon
    addPolygon(id, pointList) {
      // console.log("addploygon:", id, pointList);
      let Cesium = this.Cesium, viewer = window.viewer;
      // this.addAllEarthWithHoles();
      // return;
      // 画发光线范围
      let innerPolygon = viewer.entities.add({
        name: "RedSurface",
        polyline: {
          positions: Cesium.Cartesian3.fromDegreesArray(pointList),
          width: 3,
          material : Cesium.Color.BLUE.withAlpha(0),
          clampToGround: true,
        }
      });
      // return;
      // 画发光线小部分外围
      let minLng = 180, maxLng = -180, minLat = 90, maxLat = -90;
      for(let i=0; i<pointList.length; i+=2) {
        maxLng = pointList[i] > maxLng ? pointList[i] : maxLng;
        minLng = pointList[i] < minLng ? pointList[i] : minLng;
        
        maxLat = pointList[i+1] > maxLat ? pointList[i+1] : maxLat;
        minLat = pointList[i+1] < minLat ? pointList[i+1] : minLat;

        // if(pointList[i] > maxLng) {
        //   maxLng = pointList[i];
        // } else {
        //   minLng = pointList[i];
        // }
        // if(pointList[i+1] > maxLat) {
        //   maxLat = pointList[i+1];
        // } else {
        //   minLat = pointList[i+1];
        // }
      }
      minLng = (minLng - .9);
      minLat = (minLat - .7);
      maxLng = (maxLng + .9);
      maxLat = (maxLat + .7);
      // const outerRect = [minLng, minLat, maxLng, minLat, maxLng, maxLat, minLng, maxLat];
      //console.log(maxLat, maxLng, minLng, minLat);
      // [24, 114, 110, 22]
      //let outerPolygon4 = this.addEarthHalf(outerRect, pointList); // [0, -89, 150, -89, 150, 89, 0, 89]
      
      // 画格网
      let delta = ((maxLat-minLat)*2) / (maxLng-minLng)
      let x = Math.floor((maxLng-minLng)/4 * (50*delta)), y = Math.floor((maxLat-minLat)/4 * (50*delta));
      //console.log("deltaLng:", maxLng-minLng, maxLat-minLat);
      let deltaGridX = (maxLng-minLng)/x;
      let deltaGridY = (maxLat-minLat)/y;
        
      viewer.flyTo(innerPolygon, {
        duration: 0,
        offset: {
          heading: Cesium.Math.toRadians(0.0),
          pitch: Cesium.Math.toRadians(-90.0)
        }
      }).then(() => {
        innerPolygon.polyline.material = new Cesium.Color.fromBytes(17, 255, 241, 255);
      });
      // setTimeout(() => {
        // let rect1 = [minLng, -89, maxLng, -89, maxLng, 89, minLng, 89];
        // let rect1 = [minLng, maxLat, maxLng, maxLat, maxLng, minLat, minLng, minLat];、
        let rect1 = [minLng, minLat, maxLng, minLat, maxLng, maxLat, minLng, maxLat];

        let enti1 = this.addEarthHalf(rect1, pointList);// 黑色背景
        // let gridNum1 = this.caculateGridNum(rect1, deltaGridX, deltaGridY);
        // let outerPolygon1 = this.addEarthHalf(rect1, pointList, gridNum1[0], gridNum1[1]);// 粗格网
        // let outerPolygon11 = this.addEarthHalf(rect1, pointList, gridNum[0]*10, gridNum[1]*10);// 细格网
        
        // let rect2 = [maxLng, -89, 204, -89, 204, 89, maxLng, 89];
        // let enti2 = this.addEarthHalf(rect2);// 黑色背景
        // let gridNum2 = this.caculateGridNum(rect2, deltaGridX, deltaGridY);
        // let outerPolygon2 = this.addEarthHalf(rect2, null, gridNum2[0], gridNum2[1]);// 粗格网
        // let outerPolygon22 = this.addEarthHalf(rect2, null, gridNum[0]*10, gridNum[1]*10);// 细格网

        // let rect3 = [24, -89, minLng, -89, minLng, 89, 24, 89];
        // let enti3 = this.addEarthHalf(rect3);// 黑色背景
        // // let gridNum3 = this.caculateGridNum(rect3, deltaGridX, deltaGridY);
        // // let outerPolygon3 = this.addEarthHalf(rect3, null, gridNum3[0], gridNum3[1]);// 粗格网
        // // let outerPolygon33 = this.addEarthHalf(rect3, null, gridNum[0]*10, gridNum[1]*10);// 细格网

        // let rect4 = [204, -89, 294, -89, 294, 89, 204, 89];
        // let enti4 = this.addEarthHalf(rect4);// 黑色背景
        // let gridNum4 = this.caculateGridNum(rect4, deltaGridX, deltaGridY);
        // let outerPolygon4 = this.addEarthHalf(rect4, null, gridNum4[0], gridNum4[1]);// 粗格网
        // let outerPolygon44 = this.addEarthHalf(rect4, null, gridNum[0]*10, gridNum[1]*10);// 细格网

        // let rect5 = [294, -89, 24, -89, 24, 89, 294, 89];
        // let enti5 = this.addEarthHalf(rect5);// 黑色背景
        // let gridNum5 = this.caculateGridNum(rect5, deltaGridX, deltaGridY);
        // let outerPolygon5 = this.addEarthHalf(rect5, null, gridNum5[0], gridNum5[1]);// 粗格网
        // let outerPolygon55 = this.addEarthHalf(rect5, null, gridNum[0]*10, gridNum[1]*10);// 细格网

        this.tubeList[id] = [
          innerPolygon, 
          //黑色背景    
          enti1,
          // enti2,
          // enti3,
          // enti4,
          // enti5,
          // 粗格网
          // outerPolygon1,
          // outerPolygon2,
          // outerPolygon3,
          // outerPolygon4,
          // outerPolygon5,
          // 细格网
          // outerPolygon11,
          // outerPolygon22,
          // outerPolygon33,
          // outerPolygon44,
          // outerPolygon55,
        ];
        // setTimeout(() => {
        //   let outerPolygon11 = this.addEarthHalf(rect1, pointList, gridNum1[0]*10, gridNum1[1]*10);
        //   let outerPolygon22 = this.addEarthHalf(rect2, null, gridNum2[0]*10, gridNum2[1]*10);
        //   let outerPolygon33 = this.addEarthHalf(rect3, null, gridNum3[0]*10, gridNum3[1]*10);
        //   let outerPolygon44 = this.addEarthHalf(rect4, null, gridNum4[0]*10, gridNum4[1]*10);
        //   let outerPolygon55 = this.addEarthHalf(rect5, null, gridNum5[0]*10, gridNum5[1]*10);

        //   this.tubeList[id].push(
        //     outerPolygon11,
        //     outerPolygon22,
        //     outerPolygon33,
        //     outerPolygon44,
        //     outerPolygon55,
        //   )
        // }, 300);
      // }, 300);
      if (this.from == 'waterAffairs' || (this.from == 'monitor' && this.showLegend)) {
        this.maxlegend = 0;
        this.blockList = [];
        this.already_weathers = [];

        this.deleteGasEntities();
        this.updateLegend();
        this.getTemperatureBlock();
      }
    },
    addLinesPolygon(id, features, name=null) {
      let lineOnly=false;
      if(name.indexOf("Boundary")!==-1){
        // 添加的是边界--> 不填充
        lineOnly=true;
      }
      // 保存到 this.tubeList[id]
      this.tubeList[id] = [];
      features.forEach(item=>{
        let { properties, geometry: { coordinates } } = item;
        // if(coordinates.length > 1) { // 处理多个多边形
          coordinates.forEach(coordinate=>{
            // console.log("coordinate: ", coordinate);
            let hasHeight = false;
            if (coordinate[0].length===3 || coordinate[0][0].length===3) {
              hasHeight = true;
            }
            coordinate = coordinate.flat(Infinity);
            let lon = coordinate.filter(item=>item>100);
            let lat = coordinate.filter(item=>item>10 && item<90);
            lon = (Math.max.apply(null, lon) + Math.min.apply(null, lon)) / 2;
            lat = (Math.max.apply(null, lat) + Math.min.apply(null, lat)) / 2;
            // let coordinates = [112, 23, 112, 24];
            //TODO: 增加 添加判断是否只绘制线框
            const enti = this.addOnePolLine(lon, lat, coordinate, properties["name"] || properties["Name"] || "", hasHeight, lineOnly);
            // 将图层的属性赋值到entity上
            if( properties && !enti.properties){
              enti.properties=properties;
              enti.type="vector_polygon";
            }
            // console.log("coordinates: ", enti);
            this.tubeList[id].push(enti);
          });
      });
    },
    /**
    * WO methods
    * 点击entity显示对应属性 
    */
    showOSMLayerAttr(pickedEntity){
      if(pickedEntity._content){
        //http://124.71.65.207:8585/gisdata/森林可燃物分布/5/14/19.b3dm
        let properShowList = {};
        properShowList.children=[];
        // console.log(pickedEntity._content.url.slice(34,41))
        pickedEntity._content.url.slice(34,41) === "森林可燃物分布" ? properShowList.name = "森林可燃物" : properShowList.name = "小班";;
        
        var propertyNames = pickedEntity.getPropertyNames();
        for (var i = 0; i < propertyNames.length; ++i) {
          var propertyName = propertyNames[i];
          let propertyValue= pickedEntity.getProperty(propertyName);
          if(typeof(propertyValue)==="number" && String(propertyValue).length>12){
            propertyValue = propertyValue.toFixed(2);
            // console.log("省略小数位，",propertyName, propertyValue)
          }
          properShowList.children.push({"name":propertyName, "value":propertyValue})
          // console.log(propertyName + ": " + pickedEntity.getProperty(propertyName));
        }
        this.$emit("handle-attr-box-show");
        // 数据形式 [{name:"", value:""},,,]
        this.$emit("handle-layer-info-box", properShowList);
        return 
      }
      const nameMap={
        "cun":"村庄",
        "Billboard":"宣传牌",
        "FaceRecognitionPoint":"人脸识别监控点",
        "FireWaterTank":"消防水箱",
        "MountainDetectionPoint":"高山监控点（一期）",
        "MountainDetectionPoint2":"高山监控点（二期）",
        "wangshanbafengji":"王山坝风机",
        "datangFan":"大唐风机",
        "dianzhiqingFan":"电制氢风机",
        "jiaocheshanFan":"轿车山风机",
        "guodianFan":"国电风机",
        "MultifunctionalMonitoringStation":"多功能监测站",
        "MonitoringStation":"检查站",
        "森林可燃物归类样本":"森林可燃物归类样本",
        "森林类型样本点":"森林类型样本点",
        "林分生物量":"林分生物量样本点",
      }
      // console.log("pickedEntity",pickedEntity);
      let properties = pickedEntity.properties;
      let properShowList = {};
      properShowList.name=pickedEntity.name ? nameMap[pickedEntity.name] : properties["优势树种"]._value+"林区";
      properShowList.children=[];
      Object.keys(properties).forEach((key)=>{
        if(properties[key]._value){
          properShowList.children.push({"name":key.indexOf("_")!==-1 ? key.slice(1,key.length) : key, "value":properties[key]._value})
        }
      })
      // this.$emit("handle-attr-box-show");
      // 数据形式 [{name:"", value:""},,,]
      this.$emit("handle-layer-info-box", properShowList);
    },
    addOnePolLine(lon, lat, coordinates, text, hasHeight, lineOnly) {
      //
      const viewer = window.viewer, Cesium = this.Cesium;
      const positions = hasHeight ? Cesium.Cartesian3.fromDegreesArrayHeights(coordinates) : Cesium.Cartesian3.fromDegreesArray(coordinates);
      let enti;
      if(lineOnly){
        enti = viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(lon, lat),
          polyline: {
            positions,
            width: 1,
            material: Cesium.Color.fromBytes(17, 255, 241, 255),
            clampToGround: true
          },
          label: {
            text,
            font: "14px sans-serif",
            fillColor: Cesium.Color.fromBytes(17, 255, 241, 255),
            verticalOrigin: Cesium.VerticalOrigin.TOP,
            pixelOffset: new Cesium.Cartesian2(0, -25),
            scaleByDistance : new Cesium.NearFarScalar(40000, 1, 58000, 0),
          }
        });
      }else{
        enti = viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(lon, lat),
          polyline: {
            positions,
            width: 1,
            material: Cesium.Color.fromBytes(17, 255, 241, 255),
            clampToGround: true
          },
          polygon:{
            hierarchy: positions,
            material: Cesium.Color.RED,
          },
          label: {
            text,
            font: "14px sans-serif",
            fillColor: Cesium.Color.fromBytes(17, 255, 241, 255),
            verticalOrigin: Cesium.VerticalOrigin.TOP,
            pixelOffset: new Cesium.Cartesian2(0, -25),
            scaleByDistance : new Cesium.NearFarScalar(40000, 1, 58000, 0),
          }
        });
      }
      return enti;
    },
    /**
     * WO,通过，添加一个多边形
     * @param:pointlist ["102.85853345744563","29.559919516275087",
     * "-0.023693346422026362","102.85327161652259","29.557990054794594","-0.017089265459162662",,,]
     */
    addPolygonWO(pointlist, hasHeight=true){
      const viewer = window.viewer, Cesium = this.Cesium;
      const positions = hasHeight ? Cesium.Cartesian3.fromDegreesArrayHeights(pointlist) : Cesium.Cartesian3.fromDegreesArray(pointlist);
      const linePositions = hasHeight ? Cesium.Cartesian3.fromDegreesArrayHeights([...pointlist,pointlist[0], pointlist[1],pointlist[2]]) : Cesium.Cartesian3.fromDegreesArray([...pointlist,pointlist[0], pointlist[1],pointlist[2]]);
      let innerPolygon = viewer.entities.add({
        polyline:{
          positions:linePositions,
          width :2,
          material:Cesium.Color.GREEN.withAlpha(0.8),
        },
        polygon:{
          hierarchy: positions,
          material: Cesium.Color.GREEN.withAlpha(0.5),
          // outline:true,
          // outlineColor:Cesium.Color.RED.withAlpha(0.7),
          // outlineWidth:30,
          closeTop: false,
          closeBottom: false,
        },
      });
      return innerPolygon
    },
    removePolygon(polygon){
      const viewer = window.viewer, Cesium = this.Cesium;
      viewer.entities.remove(polygon);
    },
    /**
     * turf 算法, 返回在多边形内的点 pointsWithinPolygon,
     * @param : pointCorArray , [
          [-46.6318, -23.5523],
          [-46.6246, -23.5325],
          [-46.6062, -23.5513],
          [-46.663, -23.554],
          [-46.643, -23.557]
        ]
     * @param : 范围坐标 polygonArray, [
         [-46.653,-23.543],
         [-46.634,-23.5346],
         [-46.613,-23.543],
         [-46.614,-23.559],
         [-46.631,-23.567],
         [-46.653,-23.560],
         [-46.653,-23.543]
     ]
     */
    pointInPolygon(pointCorArray, polygonArray){
      let points = turf.points(pointCorArray);
      let searchWithin = turf.polygon([polygonArray]);
      return turf.pointsWithinPolygon(points, searchWithin);
    },
    /**
     * 判断是否包含booleanContains
     */
    booleanContains(pointArray, polygonArray) {
      let point = turf.point(pointArray);
      let polygon = turf.polygon([polygonArray]);
      return turf.booleanContains(polygon, point);
    },
    /**
     * 删除多边形实体
     */
    removePolygonWO(){
      
    },
    /**
     * winter-olympic, 定位到火灾或烟雾的粒子特效位置
     */
    flyToParticleSystem(position){
      window.viewer.camera.flyTo({
        destination: this.Cesium.Cartesian3.fromDegrees(
          position[0],
          position[1],
          position[2] || 800
        ), //摄像机的最终位置
        // orientation : {
        //     heading : Cesium.Math.toRadians(180.0),
        //     pitch : Cesium.Math.toRadians(0.0),
        //     roll : 0.0
        // }, // 摄像机的姿态
        duration: 0,
      });
    },
    addEarthHalf(list, holesList=null, x=null, y=null) {
      const viewer = window.viewer, Cesium = this.Cesium;
      let mater = Cesium.Color.fromBytes(0, 0, 0, 0.6*255);
      if (x && y) {
        mater = new Cesium.GridMaterialProperty({
          color : Cesium.Color.fromBytes(17, 255, 241, 0.1*255),
          // color : Cesium.Color.fromBytes(0, 0, 0, 0.6*255),
          cellAlpha : 0.2,
          lineCount : new Cesium.Cartesian2(x, y),
          lineThickness : new Cesium.Cartesian2(1, 1)          
        });
      } 
      // console.log("mater: ", mater);
      let blackPolygon = viewer.entities.add({
        // name: "blackSurface",
        polygon: {
          hierarchy: {
            positions: Cesium.Cartesian3.fromDegreesArray(list),
            holes: holesList ? [{ positions: Cesium.Cartesian3.fromDegreesArray(holesList) }] : undefined
          },
          // extrudedHeight: new Cesium.CallbackProperty(() => {
          //   return viewer.scene.mode == 3 ? undefined : 0
          // }),
          outline: true,
          outlineColor: Cesium.Color.BLACK.withAlpha(0.7),
          material: mater,
          // arcType: Cesium.ArcType.RHUMB,
        }
      });
      if (x && y) {
        blackPolygon.polygon.scaleByDistance = new Cesium.NearFarScalar(10000, 1, 10001, 0);
      }
      return blackPolygon;
    },
    addAllEarthWithHoles(list, holesList) {
      var polygonWithHole = new Cesium.PolygonGeometry({
        polygonHierarchy : new Cesium.PolygonHierarchy(
          Cesium.Cartesian3.fromDegreesArray([
            // -180.0, -90.0,
            // 180.0, -90.0,
            // 180.0, 90.0,
            // -180.0, 90.0
            -179.0, -89.0,
            179.0, -89.0,
            179.0, 89.0,
            -179.0, 89.0
          ]),
          [new Cesium.PolygonHierarchy(
            Cesium.Cartesian3.fromDegreesArray([
              // 100.0, 31.0,
              // 100.0, 39.0,
              // 130.0, 39.0,
              // 130.0, 31.0
              -107.0, 31.0,
              -107.0, 39.0,
              -97.0, 39.0,
              -97.0, 31.0
            ])
          )]
        ),
        vertexFormat: Cesium.EllipsoidSurfaceAppearance.VERTEX_FORMAT
      });
      var geometry = Cesium.PolygonGeometry.createGeometry(polygonWithHole);
      window.viewer.scene.primitives.add(
        new Cesium.Primitive({
          geometryInstances: new Cesium.GeometryInstance({
            geometry
          }),
          appearance: new Cesium.EllipsoidSurfaceAppearance({
            aboveGround: false,
          }),
          show: true,
        })
      );
    },
    addPoint(id, pointList, imgUrl, type=null, name=null) {
      let Cesium = this.Cesium,
        viewer = window.viewer;
      this.pointCollection =  this.viewer.scene.primitives.add(new Cesium.PointPrimitiveCollection());
      let entitiesList = [];
      for (let i = 0; i < pointList.length; i++) {
        if(pointList[i].length){
          // 不添加点的属性
          let point = viewer.entities.add({
            position: new Cesium.Cartesian3.fromDegrees(
              pointList[i][0],
              pointList[i][1],
              1,
            ),
            billboard: {
              image: imgUrl,
              scale: 1,
              pixelOffset: new Cesium.Cartesian2(0, 0),
              eyeOffset: new Cesium.Cartesian3(0, 0, -100),
              scaleByDistance: new Cesium.NearFarScalar(1000, 1, 50000, 0.5),
              disableDepthTestDistance:Number.POSITIVE_INFINITY,
            },
            name:name,
          });
          entitiesList.push(point);
        }else{
          let point;
          // 添加点的属性
          if(imgUrl){
            point = viewer.entities.add({
              position: new Cesium.Cartesian3.fromDegrees(
                pointList[i].pos[0],
                pointList[i].pos[1],
                1
              ),
              billboard: {
                image: imgUrl,
                scale: 1,
                pixelOffset: new Cesium.Cartesian2(0, 0),
                eyeOffset: new Cesium.Cartesian3(0, 0, -100),
                scaleByDistance: new Cesium.NearFarScalar(1000, 1, 50000, 0.5),
                disableDepthTestDistance:Number.POSITIVE_INFINITY,
              },
              properties:pointList[i].properties,
              name:name,
              type:type,
            });
          }else{
            // 使用 primitive 绘制 大量点
            this.pointCollection.add({
            position:new Cesium.Cartesian3.fromDegrees(pointList[i].pos[0],pointList[i].pos[1],1),
            pixelSize: 3,
            // id:key,
            color:Cesium.Color.RED,
            disableDepthTestDistance: 500,
            // pixelOffset: new Cartesian2(0, 30),
            // distanceDisplayCondition : new DistanceDisplayCondition(0,3000),
            })

            // point = viewer.entities.add({
            //   position: new Cesium.Cartesian3.fromDegrees(
            //     pointList[i].pos[0],
            //     pointList[i].pos[1],
            //     1
            //   ),
            //   point:{
            //     color:Cesium.Color.RED,
            //     pixelSize:3,
            //   }, 
            //   properties:pointList[i].properties,
            //   name:name,
            //   type:type,
            // });
          }
          entitiesList.push(point);
        }
        
      }
      this.tubeList[id] = entitiesList;
      this.refreshPoint(entitiesList);
      // viewer.flyTo(entitiesList)
      // console.log('addPoint', this.tubeList);
    },
    delentities(id, type) {
      let Cesium = this.Cesium,
        viewer = window.viewer;
      if (type == 0) {
        if (this.store[id]) {
          viewer.imageryLayers.remove(this.store[id]);
          this.store[id] = null;
        }
      } else if (type == 1) {
        this.haveTerrain = false;
        // viewer.scene.terrainProvider = new Cesium.EllipsoidTerrainProvider({})
        let terrainProvider = new Cesium.EllipsoidTerrainProvider({});
        viewer.scene.terrainProvider = terrainProvider;
        this.terrainProvider = null;
        for (let key in this.tubeList) {
          let entitiesList = this.tubeList[key];
          if (entitiesList[0].billboard) {
            this.refreshPoint(entitiesList);
          }
        }
      } else if (type == 2) {
        if (this.stores[id]) {
          // 移除模型时，开启地球的深度监测
          this.viewer.scene.globe.depthTestAgainstTerrain = true; //开启深度检测
          this.stores[id] = this.stores[id] && this.stores[id].destroy();
          this.stores[id] = null;
        }
      } else if (type == 3) {
        this.removeAir(id);
      } else if (type == 4) {
        this.removeTubeEntities(id);
      }
    },
    /**
     * 清除 primitive
     */
    removePrimitive(){
      if(this.pointCollection){
        this.pointCollection.removeAll();
      }
    },
    addTubeEntities(id, allrecord, name, rad) {
      let Cesium = this.Cesium,
        viewer = window.viewer;
      // console.log('addTubeEntities', allrecord, name, rad);
      // 解析管线json，加载成需要的数据
      let record = allrecord[Math.floor(allrecord.length / 2)],
        allcoords = [];
      let prop = record.properties,
        coords = record.geometry.coordinates;
      // console.log("prop:", prop);
      allrecord.forEach((record) => {
        // console.log('all record ', record);
        switch (record.geometry.type) {
          case "MultiLineString":
            record.geometry.coordinates[0].forEach((item) => {
              allcoords.push(item[0], item[1]);
            });
            break;
          case "Point":
            allcoords.push(
              record.geometry.coordinates[0],
              record.geometry.coordinates[1]
            );
          default:
            break;
        }
      });
      // console.log("allcoords:", allcoords);

      let spositions = [];
      for (let i = 0; i < 360; i += 0.1) {
        let radians = Cesium.Math.toRadians(i),
          x = rad * Math.cos(radians),
          y = rad * Math.sin(radians);
        spositions.push(new Cesium.Cartesian2(x, y));
        // positions.push(new Cesium.Cartesian2(x,y));
      }
      // console.log('spositions', spositions);

      let enti = viewer.entities.add({
        // id: `tube,${name}`,
        polylineVolume: {
          // id: `tube,${name}`,
          positions: Cesium.Cartesian3.fromDegreesArray(allcoords),
          shape: spositions,
          material: Cesium.Color.DARKGOLDENROD,
          cornerType: Cesium.CornerType.MITERED,
          // fill: false,
          outline: true,
          outlineColor: Cesium.Color.SADDLEBROWN,
          outlineWidth: 10,
        },
        // position: Cesium.Cartesian3.fromDegrees(allcoords[0], allcoords[1], 500),
        // point: {
        //   show: false,
        // },
        // label: {
        //   text: name || "暂无",
        //   font : '14pt Source Han Sans CN',    //字体样式

        //   fillColor: Cesium.Color.fromCssColorString("#f0b71f"),        //字体颜色 #4dfff0
        //   outlineColor: Cesium.Color.fromCssColorString("#000"),
        //   outlineWidth: 2,

        //   style: this.Cesium.LabelStyle.FILL_AND_OUTLINE,
        //         verticalOrigin: Cesium.VerticalOrigin.TOP,
        //   pixelOffset: new Cesium.Cartesian2(0, 2),
        //   scaleByDistance : new Cesium.NearFarScalar(3e5, 0, 58200, 1)
        // }
      });
      this.tubeList[id] = enti;
      // console.log('tuneList', this.tubeList);
    },
    removeTubeEntities(id) {
      if (this.tubeList[id]) {
        this.tubeList[id].forEach((item) => {
          window.viewer.entities.remove(item);
        });
        this.tubeList[id] = null;
      } else {
        let vdatas = window.viewer.dataSources;
        for(let i = 0; i < vdatas.length; i++) {
          let data = vdatas.get(i);
          if(data.name === id) {
            window.viewer.dataSources.remove(data);
          }
        }
      }
      this.titleList = this.titleList.filter(item => {
        return item.key !== id
      })
    },
    //根据地形刷新点高度使其贴地
    refreshPoint(entitiesList) {
      // console.log('refreshPoint', this.haveTerrain, entitiesList);
      let Cesium = this.Cesium,
        Cartographic = this.Cesium.Cartographic;
      let cartPoints = [];
      entitiesList.forEach((item) => {
        if(item){
          let cart3Point = item.position._value;
          let cartPoint = Cartographic.fromCartesian(cart3Point);
          cartPoints.push(cartPoint);
        }
      });
      // console.log('cartPoint', cartPoints);
      if (this.haveTerrain) {
        // 地形加载，刷新高度
        Cesium.sampleTerrainMostDetailed(this.terrainProvider, cartPoints).then(
          (updatedCartographics) => {
            let newPositions = [];
            for (let i = 0; i < updatedCartographics.length; i++) {
              let cartographic = updatedCartographics[i];
              // console.log(cartographic);
              let cart3Point = Cesium.Cartesian3.fromRadians(
                cartographic.longitude,
                cartographic.latitude,
                cartographic.height
              );
              newPositions.push(cart3Point);
            }
            // console.log('newPositions', newPositions);
            newPositions.forEach((position, index) => {
              entitiesList[index].position._value = position;
              // console.log('newPositions  ', index);
            });
          }
        );
      } else {
        // 地形未加载，高度重置为0
        let promise = new Promise((resolve) => {
          let newPositions = [];
          cartPoints.forEach((cartPoint) => {
            cartPoint.height = 0;
            newPositions.push(Cartographic.toCartesian(cartPoint));
          });
          newPositions.forEach((position, index) => {
            entitiesList[index].position._value = position;
            // console.log('newPositions  ', index);
          });
        });
      }
    },

    // 视频轨迹相关
    // 画出航线和飞机
    drawDroneLine({ id, posList, trackDrone, flyTo = false }) {
      // console.log("添加视频轨迹");
      let Cesium = this.Cesium, viewer = this.viewer;
      if (trackDrone !== undefined) {
        this.trackDrone = trackDrone;
      }
      this.stopFlyAndRemove();
      if(posList && posList.length) {
        posList = posList.reduce((result, item) => {
          let last = result[result.length-1];
          if(last.lon !== item.lon || last.lat !== item.lat) {
            result.push(item);
          }
          return result;
        }, [posList[0]]);

        // let duration = posList[posList.length-1].relativeTime;
        let duration = posList.length;

        let start = Cesium.JulianDate.fromDate(new Date());
        let stop = Cesium.JulianDate.addSeconds(start, duration, new Cesium.JulianDate());

        let trackWithTime = new Cesium.SampledPositionProperty();
        for (let i = 0; i < posList.length; i++) {
          // let time = Cesium.JulianDate.addSeconds(start, posList[i].relativeTime, new Cesium.JulianDate());
          let time = Cesium.JulianDate.addSeconds(start, i, new Cesium.JulianDate());
          let position = Cesium.Cartesian3.fromDegrees(posList[i].lon, posList[i].lat, posList[i].height);
          trackWithTime.addSample(time, position);
        }

        // let color = this.$store.state.themes == 'blue' ? new Cesium.Color.fromCssColorString('#1cc1ff') : new Cesium.Color.fromCssColorString('#11FFF1');
        let entity = viewer.entities.add({
          availability : new Cesium.TimeIntervalCollection([new Cesium.TimeInterval({
            start : start,
            stop : stop
          })]),
          position : trackWithTime,
          // orientation : new Cesium.VelocityOrientationProperty(trackWithTime),

          // model : {
          //     uri : './model/drone.glb',
              // uri : 'http://123.206.104.110:8086/gisdataDisk/model/drone/drone.glb',
          //     minimumPixelSize : 128
          // },
          model: {
            uri: `http://123.206.104.110:8086/gisdataDisk/model/drone/drone.glb`,
            // disableDepthTestDistance : Number.POSITIVE_INFINITY,
            // eyeOffset:new Cesium.Cartesian3(0,0,-100),
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 10000),
            shadows: Cesium.ShadowMode.DISABLE, //无阴影
            minimumPixelSize : 60,
          },
          // box: {
          //   dimensions: new Cesium.Cartesian3(20,20,20),
          //   material: Cesium.Color.RED
          // },
          path : {
            resolution : 1,
            material : new Cesium.PolylineGlowMaterialProperty({
              glowPower : 0.1,
              color : Cesium.Color.YELLOW
              // color: color
            }),
            width : 10
          }
        });
        
        flyTo && this.viewer.flyTo(entity, {
          offset: {
            heading: Cesium.Math.toRadians(0.0),
            pitch: Cesium.Math.toRadians(-30.0),
            range: 800,
          },
          duration: 0,
        })

        viewer.clock.startTime = start.clone();
        viewer.clock.stopTime = stop.clone();
        viewer.clock.currentTime = start.clone();
        viewer.clock.shouldAnimate = false;
        viewer.clock.clockRange = Cesium.ClockRange.CLAMPED;

        if (id) {
          this.droneEntityList[id] = entity;
        } else {
          this.droneEntityList[0] = entity;
        }
      }
    },
    //视频暂停
    handleOnVideoPause() {
      let viewer = this.viewer;
      viewer.clock.shouldAnimate = false;
      viewer.trackedEntity = undefined;
      this.videoPaused = true;
    },
    //视频播放
    handleOnVideoPalay({ id }) {
      let viewer = this.viewer;
      viewer.clock.shouldAnimate = true;
      if (this.trackDrone) {
        viewer.trackedEntity = this.droneEntityList[id] || this.droneEntityList[0];
      }
      this.videoPaused = false;
    },
    //进度条响应
    handleOnVideoUpdate(currentTime) {
      let viewer = this.viewer, Cesium = this.Cesium;
      if(this.videoPaused) {
        viewer.clock.shouldAnimate = false;
        viewer.trackedEntity = undefined;
      } else {
        viewer.clock.currentTime = Cesium.JulianDate.addSeconds(viewer.clock.startTime, currentTime, new Cesium.JulianDate());
      }
    },
    // 移除轨迹
    stopFlyAndRemove (id = 0) {
      let viewer = this.viewer;
      // console.log('stopFlyAndRemove', id, this.droneEntityList, this.droneEntityList[id]);
      if(this.droneEntityList[id]) {
        viewer.entities.remove(this.droneEntityList[id]);
        this.droneEntityList[id] = null;
        if(viewer.trackedEntity) {
          viewer.clock.shouldAnimate = false;
          viewer.trackedEntity = null;
        }
      }
    },
    // 处理视频事件
    handleVideoEvent(params) {
      let { type } = params;
      if(type === "pause") {
        // console.log("在此处执行视频暂停的关联事件");
        this.handleOnVideoPause();
        return;
      }
      if(type === "play") {
        this.handleOnVideoPalay(params);
        return;
      }
      if(type === "close") {
        this.showVideo = false;
        this.stopFlyAndRemove();
        // console.log("在此处执行视频关闭的关联事件");
        this.handleFullscreen(false);
        return;
      }
      if(type === "update") {
        // console.log("在此处执行视频进度条的关联事件");
        this.handleOnVideoUpdate(params.currentTime);
        return;
      }
    },
    // 视频全屏切换
    handleFullscreen(isFullscreen, id) {
      console.log(isFullscreen, id);
      this.isFullscreen = isFullscreen;

      let videoMap = document.getElementById(id);
      console.log(videoMap);
      if (this.isFullscreen) {
        if (videoMap.requestFullscreen) {
          videoMap.requestFullscreen();
        } else if (videoMap.webkitRequestFullScreen) {
          videoMap.webkitRequestFullScreen();
        } else if (videoMap.mozRequestFullScreen) {
          videoMap.mozRequestFullScreen();
        } else if (videoMap.msRequestFullscreen) {
          videoMap.msRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.webkitCancelFullScreen) {
          document.webkitCancelFullScreen();
        } else if (document.mozCancelFullScreen) {
          document.mozCancelFullScreen();
        } else if (document.msExitFullscreen) {
          document.msExitFullscreen();
        }
      }
    },

  
    // 圆扩散
    showCircleScan({ lng = 113.302885, lat = 23.148258, radius = 500, color = { r: 0, g: 1, b: 0, a: 1 }, duration = 3000, transform = true, gradient = 10, circleNum = 1 }) {
        let viewer = this.viewer, Cesium = this.Cesium;
        if (!viewer) {
          return;
        }
        // viewer.scene.globe.depthTestAgainstTerrain = true; //开启深度检测
        let cartographicCenter = new Cesium.Cartographic(Cesium.Math.toRadians(lng), Cesium.Math.toRadians(lat));
        let scanColor = new Cesium.Color(color.r, color.g, color.b, color.a);
        let scanPostStageList = [];
        for (let i = 1; i <= circleNum; i++) {
          setTimeout(() => {
            let newRadius = radius;
            if (!transform) {
              newRadius = (i/circleNum*radius).toFixed(0);
            }
            let scanPostStage = this.addCircleScanPostStage(this.viewer, cartographicCenter, newRadius, scanColor, duration, transform, gradient);
            viewer.scene.postProcessStages.add(scanPostStage);
            scanPostStageList.push(scanPostStage);
          }, (i/circleNum*duration));
        }
        return scanPostStageList
    },

    // 雷达扫描
    showRadarScan({ lng = 113.302885, lat = 23.148258, radius = 500, color = { r: 0, g: 1, b: 0, a: 1 }, duration = 3000 }) {
        let viewer = this.viewer, Cesium = this.Cesium;
        // viewer.scene.globe.depthTestAgainstTerrain = true; //开启深度检测
        let cartographicCenter = new Cesium.Cartographic(Cesium.Math.toRadians(lng), Cesium.Math.toRadians(lat), 10);
        // let scanColor = new Cesium.Color(1.0, 0.0, 0.0, 1);
        let scanColor = new Cesium.Color(color.r, color.g, color.b, color.a);

        let scanPostStage = this.addRadarScanPostStage(this.viewer, cartographicCenter, radius, scanColor, duration);
        viewer.scene.postProcessStages.add(scanPostStage);
        return scanPostStage
    },

    /*
      添加扩散效果扫描线
      viewer
      cartographicCenter 扫描中心
      radius  半径 米
      scanColor 扫描颜色
      duration 持续时间 毫秒
      transform 动画效果 true开启 false 关闭
      gradient 渐变效果
    */
    addCircleScanPostStage(viewer, cartographicCenter, maxRadius, scanColor, duration, transform, gradient) {
        let Cesium = this.Cesium;
        let _Cartesian3Center = Cesium.Cartographic.toCartesian(cartographicCenter);
        let _Cartesian4Center = new Cesium.Cartesian4(_Cartesian3Center.x, _Cartesian3Center.y, _Cartesian3Center.z, 1);

        let _CartograhpicCenter1 = new Cesium.Cartographic(cartographicCenter.longitude, cartographicCenter.latitude, cartographicCenter.height + 500);
        let _Cartesian3Center1 = Cesium.Cartographic.toCartesian(_CartograhpicCenter1);
        let _Cartesian4Center1 = new Cesium.Cartesian4(_Cartesian3Center1.x, _Cartesian3Center1.y, _Cartesian3Center1.z, 1);

        let _time = (new Date()).getTime();

        let _scratchCartesian4Center = new Cesium.Cartesian4();
        let _scratchCartesian4Center1 = new Cesium.Cartesian4();
        let _scratchCartesian3Normal = new Cesium.Cartesian3();


        let ScanPostStage = new Cesium.PostProcessStage({
            fragmentShader: this.getScanSegmentShader(),
            uniforms: {
                u_scanCenterEC: function () {
                    let temp = Cesium.Matrix4.multiplyByVector(viewer.camera._viewMatrix, _Cartesian4Center, _scratchCartesian4Center);
                    return temp;
                },
                u_scanPlaneNormalEC: function () {
                    let temp = Cesium.Matrix4.multiplyByVector(viewer.camera._viewMatrix, _Cartesian4Center, _scratchCartesian4Center);
                    let temp1 = Cesium.Matrix4.multiplyByVector(viewer.camera._viewMatrix, _Cartesian4Center1, _scratchCartesian4Center1);

                    _scratchCartesian3Normal.x = temp1.x - temp.x;
                    _scratchCartesian3Normal.y = temp1.y - temp.y;
                    _scratchCartesian3Normal.z = temp1.z - temp.z;

                    Cesium.Cartesian3.normalize(_scratchCartesian3Normal, _scratchCartesian3Normal);

                    return _scratchCartesian3Normal;
                },
                u_radius: function () {
                    return transform ? maxRadius * (((new Date()).getTime() - _time) % duration) / duration : maxRadius;
                },
                u_gradient: gradient,
                u_scanColor: scanColor
            },
        });

        return ScanPostStage;
    },

    //扩散效果Shader
    getScanSegmentShader() {
        const scanSegmentShader = "\n\
                  uniform sampler2D colorTexture;\n\
                  uniform sampler2D depthTexture;\n\
                  varying vec2 v_textureCoordinates;\n\
                  uniform vec4 u_scanCenterEC;\n\
                  uniform vec3 u_scanPlaneNormalEC;\n\
                  uniform float u_radius;\n\
                  uniform float u_gradient;\n\
                  uniform vec4 u_scanColor;\n\
                  \n\
                  vec4 toEye(in vec2 uv,in float depth)\n\
                  {\n\
                              vec2 xy = vec2((uv.x * 2.0 - 1.0),(uv.y * 2.0 - 1.0));\n\
                              vec4 posIncamera = czm_inverseProjection * vec4(xy,depth,1.0);\n\
                              posIncamera = posIncamera/posIncamera.w;\n\
                              return posIncamera;\n\
                  }\n\
                  \n\
                  vec3 pointProjectOnPlane(in vec3 planeNormal,in vec3 planeOrigin,in vec3 point)\n\
                  {\n\
                              vec3 v01 = point - planeOrigin;\n\
                              float d = dot(planeNormal,v01);\n\
                              return (point-planeNormal * d);\n\
                  }\n\
                  float getDepth(in vec4 depth)\n\
                  {\n\
                              float z_window = czm_unpackDepth(depth);\n\
                              z_window = czm_reverseLogDepth(z_window);\n\
                              float n_range = czm_depthRange.near;\n\
                              float f_range = czm_depthRange.far;\n\
                              return (2.0 * z_window - n_range - f_range)/(f_range-n_range);\n\
                  } \n\
                  void main()\n\
                  {\n\
                              gl_FragColor = texture2D(colorTexture,v_textureCoordinates);\n\
                              float depth = getDepth(texture2D(depthTexture,v_textureCoordinates));\n\
                              vec4 viewPos = toEye(v_textureCoordinates,depth);\n\
                              vec3 prjOnPlane = pointProjectOnPlane(u_scanPlaneNormalEC.xyz,u_scanCenterEC.xyz,viewPos.xyz);\n\
                              float dis = length(prjOnPlane.xyz - u_scanCenterEC.xyz);\n\
                              if(dis<u_radius)\n\
                              {\n\
                                  float f = 1.0-abs(u_radius - dis )/ u_radius;\n\
                                  f = pow(f, u_gradient);\n\
                                  gl_FragColor = mix(gl_FragColor,u_scanColor,f);\n\
                              }\n\
                  } \n\ ";
        return scanSegmentShader;
    },

    /*
      添加雷达扫描线
      viewer
      cartographicCenter 扫描中心
      radius  半径 米
      scanColor 扫描颜色
      duration 持续时间 毫秒
    */
    addRadarScanPostStage (viewer, cartographicCenter, radius, scanColor, duration) {
        let Cesium = this.Cesium;
        let _Cartesian3Center = Cesium.Cartographic.toCartesian(cartographicCenter);
        let _Cartesian4Center = new Cesium.Cartesian4(_Cartesian3Center.x, _Cartesian3Center.y, _Cartesian3Center.z, 1);

        let _CartographicCenter1 = new Cesium.Cartographic(cartographicCenter.longitude, cartographicCenter.latitude, cartographicCenter.height + 500);
        let _Cartesian3Center1 = Cesium.Cartographic.toCartesian(_CartographicCenter1);
        let _Cartesian4Center1 = new Cesium.Cartesian4(_Cartesian3Center1.x, _Cartesian3Center1.y, _Cartesian3Center1.z, 1);

        let _CartographicCenter2 = new Cesium.Cartographic(cartographicCenter.longitude + Cesium.Math.toRadians(0.001), cartographicCenter.latitude, cartographicCenter.height);
        let _Cartesian3Center2 = Cesium.Cartographic.toCartesian(_CartographicCenter2);
        let _Cartesian4Center2 = new Cesium.Cartesian4(_Cartesian3Center2.x, _Cartesian3Center2.y, _Cartesian3Center2.z, 1);
        let _RotateQ = new Cesium.Quaternion();
        let _RotateM = new Cesium.Matrix3();

        let _time = (new Date()).getTime();

        let _scratchCartesian4Center = new Cesium.Cartesian4();
        let _scratchCartesian4Center1 = new Cesium.Cartesian4();
        let _scratchCartesian4Center2 = new Cesium.Cartesian4();
        let _scratchCartesian3Normal = new Cesium.Cartesian3();
        let _scratchCartesian3Normal1 = new Cesium.Cartesian3();

        let ScanPostStage = new Cesium.PostProcessStage({
            fragmentShader: this.getRadarScanShader(),
            uniforms: {
                u_scanCenterEC: function () {
                    return Cesium.Matrix4.multiplyByVector(viewer.camera._viewMatrix, _Cartesian4Center, _scratchCartesian4Center);
                },
                u_scanPlaneNormalEC: function () {
                    let temp = Cesium.Matrix4.multiplyByVector(viewer.camera._viewMatrix, _Cartesian4Center, _scratchCartesian4Center);
                    let temp1 = Cesium.Matrix4.multiplyByVector(viewer.camera._viewMatrix, _Cartesian4Center1, _scratchCartesian4Center1);
                    _scratchCartesian3Normal.x = temp1.x - temp.x;
                    _scratchCartesian3Normal.y = temp1.y - temp.y;
                    _scratchCartesian3Normal.z = temp1.z - temp.z;

                    Cesium.Cartesian3.normalize(_scratchCartesian3Normal, _scratchCartesian3Normal);
                    return _scratchCartesian3Normal;
                },
                u_radius: radius,
                u_scanLineNormalEC: function () {
                    let temp = Cesium.Matrix4.multiplyByVector(viewer.camera._viewMatrix, _Cartesian4Center, _scratchCartesian4Center);
                    let temp1 = Cesium.Matrix4.multiplyByVector(viewer.camera._viewMatrix, _Cartesian4Center1, _scratchCartesian4Center1);
                    let temp2 = Cesium.Matrix4.multiplyByVector(viewer.camera._viewMatrix, _Cartesian4Center2, _scratchCartesian4Center2);

                    _scratchCartesian3Normal.x = temp1.x - temp.x;
                    _scratchCartesian3Normal.y = temp1.y - temp.y;
                    _scratchCartesian3Normal.z = temp1.z - temp.z;

                    Cesium.Cartesian3.normalize(_scratchCartesian3Normal, _scratchCartesian3Normal);

                    _scratchCartesian3Normal1.x = temp2.x - temp.x;
                    _scratchCartesian3Normal1.y = temp2.y - temp.y;
                    _scratchCartesian3Normal1.z = temp2.z - temp.z;

                    let tempTime = (((new Date()).getTime() - _time) % duration) / duration;
                    Cesium.Quaternion.fromAxisAngle(_scratchCartesian3Normal, tempTime * Cesium.Math.PI * 2, _RotateQ);
                    Cesium.Matrix3.fromQuaternion(_RotateQ, _RotateM);
                    Cesium.Matrix3.multiplyByVector(_RotateM, _scratchCartesian3Normal1, _scratchCartesian3Normal1);
                    Cesium.Cartesian3.normalize(_scratchCartesian3Normal1, _scratchCartesian3Normal1);
                    return _scratchCartesian3Normal1;
                },
                u_scanColor: scanColor
            },
        });
        return ScanPostStage;
    },

    //雷达扫描线效果Shader
    getRadarScanShader() {
        const scanSegmentShader =
            "uniform sampler2D colorTexture;\n" +
            "uniform sampler2D depthTexture;\n" +
            "varying vec2 v_textureCoordinates;\n" +
            "uniform vec4 u_scanCenterEC;\n" +
            "uniform vec3 u_scanPlaneNormalEC;\n" +
            "uniform vec3 u_scanLineNormalEC;\n" +
            "uniform float u_radius;\n" +
            "uniform vec4 u_scanColor;\n" +

            "vec4 toEye(in vec2 uv, in float depth)\n" +
            " {\n" +
            " vec2 xy = vec2((uv.x * 2.0 - 1.0),(uv.y * 2.0 - 1.0));\n" +
            " vec4 posInCamera =czm_inverseProjection * vec4(xy, depth, 1.0);\n" +
            " posInCamera =posInCamera / posInCamera.w;\n" +
            " return posInCamera;\n" +
            " }\n" +

            "bool isPointOnLineRight(in vec3 ptOnLine, in vec3 lineNormal, in vec3 testPt)\n" +
            "{\n" +
            "vec3 v01 = testPt - ptOnLine;\n" +
            "normalize(v01);\n" +
            "vec3 temp = cross(v01, lineNormal);\n" +
            "float d = dot(temp, u_scanPlaneNormalEC);\n" +
            "return d > 0.5;\n" +
            "}\n" +

            "vec3 pointProjectOnPlane(in vec3 planeNormal, in vec3 planeOrigin, in vec3 point)\n" +
            "{\n" +
            "vec3 v01 = point -planeOrigin;\n" +
            "float d = dot(planeNormal, v01) ;\n" +
            "return (point - planeNormal * d);\n" +
            "}\n" +

            "float distancePointToLine(in vec3 ptOnLine, in vec3 lineNormal, in vec3 testPt)\n" +
            "{\n" +
            "vec3 tempPt = pointProjectOnPlane(lineNormal, ptOnLine, testPt);\n" +
            "return length(tempPt - ptOnLine);\n" +
            "}\n" +

            "float getDepth(in vec4 depth)\n" +
            "{\n" +
            "float z_window = czm_unpackDepth(depth);\n" +
            "z_window = czm_reverseLogDepth(z_window);\n" +
            "float n_range = czm_depthRange.near;\n" +
            "float f_range = czm_depthRange.far;\n" +
            "return (2.0 * z_window - n_range - f_range) / (f_range - n_range);\n" +
            "}\n" +

            "void main()\n" +
            "{\n" +
            "gl_FragColor = texture2D(colorTexture, v_textureCoordinates);\n" +
            "float depth = getDepth( texture2D(depthTexture, v_textureCoordinates));\n" +
            "vec4 viewPos = toEye(v_textureCoordinates, depth);\n" +
            "vec3 prjOnPlane = pointProjectOnPlane(u_scanPlaneNormalEC.xyz, u_scanCenterEC.xyz, viewPos.xyz);\n" +
            "float dis = length(prjOnPlane.xyz - u_scanCenterEC.xyz);\n" +
            "float twou_radius = u_radius * 2.0;\n" +
            "if(dis < u_radius)\n" +
            "{\n" +
            "float f0 = 1.0 -abs(u_radius - dis) / u_radius;\n" +
            "f0 = pow(f0, 40.0);\n" +
            "vec3 lineEndPt = vec3(u_scanCenterEC.xyz) + u_scanLineNormalEC * u_radius;\n" +
            "float f = 0.0;\n" +
            "if(isPointOnLineRight(u_scanCenterEC.xyz, u_scanLineNormalEC.xyz, prjOnPlane.xyz))\n" +
            "{\n" +
            "float dis1= length(prjOnPlane.xyz - lineEndPt);\n" +
            "f = abs(twou_radius -dis1) / twou_radius;\n" +
            "f = pow(f, 3.0);\n" +
            "}\n" +
            "gl_FragColor = mix(gl_FragColor, u_scanColor, f + f0);\n" +
            "}\n" +
            "}\n";
        return scanSegmentShader;
    },
  
    // 热力图
    updateCesiumHeatMap({ id = 0, bounds, data }) {
      if (!data.length) return;
      let viewer = this.viewer, heatmap = this.gasListStroe[id] && this.gasListStroe[id].heatmap || null;
      if (!heatmap) {
        // 初始化CesiumHeatmap
        let value = this.maxlegend/this.maxTempretureValue;
        // console.log('-------------', value, this.maxlegend, this.maxTempretureValue);
        let gradient = {
          .01: "blue",
        }
        if (value < 1) {
          let value1 = (value/4).toFixed(2);
          let value2 = (value/2).toFixed(2);
          let value3 = (value*3/4).toFixed(2);
          gradient[value1] = "cyan";
          gradient[value2] = "green";
          gradient[value3] = "yellow";
          gradient[value] = "red";
        } else {
          gradient = {
            .01: "blue",
            0.25: "cyan",
            0.50: "green",
            0.75: "yellow",
            0.99: "red",
          }
          // data = data.filter(item => {
          //   console.log(item.value*this.maxlegend/this.maxTempretureValue, this.maxTempretureValue);
          //   return item.value*this.maxlegend/this.maxTempretureValue < this.maxTempretureValue
          // })
          data.forEach(item => {
            item.value = item.value*this.maxTempretureValue/this.maxlegend
          })
        }
        // console.log('gradient', gradient, data);
        heatmap = CesiumHeatmap.create(
          viewer, // 视图层
          bounds, // 矩形坐标
          {
            backgroundColor: "rgba(0,0,0,0)",
            radius: 100,
            maxOpacity: .6,
            minOpacity: .4,
            blur: 1,
            gradient: gradient,
            // gradient: {
            //   .01: "blue",
            //   0.25: "cyan",
            //   0.50: "green",
            //   0.75: "yellow",
            //   0.99: "red",
            // }
          }
        );
      }
      // 添加数据 最小值，最大值，数据集
      heatmap.setWGS84Data(0, 100, data);
      this.gasListStroe[id].heatmap = heatmap;
      console.log(this.gasListStroe[id]);
      
      let rectangle = new Cesium.Rectangle.fromDegrees(bounds.west, bounds.south, bounds.east, bounds.north);
      this.viewer.camera.flyTo({
          destination: rectangle,
          duration: 0
      });
    },
    // 更新机巢图标
    updateNestData(nestList) {
      // console.log("nestlist:", nestList.length);
      let _this = this;
      function haveNest(nest) {
        let index = -1;
        for (let i = 0; i < _this.nestData.length; i++) {
          if (_this.nestData[i] && (_this.nestData[i].id == nest.nestId)) {
            index = i;
            break;
          }
        }
        return index
      }
      function haveData(data) {
        let index = -1;
        for (let i = 0; i < nestList.length; i++) {
          if (data.id == nestList[i].nestId) {
            index = i;
            break;
          }
        }
        return index
      }
      function getMateriaColor(nestStatus, alpha) {
        switch (nestStatus) {
          case -1:
            return new Cesium.Color.fromBytes(255, 255, 255).withAlpha(alpha)
          case 0:
            return new Cesium.Color.fromBytes(28, 193, 255).withAlpha(alpha)
          case 1:
            return new Cesium.Color.fromBytes(255, 221, 0).withAlpha(alpha)
          case 2:
            return new Cesium.Color.fromBytes(239, 33, 0).withAlpha(alpha)
        }
      }

      let removeIds = [];
      this.nestData.forEach(item => {
        if (item) {
          let index = haveData(item);
          if (index == -1) {
            this.nestDataSource.entities.remove(this.nestListStore[item.id]);
            this.ellipseDataSource.entities.remove(this.ellipseStore[item.id]);
            removeIds.push(item.id)
          }
        }
      })
      this.nestData = this.nestData.filter(item => {
        return !removeIds.includes(item.id)
      });
      this.nestList = this.nestList.filter(item => {
        return !removeIds.includes(item.data.id)
      })

      nestList.forEach(item => {
        let index = haveNest(item);
        if (index !== -1) {
          if (this.nestData[index] && this.nestData[index].nestStatus != item.nestStatus) {
            // if (item.nestStatus == 1) {
            //   this.updateNestScan({
            //     id: item.nestId,
            //     operation: 'add',
            //     position: {
            //       lng: item.lon,
            //       lat: item.lat
            //     },
            //   })
            // } else {
            //   this.updateNestScan({
            //     id: item.nestId,
            //     operation: 'remove'
            //   })
            // }
            this.nestData[index].nestStatus = item.nestStatus;

            let img = require(`../../air-plan/components/images/nest/0_${item.nestStatus}.png`);
            if(item.type == 'drone'){
              img = require(`../../air-plan/components/images/nest/drone.png`);
            }
            this.nestListStore[item.nestId]._billboard._image._value = img;

            
            let ellipseMaterial = getMateriaColor(item.nestStatus, 0.2);
            this.ellipseStore[item.nestId]._ellipse._material._color.setValue(ellipseMaterial);
            // console.log('getMateriaColor', this.ellipseStore[item.nestId]._ellipse);
            // this.nestListStore[item.nestId]._billboard = {
            //   image: img,
            //   scale: 0.5,
            //   pixelOffset: new Cesium.Cartesian2(0, 0),
            //   scaleByDistance: new Cesium.NearFarScalar(100, 1, 5000, 0.5),
            //   disableDepthTestDistance: Number.POSITIVE_INFINITY,
            //   translucencyByDistance: new Cesium.NearFarScalar(0, 0.8, 1, 0.9),
            // }
          }
        } else {
          this.nestData.push({
            id: item.nestId,
            left: 0,
            top: 0,
            position: [item.lon, item.lat, item.alt],
            showPop: false,
            alwaysShow: false,
            title: item.nestName,
            nestStatus: item.nestStatus,
            iconUrl:item.type == 'drone' ? require(`../../air-plan/components/images/nest/drone.png`) : require(`../../air-plan/components/images/nest/0_${item.nestStatus}.png`),
            info: [
              {
                name: '基站状态',
                value: '未知'
              },{
                name: '舱门状态',
                value: '未知'
              },{
                name: '平台状态',
                value: '未知'
              },{
                name: '舱内温度',
                value: '未知',
                unit: '℃'
                // name: '当前天气',
                // value: '未知',
              },
            ],
            data: item,
          });
          // if (item.nestStatus == 1) {
          //   this.updateNestScan({
          //     id: item.nestId,
          //     operation: 'add',
          //     position: {
          //       lng: item.lon,
          //       lat: item.lat
          //     },
          //   })
          // }
          this.drawMoreNest([item.lon, item.lat, item.alt], item);
        }

        // console.log(this.nestData);
      });



      // if (!this.update) {
      //   this.toggleRefreshVueCesiumPopup(true);
      //   this.update = true
      // }
    },
    // 更新机巢扫描动画
    updateNestScan({ id, operation, position }) {
      // console.log('updateNestScan', id, operation);
      if (operation == 'add') {
        let radarScan = this.showRadarScan({
          lng: position.lng,
          lat: position.lat,
          radius: 100,
          color: {
            r: 0,
            g: 1,
            b: 0,
            a: 1
          },
          duration: 3000,
        });
        let circleScan = this.showCircleScan({
          lng: position.lng,
          lat: position.lat,
          gradient: 50,
          circleNum: 3,
          radius: 100,
        });
        this.nestScanList[id] = {
          radarScan: radarScan,
          circleScan: circleScan
        }
      } else if (operation == 'remove') {
        if (this.nestScanList[id]) {
          const { radarScan, circleScan } = this.nestScanList[id];
          this.viewer.scene.postProcessStages.remove(radarScan);
          circleScan.forEach(item => {
            this.viewer.scene.postProcessStages.remove(item);
          })
          this.nestScanList[id] = null;
        }
      }
    },
    // 机巢、无人机点击事件
    handleClickItem(data) {
      // console.log("handleClickItem");
      const { name, type, position, closePop, nestType } = data;
      if (type == 'nest' && this.$route.path == "/home-page") {
        this.$emit('onclickNestDrone', name, type);
        for (let i = 0; i < this.nestData.length; i++) {
          if (this.nestData[i].id == name) {
            if(closePop){
              this.nestData[i].showPop = false
            }else{
              this.nestData[i].showPop = !this.nestData[i].showPop;
            }
            this.$refs.nestPop.handleClickNest(this.nestData[i]);
            if (position) {
              this.nestData[i].left = position[0] + 'px';
              this.nestData[i].top = position[1] + 'px';
            }
            break;
          }
        }
      } else if (type == 'drone') {
        this.$emit('onclickNestDrone', name, type);
        let index = null;
        for (let i = 0; i < this.droneData.length; i++) {
          console.log(this.droneData[i].id, name)
          if (this.droneData[i].id == name) {
            index = i;
            if(closePop){
              this.droneData[i].showPop = false
            }else{
              this.droneData[i].showPop = !this.droneData[i].showPop;
            }
            this.$refs.nestPop.handleClickDrone(this.droneData[i]);
            if (position) {
              this.droneData[i].left = position[0] + 'px';
              this.droneData[i].top = position[1] + 'px';
            }
            break;
          }
        }
        const { taskId, taskType } = data.data;
        if (this.droneData[index].showPop) {
          this.hangxiandetail({
            id: taskId,
            taskId: taskId,
            taskType: taskType,
          });
        } else {
          this.removeAir(taskId);
        }
      } else if (type == 'kml') {
        this.handleClickKml(data)
      } else if (type && (type.indexOf('vector')!==-1 || type==="WOPoint")) {
        this.showOSMLayerAttr(data);
      } else if(type && type.indexOf("pointCloud")!==-1){
        // 选中了点云
        console.log("cesiumLab处理的点云切片无法拾取属性信息");
      } else if (type == 'cluster') {
        this.entityClustering = true;
        this.clusterDataSource.entities.remove(this.clusterNestList[data.clusterNestListIndex]);
        const { children } = this.clusterPositionList[data.clusterIndex];
        children.forEach(item => {
          item.show = true;
        })
        this.viewer.flyTo(children, {
          offset: {
            heading: Cesium.Math.toRadians(0.0),
            pitch: Cesium.Math.toRadians(-90.0),
          },
          duration: 0.2
        })
        setTimeout(() => {
          this.entityClustering = false;
          this.entityCluster()
        }, 300);
      }
    },
    updatePopPosition(key, positionList) {
      for (let i = 0; i < this.nestData.length; i++) {
        let id = this.nestData[i].id + '_nest';
        if (positionList[id]) {
          this.nestData[i].left = positionList[id].screenPosition[0] + 'px';
          this.nestData[i].top = positionList[id].screenPosition[1] + 'px';
          // console.log(id, this.nestData[i].left, this.nestData[i].top);
        }
      }
      for (let i = 0; i < this.droneData.length; i++) {
        let id = this.droneData[i].id + '_drone';
        if (positionList[id]) {
          this.droneData[i].left = positionList[id].screenPosition[0] + 'px';
          this.droneData[i].top = positionList[id].screenPosition[1] + 'px';
          // console.log(id, this.droneData[i].left, this.droneData[i].top);
        }
      }
      // this.$forceUpdate();
    },
    changeWeatherDetailVisiable(item) {
      this.showWeatherDetail = !this.showWeatherDetail
      this.weatherData = this.twoWeeksWeather[item.nestId]
    },
    // 点击机巢、无人机弹框关闭按钮
    handleClosePop({ type, data }) {
      this.handleClickItem({
        type,
        name: data.id,
        closePop:true,
        data: data.data,
      });
    },
    closeWeatherPop() {
      this.showWeatherDetail = false
    },

    // 更新无人机
    updateDroneData(nestList) {
      if (!this.showDrone) return // 未开启无人机显示
      let _this = this;
      //  移动终端没有flying
      nestList = nestList.filter(item => {
        return item.type == 'drone' || item.flying
      })
      
      function haveDrone(drone) {
        let index = -1;
        for (let i = 0; i < _this.droneData.length; i++) {
          if (_this.droneData[i].id == drone.nestId) {
            index = i
          }
        }
        return index
      }
      function haveData(data) {
        let index = -1;
        for (let i = 0; i < nestList.length; i++) {
          if (data.id == nestList[i].nestId) {
            index = i;
            break;
          }
        }
        return index
      }
      let removeIds = [];
      this.droneData.forEach(item => {
        if (item) {
          let index = haveData(item);
          if (index == -1 || (item.type === 'drone' && item.data.nestStatus == -1)) {
            // this.droneDataSource.entities.remove(this.droneListStore[item.id]);
            removeIds.push(item.id)

            this.removeDrone(item);
            this.removeAir(item.taskId);
            this.updateDroneScan({
              id: item.id,
              operation: 'remove',
              position: {
                lng: null,
                lat: null,
              }
            });
            if (this.droneData[index]) {
              this.droneData[index].showPop = false;
              this.$refs.nestPop.closeDroneSocket(this.droneData[index].id)
            }
            if (this.notifyList[item.id]) {
              this.notifyList[item.id] = null;
            }
          }
        }
      })
      this.droneData = this.droneData.filter(item => {
        return !removeIds.includes(item.id)
      });
      
      nestList.forEach(item => {
        // console.log('item: ', item);
        let index = haveDrone(item);
        if ((item.flying && item.nestStatus == 1) || (item.type === 'drone' && (item.nestStatus == 0 || item.nestStatus == 1))) {
          const { longitude, latitude, altitude } = item.aircraftLocation;
          // 添加
          this.drawDrone(item);
          this.areaDetection(item)
          this.updateDroneScan({
            id: item.id,
            operation: 'add',
            position: {
              lng: longitude,
              lat: latitude,
              alt: altitude
            }
          });
          if (index !== -1) {
            this.droneData[index].position = [longitude, latitude, altitude];
          } else {
            this.droneData.push({
              id: item.type === 'drone' ? item.id : item.nestId,
              left: 0,
              top: 0,
              position: [longitude, latitude, altitude],
              showPop: false,
              alwaysShow: false,
              popTitle: '未知',
              droneName: '未知',
              // time: '00:00',
              time:'',
              nestName: item.nestName,
              task: '未知',
              data: item,
              type: item.type,
              info: [
                {
                  name: '高度',
                  value: 0.0,
                  unit: 'm'
                },{
                  name: '距离',
                  value: 0.0,
                  unit: 'm'
                },{
                  name: '水平速度',
                  value: 0.0,
                  unit: 'm/s'
                },{
                  name: '垂直速度',
                  value: 0.0,
                  unit: 'm/s'
                },
              ],
            });
          }
        } else {
          // this.removeDrone(item);
          // this.removeAir(item.taskId);
          // this.updateDroneScan({
          //   id: item.id,
          //   operation: 'remove',
          //   position: {
          //     lng: null,
          //     lat: null,
          //   }
          // });
          // if (this.droneData[index]) {
          //   this.droneData[index].showPop = false;
          //   this.$refs.nestPop.closeDroneSocket(this.droneData[index].id)
          // }
          // if (this.notifyList[item.id]) {
          //   this.notifyList[item.id] = null;
          // }
        }
      })
    },
    drawDrone(item) {
      let viewer = this.viewer, Cesium = this.Cesium;
      const { id, aircraftLocation: { longitude, latitude, altitude } } = item;
      if (!longitude || !latitude) {
        this.droneListStore[id] && this.removeDrone({ id })
        return
      }
      
      if (this.droneListStore[id]) {
        this.droneListStore[id].position = new Cesium.Cartesian3.fromDegrees(longitude, latitude, altitude);
      } else {
        let drone = this.droneDataSource.entities.add({
          type: 'drone',
          data: item,
          name: id,
          position: new Cesium.Cartesian3.fromDegrees(longitude, latitude, altitude),
          billboard: {
            image: droneImg,
            scale: 0.7,
            pixelOffset: new Cesium.Cartesian2(0, 0),
            scaleByDistance: new Cesium.NearFarScalar(500, 1, 10000, 0.6),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            translucencyByDistance: new Cesium.NearFarScalar(0, 1, 1, 1),
          },
          show: true,
        });
        this.droneListStore[id] = drone;
      }
      // console.log(viewer.entities);
      // let list = [], drone;
      // viewer.entities._entities._array.forEach(item => {
      //   if (item.type !== 'drone') {
      //     list.push(item);
      //     // viewer.entities.remove(item);
      //   }else {
      //     drone = item;
      //   }
      // })
      // viewer.entities.removeAll();
      // viewer.entities.add(drone);
      // list.forEach(item => {
      //   viewer.entities.add(item);
      // })
      // console.log(viewer.entities);
    },
    removeDrone({ id }) {
      this.droneListStore[id] && this.droneDataSource.entities.remove(this.droneListStore[id]);
      this.droneListStore[id] = null;
    },
    // 更新无人机扫描动画
    updateDroneScan({ id, operation, position: {lng, lat} }) {
      if (operation == 'add') {
        if (this.droneScaneList[id]) {
          // 为避免中断动画效果，在已有扫描动画时，只更新扫描动画位置
          const { radarScan, circleScan } = this.droneScaneList[id];
          let viewer = this.viewer, Cesium = this.Cesium;
          let cartographicCenter = new Cesium.Cartographic(Cesium.Math.toRadians(lng), Cesium.Math.toRadians(lat), 10);
          let _Cartesian3Center = Cesium.Cartographic.toCartesian(cartographicCenter);
          let _Cartesian4Center = new Cesium.Cartesian4(_Cartesian3Center.x, _Cartesian3Center.y, _Cartesian3Center.z, 1);
          let _scratchCartesian4Center = new Cesium.Cartesian4();

          if (radarScan._uniforms.u_scanCenterEC) {
            radarScan._uniforms.u_scanCenterEC = function () {
              let temp = Cesium.Matrix4.multiplyByVector(viewer.camera._viewMatrix, _Cartesian4Center, _scratchCartesian4Center);
              return temp;
            };
          } else if (radarScan._uniformMap.u_scanCenterEC) {
            radarScan._uniformMap.u_scanCenterEC = function () {
              let temp = Cesium.Matrix4.multiplyByVector(viewer.camera._viewMatrix, _Cartesian4Center, _scratchCartesian4Center);
              return temp;
            };
          }

          circleScan.forEach(item => {
            if (item._uniforms.u_scanCenterEC) {
              item._uniforms.u_scanCenterEC = function () {
                let temp = Cesium.Matrix4.multiplyByVector(viewer.camera._viewMatrix, _Cartesian4Center, _scratchCartesian4Center);
                return temp;
              };
            } else if (item._uniformMap.u_scanCenterEC) {
              item._uniformMap.u_scanCenterEC = function () {
                let temp = Cesium.Matrix4.multiplyByVector(viewer.camera._viewMatrix, _Cartesian4Center, _scratchCartesian4Center);
                return temp;
              };
            }
          })

        } else {
          let radarScan = this.showRadarScan({
            lng: lng,
            lat: lat,
            radius: 100,
            color: {
              r: 0,
              g: 1,
              b: 1,
              a: 1
            },
            duration: 3000,
          });
          let circleScan = this.showCircleScan({
            lng: lng,
            lat: lat,
            gradient: 50,
            circleNum: 3,
            radius: 100,
            transform: false,
            color: {
              r: 0,
              g: 1,
              b: 1,
              a: 1
            },
          });
          this.droneScaneList[id] = {
            radarScan: radarScan,
            circleScan: circleScan
          }
        }
      } else if (operation == 'remove') {
        if (this.droneScaneList[id]) {
          const { radarScan, circleScan } = this.droneScaneList[id];
          this.viewer.scene.postProcessStages.remove(radarScan);
          circleScan.forEach(item => {
            this.viewer.scene.postProcessStages.remove(item);
          })
          this.droneScaneList[id] = null;
        }
      }
    },
    // 无人机显示开关
    changeDroneShow() {
      this.showDrone = !this.showDrone;
      if (this.showDrone) {
        this.viewer.scene.globe.depthTestAgainstTerrain = true; //开启深度检测
      } else {
        this.viewer.scene.globe.depthTestAgainstTerrain = false; //开启深度检测
        console.log("关闭");
        setTimeout(() => {
          for (let key in this.droneListStore) {
            this.droneListStore[key] && this.droneDataSource.entities.remove(this.droneListStore[key])
          }
          this.droneScaneList.forEach(item => {
            const { radarScan, circleScan } = item;
            this.viewer.scene.postProcessStages.remove(radarScan);
            circleScan.forEach(item => {
              this.viewer.scene.postProcessStages.remove(item);
            })
          })
          this.droneListStore = {};
          this.droneScaneList = [];
          this.droneData.forEach(item => {
            item.showPop = false;
            this.$refs.nestPop.closeDroneSocket(item.id)
          })
        }, 100);
      }
    },
    // 机巢开关
    changeNestShow() {
      this.showNest = !this.showNest;
    },
    // 机巢控制范围开关
    handleShowNestEllipse(val) {
      for (let key in this.ellipseStore) {
        this.ellipseStore[key].show = val
      }
    },
    handleMapChange(item, index) {
      const mpcfg = this.$store.state.mapCfg;

      this.handleSwitchMap(mpcfg, index);
    },
    // 地图工具使用状态
    handleToolState(state) {
      this.mapToolState = state;
    },

    // 鼠标事件监听
    setMouseEvent() {
      let Cesium = this.Cesium, viewer = this.viewer, scene = viewer.scene, ellipsoid = scene.globe.ellipsoid;
      let longitude = null, latitude = null;
      this.currPosition = [];

      let pickedEntity, oldEntity, oldEntityMaterial;

      // 定义当前场景的画布元素的事件处理
      const handler = new Cesium.ScreenSpaceEventHandler(scene.canvas);

      // 设置鼠标移动事件的处理函数，这里负责监听x,y坐标值变化
      handler.setInputAction((movement) => {
        // 通过指定的椭球或者地图对应的坐标系，将鼠标的二维坐标转换为对应椭球体三维坐标
        let cartesian = viewer.camera.pickEllipsoid(movement.endPosition, ellipsoid);
        if (cartesian) {
          // 将笛卡尔坐标转换为地理坐标
          let cartographic = ellipsoid.cartesianToCartographic(cartesian);
          // 将弧度转为度的十进制度表示
          longitude = Cesium.Math.toDegrees(cartographic.longitude);
          latitude = Cesium.Math.toDegrees(cartographic.latitude);

          this.currPosition = [longitude, latitude, this.defaultAlt];

        }

        // 进行禁飞区、适航区规划时，拾取地形高度
        if (this.flyAreaEditMode) {
          let tempRay = new Cesium.Ray(), tempPos = new Cesium.Cartesian3(),
              ray = scene.camera.getPickRay(movement.endPosition, tempRay),
              cartesian2 = scene.globe.pick(ray, scene, tempPos);
          if (Cesium.defined(cartesian2)) {
            let cartographic2 = Cesium.Cartographic.fromCartesian(cartesian2);
            this.currPosition[2] = cartographic2.height;
          }

          let len = this.coordList.length;
          if (len !== 0) {
            this.coordList[len-3] = this.currPosition[0];
            this.coordList[len-2] = this.currPosition[1];
            this.coordList[len-1] = this.currPosition[2];
          } else {
            this.coordList = [...this.currPosition];
          }
          if (len >= 6) {
            this.updateLabel();
          }
        }

        if (this.isMovingPoint) {
          viewer.scene.screenSpaceCameraController.enableTranslate = false; //锁定相机
          this.handleMovePoint(this.pointDraged, movement);
        }

        if (!this.isDragging && (Object.prototype.toString.call(this.nestLists) !== "[object Object]")) {
          const pickedObject = viewer.scene.pick(movement.endPosition);
          let typeList = ['ellipse', 'draggablePoint', 'path'];
          if (Cesium.defined(pickedObject) === true && pickedObject.id) {
            document.getElementById(this.id).style.cursor = pickedObject.id.type == 'ellipse' || pickedObject.id.type == 'fence' ? "default" : "pointer";
            if (this.entites && this.entites.id !== pickedObject.id.id) {
              if (this.entites.label && this.entites.type == "nest") {
                this.entites.label.show = false;
              }
              if (!this.showNestEllipse) {
                for (let key in this.ellipseStore) {
                  this.ellipseStore[key].show = false
                }
              }
            }
            this.entites = pickedObject.id;
            if (this.ellipseStore[this.entites.name] && !this.showNestEllipse) {
              this.ellipseStore[this.entites.name].show = true
            }
            if (pickedObject.id.label) {
              pickedObject.id.label.show = true;
            }
          } else if (this.entites) {
            document.getElementById(this.id).style.cursor = "default";
            // if (this.ellipseStore[this.entites.name]) {
            //   this.ellipseStore[this.entites.name].show = false
            // }
            if (!this.showNestEllipse) {
              for (let key in this.ellipseStore) {
                this.ellipseStore[key].show = false
              }
            }
            if (this.entites.label && this.entites.type == "nest") {
              this.entites.label.show = false;
            }
            this.entites = null;
          }
        }

        // kml
        if (!this.isDragging) {
          let newPicked;
          //选中后的颜色属性
          let pickedColor = new Cesium.Color(1.0, 1.0, 0.0, 0.2); 
          //鼠标位置
          newPicked = viewer.scene.pick(movement.endPosition);
          if(newPicked && !newPicked.id) {
            return
          }        
          if (!Cesium.defined(newPicked)) {
            //未选中
            //console.log("2")
          if (Cesium.defined(oldEntity)) {
            //从实体移出
            pickedEntity.polygon.material = oldEntityMaterial;
            //console.log("just move out")
            this.changeKmlPopShow(pickedEntity.id, false);
          }
            oldEntity = undefined;
            pickedEntity = undefined;
            return;
          } else {
            //选中
            if(Cesium.defined(newPicked.id.polygon) && Cesium.defined(newPicked.id.kmlEntity)){
              //如果选中为多边形Entity
              if (!Cesium.defined(oldEntity)) {
              //第一次选中
              pickedEntity = newPicked.id;
              oldEntity = newPicked.id;
              oldEntityMaterial = oldEntity.polygon.material;
              pickedEntity.polygon.material = pickedColor;
              //console.log("new picked")
              this.changeKmlPopShow(pickedEntity.id, true);
              } else if (newPicked.id == oldEntity) {
              //在同一实体中移动
              //console.log("same");
              return;
              } else {
              //移入其他kml实体
              pickedEntity.polygon.material = oldEntityMaterial;
              pickedEntity = newPicked.id;
              oldEntity = newPicked.id;
              oldEntityMaterial = oldEntity.polygon.material;
              pickedEntity.polygon.material = pickedColor;
              //console.log("change picked")
              this.changeKmlPopShow(pickedEntity.id, true);
              }             
            } else if(Cesium.defined(pickedEntity)){
              // 移出kml实体
              this.changeKmlPopShow(pickedEntity.id, false);
              pickedEntity.polygon.material = oldEntityMaterial;
              oldEntity = undefined;
              pickedEntity = undefined;
              return;
            } else {
              return;
            }
          }
        }
      }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);
      // 3Dtiles的点选样式，使用PostProcessStageLibrary cesium 后期处理功能

      // Information about the currently selected feature
      var selectedEntity = {
        entity: undefined,
      };
      var highlighted = {
        feature: undefined,
        originalColor: new Cesium.Color(),
      };
      // An entity object which will hold info about the currently selected feature for infobox display
      // 监听鼠标左键点击
      handler.setInputAction((movement) => {
        // let height = Math.ceil(viewer.camera.positionCartographic.height);
        // console.log("当前相机高度:", height)
        // console.log("当前相机姿态")
        // console.log(viewer.scene.camera.heading);
        // console.log(viewer.scene.camera.pitch);
        // console.log(viewer.scene.camera.roll);
        let that = this;
        if (Cesium.defined(viewer.selectedEntity)) {
          this.handleClickItem(viewer.selectedEntity);
          let pickedEntity = viewer.selectedEntity;
          let type = pickedEntity.type, featureName=pickedEntity.name;
          let imgUrl, imgHighlightUrl;
          if (type && type.indexOf('vector')!==-1 || type==="WOPoint"){
            switch (featureName) {
              case "水厂矢量":
                imgUrl = waterfactory;
                imgHighlightUrl = waterfactoryHighlight;
                break;
              case "水池矢量":
                imgUrl = waterpool;
                imgHighlightUrl = waterpoolHighlight;
                break;
              case "汞站矢量":
                imgUrl = waterpump;
                imgHighlightUrl = waterpumpHighlight;
                break;
              case "cun":
                imgUrl = cunIcon;
                imgHighlightUrl = cunIconHighlight;
                break
              case "Billboard":
                imgUrl = billboardIcon;
                imgHighlightUrl = billboardIconHighlight;
                break
              case "FaceRecognitionPoint":
                imgUrl = FaceRecognitionPoint;
                imgHighlightUrl = FaceRecognitionPointHighlight;
                break
              case "FireWaterTank":
                imgUrl = FireWaterTank;
                imgHighlightUrl = FireWaterTankHighlight;
                break
              case "MountainDetectionPoint":
                imgUrl = MountainDetectionPoint;
                imgHighlightUrl = MountainDetectionPointHighlight;
                break
              case "MountainDetectionPoint2":
                imgUrl = MountainDetectionPoint;
                imgHighlightUrl = MountainDetectionPoint2Highlight;
                break
              case "wangshanbafengji":
                imgUrl = wangshanbaFan;
                imgHighlightUrl = wangshanbaFanHighlight;
                break
              case "datangFan":
                imgUrl = datangFan;
                imgHighlightUrl = datangFanHighlight;
                break
              case "dianzhiqingFan":
                imgUrl = dianzhiqingFan;
                imgHighlightUrl = dianzhiqingFanHighlight;
                break
              case "jiaocheshanFan":
                imgUrl = jiaocheshanFan;
                imgHighlightUrl = jiaocheshanFanHighlight;
                break
              case "guodianFan":
                imgUrl = guodianFan;
                imgHighlightUrl = guodianFanHighlight;
                break
              case "MultifunctionalMonitoringStation":
                imgUrl = MultifunctionalMonitoringStation;
                imgHighlightUrl = MultifunctionalMonitoringStationHighlight;
                break
              case "MonitoringStation":
                imgUrl = MonitoringStation;
                imgHighlightUrl = MonitoringStationHighlight;
                break
              case "森林可燃物归类样本":
                imgUrl = ForestFireThing;
                imgHighlightUrl = ForestFireThingHighlight;
                break
              case "森林类型样本点":
                imgUrl = ForestType;
                imgHighlightUrl = ForestTypeHighlight;
                break
              // case "林分生物量":
              //   imgUrl = NoTypePoint;
              //   imgHighlightUrl = NoTypePoint;
              //   break
              case "基本因子":
                imgUrl = yangbenyinzi;
                imgHighlightUrl = yangbenyinziHighlight;
                break
              default:
                imgUrl = NoTypePoint;
                imgHighlightUrl = NoTypePoint;
                break;
            }
            // console.log("pickedEntity", pickedEntity)
            if(!selectedEntity.entity) {
              this.$emit("handle-attr-box-show");
              selectedEntity.entity = pickedEntity;
              // selectedEntity.entity.billboard.color = Cesium.Color.YELLOW.withAlpha(1);
              selectedEntity.entity.billboard ? selectedEntity.entity.billboard.image = imgHighlightUrl : '';
            } else {
              if(selectedEntity.entity === pickedEntity){
                console.log("切换属性图层的显示与否");
                that.$parent.$refs.WOVectorLayerAttr.switchOSMLayerAttrBoxShow();
              }else{
                this.$emit("handle-attr-box-show");
              }
              selectedEntity.entity.billboard.image = imgUrl;
              selectedEntity.entity = pickedEntity;
              // selectedEntity.entity.billboard.color = Cesium.Color.YELLOW.withAlpha(1);
              selectedEntity.entity.billboard ? selectedEntity.entity.billboard.image = imgHighlightUrl : '';
            }
          }
        }
        if(!Cesium.defined(viewer.selectedEntity) && viewer.scene.pick(movement.position)){
          // 选中模型: 点云, 倾斜模型 ,,,
          let pickedFeature = viewer.scene.pick(movement.position);
          // console.log("选中了模型", feature)
          if (Cesium.defined(pickedFeature) && pickedFeature instanceof Cesium.Cesium3DTileFeature) {
            // 选中了矢量瓦片
            // console.log("选中了矢量瓦片")
            this.showOSMLayerAttr(pickedFeature);
            // 若 highlighted.feature为空，highlight.feature存储feature
              //  highlighted.originalColor存储pickedFeature.color
            // 若 highlighted.feature 不为空, 
              // highlighted.feature.color = highlighted.originalColor;
              // highlighted.feature = pickedFeature;
              //  
            // this.GISAnalysis();
            if(!highlighted.feature){
              highlighted.feature = pickedFeature;
              Cesium.Color.clone(
                pickedFeature.color,
                highlighted.originalColor
              );
              highlighted.feature.color = Cesium.Color.RED;
            } else {
              highlighted.feature.color = highlighted.originalColor;
              highlighted.feature = pickedFeature;
              Cesium.Color.clone(
                pickedFeature.color,
                highlighted.originalColor
              );
              highlighted.feature.color = Cesium.Color.RED;
            }
          }
        }
        // 

        
        if (
          (Object.prototype.toString.call(this.nestLists) ===
            "[object Object]") ==
          true
        ) {
          this.change("map");
        }

        // 点击生成标签
        // 标签位置生成输入框
        if (this.isMarkInMap) {
          let ellipsoid = window.viewer.scene.globe.ellipsoid;
          if (!window.viewer.selectedEntity) {
            let cartesian = window.viewer.camera.pickEllipsoid(movement.position, ellipsoid);
            let cartographic = ellipsoid.cartesianToCartographic(cartesian);
            let longitude = Cesium.Math.toDegrees(cartographic.longitude);
            let latitude = Cesium.Math.toDegrees(cartographic.latitude);
            let currPosition = [longitude, latitude, 0];
            this.setMark({ latLngPos: currPosition, pickPos: movement.position});
          }

          if (window.viewer.selectedEntity) {
            // 更新坐标
            let index = window.viewer.selectedEntity.index;
            this.markList[index].isShowMark = true;
          }
        }

        if (this.isFlyToPlace) {
          let ellipsoid = window.viewer.scene.globe.ellipsoid;
          if (!window.viewer.selectedEntity) {
            let cartesian = window.viewer.camera.pickEllipsoid(movement.position, ellipsoid);
            let cartographic = ellipsoid.cartesianToCartographic(cartesian);
            let longitude = Cesium.Math.toDegrees(cartographic.longitude);
            let latitude = Cesium.Math.toDegrees(cartographic.latitude);
            let currPosition = [longitude, latitude, 0];
            this.setFlyToPlace(currPosition);
          }
        }
        // 航线规划
        if (this.canEditPoint) {
          // console.log('--------------', this.currPosition);
          let typeList = ['banFly', 'ellipse', ''];
          if (viewer.selectedEntity && viewer.selectedEntity.type === "pcMeasureRemove") {
            this.$parent.$refs.measureTools.clearPCMeasure(viewer.selectedEntity.idf);
            return;
          }
          if (viewer.selectedEntity && typeList.indexOf(viewer.selectedEntity.type) == -1) {
            // console.log(viewer.selectedEntity.type);
            if (viewer.selectedEntity.type == "path" || viewer.selectedEntity.type == "draggablePoint") {
              return;
            }
            // return;
          }
          if (this.pointNum === 0) {
            // 画第一个点，更新最近机巢的坐标，往返时间以该点为准计算
            let minDist = 1e5, nest = [0, 0, 0], nest0 = null;
            this.nestLists.forEach(item=>{
              let dist = this.getTwoPointsDistance3D([...this.currPosition, item.lon, item.lat, this.currPosition[2]])[0];
              if (dist < minDist) {
                nest = [item.lon, item.lat, item.alt];
                minDist = dist;
                nest0 = item;
              }
            });
            // console.log("selected nest:", nest0);
            window.nestPosition = nest;
          }
          // 禁飞区限高区检测
          let curList = this.currPointList.length > 0 ? [this.currPointList[this.currPointList.length - 1], this.currPosition] 
            : [this.currPosition];
          let [flag, name] = this.settleBanFly(curList);
          // console.log("settlebanfly: ", flag, name);
          if (flag === "banFly") {
            this.$emit("showBanFlyWarning", `航线经过 ${name} 禁飞区！`, 10000);
            if (this.banfly) {
              return;
            }
          } else if (flag === "banFlyHeight") {
            this.$emit("showBanFlyWarning", name);
          } else if (flag === "pass") {
            this.$emit("showBanFlyWarning", "close");
          }

          if (this.currPointList.length >= 1) {
            // 航点间距超过2km
            if (this.getTwoPointsDistance3D([...this.currPointList[this.currPointList.length - 1], ...this.currPosition]) > 2000) {
              this.$emit("showTolongWarning", "航点距离超过2km！");
              return;
            } else {
              this.$emit("showTolongWarning", "close");
            }
          }
          
          this.pointNum += 1;
          this.$emit("pointNum", this.pointNum, this.currPointList);
          this.drawPoint(this.currPosition, this.pointNum, true);
          let length = this.currPointList.length;
          if (length < 2) return;
          let list = [
            ...this.currPointList[length - 2],
            ...this.currPointList[length - 1],
          ];
          this.drawPath(list, this.pointNum - 1);
        }

        // 禁飞区、适航区规划
        if (this.flyAreaEditMode) {
          !this.mapToolState && this.handleFlyAreaEdit();
        }

      }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

      // 右键点击
      handler.setInputAction(() => {
        if (this.flyAreaEditMode) {
          !this.mapToolState && this.finishFlyAreaEdit();
        }
      }, Cesium.ScreenSpaceEventType.RIGHT_CLICK);

      // 右键按下
      handler.setInputAction((movement)=>{
        this.isDragging = true;
        this.pointDraged = viewer.scene.pick(movement.position);
        if (!this.canEditPoint) {
          return;
        }
        this.pointDraged = viewer.scene.pick(movement.position);
        if (this.pointDraged) {
          if (this.pointDraged.id.type === "draggablePoint") {
            this.pointIndex = this.pointDraged.id.key;
            this.pointDraged.id.point.color = Cesium.Color.RED;
            setTimeout(() => {
              if (this.currPointList.length > 2 && (this.pointIndex-1 > 0 && this.pointIndex-1 < this.currPointList.length - 1)) {
                let [flag, name] = this.settleBanFly([this.currPointList[this.pointIndex-2], this.currPointList[this.pointIndex]]);
                if (flag === "banFly") {      
                  if (this.banfly) {
                    this.$confirm(`删除航点后航线经过 ${name} 禁飞区，请调整航点后再删除`, "提示", {
                      confirmButtonText: "确定",
                      cancelButtonText: "取消",
                      type: "warning",
                    });
                  } else {
                    //
                    this.$emit("showBanFlyWarning", `航线经过 ${name} 禁飞区`);
                    this.removePoint();
                  }
                } else if (flag === "banFlyHeight") {
                  this.$emit("showBanFlyWarning", name);
                  this.removePoint();
                } else if (flag === "pass") {
                  this.removePoint();
                }
              } else {
                this.removePoint();
              }
              // this.removePoint();
            }, 100);
          }
        }
      }, Cesium.ScreenSpaceEventType.RIGHT_DOWN);

      // 右键抬起
      handler.setInputAction(() => {
        this.isDragging = false;
      }, Cesium.ScreenSpaceEventType.RIGHT_UP);
      
      // 左键按下
      handler.setInputAction((movement) => {
        this.isDragging = true;
        // if (!this.canEditPoint || this.viewer.scene.mode == 3) return;
        if (!this.canEditPoint) return;
        this.pointDraged = viewer.scene.pick(movement.position);
        if (this.pointDraged) {  
          if (this.pointDraged.id.type !== "draggablePoint") return;

          this.pointIndex = this.pointDraged.id.key;
          this.isMovingPoint = true;
          this.pointEditEntity.markerList.forEach((item) => {
            if (item._key == 1) {
              item.point.color = Cesium.Color.fromRgba(0xff58ca1f);
            } else {
              item.point.color = Cesium.Color.WHITE;
            }
          });
          // this.pointDraged.id.point.color = Cesium.Color.fromRgba(0xfff6dd00);
          this.pointDraged.id.point.color = Cesium.Color.RED;
        } else {
          // 未点击中点，取消高亮
          this.pointEditEntity.markerList.forEach((item) => {
            if (item._key == 1) {
              item.point.color = Cesium.Color.fromRgba(0xff58ca1f);
            } else {
              item.point.color = Cesium.Color.WHITE;
            }
          });
        }
      }, Cesium.ScreenSpaceEventType.LEFT_DOWN);

      // 左键抬起
      handler.setInputAction(() => {
        this.isDragging = false;
        
        if (!this.canEditPoint || this.viewer.scene.mode == 3) return;
        this.isMovingPoint = false;
        viewer.scene.screenSpaceCameraController.enableTranslate = true; //解锁相机
        this.updatePosition();
      }, Cesium.ScreenSpaceEventType.LEFT_UP);
      
      // 调整视角事件监听
      viewer.scene.camera.changed.addEventListener(() => {
        const height = Math.ceil(viewer.camera.positionCartographic.height);

        this.height = height;

        // 根据当前相机高度，修改正射影像显示状态
        this.orthophotoCollection._layers.forEach(item => {
          item.show = item.height && (height > item.height) ? false : true;
        })

        this.nestList.length > 20 && this.entityCluster(this.height);
        // 冬奥会：根据当前相机高度，控制粒子系统（火灾、烟雾的显示状态）
        if(this.spacialEffectList && this.spacialEffectList.length){
          if(height>500){
            this.spacialEffectList.forEach(item=>{
              item.show=false;
            })
          }else{
            this.spacialEffectList.forEach(item=>{
              item.show=true;
            })
          }
        }
        
      })
      // 中键点击调出/隐藏帧数显示
      handler.setInputAction(() => {
        this.viewer.scene.debugShowFramesPerSecond = !this.viewer.scene.debugShowFramesPerSecond;
      }, Cesium.ScreenSpaceEventType.MIDDLE_CLICK);
    },
    // 重置鼠标事件
    resetMouseEvent(flag) {
      this.canEditPoint = flag;
    },
    // 添加航点
    drawPoint(pointList, key, flag) {
      let Cesium = this.Cesium, viewer = this.viewer;
      this.currPointList.splice(key - 1, 0, pointList);
      // return;
      if (flag) {
        this.$emit("edit", true, key - 1, pointList);
      }
      // console.log("drawPoint", key, pointList, this.currPointList);
      this.PointEditCollection = viewer.entities;
      let point = this.PointEditCollection.add({
        key: key,
        type: "draggablePoint",
        position: new Cesium.Cartesian3.fromDegrees(
          pointList[0],
          pointList[1],
          pointList[2]
        ),
        point: {
          pixelSize: 18,
          color: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.WHITE,
          outlineWidth: 2,
          scaleByDistance : new Cesium.NearFarScalar(5000, 0.7, 15000, 0.4),
        },
        label: {
          text: '航点' + key,
          font: "13px sans-serif",
          fillColor: Cesium.Color.WHITE,
          showBackground: true,
          backgroundColor: Cesium.Color.DARKSLATEGRAY,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          pixelOffset: new Cesium.Cartesian2(0, 30),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          scaleByDistance : new Cesium.NearFarScalar(700, 1, 701, 0),
          backgroundPadding: new Cesium.Cartesian2(2, 2),
          show: true,
        },
      });
      if (key == 1) {
        point.point.color = Cesium.Color.fromRgba(0xff58ca1f);
      }
      this.pointEditEntity.markerList.splice(key - 1, 0, point);
      // 获取航线长度
      this.getDistance(this.currPointList);
      // 获取
      this.getDistanceTakeOffLandAlt(this.currPointList);
    },
    // 添加航线
    drawPath(pointList, key) {
      let Cesium = this.Cesium, viewer = this.viewer, material = this.pathRed ? Cesium.Color.GOLD : Cesium.Color.fromRgba(0xffffc11c);
      this.pathEditCollection = this.viewer.entities;
      let path = this.pathEditCollection.add({
        key: key,
        type: "path",
        polyline: {
          // positions: new Cesium.Cartesian3.fromDegreesArrayHeights(pointList),
          positions: new Cesium.CallbackProperty(() => {
            return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
          }, false),
          width: 2,
          material, //: Cesium.Color.fromRgba(0xffffc11c),
          // clampToGround: this.viewer.scene.mode == 2 ? true : false,
          eyeOffset: new Cesium.Cartesian3(0, 0, 0), //3D偏移
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
      });
      // path.polyline.clampToGround = this.viewer.scene.mode == 2 ? true : false;
      let distance = this.getTwoPointsDistance3D(pointList);

      let label = this.pathEditCollection.add({
        type: "label",
        position: new Cesium.Cartesian3.fromDegrees(
          (pointList[0] + pointList[3])/2,
          (pointList[1] + pointList[4])/2,
          (pointList[2] + pointList[5])/2,
        ),
        label: {
          text: distance[0] + 'm',
          font: "12px sans-serif",
          fillColor: Cesium.Color.WHITE,
          showBackground: true,
          backgroundColor: Cesium.Color.DARKSLATEGRAY,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          scaleByDistance : new Cesium.NearFarScalar(400, 1, 401, 0),
          backgroundPadding: new Cesium.Cartesian2(2, 2),
          show: true
        },
        show: true,
      });
      this.pointEditEntity.labelList.splice(key - 1, 0, label);
      this.pointEditEntity.pathList.splice(key - 1, 0, path);
      // this.getDistance(this.currPointList)
      // this.getDistanceTakeOffLandAlt(this.currPointList)
      // console.log("drawPath", path._key, path, this.pointEditEntity.pathList);
    },
    pathToRedOrRecovery(toRed = true) {
      if (toRed) {
        this.pathRed = true;
        let pathLi = this.pointEditEntity.pathList;
        if (pathLi && pathLi.length > 0) {
          // pathLi[pathLi.length - 1].polyline.material = Cesium.Color.GOLD;
          pathLi.forEach(item=>{
            item.polyline.material = Cesium.Color.GOLD;
          });
        }
      } else {
        this.pathRed = false;
        this.pointEditEntity.pathList && this.pointEditEntity.pathList.forEach(item=>{
          item.polyline.material = Cesium.Color.fromRgba(0xffffc11c);
        });
      }
    },
    // 点拖动
    handleMovePoint(pointDraged, e) {
      if (this.viewer.scene.mode == 3) {
        return
      }
      let Cesium = this.Cesium, viewer = this.viewer;

      let position = new Cesium.Cartographic.fromCartesian(
        this.pointDraged.id.position.getValue()
      );
      let ray = viewer.camera.getPickRay(e.endPosition);
      let cartesian = viewer.scene.globe.pick(ray, viewer.scene);
      this.currPosition[2] = position.height;
      let cartographic = new Cesium.Cartographic.fromCartesian(cartesian);
      let point = new Cesium.Cartesian3.fromDegrees(
        (cartographic.longitude / Math.PI) * 180,
        (cartographic.latitude / Math.PI) * 180,
        position.height
      );

      // 禁飞区限高区检测
      let nextList = [this.currPosition];
      this.currPointList[this.pointIndex - 2] && nextList.unshift(this.currPointList[this.pointIndex - 2]);
      this.currPointList[this.pointIndex] && nextList.push(this.currPointList[this.pointIndex]);
      // let curList = [this.currPosition];
      let [flag, name] = this.settleBanFly(nextList);
      // console.log("settlebanfly: ", flag, name);
      if (flag === "banFly") {
        this.$emit("showBanFlyWarning", `航线经过 ${name} 禁飞区！`, 10000);
        if (this.banfly) {
          return;
        }
      } else if (flag === "banFlyHeight") {
        this.$emit("showBanFlyWarning", name);
      } else if (flag === "pass") {
        this.$emit("showBanFlyWarning", "close");
      }

      // 在此处判断拖动过程中是否超过2km
      if (this.currPointList.length >= 1) {
        // 航点间距超过2km
        let preDsit = this.pointIndex > 1 ? this.getTwoPointsDistance3D([...this.currPointList[this.pointIndex - 2], ...this.currPosition])[0] : 0;
        let nextDsit = this.pointIndex < this.currPointList.length ? this.getTwoPointsDistance3D([...this.currPointList[this.pointIndex], ...this.currPosition])[0] : 0;
        if (preDsit >= 2000 || nextDsit >= 2000) {
          this.$emit("showTolongWarning", "航点距离超过2km！");
          return;
        } else {
          this.$emit("showTolongWarning", "close");
        }
      }

      this.currPointList.splice(this.pointIndex - 1, 1, this.currPosition);
      this.$emit("edit", true, this.pointIndex - 1, this.currPosition, "move");
      //此处根据具体entity来处理，也可能是pointDraged.id.position=cartesian;
      this.pointDraged.id.position = new Cesium.CallbackProperty(() => {
        return point
      }, false);
      this.redrawLine(this.pointIndex);
      this.getDistance(this.currPointList);
      this.getDistanceTakeOffLandAlt(this.currPointList);
      this.$emit("pointIndex", this.pointIndex);
    },
    // 选中点
    handleSelectPoint() {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      this.pointEditEntity.markerList.forEach((item) => {
        if (item._key == 1) {
          item.point.color = Cesium.Color.fromRgba(0xff58ca1f);
        } else {
          item.point.color = Cesium.Color.WHITE;
        }
      });
      this.pointIndex = this.pointSelected.key;
      this.pointSelected.point.color = Cesium.Color.fromRgba(0xfff6dd00);
      this.$emit("pointIndex", this.pointIndex);
    },
    switchPoint(id) {
      let Cesium = this.Cesium;
      this.pointIndex = id;
      this.pointEditEntity.markerList.forEach((item) => {
        if (item._key == 1) {
          item.point.color = Cesium.Color.fromRgba(0xff58ca1f);
        } else {
          item.point.color = Cesium.Color.WHITE;
        }
        if (item._key == id) {
          item.point.color = Cesium.Color.RED; // Cesium.Color.fromRgba(0xfff6dd00);
        }
      });
    },
    // 更新坐标
    updatePosition() {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      this.pointEditEntity.markerList.forEach((item) => {
        if (item._key == this.pointIndex) {
          // 获取点的经纬度
          let cartographic = new Cesium.Cartographic.fromCartesian(
            item.position.getValue()
          );
          let point = [
            (cartographic.longitude / Math.PI) * 180,
            (cartographic.latitude / Math.PI) * 180,
            this.currPointList[this.pointIndex - 1][2]
          ];
          this.currPointList.splice(this.pointIndex - 1, 1, point);
          this.redrawLine(this.pointIndex);
        }
      });
    },
    // 更新航点高度
    updatePointAlt(key, pointAlt) {
      this.currPointList[key-1][2] = pointAlt;
      let pointPosition = new Cesium.Cartesian3.fromDegrees(
        this.currPointList[key-1][0],
        this.currPointList[key-1][1],
        pointAlt
      );
      // 改变高度，在此告警
      let [flag, name] = this.settleBanFly([[this.currPointList[key-1][0], this.currPointList[key-1][1], pointAlt]]);
      // console.log(flag, name);
      if (flag === "banFlyHeight") {
        this.$emit("showBanFlyWarning", name);
      } else if (flag === "pass") {
        this.$emit("showBanFlyWarning", "close");
      }
      // this.pointEditEntity.markerList[key-1].position = pointPosition;
      // this.pointEditEntity.markerList[key-1].position = new Cesium.CallbackProperty(() => {
      //   return pointPosition;
      // }, false);
      this.redrawLine(key);
    },
    // 线重绘
    redrawLine(key) {
      // console.log("redrawLine", key);
      // 重绘前一条线
      let list = [];
      if (key != 1) {
        // console.log("redraw last", key - 1);
        this.removeLineByKey(key - 1);
        list = [...this.currPointList[key - 2], ...this.currPointList[key - 1]];
        this.drawPath(list, key - 1);
      }
      // 重绘后一条线
      list = [];
      if (key != this.pointNum) {
        // console.log("redraw next", key);
        this.removeLineByKey(key);
        list = [...this.currPointList[key - 1], ...this.currPointList[key]];
        this.drawPath(list, key);
      }
    },
    // 根据id删除线
    removeLineByKey(key) {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      this.pointEditEntity.pathList.forEach((item, index) => {
        if (item._key == key) {
          this.pathEditCollection.remove(item);
          this.pathEditCollection.remove(this.pointEditEntity.labelList[index]);
          this.pointEditEntity.pathList.splice(index, 1);
          this.pointEditEntity.labelList.splice(index, 1);
          // for (let i = 0; i < this.pointEditEntity.pathList.length; i++) {
          //   if (this.pointEditEntity.pathList[i]._key == key) {
          //     this.pointEditEntity.pathList.splice(i, 1);
          //     this.pointEditEntity.labelList.splice(i, 1);
          //   }
          // }
          // console.log("removeLineByKey", key);
        }
      });
    },
    // 根据id删除点
    removePointByKey(key) {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      this.pointEditEntity.markerList.forEach((item) => {
        if (item._key == key) {
          this.pointNum -= 1;
          viewer.entities.remove(item);
          this.pointEditEntity.markerList.splice(key - 1, 1);
          this.$emit("pointNum", this.pointNum, this.currPointList);
        }
      });
    },
    // 在线上新增航点
    addPointInline(pointList, key) {
      this.removeLineByKey(key);
      // for (let i = this.pointNum; i > key; i--) {
      //   this.pointEditEntity.markerList.forEach((item) => {
      //     if (item._key == i) {
      //       item._key += 1;
      //     }
      //   });
      //   this.pointEditEntity.pathList.forEach((item) => {
      //     if (item._key == i) {
      //       item._key += 1;
      //     }
      //   });
      // }

      // this.drawPoint(pointList, key + 1, true);
      // this.pointNum += 1;

      // this.redrawLine(key + 1);
      // this.$emit("pointNum", this.pointNum, this.currPointList);

      // 画插入的点
      this.drawPoint(pointList, key + 1, true, true);
      this.pointNum += 1;
      // 画新的两条线
      this.redrawLine(key + 1);
      this.$emit("pointNum", this.pointNum, this.currPointList);
    },
    // 移除单个选中航点(去除航点并重新连线)
    removePoint() {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      if (this.pointNum == 0) return;
      let key = this.pointIndex;
      if (key == 0) return;
      let list = [];
      // 移除该点
      this.removePointByKey(key);

      // 移除前一条线
      if (key != 1) {
        this.removeLineByKey(key - 1);
      }
      // 移除后一条线
      if (key != this.pointNum + 1) {
        this.removeLineByKey(key);
      }

      this.currPointList.splice(this.pointIndex - 1, 1);
      this.$emit("edit", false, this.pointIndex - 1, []);

      let updatePotIdx = true;
      if (key != 1 && key != this.pointNum + 1) {
        list = [...this.currPointList[key - 2], ...this.currPointList[key - 1]];
        if (this.getTwoPointsDistance3D(list)[0] >= 2000) {
          // 删除点时检查是否超过2km
          // this.overTwoKM = true; // 可以移动
          // this.$emit("showTolongWarning", "航点距离超过2km！");
          this.$message.warning("航线超过2km，已自动加入航点");
          this.drawPath(list, key - 1);
          this.addPointInline([
            (list[0] + list[3]) / 2,
            (list[1] + list[4]) / 2,
            (list[2] + list[5]) / 2
          ], key - 1);
          updatePotIdx = false;
        } else {
          this.drawPath(list, key - 1);
        }
      }

      // 更新航点编号label
      if (updatePotIdx) {
        for (let i = this.pointIndex; i <= this.pointNum + 1; i++) {
          this.pointEditEntity.markerList.forEach((item) => {
            if (item._key == i) {
              item._key -= 1;
              item.label.text = '航点' + (i - 1)
            }
          });
          this.pointEditEntity.pathList.forEach((item) => {
            if (item._key == i) {
              item._key -= 1;
            }
          });
        }
        if (key == 1) {
          this.pointEditEntity.markerList.forEach((item) => {
            if (item._key == 1) {
              item.point.color = Cesium.Color.fromRgba(0xff58ca1f);
            }
          });
        }
      }

      // if (key != 1 && key != this.pointNum + 1) {
      //   list = [...this.currPointList[key - 2], ...this.currPointList[key - 1]];
      //   this.drawPath(list, key - 1);
      // }

      // for (let i = this.pointIndex; i <= this.pointNum + 1; i++) {
      //   this.pointEditEntity.markerList.forEach((item) => {
      //     if (item._key == i) {
      //       item._key -= 1;
      //       item.label.text = '航点' + (i - 1)
      //     }
      //   });
      //   this.pointEditEntity.pathList.forEach((item) => {
      //     if (item._key == i) {
      //       item._key -= 1;
      //     }
      //   });
      // }
      // if (key == 1) {
      //   this.pointEditEntity.markerList.forEach((item) => {
      //     if (item._key == 1) {
      //       item.point.color = Cesium.Color.fromRgba(0xff58ca1f);
      //     }
      //   });
      // }
      this.getDistance(this.currPointList);
      this.getDistanceTakeOffLandAlt(this.currPointList);
      this.pointIndex = 0;
      this.$emit("pointIndex", 1);
    },
    // 移除全部航点
    removeAllPoints() {
      if (this.pointNum == 0) return;
      this.pointEditEntity.markerList.forEach((item) => {
        this.viewer.entities.remove(item);
      });
      this.pointEditEntity.pathList.forEach((item) => {
        this.viewer.entities.remove(item);
      });
      this.pointEditEntity.labelList.forEach((item) => {
        this.viewer.entities.remove(item);
      });
      this.pointEditEntity.markerList = [];
      this.pointEditEntity.pathList = [];
      this.pointEditEntity.labelList = [];
      this.currPointList = [];
      this.pointNum = 0;
      this.pointIndex = 0;
      this.$emit("pointNum", this.pointNum, this.currPointList);
      this.$emit("lineLength", 0);
    },

    // 计算航线长度
    getDistance(list) {
      let Cesium = this.Cesium, pointList = [];
      // pointList.push(this.nestPosition);
      list.forEach((item) => {
        pointList.push(item);
      });
      // pointList.push(this.nestPosition);
      if (pointList.length < 2) return;
      let geodesic = new Cesium.EllipsoidGeodesic();
      this.lineLength = 0;
      if(this.mold==0){
        for (let i = 0; i < pointList.length - 1; i++) {
        let start = Cesium.Cartographic.fromDegrees(
          pointList[i][0],
          pointList[i][1],
          pointList[i][2]
        );
        let end = Cesium.Cartographic.fromDegrees(
          pointList[i + 1][0],
          pointList[i + 1][1],
          pointList[i + 1][2]
        );
        geodesic.setEndPoints(start, end);
        this.lineLength += Math.round(geodesic.surfaceDistance);
      }
      }
      else{
          for (let i = 1; i < pointList.length - 2; i++) {
          let start = Cesium.Cartographic.fromDegrees(
            pointList[i][0],
            pointList[i][1],
            pointList[i][2]
          );
          let end = Cesium.Cartographic.fromDegrees(
            pointList[i + 1][0],
            pointList[i + 1][1],
            pointList[i + 1][2]
          );
          geodesic.setEndPoints(start, end);
          let distance = Math.round(geodesic.surfaceDistance);
          let height = Math.abs(pointList[i][2] - pointList[i + 1][2]);
          this.lineLength += Math.round(Math.sqrt(distance * distance + height * height));
        }
      }
      this.$emit("lineLength", this.lineLength);
    },
    // 有起降高度的航线长度（不算返航）
    getDistanceTakeOffLandAlt(list) {
      if(this.takeOffLandAlt === 0){
        return
      }
      let Cesium = this.Cesium, pointList = [];
      // pointList.push(this.nestPosition);
      // 飞机需要先从机巢直线飞到起降高度的位置再开始执行航线
      pointList.push([window.nestPosition[0], window.nestPosition[1], this.takeOffLandAlt]);
      // 在起降高度的位置平移飞到第一个航线点
      pointList.push([list[0][0], list[0][1], this.takeOffLandAlt]);
      list.forEach((item) => {
        pointList.push(item);
      });
      if (pointList.length < 1) return;
      let geodesic = new Cesium.EllipsoidGeodesic();
      this.lineTakeOffLandAltLength = 0;
      let index = this.mold == 0 ? 1 : 2
      for (let i = 0; i < pointList.length - index; i++) {
        let start = Cesium.Cartographic.fromDegrees(
          pointList[i][0],
          pointList[i][1],
          pointList[i][2]
        );
        let end = Cesium.Cartographic.fromDegrees(
          pointList[i + 1][0],
          pointList[i + 1][1],
          pointList[i + 1][2]
        );
        geodesic.setEndPoints(start, end);
        let distance = Math.round(geodesic.surfaceDistance);
        let height = Math.abs(pointList[i][2] - pointList[i + 1][2]);
        this.lineTakeOffLandAltLength += Math.round(Math.sqrt(distance * distance + height * height));
      }

      this.$emit("lineTakeOffLandAltLength", this.lineTakeOffLandAltLength);

      // 获取任务长度(纯航线的长度)
      this.taskLength=0
      for (let j = 0; j < list.length - 1; j++) {
        let start = Cesium.Cartographic.fromDegrees(
          list[j][0],
          list[j][1],
          list[j][2]
        );
        let end = Cesium.Cartographic.fromDegrees(
          list[j + 1][0],
          list[j + 1][1],
          list[j + 1][2]
        );
        geodesic.setEndPoints(start, end);
        let distance = Math.round(geodesic.surfaceDistance);
        let height = Math.abs(list[j][2] -list[j + 1][2]);
        this.taskLength += Math.round(Math.sqrt(distance * distance + height * height));
      }
      this.$emit("taskLength", this.taskLength);
    },
    // 计算两个航点间距离
    getTwoPointsDistance(pointList) {
      if (pointList.length < 6) return;
      let Cesium = this.Cesium;
      let geodesic = new Cesium.EllipsoidGeodesic();
      let distanceList = [];
      for (let i = 0; i < pointList.length - 3; i+=3) {
        let start = Cesium.Cartographic.fromDegrees(
          pointList[i],
          pointList[i + 1],
          pointList[i + 2]
        );
        let end = Cesium.Cartographic.fromDegrees(
          pointList[i + 3],
          pointList[i + 4],
          pointList[i + 5]
        );
        geodesic.setEndPoints(start, end);
        let distance = Math.round(geodesic.surfaceDistance);
        distanceList.push(distance);
      }
      return distanceList;
    },
    // 计算两个点间三维距离
    getTwoPointsDistance3D(pointList, p=0) {
      if (pointList.length < 6) return;
      let Cesium = this.Cesium;
      let geodesic = new Cesium.EllipsoidGeodesic();
      let distanceList = [];
      for (let i = 0; i < pointList.length - 3; i+=3) {
        let start = Cesium.Cartographic.fromDegrees(
          pointList[i],
          pointList[i + 1]
        );
        let end = Cesium.Cartographic.fromDegrees(
          pointList[i + 3],
          pointList[i + 4]
        );
        geodesic.setEndPoints(start, end);
        let dis = geodesic.surfaceDistance, h = pointList[i + 2] - pointList[i + 5];
        let dis1 = Math.sqrt( dis*dis + h*h );
        if (p > 0) {
          dis1 = Number(dis1.toFixed(p));
        } else {
          dis1 = Math.round(dis1);
        }
        distanceList.push(dis1);
      }
      return distanceList;
    },
    handleClickWeather({ id }, i) {
      let index = `${id}_${i}`;
      this.activeWeatherData = this.activeWeatherData == index ? null : index;
    },

    // 电子围栏，禁飞区、适航区编辑
    /**
     * 切换编辑模式
     * mode: 编辑模式，disable禁飞区编辑，enable适航区编辑，null关闭编辑
     */
    changeFlyAreaEditMode(mode) {
      this.flyAreaEditMode = mode;
    },
    // 实时绘制禁飞区、适航区
    handleFlyAreaEdit() {
      this.editingFence = true;
      const lng = this.currPosition[0], lat = this.currPosition[1], height = this.currPosition[2];
      const {
        areaColor: { r, g, b },
        lineColor: { r1, g1, b1}
      } = this.fenceColor[this.flyAreaEditMode];
      this.coordList.push(lng, lat, height);

      // 绘制点
      let point = this.viewer.entities.add({
        position: new Cesium.Cartesian3.fromDegrees(lng, lat, height),
        point: {
          pixelSize: 6,
          color: Cesium.Color.WHITE,
        },
      });
      this.drawingFenceObj.fencePoints.push(point);

      // 绘制区域
      if (this.coordList.length <= 6) {
        let fence = this.viewer.entities.add({
          polyline: {
            positions: new Cesium.CallbackProperty(() => {
              let pointList = this.coordList;
              pointList = [...pointList, pointList[0], pointList[1], pointList[2]];
              return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
            }, false),
            width: 1.5,
            material: Cesium.Color.fromBytes(r1, g1, b1, 255),
            // disableDepthTestDistance: Number.POSITIVE_INFINITY,
            clampToGround: true,
          },
          polygon: {
            hierarchy: new Cesium.CallbackProperty(()=> {
              let pointList = this.coordList;
              return new Cesium.PolygonHierarchy(Cesium.Cartesian3.fromDegreesArrayHeights(pointList));
            }, false),
            fill: true,
            material: Cesium.Color.fromBytes(r, g, b, 255*0.2)
          },
        });
        this.drawingFenceObj.fenceArea = fence;
      }
      
      this.label1 && this.drawingFenceObj.labelList.push(this.label1);
      this.label2 && this.viewer.entities.remove(this.label2);
      this.label1 = null;
      this.label2 = null;
    },
    updateLabel() {
      let length = this.coordList.length;
      let point1 = [this.coordList[0], this.coordList[1], this.coordList[2]];
      let point2 = [this.coordList[length-3], this.coordList[length-2], this.coordList[length-1]];
      let point3 = [this.coordList[length-6], this.coordList[length-5], this.coordList[length-4]];

      this.label1 && this.viewer.entities.remove(this.label1);
      this.label1 = this.getLengthLabel(point2, point3);
      if (length > 6) {
        this.label2 && this.viewer.entities.remove(this.label2);
        this.label2 = this.getLengthLabel(point1, point2);

        this.label3 && this.viewer.entities.remove(this.label3);
        this.label3 = this.updateFenceArea();
      }
    },
    // 围栏边长
    getLengthLabel(point1, point2, show = true) {
      let position = [
        (point1[0] + point2[0]) / 2,
        (point1[1] + point2[1]) / 2,
        (point1[2] + point2[2]) / 2,
      ]
      let distance = turf.distance(point1, point2, {
        units: 'kilometers'
      }) * 1000;

      let label = this.viewer.entities.add({
        type: 'fencedistance',
        position: new Cesium.Cartesian3.fromDegrees(position[0], position[1], position[2]),
        label: {
          text: distance.toFixed(2) + ' m',
          // text: '航点',
          font: "10px sans-serif",
          fillColor: Cesium.Color.WHITE,
          showBackground: true,
          backgroundColor: Cesium.Color.fromBytes(0, 0, 0, 255*0.4),
          pixelOffset: new Cesium.Cartesian2(0, -20),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, this.editingFence ? 20000000 : 5000),
        },
        show: show,
      });
      return label;
    },
    // 围栏面积
    updateFenceArea(pointList = this.coordList, show = true) {
      let list = [];
      pointList = [...pointList, pointList[0], pointList[1], pointList[2]];
      for (let i = 0; i < pointList.length; i+=3) {
        list.push([pointList[i], pointList[i+1], pointList[i+2]]);
      }

      let polygon = turf.polygon([list]);
      let center = turf.centerOfMass(polygon);
      let area = turf.area(polygon);
      const { coordinates } = center.geometry;
      // console.log(coordinates, area);
      let label = this.viewer.entities.add({
        type: 'fencearea',
        position: new Cesium.Cartesian3.fromDegrees(coordinates[0], coordinates[1], 0),
        label: {
          text: area.toFixed(2) + ' m²',
          // text: '航点',
          font: "10px sans-serif",
          fillColor: Cesium.Color.WHITE,
          showBackground: true,
          backgroundColor: Cesium.Color.fromBytes(0, 0, 0, 255*0.4),
          pixelOffset: new Cesium.Cartesian2(0, -20),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, this.editingFence ? 20000000 : 5000),
        },
        show: show,
      });
      return label;
    },
    // 结束绘制
    finishFlyAreaEdit() {
      this.editingFence = false;
      let pointList = this.coordList;
      pointList.splice(-3, pointList.length);

      this.label1 && this.viewer.entities.remove(this.label1);
      this.label2 && this.viewer.entities.remove(this.label2);
      this.drawingFenceObj.labelList.push(this.label3);
      this.label1 = null;
      this.label2 = null;
      this.label3 = null;

      if (pointList.length && pointList.length < 9) {
        this.drawingFenceObj.fenceArea && this.viewer.entities.remove(this.drawingFenceObj.fenceArea);
        this.drawingFenceObj.fencePoints.forEach(item => {
          this.viewer.entities.remove(item)
        });
        this.drawingFenceObj.labelList.forEach(item => {
          this.viewer.entities.remove(item)
        })
        this.drawingFenceObj = {
          fencePoints: [],
          fenceArea: null,
          labelList: [],
        };
        this.coordList = [];
        return
      }

      if (this.fenceKey) {
        this.fenceKey += 1
      } else {
        this.fenceKey =  1
      }

      let length = this.coordList.length;
      let point1 = [this.coordList[0], this.coordList[1], this.coordList[2]];
      let point2 = [this.coordList[length-3], this.coordList[length-2], this.coordList[length-1]];
      let label = this.getLengthLabel(point1, point2);
      this.drawingFenceObj.labelList.forEach(label => {
        label._label._distanceDisplayCondition._value._far = 5000
      });

      switch (this.flyAreaEditMode) {
        case 'disable':
          this.drawDisableArea({
            key: this.fenceKey,
            pointList: pointList,
            fencePoints: this.drawingFenceObj.fencePoints,
            labelList: this.drawingFenceObj.labelList,
          });
          break;
        case 'enable':
          this.drawEnableArea({
            key: this.fenceKey,
            pointList: pointList,
            fencePoints: this.drawingFenceObj.fencePoints,
            labelList: this.drawingFenceObj.labelList,
          });
          break;
      }

      this.coordList = [];
      this.drawingFenceObj.fenceArea && this.viewer.entities.remove(this.drawingFenceObj.fenceArea);
      // this.drawingFenceObj.labelList.forEach(item => {
      //   this.viewer.entities.remove(item)
      // })
      this.drawingFenceObj = {
        fencePoints: [],
        fenceArea: null,
        labelList: [],
      };
      this.$emit('finishFlyAreaEdit', this.fenceKey, pointList);
    },
    // 电子围栏拐点
    drawFencePoints(pointList, show = true) {
      let entityList = [];
      for (let i = 0; i < pointList.length; i+=3) {
        let point = this.viewer.entities.add({
          position: new Cesium.Cartesian3.fromDegrees(pointList[i], pointList[i+1], pointList[i+2]),
          point: {
            pixelSize: 6,
            color: Cesium.Color.WHITE,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          scaleByDistance : new Cesium.NearFarScalar(5000, 1, 50000, 0),
          },
          show: show,
        });
        entityList.push(point);
      }
      return entityList
    },
    // 电子围栏边长标签
    drawFenceLabel(pointList, show = true) {
      let labelList = [];
      for (let i = 0; i < pointList.length; i+=3) {
        let label = this.getLengthLabel(
          [pointList[i], pointList[i+1], pointList[i+2]],
          [pointList[i+3], pointList[i+4], pointList[i+5]],
          show,
        )
        labelList.push(label)
      }
      let label = this.updateFenceArea(pointList, show);
      labelList.push(label);

      return labelList
    },
    // 禁飞区
    drawDisableArea({ key, name = "新建禁飞区", pointList, fencePoints = null, labelList = null, bufferWidth = this.banRange, show = true }) {
      let viewer = this.viewer;
      const {
        areaColor: { r, g, b },
        lineColor: { r1, g1, b1}
      } = this.fenceColor.disable;
      pointList = [...pointList, pointList[0], pointList[1], pointList[2]];
      let fence = viewer.entities.add({
        type: 'fence',
        polyline: {
          positions: new Cesium.Cartesian3.fromDegreesArrayHeights(pointList),
          width: 1.5,
          material: Cesium.Color.fromBytes(r1, g1, b1, 255),
          // disableDepthTestDistance: Number.POSITIVE_INFINITY,
          clampToGround: true,
        },
        polygon: new Cesium.PolygonGraphics({
          hierarchy: new Cesium.PolygonHierarchy(Cesium.Cartesian3.fromDegreesArrayHeights(pointList)),
          // extrudedHeight: new Cesium.CallbackProperty(() => {
          //   return viewer.scene.mode == 3 ? undefined : 0
          // }),
          fill: true,
          material: Cesium.Color.fromBytes(r, g, b, 255*0.2),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        }),
        zIndex: 99,
        show: show,
      });
      let label = viewer.entities.add({
        type: 'fence',
        position: new Cesium.Cartesian3.fromDegrees(pointList[0], pointList[1], pointList[2]),
        label: {
          text: name,
          // text: '航点',
          font: "10px sans-serif",
          fillColor: Cesium.Color.WHITE,
          showBackground: true,
          backgroundColor: Cesium.Color.fromBytes(0, 0, 0, 255*0.6),
          pixelOffset: new Cesium.Cartesian2(0, -20),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          // scaleByDistance : new Cesium.NearFarScalar(90, 1, 250, 0.3),
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 60000),
        },
        show: show,
      });

      let list = [], holeList = [];
      for (let i = 0; i < pointList.length; i+=3) {
        list.push([pointList[i], pointList[i+1], pointList[i+2]]);
        holeList.push(pointList[i], pointList[i+1])
      }
      var polygon = turf.polygon([list], { name });
      var buffered = turf.buffer(polygon, bufferWidth/1000, {units: 'kilometers'});
      let bufferCoordList = [];
      // buffered.geometry.coordinates[0].forEach(item => {
      //   bufferCoordList = [...bufferCoordList, ...item];
      // })
      if (buffered.geometry.coordinates.length > 1) {
        buffered.geometry.coordinates.forEach(item => {
          item[0].forEach(children => {
            bufferCoordList = [...bufferCoordList, ...children];
          })
        })
      } else {
        buffered.geometry.coordinates[0].forEach(item => {
          bufferCoordList = [...bufferCoordList, ...item];
        })
      }

      let buffer = viewer.entities.add({
        type: 'fence',
        polygon: {
          hierarchy: {
            positions: Cesium.Cartesian3.fromDegreesArray(bufferCoordList),
            holes: [
              {
                positions: Cesium.Cartesian3.fromDegreesArray(holeList)
              }
            ],
          },
          fill: true,
          material: Cesium.Color.fromBytes(r, g, b, 255*0.5),
        },
        show: show,
      });

      pointList.splice(-3, pointList.length);
      this.fenceStore[key] = {
        type: 'disable',
        entities: {
          points: fencePoints || this.drawFencePoints(pointList, show),
          fence: fence,
          buffer: buffer,
          label: label,
          labelList: labelList || this.drawFenceLabel([...pointList, pointList[0], pointList[1], pointList[2]], show),
        },
        bufferPositions: bufferCoordList,
        info: {
          key,
          name: name,
        },
        buffered
      }
    },
    // 适航区
    drawEnableArea({ key, name = '新建适航区', pointList, fencePoints = null, labelList = null, bufferWidth = this.suitRange, show = true }) {
      const {
        areaColor: { r, g, b },
        lineColor: { r1, g1, b1}
      } = this.fenceColor.enable;
      pointList = [...pointList, pointList[0], pointList[1], pointList[2]];

      let list = [], holeList = [];
      for (let i = 0; i < pointList.length; i+=3) {
        list.push([pointList[i], pointList[i+1], pointList[i+2]]);
        holeList.push(pointList[i], pointList[i+1])
      }
      var polygon = turf.polygon([list]);
      var buffered = turf.buffer(polygon, -bufferWidth/1000, {units: 'kilometers'});
      let bufferCoordList = [];
      buffered.geometry.coordinates[0].forEach(item => {
        bufferCoordList = [...bufferCoordList, ...item];
      })

      let fence = this.viewer.entities.add({
        type: 'fence',
        polyline: {
          positions: new Cesium.Cartesian3.fromDegreesArrayHeights(pointList),
          width: 1.5,
          material: Cesium.Color.fromBytes(r1, g1, b1, 255),
          clampToGround: true,
        },
        polygon: new Cesium.PolygonGraphics({
          hierarchy: new Cesium.PolygonHierarchy(Cesium.Cartesian3.fromDegreesArray(bufferCoordList)),
          fill: true,
          material: Cesium.Color.fromBytes(r, g, b, 255*0.2),
          // extrudedHeight: new Cesium.CallbackProperty(() => {
          //   return viewer.scene.mode == 2 ? 0 : undefined
          // }),
        }),
        show: show,
      });

      let label = viewer.entities.add({
        type: 'fence',
        position: new Cesium.Cartesian3.fromDegrees(pointList[0], pointList[1], pointList[2]),
        label: {
          text: name,
          // text: '航点',
          font: "10px sans-serif",
          fillColor: Cesium.Color.WHITE,
          showBackground: true,
          backgroundColor: Cesium.Color.fromBytes(0, 0, 0, 255*0.6),
          pixelOffset: new Cesium.Cartesian2(0, -20),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          // scaleByDistance : new Cesium.NearFarScalar(90, 1, 250, 0.3),
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 60000),
        },
        show: show,
      });

      let buffer = this.viewer.entities.add({
        type: 'fence',
        polygon: {
          hierarchy: {
            positions: Cesium.Cartesian3.fromDegreesArray(holeList),
            holes: [
              {
                positions: Cesium.Cartesian3.fromDegreesArray(bufferCoordList)
              }
            ],
          },
          fill: true,
          material: Cesium.Color.fromBytes(r, g, b, 255*0.5),
        },
        show: show,
      });

      pointList.splice(-3, pointList.length);
      this.fenceStore[key] = {
        type: 'enable',
        entities: {
          points: fencePoints || this.drawFencePoints(pointList, show),
          fence: fence,
          buffer: buffer,
          label: label,
          labelList: labelList || this.drawFenceLabel([...pointList, pointList[0], pointList[1], pointList[2]], show),
        },
        bufferPositions: holeList,
        info: {
          key,
          name: name,
        }
      }
    },
    // 计算缓冲区
    getBufferPositoins({ pointList, bufferWidth, haveAlt = true }) {
      let list = [], bufferCoordList = [];
      if (haveAlt) {
        for (let i = 0; i < pointList.length; i+=3) {
          list.push([pointList[i], pointList[i+1], pointList[i+2]]);
        }
      } else {
        for (let i = 0; i < pointList.length; i+=2) {
          list.push([pointList[i], pointList[i+1], 0]);
        }
      }
      let polygon = turf.polygon([list]);
      let buffered = turf.buffer(polygon, bufferWidth/1000, {units: 'kilometers'});
      buffered.geometry.coordinates[0].forEach(item => {
        bufferCoordList = [...bufferCoordList, ...item];
      })
      return bufferCoordList;
    },
    // 添加围栏
    addFence({ key, name, type, pointList, show, banRange = this.banRange, suitRange = this.suitRange }) {
      if (this.viewer) {
        switch (type) {
          case 1:
            this.drawEnableArea({
              key,
              name,
              pointList,
              bufferWidth: suitRange,
              show,
            })
            break;
          case 2:
            this.drawDisableArea({
              key,
              name,
              pointList,
              bufferWidth: banRange,
              show,
            })
            break;
        }
      } else {
        setTimeout(() => {
          this.addFence({ key, name, type, pointList, show, banRange, suitRange });
        }, 500);
      }
    },
    // 删除围栏，无key值时清除所有围栏
    deleteFence(key = null) {
      if (key !== null) {
        let entities = this.fenceStore[key].entities;
        for (let key1 in entities) {
          if (entities[key1] instanceof Array) {
            entities[key1].forEach(item => {
              this.viewer.entities.remove(item)
            })
          } else {
            this.viewer.entities.remove(entities[key1])
          }
        }
        this.fenceStore[key] = null;
      } else {
        for (let key in this.fenceStore) {
          let entities = this.fenceStore[key].entities;
          for (let key1 in entities) {
            if (entities[key1] instanceof Array) {
              entities[key1].forEach(item => {
                this.viewer.entities.remove(item)
              })
            } else {
              this.viewer.entities.remove(entities[key1])
            }
          }
        }
        this.fenceStore = {};
      }
    },
    // 定位围栏
    flytoFence(key) {
      this.viewer.flyTo(this.fenceStore[key].entities.points, {
        offset: {
          heading: Cesium.Math.toRadians(0.0),
          pitch: Cesium.Math.toRadians(-90.0),
        },
        duration: 0.5
      })
    },
    // 切换围栏显示状态
    changeFenceShow({ key = null, show = null }) {
      if (key) {
        let entities = this.fenceStore[key].entities;
        for (let key1 in entities) {
          if (entities[key1] instanceof Array) {
            entities[key1].forEach(item => {
              item.show = show ? show : !item.show
            })
          } else {
            entities[key1].show = show ? show : !entities[key1].show
          }
        }
      } else {
        for (let key in this.fenceStore) {
          let entities = this.fenceStore[key].entities;
          for (let key1 in entities) {
            if (entities[key1] instanceof Array) {
              entities[key1].forEach(item => {
                item.show = show ? show : !item.show
              })
            } else {
              entities[key1].show = show ? show : !entities[key1].show
            }
          }
        }
      }
    },
    // 修改围栏名称
    changeFenceName({ key, name }) {
      this.fenceStore[key].entities.label._label._text.setValue(name)
    },
    // 判断点是否在多边形内
    booleanPointInPolygon({ pointPosition, polygonPositions }) {
      let list = [];
      for (let i = 0; i < polygonPositions.length; i+=2) {
        list.push([polygonPositions[i], polygonPositions[i+1]]);
      }
      let pt = turf.point(pointPosition);
      let poly = turf.polygon([list]);
      let res = turf.booleanPointInPolygon(pt, poly);
      return res
    },
    // 计算点到多边形最短距离
    pointToLineDistance({ pointPosition, polygonPositions }) {
      let list = [];
      for (let i = 0; i < polygonPositions.length; i+=2) {
        list.push([polygonPositions[i], polygonPositions[i+1]]);
      }
      let pt = turf.point(pointPosition);
      let line = turf.lineString(list);
      var distance = turf.pointToLineDistance(pt, line, {units: 'miles'});
      return distance;
    },
    // 检测无人机是否进入禁飞区或飞出适航区
    areaDetection(item) {
      const { longitude, latitude } = item.aircraftLocation;
      if (this.isNullLonLat(longitude) || this.isNullLonLat(latitude)) return;

      let position = [longitude, latitude], disableFenceList = [], enableFenceList = [];
      for (let key in this.fenceStore) {
        const { type, bufferPositions, info } = this.fenceStore[key];
        if (type == 'disable') {
          disableFenceList.push({
            bufferPositions,
            info
          })
        } else {
          enableFenceList.push({
            bufferPositions,
            info
          })
        }
      }
      let inDisable = false, inEnable = false, disableFenceInfo = {};
      if (!this.notifyList[item.id]) {
        this.notifyList[item.id] = {
          disableNotify: false,
          enableNotify: false,
        }
      }
      
      if (disableFenceList.length) {
        disableFenceList.forEach(item => {
          let res = this.booleanPointInPolygon({
            pointPosition: position,
            polygonPositions: item.bufferPositions,
          })
          if (res) {
            disableFenceInfo = item.info;
            // console.log(disableFenceInfo, item);
          }
          inDisable = inDisable || res;
        });
        if (inDisable && !this.notifyList[item.id].disableNotify) {
          this.notifyList[item.id].disableNotify = true;
          this.fenceNotify({
            type: 'disable',
            fenceInfo: disableFenceInfo,
            nestInfo: item,
          });
          // this.$notify({
          //   title: '电子围栏告警',
          //   // message: `${item.nestName}无人机进入禁飞区！}`,
          //   dangerouslyUseHTMLString: true,
          //   message: `
          //     <div style="display: flex;flex-direction: column;">
          //       <span>无人机进入禁飞区！</span>
          //       <span>基站：${item.nestName}</span>
          //       <span>时间：${this.$moment(new Date()).format("YYYY[-]MM[-]DD[ ]HH[:]mm[:]ss")}</span>
          //     </div>
          //   `,
          //   duration: 0,
          //   type: 'warning',
          //   offset: 100,
          // });
        }
        if (!inDisable) {
          this.notifyList[item.id].disableNotify = false;
        }
      }
      if (enableFenceList.length) {
        enableFenceList.forEach(item => {
          let res = this.booleanPointInPolygon({
            pointPosition: position,
            polygonPositions: item.bufferPositions,
          })
          inEnable = inEnable || res;
        })
        if (!inEnable && !this.notifyList[item.id].enableNotify) {
          enableFenceList.forEach((item, i) => {
            let res = this.pointToLineDistance({
              pointPosition: position,
              polygonPositions: item.bufferPositions,
            })
            enableFenceList[i].distance = res
          })
          enableFenceList.sort((a, b) => {
            return a.distance - b.distance;
          })

          this.notifyList[item.id].enableNotify = true;
          setTimeout(() => {
            this.fenceNotify({
              type: 'enable',
              fenceInfo: enableFenceList[0].info,
              nestInfo: item,
            });
          }, 100);
          // setTimeout(() => {
          //   this.$notify({
          //     title: '电子围栏告警',
          //     // message: `${item.nestName}无人机飞出适飞区！`,
          //     dangerouslyUseHTMLString: true,
          //     message: `
          //       <div style="display: flex;flex-direction: column;">
          //         <span>无人机飞出适飞区！</span>
          //         <span>基站：${item.nestName}</span>
          //         <span>时间：${this.$moment(new Date()).format("YYYY[-]MM[-]DD[ ]HH[:]mm[:]ss")}</span>
          //       </div>
          //     `,
          //     duration: 0,
          //     type: 'warning',
          //     offset: 100,
          //   });
          // }, 100);
        }
        if (inEnable) {
          this.notifyList[item.id].enableNotify = false;
        }
      }
    },
    // 电子围栏告警
    fenceNotify({ type, fenceInfo, nestInfo}) {
      const h = this.$createElement;
      this.$notify({
        title: type == 'disable' ? '禁飞区告警' : '适航区告警',
        // title: h(
        //   'div',
        //   {
        //     style: "display: flex; flex-direction: column;"
        //   },
        //   [
        //     h(
        //       'span',
        //       null,
        //       [
        //         h('span', null, '无人机'),
        //         h('span', null, type == 'disable' ? '飞入禁飞区' : '飞出适航区'),
        //         h('span', null, type == 'disable' ? '：' : ''),
        //         h(
        //           'span',
        //           {
        //             style: `color: ${this.$store.state.themes == 'blue' ? '#1CC1FF' : '#11FFF1'}; cursor: pointer;`,
        //             on: {
        //               click: () => {
        //                 console.log(fenceInfo.key);
        //                 this.flytoFence(fenceInfo.key)
        //               }
        //             }
        //           },
        //           // type == 'disable' ? `${fenceInfo.name}` : ''
        //           fenceInfo.name,
        //         ),
        //         h('span', null, '！'),
        //       ]
        //     )
        //   ]
        // ),
        dangerouslyUseHTMLString: true,
        // message: `
        //   <div style="display: flex;flex-direction: column;">
        //     <span @click="flytoFence(${fenceInfo.key})">无人机${type == 'disable' ? `飞入禁飞区：${fenceInfo.name}` : '飞出适飞区'}！</span>
        //     <span>基站：${nestInfo.nestName}</span>
        //     <span>时间：${this.$moment(new Date()).format("YYYY[-]MM[-]DD[ ]HH[:]mm[:]ss")}</span>
        //   </div>
        // `,
        message: h(
          'div',
          {
            style: "display: flex; flex-direction: column;"
          },
          [
            h(
              'span',
              null,
              [
                h('span', {style: 'font-size: 0.14rem; color: rgba(255,255,255,0.8);'}, '无人机'),
                h('span', {style: 'font-size: 0.14rem; color: rgba(255,255,255,0.8);'}, type == 'disable' ? '飞入禁飞区' : '飞出适航区'),
                // h('span', {style: 'font-size: 0.14rem; color: rgba(255,255,255,0.8);'}, type == 'disable' ? '：' : ''),
                h(
                  'span',
                  {
                    style: `color: ${this.$store.state.themes == 'blue' ? '#1CC1FF' : '#11FFF1'}; cursor: pointer; font-size: 0.14rem`,
                    on: {
                      click: () => {
                        console.log(fenceInfo.key);
                        this.flytoFence(fenceInfo.key)
                      }
                    }
                  },
                  fenceInfo.name,
                ),
                h('span', {style: 'font-size: 0.14rem; color: rgba(255,255,255,0.8);'}, '！'),
              ]
            ),
            h(
              'span',
              null,
              [
                h(
                  'span',
                  {
                    style: 'color: rgba(255,255,255,0.6);',
                  },
                  '基站：'
                ),
                h(
                  'span',
                  {
                    style: `color: ${this.$store.state.themes == 'blue' ? '#1CC1FF' : '#11FFF1'}; cursor: pointer;`,
                    on: {
                      click: () => {
                        let position = [nestInfo.lon, nestInfo.lat, 2000];
                        this.flyToPosition(position, 0.5);
                      }
                    }
                  },
                  nestInfo.nestName
                ),
              ]
            ),
            h(
              'span',
              {
                style: 'color: rgba(255,255,255,0.6);',
              },
              `时间：${this.$moment(new Date()).format("YYYY[-]MM[-]DD[ ]HH[:]mm[:]ss")}`),
          ]
        ),
        duration: 0,
        type: 'warning',
        offset: 100,
        customClass: "homeNotify",
      });
    },
    // 禁飞区限制航线统一处理
    settleBanFly(airLineList) {
      if (this.banFlyAreaList.length === 0) {
        Object.keys(this.fenceStore).forEach(key=>{
          if (this.fenceStore[key].type === "disable") {
            this.banFlyAreaList.push(this.fenceStore[key].buffered);
          }
        });
        // TODO 加入大疆的禁飞区
        const resMap = new Map();
        let res = banFlyData.filter(
          list => !resMap.has(list.name) && resMap.set(list.name, 1)
        );
        //
        if (res.length > 0) {
          for (let i=0; i<res.length; i++) {
            let item = res[i];
            if (this.isAroundNest(item.lng, item.lat)) {
              item.sub_areas && item.sub_areas.forEach(area => {
                if (area.polygon_points) {
                  if (area.height === 0) {
                    //禁飞区
                    // console.log("area.polygon_points:", JSON.stringify(area.polygon_points), turf.polygon(area.polygon_points));
                    this.banFlyAreaList.push(turf.buffer(turf.polygon(area.polygon_points, { name: item.name }), 5/1000, {units: 'kilometers'}));
                  } else {
                    // 限高区
                    this.banFlyAreaList.push(turf.buffer(turf.polygon(area.polygon_points, { name: item.name, limitHeight: area.height }), 5/1000, {units: 'kilometers'}));
                  }
                }
              });
            }
          }
        }
      }
      // console.log("area.polygon_points:", this.banFlyAreaList);

      let polyline = airLineList.length > 1 ? turf.lineString(airLineList) : turf.point(airLineList[0]);
      let maxHeight = airLineList.reduce((prv, cur) => cur[2] > prv ? cur[2] : prv, 0), limHigh = null;
      // console.log("maxheight:", maxHeight);
      for (let i = 0; i < this.banFlyAreaList.length; i++) {
        let ban = this.banFlyAreaList[i];
        if (!ban) {
          continue;
        }
        if (!turf.booleanDisjoint(polyline, ban)) {
          if (ban.properties.limitHeight) {
            if (maxHeight > ban.properties.limitHeight) {
              limHigh = `当前为限高区，限高${ban.properties.limitHeight}`;
            }
          } else {
            return ["banFly", ban.properties.name];
          }
        }
      }
      if (limHigh) {
        return ["banFlyHeight", limHigh];
      }
      return ["pass"];
    },
    clearBanflyData() {
      this.banFlyAreaList = [];
    },
    isAroundNest(lng, lat) {
      let nest = window.nestPosition, delta = 1.5;
      if (lng > nest[0] - delta && lng < nest[0] + delta && lat > nest[1] - delta && lat < nest[1] + delta) {
        return true;
      }
      return false;
    },
    setUniformHeight(val) {
      this.defaultAlt = val;
    },


    //雪着色器
    getWeather_snow() {
      return 'uniform sampler2D colorTexture;\n' +
        'varying vec2 v_textureCoordinates;\n' +
        'float snow(vec2 uv,float scale)\n' +
        '{\n' +
        '    float time = czm_frameNumber / 180.0;\n' +
        '    float w=smoothstep(1.,0.,-uv.y*(scale/10.));if(w<.1)return 0.;\n' +
        '    uv+=time/scale;uv.y+=time*2./scale;uv.x+=sin(uv.y+time*.5)/scale;\n' +
        '    uv*=scale;vec2 s=floor(uv),f=fract(uv),p;float k=3.,d;\n' +
        '    p=.5+.35*sin(11.*fract(sin((s+p+scale)*mat2(7,3,6,5))*5.))-f;d=length(p);k=min(d,k);\n' +
        '    k=smoothstep(0.,k,sin(f.x+f.y)*0.01);\n' +
        '    return k*w;\n' +
        '}\n' +
        'void main(void){\n' +
        '     vec2 resolution = czm_viewport.zw;\n' +
        '     vec2 uv=(gl_FragCoord.xy*2.-resolution.xy)/min(resolution.x,resolution.y);\n' +
        '     vec3 finalColor=vec3(0);\n' +
        '     float c = 0.0;\n' +
        '     c+=snow(uv,30.)*.0;\n' +
        '     c+=snow(uv,20.)*.0;\n' +
        '     c+=snow(uv,15.)*.0;\n' +
        '     c+=snow(uv,10.);\n' +
        '     c+=snow(uv,8.);\n' +
        '     c+=snow(uv,6.);\n' +
        '     c+=snow(uv,5.);\n' +
        '     finalColor=(vec3(c));\n' +
        '     gl_FragColor = mix(texture2D(colorTexture, v_textureCoordinates), vec4(finalColor,1), 0.5);\n' +
        '}';
    },
    //雨着色器
    getWeather_rain() {
        return 'uniform sampler2D colorTexture;\n' +
          'varying vec2 v_textureCoordinates;\n' +
          '	float hash(float x){\n' +
          '	     return fract(sin(x*133.3)*13.13);\n' +
          '	 }\n' +
          '	void main(void){\n' +
          '	     float time = czm_frameNumber / 600.0;\n' +
          '	     vec2 resolution = czm_viewport.zw; \n' +
          '	     vec2 uv=(gl_FragCoord.xy*2.-resolution.xy)/min(resolution.x,resolution.y);\n' +
          '	     vec3 c=vec3(.6,.7,.8); \n' +
          '	     float a=.2;\n' +
          '	     float si=sin(a),co=cos(a);\n' +
          '	     uv*=mat2(co,-si,si,co);\n' +
          '	     uv*=length(uv+vec2(0,4.9))*.3+1.;\n' +
          '	     float v=1.-sin(hash(floor(uv.x*100.))*2.);\n' +
          '	     float b=clamp(abs(sin(20.*time*v+uv.y*(5./(2.+v))))-.95,0.,1.)*20.;\n' +
          '	     c*=v*b; \n' +
          '	     gl_FragColor = mix(texture2D(colorTexture, v_textureCoordinates), vec4(c,1), 0.5); \n' +
          '	}';
    },
    //雾气色器
    getWeather_fog() {
      return 'uniform sampler2D colorTexture;\n' +
        '  uniform sampler2D depthTexture;\n' +
        '  varying vec2 v_textureCoordinates;\n' +
        '  void main(void)\n' +
        '  {\n' +
        '      vec4 origcolor=texture2D(colorTexture, v_textureCoordinates);\n' +
        '      vec4 fogcolor=vec4(0.8,0.8,0.8,0.5);\n' +
        '      float depth = czm_readDepth(depthTexture, v_textureCoordinates);\n' +
        '      vec4 depthcolor=texture2D(depthTexture, v_textureCoordinates);\n' +
        '      float f=(depthcolor.r-0.7)/0.2;\n' +
        '      if(f<0.0) f=0.0;\n' +
        '      else if(f>1.0) f=1.0;\n' +
        '      gl_FragColor = mix(origcolor,fogcolor,f);\n' +
        '   }';
      // let viewer = this.viewer;
      // viewer.scene.skyAtmosphere.hueShift = -0.8;
      // viewer.scene.skyAtmosphere.saturationShift = -0.7;
      // viewer.scene.skyAtmosphere.brightnessShift = -0.33;
      // viewer.scene.fog.density = 0.01;
      // viewer.scene.fog.minimumBrightness = 0.8;
    },
    /**
     * 添加天气特效（雪，雨，雨夹雪）
     * @param:type 0-雨， 1-雪， 2-雨夹雪, 3-雾
     */
    cesiumWeather(type) {
      switch(type){
        case 0:
          this.viewer.scene.postProcessStages.add(
            new Cesium.PostProcessStage({
              fragmentShader: this.getWeather_rain(),
            })
          )
          break
        case 1:
          this.viewer.scene.postProcessStages.add(
            new Cesium.PostProcessStage({
              fragmentShader: this.getWeather_snow(),
            })
          )
          break
        case 2:
          this.viewer.scene.postProcessStages.add(
            new Cesium.PostProcessStage({
              fragmentShader: this.getWeather_rain(),
            })
          )
          this.viewer.scene.postProcessStages.add(
            new Cesium.PostProcessStage({
              fragmentShader: this.getWeather_snow(),
            })
          )
          break
        case 3:
          this.viewer.scene.postProcessStages.add(
            new Cesium.PostProcessStage({
              fragmentShader: this.getWeather_fog(),
            })
          )
          break
      }
      
      
      // this.fnLoadGif({
      //   img: document.querySelector("#example1"),
      //   position: {
      //     x: 112.918117237,
      //     y: 23.126096384,
      //     z: 20,
      //   },
      // });
    },
    cesiumWeatherRemove(){
      this.viewer.scene.postProcessStages.removeAll();
    },
    /**
     * @param pos: [lng, lat]
     */
    createFire2(pos) {
      this.viewer.clock.shouldAnimate = true;
      let position = new Cesium.Cartesian3.fromDegrees(pos[0], pos[1]);
      var offset = new Cesium.Cartesian3(0, 0, 10);
      let fireEntity = this.viewer.entities.add({
        billboard:{
          image:fireIconPng,
          distanceDisplayCondition :new Cesium.DistanceDisplayCondition(500, 50000000),
        },
        position: position,
        // scaleByDistance : new Cesium.NearFarScalar(10000, 1, 58000, 0),
      });
      let emitterModelMatrix = Cesium.Matrix4.fromTranslation(
        offset,
        new Cesium.Matrix4()
      );
      let modelMatrix = Cesium.Transforms.eastNorthUpToFixedFrame(
        position,
        undefined,
        new Cesium.Matrix4()
      );
      function computeEmitterModelMatrix() {
          //方向
          hpr = Cesium.HeadingPitchRoll.fromDegrees(0.0, 0.0, 0.0, new Cesium.HeadingPitchRoll());
          var trs = new Cesium.TranslationRotationScale();

          //以modelMatrix(飞机)中心为原点的坐标系的xyz轴位置偏移
          trs.translation = Cesium.Cartesian3.fromElements(2.5, 3.5, 1.0, new Cesium.Cartesian3());
          trs.rotation = Cesium.Quaternion.fromHeadingPitchRoll(hpr, new Cesium.Quaternion());
          return Cesium.Matrix4.fromTranslationRotationScale(trs, new Cesium.Matrix4());
      }
      // 计算当前时间点飞机模型的位置矩阵
      function computeModelMatrix(pos, time) {
          //获取位置
          var position = pos;
          if (!Cesium.defined(position)) {
              return undefined;
          }
          //获取方向
          var modelMatrix;
          var orientation = Cesium.Property.getValueOrUndefined(entity.orientation, time, new  Cesium.Quaternion());
          if (!Cesium.defined(orientation)) {
              modelMatrix = Cesium.Transforms.eastNorthUpToFixedFrame(position, undefined, new     Cesium.Matrix4());
          } else {
              modelMatrix = Cesium.Matrix4.fromRotationTranslation(Cesium.Matrix3.fromQuaternion(orientation, new Cesium.Matrix3()), position, new Cesium.Matrix4());
          }
          return modelMatrix;
      }
      this.fire = this.viewer.scene.primitives.add(new Cesium.ParticleSystem({
          image :  firePng ,
          imageSize : new Cesium.Cartesian2(25, 25),
          startScale : 2.0,
          endScale : 5.0,
          minimumParticleLife: 0.8,
          maximumParticleLife: 1.0,
          speed : 3.0,
          emissionRate : 20.0,
          bursts : [
            new Cesium.ParticleBurst({time : 2.0, minimum : 20, maximum : 50}),
            new Cesium.ParticleBurst({time : 4.0, minimum : 25, maximum : 50}),
            new Cesium.ParticleBurst({time : 6.0, minimum : 30, maximum : 50})
          ],
          lifetime : 7.0,
          emitter : new Cesium.CircleEmitter(2.0),
          emitterModelMatrix : emitterModelMatrix,
          modelMatrix : modelMatrix,
          updateCallback : applyGravity,
          // color: Cesium.Color.DARKGRAY .withAlpha(0.8),
          // imageSize : new Cesium.Cartesian2(50, 50),
          // startScale : 1.0,
          // endScale : 4.0,
          // particleLife : 2.0,
          // speed : 5.0,
          // emitter: new Cesium.BoxEmitter(new Cesium.Cartesian3(25.0, 25.0, 25.0)),
          // emissionRate : 5.0,
          // modelMatrix : modelMatrix,
          // lifetime : 2.0
      }));
      this.flyToParticleSystem([pos[0], pos[1], 300])
      this.fire.icon = fireEntity;
      this.spacialEffectList.push(this.fire);
      var gravityScratch = new Cesium.Cartesian3();
      function applyGravity(p, dt) {
        var position = p.position;
    
        new Cesium.Cartesian3.normalize(position, gravityScratch);
        new Cesium.Cartesian3.multiplyByScalar(gravityScratch, 10 * dt, gravityScratch);
    
        p.velocity = new Cesium.Cartesian3.add(p.velocity, gravityScratch, p.velocity);
      }
    },
    createFire(pos) {
      const viewer = window.viewer, Cesium = this.Cesium;
      var entity = viewer.entities.add({
          // 加载飞机模型
          model : {
              uri: `http://123.206.104.110:8086/gisdataDisk/model/drone/drone.glb`,
              minimumPixelSize : 64
          },
          position : Cesium.Cartesian3.fromDegrees(-112.110693, 36.0994841, 10000.0)
      });
      viewer.trackedEntity = entity;
      function computeModelMatrix(entity, time) {
         var position = Cesium.Property.getValueOrUndefined(entity.position, time, new Cesium.Cartesian3());
         if (!Cesium.defined(position)) {
             return undefined;
         }
         var orientation = Cesium.Property.getValueOrUndefined(entity.orientation, time, new Cesium.Quaternion());
         if (!Cesium.defined(orientation)) {
             var modelMatrix = Cesium.Transforms.eastNorthUpToFixedFrame(position, undefined, new Cesium.Matrix4());
         } else {
             modelMatrix = Cesium.Matrix4.fromRotationTranslation(Cesium.Matrix3.fromQuaternion(orientation, new Cesium.Matrix3()), position, new Cesium.Matrix4());
         }
         return modelMatrix;
      }
      
      function computeEmitterModelMatrix() {
          var hpr = Cesium.HeadingPitchRoll.fromDegrees(0.0, 0.0, 0.0, new Cesium.HeadingPitchRoll());
          var trs = new Cesium.TranslationRotationScale();
          trs.translation = Cesium.Cartesian3.fromElements(2.5, 4.0, 1.0, new Cesium.Cartesian3());
          trs.rotation = Cesium.Quaternion.fromHeadingPitchRoll(hpr, new Cesium.Quaternion());
          return Cesium.Matrix4.fromTranslationRotationScale(trs, new Cesium.Matrix4());
      }
      console.log(computeModelMatrix(entity, Cesium.JulianDate.now()), computeEmitterModelMatrix())
      var particleSystem = viewer.scene.primitives.add(new Cesium.ParticleSystem({
          image : firePng,
          startScale : 1.0,
          endScale : 4.0,
          particleLife : 1.0,
          speed : 5.0,
          imageSize : new Cesium.Cartesian2(20, 20),
          emissionRate : 5.0,
          lifetime : 16.0,
          modelMatrix : computeModelMatrix(entity, Cesium.JulianDate.now()),
          emitterModelMatrix : computeEmitterModelMatrix()
      }));
    },
    createSmoke(pos){
      this.viewer.clock.shouldAnimate = true;
      let position = new Cesium.Cartesian3.fromDegrees(pos[0], pos[1]);
      let smokeEntity = this.viewer.entities.add({
        billboard:{
          image:smokeIconPng,
          distanceDisplayCondition :new Cesium.DistanceDisplayCondition(500, 50000000),
        },
        position: position,
        // scaleByDistance : new Cesium.NearFarScalar(10000, 1, 58000, 0),
      });
      var offset = new Cesium.Cartesian3(0, 0, 100);
      let emitterModelMatrix = Cesium.Matrix4.fromTranslation(
        offset,
        new Cesium.Matrix4()
      );
      let modelMatrix = Cesium.Transforms.eastNorthUpToFixedFrame(
        position,
        undefined,
        new Cesium.Matrix4()
      );
      this.smoke = this.viewer.scene.primitives.add(new Cesium.ParticleSystem({
          image :  smokePng,
          color: Cesium.Color.DARKGRAY .withAlpha(0.8),
          imageSize : new Cesium.Cartesian2(50, 50),
          startScale : 1.0,
          endScale : 4.0,
          particleLife : 2.0,
          speed : 5.0,
          emitter: new Cesium.BoxEmitter(new Cesium.Cartesian3(25.0, 25.0, 25.0)),
          emissionRate : 5.0,
          modelMatrix : modelMatrix,
          lifetime : 2.0
      }));
      this.smoke.icon=smokeEntity;
      this.flyToParticleSystem([pos[0], pos[1], 300])
      this.spacialEffectList.push(this.smoke);
      var gravityScratch = new Cesium.Cartesian3();
      function applyGravity(p, dt) {
        var position = p.position;
        new Cesium.Cartesian3.normalize(position, gravityScratch);
        new Cesium.Cartesian3.multiplyByScalar(gravityScratch, 100 * dt, gravityScratch);
        p.velocity = new Cesium.Cartesian3.add(p.velocity, gravityScratch, p.velocity);
      }
    },
    /**
     * OSM 
     * removeSpacialEffect
     */
    removeSpacialEffect(){
      if(this.spacialEffectList && this.spacialEffectList.length){
        console.log("remove all spacialEffect");
        this.spacialEffectList.forEach(SE=>{
          this.viewer.scene.primitives.remove(SE)
          this.viewer.entities.remove(SE.icon)
        })
        this.spacialEffectList=[];
      }
    },
    /**
     * OSM 
     * removeSmoke
     */
    removeSmoke(){
      if(this.smoke){
        console.log("remove smoke");
        this.viewer.scene.primitives.remove(this.smoke)
      }
    },

    fnLoadGif(obj) {
      // console.log(obj.img);
      let superGif = new RubbableGif({
        gif: obj.img,
      });
// console.log(superGif);
      superGif.load(() => {
        this.viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(
            obj.position.x,
            obj.position.y,
            obj.position.z
          ),
          billboard: {
            image: new Cesium.CallbackProperty(() => {
              return superGif.get_canvas().toDataURL("image/png");
            }, false),
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            heightReference: Cesium.HeightReference.RELATIVE_TO_GROUND,
            scaleByDistance: new Cesium.NearFarScalar(500, 1.0, 2000, 0.1),
          },
        });
      });
    },
    /**
     * OSM methods
     * 根据图层属性对polygon 添加不同的样式
     */
    addLinesPolByAttr(id, features, type) {
      // console.log("params in addLinesPolByAttr", id, features, type)
      const attrStyle=[
        {name:"樟子松", color:"#dc143c", icon:camphoraPng},
        {name:"云杉", color:"#ff6347", icon:sprucePng},
        {name:"慢生杨", color:"#b8860b", icon:""},
        {name:"桦树", color:"#00ced1", icon:""},
        {name:"落叶松", color:"#87cefa", icon:""},
        {name:"金叶榆", color:"#00ff00", icon:""},
      ];
      const viewer = window.viewer, Cesium = this.Cesium;
      let entiList = [];
      features.forEach(item=>{
        let { properties, geometry: { coordinates } } = item;
        if(properties["优势树种"]===type){
          coordinates.forEach(coordinate=>{
            // console.log("coordinate: ", coordinate);
            let hasHeight = false;
            if (coordinate[0].length===3) {
              hasHeight = true;
            }
            coordinate = coordinate.flat(Infinity);
            let lon = coordinate.filter(item=>item>100);
            let lat = coordinate.filter(item=>item>10 && item<90);
            lon = (Math.max.apply(null, lon) + Math.min.apply(null, lon)) / 2;
            lat = (Math.max.apply(null, lat) + Math.min.apply(null, lat)) / 2;
            // 添加polygon
            let entiStyle = attrStyle.find((item)=>{
              return item.name===properties["优势树种"]
            })
            const positions = hasHeight ? Cesium.Cartesian3.fromDegreesArrayHeights(coordinate) : Cesium.Cartesian3.fromDegreesArray(coordinate);
            let enti = viewer.entities.add({
              positionAttr:[lon, lat],
              name:"冬奥会test",
              type:"OSM",
              polygon: {
                hierarchy:positions,
                width: 1,
                material: Cesium.Color.fromCssColorString(entiStyle ? entiStyle.color : "#ff1493"),
                // material: entiStyle && entiStyle.icon ? entiStyle.icon : treeIcon ,
                outline:true,
                outlineColor:Cesium.Color.fromCssColorString(entiStyle ? entiStyle.color : "#ff1493"),
                outlineWidth :10,
              },
              // label: {
              //   text,
              //   font: "14px sans-serif",
              //   fillColor: Cesium.Color.fromBytes(17, 255, 241, 255),
              //   verticalOrigin: Cesium.VerticalOrigin.TOP,
              //   pixelOffset: new Cesium.Cartesian2(0, -25),
              //   scaleByDistance : new Cesium.NearFarScalar(40000, 1, 58000, 0),
              // }
            })
            // 将图层的属性赋值到entity上
            enti.properties=properties;
            entiList.push(enti);
          });
        }        
      });
      viewer.flyTo(entiList, {
        duration: 0,
        offset: {
          heading: Cesium.Math.toRadians(0.0),
          pitch: Cesium.Math.toRadians(-90.0)
        }
      });  
      return entiList
    },
    // 冬奥会方法
    async OWGAnalysis(id){
      // 获取 框
      // 获取测试方框的坐标列表
      console.log("冬奥会图层id", id);
      await this.$get('/mapPlotting/page')
      .then((res) =>{
        if(res.code===20000){
         res.param.result.records.forEach(item=>{
            if(item.name=="东奥会测试区域"){
              let pointList = [];
              for(let i=0; i<item.pointList.length; i+=3 ) {
                pointList.push([Number(item.pointList[i]), Number(item.pointList[i+1])]);
              }
              pointList.push([Number(item.pointList[0]), Number(item.pointList[1])])
              let polygon = turf.polygon([pointList]);
              this.tubeList[id].forEach(entity=>{
                let list = [];
                entity.polyline.positions._value.forEach(item=>{
                  // 进行坐标转换
                  let pos = Cesium.Cartographic.fromCartesian(item);
                  list.push([Cesium.Math.toDegrees(pos.longitude), Cesium.Math.toDegrees(pos.latitude)]);
                })
                let line = turf.lineString(list)
                // console.log("包含关系判断",turf.booleanContains(polygon, line))
                if(turf.booleanContains(polygon, line) || turf.booleanCrosses(polygon, line)){
                  console.log(entity);
                  console.log(entity.position._value);
                  entity.polyline.material.color._value=Cesium.Color.RED;
                  entity.polyline.width._value=2;
                  entity.polyline.show=true;
                }
              })
            }
         })
        }
      })
      // 进行交汇分析
    },
    /**
     * OSM
     * 加载/移除矢量图斑
     * @param : item, 图层名称 
     */
    handleOSMVectorLayer(item, type) {
      // 获取图层id
      let layerIDList = ['114'];
      // 保存到OSMlayerList中, 按照Vector类型保存     
      // this.OSMLayerList.type = [];
      const viewer = window.viewer, Cesium = this.Cesium;
      layerIDList.forEach(id=>{
        this.$post('/gisdataFileRoute/getAirline', {id}).then(res => {
          if (res.code != 20000) {
            this.$message({
              type: "warning",
              message:  `图层${item,id}请求错误`
            });
            return
          }else{
            let data = JSON.parse(res.param.jsonBody);
            console.log("data", data);
            // 保存到 this.tubeList[id]， tubeList 按照id 保存
            // console.log(this.addLinesPolByAttr(id, data.features, item))  // right
            this.addLinesPolByAttr(id, data.features, item).forEach(enti=>{
              this.OSMLayerList[type][item].push(enti)
            })
            // this.OSMLayerList[type][item]=this.addLinesPolByAttr(id, data.features, item);
          }
        })
      })
    }, 
    /**
     * OSM 移除图层
     * @param:type
     * 
     */
    removeOSMVectorLayer(item,type) {
      console.log("removeOSMVectorLayer", item, type)
      const viewer=window.viewer, Cesium=this.Cesium;
      if(this.OSMLayerList[type][item] && this.OSMLayerList[type][item].length){
        this.OSMLayerList[type][item].forEach(enti=>{
          viewer.entities.remove(enti)
        })
      }
    },
    /**
     * OSM 事件
     * 处理首页底栏 工具目录事件
     *  @param: item, 工具名称, 火灾, 烟雾， 人员聚集
     */
    handleOSMSpecialEffect(item, flag) {
      console.log('handleOSMSpecialEffect', item)
      // 添加
      if(flag){
        this.addSpaEffect(item);
      } else{
        this.removeSpaEffct(item);
      }
    },
    /**
     * 添加特效
     */
    addSpaEffect(item){
      switch(item) {
        case "火灾" :
          this.createFire2();
          this.cameraView(
            {
                destination : new Cesium.Cartesian3(-2285331.8716850337, 5405477.91715617, 2489508.152853435),
                orientation : {
                    heading : 0.40738960763725984,
                    pitch :-0.4931817549166606,
                    roll :0.001090047523631732
                },
                duration:0,
            }
          );
          break
        case "烟雾" :
          this.createSmoke();
          console.log("触发添加烟雾特效");
          this.cameraView(
            {
                destination : new Cesium.Cartesian3( -1991100.084923645, 5209496.5181648685, 3085655.8584569697),
                orientation : {
                    heading : 0.09800416066223683,
                    pitch :-0.640778207203847,
                    roll :0.0003486572041246916
                },
                duration:0,
            }
          );
          break
        case "人员聚集":
          this.addPeoples();
          console.log("显示人员聚集区域");
          break
      }
    },
    cameraView(viewObj){
      const viewer = window.viewer;
      viewer.camera.flyTo({
          destination : viewObj.destination,
          orientation : viewObj.orientation,
          duration:0,
      });
    },
    /**
     * 移除特效
     */
    removeSpaEffct(item){
      switch(item) {
        case "火灾" :
          // console.log("移除火灾特效");
          this.removeFire();
          break
        case "烟雾" :
          this.removeSmoke();
          // console.log("移除烟雾特效");
          break
        case "人员聚集":
          this.remvoePeoples();
          // console.log("移除显示人员聚集区域");
          break
      }
    },
    addPeoples(){
      const viewer=window.viewer, Cesium = this.Cesium;
      this.peoplesEnti = viewer.entities.add({
        position: Cesium.Cartesian3.fromDegrees(
          114, 39, 0
        ),
        billboard: {
          image: peoplePng,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          heightReference: Cesium.HeightReference.RELATIVE_TO_GROUND,
          scaleByDistance: new Cesium.NearFarScalar(500, 1.0, 20000, 0.3),
        },
      });
      viewer.flyTo(this.peoplesEnti,{
        duration: 1,
        offset: {
          heading:Cesium.Math.toRadians(25.0),
          pitch:Cesium.Math.toRadians(-20),
          range:1000,
        }
      });
    },
    remvoePeoples(){
      if(this.peoplesEnti){
        const viewer=window.viewer;
        viewer.entities.remove(this.peoplesEnti)
      }
    },
    // 处理图标聚合
    entityCluster(height = this.height) {
      let _this = this;
      let clusterNum = 5; // 最小聚合数
      this.clusterPositionList = [];
      this.clusterIconList = [];

      if (!this.isref) return;

      if (height < 50000  || !this.nestList.length || this.nestList.length < 20) {
        clearCluster();
        this.nestList.forEach(item => {
          item.show = true
        });
        return
      }

      let clusterDistance =  0.014 * height + 15000; // 聚合距离

      if (this.entityClustering) return;

      this.entityClustering = true;

      clusterDistance < 150000 || this.firstCluster ? clusterByDistance() : clusterByArea();

      this.firstCluster = false;

      clearCluster();

      addCluster();

      // 取消聚合
      function clearCluster() {
        if (_this.clusterNestList.length) {
          _this.clusterNestList.forEach(item => {
            _this.clusterDataSource.entities.remove(item)
          })
          _this.clusterNestList = [];
        }
      }

      // 计算距离
      function rhumbDistance(pos1, pos2) {
        var from = turf.point(pos1);
        var to = turf.point(pos2);
        var options = {units: 'kilometers'};

        var distance = turf.rhumbDistance(from, to, options)*1000;
        return distance;
      }

      // 根据距离聚合
      function clusterByDistance(nestList = _this.nestList) {
        let remainList = [], children = [];
        let point1 = nestList[0].data;
        let pos1 = [point1.lon, point1.lat];
        for (let i = 1; i < nestList.length; i++) {
          let point2 = nestList[i].data;
          let pos2 = [point2.lon, point2.lat];
          let distance = rhumbDistance(pos1, pos2);
          distance < clusterDistance ? children.push(nestList[i]) : remainList.push(nestList[i]);
        }
        if (children.length) {
          _this.clusterPositionList.push({
            center: nestList[0],
            children: [nestList[0], ...children]
          })
        } else {
          _this.clusterPositionList.push({
            center: nestList[0],
            children: [nestList[0]]
          })
        }
        if (remainList.length > 1) {
          clusterByDistance(remainList)
        }
      }

      // 根据机巢所属区域聚合图标
      function clusterByArea(nestList = _this.nestList) {
        clusterNum = 1;
        nestList.forEach(entity => {
          let nest = entity.data;
          let tempIndex = null;
          if (
            _this.clusterPositionList.some((item, index) => {
              let point = item.center.data;
              tempIndex = index;
              return point.regionId
                ? point.regionId === nest.regionId
                : point.unitId === nest.unitId;
            })
          ) {
            _this.clusterPositionList[tempIndex].children.push(entity);
          } else {
            _this.clusterPositionList.push({
              center: entity,
              children: [entity],
              regionName: entity.data.regionName || entity.data.unitName,
            });
          }
        });
      }

      // 地图添加聚合点,隐藏已聚合的点
      function addCluster() {
        let clusterNestListIndex = 0;
        _this.clusterIconList = [];
        _this.clusterIconDataList = [];
        _this.clusterPositionList.forEach((item, index) => {
          const { center, children, regionName } = item;
          if (children.length >= clusterNum) {
            let txt = children.length + '';
            let position = [
              center.data.lon,
              center.data.lat,
              center.data.alt || 0
            ];

            if (regionName) {
              _this.clusterIconList.push({
                num: children.length,
                name: regionName,
                left: 0,
                top: 0,
                position,
              })
              // _this.clusterIconDataList.push(item)
            } else {
              let nest = _this.clusterDataSource.entities.add({
                type: 'cluster',
                clusterIndex: index,
                clusterNestListIndex: clusterNestListIndex,
                // 测量点
                position: new Cesium.Cartesian3.fromDegrees(...position),
                billboard: {
                  //图标
                  image: _this.tabActive == 0 ? require(`../../air-plan/components/images/nest/0_0.png`) : require(`../../air-plan/components/images/nest/drone.png`),
                  scale: 1,
                  pixelOffset: new Cesium.Cartesian2(0, -30),
                  scaleByDistance: new Cesium.NearFarScalar(1000, 1, 5000, 0.4),
                  disableDepthTestDistance: Number.POSITIVE_INFINITY,
                  translucencyByDistance: new Cesium.NearFarScalar(0, 0.8, 1, 0.9),
                },
                label: {
                  //文字标签
                  text: txt,
                  font: "500 30px Helvetica", // 15pt monospace
                  scale: 0.5,
                  style: Cesium.LabelStyle.FILL,
                  fillColor: Cesium.Color.WHITE,
                  backgroundColor: Cesium.Color.fromBytes(0, 0, 0, 255*0.6),
                  pixelOffset: new Cesium.Cartesian2(0, -50), //偏移量
                  showBackground: true,
                  disableDepthTestDistance: Number.POSITIVE_INFINITY,
                },
              });
              clusterNestListIndex += 1;
              _this.clusterNestList.push(nest);
            }
  
            children.forEach(item => {
              item.show = false
            })
          } else {
            children.forEach(item => {
              item.show = true
            })
          }
        });
        if (clusterDistance > 150000) {
          _this.toggleRefreshVueCesiumPopup(true);
        }
        _this.entityClustering = false;
      }
    },
    handleClickCluster(index) {
      this.entityClustering = true;
      this.clusterIconList = [];
      const { children } = this.clusterPositionList[index];
      children.forEach(item => {
        item.show = true;
      })
      this.viewer.flyTo(children, {
        offset: {
          heading: Cesium.Math.toRadians(0.0),
          pitch: Cesium.Math.toRadians(-90.0),
        },
        duration: 0.2
      })
      // this.clusterIconDataList = [];
      setTimeout(() => {
        this.entityClustering = false;
        this.entityCluster()
      }, 300);
    },
  },
  
  beforeDestroy() {
    this.$emit("cesiumLoad", false);
    this.toggleRefreshVueCesiumPopup(false);
    if (window.viewer) {
      window.viewer.imageryLayers.remove(this.backMap);
      window.viewer.dataSources.removeAll(true);
      window.viewer.destroy();
      window.viewer = undefined;
    }
    this.time1 = null;
    this.$notify.closeAll(); // 关闭电子围栏告警弹框
    console.log("cesium 已销毁");
  },
};
</script>
<style lang="scss" scoped>
.earthComponent {
  width: 100%;
  height: 100%;
  iframe {
    width: 100%;
    height: 100%;
    background-clip: content-box;
    border: 0;
  }
  .vue_cesium_popup {
    .popup_propblem {
      position: absolute;
      // width: 24px;
      // height: 24px;
      .icon-container {
        .icon {
          position: absolute;
          left: -0.17rem;
          top: -0.17rem;
          color: #fff;
          cursor: pointer;
          z-index: 2;
          img {
            width: 0.34rem;
            height: 0.34rem;
            -webkit-user-drag: none;
          }
        }
        .icon-title {
          position: absolute;
          width: 4rem;
          top: 0.1rem;
          left: -2rem;
          text-align: center;
          z-index: 2;
          span {
            font-size: 0.16rem;
            cursor: pointer;
          }
        }
      }
      .pop-container {
        position: absolute;
        width: 4.22rem;
        height: 3.45rem;
        top: -3.17rem;
        left: -0.24rem;
        z-index: 16;
        &.bigger {
          height: 3.45rem;
          top: -3.21rem;
          .background {
            height: 3.45rem;
          }
        }
        .background {
          width: 4.22rem;
          height: 3.45rem;
          -webkit-user-drag: none;
        }
        .btn {
          position: absolute;
          width: 0.16rem;
          height: 0.16rem;
          top: 0.1rem;
          cursor: pointer;
          z-index: 999;
          -webkit-user-drag: none;
        }
        .left_btn {
          right: 3.2rem;
        }
        .right_btn {
          right: 0.16rem;
        }
        .title_container {
          position: absolute;
          top: 0rem;
          right: 0;
          display: flex;
          width: 3.52rem;
          height: 0.35rem;
          font-size: 0.16rem;
          font-weight: 400;
          line-height: 0.21rem;
          color: #ffffff;
          text-shadow: 0px 0px 3px rgba(0, 0, 0, 0.4);
          justify-content: space-around;
          align-items: center;
          span {
            width: 2.5rem;
            text-align: center;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            user-select: none;
          }
        }
        .description {
          position: absolute;
          top: 2.22rem;
          right: 0;
          display: flex;
          width: 3.52rem;
          height: 0.19rem;
          font-size: 0.14rem;
          line-height: 0.19rem;
          color: rgba(255, 255, 255, 0.8);
          justify-content: space-around;
          user-select: none;
          &.noBtn {
            top: 2.35rem;
          }
          span {
            width: 2.5rem;
            display: flex;
            justify-content: space-around;
            overflow: hidden;
          }
        }
        .btn_container {
          position: absolute;
          top: 2.45rem;
          right: 0;
          display: flex;
          width: 3.52rem;
          font-size: 0.14rem;
          @include fontColor("mainColor");
          justify-content: space-around;
          user-select: none;
          span {
            width: 0.8rem;
            height: 0.24rem;
            display: flex;
            @include borderSolid(1px, "op2MainColor");
            border-radius: 2px;
            align-items: center;
            justify-content: space-around;
            overflow: hidden;
            cursor: pointer;
          }
        }
        .pic_container {
          position: absolute;
          top: 0.38rem;
          right: 0.17rem;
          width: 3.2rem;
          height: 1.8rem;
          background: rgba(2, 48, 44, 0.6);
          img {
            width: 100%;
            height: 100%;
            -webkit-user-drag: none;
            cursor: pointer;
          }
          .noPic {
            text-align: center;
            margin-top: .5rem;
          }
        }
      }
      .traffic-container {
        position: absolute;
        width: 3.38rem;
        height: 3.02rem;
        top: -2.9rem;
        left: -0.18rem;
        .background {
          width: 3.38rem;
          height: 3.02rem;
          -webkit-user-drag: none;
        }
        .pic_container {
          position: absolute;
          top: 0.16rem;
          right: 0.1rem;
          width: 2.5rem;
          height: 1.8rem;
          background: rgba(2, 48, 44, 0.6);
          img {
            width: 100%;
            height: 100%;
            -webkit-user-drag: none;
          }
          .noPic {
            text-align: center;
            margin-top: .5rem;
          }
          .pic_container_txt {
            position: absolute;
            bottom: 0;
            left: 0;
            width: 100%;
            height: 0.32rem;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 0.14rem;
            @include fontColor("mainColor");
            background: rgba(0, 0, 0, 0.6);
            cursor: pointer;
          }
          .pic_name {
            width: 100%;
            padding: 0 .1rem;
            text-align: center;
            position: absolute;
            bottom: -0.3rem;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            justify-content: space-between;
            align-items: center;
            box-sizing: border-box;
            span{
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }
            img{
              width: .16rem;
              height: .16rem;
              cursor: pointer;
            }
          }
        }
      }
    }
    .popup_weather {
      position: absolute;
      width: 45px;
      height: 45px;
      border-radius: 50%;
      background: rgba(5, 29, 40, 0.8);
      cursor: pointer;
      transform: translate(-50%, -100%);
      .warning_icon {
        position: absolute;
        width: 40px;
        height: 40px;
        img {
          position: absolute;
          width: 30px;
          height: 30px;
          left: 8px;
          top: 8px;
        }
      }
      .warning_day {
        position: absolute;
        width: 15px;
        height: 15px;
        left: 30px;
        border-radius: 50%;
        background: #FFDD00;
        color: black;
        text-align: center;
      }
    }
    
    .cluster-icon {
      position: absolute;
      width: 40px;
      height: 40px;
      padding: 10px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      color: #fff;
      background-color: rgba(0, 0, 0, 0.6);
      cursor: pointer;
      user-select: none;
      .number {
        font-size: 20px;
        margin-bottom: 2px;
      }
      .name {
        font-size: 12px;
        text-align: center;
      }
    }
    .cluster-icon:hover {
      backdrop-filter: 10px;
      @include borderSolid(2px, "op2MainColor");
      background-color: rgba(0, 0, 0, 0.8);
      z-index: 999;
    }
  }
  
  .detail {
    position: fixed;
    top: 25vh;
    left: 25vw;
    width: 50vw;
    padding: 0 4px;
    // height: 49vh;
    // @include backgroundColor("op1MainColor");
    @include backgroundColor("op8BgColor");
    @include borderSolid(1px, "op4MainColor");
    z-index: 999;
    .detail_title {
      text-align: center;
      font-size: 14px;
      padding: 8px 0;
      position: relative;
      .closeIcon {
        position: absolute;
        right: 10px;
        cursor: pointer;
      }
    }
    .detail_content {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-around;
      align-items: center;
      line-height: 3.5vh;
      .detail_content_item {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 13%;
        min-height: 1.58rem;
        padding: 8px 0;
        border-radius: 2px;
        border: 1px solid transparent;
        // background: rgba(28, 193, 255, 0.1);
        @include backgroundColor("op1MainColor");
        margin-bottom: 10px;
        font-weight: 300;
        user-select: none;
        .icon {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 28px;
          height: 28px;
          border-radius: 50%;
        }
        .yellow_icon {
          background: rgba(255, 221, 0, 0.6);
        }
        .blue_icon {
          background: rgba(28, 193, 255, 0.6);
        }
        .yellow_text {
          color: rgba(255, 221, 0, 0.6);
        }
        .normal_text {
          color: white;
        }
        &.active {
          @include borderSolid(1px, "op4MainColor");
          @include backgroundColor("op2MainColor");
        }
      }
    }
  }

  .mark {
    position: absolute;
    top: 100px;
    left: 100px;
    width: 2.74rem;
    height: 1.28rem;
    background: #051D28;
    border-radius: 0.02rem;
    color: #fff;
    font-size: 0.14rem;
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.07rem 0.16rem;
      border-bottom: 1px solid rgba(0, 198, 255, 0.2);
    }
    .content {
      padding: 0.16rem;
     .input {
       display: inline-flex;
       align-items: center;
       > span {
         display: inline-block;
         width: 0.62rem;
       }
      .el-input__inner {
         @include borderColor("op4MainColor");
       }
       .el-input__count-inner {
         background-color: transparent;
       }
     }
     .button {
       display: flex;
       justify-content: flex-end;
       .el-button {
         width: 0.6rem;
         height: 0.24rem;
         padding: 0;
         margin-top: 0.1rem;
         @include fontColor("mainColor");
         @include borderColor("op6MainColor");
         background-color: transparent;
       }
       .el-button:first-child {
         color: rgba(239, 33, 0, 1);
         border-color: rgba(239, 33, 0, 1);
       }

      //  .el-button:last-child {
      //    color: rgba(5, 29, 40, 1);
      //    @include backgroundColor("mainColor");
      //  }
     } 
    }
  }
  .legend {
    position: absolute;
    top: 6%;
    left: 0.15rem;
    height: 2rem;
    // width: 0.8rem;
    display: flex;
    padding: 0.08rem;
    box-sizing: border-box;
    background: rgba(5, 29, 40, 0.6);
    color: rgba(255, 255, 255, 0.8);
    z-index: 99999 !important;
    &.bottom {
      top: auto;
      bottom: 0.15rem;
    }
    .color_box {
      height: 100%;
      width: 0.08rem;
      background: linear-gradient(red, yellow, green, cyan, blue);
      // z-index:1451;
    }
    /deep/.legend_scale {
      height: 100%;
      margin-left: 0.08rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      font-size: 0.12rem;
      cursor: default;
      span {
        user-select: none;
      }
      .el-input-number {
        max-width: 50px;
        .el-input__inner {
          color: #fff;
          font-size: 0.12rem;
          border: none;
          padding: 0;
        }
        .el-input__inner:focus {
          @include fontColor("mainColor");
        }
      }
    }
  }


  .text {
      display: block;
      position: absolute;
      z-index:1451;
      left: 32%;
  }

  .schema{
    display: flex;
    position: absolute;
    z-index:1451;
    bottom: 2%;
    left: 43.2%;
    &-bt{
      background: rgba(5, 29, 40, 0.6) !important;
    }
    &-bt_active{
      @include backgroundColor("mainColor", important);
      color: rgba(5, 29, 40, 0.6) !important;
      @include borderSolid(1px, "op2MainColor", important);
    }
    .el-button {
      @include borderSolid(1px, "op2MainColor", important);
    }
  }

  .top-bar {
    position: absolute;
    top: 0.15rem;
    width: 100%;
    display: flex;
    justify-content: center;
    user-select: none;
    .schema-btn {
      display: flex;
      background: rgba(5, 26, 40, 0.6);
      .btn-item {
        height: 0.32rem;
        padding: 0 0.16rem;
        color: rgba(255, 255, 255, 0.6);
        @include borderSolid(1px, "op2MainColor");
        cursor: pointer;
        transition: linear 0.2s;
        span {
          font-weight: 300;
          font-size: 0.14rem;
          line-height: 0.32rem;
          align-items: center;
        }
        &.active {
          @include fontColor("mainColor");
          @include borderSolid(1px, "op6MainColor");
          @include backgroundColor("op1MainColor");
        }
      }
      .btn-item:hover {
        @include fontColor("op8MainColor");
        @include borderSolid(1px, "op6MainColor");
      }
    }
    .gas_item {
      display: flex;
      align-items: center;
      position: absolute;
      right: 0.15rem;
      z-index: 999;
      .gas_title {
        color: white;
        background: rgba(5, 29, 40, 0.6);
        border-radius: 2px 0px 0px 2px;
        padding: 4px 8px;
      }
      /deep/.el-input__inner {
        width: 2.4rem;
        height: 0.34rem;
        background: rgba(5, 29, 40, 0.6);
        @include borderSolid(1px, "op2MainColor");
        border-radius: 0;
        color: white;
        font-size: 12px;
      }
      /deep/.el-input__suffix {
        display: flex;
        align-items: center;
        input {
          color: white;
        }
      }
      .el-select-dropdown__item{
        overflow: visible !important;
      }
    }
  }
  .right-bar {
    position: absolute;
    top: 0;
    right: 0.15rem;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    .grid-slider {
      width: 0.44rem;
      height: 3.03rem;
      padding: 0.12rem 0;
      box-sizing: border-box;
      border-radius: 2px;
      @include borderSolid(1px, "op4MainColor");
      background: rgba(5, 26, 40, 0.6);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      .slider-btn {
        width: 0.16rem;
        height: 0.16rem;
        border-radius: 2px;
        @include backgroundColor("op2MainColor");
        font-size: 0.16rem;
        font-weight: 500;
        @include fontColor("mainColor");
        line-height: 0.16rem;
        align-items: center;
        text-align: center;
        cursor: pointer;
      }
      .slider-btn:hover {
        font-size: 0.2rem;
        @include backgroundColor("op4MainColor");
      }
      /deep/.el-slider {
        .el-slider__runway {
          background: rgba(255, 255, 255, 0.2) !important;
          .el-slider__bar {
            @include backgroundColor("mainColor");
          }
        }
      }
    }
  }

  .position-show {
    position: absolute;
    right: 1rem;
    bottom: 0.1rem;
    color: rgba(255, 255, 255, .9);
    transition: cubic-bezier(0, 0, 0.2, 1) 0.2s;
    &.default {
      right: 0.16rem;
    }
    &.right {
      right: 4.2rem;
    }
    &.home {
      bottom: 0.5rem;
    }
  }

  /deep/ .cesium-performanceDisplay-defaultContainer {
    top: .1rem;
    right: 5.8rem;
    .cesium-performanceDisplay {
      padding: 4px;
    }
  }
}
.earthContainer {
  width: 100%;
  height: 100%;
  will-change: auto;
}
#heatmap{
  position: absolute !important;
  top: 0;
  left: 0;
  width: 500px;
  height: 500px;
}
/deep/.cesium-viewer-animationContainer {
  display: none;
}
/deep/.cesium-viewer-bottom {
  display: none;
}
.compassHomePage { 
  right: 22%;
}
/deep/.distance-legend {
  right: 1rem;
  cursor: default;
  transition: cubic-bezier(0, 0, 0.2, 1) 0.2s;
}
/deep/.distance-legend-HomePage {
  bottom: 0.7rem;
}
/deep/ .distance-legend-hide {
  display: none;
}
</style>
