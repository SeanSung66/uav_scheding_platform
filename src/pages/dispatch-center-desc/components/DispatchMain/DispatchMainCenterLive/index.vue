<template>
  <div class="dcdm-live">
    <div class="dcdm-live_main">
      <!-- v-show="mainMode === 1" -->
      <!-- <div class="dcdm-live_window_left"></div>
      <div class="dcdm-live_window_right"></div> -->
      <div
        :class="[settingShow ? 'control-wrap' : null]"
        v-if="$isOperation()"
      >
        <div class="dcdm-live_plane_control">
          <div
            v-if="$isAuth('虚拟摇杆')"
            class="manual_mode"
            :class="{'no_has_sensor': !sensorList.length}"
            @click="handleSettingShow"
          >
            <img
              class="bg_icon"
              src="../../../image/setting_panel_bg.png"
              :class="{'bg_icon_rotate':settingShow}"
              alt=""
            >
            <img
              :src="require(`../../../image/${$store.state.themes}/hand_move.svg`)"
              alt=""
            >
            <transition name="el-fade-in-linear">
              <div
                v-show="settingShow"
                class="setting_panel_type"
              >
                <div
                  v-for="(item, index) in stickList"
                  :class="['type_title', 'active_type_title']"
                  :key="index"
                  @click="changeSettingType(item)"
                >
                  <div class="title">{{ item.text }}</div>
                  <div
                    class="title_ornament"
                    v-if="index != stickList.length - 1"
                  >
                    <div class="left"></div>
                    <div class="right"></div>
                  </div>
                </div>
              </div>
            </transition>
          </div>
          <div
            class="sensor_mode"
            @click="handleSensorPanelShow"
            v-if="sensorList.length"
          >
            <img
              class="bg_icon"
              src="../../../image/setting_panel_bg.png"
              :class="{'bg_icon_rotate':sensorPanelShow}"
              alt=""
            >
            <img
              v-if="sensorList.length > 1"
              :src="require(`../../../image/${$store.state.themes}/more_sensor.svg`)"
              alt=""
            >
            <img
              v-if="sensorList.length == 1"
              :src="require(`../../../image/${$store.state.themes}/${sensorList[0].label == '探照灯' ? 'searhlight' : sensorList[0].label == '夜航灯' ? 'nightlight' : 'propaganda'}.svg`)"
              alt=""
            >

          </div>
        </div>
      </div>
      <div
        v-if="
                    Object.keys(nestExecutingState).length &&
                    nestExecutingState.process
                "
        class="dcdm-live_main_process"
      >
        <div class="dcdm-live_main_process_status">
          {{ processState }}
        </div>
        <div class="dcdm-live_main_process_tips">
          {{
                        nestExecutingState.process &&
                        nestExecutingState.process.processMessage
                    }}
          {{
                        nestExecutingState.process &&
                        nestExecutingState.process.countDownToTimeout
                    }}
        </div>
      </div>

      <div
        class="dcdm-live_main_mode"
        v-if="Number($route.query.type) !== 10086"
      >
        <span
          :class="[mainMode === 0 && 'selected-mode']"
          @click="handleMainModeChange(0)"
        >监控模式</span>
        <span
          :class="[mainMode === 1 && 'selected-mode']"
          @click="handleMainModeChange(1)"
        >飞行模式</span>
        <!-- <span
                    :class="[mainMode === 2 && 'selected-mode']"
                    @click="handleMainModeChange(2)"
                    >地图模式</span
                > -->
      </div>

      <div class="dcdm-live_main_operation">
        <span v-if="droneDynamicState.videoBitRate && droneDynamicState.videoFps && mainMode === 1">
          {{droneDynamicState.videoBitRate}}kb/s / {{ droneDynamicState.videoFps.toFixed(2)}}FPS
        </span>

        <el-dropdown
          trigger="click"
          @command="changePlayer"
        >
          <i
            class="el-icon-connection icon el-dropdown-link"
            title="切换流播放器"
          ></i>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item
              v-for="item in playerList"
              :key="item.key"
              :command="item.key"
              :disabled="usePlayer === item.key"
            >{{ item.name }}</el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
        <i
          title="刷新视频"
          class="el-icon-sort icon el-dropdown-link"
          @click.stop="handleRefreshVideo"
        ></i>
        <img
          title="重新推流"
          :src="require(`../../../image/${$store.state.themes}/refresh.svg`)"
          alt="重新推流"
          @click.stop="handleRePushStream"
        />
      </div>

      <div
        v-if="cloudPlatformState && $route.query.type != 0 && shootMode.length"
        class="dcdm-live_main_shoot_mode"
      >
        <ul class="dcdm-live_main_shoot_mode_wrap">
          <li
            v-for="(item, i) in shootMode"
            :key="i"
            :class="{
                            'dcdm-live_main_shoot_mode_wrap_active':
                                item.active,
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
                            width: shootMode.length === 2 ? '1.2rem' : '0.8rem',
                            transform: `translateX(${shootModeTransformWidth}%)`,
                        }"
          ></div>
        </div>
      </div>

      <!-- <div
        v-show="!isMainShootShirk && isAircraftConnected && Number($route.query.type) !== 100"
        class="dcdm-live_main_shoot_shirk"
        @click="isMainShootShirk = !isMainShootShirk"
      >
        <img
          :src="require('../../../image/'+$store.state.themes+'/icon_cloud_platform.svg')"
          alt="云台控制"
        />
      </div> -->

      <!-- <CloudPlatform
        v-show="(isMainShootShirk && isAircraftConnected) || cloudPlatformState"
        :shootModeIndex="shootModeIndex"
        :nestUuid="nestList.uuid"
        :nestId="nestList.id"
        :gimbalYaw="droneDynamicState.gimbalYaw"
        :gimbalPitch="droneDynamicState.gimbalPitch"
        @handle-close-shoot-ctrl="isMainShootShirk = !isMainShootShirk"
        @handle-cloud-platform-shoot="handleCloudPlatformShoot"
      /> -->
      <!-- 新云台控制 -->
      <NewCloudPlatform
        v-if="cloudPlatformState"
        :shootModeIndex="shootModeIndex"
        :nestUuid="nestList.uuid"
        :nestId="nestList.id"
        :nestType="nestType"
        :gimbalYaw="droneDynamicState.gimbalYaw"
        :gimbalPitch="droneDynamicState.gimbalPitch"
        @handle-close-cloud-platform="handleCloseCloudPlatform"
        @handle-cloud-platform-shoot="handleCloudPlatformShoot"
      />

      <div
        v-show="mainMode === 0"
        :class="[
                    'dcdm-live_main_inner',
                    isShrink &&
                        frontViewConfig['outer'] !== 'first' &&
                        'dcdm-live_main_shrink',
                    !isShrink &&
                        frontViewConfig['outer'] !== 'first' &&
                        'dcdm-live_main_extend',
                ]"
        :style="
                    frontViewConfig['outer'] === 'first'
                        ? mainStyle
                        : windowStyle
                "
        @click="handleTiggerView('outer')"
      >
        <img
          v-show="frontViewConfig['outer'] !== 'first'"
          :src="require('../../../image/'+$store.state.themes+'/no_full.svg')"
          @click.stop="isShrink = !isShrink"
        />
        <VideoCommon
          v-if="!isOuterReload"
          :usePlayer="outerUsePlayer"
          :playerOptions="outerPlayerOptions"
          @handle-reload-video="handleReloadVideo('outer')"
        />

      </div>

      <div
        v-if="Number($route.query.type) !== 100  && nestType != 5 && nestType != 1 && nestType != 3"
        v-show="mainMode === 0"
        :class="[
                    'dcdm-live_main_inner',
                    isShrink &&
                        frontViewConfig['inner'] !== 'first' &&
                        'dcdm-live_main_shrink',
                    !isShrink &&
                        frontViewConfig['inner'] !== 'first' &&
                        'dcdm-live_main_extend',
                ]"
        :style="
                    frontViewConfig['inner'] === 'first'
                        ? mainStyle
                        : windowStyle
                "
        @click="handleTiggerView('inner')"
      >
        <!-- <i class="dcdm-live_main_inner_refresh" /> -->
        <img
          v-show="frontViewConfig['inner'] !== 'first'"
          :src="require('../../../image/'+$store.state.themes+'/no_full.svg')"
          @click.stop="isShrink = !isShrink"
        />
        <VideoCommon
          v-if="!isInnerReload"
          :usePlayer="innerUsePlayer"
          :playerOptions="innerPlayerOptions"
          @handle-reload-video="handleReloadVideo('inner')"
        />
      </div>

      <div
        v-if="mainMode === 1"
        :class="[
                    'dcdm-live_main_inner',
                    isShrinkFly &&
                        !(
                            mainMode === 1 &&
                            frontViewConfig['drone'] === 'first'
                        ) &&
                        'dcdm-live_main_shrink',
                    !isShrinkFly &&
                        !(
                            mainMode === 1 &&
                            frontViewConfig['drone'] === 'first'
                        ) &&
                        'dcdm-live_main_extend',
                ]"
        :style="
                    mainMode === 1 && frontViewConfig['drone'] === 'first'
                        ? mainStyle
                        : windowStyle
                "
        @click="handleTiggerView('drone')"
      >
        <img
          v-show="
                        !(
                            mainMode === 1 &&
                            frontViewConfig['drone'] === 'first'
                        )
                    "
          :src="require('../../../image/'+$store.state.themes+'/no_full.svg')"
          @click.stop="isShrinkFly = !isShrinkFly"
        />
        <!-- <i class="dcdm-live_main_inner_refresh" /> -->
        <VideoCommon
          v-if="!isDroneReload && Number($route.query.type) !== 100"
          :usePlayer="droneUsePlayer"
          :playerOptions="dronePlayerOptions"
          @handle-reload-video="handleReloadVideo('drone')"
        />
        <VideoCommon
          v-if="!isDroneReload && Number($route.query.type) === 100"
          :usePlayer="3"
          :playerOptions="dronePlayerOptions"
        />
      </div>

      <div
        v-show="mainMode === 1 || mainMode === 2"
        :class="[
                    'dcdm-live_main_inner',
                    isShrinkFly &&
                        !(
                            mainMode === 2 || frontViewConfig['map'] === 'first'
                        ) &&
                        'dcdm-live_main_shrink',
                    !isShrinkFly &&
                        !(
                            mainMode === 2 || frontViewConfig['map'] === 'first'
                        ) &&
                        'dcdm-live_main_extend',
                ]"
        :style="
                    mainMode === 2 || frontViewConfig['map'] === 'first'
                        ? mainStyle
                        : windowStyle
                "
      >
        <img
          v-show="
                        !(mainMode === 2 || frontViewConfig['map'] === 'first')
                    "
          :src="require('../../../image/'+$store.state.themes+'/no_full.svg')"
          @click.stop="isShrinkFly = !isShrinkFly"
        />
        <!-- <img src="../../../image/icon_map.svg"/> -->
        <Cesium
          ref="earth"
          from="monitor"
          id="flyMode"
          :isHandleGoHome="false"
          :autoLocateGasData="false"
          :tempretureData="allEarthDataList"
          :blockItemIndex="currentBlockKey"
          :showLegend="
                        hasGasMonitor &&
                        mainMode === 1 &&
                        frontViewConfig['map'] === 'first'
                    "
          :isTrackedEntity="frontViewConfig['map'] !== 'first'"
          :isFlyToPlace="isShowFlySetting"
          :nestLists="nestList"
          :layerConfig="layerConfig"
          :isMarkInMap="isMarkInMap"
          :droneDynamicState="droneDynamicState"
          :aircraftConnected="aircraftConnected"
          @changeFrontView="handleTiggerView"
          @handle-fly-to-place="handleFlyToPlace"
          @handel-del-mark-label="handelDelMarkLabel"
        ></Cesium>
        <!-- :haveLayer="mainMode === 1" -->
      </div>

      <!-- <div class="dcdm-live_main_gas" v-show="mainMode === 1 && frontViewConfig['map'] === 'first'"> -->
      <div
        class="dcdm-live_main_gas"
        v-show="
                    hasGasMonitor &&
                    mainMode === 1 &&
                    frontViewConfig['map'] === 'first'
                "
      >
        <div class="gas_item">
          <div class="gas_title">气体参数</div>
          <el-select
            v-model="currentBlockKey"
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
        <div
          class="dcdm-live_main_gas_chart"
          v-show="
                        showChart &&
                        hasGasMonitor &&
                        mainMode === 1 &&
                        frontViewConfig['map'] === 'first'
                    "
        >
          <!-- <div class="dcdm-live_main_gas_chart" v-if="showChart"> -->
          <div class="chart_title">
            <span>实时数据</span>
            <div>
              <!-- <img src="../../../image/icon_setting.png" /> -->
              <img
                :src="require('../../../image/'+$store.state.themes+'/no_full.svg')"
                @click="showChart = false"
              />
            </div>
          </div>
          <div class="chart_content">
            <div class="chart_item">
              <div class="chartTitle">
                {{ mapTitle[currentBlockKey] }}
                {{
                                    allWsData[currentBlockKey] &&
                                    allWsData[currentBlockKey].length &&
                                    allWsData[currentBlockKey][
                                        allWsData[currentBlockKey].length - 1
                                    ]
                                }}
              </div>
              <div
                id="waterChart"
                style="width: 100%; height: 100%"
              ></div>
            </div>
          </div>
        </div>
        <div
          class="dcdm-live_main_gas_btn"
          v-show="
                        !showChart &&
                        hasGasMonitor &&
                        mainMode === 1 &&
                        frontViewConfig['map'] === 'first'
                    "
          @click="showChart = true"
        >
          <!-- <div class="dcdm-live_main_gas_btn" v-else="!showChart" @click="showChart=true"> -->
          <img :src="require('../../../image/'+$store.state.themes+'/icon_chart.svg')" />
          <span>实时数据</span>
        </div>
      </div>

      <!-- <div class="dcdm-live_main_window"></div> -->

      <!-- 监控模式 -->
      <div
        v-show="mainMode === 0 && isShrink"
        class="dcdm-live_main_extend_btn"
        @click.stop="isShrink = !isShrink"
      >
        <img
          v-show="mainMode === 0"
          :src="require('../../../image/'+$store.state.themes+'/icon_camera.svg')"
        />
      </div>

      <div
        v-show="
                    mainMode === 1 &&
                    frontViewConfig['map'] === 'first' &&
                    isShrinkFly
                "
        class="dcdm-live_main_extend_btn"
        @click.stop="isShrinkFly = !isShrinkFly"
      >
        <img
          v-show="mainMode === 1"
          :src="require('../../../image/'+$store.state.themes+'/icon_camera.svg')"
        />
      </div>

      <div
        v-show="
                    mainMode === 1 &&
                    frontViewConfig['drone'] === 'first' &&
                    isShrinkFly
                "
        class="dcdm-live_main_extend_btn"
        @click.stop="isShrinkFly = !isShrinkFly"
      >
        <img
          v-if="mainMode === 1"
          :src="require('../../../image/'+$store.state.themes+'/icon_map.svg')"
        />
      </div>

      <div
        v-show="mainMode === 1 && selectedTaskList.length && frontViewConfig['map'] === 'first' "
        class="dcdm-live_main_mark"
      >
        <div
          v-if="isMarkInMap"
          class="dcdm-live_main_mark_active"
        >
          <span @click="isMarkInMap = !isMarkInMap">退出标记</span>
          <span class="dcdm-live_main_mark_active_line">|</span>
          <span @click="handleRemoveMark">清除</span>
          <span class="dcdm-live_main_mark_active_line">|</span>
          <span @click="handelSaveMark">保存标签</span>
        </div>
        <div
          v-if="!isMarkInMap"
          class="dcdm-live_main_mark_normal"
          @click="isMarkInMap = !isMarkInMap"
        >
          <img src="../../../image/icon_mark.png" />
        </div>
      </div>

      <LayerOperation
        v-if="mainMode === 1"
        v-show="frontViewConfig['map'] === 'first'"
        layerOperationConfigType="live"
        :alpha="true"
        :styleObj="{
                    bottom: !isShrinkFly ? '5rem' : '0.5rem',
                }"
        @handle-transform-dimension="handelTransformDimension"
        @handle-preload-modal="handlePreloadModal"
        @handle-flyto-entity="handelFlytoEntity"
        @handle-other-type-flyto-position="handleOtherTypeFlytoPosition"
        @handle-remove-air="handleRemoveAir"
        @handle-del-entity="handleDelEntities"
      />
      <DispatchMainSettingPanel
        v-if="$isOperation()"
        :nestId="nestList.id"
        :simpleNestDroneType="simpleNestDroneType"
        @handle-one-key-fly="handleOneKeyFly"
        @handle-re-start-mission="handleReStartMission"
        @handle-manual-drone-task="handleManualDroneTask"
      ></DispatchMainSettingPanel>

      <NotifyList ref="notifyList"></NotifyList>

      <transition name="el-fade-in-linear">
        <SensorPanel
          v-show="sensorPanelShow"
          :sensorPanelShow="sensorPanelShow"
          @handle-close-sensor-panel="handleCloseSensorPanel"
          @handle-sensor-list="handleSensorList"
        ></SensorPanel>
      </transition>

      <div
        v-if="isShowFlySetting"
        class="fly-setting"
      >
        <div class="fly-setting-wrap">
          <div
            class="nest"
            @click="handleFlySettingClose"
          >
            <i class="el-icon-arrow-left" />
            退出
          </div>
          <div class="info">
            <div class="item">
              <span>距离</span>
              <span>{{dis}}m</span>
            </div>
            <div class="item">
              <span>预计时间</span>
              <span>{{time}}min</span>
            </div>
            <div class="item">
              <span>经度</span>
              <span>{{lng}}</span>
            </div>
            <div class="item">
              <span>纬度</span>
              <span>{{lat}}</span>
            </div>
            <div class="item">
              <span>实时高度</span>
              <span>{{droneDynamicState.aircraftAltitude && droneDynamicState.aircraftAltitude.toFixed(2)}}</span>
            </div>
          </div>
          <div class="setting">
            <div class="set-progress">
              <div class="pro-txt">飞行高度</div>
              <div class="pro-div">
                <div
                  class="pro-btn"
                  @click="
              calculate({
                type: 'decrease',
                limit: 0,
                name: 'flyHeight',
              })
            "
                >
                  <span>-</span>
                </div>
                <el-slider
                  v-model="flyHeight"
                  :min="0"
                  :max="500"
                  :show-tooltip="false"
                  @change="(value) => handleInput('flyHeight', value)"
                >
                </el-slider>
                <div
                  class="pro-btn"
                  @click="
              calculate({ type: 'increase', limit: 500, name: 'flyHeight' })
            "
                >
                  <span>+</span>
                </div>
                <div>
                  <input
                    v-model="flyHeight"
                    class="pro-input"
                    :min="0"
                    max="500"
                    maxlength="3"
                    @input="() => handleInput('flyHeight', flyHeight)"
                  />
                  <span>m</span>
                </div>
              </div>
            </div>
            <div class="set-progress">
              <div class="pro-txt">垂直速度</div>
              <div class="pro-div">
                <div
                  class="pro-btn"
                  @click="
              calculate({
                type: 'decrease',
                limit: 0,
                name: 'verSpeed',
              })
            "
                >
                  <span>-</span>
                </div>
                <el-slider
                  v-model="verSpeed"
                  :min="0"
                  :max="10"
                  :show-tooltip="false"
                  @change="(value) => handleInput('verSpeed', value)"
                >
                </el-slider>
                <div
                  class="pro-btn"
                  @click="
              calculate({ type: 'increase', limit: 10, name: 'verSpeed' })
            "
                >
                  <span>+</span>
                </div>
                <div>
                  <input
                    v-model="verSpeed"
                    class="pro-input"
                    :min="6"
                    max="10"
                    maxlength="3"
                    @input="() => handleInput('verSpeed', verSpeed)"
                  />
                  <span>m/s</span>
                </div>
              </div>
            </div>
            <div class="set-progress">
              <div class="pro-txt">水平速度</div>
              <div class="pro-div">
                <div
                  class="pro-btn"
                  @click="
              calculate({
                type: 'decrease',
                limit: 0,
                name: 'hozSpeed',
              })
            "
                >
                  <span>-</span>
                </div>
                <el-slider
                  v-model="hozSpeed"
                  :min="0"
                  :max="15"
                  :show-tooltip="false"
                  @change="(value) => handleInput('hozSpeed', value)"
                >
                </el-slider>
                <div
                  class="pro-btn"
                  @click="
              calculate({ type: 'increase', limit: 15, name: 'hozSpeed' })
            "
                >
                  <span>+</span>
                </div>
                <div>
                  <input
                    v-model="hozSpeed"
                    class="pro-input"
                    :min="0"
                    max="15"
                    maxlength="3"
                    @input="() => handleInput('hozSpeed', hozSpeed)"
                  />
                  <span>m/s</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <el-button
          size="mini"
          @click="startFlyToPlace"
        >立即飞行</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import Echarts from "echarts";
import VideoPlayer from "./VideoPlayer";
import VideoCommon from "./videoCommon.vue";
import DispatchMainSettingPanel from "./DispatchMainSettingPanel";
import Cesium from "../../../../air-plan/components/earth-center";
import LayerOperation from "@/components/layer-operation";
import CloudPlatform from "@/components/cloud-platform";
import NewCloudPlatform from "@/components/cloud-platform/new-index.vue";
import NotifyList from "@/components//notifyList";
import SensorPanel from "./SensorPanel/index.vue";

import { mapMutations } from "vuex";
import { OtherHttp } from "../../../unit/http";

const deepCopy = target => {
  // 拷贝的目标类型是object
  if (typeof target === "object") {
    // 目标是null时直接返回null
    if (target === null) {
      return null;
    } else if (target.constructor === RegExp) {
      // 目标是正则表达式时直接返回正则表达式
      return target;
    } else {
      // 目标是数组、对象、函数时递归调用
      let newObj = Array.isArray(target) ? [] : {};
      for (let key in target) {
        if (target.hasOwnProperty(key)) {
          newObj[key] = deepCopy(target[key]);
        }
      }
      return newObj;
    }
  } else {
    // 其他类型，直接返回undefined string number boolean
    return target;
  }
};
const viewConfig = {
  0: {
    outer: "first",
    inner: "second"
  },
  1: {
    drone: "first",
    map: "second"
  },
  2: {
    map: "first"
  }
};

const executingStateMap = {
  IDLE: "待机中",
  STARTING: "准备执行中",
  EXECUTING: "执行中",
  COMPLETING: "完成回收中",
  UNKNOWN: "未知"
};

export default {
  props: {
    cloudPlatformState: {
      type: Boolean,
      default: false
    },
    isAircraftConnected: {
      type: Boolean,
      default: false
    },
    isFlying: {
      type: Boolean,
      default: false
    },
    nestList: {
      type: Object,
      default: () => {}
    },
    liveOpeartedMap: {
      type: Array,
      default: () => []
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
    droneDynamicState: {
      type: Object,
      default: () => {}
    },
    isShowShootPhotoPanel: {
      type: Boolean,
      default: false
    },
    selectedTaskList: {
      type: Array,
      default: () => []
    },
    nestExecutingState: {
      type: Object,
      default: () => {}
    },
    flyToPlaceLatLng: {
      type: Object,
      default: () => {}
    },
    stationLinkStatusMap: {
      type: Array,
      default: () => []
    },
    simpleNestDroneType: {
      type: String,
      default: "0"
    },
    isShowFlyDroneCtrl: {
      type: Boolean,
      default: false
    }
  },
  components: {
    Cesium,
    VideoPlayer,
    VideoCommon,
    LayerOperation,
    CloudPlatform,
    NewCloudPlatform,
    DispatchMainSettingPanel,
    NotifyList,
    SensorPanel
  },
  watch: {
    isShowFlyDroneCtrl(nextValue) {
      console.log("nextValue", nextValue);
      this.isShrinkFly = nextValue;
    },
    isAircraftConnected() {
      if (!this.isAircraftConnected && this.cloudPlatformState) {
        this.handleCloseCloudPlatform();
      }
    },
    droneDynamicState(nextValue, prevValue) {
      if (
        nextValue.liveStreaming === 1 &&
        nextValue.liveStreaming !== prevValue.liveStreaming
      ) {
        // console.log(nextValue.liveStreaming, prevValue.liveStreaming, "check");
        this.handleReloadVideo("drone");
      }
    },
    aircraftLocation(nextValue) {
      if (nextValue) {
        const {
          latitude: lat,
          longitude: lon,
          altitude,
          relativeAltitude,
          headDirection,
          missionRecordsId
        } = nextValue;
        let taskType = this.selectedTaskList.length
          ? this.selectedTaskList[0].taskType
          : null;
        // console.log("dispatchMainCenter.vue", taskType, this.selectedTaskList);
        this.$refs.earth.refrashPlane(
          [
            {
              lat,
              lon,
              altitude,
              relativeAltitude,
              uuid: this.nestList.uuid,
              missionRecordsId
            }
          ],
          headDirection - 90,
          taskType
        );
        //  云冠无人机模型实时位置变化
        // if (Number(this.nestType) === 100) {
        //   this.realTimeLine.push(lon, lat, altitude);
        //   this.$refs.earth.realTimeDrawLine(this.realTimeLine);
        // }
        // 绘制飞行的实时轨迹
        // this.realTimeLine.push(lon, lat, altitude);
        // this.$refs.earth.RealtimeTrack(this.realTimeLine);
      }
    },
    isFlying(nextValue) {
      if (nextValue) {
        this.mainMode = 1;
        console.log(nextValue, "isFlyingChangeMainMode");
        this.handleMainModeChange(1);
      } else {
        this.mainMode = 0;
        // console.log("飞行结束：isFlying", isFlying);
        // this.$refs.earth.removeRealTimeTrack();
      }
    },
    panoramaTaskRouteAry(nextValue, prevValue) {
      let prevPanoramaTaskRouteAry = prevValue.length
        ? prevValue.map(item => item.taskId)
        : [];
      let nextPanoramaTaskRouteAry = nextValue.length
        ? nextValue.map(item => item.taskId)
        : [];

      this.prevAirLineTaskIdList = [
        ...this.prevAirLineTaskIdList,
        ...prevPanoramaTaskRouteAry,
        ...nextPanoramaTaskRouteAry
      ];

      if ((nextValue.length && this.isFlying) || this.mainMode === 1) {
        console.log("panoramaTaskRouteAryChangeMainMode");
        this.handleMainModeChange(1);
      }
    },
    airTaskRouteAry(nextValue, prevValue) {
      // 切换航线类型，prevValueLen = 0
      let prevAirTaskRouteAry = prevValue.length
        ? prevValue.map(item => item.taskId)
        : [];
      let nextAirTaskRouteAry = nextValue.length
        ? nextValue.map(item => item.taskId)
        : [];
      this.prevAirLineTaskIdList = [
        ...this.prevAirLineTaskIdList,
        ...prevAirTaskRouteAry,
        ...nextAirTaskRouteAry
      ];

      if ((nextValue.length && this.isFlying) || this.mainMode === 1) {
        console.log("airTaskRouteAryChangeMainMode");
        this.handleMainModeChange(1);
      }
    },
    mainMode: {
      handler(nextValue) {
        // console.log(nextValue);
        this.frontViewConfig = viewConfig[nextValue];
        if (
          this.hasGasMonitor &&
          this.showChart &&
          this.mainMode === 1 &&
          this.frontViewConfig["map"] === "first"
        ) {
          this.$nextTick(() => {
            this.getGasData();
          });
        }

        // 切换成地图模式同时有任务显示标签
        if (nextValue === 1 && this.selectedTaskList.length) {
          setTimeout(() => {
            this.getMarkList(this.selectedTaskList[0].taskId);
          }, 1000);
        }
      },
      immediate: true
    },
    frontViewConfig: {
      handler(nextValue) {
        console.log(
          "this.hasGasMonitor, this.mainMode === 1, this.frontViewConfig ",
          this.hasGasMonitor &&
            this.showChart &&
            this.mainMode === 1 &&
            this.frontViewConfig["map"] === "first"
        );
        if (
          this.hasGasMonitor &&
          this.showChart &&
          this.mainMode === 1 &&
          this.frontViewConfig["map"] === "first"
        ) {
          this.$nextTick(() => {
            this.getGasData();
          });
        }
        this.$refs.notifyList.changePosition(nextValue.map == "first");
      },
      deep: true
    },
    hasGasMonitor() {
      console.log(
        "this.hasGasMonitor, this.mainMode === 1, this.frontViewConfig ",
        this.hasGasMonitor &&
          this.showChart &&
          this.mainMode === 1 &&
          this.frontViewConfig["map"] === "first"
      );
      if (
        this.hasGasMonitor &&
        this.showChart &&
        this.mainMode === 1 &&
        this.frontViewConfig["map"] === "first"
      ) {
        this.$nextTick(() => {
          this.getGasData();
        });
      }
    },
    showChart() {
      console.log(
        "this.hasGasMonitor, this.mainMode === 1, this.frontViewConfig ",
        this.hasGasMonitor &&
          this.showChart &&
          this.mainMode === 1 &&
          this.frontViewConfig["map"] === "first"
      );
      if (
        this.hasGasMonitor &&
        this.showChart &&
        this.mainMode === 1 &&
        this.frontViewConfig["map"] === "first"
      ) {
        this.$nextTick(() => {
          this.getGasData();
        });
      }
    },
    flyToPlaceLatLng(nextValue) {
      console.log(nextValue, "flyToPlaceLatLng");
      if (nextValue.lat && nextValue.lng) {
        this.$refs.earth.setFlyToPlace([nextValue.lng, nextValue.lat, 0]);
      }
    },
    stationLinkStatusMap(val) {
      this.aircraftConnected = val.filter(item => {
        return item.key == "aircraftConnected";
      })[0].value;
    }
  },
  data() {
    return {
      realTimeLine: [],
      deleteMarkList: [],
      // stickList: [
      //   {
      //     text: "虚拟摇杆"
      //   },
      //   {
      //     text: "定距飞行"
      //   },
      //   {
      //     text: "指点飞行"
      //   },
      //   {
      //     text: "一键悬停"
      //   }
      // ],
      sectionNum: 5,
      prevAirLineTaskIdList: [],
      hasGasMonitor: false,
      showChart: false,
      websock: null,
      currentTaskId: 1208,
      currentBlockKey: "temperature",
      isShowFlySetting: false,
      flyHeight: 60,
      verSpeed: 2,
      hozSpeed: 2,
      lng: 0,
      lat: 0,
      dis: 0,
      waterChart: null,
      waterChartTime: [],
      allEarthDataList: {},
      allWsData: {},
      settingShow: false,
      mapTitle: {
        temperature: "温度（℃）",
        humidity: "湿度（%）",
        "PM1.0": "PM1.0（μg/m³）",
        "PM2.5": "PM2.5（μg/m³）",
        PM10: "PM10（μg/m³）",
        CO: "CO（mg/m³）",
        NO2: "NO2（μg/m³）",
        SO2: "SO2（μg/m³）",
        VOCs: "VOCs（ppm）"
      },
      chartInfoLists: [
        {
          title: "温度（℃）",
          id: "waterChart0",
          key: "temperature"
        },
        {
          title: "湿度（%）",
          id: "waterChart1",
          key: "humidity"
        },
        {
          title: "PM1.0（μg/m³）",
          id: "waterChart2",
          key: "PM1.0"
        },
        {
          title: "PM2.5（μg/m³）",
          id: "waterChart3",
          key: "PM2.5"
        },
        {
          title: "PM10（μg/m³）",
          id: "waterChart4",
          key: "PM10"
        },
        {
          title: "CO（mg/m³）",
          id: "waterChart5",
          key: "CO"
        },
        {
          title: "NO2（μg/m³）",
          id: "waterChart6",
          key: "NO2"
        },
        {
          title: "SO2（μg/m³）",
          id: "waterChart2",
          key: "SO2"
        },
        {
          title: "VOCs（μg/m³）",
          id: "waterChart3",
          key: "VOCs"
        }
      ],
      mainMode: 0,
      frontViewConfig: {},
      focalDistance: -200,
      shootModeFocalDistance: Array(32),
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
        {
          mode: "双光混合",
          active: false
        }
      ],
      shootModeIndex: 0,
      mainStyle: {
        position: "absolute",
        width: "100%",
        height: "100%",
        background: "rgba(5, 29, 40, 0.8)"
      },
      windowStyle: {
        right: ".01rem",
        bottom: ".01rem",
        border: "none",
        "z-index": 300
      },
      pitchAngle: 0, //俯仰 -120 至 30
      rollAngle: 0, // 朝向 ±320
      isShrink: false,
      isShrinkFly: false,
      isOuterReload: true,
      isInnerReload: true,
      isDroneReload: true,
      isMainShootShirk: false,
      isMarkInMap: false,
      curTaskType: null,
      usePlayer: 1,
      outerUsePlayer: 1,
      innerUsePlayer: 1,
      droneUsePlayer: 1,
      playerList: [
        {
          key: 1,
          name: "流畅" // flvjs
        },
        {
          key: 2,
          name: "极速" // nodePlayer
        },
        {
          key: 3,
          name: "低延迟" // tcPlayer   webrtc
        }
      ],
      airIds: [],
      cloudCrownWebsock: null, // 云冠告警
      clearNotifyTimer: null, // 告警清除定时器
      sensorPanelShow: false,
      sensorList: [],
      aircraftConnected: 0
    };
  },
  computed: {
    stickList() {
      let list = [];
      if (this.$isAuth("虚拟摇杆")) {
        list.push({ text: "虚拟摇杆" });
      }
      if (this.$isAuth("定距飞行")) {
        list.push({ text: "定距飞行" });
      }
      if (this.$isAuth("指点飞行")) {
        list.push({ text: "指点飞行" });
      }
      list.push({ text: '一键悬停' })
      
      return list;
    },
    time() {
      let verTime = this.flyHeight / this.verSpeed;
      let hozTime = this.dis / this.hozSpeed;
      let allTime = verTime + hozTime;
      return (allTime / 60).toFixed(2);
    },
    layerConfig() {
      return {
        layerOperationConfigType: "live",
        alpha: true,
        styleObj: {
          bottom: !this.isShrinkFly ? "2.8rem" : "0.5rem"
        }
      };
    },
    processState() {
      return executingStateMap[
        (this.nestExecutingState && this.nestExecutingState.currentState) ||
          "UNKNOWN"
      ];
    },
    nestType() {
      return Number(this.$route.query.type);
    }
  },
  created() {
    this.innerPlayerOptions = {
      sources: [
        {
          src: this.nestList.innerVideoUrl,
          webRtcUrl: this.createWebRtcUrl(this.nestList.innerVideoUrl),
          type: "video/x-flv"
        }
      ]
    };

    this.outerPlayerOptions = {
      sources: [
        {
          src: this.nestList.outerVideoUrl,
          webRtcUrl: this.createWebRtcUrl(this.nestList.outerVideoUrl),
          type: "video/x-flv"
        }
      ]
    };

    this.dronePlayerOptions = {
      sources: [
        {
          src: this.nestList.picTranUrl,
          webRtcUrl: this.createWebRtcUrl(this.nestList.picTranUrl),
          type: "video/x-flv"
        }
      ]
    };
    if (this.nestType == 100) {
      this.usePlayer = 3;
    }
  },
  async mounted() {
    this.getSetting();
    this.$store.commit("changeMappingToolPos", {
      top: "1.8rem",
      right: "3.2rem"
    });
    document.onmousedown = event => {
      // if (this.mainMode == 1) {
      let e = event || window.event;
      let video = document.getElementsByClassName("videoCommon")[0];
      if (!video) return;
      let pos = video.getBoundingClientRect();

      let position = {
        x: e.clientX - pos.x,
        y: e.clientY - pos.y
      };

      // console.log('position', e, pos, position);
      // }
    };
    
    // 云冠
    this.initCloudCrownDistinguish();

    if (
      this.nestType == 5 ||
      (this.nestType == 3 && this.simpleNestDroneType == 1)
    ) {
      this.$get(`/aircraft/get/aircraft/type/value/${this.nestList.id}`).then(
        ({ code, param, msg }) => {
          if (code !== 20000) {
            return this.$message.error(msg);
          }

          if (param.typeValue === 4) {
            this.shootMode = [
              {
                mode: "可见光",
                active: true
              },
              {
                mode: "红外光",
                active: false
              }
            ];
          }

          if (param.typeValue === 2) {
            this.shootMode = [];
          }
        }
      );
    }
  },
  destroyed() {
    if (this.websock) {
      this.websock.close();
      this.websocketclose(); // 离开路由之后断开websocket连接
      window.removeEventListener("resize", this.init, 20);
    }
    if (this.cloudCrownWebsock) {
      this.cloudCrownWebsock.close();
      this.cloudCrownWsclose();
    }
    this.clearNotifyTimer && clearInterval(this.clearNotifyTimer);
  },
  methods: {
    calculate({ type, limit, name }) {
      let tempValue = this[name];
      this[name] === limit
        ? (tempValue = limit)
        : type === "increase"
        ? tempValue++
        : tempValue--;
      // this[name] = tempValue;
      this.handleInput(name, tempValue);
    },
    handleInput(key, val) {
      let value = Number(val);
      if (isNaN(value)) {
        value = 0;
      }
      this[key] = value;
      // this.calculateTime();
    },
    handleFlyToPlace(lng, lat, dis) {
      this.lng = lng.toFixed(5);
      this.lat = lat.toFixed(5);
      this.dis = dis;
    },
    startFlyToPlace() {
      this.$confirm("是否要立即起飞?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.crestDistanceTakeOff();
        this.$emit("handle-start-fly-to-place", this.lat, this.lng);
      });
    },
    async crestDistanceTakeOff() {
      const { code, msg } = await this.$post(
        "/crest/batch/destination/take/off",
        [
          {
            nestId: this.nestList.id,
            destinationParam: {
              latTarget: this.lat,
              lngTarget: this.lng,
              heightTarget: this.flyHeight,
              horizontalSpeedFactor: this.hozSpeed,
              verticalSpeedFactor: this.verSpeed
            }
          }
        ],
        { "Content-type": "application/json" }
      );

      if (code !== 20000) {
        return this.$message.error(msg);
      }
    },
    async nestDistanceTakeOff() {
      const { code, msg } = await this.$post(
        "/nest/one/distance/take/off",
        {
          nestId: this.nestList.id,
          latTarget: this.lat,
          lngTarget: this.lng,
          heightTarget: this.flyHeight,
          horizontalSpeedFactor: this.hozSpeed,
          verticalSpeedFactor: this.verSpeed
        },
        { "Content-type": "application/json" }
      );

      if (code !== 20000) {
        return this.$message.error(msg);
      }
    },
    handleSensorList(value) {
      this.sensorList = value;
    },
    handleSensorPanelShow() {
      this.sensorPanelShow = !this.sensorPanelShow;
    },
    handleCloseSensorPanel() {
      this.sensorPanelShow = false;
    },
    handleFlySettingClose() {
      this.isShowFlySetting = false;
      this.$refs.earth.removeFlyToPlace();
    },
    handleOneKeyFly() {
      this.$emit("handle-change-stick-setting", { text: "一键起飞" });
    },
    handleSettingShow() {
      this.settingShow = !this.settingShow;
    },
    changeSettingType(item) {
      if (item.text === "指点飞行") {
        this.handleMainModeChange(1);
        this.$nextTick(() => {
          this.$set(this.frontViewConfig, "map", "first");
          this.$set(this.frontViewConfig, "drone", "second");
          this.isShowFlySetting = true;
        });
      } else {
        this.$emit("handle-change-stick-setting", item);
      }
    },
    handleCloseCloudPlatform() {
      this.$emit("handle-close-cloud-platform");
    },
    refreshVideo() {
      this.innerPlayerOptions.sources[0].src = this.nestList.innerVideoUrl;
      this.outerPlayerOptions.sources[0].src = this.nestList.outerVideoUrl;
      this.isOuterReload = false;
      this.isInnerReload = false;
      this.isDroneReload = false;
    },
    ...mapMutations(["changeMappingToolPos"]),
    // 生成webrtc地址
    createWebRtcUrl(url) {
      let webrtcUrl = null;
      if (url.indexOf("live.iflyer360.com") != -1) {
        if (url.indexOf("https") != -1) {
          webrtcUrl = url.replace(/https/, "webrtc");
        } else {
          webrtcUrl = url.replace(/http/, "webrtc");
        }
        webrtcUrl = webrtcUrl.substring(0, webrtcUrl.length - 4);
      }
      return webrtcUrl;
    },
    changePlayer(key) {
      if (
        this.outerUsePlayer === key &&
        this.innerUsePlayer === key &&
        this.droneUsePlayer === key
      ) {
        return;
      }
      this.usePlayer = key;
      if (key === 3) {
        if (this.outerPlayerOptions.sources[0].webRtcUrl) {
          this.outerUsePlayer = key;
        }
        if (this.innerPlayerOptions.sources[0].webRtcUrl) {
          this.innerUsePlayer = key;
        }
        if (this.dronePlayerOptions.sources[0].webRtcUrl) {
          this.droneUsePlayer = key;
        }
      } else {
        this.outerUsePlayer = key;
        this.innerUsePlayer = key;
        this.droneUsePlayer = key;
      }
    },
    handleRefreshVideo() {
      this.handleReloadVideo("drone");
      this.handleReloadVideo("inner");
      this.handleReloadVideo("outer");
    },
    handleRePushStream() {
      this.$confirm("此操作将重新推流，是否继续", "提示, 短时间请勿重复点击", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.$post(`/nest/aircraft/re/push/${this.nestList.id}`, {}).then(
          ({ code, msg }) => {
            if (code !== 20000) {
              return this.$message.error(msg);
            }

            this.$message.success(msg);
          }
        );
      });
    },
    getMarkList(taskId) {
      this.$get(`task/label/list/label/${taskId}`).then(({ code, param }) => {
        if (code === 20000) {
          this.deleteMarkList = param.labelList;
          param.labelList.forEach(item => {
            this.$refs.earth.setMark({
              latLngPos: [item.lng, item.lat, item.alt],
              pickPos: {
                x: item.left * 100,
                y: item.top * 100
              },
              label: item.remarks,
              id: item.id
            });
          });
        }
      });
    },
    getGasData() {
      this.init();
      this.drawWaterChart();
      this.initWebSocket();
    },
    handelSaveMark() {
      let taskMarkList = this.$refs.earth.markList.map(item => ({
        id: item.id,
        remarks: item.label,
        top: item.top,
        left: item.left,
        lng: item.position[0],
        lat: item.position[1],
        alt: item.position[2],
        taskId: this.selectedTaskList[0].taskId
      }));
      this.$post("/task/label/batch/add/update/label", taskMarkList).then(
        ({ code }) => {
          if (code === 20000) {
            this.$message.success("保存标签成功");
          }
        }
      );
    },
    handleRemoveMark() {
      let markIdList = this.deleteMarkList.filter(item => item.id);
      if (markIdList.length) {
        this.$post(
          "/task/label/batch/delete/label",
          markIdList.map(item => item.id)
        );
      }
      this.$refs.earth.removeMark();
      this.$message.success("清除标签成功");
    },
    handelDelMarkLabel(id) {
      if (id) {
        this.$post("/task/label/batch/delete/label", [id]);
      }
      this.$message.success("删除标签成功");
    },
    getSetting() {
      this.$post(`/nestSensor/sensorListByNestId/${this.nestList.id}`).then(
        ({ code, param: { sensorEntity }, msg }) => {
          if (code === 20000) {
            sensorEntity &&
              sensorEntity.forEach(item => {
                if (item.name == "气体监测") {
                  this.hasGasMonitor = true;
                }
              });
          }
        }
      );
    },
    handleReloadVideo(type) {
      switch (type) {
        case "outer":
          this.isOuterReload = true;
          this.$nextTick(() => {
            this.isOuterReload = false;
          });
          break;
        case "inner":
          this.isInnerReload = true;
          this.$nextTick(() => {
            this.isInnerReload = false;
          });
          break;
        case "drone":
          this.isDroneReload = true;
          this.$nextTick(() => {
            this.isDroneReload = false;
          });
          break;
      }
    },
    // 巡检曲线折现图
    drawWaterChart() {
      // for (let i = 0; i < 5; i++) {
      let option = {
        grid: {
          top: "90%",
          left: "1%",
          right: "1%",
          bottom: "0%",
          containLabel: true
        },
        tooltip: {
          show: false,
          trigger: "axis"
          // padding: [2, 10],
          // formatter: function (params) {
          //   console.log('params:????????????????????????????????????????????? ', params);
          //   params = params[0];
          //   var date = new Date(params.name);
          // return '11111'
          //   // return date.getDate() + '/' + (date.getMonth() + 1) + '/' + date.getFullYear() + ' : ' + params.value[1];
          // },
          // textStyle: {
          //   fontSize: 16,
          // },
          // axisPointer: {
          //   lineStyle: {
          //     width: 0,
          //   },
          // },
        },
        xAxis: {
          show: true,
          type: "category",
          // type: "time",
          boundaryGap: false,
          // data: this.waterChartTime,
          axisLine: {
            show: false
          },
          // splitArea: {
          //   show: true,
          //   areaStyle: {
          //     color: ["rgba(28, 193, 255, 0.1)"],
          //   },
          // },
          axisLabel: {
            show: false
            // color: "rgba(255, 255, 255, 0.6)",
            // interval: 6,
            // showMaxLabel: true,
            // showMinLabel: true,
            //X轴标签 label 做了特殊处理，防止左右溢出
            // formatter: (value, index) => {
            //   console.log('value, index: ', value, index);
            //   return '1111'
            // if (index === 0) {
            //   // console.log("value: ", value);
            //   let time = value.split("-");
            //   return `     ${time[1]}${time[2]}`;
            // }
            // if (index === this.waterChartTime.length - 1) {
            //   let time = value.split("-");
            //   return `${time[1]}${time[2]}     `;
            // }
            // },
          },
          axisTick: {
            show: false
          },
          splitLine: {
            show: false
          }
        },
        yAxis: {
          type: "value",
          boundaryGap: [0, "10%"],
          axisLine: {
            show: false
          },
          splitLine: {
            show: false
          },
          axisLabel: {
            show: false
          },
          axisTick: {
            show: false
          },
          length: 20
        },
        visualMap: {
          type: "piecewise",
          show: false,
          dimension: 0,
          seriesIndex: 0
        },
        series: [
          {
            type: "line",
            smooth: 0.6,
            symbol: "none",
            lineStyle: {
              color: this.$store.state.themes == "blue" ? "#1CC1FF" : "#10FFF2",
              width: 1.5
            },
            markLine: {
              symbol: ["none", "none"],
              label: { show: false }
            },
            // areaStyle: {
            //   normal: {
            //     color: new Echarts.graphic.LinearGradient(
            //       0,
            //       0,
            //       0,
            //       1,
            //       [
            //         {
            //           offset: 0,
            //           color: "rgba(28, 193, 255, .2)",
            //         },
            //         {
            //           offset: 1,
            //           color: "rgba(28, 193, 255, .0)",
            //         },
            //       ],
            //       false
            //     ),
            //   },
            // },
            data: [],
            smooth: true
          }
        ]
      };
      this[`waterChart`] = Echarts.init(document.getElementById(`waterChart`));
      this[`waterChart`].setOption(option);
      // }
    },
    websocketsend(Data) {
      // 数据发送
      this.websock.send(Data);
    },
    websocketclose(e) {
      // 关闭
      console.log("断开连接", e);
    },
    initWebSocket() {
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      this.websock = new WebSocket(
        `${this.wsProtocol}/${this.wsBaseUrl}ws/${userName}/9/${this.nestList.uuid}`
        // `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/9/1eaa0b59-8fb9-4e0e-89a6-a056be0606ed`
      );
      // this[`waterChart0`].setOption({
      //     series: [{
      //     data: this.temperatureList
      //     }]
      // });
      this.websock.onmessage = this.websocketonmessage;
      this.websock.onopen = this.websocketonopen;
      this.websock.onerror = this.websocketonerror;
      this.websock.onclose = this.websocketclose;
    },
    init() {
      setTimeout(() => {
        window.addEventListener("resize", () => {
          this.waterChart && this.waterChart.resize();
          // this.waterChart0 && this.waterChart0.resize();
          // this.waterChart1 && this.waterChart1.resize();
          // this.waterChart2 && this.waterChart2.resize();
          // this.waterChart3 && this.waterChart3.resize();
          // this.waterChart4 && this.waterChart4.resize();
        });
      }, 20);
    },
    websocketonopen() {
      // 连接建立之后执行send方法发送数据
      let actions = { test: "12345" };
      this.websocketsend(JSON.stringify(actions));
    },
    websocketonerror() {
      // 连接建立失败重连
      this.initWebSocket();
    },
    websocketonmessage(e) {
      // 数据接收
      const redata = JSON.parse(e.data);
      //console.log('redata: ', redata);
      let airData = redata.param.airData;
      airData.utcTime =
        airData.utcTime.substr(0, 10).replaceAll("-", "/") +
        " " +
        airData.utcTime.replaceAll("-", ":").substr(11);
      // airData.utcTime = airData.utcTime.replaceAll('-', ':').substr(11,)
      let waterChartTime = deepCopy(this.waterChartTime),
        dataRaw = {
          temperature: [],
          humidity: [],
          "PM1.0": [],
          "PM2.5": [],
          PM10: [],
          CO: [],
          NO2: [],
          SO2: [],
          VOCs: []
        },
        allEarthDataList = deepCopy(
          Object.keys(this.allEarthDataList).length
            ? this.allEarthDataList
            : dataRaw
        ),
        allWsData = deepCopy(
          Object.keys(this.allWsData).length ? this.allWsData : dataRaw
        );
      console.log("allWsData: ", allWsData);
      if (redata.topic == "UPLOAD_AIR") {
        // 看数据
        // this.tempwaterChartTime.push(airData.utcTime)
        // this.temptemperatureList.push(airData.temperature)
        // this.temphumidityList.push(airData.humidity)
        // this.temppmOneList.push(airData.airData['PM1.0(ug/m3)'])
        // this.temppmTwoList.push(airData.airData['PM2.5(ug/m3)'])
        // this.temppmTenList.push(airData.airData['PM10(ug/m3)'])
        // console.log('this.temppmTenList: ',this.tempwaterChartTime,
        //     this.temptemperatureList,
        //     this.temphumidityList,
        //     this.temppmOneList,
        //     this.temppmTwoList, this.temppmTenList);

        allWsData["temperature"].push(airData.temperature);
        allWsData["humidity"].push(airData.humidity);
        allWsData["PM1.0"].push(airData.airData["PM1.0(ug/m3)"]);
        allWsData["PM2.5"].push(airData.airData["PM2.5(ug/m3)"]);
        allWsData["PM10"].push(airData.airData["PM10(ug/m3)"]);
        allWsData["CO"].push(airData.airData["CO(ppm)"]);
        allWsData["NO2"].push(airData.airData["NO2(ppm)"]);
        allWsData["SO2"].push(airData.airData["SO2(ppm)"]);
        allWsData["VOCs"].push(airData.airData["VOCs(ppm)"] * 2.5);

        allEarthDataList["temperature"].push({
          tempreture: airData.temperature,
          lng: airData.longitude,
          lat: airData.latitude
        });
        allEarthDataList["humidity"].push({
          tempreture: airData.humidity,
          lng: airData.longitude,
          lat: airData.latitude
        });
        allEarthDataList["PM1.0"].push({
          tempreture: airData.airData["PM1.0(ug/m3)"],
          lng: airData.longitude,
          lat: airData.latitude
        });
        allEarthDataList["PM2.5"].push({
          tempreture: airData.airData["PM2.5(ug/m3)"],
          lng: airData.longitude,
          lat: airData.latitude
        });
        allEarthDataList["PM10"].push({
          tempreture: airData.airData["PM10(ug/m3)"],
          lng: airData.longitude,
          lat: airData.latitude
        });
        allEarthDataList["CO"].push({
          tempreture: airData.airData["CO(ppm)"],
          lng: airData.longitude,
          lat: airData.latitude
        });
        allEarthDataList["NO2"].push({
          tempreture: airData.airData["NO2(ppm)"],
          lng: airData.longitude,
          lat: airData.latitude
        });
        allEarthDataList["SO2"].push({
          tempreture: airData.airData["SO2(ppm)"],
          lng: airData.longitude,
          lat: airData.latitude
        });
        allEarthDataList["VOCs"].push({
          tempreture: airData.airData["VOCs(ppm)"] * 2.5,
          lng: airData.longitude,
          lat: airData.latitude
        });

        (this.allEarthDataList = deepCopy(allEarthDataList)),
          (this.allWsData = deepCopy(allWsData));

        this[`waterChart`].setOption({
          series: [
            {
              data: this.allWsData[this.currentBlockKey]
            }
          ]
        });
        console.log(
          "this.allWsData[this.currentBlockKey]: ",
          this.allWsData[this.currentBlockKey]
        );
      }
      // if (redata.topic == "TASK_PROGRESS_DTO") {
      //     console.log("TASK_PROGRESS_DTO", this);
      //     let currentTaskInfo = redata.param.dto;
      //     this.curTaskType = currentTaskInfo.taskType;
      // }
    },
    changeBlockItem(key) {
      console.log("key: ", key);
      this.currentBlockKey = key;
    },
    handleCloudPlatformShoot() {
      this.$emit("handle-cloud-platform-shoot");
    },
    handleFocalDistanceAdd() {
      if (this.focalDistance === -300) {
        this.focalDistance = -200;
      } else {
        this.focalDistance -= 25;
      }
    },
    handleFocalDistanceSubtract() {
      if (this.focalDistance === 100) {
        this.focalDistance = 0;
      } else {
        this.focalDistance += 25;
      }
    },
    handleShootModeActive(index) {
      this.setShootModeActive(index);
      // this.$emit("handle-shoot-mode-active", index + 1);
    },
    async setShootModeActive(index) {
      const { id: nestId } = this.nestList;
      const [err, { code, msg }] = await OtherHttp.nestM300SwitchCamera({
        nestId,
        model: index + 1
      });

      if (err || code !== 20000) {
        return this.$message.error(msg);
      }
      this.shootModeTransformWidth = index * 100;
      this.shootModeIndex = index;
      this.shootMode = this.shootMode.map((item, i) => ({
        ...item,
        active: i === index
      }));
      this.$message.success(msg);
    },
    handelLoadairTaskRouteAry(line, type, id) {
      let airPointList = [];
      if (type === 3) {
        line.forEach(item => {
          airPointList.push(
            item.wayPointLongitude,
            item.wayPointLatitude,
            item.wayPointAltitude
          );
        });
      } else {
        line.forEach(item => {
          airPointList.push(
            item.aircraftLocationLongitude,
            item.aircraftLocationLatitude,
            item.aircraftLocationAltitude
          );
        });
      }

      setTimeout(() => {
        this.$refs.earth.drawAir(id, airPointList);
      }, 800);
    },
    handelLoadpanoramaTaskRouteAry(line, taskType, id) {
      let panoramaList = [];
      let curLine = line;
      // console.log(curLine);

      // if (
      //   (taskType === 6 || taskType === 7) &&
      //   this.selectedTaskList.length &&
      //   this.selectedTaskList[0].missionProgressDtoList.length > 0
      // ) {
      //   let dl = this.selectedTaskList[0].missionProgressDtoList;
      //   curLine =
      //     line[dl.indexOf(dl.filter(item => item.missionState >= 0)[0])] ||
      //     line[0];
      // }
      curLine.forEach(item => {
        panoramaList.push(
          item.location.lng,
          item.location.lat,
          item.location.alt
        );
      });
      // debugger;
      setTimeout(() => {
        this.$refs.earth.drawAir(id, panoramaList);
      }, 800);
    },
    removeAirLine() {
      this.airIds.forEach(id => {
        this.$refs.earth.removeAir(id);
      });

      this.airIds = [];
    },
    handelLoadDroneModel() {
      // console.log('this.nestList.lat: ', this.nestList.lat);
      // console.log('this.nestList.lon: ', this.nestList.lon);
      // [114.0389,22.686061111111112,100,115.0389,23.69,100]
      const flyingList = [
        {
          id: this.nestList.uuid,
          lat: this.nestList.lat,
          lon: this.nestList.lon,
          nestId: this.nestList.id,
          altitude: 10,
          flying: 1
        }
      ];
      setTimeout(() => {
        this.$refs.earth.drawAircraft(flyingList);
      }, 1000);
      // setTimeout(()=>{
      //   this.$refs.earth.realTimeDrawLine([114.0389,22.686061111111112,100,115.0389,23.69,100])
      // },3000)
    },
    handleMainModeChange(type) {
      // console.log("handleMainModeChange", type);
      this.mainMode = type;
      if (type === 1 || type === 2) {
        this.handelLoadDroneModel();
        Array.from(new Set(this.prevAirLineTaskIdList)).forEach(taskId => {
          this.$refs.earth.removeAir(taskId);
        });

        // console.log(this.panoramaTaskRouteAry, "=================");
        if (this.panoramaTaskRouteAry.length) {
          this.panoramaTaskRouteAry.forEach(
            ({ points, taskType, taskId: panoramaTaskId }) => {
              this.handelLoadpanoramaTaskRouteAry(
                points,
                taskType,
                panoramaTaskId
              );
            }
          );
          this.airIds = this.airIds.concat(
            this.panoramaTaskRouteAry.map(item => item.taskId)
          );
        }

        if (this.airTaskRouteAry.length) {
          // console.log("this.airTaskRouteAry:", this.airTaskRouteAry);
          this.airTaskRouteAry.forEach(
            ({ airLineMap, airLineType, taskId: airTaskId }) => {
              for (let key in airLineMap) {
                this.handelLoadairTaskRouteAry(
                  JSON.parse(airLineMap[key]),
                  airLineType,
                  airTaskId
                );
              }
            }
          );

          this.airIds = this.airIds.concat(
            this.airTaskRouteAry.map(item => item.taskId)
          );
        }
      }
    },
    handleTiggerView(type) {
      const tempType = type === "inner" ? "outer" : "inner";
      this.frontViewConfig = {
        [type]: "first",
        [tempType]: "second"
      };
    },
    handelTransformDimension(is3D) {
      this.$refs.earth.changeSceneMode(is3D);
      this.$refs.earth.removeDynamicLineEntities();
      if (is3D) {
        this.$refs.earth.drawDynamicLineAlt();
      } else {
        this.$refs.earth.drawDynamicLine();
      }
    },
    handlePreloadModal(checkedNodes) {
      const { id, type, route, layerRange } = checkedNodes;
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
            modelExtraParam: 1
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
        this.$refs.earth.toggleTubeJson(id, name);
      }
    },
    hangxiandetail(item) {
      if (item.taskType == 3 || item.taskType == 0 || item.taskType == 5) {
        this.$get(`/task/find/task/details/${item.id}`).then(res => {
          console.log(res);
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
          console.log(unifyTaskDto);
          let airInfo = {
            pointCount: unifyTaskDto.pointCount,
            predictMiles: unifyTaskDto.predictMiles,
            predictFlyTime: unifyTaskDto.predictFlyTime,
            photoCount: unifyTaskDto.photoCount
          };
          this.$emit("airInfo", airInfo);
          let unifyAirLineJson = JSON.parse(unifyTaskDto.unifyAirLineJson);
          console.log(unifyAirLineJson);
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
      console.log(param);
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
        console.log(info);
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
      this.$refs.earth.drawAir(id, airPointList);
    },
    handelFlytoEntity(id, type) {
      this.$refs.earth.flyToEntity(id, 2, type);
    },
    handleOtherTypeFlytoPosition(positionOrId) {
      if (typeof positionOrId === "object") {
        this.$refs.earth.flyToPosition(positionOrId, 2);
      } else {
        // this.nestList.forEach(item => {
        //     if (item.nestId === positionOrId) {
        //         let position = [item.lon, item.lat, 1000];
        //     }
        // });
        // this.$refs.earth.flyToPosition(position, 2);
      }
    },
    handleRemoveAir(id) {
      this.$refs.earth.removeAir(id);
    },
    handleDelEntities(id, type) {
      this.$refs.earth.delentities(id, type);
    },
    handleReStartMission() {
      this.$emit("handle-re-start-mission");
    },
    handleManualDroneTask() {
      this.$emit("handle-manual-drone-task");
    },

    async initCloudCrownDistinguish() {
      const { code } = await this.$get(
        `/crest/get/cloud/crown/alarm/info/${this.nestList.id}`
      );
      code == 20000 && this.initCloudCrownWs();
    },
    initCloudCrownWs() {
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      this.cloudCrownWebsock = new WebSocket(
        `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/4/${this.nestList.uuid}`
      );
      this.cloudCrownWebsock.onmessage = this.cloudCrownWsonmessage;
      this.cloudCrownWebsock.onopen = this.cloudCrownWsonopen;
      this.cloudCrownWebsock.onerror = this.cloudCrownWsonerror;
      this.cloudCrownWebsock.onclose = this.cloudCrownWsclose;
    },
    cloudCrownWsonmessage(e) {
      const redata = JSON.parse(e.data);
      if (redata.topic == "CLOUD_CROWN_ALARM_INFO") {
        const {
          param: {
            result: { distinguishResultName }
          }
        } = redata;
        if (distinguishResultName !== "NULL") {
          // 更新告警
          this.clearNotifyTimer && clearInterval(this.clearNotifyTimer);
          this.clearNotifyTimer = null;
          this.$refs.notifyList.notify({
            info: distinguishResultName,
            date: this.$moment(new Date()).format(
              "YYYY[-]MM[-]DD[ ]HH[:]mm[:]ss"
            )
          });
        } else if (!this.clearNotifyTimer) {
          // 定时清除告警
          this.clearNotifyTimer = setInterval(() => {
            this.$refs.notifyList && this.$refs.notifyList.remove();
          }, 5000);
        }
      }
    },
    cloudCrownWsonopen() {
      let actions = { test: "12345" };
      this.websocketsend(JSON.stringify(actions));
    },
    cloudCrownWsonerror() {
      this.initCloudCrownWs();
    },
    cloudCrownWsclose(e) {
      console.log("断开云冠告警WebSocket连接", e);
    }
  }
};
</script>

<style lang="scss" scoped>
@import "../../../base.scss";

.dcdm-live {
  position: relative;
  height: calc(100% - 0.06rem);
  // width: pxToRem(1314px)
  flex: 1;
  &_main {
    position: relative;
    height: 100%;
    margin-bottom: pxToRem(12px);
    margin: 0 0.08rem;
    border: pxToRem(10px) solid transparent;
    // border-image: url(../../../image/info_border.png) 40 repeat;
    border-image-width: 40 !important;
    border-image-slice: 40;
    border-image-repeat: repeat !important;
    @include bgISUrl("../../../image/", "/info_border.png", !important);
    border-image-width: 40px !important;
    box-sizing: border-box;
    overflow: hidden;
    &_process {
      position: absolute;
      top: pxToRem(6px);
      left: pxToRem(8px);
      display: flex;
      font-size: pxToRem(14px);
      z-index: 300;
      &_status {
        position: relative;
        width: pxToRem(102px);
        height: pxToRem(24px);
        line-height: pxToRem(24px);
        text-align: center;
        background: rgba(5, 29, 40, 0.9);
        @include fontColor("mainColor");
        &::after {
          content: " ";
          position: absolute;
          right: pxToRem(-24px);
          width: 0;
          height: 0;
          border-right: pxToRem(24px) solid transparent;
          border-top: pxToRem(24px) solid rgba(5, 29, 40, 0.9);
        }
      }
      &_tips {
        width: pxToRem(320px);
        height: pxToRem(24px);
        padding-left: pxToRem(32px);
        line-height: pxToRem(24px);
        // margin-left: pxToRem(24px);
        color: #fff;
        background: linear-gradient(
          90deg,
          rgba(5, 29, 40, 0.6) 0%,
          rgba(5, 29, 40, 0) 100%
        );
      }
    }
    &_mode {
      position: absolute;
      top: pxToRem(12px);
      left: 50%;
      margin-left: pxToRem(-88px);
      background: rgba(5, 29, 40, 0.8);
      color: rgba(255, 255, 255, 0.8);
      z-index: 300;
      cursor: pointer;
      .selected-mode {
        @include borderSolid(1px, "mainColor");
        @include fontColor("mainColor");
      }
      span {
        display: inline-block;
        width: pxToRem(86px);
        padding: pxToRem(2px) 0;
        text-align: center;
        border: 1px solid rgba(255, 255, 255, 0.4);
        font-size: pxToRem(14px);
        cursor: pointer;
        &:hover {
          @include borderSolid(1px, "mainColor");
          @include fontColor("mainColor");
        }
      }
    }

    &_operation {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      position: absolute;
      top: 0.1rem;
      right: 0.1rem;
      width: 4rem;
      height: 0.32rem;
      z-index: 303;
      background: linear-gradient(
        240deg,
        rgba(5, 29, 40, 0.6) 0%,
        rgba(5, 29, 40, 0) 100%
      );
      span {
        margin-right: 0.13rem;
        color: #fff;
        font-size: 0.15rem;
      }
      .icon {
        font-size: 0.18rem;
        cursor: pointer;
        @include fontColor("mainColor");
        margin-right: 0.09rem;
        transform: rotate(90deg);
      }
      .el-icon-connection {
        transform: rotate(0deg);
      }
      img {
        width: 0.18rem;
        margin-right: 0.09rem;
        vertical-align: top;
        cursor: pointer;
        transform: rotate(180deg);
      }
    }

    &_shoot_mode {
      position: absolute;
      top: pxToRem(48px);
      left: 50%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      width: pxToRem(248px);
      height: pxToRem(32px);
      margin-left: pxToRem(-124px);
      padding: pxToRem(4px);
      border-radius: pxToRem(16px);
      background: rgba(5, 29, 40, 0.8);
      z-index: 300;
      box-sizing: border-box;
      cursor: pointer;
      &_wrap {
        display: flex;
        width: 100%;
        color: #fff;
        li {
          flex: 1;
          text-align: center;
          font-size: pxToRem(14px);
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
        padding: pxToRem(4px);
        &_rect {
          width: pxToRem(80px);
          height: pxToRem(24px);
          line-height: pxToRem(24px);
          border-radius: pxToRem(14.5px);
          @include backgroundColor("mainColor");
          transition: transform 0.4s ease-in-out;
        }
      }
    }

    &_shoot_shirk {
      position: absolute;
      top: 50%;
      width: pxToRem(32px);
      height: pxToRem(64px);
      line-height: pxToRem(68px);
      margin-top: pxToRem(-32px);
      text-align: center;
      border-radius: 0 pxToRem(32px) pxToRem(32px) 0;
      background: rgba(5, 29, 40, 0.8);
      z-index: 300;
      cursor: pointer;
    }

    &_inner {
      position: absolute;
      width: pxToRem(420px);
      height: pxToRem(250px);
      box-sizing: border-box;
      @include borderSolid(1px, "op6MainColor");
      transform: scale(1);
      opacity: 1;
      cursor: pointer;
      background: rgba(5, 29, 40, 0.8);
      span {
        position: absolute;
        top: pxToRem(-28px);
        width: 100%;
        text-align: center;
        color: #fff;
        font-size: pxToRem(14px);
      }
      &_refresh {
        @extend %refreshIcon;
        z-index: 888;
      }

      img {
        position: absolute;
        right: pxToRem(16px);
        top: pxToRem(16px);
        width: pxToRem(18px);
        height: pxToRem(18px);
        z-index: 301;
      }
    }

    &_shrink {
      transform-origin: right bottom;
      transform: scale(0);
      opacity: 0;
      transition: all 0.5s;
    }

    &_extend {
      transform-origin: right bottom;
      transform: scale(1);
      opacity: 1;
      transition: all 0.5s;
    }

    &_extend_btn {
      position: absolute;
      bottom: 0;
      right: 0;
      height: pxToRem(48px);
      width: pxToRem(48px);
      border-radius: pxToRem(48px) 0 0 0;
      background: rgba(5, 29, 40, 0.8);
      cursor: pointer;
      z-index: 99999;
      img {
        position: absolute;
        right: pxToRem(10px);
        bottom: pxToRem(10px);
        width: pxToRem(18px);
        height: pxToRem(18px);
        cursor: pointer;
      }
    }

    &_mark {
      position: absolute;
      right: pxToRem(80px);
      bottom: pxToRem(280px);
      &_active {
        display: inline-flex;
        justify-content: space-between;
        align-items: center;
        width: pxToRem(219px);
        height: pxToRem(32px);
        padding: 0 pxToRem(16px);
        border-radius: pxToRem(2px);
        font-size: pxToRem(14px);
        @include fontColor("mainColor");
        background: rgba(0, 0, 0, 0.6);
        cursor: pointer;
        &_line {
          color: rgba(255, 255, 255, 0.2);
        }
      }
      &_normal {
        float: right;
        width: pxToRem(32px);
        // height: pxToRem(32px);
        line-height: pxToRem(32px);
        text-align: center;
        background: rgba(0, 0, 0, 0.6);
        border-radius: pxToRem(2px);
        cursor: pointer;
        > img {
          vertical-align: sub;
        }
      }
    }

    &_gas {
      .gas_item {
        display: flex;
        align-items: center;
        position: absolute;
        top: 0.1rem;
        left: 0.1rem;
        .gas_title {
          color: white;
          background: rgba(5, 29, 40, 0.6);
          border-radius: 2px 0px 0px 2px;
          padding: 4px 8px;
        }
        /deep/.el-input__inner {
          width: 120px;
          height: 24px;
          background: rgba(5, 29, 40, 0.8);
          @include borderSolid(1px, "op2MainColor");
          border-radius: 0;
          color: white;
          font-size: 12px;
        }
        /deep/.el-input__suffix {
          display: flex;
          align-items: center;
          // margin-right: 0.2rem;
          input {
            color: white;
          }
        }
      }
      &_chart {
        position: absolute;
        bottom: 0.1rem;
        left: 0.1rem;
        width: 13vw;
        // height: 54vh;
        height: 14vh;
        background: rgba(5, 29, 40, 0.8);
        padding: 6px 10px;
        .chart_title {
          display: flex;
          justify-content: space-between;
          color: white;
          // @include fontColor("mainColor");
          img {
            width: 14px;
            cursor: pointer;
          }
          // img :nth-child(1) {
          //     margin-right: 5px;
          // }
        }
        .chart_content {
          display: flex;
          flex-direction: column;
          // flex-shrink: 1;
          justify-content: space-between;
          height: 95%;
          margin-top: 5px;
          .chart_item {
            // height: 20%;
            // background: rgba(5, 29, 40, 0.6);
            // padding: .1rem;
            .chartTitle {
              cursor: pointer;
              color: white;
            }
            .activeTitle {
              @include fontColor("mainColor");
            }
            .chartCanvas {
              @include borderSolid(1px, "op2MainColor");
              width: 100%;
              height: 55%;
              margin-top: 5px;
            }
          }
        }
      }
      &_btn {
        display: flex;
        position: absolute;
        bottom: 0.2rem;
        left: 0.1rem;
        padding: 6px 10px;
        background: rgba(5, 29, 40, 0.8);
        @include borderSolid(1px, "op2MainColor");
        opacity: 1;
        border-radius: 2px;
        @include fontColor("mainColor");
        cursor: pointer;
        z-index: 99999;
        img {
          margin-right: 6px;
        }
      }
    }

    &_window {
      position: absolute;
      right: pxToRem(12px);
      bottom: pxToRem(6px);
      width: pxToRem(494px);
      height: pxToRem(310px);
      background-image: url(../../../image/small_window_bg.png);
      background-repeat: no-repeat;
      background-size: 4.92rem 3.07rem;
    }

    .fly-setting {
      position: relative;
      height: 100%;
      width: 3.24rem;
      @include borderSolid(2px, "op4MainColor");
      background: rgba(5, 29, 40, 0.8);
      z-index: 100;
      .nest {
        height: 0.4rem;
        line-height: 0.4rem;
        font-size: 0.14rem;
        padding: 0 0.16rem;
        color: #fff;
        @include borderSolidBottom(1px, "op2MainColor");
        cursor: pointer;
      }
      .info {
        display: flex;
        flex-wrap: wrap;
        height: 1.8rem;
        padding: 0.16rem 0.16rem;
        padding-bottom: 0;
        @include borderSolidBottom(1px, "op2MainColor");
        color: #fff;
        .item {
          width: 1.42rem;
          height: 0.52rem;
          span {
            display: block;
          }
          span:first-child {
            margin-bottom: 0.04rem;
            font-size: 0.14rem;
            color: rgba(255, 255, 255, 0.6);
          }

          span:last-child {
            font-size: 0.18rem;
          }
        }
      }
      .setting {
        padding: 0.16rem;
        .set-progress {
          margin-bottom: 0.1rem;
          // transition: linear all 0.1s;
          /deep/.el-slider {
            width: 1.44rem;
            display: flex;

            align-items: center;
            .el-slider__runway {
              height: 4px;
              margin: 0 0;
            }
            .el-slider__button {
              width: 0.14rem;
              height: 0.14rem;
              background: rgba(255, 255, 255, 1);
              @include borderSolid(1px, "mainColor");
              border-radius: 50%;
              opacity: 1;
            }
            .el-slider__bar {
              height: 4px;
              @include backgroundColor("mainColor");
              opacity: 1;
            }
            .el-slider__button-wrapper {
              width: 0.14rem;
              height: 0.14rem;
              top: -6px;
            }
          }
          .pro-txt {
            margin-bottom: 0.1rem;
            font-size: 0.15rem;
            font-family: Microsoft YaHei;
            font-weight: 300;
            line-height: 20px;
            color: rgba(255, 255, 255, 1);
            .pro-txt-value {
              float: right;
            }
          }
          .pro-input {
            width: 0.48rem;
            margin-right: 0.1rem;
            text-align: center;
            @include borderSolid(1px, "op4MainColor");
            background: transparent;
            @include fontColor("mainColor");
            border-radius: 2px;
          }
          .pro-div {
            display: flex;
            align-items: center;
            justify-content: space-between;
            @include fontColor("mainColor");
            .pro-btn {
              cursor: pointer;
              width: 0.2rem;
              height: 0.2rem;
              @include backgroundColor("op2MainColor");
              display: flex;
              align-items: center;
              justify-content: center;
              border-radius: 2px;
              font-size: 0.16rem;
              span {
                font-weight: 400;
                text-align: center;
              }
            }
          }
        }
      }

      .el-button {
        position: absolute;
        bottom: 0.1rem;
        left: 50%;
        width: 80%;
        margin-left: -40%;
        @include borderColor("mainColor");
        @include backgroundColor("mainColor");
      }
    }
  }
}
.dcdm-live_window_left,
.dcdm-live_window_right {
  position: absolute;
  top: 0;
  left: 0;
  width: 2.76rem;
  height: 100%;
  @include bgUrl("../../../image/", "/video_window.png");
  background-size: 100% 100%;
  z-index: 1;
}
.dcdm-live_window_right {
  left: auto;
  right: 0;
  transform: rotate(180deg);
}

.control-wrap {
  position: absolute;
  height: 100%;
  width: 30%;
  right: 0rem;
  user-select: none;
  z-index: 2;
  background: linear-gradient(
    -90deg,
    rgba(5, 29, 40, 0.8) 0%,
    rgba(5, 29, 40, 0) 100%
  );
}

.dcdm-live_plane_control {
  position: absolute;
  top: 50%;
  right: 0.08rem;
  width: 0.74rem;
  height: 1.52rem;
  z-index: 1;
  transform: translateY(-50%);

  .manual_mode,
  .sensor_mode {
    position: absolute;
    top: 0;
    width: 0.74rem;
    height: 0.74rem;
    cursor: pointer;
    img {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      &:nth-child(1) {
        width: 100%;
        height: 100%;
      }
      &:nth-child(2) {
        width: 0.2rem;
        height: 0.2rem;
      }
    }
    .bg_icon {
      width: 100%;
      height: 100%;
      transition: transform 0.5s;
    }
    .bg_icon_rotate {
      transform: translate(-50%, -50%) rotate(-180deg);
    }
  }
  .no_has_sensor {
    top: 50%;
    transform: translateY(-50%);
  }
  .sensor_mode {
    top: auto;
    bottom: 0;
  }
  .setting_panel_type {
    position: absolute;
    right: 0.96rem;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 0.16rem;
    color: #fff;
    .type_title {
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;
      width: 0.98rem;
      height: 0.32rem;
      margin: 0.16rem 0;
      background-image: url("../../../image/setting_tittle.png");
      background-size: 100% 100%;
      cursor: pointer;
      .title {
        margin-top: -0.02rem;
      }
      .title_ornament {
        position: absolute;
        bottom: -0.16rem;
        left: 50%;
        transform: translateX(-50%);
        width: 0.12rem;
        height: 0.02rem;
        @include backgroundColor("op2MainColor");
        .left,
        .right {
          position: absolute;
          left: 0;
          width: 0.02rem;
          height: 0.02rem;
          @include backgroundColor("mainColor");
        }
        .right {
          left: auto;
          right: 0;
        }
      }
    }
    .active_type_title {
      width: 1.2rem;
      background-image: url("../../../image/setting_title_active.png");
    }
  }
}
</style>
