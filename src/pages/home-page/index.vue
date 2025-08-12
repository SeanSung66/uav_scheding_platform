<template>
  <div class="homePage">
    <div
      class="mainLeft"
      :class="{
        'left-width-hidden': leftShowOrhidden == true,
        hide: !leftThumbtackFixed,
      }"
    >
      <div
        class="top infoBorderCom"
        :style="{
          height:
            fullAndSplit == 0
              ? '100%'
              : fullAndSplit == 100
              ? '0%'
              : deviceHeight + 'rem',
        }"
      >
        <!-- v-show="fullAndSplit == 0 || fullAndSplit == 50" -->
        <div class="title">
          <span>设备列表</span>
        </div>
        <!-- <img :src="require('./img/'+$store.state.themes+'/inside_top.png')" class="inside_top" />
        <img :src="require('./img/'+$store.state.themes+'/inside_bottom.png')" class="inside_bottom" /> -->
        <div class="box">
          <NestList
            class="homepages"
            :ctrlCenter="true"
            :targetNestList="targetNestList"
            :centerNestActiveList="activeNestBtnList"
            :nestOrAppId="nestOrAppId"
            @flyto="flyto"
            @showNestLive="showNestLive"
            @changeEyes="changeEyes"
            @handleTabsChange="handleTabsChange"
            @handle-set-device-height="handleSetDeviceHeight"
            @mold="changeTabActive"
          />
        </div>
        <div class="bottom-swith">
          <img
            v-if="fullAndSplit == 50"
            @click="fullOrSplit('topFull')"
            :src="
              require('./img/' + $store.state.themes + '/bottom_btn_open.png')
            "
            alt=""
          />
          <img
            v-else
            @click="fullOrSplit"
            :src="
              require('./img/' + $store.state.themes + '/bottom_btn_close.png')
            "
            alt=""
          />
        </div>
      </div>
      <div
        class="bottom infoBorderCom"
        :style="{
          height:
            fullAndSplit == 100
              ? '100%'
              : fullAndSplit == 0
              ? '0%'
              : `calc(100% - ${deviceHeight + 0.08}rem)`,
          'margin-top': fullAndSplit == 100 ? '0' : '.09rem',
        }"
      >
        <!-- v-show="fullAndSplit == 100 || fullAndSplit == 50" -->
        <div
          v-if="!isShowFlyCtrl"
          class="record"
          style="height: 100%"
        >
          <div class="title" v-if="!nestListOnlyApp && $isOperation() && $isAuth('巡检计划')">
            <span
              :class="{ activeInspection: inspectionModal == 'record' }"
              @click="handleInspection('record')"
            >巡检记录</span>
            <span
              :class="{ activeInspection: inspectionModal == 'task' }"
              @click="handleInspection('task')"
            >巡检计划</span>
          </div>
          <div class="title_smart" v-else>
            <span>巡检记录</span>
          </div>
          <div
            class="box"
            v-show="inspectionModal == 'record'"
          >
            <div class="search">
              <div class="clickTime">
                <el-date-picker
                  style="width: 100%"
                  class="date-picker"
                  v-model="queryDate"
                  type="daterange"
                  size="mini"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="yyyy-MM-dd"
                  @change="changeDate"
                >
                </el-date-picker>
              </div>
            </div>
            <Statistics
              :statisticsData="inspectionStatisticsData"
              :animation="false"
            >
              <img
                slot="img-left"
                :src="require(`./img/${$store.state.themes}/icon_drone.svg`)"
                alt=""
              />
              <img
                slot="img-right"
                :src="require(`./img/${$store.state.themes}/icon_list.svg`)"
                alt=""
              />
            </Statistics>
            <div class="content_wrap">
              <div
                class="taskList"
                ref="taskList"
              >
                <div
                  ref="taskContainer"
                  :class="['taskList_container', { animate: scrollAnimate }]"
                  v-if="taskList.length && !loadingTaskList"
                >
                  <div
                    :class="[
                      'taskList_item',
                      { active: inspectionTaskSelected == item.recordId },
                    ]"
                    v-for="(item, index) in taskList"
                    :key="index"
                    @click="selectTask(item, index)"
                  >
                    <div class="taskList_left">
                      <div
                        class="task_name"
                        :title="item.taskName"
                      >
                        <img
                          :src="
                            require(`./img/${$store.state.themes}/paper_plane_${
                              inspectionTaskSelected == item.recordId
                                ? 'active'
                                : 'default'
                            }.svg`)
                          "
                          alt=""
                        />
                        <span>{{ item.taskName }}</span>
                      </div>
                      <span
                        class="task_nest"
                        :title="item.nestName"
                      >{{
                        item.nestName
                      }}</span>
                    </div>
                    <div
                      class="taskList_right"
                      :title="item.createTime"
                    >
                      {{ item.createTime }}
                    </div>
                  </div>
                </div>
                <div class="nodata" v-if="loadingTaskList && !taskList.length">
                  <i class="el-icon-loading"></i>
                  <span>加载中...</span>
                </div>
                <div class="nodata" v-if="!loadingTaskList && !taskList.length">暂无数据</div>
              </div>
            </div>
          </div>
          <div
            class="box taskBox"
            v-show="inspectionModal == 'task'"
          >
            <div
              class="taskBoxList"
              ref="taskBoxList"
              v-show="inspectionList.length"
            >
              <div
                class="listItem"
                v-show="item.status == 0"
                v-for="(item, index) in inspectionList"
                :key="index"
              >
                <div class="taskName">
                  <span
                    class="isToday"
                    v-if="item.isToday"
                  >今</span>
                  {{ item.taskName || "未知" }}
                </div>
                <div class="taskText">
                  <div class="nest">{{ item.nestName || "未知" }}</div>
                  <div
                    class="time"
                    v-if="item.startTime"
                  >
                    将于
                    <span>{{
                      $moment(item.startTime).format("yyyy-MM-DD HH:mm")
                    }}</span>
                    执行
                  </div>
                  <div
                    class="time"
                    v-if="!item.startTime"
                  >未知</div>
                </div>
              </div>
            </div>
            <div
              class="taskBoxList noHasData"
              v-show="!inspectionList.length"
            >
              <img
                src="./img/noData.svg"
                alt=""
              />
            </div>
            <div class="taskBoxBottom">
              <div
                class="taskRecord"
                :class="{ taskActive: taskDataModal == 'taskRecord' }"
                @click="showTaskData('taskRecord')"
              >
                <img
                  v-show="taskDataModal == '' || taskDataModal == 'taskInfo'"
                  :src="
                    require('./img/' + $store.state.themes + '/taskList.svg')
                  "
                  alt=""
                />
                <img
                  v-show="taskDataModal == 'taskRecord'"
                  :src="
                    require('./img/' +
                      $store.state.themes +
                      '/taskList_active.svg')
                  "
                  alt=""
                />
                <span>任务记录</span>
              </div>
              <div
                class="taskInfo"
                :class="{ taskActive: taskDataModal == 'taskInfo' }"
                @click="showTaskData('taskInfo')"
              >
                <img
                  v-show="taskDataModal == '' || taskDataModal == 'taskRecord'"
                  :src="
                    require('./img/' + $store.state.themes + '/calendar.svg')
                  "
                  alt=""
                />
                <img
                  v-show="taskDataModal == 'taskInfo'"
                  :src="
                    require('./img/' +
                      $store.state.themes +
                      '/calendar_active.svg')
                  "
                  alt=""
                />
                <span>计划详情</span>
              </div>
            </div>
          </div>
          <div class="bottom-swith">
            <img
              v-if="fullAndSplit == 50"
              @click="fullOrSplit('bottomFull')"
              :src="
                require('./img/' +
                  $store.state.themes +
                  '/bottom_btn_close.png')
              "
              alt=""
            />
            <img
              v-else
              @click="fullOrSplit"
              :src="
                require('./img/' + $store.state.themes + '/bottom_btn_open.png')
              "
              alt=""
            />
          </div>
        </div>

        <div
          v-else
          class="flyCtrl"
        >
          <div class="title">
            <span>集控飞行</span>
          </div>
          <div class="info box">
            <div class="info-title">
              <span>已选择{{ flyCtrlList.length }}个基站</span>
              <span @click="handleRemoveFlyCtrlList">全部取消</span>
            </div>
            <ul
              class="info-list"
              :style="{ height: fullAndSplit === 100 ? '4.4rem' : '0.4rem' }"
            >
              <li
                v-for="(item, i) in flyCtrlList"
                :key="i"
                :class="[
                  'info-list-item',
                  {
                    active: item.nestStatus === 1,
                    normal: item.nestStatus === 0,
                    error: item.nestStatus === 2,
                    unknown: item.nestStatus === -1,
                  },
                ]"
              >
                <div class="item-left">
                  <img :src="nestIconUrl(item.type)" />
                  <span class="nest-name">{{ item.nestName }}</span>
                </div>
                <div class="item-right">
                  <i :class="[
                      'point-status',
                      {
                        active: item.nestStatus === 1,
                        normal: item.nestStatus === 0,
                        error: item.nestStatus === 2,
                        unknown: item.nestStatus === -1,
                      },
                    ]" />
                  <span class="text-status">{{
                    nestStatus(item.nestStatus)
                  }}</span>
                </div>
              </li>
            </ul>

            <div class="panel-ctrl">
              <div
                class="main"
                :style="{
                  backgroundImage: stickActive === '虚拟摇杆' ? `url(${require('./img/' +
                    $store.state.themes +
                    '/panel-ctrl.svg')})` : `url(${require('./img/' +
                    $store.state.themes +
                    '/panel-ctrl-dis.svg')})`,
                }"
              >
                <div
                  v-if="stickActive === '虚拟摇杆'"
                  class="main-left"
                >
                  <div
                    class="top"
                    :class="[curActiveKeyCode === 87 ? 'active' : '']"
                  >
                    <strong>W</strong>
                    <span>上升</span>
                  </div>
                  <div
                    class="left"
                    :class="[curActiveKeyCode === 65 ? 'active' : '']"
                  >
                    <strong>A</strong>
                    <span>左旋</span>
                  </div>
                  <div
                    class="bottom"
                    :class="[curActiveKeyCode === 83 ? 'active' : '']"
                  >
                    <span>下降</span>
                    <strong>S</strong>
                  </div>
                  <div
                    class="right"
                    :class="[curActiveKeyCode === 68 ? 'active' : '']"
                  >
                    <span>右旋</span>
                    <strong>D</strong>
                  </div>
                </div>
                <div
                  v-else
                  class="main-dis-left"
                >
                  <div>
                    <span>航向</span>
                    <el-input-number
                      v-model="stickRadius"
                      size="small"
                      controls-position="right"
                      @focus="handleFocus"
                      @blur="handleBlur"
                    ></el-input-number>
                    <i>°</i>
                  </div>
                  <div>
                    <span>距离</span>
                    <el-input-number
                      v-model="stickDis"
                      size="small"
                      controls-position="right"
                      @focus="handleFocus"
                      @blur="handleBlur"
                    ></el-input-number>
                    <i>m</i>
                  </div>
                  <div>
                    <span>速度</span>
                    <el-input-number
                      v-model="stickSpeed"
                      size="small"
                      controls-position="right"
                      @focus="handleFocus"
                      @blur="handleBlur"
                    ></el-input-number>
                    <i>m/s</i>
                  </div>
                </div>
                <div class="main-right">
                  <div
                    class="top"
                    :class="[curActiveKeyCode === 38 ? 'active' : '']"
                  >
                    <strong>
                      <i class="el-icon-caret-top" />
                    </strong>
                    <span>前进</span>
                  </div>
                  <div
                    class="left"
                    :class="[curActiveKeyCode === 37 ? 'active' : '']"
                  >
                    <strong>
                      <i class="el-icon-caret-left" />
                    </strong>
                    <span>左移</span>
                  </div>
                  <div
                    class="bottom"
                    :class="[curActiveKeyCode === 40 ? 'active' : '']"
                  >
                    <span>后退</span>
                    <strong>
                      <i class="el-icon-caret-bottom" />
                    </strong>
                  </div>
                  <div
                    class="right"
                    :class="[curActiveKeyCode === 39 ? 'active' : '']"
                  >
                    <span>右移</span>
                    <strong>
                      <i class="el-icon-caret-right" />
                    </strong>
                  </div>
                </div>
              </div>
              <div class="stick-tab">
                <div
                  class="stick"
                  :class="[stickActive === '定距飞行' ? 'stick-active' : null]"
                  @click="handleStickDisCtrl"
                >定距飞行</div>
                <div
                  class="stick"
                  :class="[stickActive === '虚拟摇杆' ? 'stick-active' : null]"
                  @click="handelStickCtrl"
                >虚拟摇杆</div>
              </div>
              <div class="tips">请使用键盘操作摇杆</div>
            </div>
            <div class="btn-ctrl">
              <el-button
                size="mini"
                @click="handleFly"
              >一键起飞</el-button>
              <el-button
                size="mini"
                @click="handleHeight"
              >改变高度</el-button>
              <el-button
                size="mini"
                @click="handleBack"
              >一键返航</el-button>
              <el-button
                size="mini"
                @click="handleStop"
              >一键悬停</el-button>
            </div>
          </div>
          <div class="bottom-swith">
            <img
              v-if="fullAndSplit == 50"
              @click="fullOrSplit('bottomFull')"
              :src="
                require('./img/' +
                  $store.state.themes +
                  '/bottom_btn_close.png')
              "
              alt=""
            />
            <img
              v-else
              @click="fullOrSplit"
              :src="
                require('./img/' + $store.state.themes + '/bottom_btn_open.png')
              "
              alt=""
            />
          </div>
        </div>
      </div>
    </div>
    <div
      class="earth earthBorderCom earthPosition"
      v-show="!mapHide"
    >
      <!-- <FlodAndUnflod
        :showOrHidden="leftShowOrhidden"
        @showOrHidden="leftShowOrhidden = !leftShowOrhidden"
        class="flodLeft"
      ></FlodAndUnflod> -->
      <!-- 图例 -->
      <!-- <Legend v-if="!nestListOnlyApp" :class="{ 'legend-position': !leftThumbtackFixed && !isQuickPatrol }"></Legend> -->
      <Earth
        ref="earth"
        @viewer="isviewer"
        :nestLists="nestList"
        :centerNestActiveList="activeNestBtnList"
        :ctrlCenter="true"
        :weatherIconList.sync="weatherIconList"
        :twoWeeksWeather="twoWeeksWeather"
        :mold="mold"
        :defaultAlt="defaultAlt"
        :takeOffLandAlt="takeOffLandAlt"
        :showNestEllipse="showNestEllipse"
        :typeActive="typeActive"
        :banfly="banfly"
        :haveRightArea="!rightThumbtackFixed"
        :tabActive="tabActive"
        @changeWeatherIconList="changeWeatherIconList"
        @pointNum="handlePointNum(arguments)"
        @lineLength="handleLineLength($event)"
        @lineTakeOffLandAltLength="handleLineTakeOffLandAltLength($event)"
        @taskLength="handleTaskLength($event)"
        @edit="handleEdit(arguments)"
        @pointIndex="handlePointIndex($event)"
        @showTolongWarning="showTolongWarning"
        @showBanFlyWarning="showBanFlyWarning"
        @handle-attr-box-show="handleAttrBoxShow"
        @handle-layer-info-box="handleLayerInfoBox"
        @ondrawAir="handleDrawAir"
        @onremoveAir="handleRemoveAir"
        @onclickNestDrone="handleClickNestDrone"
      ></Earth>

      <!-- <Feidu
        ref="feidu"
        v-show="isShowAirCity"
        :nestList="nestList"
        :centerNestActiveList="activeNestBtnList"
        :showAircraft="showAircraft"
        @onconnected="handleFeiduConnected"
        @onclick="handleFeiduClick"
        @onupdatePosition="handleFeiduPositonUpdate"
      ></Feidu> -->
      <div class="nestBtn_wrap">
        <div
          class="nestBtn"
          :class="activeNestBtnList.includes(item.key) ? item.className : ''"
          v-for="item in nestBtnList"
          :key="item.key"
          @click="changeActiveNestBtnList(item.key)"
          @mouseenter="handleHoverActiveNest('enter', $event, item.key)"
          @mouseleave="handleHoverActiveNest('leave')"
        >
          <span>{{ item.label }}: {{ item.list.length }}</span>
        </div>
      </div>

      <RTKexpireTime
        v-if="isRtkExpireTime"
        :rtkExpireTime="rtkExpireTime"
      ></RTKexpireTime>
      <div :class="['warn_wrap', { toright: !rightThumbtackFixed }]" v-if="!nestListOnlyApp || $isAuth('天气管理')" v-show="false">
        <div
          class="warn_btn"
          @click="changeShowWarningList"
        >
          <i
            v-if="isShowWarningCodeLoading"
            class="el-icon-loading"
          />
          <i
            v-else
            class="el-icon-warning icon"
          ></i>
          问题告警
          <!-- <span class="tips" v-if="warningList.length+weatherWarningList.length">{{warningList.length+weatherWarningList.length}}</span> -->
        </div>
        <div
          class="warn_msg_wrap"
          v-if="isShowWarningList"
        >
          <div class="warn_msg">
            <div class="tab">
              <div
                class="warn_tab_item"
                :class="{ warn_active: currentWarn == 0 }"
                @click="changeCurrentWarn(0)"
                v-if="!nestListOnlyApp"
              >
                基站（{{ warningList.length }}）
              </div>
              <div
                class="warn_tab_item"
                :class="{ warn_active: currentWarn == 1 }"
                @click="changeCurrentWarn(1)"
                v-if="$isAuth('天气管理')"
              >
                实时气象（{{ weatherWarningList.length }}）
              </div>
            </div>
            <div
              class="warn_msg_item"
              v-if="currentWarn == 0"
              v-for="item in warningList"
              :key="item.id"
              @click.stop="closeWarn(item, 1)"
            >
              <i
                class="el-icon-close icon_close"
                @click.stop="closeWarn(item)"
              ></i>
              <div
                class="title"
                :title="item.nestName"
              >
                <i class="el-icon-warning icon"></i>{{ item.nestName }}
              </div>
              <div class="detail">该机巢出现异常，请查看</div>
              <div
                v-if="item.errorCode"
                class="detail"
              >
                错误码: {{ item.errorCode }}
              </div>
              <div
                v-if="item.requestErr"
                class="detail"
              >
                错误提示: {{ item.requestErr }}
              </div>
              <div
                v-if="item.errorInfo"
                class="detail"
              >
                errorInfo: {{ item.errorInfo }}
              </div>
            </div>
            <div
              class="warn_msg_item"
              v-if="currentWarn == 1"
              v-for="item in weatherWarningList"
              :key="item.id"
            >
              <!-- <i class="el-icon-close icon_close"></i> -->
              <div class="content">
                <i class="el-icon-warning icon"></i>
                <div class="right">
                  <div class="weather_title">
                    {{ item.nestName }}环境{{
                      item.alarmRainWeather == 1 ? "雨量" : ""
                    }}{{
                      item.alarmRainWeather == 1 && item.alarmSpeedWeather == 1
                        ? "及"
                        : ""
                    }}{{ item.alarmSpeedWeather == 1 ? "风速" : "" }}过大
                  </div>
                  <div class="detail">环境气象异常，不宜执行任务</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="earthControl">
        <img
          class="box_left"
          :src="
            require('./img/' + $store.state.themes + '/earth_bottom_left.png')
          "
          alt=""
        />
        <img
          class="box_right"
          :src="
            require('./img/' + $store.state.themes + '/earth_bottom_right.png')
          "
          alt=""
        />
        <div class="controlContent">
          <div
            class="flyBtn btnBorderCom"
            @click="handleAircraft"
            :class="{ flying: showAircraft == true }"
          >
            <img
              v-show="!showAircraft"
              :src="require('./img/fly_drone.svg')"
              alt=""
            />
            <img
              v-show="showAircraft"
              :src="require('./img/fly_drone_active.svg')"
              alt=""
            />
            无人机
          </div>
          <div class="changeBtn btnBorderCom">
            <span
              :class="{ checked: is3D == false }"
              @click="handleSceneMode('2D')"
            >2D</span>
            <span
              @click="handleSceneMode('3D')"
              :class="{ checked: is3D == true }"
            >3D</span>
          </div>
          <!-- <div 
            class="tools btnBorderCom"
            :class="{ flying: activeMenu == 7 }"
            @click="handleTools" 
          >
          工具
          </div>
          <MeasureTools
            ref="measureTools"
            :viewerStr="'viewer'"
            :measureIconShow="false"
            :isAirPlan="notMeasure"
            :notMeasure="notMeasure"
            @continueAirPlan="continueAirPlan"
          >
          </MeasureTools> -->
          <!-- <div 
            class="search-box btnBorderCom"
            :class="{ flying: showSearchMenu == true }"
            @click="handleSearchMenu" 
          >
          搜索
          </div> -->
           <!--  -->
          <div
            class="layerBtn btnBorderCom disableBtn"
            v-if="requestingWeatherData && haveWeather"
          >
            <img
              :src="
                require('../air-plan/components/images/popup/CLEAR_DAY.svg')
              "
              alt=""
            />
            天气
          </div>
          <div
            class="layerBtn btnBorderCom"
            v-else-if="haveWeather"
            @click="changeWeatherVisiable"
            :class="{ flying: weatherVisiable }"
          >
            <img
              v-show="!weatherVisiable"
              :src="
                require('../air-plan/components/images/popup/CLEAR_DAY.svg')
              "
              alt=""
            />
            <img
              v-show="weatherVisiable"
              :src="
                require('../air-plan/components/images/popup/CLEAR_DAY_ACTIVE.svg')
              "
              alt=""
            />
            天气
          </div>
          <div
            class="layerBtn btnBorderCom"
            @click="changeLayer"
            :class="{ flying: layerStatus }"
          >
            <img
              v-show="!layerStatus"
              :src="require('./img/layer.svg')"
              alt=""
            />
            <img
              v-show="layerStatus"
              :src="require('./img/layer_active.svg')"
              alt=""
            />
            图层
          </div>
          <div
            class="layerBtn btnBorderCom"
            @click="changeBanFly"
            :class="{ flying: banFlyStatus }"
          >
            <img
              v-show="!banFlyStatus"
              src="./img/banFly.svg"
              alt=""
            />
            <img
              v-show="banFlyStatus"
              src="./img/banFly_active.svg"
              alt=""
            />
            空域
          </div>

          <!-- <div 
            class="special-effect btnBorderCom"
            :class="{ flying: activeMenu == 6 }"
            @click="handleSpecialEfficet"
          >
            特效
          </div> -->
          <div
            class="airBtn btnBorderCom"
            @click="changeAir"
            v-if="isAirCityBtn && haveFeiduSet"
          >
            <span>{{ isShowAirCity ? "Cesium" : "飞渡" }}</span>
          </div>
          <div
            class="measureTools btnBorderCom"
            @click="openMeasureTools"
          >
            测量工具
            <measureTools
              ref="measureTools"
              :viewerStr="'viewer'"
              :measureIconShow="false"
              :isAirPlan="notMeasure"
              :notMeasure="notMeasure"
              :isMapping="isMapping"
              @measureState="measureState"
              @continueAirPlan="continueAirPlan"
            >
            </measureTools>
          </div>
          <div
            class="mappingTools btnBorderCom"
            @click="openMappingTools"
          >
            绘制工具
          </div>
          <div
            class="boolAnalysis btnBorderCom"
            @click="boolAnalysis"
            v-show="inspectionTaskSelected"
          >
            炸机分析
          </div>
          <MappingTools
            ref="mappingTools"
            :viewerStr="'viewer'"
            :isAirPlan="notMeasure"
            :notMeasure="notMeasure"
            :mappingIconShow="false"
            :isMeasure="isMeasure"
            @mappingState="mappingState"
          >
          </MappingTools>
          <!-- <div
            class="layerBtn btnBorderCom"
            :class="{ flying: showNestEllipse }"
            @click="handleShowNestEllipse"
            v-if="!nestListOnlyApp"
          >
            <span>控制区域</span>
          </div> -->
        </div>
      </div>
      <div class="top_banner" v-if="false">
        <div class="border">
          <div class="list-container">
            <div
              id="listLoop"
              class="list-loop"
              v-if="bannerList.length"
            >
              <span
                v-for="(item, i) in bannerList"
                :key="i"
              >
                {{ item }}
              </span>
            </div>
            <div
              id="listLoop"
              class="list-loop"
              v-else
            >
              <span
                v-for="(item, i) in nestBtnList"
                :key="i"
              >
                {{ item.label }}： {{ item.list.length }}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div v-if="isQuickPatrol" class="banfly" @click="toggleBanfly">
        <img v-if="banfly" class="ban-fly" :src="require('../air-plan/components/images/'+$store.state.themes+'/isbanfly.png')" title="禁飞区规划开关" />
        <img v-else class="ban-fly" src='../air-plan/components/images/nobanfly.png' title="禁飞区规划开关" />
      </div>
      <!-- <FlodAndUnflod
        :showOrHidden="!rightShowOrhidden"
        @showOrHidden="rightShowOrhidden = !rightShowOrhidden"
        class="flodRight"
      ></FlodAndUnflod> -->
      <div
        class="quick-patrol"
        v-if="haveQuickPatrol"
      >
        <div
          v-if="isQuickPatrol"
          class="edit-btn"
          @click="handleQuickPatrol"
        >
          <span>{{ isQuickPatrol ? "退出编辑" : "指哪飞哪" }}</span>
        </div>
        <div
          v-else
          class="start-btn"
          @click="handleQuickPatrol"
        >
          <img
            src="./img/common/point_fly_btn.svg"
            alt=""
          />
        </div>
        <div :class="['air-edit', { 'air-edit-show': isQuickPatrol }]">
          <LinearInspection
            ref="linearInspection"
            v-if="isQuickPatrol"
            :quickPatrol="true"
            :nest="patrolNest"
            :mold="mold"
            :unitId="unitId"
            :createInfo="createTaskInfo"
            :pointNumEdit="pointNum"
            :currPointListEdit="currPointList"
            :lineTakeOffLandAltLength="lineTakeOffLandAltLength"
            :taskLength="taskLength"
            :editInfo="editInfo"
            :pointIndex="pointIndex"
            @pointId="handlePointId($event)"
            @pointAlt="handlePointAlt(arguments)"
            @dafaultAlt="handleDefaultAlt($event)"
            @takeOffLandAlt="handleTakeOffLandAlt"
            @changeTaskMode="handleChangeTaskMode"
            @onsave="handleSaveQuickPatrol"
            @showPlan="handleExitEdit"
            @pathToRed="pathToRed"
            @showTolongWarning="showTolongWarning"
            @showBanFlyWarning="showBanFlyWarning"
          ></LinearInspection>
          <!-- <PlanList
            ref="planList"
            v-if="isQuickPatrol"
            :quickPatrol="true"
            :nest="patrolNest"
            :mold="mold"
            :unitId="unitId"
            :createInfo="createTaskInfo"
            :pointNumEdit="pointNum"
            :currPointListEdit="currPointList"
            :lineLength="lineLength"
            :editInfo="editInfo"
            :pointIndex="pointIndex"
            @airPointList="handleAirPointList($event)"
            @pointId="handlePointId($event)"
            @pointAlt="handlePointAlt(arguments)"
            @onsave="handleSaveQuickPatrol"
            @showPlan="handleExitEdit"
          /> -->
        </div>
      </div>
    </div>
    <MainRight
      v-if="!openControl && !taskDataShow"
      ref="rightchild"
      class="right-width"
      :nestLists="nestList"
      :data="data"
      :class="{
        'right-change': mapHide,
        'right-width-hidden': rightShowOrhidden,
        hide: !rightThumbtackFixed,
      }"
      :rightShowOrhidden="rightShowOrhidden"
      :layerStatus="layerStatus"
      :tabActive="tabActive"
      @change-screen="changeScreen"
      @selectQuestion="handleSelectQestion"
      @handle-fly-ctrl="handleFlyCtrl"
      @handle-add-fly-ctrl="handleAddFlyCtrl"
    ></MainRight>
    <NestControl
      ref="nestControl"
      v-if="openControl && onlyOpenControl && !taskDataShow"
      class="right-width"
      :class="{
        'right-change': mapHide,
        'right-width-hidden': rightShowOrhidden,
        hide: !rightThumbtackFixed,
      }"
      :nestInfo="openConrtrolNestInfo"
      @exitNestControl="exitNestControl"
      @drawSelectTaskPoint="drawSelectTaskPoint"
    ></NestControl>
    <PlanCalendar
      v-if="taskDataModal != '' && taskDataModal == 'taskInfo'"
      @closeCalendarList="closeCalendarList"
      @refreshInspectionPlanList="refreshInspectionPlanList"
    ></PlanCalendar>
    <RecordTable
      v-if="taskDataModal != '' && taskDataModal == 'taskRecord'"
      @closeCalendarList="closeCalendarList"
    ></RecordTable>
    <audio
      id="audioPlay"
      ref="audioPlay"
      src="./music/warning.mp3"
      muted="muted"
    ></audio>
    <audio
      id="lightAudioPlay"
      ref="lightAudioPlay"
      src="./music/lightWarning.mp3"
      muted="muted"
    ></audio>
    <!-- <Layer style="width:.68rem;height:100%"></Layer> -->
    <div
      v-show="!mapHide"
      :class="['thumbtack-left', { hide: !leftThumbtackFixed }]"
      @click="changeFiexed('left')"
    >
      <img :src="
          require(`./img/${$store.state.themes}/thumbtack_${
            leftThumbtackFixed ? 'fixed' : 'release'
          }.svg`)
        " />
    </div>
    <div
      v-show="!mapHide"
      :class="['thumbtack-right', { hide: !rightThumbtackFixed }]"
      @click="changeFiexed('right')"
    >
      <img :src="
          require(`./img/${$store.state.themes}/thumbtack_${
            rightThumbtackFixed ? 'fixed' : 'release'
          }.svg`)
        " />
    </div>

    <QuickPatrol
      ref="quickPatrol"
      v-if="showQuickPatrol"
      :nestList="nestList"
      :startPointPosition="startPointPosition"
      @clickNest="handleClickNest"
      @changeTaskMode="handleChangeTaskMode"
      @cancel="handleCancelQuickPatrol"
      @execute="handleExecuteQuickPatrol"
    ></QuickPatrol>

    <!-- 超过2km提示 -->
    <div
      class="tips2"
      v-show="show2kmWarning"
    >
      <div class="icon-alert">
        <img src="../air-plan/components/images/alert.png" />
      </div>
      <div class="close-btn">
        <span @click="closeTolongWarning">x</span>
      </div>
      <div class="textarea">
        <span>{{ warningText }}</span>
      </div>
    </div>
    <!-- 禁飞限高区提示 -->
    <div
      class="tips3"
      v-show="showBanWarning"
    >
      <div class="icon-alert">
        <img src="../air-plan/components/images/alert.png" />
      </div>
      <div class="close-btn">
        <span @click="closeBanWarning">x</span>
      </div>
      <div class="textarea">
        <span>{{ warningTextBan }}</span>
      </div>
    </div>
    <el-dialog
      :title="flyDialogTitle"
      :visible.sync="flyDialogVisible"
      width="30%"
      @close="keyDownFn"
    >
      <div
        v-for="(item, i) in flyCtrlList"
        :key="i"
        style="display: flex; align-items: center; margin-bottom: 0.1rem"
      >
        <span style="flex-shrink: 0; margin-right: 0.12rem">{{ item.nestName }}飞行高度</span>
        <el-input
          v-model="item.height"
          placeholder="请输入高度"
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
    <!-- 工具栏的图层 -->

    <LayerManage
      :activeMenu="activeMenu"
      :showSearchMenu="showSearchMenu"
      :layerManageShow="layerManageShow"
      @handle-OSM-vector-layer="handleOSMVectorlayer"
    >
    </LayerManage>
   


    <NestListSample
      v-show="nestList.length"
      ref="nestListSample"
      :nestList="nestList"
      @clickNest="showNestLive"
      @locateNest="flyto"
    ></NestListSample>
    <!-- 首页报警弹窗 -->
    <div class="alarm-container"
    >
      <div 
        class="alarm-item"
        :style="{ backgroundImage: confirmedInfoNameList.indexOf(item)===-1 ? 'url(' + require('../drone-live/image/fire-suspected-bg.png')+ ')' : 'url(' + require('../drone-live/image/fire-alarm-bg.png')+ ')'}"
        v-for="item in deviceAlarmList"
        @click="goToNestLive(item)"
      >
        {{item.length>6 ? item.slice(0,2)+"..."+item.slice(item.length-3, item.length) : item }}--发现异常
      </div>
    </div>
    <div class="vector-layer-attr-container">
      <WOVectorLayerAttr
        ref="WOVectorLayerAttr"
      >
      </WOVectorLayerAttr>
    </div>
    <span
      ref="audioBtn"
      @click="playAlarm"
    ></span>
    <span
      ref="audioLightBtn"
      @click="playLightAlarm"
    ></span>
  </div>
</template>
<script>
import { mapState , mapMutations} from "vuex";
import Earth from "../air-plan/components/earth-center";
import MainRight from "./components/mainRight/mainRight";
import NestList from "@/components/nest-list";
import Layer from "./components/layer/layer";
import FlodAndUnflod from "./components/flodAndUnflod";
import Legend from "./components/legend";
import Moment from "moment";
import MapSwitch from "@/components/common/mapSwitch";
import Feidu from "@/components/feidu";
import NestControl from "./components/nestControl";
import PlanCalendar from "./components/planCalendar/index.vue";
import RecordTable from "./components/recordTable/index.vue";
import MeasureTools from "@/components/common/measureTools";
import MappingTools from "@/components/common/mappingTools";
import LinearInspection from "../air-plan/components/linearInspection.vue";
import PlanList from "../air-plan/components/planList.vue";
import Statistics from "@/components/statistics";
import QuickPatrol from "./components/quickPatrol";
import RTKexpireTime from "./components/RTKexpireTime";
import NestListSample from './components/nestListSample.vue';

import { permissionsMenu, statusList } from "../analyse-center/permissions";
import LayerManage from "./layerManage.vue";
import WOVectorLayerAttr from "../drone-live/woVectorLayerAttr.vue";

export default {
  name: "control-center",
  data() {
    return {
      todayWeatherType:"",
      OSMLayerAttrBoxShow:false,
      deviceAlarmList:[
        // "林业巡查", "平板终端", "森林防火无人机2"
      ],
      deviceAlarmOneInfo:{},
      isMapping: false,
      isMeasure:false,
      activeMenu:0,
      layerManageShow:false,
      showSearchMenu:false,
      pitch: 0, //前后
      roll: 0, //左移动
      yaw: 0, //机头左右
      throttle: 0, //升降
      stickRadius: 5,
      stickDis: 10,
      stickSpeed: 2,
      stickActive: "定距飞行",
      flyDialogTitle: "一键起飞",
      flyDialogVisible: false,
      curActiveKeyCode: null,
      flyCtrlList: [],
      isShowFlyCtrl: false,
      isRtkExpireTime: false,
      rtkExpireTime: null,
      homePageShowAir: null,
      openControl: false, // 是否为打开控制
      onlyOpenControl: true,
      openConrtrolNestInfo: null,
      currentWarn: 1,
      fullAndSplit: 0, // 0代表设备全屏   50代表分屏   100代表巡检全屏
      leftShowOrhidden: false, // 左侧的显示隐藏
      rightShowOrhidden: false, // 右侧的显示隐藏
      isrefrash: true,
      warning_post: [],
      showAircraft: false,
      requestingWeatherData: false,
      currEntityId: null,
      data: [],
      defaultProps: {
        children: "nestInfo",
        label: "name",
        type: "type",
        id: "id"
      },
      layer_change: ["影像", "地形", "模型", "航线", "矢量"],
      map: null,
      layer_management: false,
      weatherVisiable: false,
      layer_cg: false,
      routeList: [],
      nestAirrouteList: [],
      weatherWarningList: [],
      positonList: [],
      isactive: 0,
      is3D: true,
      nestList: [],
      mapactive: 0,
      checkedType: null,
      checked: [],
      // drawer: true,
      direction: "rtl",
      layer_hide: true,
      targetNestList: [],
      airrouteInfo: [],
      timer: null,
      screenStatus: false,
      viewers: false,
      mapHide: false,
      layerMoveProps: {
        center: [],
        scale: null
      },
      websock: null,
      datas: [],
      // MapConfig: this.$store.state.mapCfg,
      // {
      //   defaultSrc: 0,
      //   defaultType: "satellite", //"street", //
      //   maximumLevel: 18,
      //   mapList: [
      //     {
      //       name: "天地图",
      //       url:
      //         "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
      //       satellite:
      //         "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
      //       subdomains: "",
      //     },
      //     {
      //       name: "openStreet地图",
      //       url:
      //         "https://c.tile.thunderforest.com/cycle/{z}/{x}/{y}.png?apikey=6170aad10dfd42a38d4d8c709a536f38",
      //       subdomains: "0123",
      //     },
      //     {
      //       name: "夜间地图",
      //       url:
      //         "http://map.geoq.cn/ArcGIS/rest/services/ChinaOnlineStreetPurplishBlue/MapServer/tile/{z}/{y}/{x}",
      //       subdomains: "1234",
      //     },
      //   ],
      //   orginMap: {
      //     mapUrl:
      //       "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
      //     mapSubdomains: "0123",
      //     lableUrl:
      //       "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
      //     lableSubdomains: "01234567",
      //   },
      // },
      // 巡检记录列表
      taskList: [], // 巡检记录列表
      inspectionTaskSelected: null, // 当前选中记录
      inspectionTaskID:null, // 当前选中记录的ID
      currentTag: "task", // 巡检记录当前tag，默认是机巢
      currentDate: "0", // 巡检记录当前时间显示，默认是所有
      queryDate: null,
      startTime: "",
      endTime: "",
      pagination: {
        // 巡检记录页码
        total: 0,
        current: 1,
        limit: 20
      },
      tabList: [
        {
          // 巡检记录tag
          label: "基站",
          value: "nest"
        },
        {
          label: "任务",
          value: "task"
        }
      ],
      dateList: [
        {
          // 巡检记录时间
          label: "所有",
          value: "0"
        },
        {
          label: "最近7天",
          value: "1"
        },
        {
          label: "最近30天",
          value: "2"
        }
      ],
      taskStatistics: {
        totalTime: undefined,
        totalMiles: undefined
      },
      // showAircraft:false,
      layerStatus: false, // 图层显示
      banFlyStatus: false, // 禁飞区显示
      weatherShow:false, // 是否显示天气
      deviceHeight: 4.43, // 设备列表高度
      nestBtnList: [
        // 机巢显现隐藏列表
        {
          label: "在线",
          className: "onlinestatus",
          key: 0,
          list: []
        },
        {
          label: "工作中",
          className: "workingstatus",
          key: 1,
          list: []
        },
        {
          label: "离线",
          className: "offLinestatus",
          key: -1,
          list: []
        },
        // {
        //   label: "异常",
        //   className: "errorstatus",
        //   key: 2,
        //   list: []
        // },
        // {
        //   label: "调试中",
        //   className: "error",
        //   key: 2,
        //   list: []
        // }
      ],
      activeNestBtnList: [0, 1, 2, -1], //当前显示机巢类型
      warningList: [], // 问题告警列表
      // warningWeatherList:[],  // 天气告警列表
      closedWarningList:
        (sessionStorage.getItem("closedWarningList") &&
          sessionStorage.getItem("closedWarningList").split(",")) ||
        [], // 已经关闭的告警消息
      isShowWarningList: false, // 显示隐藏警告消息
      nestOrAppId: -1,
      isShowWarningCodeLoading: false,
      tabActive: 0, // 当前设备列表的值
      weatherIconList: [],
      firstGetWeatherIconList: true,
      twoWeeksWeather: {},
      leftThumbtackFixed: true,
      rightThumbtackFixed: true,
      haveFeiduSet: false, // 是否拥有飞渡权限
      haveWeather: false, // 是否拥有天气权限
      haveQuickPatrol: false, // 是否拥有快速巡查权限
      showACDrone: false, // feidu
      isShowAirCity: false, // 切换到飞渡
      isAirCityBtn: false, // 是否显示飞渡按钮
      inspectionModal: "record",
      taskDataModal: "",
      taskDataShow: false,
      isQuickPatrol: false, // 是否进行快速巡查规划
      scrollAnimate: false,
      inspectionStatisticsData: [
        {
          title: "总巡检次数",
          value: 0,
          change: 0
        },
        {
          title: "今日巡检次数",
          value: 0,
          change: 0
        }
      ],
      bannerList: [],
      showQuickPatrol: false, // 快速巡查任务执行弹框显示
      pointNum: 0, // 航点数
      pointIndex: null, // 选中点
      lineLength: 0, //航线长度
      lineTakeOffLandAltLength: 0, //航线总长(有起降高度，不算返航，暂时线状巡视有用)
      taskLength: 0, // 单纯的航线长度， 使用到lineTakeOffLandAltLength 有在用
      currPointList: [], //坐标列表
      editInfo: [], // 编辑信息
      createTaskInfo: {
        name: "新建快速巡查任务",
        nestId: null,
        taskType: 2,
        unitId: null
      },
      patrolNest: {},
      mold: 0,
      unitId: null,
      defaultAlt: 75,
      takeOffLandAlt: 0,
      startPointPosition: null,
      inspectionList: [],
      inspectionPagination: {
        page: 1,
        limit: 20,
        total: 0
      },
      showNestEllipse: false,
      typeActive: 0,
      picList: [], // 照片列表
      videoList: [], // 视频列表
      questionList: [], // 问题照片列表
      notMeasure: false,
      warningText: "",
      show2kmWarning: false,
      showBanWarning: false,
      warningTextBan: "",
      banfly: true,
      selectedTask: null,
      selectTaskFinished: true,
      loadingTaskList: false,
      nestListOnlyApp: true,
      confirmedInfo:[
        // {deviceId:"DD0D1F2630E45F5C",name:"平板终端"}
      ],
    };
  },
  watch: {
    activeMenu(newVal){
      let layerBoxDOM = document.getElementsByClassName('layer-manage')[0];
      if(newVal>0){
        this.layerManageShow=true;
        layerBoxDOM.style.left = document.getElementsByClassName(this.menuMap[newVal])[0].getBoundingClientRect().left -3 + 'px'
      } else {
        this.layerManageShow=false;
      }
    },
    nestList(newVal) {
      // console.log('nestList-newVal ', newVal);
      this.getNestStatusList(newVal);
      let weatherWarningList = [],
        bannerList = [];
      newVal &&
        newVal.forEach(nest => {
          if (nest.alarmRainWeather == 1 || nest.alarmSpeedWeather == 1) {
            weatherWarningList.push(nest);
          }
          if (nest.taskName) {
            bannerList.push(
              `${nest.nestName}机巢：正在执行任务${nest.taskName}`
            );
          }
        });
      this.bannerList = bannerList;
      this.weatherWarningList = weatherWarningList;

      if (this.showACDrone) {
        this.$refs.aircity.getDrone(this.nestList);
      }
    },
    // // 冬奥会重写报警声
    // deviceAlarmList(newList){
    //   if(newList.length){
    //     this.playAlarm();
    //   }
    // },
    // warningList(newList) {
    //   if (newList.length) {
    //     this.playAlarm();
    //   } else {
    //     this.$nextTick(() => {
    //       this.stopAlarm();
    //     });
    //   }
    // },
    closedWarningList() {
      sessionStorage.setItem("closedWarningList", this.closedWarningList);
    },
    weatherVisiable(val) {
      // 取消选中天气时关闭展开的弹框
      // console.log('val: ', val);
      if (!val) {
        this.$refs.earth.closeWeatherPop();
      }
    },
    bannerList() {
      if(document.getElementsByClassName("list-loop")[0]){
        document.getElementsByClassName(
          "list-loop"
        )[0].style.animationDuration = `${document.getElementById("listLoop")
          .offsetWidth / 100}s`;
      }
    },
    confirmedInfo(newVal){
      console.log(newVal);
      if(newVal.length){
        this.$refs.audioBtn.click();
      }else{
        this.stopAlarm();
      }
    },
  },
  beforeCreate() {
    this.$get("/mapManage/listAll").then(params => {
      let result = params.param.result;
      if (!result.length) {
        console.log("后台无地图数据，向后台添加地图");
        // 后台没有数据，向后台发送数据
        try {
          this.$post("/mapManage/save", {
            name: "天地图",
            url:
              "https://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
            checked: 1,
            maximumLevel: 17
          });
          this.$post("/mapManage/save", {
            name: "openStreetMap",
            url:
              "https://c.tile.thunderforest.com/cycle/{z}/{x}/{y}.png?apikey=6170aad10dfd42a38d4d8c709a536f38",
            checked: 0,
            maximumLevel: 17
          });
          this.$post("/mapManage/save", {
            name: "夜间地图",
            url:
              "https://map.geoq.cn/ArcGIS/rest/services/ChinaOnlineStreetPurplishBlue/MapServer/tile/{z}/{y}/{x}",
            checked: 0,
            maximumLevel: 17
          });
        } catch (e) {
          console.log(e);
        }
      } else {
        // console.log("后台存在地图数据");
      }
    });
  },
  computed: {
    ...mapState(["username", "confirmedInfoAll"]), 
    confirmedInfoNameList(){
      return this.confirmedInfo.map(item=>{
        return item.name;
      })
    },
  },
  components: {
    WOVectorLayerAttr,
    LayerManage,
    MeasureTools,
    MappingTools,
    MainRight,
    NestList,
    Earth,
    Layer,
    FlodAndUnflod,
    Legend,
    MapSwitch,
    NestControl,
    Feidu,
    PlanCalendar,
    RecordTable,
    LinearInspection,
    PlanList,
    Statistics,
    QuickPatrol,
    RTKexpireTime,
    NestListSample,
  },
  methods: {
    ...mapMutations([
      "changeMappingToolPos",
      "setDeviceAlarmOneInfo",
      "setConfirmedInfo",
      ]
    ),

    /**
     * 首页建立socked连接预警
     */
    initSocket() {
      if(this.confirmedInfoAll && this.confirmedInfoAll.length) {
        this.confirmedInfo = this.confirmedInfoAll;
        this.$refs.audioBtn.click();
      }
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      this.socket = new WebSocket(
        // `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/6/${this.drone.deviceId}`
        `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/5/12345`
      );
      this.socket.onopen = () => {
        this.socket.send(JSON.stringify({'messageType': 13, 'messageBody': {'cls': '可见光', 'UAVID': '854ACFBF353D59E4', 'rtmp': 'rtmp://121.37.220.243:11935/live/aifile?sign=1651910429045-2af487107678c998fa46c27eca70c80e', 'location': {'lng': 0.0, 'lat': 0.0}, 'fire': [{'coordinates': '(628.0,359.0)(641.0,374.0)', 'findtime': '2021-11-24 18:04:26', 'id': 1}], 'smoke': [{'coordinates': '(412.0,213.0)(639.0,371.0)', 'findtime': '2021-11-24 18:04:26', 'id': 1}], 'person': [], 'number': 0}}));
      };
      const alarmTypeMap= {
        "疑似着火点":"fire",
        "疑似烟雾":"smoke",
      }
      this.socket.onmessage = (e) => {
        let rData = JSON.parse(e.data);
        // let topic = rData.topic;
        if(rData.topic==="AI_STREAM_INFO"){
          let stateList = rData.param.list;
          // console.log('stateList', stateList, typeof(stateList));
          if(stateList){
            stateList.forEach((mobileStation)=>{
              if(mobileStation.alarmName.indexOf("疑似")!==-1){
                if(!this.confirmedInfo.length){
                  this.$refs.audioLightBtn.click();
                  let that = this;
                  setTimeout(()=>{
                    that.stopLightAlarm();
                  },1000)
                }
                let abnormalDevice = this.nestList.find((item)=>{
                  return item.deviceId===mobileStation.deviceId
                })
                if(abnormalDevice){
                  let name = abnormalDevice.name;
                  // if(name.length>6){
                  //   name = name.slice(0,2)+"..."+name.slice(name.length-3, name.length);
                  // }
                  if(this.deviceAlarmList.indexOf(name)===-1){
                    this.deviceAlarmList.push(name)
                    this.deviceAlarmOneInfo[abnormalDevice.deviceId] = {
                      "type":alarmTypeMap[mobileStation.alarmName] ,"time":mobileStation.findtime,"lat":mobileStation.lat,"lng":mobileStation.lng,"cls":mobileStation.cls,"coordinates":mobileStation.coordinates,"deviceId":mobileStation.deviceId,"alarmName":mobileStation.alarmName
                    } 
                  } 
                }
              }
            })
          }
        }
        if(rData.topic==="REAL_TIME_CONFIRM_AI_STREAM_INFO"){
          //{"code":20000,"msg":"success","param":{"list":[{"deviceId":"854ACFBF353D59E4","deviceName":"平板终端"}]},"topic":"REAL_TIME_CONFIRM_AI_STREAM_INFO","uuid":""}
          this.confirmedInfo.push(rData.param.list[0]);
          // this.confirmedInfo.push({"deviceId":"854ACFBF353D59E4","deviceName":"平板终端"});
          // this.confirmedInfo.push({"deviceId":"5F86FEA4A3BF0816","deviceName":"写死地址的测试"});
        }
        if(rData.topic==="APP_LIST_DTO"){
          let stateList = rData.param.appStateList;
          this.nestList.forEach(item=>{
            item.state = stateList.find(tar=>{
              return tar.deviceId == item.deviceId;
            }).state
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
    // 底栏处理事件
    handleVector(){
      this.activeMenu===1 ? this.activeMenu=0 : this.activeMenu=1 ;
    },
    // 东奥会图层控制事件
    /**
     * 矢量
     */
    handleOSMVectorlayer(item, type, flag) {
      let name, model;
      switch(type) {
        case "vector" :
          if(flag) {
            // 添加矢量图斑， 参数，图斑名称
            let entiList = this.$refs.earth.handleOSMVectorLayer(item, type);
          }else{
            console.log("removeLayer home-page", item)
            this.$refs.earth.removeOSMVectorLayer(item, type);
          }
          break
        case "pointCloud":
          name=115;
          model = {
            modelDirPath: "http://139.159.198.100:8585/gisdata/vector/winterOl/wolpLas/tileset.json",
            modelExtraParam:1,
          }
          if(flag) {
            // 添加点云模型
            // 获取选中点云模型的地址
            this.$refs.earth.addModel(model,name);
            this.$refs.earth.flyToEntity(name, 1, 2);

          }else{
            this.$refs.earth.delentities(name, 2);
          }
          break
        case "module" :
          name= 1;
          model = {
            modelDirPath: "http://localhost:8003/tilesets/product_3_tiles/tileset.json",
            modelExtraParam:1,
          }
          if(flag) {
            // 添加点云模型
            // 获取选中点云模型的地址
            this.$refs.earth.addModel(model,name);
            this.$refs.earth.flyToEntity(name, 1, 2);

          }else{
            this.$refs.earth.delentities(name, 2);
          }
          break
        case "DOM":{
          // let url = "http://123.206.104.110:8086/gisdata/terrain/guizhou/tongren/sinan" ;
          const DOMData = {
            "DOM1":{
              url:"http://123.206.104.110:8086/gisdataDisk/image/zhengshe/foshan/{z}/{x}/{y}.png",
              id:12345,
              range:{
                  "east": "112.943320053217",
                  "north": "23.0526352347855",
                  "south": "23.0454637597367",
                  "west": "112.939398363402"
              },
            },
            // "DOM2":{
            //   url:"http://123.206.104.110:8086/gisdataDisk/image/xinyuetangDOM/{z}/{x}/{y}.png",
            //   range:{
            //       "east": "112.140687219083",
            //       "north": "22.7937250035824",
            //       "south": "22.733573600344",
            //       "west": "112.0804769212"
            //   }
            // }
          };
          if(flag){
            this.$refs.earth.orthophoto(DOMData[item].url, DOMData[item].id, DOMData[item].range);
            this.$refs.earth.flyToPosition([112.9406691949795, 23.04835815481822, 2000] ,0.3);
            // this.$refs.earth.flyToPosition([(DOMData[item].range.east+DOMData[item].range.west)/2, (DOMData[item].range.north+DOMData[item].range.south)/2, 2000] , 2)
          }else{
            console.log("删除正射影像", DOMData[item].id)
            this.$refs.earth.delentities(DOMData[item].id, 0);
          }
          break
        }
        case "DSM":{
          let url = "http://123.206.104.110:8086/gisdata/terrain/guizhou/tongren/sinan" ;
          if(flag){
            this.$refs.earth.initTerrain(url);
            this.$refs.earth.flyToPosition([108.25107777777778, 27.95371388888889, 4000] , 2)
          }else{
            this.$refs.earth.initTerrain('');
          }
        }

        case "specialEffect" : 
          this.$refs.earth.handleOSMSpecialEffect(item, flag);

          break
        case "tools" :
          this.openMeasureTools();
          break
      }
    },
    /**
     * OSM
     * 控制测量与绘制工具的加载
     * @param item:距离测量/ 标记绘制
     * @param flag:true:加载
     * 两者互相影响? 
     */
    handleSearchMenu(){
      this.showSearchMenu=!this.showSearchMenu;
    },
    mappingState(val) {
      this.isMapping = val;
    },
    measureState(val) {
      this.isMeasure = val;
    },
    handleFocus() {
      document.onkeydown = null;
    },
    handleBlur() {
      this.keyDownFn();
    },
    keyDownFn() {
      document.onkeydown = event => {
      const e = event || window.event;

      if (e && e.keyCode === 32) {
        this.callkey();
      }

      // 87
      if (e && e.keyCode === 87) {
        this.curActiveKeyCode = e.keyCode;
        this.handleBatchNestControlVirtualStick({
          pitch: 0,
          roll: 0,
          throttle: 2,
          yaw: 0
        });
      }

      //83
      if (e && e.keyCode === 83) {
        this.curActiveKeyCode = e.keyCode;
        this.handleBatchNestControlVirtualStick({
          pitch: 0,
          roll: 0,
          throttle: -2,
          yaw: 0
        });
      }

      if (e && e.keyCode === 65) {
        this.curActiveKeyCode = e.keyCode;
        this.handleBatchNestControlVirtualStick({
          pitch: 0,
          roll: 0,
          throttle: 0,
          yaw: -100
        });
      }

      if (e && e.keyCode === 68) {
        this.curActiveKeyCode = e.keyCode;
        this.handleBatchNestControlVirtualStick({
          pitch: 0,
          roll: 0,
          throttle: 0,
          yaw: 100
        });
      }

      // 右
      if (e && e.keyCode === 39) {
        this.curActiveKeyCode = e.keyCode;
        if (this.stickActive === "虚拟摇杆") {
          this.handleBatchNestControlVirtualStick({
            pitch: 0,
            roll: 2,
            throttle: 0,
            yaw: 0
          });
        } else {
          this.handleCrestSendTaskOffOrder(1);
        }
      }
      // 左
      if (e && e.keyCode === 37) {
        this.curActiveKeyCode = e.keyCode;
        if (this.stickActive === "虚拟摇杆") {
          this.handleBatchNestControlVirtualStick({
            pitch: 0,
            roll: -2,
            throttle: 0,
            yaw: 0
          });
        } else {
          this.handleCrestSendTaskOffOrder(2);
        }
      }

      // 38上
      if (e && e.keyCode === 38) {
        this.curActiveKeyCode = e.keyCode;
        if (this.stickActive === "虚拟摇杆") {
          this.handleBatchNestControlVirtualStick({
            pitch: 2,
            roll: 0,
            throttle: 0,
            yaw: 0
          });
        } else {
          this.handleCrestSendTaskOffOrder(3);
        }
      }

      // 40 下
      if (e && e.keyCode === 40) {
        this.curActiveKeyCode = e.keyCode;
        if (this.stickActive === "虚拟摇杆") {
          this.handleBatchNestControlVirtualStick({
            pitch: -2,
            roll: 0,
            throttle: 0,
            yaw: 0
          });
        } else {
          this.handleCrestSendTaskOffOrder(4);
        }
      }
    };

      document.onkeyup = () => {
        this.curActiveKeyCode = null;
      };
    },
    nestIconUrl(nestType) {
      const fixed =
        "../../components/nest-list/components/nest-area-list/images/icon_";
      let suffix = "mini";
      if (nestType === 0) {
        suffix = "sit";
      } else if (nestType === 2) {
        suffix = "M300";
      } else if (nestType === 3) {
        suffix = "jianyi";
      } else {
        suffix = "mini";
      }
      let url = fixed + suffix + ".png";
      return require("../../components/nest-list/components/nest-area-list/images/icon_M300.png");
    },
    nestStatus(status) {
      const statusMap = {
        0: "正常",
        1: "工作中",
        2: "异常",
        "-1": "离线"
      };
      return statusMap[status];
    },
    handleFlyCtrl(flag) {
      this.isShowFlyCtrl = flag;
    },
    async handleRemoveFlyCtrlList() {
      const takeOffList = this.flyCtrlList.map(item => item.nestId);
      if (takeOffList.length) {
        const { code, msg } = await this.$post(
          "/crest/batch/close/virtual/stick",
          takeOffList,
          {
            "Content-type": "application/json"
          }
        );
        if (code !== 20000) {
          return this.$message.error(msg);
        }

        const { code: backCode, msg: backMsg } = await this.$post(
          "/crest/batch/return/to/home",
          takeOffList,
          {
            "Content-type": "application/json"
          }
        );
        if (backCode !== 20000) {
          return this.$message.error(backMsg);
        }

        this.flyCtrlList = [];
        this.$refs.rightchild.$refs.rightChild[1].removeFlyCtrl();
        this.$refs.rightchild.$refs.rightChild[1].closeSocket();
      }
    },
    handleAddFlyCtrl(list) {
      this.flyCtrlList = list.map(item => ({
        ...item,
        height: item.type === 100 ? "" : 1.2
      }));
    },
    handleFly() {
      this.flyDialogTitle = "一键起飞";
      this.flyDialogVisible = true;
    },
    handleHeight() {
      document.onkeydown = null;
      this.flyDialogTitle = "改变高度";
      this.flyDialogVisible = true;
    },
    handleBack() {
      this.$confirm("是否要一键返航?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(async () => {
        const takeOffList = this.flyCtrlList.map(item => item.nestId);
        const { code, msg } = await this.$post(
          "/crest/batch/return/to/home",
          takeOffList,
          {
            "Content-type": "application/json"
          }
        );
        if (code !== 20000) {
          return this.$message.error(msg);
        }
      });
    },
    handleStop() {
      this.$confirm("是否要一键悬停?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(async () => {
        const takeOffList = this.flyCtrlList.map(item => item.nestId);
        const { code, msg } = await this.$post(
          "/crest/batch/one/key/hover",
          takeOffList,
          {
            "Content-type": "application/json"
          }
        );
        if (code !== 20000) {
          return this.$message.error(msg);
        }

        this.$message.success(msg);
      });
    },
    handleFlyConfirm() {
      if (!this.flyCtrlList.every(item => item.height)) {
        return this.$message.warning("请输入高度");
      }
      if (this.flyDialogTitle === "一键起飞") {
        this.$confirm("是否要一键起飞?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(async () => {
          const takeOffList = this.flyCtrlList.map(item => ({
            nestId: item.nestId,
            height: item.height,
            confirm: true
          }));
          const { code, msg } = await this.$post(
            "/crest/batch/one/key/take/off",
            takeOffList,
            {
              "Content-type": "application/json"
            }
          );
          if (code !== 20000) {
            return this.$message.error(msg);
          }

          this.flyDialogVisible = false;
          // this.handleOpenBatchStick();
        });
      } else {
        this.$confirm("是否要改变高度?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(async () => {
          const takeOffList = this.flyCtrlList.map(item => ({
            nestId: item.nestId,
            height: item.height
          }));
          const { code, msg } = await this.$post(
            "/crest/batch/switch/height",
            takeOffList,
            {
              "Content-type": "application/json"
            }
          );
          if (code !== 20000) {
            return this.$message.error(msg);
          }
          this.flyDialogVisible = false;
          this.keyDownFn();
        });
      }
    },
    async handleCrestSendTaskOffOrder(direction) {
      const taskOffList = this.flyCtrlList.map(item => ({
        nestId: item.nestId,
        distancParam: {
          direction,
          targetDistance: this.stickDis,
          targetYaw: this.stickRadius,
          speedFactor: this.stickSpeed
        }
      }));
      if (taskOffList.length) {
        const { code, msg } = await this.$post(
          "/crest/send/take/off/order",
          taskOffList,
          { "Content-type": "application/json" }
        );
        if (code !== 20000) {
          return this.$message.error(msg);
        }
      }
    },
    handleStickDisCtrl() {
      this.stickActive = "定距飞行";
    },
    handelStickCtrl() {
      this.stickActive = "虚拟摇杆";
      this.handleOpenBatchStick();
    },
    async handleOpenBatchStick() {
      const takeOffList = this.flyCtrlList.map(item => item.nestId);
      if (takeOffList.length) {
        const { code, msg } = await this.$post(
          "/crest/batch/open/virtual/stick",
          takeOffList,
          {
            "Content-type": "application"
          }
        );
        if (code !== 20000) {
          return this.$message.error(msg);
        }

        this.$message.success(msg);
      }
    },
    async handleBatchNestControlVirtualStick({ pitch, roll, yaw, throttle }) {
      const takeOffList = this.flyCtrlList.map(item => item.nestId);
      const { code, msg } = await this.$post(
        "/crest/batch/control/virtual/stick",
        {
          nestIdList: takeOffList,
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
    closeCalendarList() {
      this.taskDataModal = "";
      this.mapHide = false;
      this.taskDataShow = false;
    },
    showTaskData(value) {
      if (value == this.taskDataModal) {
        this.taskDataModal = "";
        this.mapHide = false;
        this.taskDataShow = false;
      } else {
        this.taskDataModal = value;
        this.mapHide = true;
        this.taskDataShow = true;
      }
    },
    handleInspection(value) {
      this.inspectionModal = value;
      // this.closeCalendarList()
    },
    getWeatherIconList() {
      let that = this;
      let currentDayWeather = [],
        twoWeeksWeather = {};
      this.requestingWeatherData = true;
      this.$get(
        // `/earlyWarning/getEarlyWarningByUserId/${localStorage.getItem(
        //   "sysUserId"
        // )}`
        "http://wthrcdn.etouch.cn/weather_mini?city=" + encodeURIComponent("张家口"),
      ).then(res => {
        this.requestingWeatherData = false;
        if (res.status == 1000) {
          if(this.mold===1){
          res.param.result &&
            res.param.result.forEach(item => {
              item.nestEarlyWarnings &&
                item.nestEarlyWarnings.forEach((warning, index) => {
                  let typeList = [
                    "HEAVY_RAIN",
                    "LIGHT_RAIN",
                    "PARTLY_CLOUDY_DAY",
                    "WIND",
                    "CLEAR_DAY",
                    "SNOW",
                    "CLOUDY",
                    "STORM_RAIN",
                    "MODERATE_RAIN",
                    "PARTLY_CLOUDY_NIGHT",
                    "CLEAR_NIGHT"
                  ];
                  if (warning.skyconArray) {
                    // if (index == 0) {
                    if (
                      typeList.includes(warning.skyconArray[0].value.trim())
                    ) {
                      currentDayWeather.push({
                        latitude: warning.latitude,
                        longitude: warning.longitude,
                        altitude: warning.altitude || 1.7,
                        earlyWarningDay: warning.earlyWarningDay,
                        nestId: warning.nestId,
                        id: warning.nestId,
                        iconType: warning.skyconArray[0].value.trim(),
                        position: [
                          warning.longitude,
                          warning.latitude,
                          warning.altitude
                        ]
                      });
                    }
                    // }
                    let currentNestTwoWeather = [];
                    for (let i = 0; i < warning.skyconArray.length; i++) {
                      // console.log('warning.latitude: ', warning.latitude);
                      currentNestTwoWeather.push({
                        latitude: warning.latitude,
                        longitude: warning.longitude,
                        altitude: warning.altitude || 1.7,
                        nestId: warning.nestId,
                        nestName: warning.nestName,
                        id: warning.nestId,
                        iconType: warning.skyconArray[i].value.trim(),
                        date: this.$moment(warning.skyconArray[i].date).format(
                          "MM-DD"
                        ),
                        maxTpt: warning.temperatureArray[i].max,
                        minTpt: warning.temperatureArray[i].min,
                        tptStatus: warning.temperatureArray[i].warningStatus,
                        windStatus: warning.windArray[i].warningStatus,
                        windSpeed: warning.windArray[i].avg.speed,
                        rainStatus: warning.precipitationArray[i].warningStatus,
                        rainAverage: warning.precipitationArray[i].avg.toFixed(
                          2
                        ),
                        showPop: false,
                        position: [
                          warning.latitude,
                          warning.longitude,
                          warning.altitude
                        ],
                        weekDay: this.getWeekDay(warning.skyconArray[i].date)
                      });
                    }
                    twoWeeksWeather[warning.nestId] = currentNestTwoWeather;
                  }
                });
            });
          this.weatherIconList = currentDayWeather;
          // console.log('this.weatherIconList: ', this.weatherIconList);
          this.twoWeeksWeather = twoWeeksWeather;
          console.log("twoWeeksWeather: ", twoWeeksWeather);
          }else if(this.mold===0){
            let todayWeatherType = res.data.forecast[0].type;
            // let todayWeatherType = "雨加雪"
            this.todayWeatherType = todayWeatherType;
            let iconType;
            if(todayWeatherType.indexOf("雪")!==-1){
              iconType = "SNOW";
            }else if(todayWeatherType.indexOf("雨")!==-1){
              iconType = "HEAVY_RAIN";
            }else if(todayWeatherType.indexOf("晴")!==-1){
              iconType = "CLEAR_DAY";
            }else if(todayWeatherType.indexOf("云")!==-1){
              iconType = "PARTLY_CLOUDY_DAY";
            }else if(todayWeatherType.indexOf("阴")!==-1 || todayWeatherType.indexOf("雾")!==-1){
              iconType = "CLOUDY";
            }else if(todayWeatherType.indexOf("风")!==-1){
              iconType = "WIND";
            }else{
              iconType = "CLEAR_DAY";
            }
            that.weatherIconList.push({
              latitude: 40.9649,
              longitude: 115.26755,
              altitude: 1.7,
              // earlyWarningDay: warning.earlyWarningDay,
              // nestId: that.nestList[0].deviceId,
              // id: that.nestList[0].nestId,
              iconType: iconType,
              position: [
                115.26755,
                40.9649,
                1.7,
              ]
            })
          }
        }
      });
    },
    getWeekDay(date) {
      let week = this.$moment(date).day();
      switch (week) {
        case 1:
          return "周一";
        case 2:
          return "周二";
        case 3:
          return "周三";
        case 4:
          return "周四";
        case 5:
          return "周五";
        case 6:
          return "周六";
        case 0:
          return "周日";
      }
    },
    changeCurrentWarn(tab) {
      this.currentWarn = tab;
    },
    // 改变设备列表显示当前值
    changeTabActive(mold) {
      // console.log('mold: ', mold);
      this.tabActive = mold;
      this.$nextTick(() => {
        this.$refs.rightchild && this.$refs.rightchild.refrashList();
      });
    },
    handleSetDeviceHeight(deviceHeight) {
      this.deviceHeight = deviceHeight;
    },
    openMeasureTools() {
      this.$refs.measureTools.handleShowList();
    },
    openMappingTools(){
      console.log("openMappingTools")
      this.$refs.mappingTools.handleShowList();
      //TODO: 修改vuex 中的mappingToolPos值
      let pos={
        "top":"-7.5rem",
        "right":"-1rem"
      }
      this.changeMappingToolPos(pos)
    },
    // 改变警告列表显示隐藏
    async changeShowWarningList() {
      //  if (this.isShowWarningCodeLoading) return;

      this.isShowWarningList = !this.isShowWarningList;
      if (!this.isShowWarningList && this.warningList.length) {
        this.isShowWarningCodeLoading = true;
        let warningList = this.warningList.map(async item => {
          let {
            errorCode,
            requestErr,
            errorInfo
          } = await this.handleGetNestErrorCode(item.nestId);
          return {
            ...item,
            errorCode,
            requestErr,
            errorInfo
          };
        });
        warningList = await Promise.all(warningList);
        this.warningList = warningList;
        this.isShowWarningCodeLoading = false;
      }
      //  this.warningList = [{errorCode: 11, requestErr: 'sfdkf;a', errorInfo: 'sfdkf;a'}, {errorCode: 11, requestErr: 'sfdkf;a', errorInfo: 'sfdkf;a'}]
    },
    // 关闭警告消息
    closeWarn(item, type) {
      if (type === 1) {
        this.showNestLive(item);
        // 点击跳转不要清理掉警告，点击关闭才需要清理
        return;
      }
      this.closedWarningList.push(item.nestId || item.id);
      this.warningList = this.warningList.filter(warningItem => {
        if (
          (item.nestId || item.id) !== (warningItem.nestId || warningItem.id)
        ) {
          return item;
        }
      });
    },
    changeLayer() {
      this.layerStatus = !this.layerStatus;
      this.openControl = false;
      if (this.homePageShowAir) {
        this.$refs.earth.removeAir(this.homePageShowAir);
        this.homePageShowAir = null;
      }
    },
    async changeWeatherVisiable() {
      // if (this.firstGetWeatherIconList) {
      //   await this.getWeatherIconList();
      //   this.firstGetWeatherIconList = false
      // }
      this.weatherVisiable = !this.weatherVisiable;
      this.$refs.earth.changeNestShow();
      if (this.weatherVisiable) {
        // this.activeNestBtnList = []
        this.weatherIconList &&
          this.weatherIconList.forEach(item => {
            // this.$refs.earth.drawWeatherIcon(item);
            item.showPop = true;
          });
      } else {
        // this.activeNestBtnList = [0,1,2,-1]
        this.weatherIconList &&
          this.weatherIconList.forEach(item => {
            // this.$refs.earth.removeWeatherIcon(item);
            item.showPop = false;
          });
      }
      if(this.weatherVisiable){
        if(this.todayWeatherType.indexOf("雪")!==-1 && this.todayWeatherType.indexOf("雨")!==-1){
          // 雨夹雪
          this.$refs.earth.cesiumWeather(2)
        }
        else if(this.todayWeatherType.indexOf("雨")!==-1){
          // 下雨
          this.$refs.earth.cesiumWeather(0)
        }
        else if(this.todayWeatherType.indexOf("雪")!==-1){
          // 下雪
          this.$refs.earth.cesiumWeather(1)
        }
        else if(this.todayWeatherType.indexOf("雾")!==-1){
          // 雾特效
          this.$refs.earth.cesiumWeather(3)
        }
      }else{
        this.$refs.earth.cesiumWeatherRemove();
      }
      
      // console.log('this.weatherIconList: ', this.weatherIconList);
    },
    changeWeatherIconList(data) {
      this.weatherIconList = data;
    },
    // 禁飞区显示
    changeBanFly() {
      this.banFlyStatus = !this.banFlyStatus;
      this.$nextTick(() => {
        this.$refs.earth.showBanFly(this.banFlyStatus);
        this.$refs.earth.changeFenceShow({
          show: this.banFlyStatus
        });
      });
    },
    changeScreen(status) {
      if (status == true) {
        this.mapHide = true;
      } else {
        this.mapHide = false;
      }
    },
    changeEyes(nest) {
      console.log("changeEyes")
      if (this.tabActive === 0) {
        let reqestUrl = nest.showStatus
          ? "nest/enableNestFlow"
          : "nest/disableNestFlow";
        let post = nest.children
          ? { regionId: nest.regionId }
          : { nestId: nest.nestId || nest.id };
        this.$post(`${reqestUrl}`, post).then(res => {
          if (res.code == 20000) {
            if (nest.children) {
              nest.children.forEach(item => {
                item.showStatus = !item.showStatus;
              });
            }
            this.$refs.rightchild && this.$refs.rightchild.refrashList();
          }
        });
      } else {
        this.$post("/sysApp/set/visible/app/flow", {
          state: nest.showStatus ? 1 : 0,
          unitId: !nest.id ? nest.unitId : undefined,
          appId: nest.id ? nest.id : undefined
        }).then(res => {
          if (res.code == 20000) {
            if (nest.children) {
              nest.children.forEach(item => {
                item.showStatus = !item.showStatus;
              });
            }
            this.$refs.rightchild && this.$refs.rightchild.refrashList();
          }
        });
      }
    },
    // 左侧的切换
    fullOrSplit(val) {
      if (val == "topFull") {
        this.fullAndSplit = 0;
      } else if (val == "bottomFull") {
        this.fullAndSplit = 100;
      } else {
        this.fullAndSplit = 50;
      }
    },
    callkey() {
      this.$refs.earth.goHome();
    },
    //切换
    handleAircraft() {
      this.showAircraft = !this.showAircraft;
      this.$refs.earth.changeDroneShow();
      // feidu
      // if(this.showACDrone){
      //   this.$refs.aircity.addDrone();
      // }else{
      //   this.$refs.aircity.removeDrone();
      // }
      // if (this.showAircraft == true) {
      //   this.$refs.earth.drawAircraft(this.nestList);
      // } else {
      //   this.$refs.earth.removePlane(this.nestList);
      // }
    },
    handleSceneMode(type) {
      this.is3D = type == "3D" ? true : false;
      this.$refs.earth.changeSceneMode(this.is3D);
    },
    changeTab(i) {
      this.isactive = i;
      if (i == 3) {
      }
      this.getmaps();
    },
    refreshNodeBy(id) {
      let node = this.$refs.treeForm.getNode(id); // 通过节点id找到对应树节点对象
      node.expand(); // 主动调用展开节点方法，重新查询该节点下的所有子节点
    },
    // 勾选节点
    ischeck(checkedNodes, ischecked, haveChild) {
      let tab = this.isactive;
      if (checkedNodes.firstCheck) {
        checkedNodes.firstCheck = false;
        return;
      }
      if (checkedNodes.type == 1) {
        //单选
        let { id } = checkedNodes;
        let index = this.checked.indexOf(id);
        // 当前节点不在this.checked中,且当前节点为选中状态
        if (index < 0 && this.checked.length && ischecked) {
          this.$message.warning("只能选中一个节点");
          this.$refs.treeForm.setChecked(checkedNodes, false); // 取消当前节点的选中状态
          return;
        }
        // 当前节点在this.checked中,当前节点为未选中状态(主动去掉当前选中状态)
        if (!ischecked && index >= 0 && this.checked.length) {
          this.checked = [];
        }
        // 当前节点不在this.checked(长度为0)中,当前节点为选中状态,this.checked中存储当前节点id
        if (index < 0 && !this.checked.length && ischecked) {
          this.checked.push(id);
        }
      }
      // console.log(checkedNodes,this.data);
      if (ischecked == true) {
        this.handleCheck(checkedNodes);
      } else {
        if (checkedNodes.type == 3) {
          this.$refs.earth.removeAir(checkedNodes.id);
        } else {
          this.currEntityId = null;
          this.$refs.earth.delentities(checkedNodes.id, checkedNodes.type);
        }
      }
    },
    handleCheck(item) {
      if (item.type == 2) {
        this.currEntityId = item.id;
        let modelDirPath = item.route;
        this.$refs.earth.addModel(
          {
            modelDirPath: modelDirPath,
            maximumScreenSpaceError: item.geometricError,
            modelExtraParam: 0
          },
          item.id
        );
      } else if (item.type == 1) {
        let url = item.route;
        this.$refs.earth.initTerrain(url);
      } else if (item.type == 0) {
        let modelDirPath = item.route;
        let layerRange = [];
        layerRange = JSON.parse(item.layerRange);
        this.$refs.earth.orthophoto(
          item.route,
          item.id,
          layerRange,
          item.hierarchy,
          item.viewAltitude
        );
      } else if (item.type == 3) {
        if (item.nestInfo != null) {
          item.nestInfo.forEach((items, i) => {
            this.hangxiandetail(items);
          });
        } else {
          this.hangxiandetail(item);
        }
      } else if (item.type == 4) {
        // this.$refs.earth.toggleTubeJson(item.id, item.name);
        if (item.route.substr(item.route.length - 4, 4) == "json") {
          this.$refs.earth.toggleTubeJson(item.id, item.name);
        } else {
          this.$refs.earth.toggleKml(item.id, item.route);
        }
      }
    },
    hangxiandetail(item) {
      if (item.tasktype == 3 || item.tasktype == 0 || item.taskType == 5) {
        this.$get(`/task/find/task/details/${item.id}`).then(res => {
          if (res.code != 20000) {
            // this.msgWarning(res.msg);
          } else {
            let taskDetails = res.param.taskDetailsDto;
            this.airrouteInfo = taskDetails.airLineMap;
            if (this.airrouteInfo.length == 0) {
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
      } else if (item.tasktype == 1 || item.tasktype == 2) {
        this.choosePanoramaTask(item.id);
      } else if (item.tasktype == 4) {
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
        this.$refs.earth.removeAir();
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
      this.positonList.push(id, airPointList);
      this.$refs.earth.drawAir(id, airPointList);
    },
    renderContent(h, { node, data, store }) {
      // 将默认加载的图层设为勾选状态
      if (data.firstRender && data.isPreload == 1) {
        node.checked = true;
        data.firstRender = false;
        data.firstCheck = true;
      }
      if (data.type == this.isactive) {
        node.visible = true;
        return (
          <span>
            <span>
              <span>{node.label}</span>
            </span>
          </span>
        );
      } else {
        node.visible = false;
      }
    },
    // mapchange(item, i) {
    //   this.mapactive = i;
    //   this.$refs.earth.handleSwitchMap(this.MapConfig, i, 0);
    // },
    mapchange(mapList, i) {
      // this.mapactive = i;
      this.$refs.earth.handleSwitchMap(mapList, i, 0);
    },
    async clickNode(data, node, obj) {
      if (data.type == 3) {
        if (node.level == 1) {
        } else {
          if (node.checked == true) {
            this.nestList.forEach(item => {
              if (item.nestId == node.parent.data.nestId) {
                let position = [item.lon, item.lat, 1000];
                this.$refs.earth.flyToPosition(position, 2);
              }
            });
          } else {
            this.$message({
              type: "warning",
              message: "请勾选需要预览的航线"
            });
          }
        }
      }
      //点击节点触发,不同层级的level事件不同
      //可对应界面变化，比如通过v-if控制模块显隐

      if (!node.checked) {
        return;
      }
      this.currEntityId = data.id;
      if (data.latitude == null && data.nestInfo == null) {
        this.$refs.earth.flyToEntity(data.id, 2, data.type);
      } else if (data.nestInfo == null) {
        let position = [data.longitude, data.latitude, data.altitude];
        this.$refs.earth.flyToPosition(position, 2);
      }
      // console.log(data, node, obj);
    },
    handleClose(done) {
      done();
    },
    flyto(nest) {
      this.closeCalendarList();
      let position = [nest.lon, nest.lat, 2000];
      this.$refs.earth.flyToPosition(position, 0.5);
      // this.$refs.earth.flyToed(id);
      this.isAirCityBtn && this.$refs.feidu && this.$refs.feidu.focusTag(nest);
    },
    handleTabsChange(nestList, dto) {
      this.nestList = nestList;
      let flyCtrlListUuid = this.flyCtrlList.map(item => item.nestUuid);
      let sameUuIdList = nestList.filter(item =>
        flyCtrlListUuid.includes(item.uuid)
      );
      this.flyCtrlList.forEach((item, i) => {
        if (item.nestUuid === sameUuIdList[i].uuid) {
          item.nestStatus = sameUuIdList[i].nestStatus;
        }
      });
      // if (this.showAircraft == true) {
      //   this.$refs.earth.refrashPlane(dto);
      // }
    },
    drawSelectTaskPoint({ value, nestInfo }) {
      // console.log('value,nestInfo: ', value,nestInfo);
      if (this.homePageShowAir) {
        this.$refs.earth.removeAir(this.homePageShowAir);
        this.homePageShowAir = null;
      } else {
        this.$refs.earth.handleClosePop({
          type: nestInfo.type == "outer" ? "nest" : nestInfo.type,
          data: nestInfo
        });
      }
      if (value) {
        this.homePageShowAir = value.onlyId;
        value.taskType = value.type;
        this.$refs.earth.hangxiandetail(value);
      } else {
        this.homePageShowAir = null;
        let data = nestInfo;
        // data.type = data.type == 'outer' ? 'nest' : nestInfo.type,
        // data.name = data.id
        // this.$refs.earth.handleClickItem(data)
        this.flyto(data);
      }
    },
    // 退出控制
    exitNestControl(data) {
      this.openControl = false;
      if (this.homePageShowAir) {
        this.$refs.earth.removeAir(this.homePageShowAir);
        this.homePageShowAir = null;
      }
    },
    // 打开控制
    openNestControl(nest) {
      return new Promise((resolve, reject) => {
        if (this.homePageShowAir) {
          this.$refs.earth.removeAir(this.homePageShowAir);
          this.homePageShowAir = null;
        }
        if (this.openControl) {
          this.onlyOpenControl = false;
          this.$nextTick(() => {
            this.onlyOpenControl = true;
          });
        } else {
          this.openControl = true;
        }
        if (!this.rightThumbtackFixed) {
          this.rightThumbtackFixed = !this.rightThumbtackFixed;
        }
        this.openConrtrolNestInfo = nest;
        setTimeout(() => {
          resolve("finish");
        }, 100);
      });
    },
    // 点击左侧基站面板右边箭头进入监控图传界面
    showNestLive(nest) {
      console.log("showNestLive in home-page",  nest);
      this.$cancel();
      let routeName = "";
      if (nest) {
        if (nest.deviceId) {
          routeName = "drone-live";
        } else {
          const routeMap = new Map()
            // .set(0, "control-live")   //固定
            .set(0, "dispatch-center-desc") // 固定新页面
            // .set(1, "control-mini-live")  //mini一代
            .set(1, "dispatch-center-desc") // MINI新页面
            .set(2, "dispatch-center-desc") //M300
            // .set(3, "control-simple-live") //简易机巢
            .set(3, "dispatch-center-desc") //简易机巢新页面
            .set(4, "car") //车载机巢
            // .set(5,"control-mini-live")  //mini2代
            .set(5, "dispatch-center-desc") // MINI新页面
            .set(6, "dispatch-center-desc") // 一巢三机
            .set(100, "dispatch-center-desc"); //云冠

          routeName = routeMap.get(nest.nestType);
        }

        var datas = {
          data: nest,
          list: this.targetNestList
        };
        //存储
        // console.log("showNestLive")
        sessionStorage.setItem("nest", JSON.stringify(datas));
        // this.$router.push({
        //   name: routeName,
        //   params: {
        //     data: nest,
        //     list: this.targetNestList,
        //   },
        //   query: {
        //     type: nest.nestType
        //   }
        // });
        this.$router.push({
          name: routeName,
          params: {
            type: nest.nestType == 6 ? 10086 : nest.nestType,
            taskId: this.$route.params.taskId || null
          },
          query: {
            type:
              nest.nestType && nest.nestType == 6
                ? String(10086)
                : nest.nestType
          }
        });
      }
    },
    handleNestId(info) {
      let postionList = [];
      info.forEach((item, i) => {
        if (item.showStatus != 0) {
          let positon = [item.lon, item.lat, item.alt];
          if (this.$refs.earth.drawMoreNest != "undefined") {
            this.$refs.earth.drawMoreNest(positon, item);
          }
        }
      });
    },
    isviewer() {
      this.viewers = true;
    },
    async getNestAirrouteList(nestId) {
      let huida = await this.$get(
        `/task/list/task/of/manage/no/page/${nestId}`
      );
      if (huida.code != 20000) {
        this.nestAirrouteList = [];
        this.$message({
          type: "warning",
          message: `${huida.msg}`
        });
      } else {
        this.nestAirrouteList = huida.param.list;
        this.nestAirrouteList.forEach((item, i) => {
          item.id = item.id;
          item.name = item.name;
          item.tasktype = item.type;
          item.disabled = false;
          item.type = 3;
        });
        this.data.forEach(item => {
          if (item.type == 3) {
            if (item.nestId == nestId) {
              item.nestInfo = this.nestAirrouteList;
            }
          }
        });
      }
    },
    async getmaps() {
      //获取图层列表
      let res = await this.$post("/gisdataFileRoute/listFileRouteBy", {
        source: 0
      });
      // console.log(res, "获取图层列表的结果");
      if (res.code == 20000) {
        let data = res.param.gisdataFileRouteEntityList;
        let basicGisLayer = {
          name:"基础地理信息数据",
          type:4,
          level:1,
          nestInfo:[]
        }
        let basicFacilityLayer={
          name:"基础设施数据",
          type:4,
          level:1,
          nestInfo:[]
        }
        let basicFireLayer={
          name:"森林防火设施数据",
          type:4,
          level:1,
          nestInfo:[]
        }
        let specialFireLayer={
          name:"无人机森林防火专题信息数据",
          type:4,
          level:1,
          nestInfo:[],
        }
        // 图层默认加载
        data.forEach((item,index) => {
          item.firstRender = true;
          item.firstCheck = false;
          item.isfather = true;
          // if (item.type == 3) {
          //   if (item.taskEntityList) {
          //     item.taskEntityList.forEach((items, i) => {
          //       items.id = items.id;
          //       items.name = items.name;
          //       items.tasktype = items.type;
          //       items.disabled = false;
          //       items.type = 3;
          //       item.nestInfo = null;
          //     });
          //   }
          //   item.nestInfo = item.taskEntityList;
          // }
          if(item.vectorType){
            switch (item.vectorType) {
              case "基础地理信息数据":
                if(item.name==="崇礼区边界"){
                  console.log("崇礼区边界")
                }
                basicGisLayer.nestInfo.push(item);
                break 
              case "基础设施数据":
                basicFacilityLayer.nestInfo.push(item);
                break
              case "森林防火设施数据":
                basicFireLayer.nestInfo.push(item);
                break
              case "无人机森林防火专题信息数据":
                specialFireLayer.nestInfo.push(item);
                break
            }
            // data.splice(index, 1);
          }
          if (item.isPreload) {
            this.handleCheck(item);
          }
        });
        for(let i=0;i<data.length;i++){
          if(data[i].vectorType){
            data.splice(i, 1);
            i--;
          }
        }
        data.push(basicGisLayer);
        data.push(basicFacilityLayer);
        data.push(basicFireLayer);
        data.push(specialFireLayer);
        this.getNestList(data);
      } else {
        this.getNestList([]);
      }
    },
    getNestList(data) {
      this.$get("/nest/list/nest/region").then(res => {
        console.log("getNestList in home-page: " + res.param.list)
        let nestList = [...res.param.list];
        nestList.forEach(item => {
          item.name = item.nestName;
          item.type = 3;
          item.disabled = false;
          item.nestInfo = null;
          item.id = "nest," + item.nestId;
          item.level = 1;
        });
        this.data = [...data, ...nestList];
      });
    },
    // 改变当前显示的机巢
    changeActiveNestBtnList(key) {
      let index = this.activeNestBtnList.indexOf(key);
      if (index == -1) {
        this.activeNestBtnList.push(key);
      } else {
        this.activeNestBtnList.splice(index, 1);
      }
      // this.nestList.forEach((item, i) => {
      //   this.$refs.earth.viewer.entities.remove(item);
      // })
      // this.nestList.forEach((item, i) => {
      //   if(this.activeNestBtnList.includes(item.nestStatus)){
      //     let positon = [item.lon, item.lat, item.alt];
      //     this.$refs.earth.drawMoreNest(positon, item);
      //   }
      // });
    },
    // 切换相应状态基站列表显示状态
    handleHoverActiveNest(action, e, key) {
      let offsetLeft = null;
      if (action == 'enter') {
        let className =  e.toElement.classList[1];
        if (!className) return;
        let parentElement = document.getElementsByClassName("nestBtn_wrap")[0];
        let childElement = document.getElementsByClassName(className)[0];
        let parentLeft =  parentElement.offsetLeft - parentElement.clientWidth/2;
        offsetLeft = parentLeft + childElement.offsetLeft;
      }
      this.$refs.nestListSample.changeShow(action == 'enter', offsetLeft, key);
    },
    // 异常变正常状态的机巢，取消警告
    cancelAlarm(item) {
      this.warningList = this.warningList.filter(warnItem => {
        if ((warnItem.nestId || warnItem.id) !== (item.nestId || item.id)) {
          return item;
        }
      });
    },
    // 获取当前机巢状态列表
    async getNestStatusList(nestList) {
      this.nestBtnList = this.nestBtnList.map(item => {
        return {
          ...item,
          list: []
        };
      });
      await nestList.map(async item => {
        switch (item.state) {
          case 0: // 在线
            this.nestBtnList[0].list.push(item);
            this.$set(this.nestBtnList, 0, {
              ...this.nestBtnList[0],
              list: this.nestBtnList[0].list
            });
            this.cancelAlarm(item);
            break;
          case 1: // 工作中
            this.nestBtnList[1].list.push(item);
            this.$set(this.nestBtnList, 1, {
              ...this.nestBtnList[1],
              list: this.nestBtnList[1].list
            });
            this.cancelAlarm(item);
            break;
          case 2: // 异常
            this.nestBtnList[3].list.push(item);
            this.$set(this.nestBtnList, 3, {
              ...this.nestBtnList[3],
              list: this.nestBtnList[3].list
            });
            let warningIndex = -1;
            this.warningList.forEach((warningItem, warningKey) => {
              if (
                (warningItem.nestId || warningItem.id) ===
                (item.nestId || item.id)
              ) {
                warningIndex = warningKey;
              }
            });
            let closedIndex = -1;
            this.closedWarningList.forEach((closedItem, closedKey) => {
              if (Number(closedItem) === (item.nestId || item.id)) {
                closedIndex = closedKey;
              }
            });
            if (warningIndex == -1 && closedIndex == -1) {
              // let { errorCode, requestErr } = await this.handleGetNestErrorCode(item.nestId);
              this.warningList.push({ ...item });
            }
            break;
          case -1: // 离线
            this.nestBtnList[2].list.push(item);
            this.$set(this.nestBtnList, 2, {
              ...this.nestBtnList[2],
              list: this.nestBtnList[2].list
            });
            this.cancelAlarm(item);
            break;
        }
      });
    },
    async handleGetNestErrorCode(nestId) {
      const { code, param, msg } = await this.$get(`/nest/get/err/m${nestId}`);
      if (code === 20000) {
        return param;
      } else {
        this.$message.error(msg);
        return {
          errorCode: "-1",
          requestErr: "暂未获取到基站错误信息"
        };
      }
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
    playLightAlarm() {
      if (this.isPlayLightAlarm) {
        return;
      }
      console.log("playLightAlarm");
      let player = this.$refs.lightAudioPlay;
      player.play();
      this.isPlayLightAlarm = true;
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
    stopLightAlarm() {
      this.isPlayLightAlarm = false;
      let player = this.$refs.lightAudioPlay;
      player.pause();
    },
    // 巡检记录
    // 选择任务
    async selectTask(item) {
      console.log("selectTask");
      if (!this.selectTaskFinished) return;
      this.selectTaskFinished = false;

      item.id = item.taskId;
      const { recordId, taskId } = item;

      if (this.selectedTask) {
        this.$refs.earth.removeAir(this.selectedTask.taskId);
        await this.$refs.earth.removeDoneSrt(this.selectedTask.recordId);
        this.inspectionTaskID = null;
        // console.log("取消碰撞分析", this.potAndPolyline)
        this.potAndPolyline && this.$refs.earth.remvoePot(this.potAndPolyline);
        this.potAndPolyline = undefined;
      }
      if (this.questionList) {
        this.$refs.earth.toggleProblemPhoto(this.questionList);
      } else {
        this.$refs.earth.toggleProblemPhoto([]);
      }
      this.selectedTask = this.inspectionTaskSelected == recordId ? null : item;
      this.inspectionTaskSelected = this.inspectionTaskSelected == recordId ? null : recordId;

      let _this = this;
      function locate() {
        let flag = _this.$refs.earth.flyToEntity(item.taskId, 0, 3, -90, null);
        if (!flag) {
          setTimeout(() => {
            locate();
          }, 200);
        }
      }

      this.picList = [];
      this.videoList = [];
      if (this.inspectionTaskSelected) {
        this.inspectionTaskSelected = recordId;
        this.$refs.earth.handleDoneSrt(recordId);
        await this.$refs.earth.hangxiandetail(item);
        this.inspectionTaskID = item.recordId;
        this.typeActive = 0;
        let picList = await this.getPicList(recordId, taskId);
        this.$refs.earth.toggleProblemPhoto([...this.questionList, ...picList]);
        this.typeActive = 1;
        let videoList = await this.getVideoList(recordId);
        this.videoPicList = [...this.questionList, ...picList, ...videoList];
        this.$refs.earth.toggleProblemPhoto(this.videoPicList);
        locate();

        this.picList = picList;
        this.videoList = videoList;

      }
      this.selectTaskFinished = true;
    },
    // 炸机区域分析
    boolAnalysis() {
      console.log("boolAnalysis")
      if(this.inspectionTaskID){
        if(this.potAndPolyline){
          this.potAndPolyline && this.$refs.earth.remvoePot(this.potAndPolyline);
          this.potAndPolyline = undefined;
          return 
        }
        console.log(this.inspectionTaskID)
        this.$get(`missionRecords/list/app/air/msg/${this.inspectionTaskID}`).then((res) => {
          if (res.code != 20000) {
            // this.msgWarning(res.msg);
          } else {
            console.log("炸机区域分析");
            let taskDetails =JSON.parse(res.param.logs[res.param.logs.length-1].msg);
            if(!JSON.stringify(taskDetails) || !JSON.stringify(taskDetails).length){
              console.log("no airroute");
              return;
            }
            console.log(taskDetails)
            const {lat, lng, alt, aircraftHSpeed, aircraftVSpeed, aircraftYaw} = taskDetails;
            this.potAndPolyline = this.$refs.earth.explosionAnalysis([lng, lat, alt], aircraftHSpeed, aircraftVSpeed, aircraftYaw);
          }
        })
      }else{
        this.$message.error("请选择航线");
        return 
      }

    },
    //图片列表获取
    async getPicList(id, lineId) {
      let res = await this.$get("/missionPhoto/result/getThumbnailPage", {
        // nestId: this.nestId,
        page: 1,
        airLineId: lineId || 0,
        missionRecordId: id,
        limit: 999
      });
      let picList = res.param.page.list;
      // this.$refs.earth.toggleProblemPhoto(picList);
      return picList;
    },
    // 视频获取
    async getVideoList(recordId) {
      let res = await this.$get(`/missionVideo/result/getVideoPage`, {
        page: 1,
        limit: 999,
        missionRecordId: recordId
      });
      let videoList = res.param.page.list;
      // this.$refs.earth.toggleProblemPhoto(videoList);
      return videoList;
    },
    // 获取任务列表
    getTaskList() {
      if(this.pagination.current == 1){
        this.loadingTaskList = true
      }
      this.$get(
        `/missionRecords/total/list/${this.pagination.current}/${this.pagination.limit}`,
        {
          startTime: this.startTime,
          endTime: this.endTime
        }
      ).then(res => {
        if (res.code === 20000) {
          this.pagination.total = res.param.page.totalCount;
          this.taskList =
            this.pagination.current === 1
              ? res.param.page.list
              : this.taskList.concat(res.param.page.list);
          this.getTaskListScroll();
        } else {
          this.taskList = [];
          this.pagination.total = 0;
          this.$message.error(res.msg);
        }
        this.loadingTaskList = false
      })
      .catch(()=>{
        this.loadingTaskList = false
      })  
    },
    // 切换巡检记录tag
    changeTag(item) {
      this.currentTag = item.value;
    },
    // 切换巡检记录时间段
    changeDate(dateArr) {
      if (dateArr) {
        this.startTime = dateArr[0];
        this.endTime = dateArr[1];
      } else {
        this.startTime = "2020-01-01";
        this.endTime = Moment().format("YYYY-MM-DD");
      }
      this.pagination.current = 1;
      this.$refs.taskList.scrollTop = 0;
      this.getTaskList();
      this.getInspectionStatisticsData();
    },
    // 获取任务列表滚动情况
    getTaskListScroll() {
      this.$nextTick(() => {
        window.removeEventListener("scroll", this.taskScroll, false);
        this.$refs.taskContainer &&
          this.$refs.taskContainer.addEventListener("scroll", this.taskScroll);
      });
    },
    // 巡检记录滚动事件
    taskScroll() {
      let taskListObj = this.$refs.taskContainer;
      if (
        taskListObj.scrollTop + taskListObj.offsetHeight >=
        taskListObj.scrollHeight
      ) {
        if (
          this.pagination.current * this.pagination.limit <
          this.pagination.total
        ) {
          this.pagination.current++;
          this.getTaskList();
        } else {
          // this.$message.info("已加载全部任务");
        }
      }
    },
    // 获取巡检记录统计
    getTaskStatistics() {
      this.$get("/missionRecords/total/miles/and/time").then(res => {
        if (res.code === 20000) {
          this.taskStatistics = res.param;
        } else {
          this.$message.warning(res.msg);
          for (let key in this.taskStatistics) {
            this.taskStatistics[key] = undefined;
          }
        }
      });
    },
    // 点击问题，地图加载问题点照片
    handleSelectQestion(question) {
      if (question) {
        question.id = question.problemId;
        question.name = question.problemName;
        question.timeCreated = question.createTime;
        question.status = question.problemStatus;
        question.typeName = permissionsMenu.filter(item => {
          return item.problemSource == question.problemSource;
        })[0].url;

        this.questionList = [question];
        this.$refs.earth.flyToPosition([question.lng, question.lat], 0);
      } else {
        this.questionList = [];
      }
      this.typeActive = -1;
      // setTimeout(() => {
      //   this.$refs.earth.toggleProblemPhoto([question]);
      // }, 100);
      setTimeout(() => {
        // this.$refs.earth.toggleProblemPhoto([]);
        let list = this.questionList;
        if (this.picList) {
          list = [...list, ...this.picList];
        }
        if (this.videoList) {
          list = [...list, ...this.videoList];
        }
        this.$refs.earth.toggleProblemPhoto(list);
        setTimeout(() => {
          this.typeActive = 0;
        }, 100);
      }, 100);
      // if (this.picList.length) {
      //   this.typeActive = 0;
      //   setTimeout(() => {
      //     this.$refs.earth.toggleProblemPhoto([...this.questionList, ...this.picList]);
      //   }, 100);
      // }
      // if (this.videoList.length) {
      //   this.typeActive = 1;
      //   setTimeout(() => {
      //     this.$refs.earth.toggleProblemPhoto([...this.questionList, ...this.picList, ...this.videoList]);
      //   }, 1000);
      // }
    },
    // 时间戳换年月日
    /**
     * date: 时间戳
     * connect：连接字符
     * year是否需要年
     */
    toYYMMDD(date, connect, year) {
      let Y = `${date.getFullYear()}${connect}`;
      let M = `${
        date.getMonth() + 1 < 10
          ? "0" + (date.getMonth() + 1)
          : date.getMonth() + 1
      }${connect}`;
      let D = `${date.getDate() < 10 ? "0" + date.getDate() : date.getDate()}`;
      // let h = date.getHours() + ':';
      // let m = date.getMinutes() + ':';
      // let s = date.getSeconds();
      if (year) {
        return `${Y}${M}${D}`;
      } else {
        return `${M}${D}`;
      }
    },

    changeFiexed(position) {
      if (position == "left") {
        this.leftThumbtackFixed = !this.leftThumbtackFixed;
      } else if (position == "right") {
        this.rightThumbtackFixed = !this.rightThumbtackFixed;
      }
    },

    // 飞渡连接成功
    handleFeiduConnected() {
      this.isAirCityBtn = true;
    },
    // 飞渡机巢、无人机点击事件
    handleFeiduClick(data) {
      console.log("data: ", data);
      this.$refs.earth.handleClickItem(data);
    },
    // 监听飞渡相机变化并更新弹框坐标
    handleFeiduPositonUpdate(key, positionList) {
      // for (let key in positionList) {
      //   this.$refs.earth.updatePopPosition({
      //     id: key.split('_')[0],
      //     type: key.split('_')[1],
      //     position: positionList[key].screenPosition
      //   })
      // }
      this.$refs.earth.updatePopPosition(key, positionList);
    },
    // 切换飞渡//AirCity.vue
    changeAir() {
      console.log("切换飞渡");
      this.$refs.earth.toggleRefreshVueCesiumPopup(this.isShowAirCity);
      this.isShowAirCity = !this.isShowAirCity;
      if (this.isShowAirCity) {
        this.$refs.feidu.updatePosition();
      }
      // if(this.isShowCesium) {
      //   this.$refs.feidu.destroyFeidu();
      // } else {
      //   this.$refs.feidu.initFeidu();
      // }
    },
    handleDrawAir(item, pointList, taskName) {
      this.isAirCityBtn && this.$refs.feidu.drawAir(item, pointList, taskName);
    },
    handleRemoveAir(id) {
      this.isAirCityBtn && this.$refs.feidu.removeAir(id);
    },
    handleClickNestDrone(name, type) {
      this.isAirCityBtn && this.$refs.feidu.changePopShow(name, type);
    },


    // 机巢控制范围常驻开关
    handleShowNestEllipse() {
      this.showNestEllipse = !this.showNestEllipse;
    },

    // 快速巡查
    handleQuickPatrol() {
      if (!this.isQuickPatrol) {
        // this.$message.warning("快速巡查开启");
        this.notMeasure = true;
      } else {
        this.notMeasure = false;
        this.closeTolongWarning();
        // this.$message.warning("快速巡查关闭");
      }
      this.isQuickPatrol = !this.isQuickPatrol;
      this.$refs.earth.resetMouseEvent(this.isQuickPatrol);
      this.handleSceneMode(this.isQuickPatrol ? "2D" : "3D");
      this.changeFiexed("left");
      this.changeFiexed("right");
      if (!this.isQuickPatrol) {
        this.$refs.earth.removeAllPoints();
        this.$refs.linerInspection &&
          this.$refs.linerInspection.clearEditPoint();
      }
    },
    handleSaveQuickPatrol() {
      this.showQuickPatrol = true;
    },
    handleExitEdit() {
      this.handleQuickPatrol();
      this.$refs.earth.clearBanflyData();
    },
    handleClickNest(nest) {
      this.patrolNest = nest;
      this.unitId =
        this.mold === 0 ? Number(localStorage.getItem("unit")) : nest.unitId;
      console.log("handleClickNest", this.patrolNest);
    },
    handleChangeTaskMode(value) {
      this.$refs.quickPatrol.handleChangeTaskMode(value);
      // this.$refs.linearInspection.changeTaskMode(value);
    },
    handleCancelQuickPatrol() {
      this.showQuickPatrol = false;
    },
    async handleExecuteQuickPatrol() {
      let res = await this.$refs.linearInspection.saveTask();
      // let res = await this.$refs.planList.handleSaveTask();
      console.log("handleExecuteQuickPatrol", res);
      if (res.code == 20000) {
        this.showQuickPatrol = false;
        this.openNestControl(this.patrolNest).then(() => {
          this.$refs.nestControl.handleExecuteQuickPatrol();
        });
      }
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
    handleTaskLength(value) {
      this.taskLength = value;
    },
    // 航点变化
    handleEdit(value) {
      this.editInfo = [...value];
      if (value[1] == 0) {
        this.startPointPosition = value[2];
        // console.log('startPointPosition', this.startPointPosition);
      }
    },
    // 选中点
    handlePointIndex(value) {
      this.pointIndex = value;
    },

    // 切换点
    handlePointId(id) {
      this.$refs.earth.switchPoint(id);
    },
    // 调整航点高度
    handlePointAlt(pointAlt) {
      this.$refs.earth.updatePointAlt(pointAlt[0], pointAlt[1]);
    },
    // 航线高度（默认航点高度）
    handleDefaultAlt(dafaultAlt) {
      this.defaultAlt = dafaultAlt;
    },
    // 起降高度
    handleTakeOffLandAlt(height) {
      this.takeOffLandAlt = height;
    },

    // 列表循环滚动
    scroll() {
      this.$refs.taskContainer.style.marginTop = "-0.75rem";
      this.scrollAnimate = !this.scrollAnimate;
      setTimeout(() => {
        this.taskList.push(this.taskList[0]);
        this.taskList.shift();
        this.$refs.taskContainer.style.marginTop = "0rem";
        this.scrollAnimate = !this.scrollAnimate;
      }, 500);
    },
    mouseEnter() {
      clearInterval(this.scrollTimer);
      this.$refs.taskContainer.style.height = "100%";
    },
    mouseLeave() {
      // this.scrollTimer = setInterval(this.scroll, 3000);
      // this.$refs.taskContainer.style.height = "";
    },

    getInspectionStatisticsData() {
      this.$get(
        `/missionRecords/total/inspectTimes?startTime=${this.startTime}&endTime=${this.endTime}`
      ).then(res => {
        const {
          code,
          param: { totalTimes, totayTimes }
        } = res;
        if (code == 20000) {
          this.inspectionStatisticsData[0].value = Number(totalTimes);
          this.inspectionStatisticsData[1].value = Number(totayTimes);
        }
      });
    },
    refreshInspectionPlanList() {
      this.getInspectionPlanList(true);
    },
    getInspectionPlanList(refresh) {
      if (refresh) {
        // this.inspectionList = []
        this.inspectionPagination.page = 1;
        this.inspectionPagination.total = 0;
        this.$refs.taskBoxList.scrollTop = 0;
      }
      this.$get("/planBuild/selectPlanDetail", {
        page: this.inspectionPagination.page,
        limit: this.inspectionPagination.limit,
        startTime: `${this.$moment(new Date()).format("YYYY-MM-DD")} 00:00:00`,
        endTime: `${this.$moment(new Date())
          .add(1, "years")
          .format("YYYY-MM-DD")} 23:59:59`
      }).then(res => {
        if (res.code == 20000) {
          let todayDate = this.$moment(new Date()).format("YYYY-MM-DD");
          res.param.page.list.forEach(item => {
            item.isToday = item.startTime.indexOf(todayDate) != -1;
          });
          let list = res.param.page.list.filter(item => {
            return item.status == 0;
          });
          if (refresh) {
            this.inspectionList = list;
          } else {
            this.inspectionList = this.inspectionList.concat(list);
          }
          this.inspectionPagination.total = res.param.page.totalCount;
        } else {
          this.inspectionList = [];
        }
      });
    },
    // 获取照片视频滚动情况
    initInspectionPlanList() {
      this.$nextTick(() => {
        this.$refs.taskBoxList.addEventListener(
          "scroll",
          this.inspectionPlanListScroll
        );
      });
    },
    // 照片视频滚动事件
    inspectionPlanListScroll() {
      let taskBoxListObj = this.$refs.taskBoxList;
      if (
        taskBoxListObj.scrollTop + taskBoxListObj.offsetHeight >=
        taskBoxListObj.scrollHeight
      ) {
        if (
          this.inspectionPagination.page * this.inspectionPagination.limit <
          this.inspectionPagination.total
        ) {
          this.inspectionPagination.page++;
          this.getInspectionPlanList();
        } else {
          this.$message.info("已加载全部");
        }
      }
    },
    getRTKexpireTime() {
      this.$get("/rtk/getExpireTime").then(({ code, param, msg }) => {
        if (code !== 20000) {
          return this.$message.error(msg);
        }

        for (let key in param) {
          if (param[key].length) {
            this.isRtkExpireTime = true;
            break;
          }
        }

        this.rtkExpireTime = param;
      });
    },

    // 获取电子围栏
    async getFenceList() {
      let unitId = localStorage.getItem("unit");
      const {
        code,
        param: { list }
      } = await this.$get(`/electronicFence/all/list?unitId=${unitId}`);
      let fenceList = [];
      if (code == 20000) {
        list.forEach(item => {
          if (item.state == 1) {
            fenceList.push({
              key: item.id,
              show: item.state == 1,
              ...item
            });
          }
        });
      }

      const res = await this.$get(
        `/sysUnitFence/get/fence/range?unitId=${unitId}`
      );

      let banRange = 5,
        suitRange = 2;
      if (code == 20000) {
        if (res.param.data) {
          banRange = res.param.data.banRange;
          suitRange = res.param.data.suitRange;
        }
      }

      fenceList.forEach(item => {
        item.show = false;
        this.$refs.earth.addFence({
          ...item,
          pointList: item.coordinate.split(",").map(item => {
            return Number(item);
          }),
          banRange,
          suitRange
        });
      });
    },

    // 指哪飞哪超过2km警告
    showTolongWarning(text, duration = 5000) {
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
    pathToRed(flag) {
      this.$refs.earth.pathToRedOrRecovery(flag);
    },
    showBanFlyWarning(text, duration = 5000) {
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
    continueAirPlan(flag) {
      this.$refs.earth.resetMouseEvent(flag);
    },
    toggleBanfly() {
      if (!this.banfly) {
        this.$message.warning("禁飞区禁止规划航线");
      } else {
        this.$message.success("禁飞区允许规划航线");
      }
      this.banfly = !this.banfly;
    },
    // 东奥会 OSM
    handleAttrBoxShow(){
      this.$refs.WOVectorLayerAttr.openOSMLayerAttrBoxShow();
    },
    handleLayerInfoBox(data){
      this.$refs.WOVectorLayerAttr.setData(data);
    },
    /**
     * 冬奥会
     * 首页点击报警信息时，进入监控页面
     */
    goToNestLive(item){
      console.log(item); // item:设备名称
      // 根据设备名称找到设备信息
      let nest = this.nestList.find(device=>{
        return item===device.name
      })
      console.log("showNestLive 2, nest: " + nest)
      this.showNestLive(nest);
    },
  },
  created(){
    JSON.parse(localStorage.getItem("auth")).forEach(item => {
      if (item.name === "指挥调度") {
        item.subMenuLists.forEach(item => {
          if(item.name == '基站'){
            this.nestListOnlyApp = false
            this.currentWarn = 0
          }
        });
      }
    });
  },
  async mounted() {
    
    this.startTime = this.toYYMMDD(
      new Date(new Date() - 30 * 24 * 3600 * 1000),
      "-",
      1
    );
    this.endTime = this.toYYMMDD(new Date(), "-", 1);
    // this.$refs.audioBtn.click();
    this.initSocket();
    this.getInspectionStatisticsData();
    this.getInspectionPlanList();
    this.initInspectionPlanList();
    // 巡检滚动
    this.getTaskList();
    // this.getTaskListScroll();
    this.getTaskStatistics();

    this.getRTKexpireTime();
    this.getFenceList();
    // 飞渡权限判断
    let btnshow = JSON.parse(localStorage.getItem("btnshow"));
    btnshow.forEach(({ name, active }) => {
      if (name == "飞渡服务") {
        this.haveFeiduSet = active;
      }
      if (name == "天气管理") {
        this.haveWeather = active;
        active && this.getWeatherIconList(); // 请求天气参数
      }
      if (name == "快速巡查") {
        // this.haveQuickPatrol = active;
      }
    });
    // // 飞渡权限判断
    // let feidu = btnshow.filter(item => {
    //   return item.name == '飞渡服务'
    // })[0];
    // if (feidu && feidu.active) {
    //   this.haveFeiduSet = true
    // }
    // // 天气权限判断
    // let weather = btnshow.filter(item => {
    //   return item.name == '天气管理'
    // })[0];
    // if (weather && weather.active) {
    //   this.haveWeather = true;
    //   this.getWeatherIconList(); // 请求天气参数
    // }

    this.queryDate = [this.startTime, this.endTime];
    if (localStorage.getItem("multiMornitorRouteStatus")) {
      let status = JSON.parse(localStorage.getItem("multiMornitorRouteStatus"));
      this.mapHide = status.screenStatus;
    }
    setTimeout(() => {
      // this.handleNestId(this.nestList);
      this.getmaps();
    }, 1000);

    if (this.$route.params.nestId) {
      this.nestOrAppId = this.$route.params.nestId;
    }

    // this.scrollTimer = setInterval(this.scroll, 3000);
    setTimeout(() => {
      this.handleAircraft();
      // this.changeBanFly();
    }, 1000);
    this.keyDownFn();
  },
  beforeDestroy() {
    this.timer && clearInterval(this.timer);
    this.timeinit && clearInterval(this.timeinit);
    this.timereset && clearInterval(this.timereset);
    this.scrollTimer && clearInterval(this.scrollTimer);
    this.timeinitTerrain = null;
    this.setDeviceAlarmOneInfo(this.deviceAlarmOneInfo);
    this.setConfirmedInfo(this.confirmedInfo);
  },
  destroyed() {
    if (this.websock) {
      this.websock.close();
    }
    window.removeEventListener("scroll", this.taskScroll, false); // 移除监听
    window.removeEventListener("scroll", this.picOrVideoScroll, false);
  },
};
</script>

<style lang="scss" scoped>
.homePage {
  height: calc(100% - 0.66rem);
  width: 100%;
  color: #fff;
  font-size: 0.14rem;
  margin-top: 0.64rem;
  padding-bottom: 0.1rem;
  position: relative;
  .earth {
    width: 100%;
    height: 100%;
    margin: 0;
  }
  .earthPosition {
    position: relative;
    .legend-position {
      left: 0.16rem;
    }
    .earthControl {
      // width: 100%;
      // height: 0.56rem;
      // position: absolute;
      // bottom: 0;
      // left: 50%;
      // transform: translate(-50%);
      // width: 1rem;
      // height: 0.4rem;
      // background-color: #fff;
      // padding: 0 0.82rem;
      // box-sizing: border-box;
      // @include bgUrl("./img/", "/bottom_bar.svg");
      // background-size: 100% 100%;
      // background-repeat: no-repeat;

      position: absolute;
      bottom: 0rem;
      left: 50%;
      transform: translate(-50%);
      height: 0.4rem;
      padding: 0 0.82rem;
      box-sizing: border-box;
      z-index: 999998;
      .box_left {
        position: absolute;
        left: -1px;
        top: 0;
        height: 100%;
      }
      .box_right {
        position: absolute;
        right: 0;
        top: 0;
        height: 100%;
      }
      .controlContent {
        // height: 100%;
        // background-repeat: repeat-x;
        // background-size: contain;
        // display: flex;
        // justify-content: center;
        // align-items: center;
        // box-sizing: border-box;
        height: 100%;
        @include bgUrl("./img/", "/earth_bottom_center.png");
        background-repeat: repeat-x;
        background-size: contain;
        display: flex;
        justify-content: space-around;
        align-items: center;
        box-sizing: border-box;
        .flyBtn,
        .changeBtn,
        .vector-spot,
        .point-cloud,
        .DOM,
        .DSM,
        .image,
        .module,
        .special-effect,
        .tools,
        .search-box,
        .earthBtn,
        .layerBtn,
        .measureTools,
        .mappingTools,
        .boolAnalysis,
        .airBtn {
          min-width: 0.96rem;
          height: 0.24rem;
          font-size: 0.14rem;
          display: flex;
          justify-content: space-around;
          align-items: center;
          padding: 0 0.1rem;
          margin: 0 0.08rem;
          box-sizing: border-box;
          cursor: pointer;
          white-space: nowrap;
          img {
            height: 0.18rem;
            width: 0.18rem;
          }
        }
        .earthBtn {
          position: relative;
          .change-lays {
            position: fixed;
            // right: 0.8rem;
            bottom: 0.4rem;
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
        }
        .flying {
          @include backgroundColor("mainColor");
          color: black;
          img {
            @include backgroundColor("mainColor");
          }
        }
        .changeBtn {
          width: 0.8rem;
          // padding: 0;
          span {
            width: 40%;
            display: flex;
            justify-content: center;
            align-items: center;
          }
          .checked {
            color: #051d28;
            @include backgroundColor("mainColor");
            // padding: 0 .04rem;
            border-radius: 0.01rem;
          }
        }
      }
    }
    .nestBtn_wrap {
      position: absolute;
      bottom: 0.5rem;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      padding: 0.08rem 0;
      width: 6.4rem;
      @include bgUrl("./img/", "/nestBtn_bg.png");
      background-repeat: no-repeat;
      background-size: 100%;
      background-position: 0 0;
      // background: url("./img/localStorage.getItem('themes')/nestBtn_bg.png") no-repeat 0 0;
      background-position: 100% 100%;
      justify-content: center;
      font-size: 0.12rem;
      z-index: 999997;
      .nestBtn {
        cursor: pointer;
        padding: 0.04rem 0.15rem;
        border-radius: 2px;
        border: 1px solid rgba(255, 255, 255, 0.4);
        color: rgba(255, 255, 255, 0.4);
        background: rgba(255, 255, 255, 0.1);
        margin-left: 0.16rem;
        &:first-child {
          margin-left: 0;
        }
        &.onlinestatus {
          @include borderSolid(1px, "mainColor");
          @include fontColor("mainColor");
          @include backgroundColor("op2MainColor");
        }
        &.workingstatus {
          border: 1px solid #ffdd00;
          color: #ffdd00;
          background: rgba(255, 221, 0, 0.2);
        }
        &.offLinestatus {
          border: 1px solid #fff;
          color: #fff;
          background: rgba(255, 255, 255, 0.1);
        }
        &.errorstatus {
          border: 1px solid #ef2100;
          color: #ef2100;
          background: rgba(239, 33, 0, 0.1);
        }
      }
    }
    .warn_wrap {
      position: absolute;
      right: 4.3rem;
      // top: 0.275rem;
      top: 0.08rem;
      padding-top: 0.35rem;
      // height: 100%;
      transition: cubic-bezier(0, 0, 0.2, 1) 0.2s;
      &.toright {
        right: 0.16rem;
      }
      .warn_btn {
        @include bgUrl("./img/", "/warn_bg.png");
        background-repeat: no-repeat;
        background-position: 0 0;
        // background: url("./img/localStorage.getItem('themes')/warn_bg.png") no-repeat 0 0;
        background-size: 100% 100%;
        min-width: 1.1rem;
        height: 0.32rem;
        line-height: 0.32rem;
        color: #ff2803;
        text-align: center;
        position: absolute;
        right: 0;
        top: 0;
        cursor: pointer;
        .tips {
          border-radius: 10px;
          display: inline-block;
          min-width: 0.16rem;
          height: 0.16rem;
          line-height: 0.16rem;
          text-align: center;
          background: rgba(255, 40, 3, 1);
          color: #fff;
          font-size: 0.12rem;
          position: absolute;
          right: -0.08rem;
          top: -0.08rem;
        }
      }
      .icon {
        color: #ff2803;
        font-size: 0.14rem;
        margin-right: 0.04rem;
      }
      .warn_msg_wrap {
        @include borderSolid(1px, "op2MainColor");
        background: #001719;
        width: 2.5rem;
      }
      .warn_msg {
        // margin: .08rem 0;
        @include borderSolidTop(1px, "op2MainColor");
        @include borderSolidBottom(1px, "op2MainColor");
        max-height: calc(100vh - 2.3rem);
        overflow: hidden;
        overflow-y: auto;
        .tab {
          display: flex;
          .warn_tab_item {
            flex-grow: 1;
            text-align: center;
            padding: 8px 0;
          }
          .warn_active {
            @include fontColor("mainColor");
            @include borderSolidBottom(2px, "op8MainColor");
          }
        }
        .warn_msg_item {
          padding: 0.1rem 0.16rem;
          @include borderSolidTop(1px, "op2MainColor");
          position: relative;
          cursor: pointer;
          &:first-child {
            border-top: none;
          }
          .icon_close {
            position: absolute;
            top: 0.04rem;
            right: 0.04rem;
            @include fontColor("mainColor");
            font-size: 0.16rem;
            cursor: pointer;
          }
          .icon {
            font-size: 0.18rem;
          }
          .content {
            display: flex;
            margin-top: 8px;
            .icon {
              margin-top: 3px;
            }
            .right {
              width: 2rem;
              .weather_title {
                color: rgba(255, 40, 3, 1);
                font-size: 0.18rem;
                margin-bottom: 0.08rem;
                width: 2rem;
              }
            }
          }
        }
        .title {
          color: rgba(255, 40, 3, 1);
          font-size: 0.18rem;
          margin-bottom: 0.08rem;
          width: 2.3rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .detail {
          color: rgba(255, 255, 255, 0.6);
          font-size: 0.14rem;
        }
      }
    }
    .flodLeft {
      position: absolute;
      top: 50%;
      transform: translate(-50%);
      left: 0.09rem;
    }
    .flodRight {
      position: absolute;
      top: 50%;
      transform: translate(-50%);
      right: -0.02rem;
    }
    .earthComponent {
      box-sizing: border-box;
    }
    .quick-patrol {
      // position: relative;
      height: 100%;
      .edit-btn {
        position: absolute;
        display: flex;
        left: 6rem;
        top: 0.08rem;
        width: 0.88rem;
        height: 0.29rem;
        border-radius: 2px;
        @include borderSolid(1px, "mainColor");
        background: linear-gradient(
          to left,
          rgba(28, 193, 255, 0.6) 0%,
          rgba(17, 255, 241, 0.6) 100%
        );
        cursor: pointer;
        user-select: none;
        span {
          margin: auto;
        }
      }
      .start-btn {
        position: absolute;
        left: 50%;
        bottom: 0.95rem;
        transform: translateX(-50%);
        cursor: pointer;
        img {
          width: 4.96rem;
          height: 0.9rem;
        }
      }
      .air-edit {
        position: absolute;
        top: 0;
        left: -4.32rem;
        width: 4.32rem;
        height: 100%;
        transition: cubic-bezier(0, 0, 0.2, 1) 0.2s;
        z-index: 999;
        &.air-edit-show {
          left: 0;
        }
        /deep/.main-list .misstion-list {
          background: rgba(5, 29, 40, 0.8);
        }
      }
    }
    .banfly {
      position: absolute;
      top: 0.08rem;
      right: 34%;
      width: .32rem;
      height: .32rem;
      cursor: pointer;
      .ban-fly {
          width: 0.32rem;
          height: 0.32rem;
          margin: auto;
      }
    }
    .top_banner {
      position: absolute;
      top: 0.08rem;
      left: 50%;
      transform: translateX(-50%);
      width: 4.8rem;
      height: 0.32rem;
      background: rgba(5, 29, 40, 0.6);
      .border {
        width: 100%;
        height: 100%;
        padding: 0 0.18rem;
        box-sizing: border-box;
        @include borderSolid(2px, "op4MainColor");
        .list-container {
          width: 100%;
          height: 100%;
          overflow: hidden;
          .list-loop {
            width: max-content;
            height: 100%;
            display: flex;
            align-items: center;
            color: rgba(255, 255, 255, 1);
            font-size: 0.16rem;
            animation: wordsLoop linear infinite normal;
            animation-duration: 5s;
            @keyframes wordsLoop {
              0% {
                transform: translateX(4.8rem);
                -webkit-transform: translateX(4.8rem);
              }
              100% {
                transform: translateX(-100%);
                -webkit-transform: translateX(-100%);
              }
            }
            @-webkit-keyframes wordsLoop {
              0% {
                transform: translateX(4.8rem);
                -webkit-transform: translateX(4.8rem);
              }
              100% {
                transform: translateX(-100%);
                -webkit-transform: translateX(-100%);
              }
            }
            span {
              margin-right: 0.16rem;
            }
          }
        }
      }
    }
    .top_banner::before {
      content: "";
      position: absolute;
      top: 0.09rem;
      left: 0;
      width: 2px;
      height: 0.14rem;
      @include backgroundColor("mainColor");
    }
    .top_banner::after {
      content: "";
      position: absolute;
      top: 0.09rem;
      right: 0;
      width: 2px;
      height: 0.14rem;
      @include backgroundColor("mainColor");
    }
  }
  .infoBorderCom,
  .earthBorderCom {
    // infoBorderCom信息板块边框    btnBorderCom 按钮边框  earthBorderCom地图边框
    // width: 100%;
    height: 100%;
    box-sizing: border-box;
    transition: all 0.5s;
    overflow: hidden;
  }
  .btnBorderCom {
    border: 1px solid red;
    border-image-slice: 4 4 4 4;
    border-image-width: 4px 4px 4px 4px;
    border-image-repeat: repeat;
    padding: 0.05rem;
    box-sizing: border-box;
    @include bgISUrl("./img/", "/btn_border.png");
    // border-image-source: url("./img/green/btn_border.png");
  }
  .disableBtn {
    background: gray;
    cursor: initial !important;
  }
  .earthBorderCom {
  }
  // .infoBorderCom,
  // .earthBorderCom {
  //   // infoBorderCom信息板块边框    btnBorderCom 按钮边框  earthBorderCom地图边框
  //   // width: 100%;
  //   height: 100%;
  //   border: 1px solid red;
  //   border-image-source: url("./img/localStorage.getItem('themes')/info_border.png");
  //   border-image-slice: 29 29 29 29;
  //   border-image-width: 29px 29px 29px 29px;
  //   border-image-repeat: repeat;
  //   padding: 0.05rem;
  //   box-sizing: border-box;
  // }
  // .btnBorderCom {
  //   border: 1px solid red;
  //   border-image-slice: 4 4 4 4;
  //   border-image-width: 4px 4px 4px 4px;
  //   border-image-repeat: repeat;
  //   padding: 0.05rem;
  //   box-sizing: border-box;
  //   border-image-source: url("./img/localStorage.getItem('themes')/btn_border.png");
  // }
  // .earthBorderCom {
  //   border-image-source: url("./img/localStorage.getItem('themes')/earth_border.png");
  //   padding: 0.125rem;
  // }
  ::-webkit-scrollbar {
    // display: none;
    width: 0;
  }
  .mainLeft {
    position: absolute;
    top: 0.08rem;
    left: 0.16rem;
    height: calc(100% - 0.2rem);
    transition: all 0.5s;
    z-index: 999;
    box-sizing: border-box;
    width: 4.08rem;
    transition: cubic-bezier(0, 0, 0.2, 1) 0.2s;
    &.hide {
      margin-left: -4.32rem;
    }
    .title {
      @include borderSolidBottom(1px, "op2MainColor");
      height: 0.42rem;
      line-height: 0.42rem;
      padding: 0 0.16rem;
      font-size: 0.16rem;
      display: flex;
      justify-content: space-between;
      // align-items: center;
      @include bgUrl("./img/", "/top_bg.png");
      // background: url('./img/blue/top_bg.png'); //!!!!
      background-size: 100% 100%;
      background-repeat: no-repeat;
      span {
        margin-top: 0.05rem;
      }
      img {
        width: 0.18rem;
        height: 0.18rem;
        margin-right: 0.1rem;
        margin-top: 0.09rem;
        cursor: pointer;
      }
    }
    .title_smart{
      display: flex;
      @include bgUrl("./img/", "/top_bg.png");
      background-repeat: no-repeat;
      background-size: 100%;
      height: 0.42rem;
      line-height: 0.42rem;
      padding: 0 0.16rem;
      font-size: 0.16rem;
      span{
        margin-top: .05rem;
      }
    }
  }
  .inside_top {
    width: 100%;
    position: absolute;
    top: 0.44rem;
    left: 0;
    z-index: 1;
  }
  .inside_bottom {
    width: 100%;
    position: absolute;
    bottom: 0.24rem;
    left: 0;
  }
  .box {
    @include borderSolid(1px, "op2MainColor");
    border-top: none;
    border-bottom: none;
    position: relative;
    background: rgba(5, 29, 40, 0.8);
    margin-top: -1px;
  }
  .top {
    position: relative;
    // height: 54.3%;
    display: flex;
    flex-direction: column;
    .box {
      flex: 1;
      height: 0;
    }
  }
  .homepages {
    // top: .24rem;
    padding-bottom: 0rem;
    position: relative;
    @include borderSolidTop(1px, "op2MainColor");
    .nest-box:first-child {
      margin: 0 0.16rem 0.05rem 0.35rem !important;
    }
    .nest-box:last-child {
      margin: 0.16rem 0.16rem 0.05rem 0.35rem !important;
    }
    .nest-top {
      display: flex;
      padding-right: 0.1rem;
      justify-content: space-between;
      align-items: center;
      width: 100%;
    }
  }
  //巡检记录
  .bottom {
    position: relative;
    margin-top: 0.09rem;
    .title {
      display: flex;
      align-items: center;
      color: #fff;
      cursor: pointer;
      // font-size: .16rem;
      font-size: 0.14rem;
      justify-content: space-around;
      color: rgba(255, 255, 255, 0.6);
      padding: 0 0.6rem;
      span {
        width: 0.71rem;
        height: 0.21rem;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-top: 0.1rem;
        &:hover {
          color: #fff;
        }
      }
      .activeInspection {
        color: #fff;
        background-color: rgba(5, 29, 40, 0.4);
      }
      img {
        width: 0.18rem;
        height: 0.18rem;
        cursor: pointer;
      }
    }
    .box {
      padding: 0 0.16rem;
      height: calc(100% - 0.68rem);
    }
    .taskBox {
      padding: 0;
      height: calc(100% - 0.68rem);
      position: relative;
      .taskBoxList {
        margin-top: 0.08rem;
        height: calc(100% - 0.53rem);
        overflow: auto;
        .listItem {
          width: 100%;
          height: 0.82rem;
          padding: 0.16rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          box-sizing: border-box;
          &:nth-child(odd) {
            background: rgba(255, 255, 255, 0.04);
          }
          .taskName {
            font-size: 0.16rem;
            display: flex;
            align-items: center;
            .isToday {
              width: 0.2rem;
              height: 0.2rem;
              border-radius: 0.02rem;
              @include backgroundColor("mainColor");
              display: flex;
              justify-content: center;
              align-items: center;
              color: #051d28;
              font-size: 0.14rem;
              margin-right: 0.08rem;
            }
          }
          .taskText {
            display: flex;
            justify-content: space-between;
            font-size: 0.12rem;
            color: rgba(255, 255, 255, 0.6);
            span {
              color: #fff;
            }
          }
        }
      }
      .noHasData {
        display: flex;
        justify-content: center;
        align-items: center;
        img {
          width: 0.92rem;
          height: 1.07rem;
        }
      }
      .taskBoxBottom {
        width: 100%;
        height: 0.45rem;
        display: flex;
        justify-content: space-around;
        align-items: center;
        padding: 0 0.05rem;
        position: absolute;
        bottom: 0;
        left: 0;
        box-sizing: border-box;
        .taskRecord,
        .taskInfo {
          width: 46%;
          height: 0.29rem;
          display: flex;
          justify-content: center;
          align-items: center;
          border-radius: 0.02rem;
          border: 1px solid rgba(255, 255, 255, 0.4);
          cursor: pointer;
          img {
            width: 0.16rem;
            height: 0.16rem;
            margin-right: 0.07rem;
          }
        }
        .taskActive {
          @include borderSolid(1px, "mainColor");
          @include fontColor("mainColor");
        }
      }
    }
    .total {
      height: 0.64rem;
      @include bgUrl("./img/", "/shadow_bg.png"); //!!!!
      background-repeat: repeat-y;
      background-position: 0 0;
      // background: url("./img/blue/shadow_bg.png") repeat-y 0 0;
      background-size: 100% 100%;
      display: flex;
      .total_item {
        flex: 1;
        width: 0;
        font-size: 0.16rem;
        display: flex;
        justify-content: center;
        align-self: center;
        color: #fff;
        .total_detail {
          width: calc(100% - 0.7rem);
        }
        .total_icon {
          margin-right: 0.16rem;
          width: 0.24rem;
          height: 0.24rem;
          margin-top: 0.08rem;
        }
        .total_txt {
          color: rgba(255, 255, 255, 0.6);
          margin-bottom: 0.04rem;
        }
        .total_num {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }
    }
    .search {
      display: flex;
      justify-content: space-between;
      margin-top: 0.08rem;
      .tab {
        display: flex;
        justify-content: flex-start;
        .tab_item {
          color: rgba(255, 255, 255, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.4);
          height: 0.24rem;
          line-height: 0.24rem;
          padding: 0 0.16rem;
          cursor: pointer;
          white-space: nowrap;
          &.active {
            @include fontColor("mainColor");
            @include borderSolid(1px, "mainColor");
          }
          &:nth-child(2) {
            margin-left: -1px;
          }
        }
      }
      .date_item {
        margin-left: 0.16rem;
        cursor: pointer;
        &:first-child {
          margin-left: 0;
        }
        &.active {
          @include fontColor("mainColor");
        }
      }
    }
    .inspection_statistics {
      width: 100%;
      height: 0.7rem;
      padding: 0.12rem 0.16rem;
      margin-top: 0.12rem;
      display: flex;
      justify-content: space-between;
      box-sizing: border-box;
      user-select: none;
      &.bg-blue {
        background: linear-gradient(
          180.25deg,
          rgba(28, 193, 255, 0.1) 0%,
          rgba(28, 193, 255, 0.2) 100%
        );
      }
      &.bg-green {
        background: linear-gradient(
          180.25deg,
          rgba(17, 255, 241, 0.1) 0%,
          rgba(17, 255, 241, 0.2) 100%
        );
      }
      .statistics_item {
        width: 1.64rem;
        display: flex;
        .img-bg {
          width: 0.46rem;
          height: 0.46rem;
          margin-right: 0.16rem;
          display: flex;
          border-radius: 2px;
          @include backgroundColor("op1MainColor");
          img {
            width: 0.24rem;
            height: 0.24rem;
            margin: auto;
          }
        }
        .info {
          width: 1.18rem;
          display: flex;
          flex-direction: column;
          .info-title {
            color: rgba(255, 255, 255, 0.6);
            font-size: 14px;
            animation: spin 4s linear infinite normal;
          }
          .info-value {
            display: flex;
            align-items: center;
            animation: spin 4s linear infinite normal;

            .total_value {
              margin-right: 0.16rem;
              color: rgba(255, 255, 255, 1);
              font-size: 0.24rem;
              font-weight: normal;
              font-family: "Digital-7 Italic";
            }
            .change_value {
              margin-right: 0.08rem;
              color: rgba(255, 255, 255, 0.6);
              font-size: 0.12rem;
              font-weight: 400;
            }
            .increase {
              width: 0;
              height: 0;
              border-left: 0.05rem solid transparent;
              border-right: 0.05rem solid transparent;
              border-bottom: 0.06rem solid #3ac932;
            }
            .decrease {
              width: 0;
              height: 0;
              border-left: 0.05rem solid transparent;
              border-right: 0.05rem solid transparent;
              border-top: 0.06rem solid red;
            }
          }
          @keyframes spin {
            0% {
              -webkit-transform: rotateX(0deg);
            }
            80% {
              -webkit-transform: rotateX(0deg);
            }
            95% {
              -webkit-transform: rotateX(180deg);
            }
            100% {
              -webkit-transform: rotateX(360deg);
            }
          }
        }
      }
    }
    .content_wrap {
      // padding: 0.16rem;
      margin-top: 0.12rem;
      height: calc(100% - 1.3rem);
      .taskList {
        // height: calc(100% - 0.3rem);
        height: 100%;
        overflow: hidden;
        .taskList_container {
          height: 100%;
          overflow-y: auto;
          user-select: none;
          .taskList_item {
            width: 100%;
            // height: 0.75rem;
            min-height: 0.75rem;
            padding: 0.16rem 0.08rem;
            display: flex;
            justify-content: space-between;
            box-sizing: border-box;
            @include borderSolidTop(1px, "op1MainColor");
            @include borderSolidBottom(1px, "op1MainColor");
            border-radius: 2px;
            background: rgba(255, 255, 255, 0.01);
            transition: linear 0.1s;
            cursor: pointer;
            .taskList_left {
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              .task_name {
                color: #fff;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                display: flex;
                width: 2.2rem;
                img {
                  width: 0.16rem;
                  height: 0.16rem;
                  margin-top: auto;
                  margin-bottom: auto;
                  margin-right: 0.08rem;
                }
              }
              .task_nest {
                color: rgba(255, 255, 255, 0.6);
                font-size: 0.12rem;
              }
            }
            .taskList_right {
              // width: 0.75rem;
              display: flex;
              align-items: center;
              white-space: nowrap;
              overflow: hidden;
              color: rgba(255, 255, 255, 0.6);
              font-size: 0.14rem;
              text-overflow: ellipsis;
            }
            &.active {
              @include backgroundColor("op1MainColor");
              .taskList_left .task_name {
                @include fontColor("mainColor");
              }
            }
          }
          &.animate {
            transition: cubic-bezier(0, 0, 0.2, 1) 0.2s;
          }
        }
        .nodata {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            height: calc(100% - .65rem);
            font-size: .14rem;
            @include fontColor("mainColor");
            .el-icon-loading{
                margin-bottom: .05rem;
                font-size: .24rem;
            }
        }
      }
    }

    .flyCtrl {
      height: 100%;
      .info-title {
        display: flex;
        justify-content: space-between;
        padding: 0.08rem 0;
        span:last-child {
          @include fontColor("mainColor");
          cursor: pointer;
        }
      }
      .info-list {
        // display: flex;
        // flex-wrap: wrap;
        height: 0.4rem;
        overflow: auto;
        li {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 3.5rem;
          height: 0.29rem;
          border-radius: 0.02rem;
          padding: 0 0.09rem;
          margin-bottom: 0.08rem;
          @include backgroundLinearColor(
            90deg,
            "op04MainColor",
            0%,
            "op6MainColor",
            100%
          );
          @include borderSolid(1px, "op2MainColor");
          @include borderSolidRight(1px, "op2MainColor");
          &.active {
            background: linear-gradient(
              90deg,
              rgba(255, 221, 0, 0.04) 0%,
              rgba(255, 221, 0, 0.4) 100%
            );
            border: 1px solid rgba(255, 221, 0, 0.4);
            border-right: 1px solid rgba(255, 221, 0, 0.6);
          }
          &.error {
            background: linear-gradient(
              90deg,
              rgba(239, 33, 0, 0.04) 0%,
              rgba(239, 33, 0, 0.4) 100%
            );
            border: 1px solid rgba(239, 33, 0, 0.4);
            border-right: 1px solid rgba(239, 33, 0, 0.6);
          }
          &.unknown {
            background: linear-gradient(
              90deg,
              rgba(255, 255, 255, 0.04) 0%,
              rgba(255, 255, 255, 0.4) 100%
            );
            border: 1px solid rgba(255, 255, 255, 0.4);
            border-right: 1px solid rgba(255, 255, 255, 0.6);
          }

          img {
            position: relative;
            width: 0.2rem;
            top: 0.04rem;
            margin-right: 0.1rem;
          }

          .item-right {
            display: flex;
            align-items: center;
            .point-status {
              display: block;
              width: 0.06rem;
              height: 0.06rem;
              margin-right: 0.08rem;
              border-radius: 50%;
              &.normal {
                @include backgroundColor("mainColor");
              }
              &.active {
                background: #ffdd00;
              }
              &.error {
                background: #ef2100;
              }
              &.unknown {
                background: rgba(255, 255, 255, 0.6);
              }
            }
          }
        }
      }

      .panel-ctrl {
        position: absolute;
        bottom: 0.4rem;
        width: 3.76rem;
        height: 2.24rem;
        border-radius: 0.04rem;
        .main {
          display: flex;
          justify-content: space-around;
          align-items: center;
          height: 100%;
          background-size: 3.76rem 2.24rem;
          // padding: 0 0.34rem;
          .main-dis-left {
            position: relative;
            display: flex;
            flex-wrap: wrap;
            width: 1.6rem;
            height: 1.16rem;
            margin-top: 0.12rem;
            span {
              margin-right: 0.08rem;
            }
            i {
              position: absolute;
              right: 0.28rem;
              display: inline-block;
              height: 0.3rem;
              line-height: 0.3rem;
            }
            .el-input-number {
              width: 1.2rem;
            }
            /deep/ .el-input__inner {
              color: #fff;
              text-align: left;
              @include borderColor("op4MainColor");
            }
            /deep/ .el-input-number__decrease {
              width: 0.16rem;
              background: transparent;
              @include borderColor("op4MainColor");
              .el-icon-arrow-down {
                @include fontColor("mainColor");
              }
            }
            /deep/ .el-input-number__increase {
              width: 0.16rem;
              background: transparent;
              @include borderColor("op4MainColor");
              .el-icon-arrow-up {
                @include fontColor("mainColor");
              }
            }
          }
          .main-right,
          .main-left {
            position: relative;
            display: flex;
            justify-content: center;
            width: 1.6rem;
            height: 1.6rem;
            margin-top: 0.12rem;
            .top,
            .right,
            .bottom,
            .left {
              // position: absolute;
              display: flex;
              justify-content: center;
              flex-wrap: wrap;
              width: 0.32rem;
              height: 0.78rem;
              border-radius: 0.16rem;
              @include backgroundColor("mainColor");
              > strong {
                display: block;
                width: 0.24rem;
                height: 0.24rem;
                line-height: 0.24rem;
                margin-top: 0.04rem;
                border-radius: 50%;
                text-align: center;
                @include backgroundColor("mainDeepColor");
                color: #fff;
              }
              > span {
                margin-bottom: 0.1rem;
                writing-mode: tb;
                color: rgba(5, 29, 40, 0.6);
              }
            }
            .active {
              transform: scale(0.6);
              transition: transform 0.2s ease-in-out;
            }
            .top {
              position: absolute;
              align-items: center;
              span {
                margin: 0;
                margin-top: 0.1rem;
              }
            }
            .right,
            .left {
              display: flex;
              justify-content: space-around;
              height: 0.32rem;
              line-height: 0.32rem;
              width: 0.78rem;
              align-self: center;
              > span {
                margin-bottom: 0;
                writing-mode: initial;
              }
            }
            .left {
              > span {
                margin-right: 0.1rem;
              }
            }
            .right {
              > span {
                margin-left: 0.1rem;
              }
            }
            .bottom {
              align-self: flex-end;
              > span {
                margin-top: 0.1rem;
                margin-bottom: 0;
              }
            }
          }
        }
        .stick-tab {
          display: flex;
          align-items: center;
          position: absolute;
          top: 0;
          width: 1.96rem;
          left: 50%;
          margin-left: -0.88rem;
          .stick {
            width: 0.88rem;
            height: 0.24rem;
            line-height: 0.24rem;
            border: 1px solid #ccc;
            text-align: center;
            background: transparent;
            cursor: pointer;
          }
          .stick-active {
            @include borderColor("mainColor");
            @include fontColor("mainColor");
          }
        }
        .tips {
          position: absolute;
          bottom: 0.05rem;
          width: 100%;
          text-align: center;
          color: rgba(255, 255, 255, 0.6);
        }
      }
      .btn-ctrl {
        position: absolute;
        bottom: 0.06rem;
        display: flex;
        justify-content: space-between;
        width: 3.76rem;
        margin-top: 0.08rem;
        .el-button {
          @include borderColor("mainColor");
          @include fontColor("mainColor");
          padding: 0.07rem 0.1rem;
          background: transparent;
        }
      }
    }
  }
  .right-width {
    width: 4rem;
    // height: calc(100% - .58rem) !important;
    // height: calc(100% - 0.38rem) !important;
    position: absolute;
    top: 0.08rem;
    right: 0.16rem;
    transition: cubic-bezier(0, 0, 0.2, 1) 0.2s;
    z-index: 999;
    &.hide {
      right: -4rem;
    }
  }
  .right-width-hidden {
    margin-right: -4rem;
  }
  .left-width-hidden {
    margin-left: -4rem;
  }
  // .right-change {

  //   width: 19rem !important;
  // }
  .right-change {
    flex: 1;
    width: calc(100% - 4.6rem);
  }
  /deep/.nest-desc-list {
    height: auto !important;
    margin: 0.1rem 0.16rem 0.05rem 0.35rem !important;
    padding-left: 0.1rem !important;

    // padding-right: 0.1rem!important;
  }
  .planCalendar {
    /deep/.nest-desc-list {
      height: 0.85rem !important;
      margin: 0 !important;
      padding-left: 0.1rem !important;
    }
  }
}
//layer
/deep/.el-tree {
  background: none;
  color: hsla(0, 0%, 80%, 1);
  // height: 100vh;
  margin-top: 0.1rem;
  overflow: scroll;
}
/deep/.el-tree-node__content:hover {
  background: hsla(199, 78%, 9%, 0.6);
}
/deep/.el-tree-node:focus > .el-tree-node__content {
  background: hsla(199, 78%, 9%, 0.6);
}
/deep/.el-checkbox__inner {
  @include borderColor("op6MainColor");
  background: none;
}
/deep/.el-checkbox__inner:hover {
  @include borderColor("op6MainColor");
}
/deep/.el-checkbox__input.is-checked .el-checkbox__inner {
  @include backgroundColor("op2MainColor");
  @include borderColor("op6MainColor");
}
/deep/.el-checkbox__input.is-focus .el-checkbox__inner {
  @include borderColor("op6MainColor");
}
/deep/.el-checkbox__input.is-indeterminate .el-checkbox__inner {
  @include backgroundColor("op2MainColor");
}
/deep/.el-tree-node {
  margin-bottom: 0.05rem;
}
/deep/.el-checkbox__inner::after {
  @include borderColor("mainColor");
}
/deep/.el-checkbox__input.is-indeterminate .el-checkbox__inner::before {
  @include backgroundColor("mainColor");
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
// /deep/.el-tree-node__expand-icon {
//   display: none;
// }
/deep/.el-tree-node__content {
  margin-left: 0.2rem;
}
@media screen and (max-width: 1240px) {
  .search {
    display: block !important;
    .date {
      margin-top: 0.08rem;
    }
  }
  .taskList {
    height: calc(100% - 0.6rem) !important;
  }
}
.bottom-swith {
  width: 100%;
  height: 0.23rem;
  img {
    width: 100%;
    height: 100%;
    cursor: pointer;
  }
}
.thumbtack {
  position: absolute;
  bottom: 0.2rem;
  width: 0.2rem;
  height: 0.2rem;
  cursor: pointer;
  transition: cubic-bezier(0, 0, 0.2, 1) 0.2s;
  z-index: 999999;
}
.thumbtack-left {
  @extend .thumbtack;
  left: 4.32rem;
  &.hide {
    left: 0.16rem;
  }
}
.thumbtack-right {
  @extend .thumbtack;
  right: 4.24rem;
  &.hide {
    right: 0.16rem;
  }
}

::-webkit-scrollbar {
  display: none; /* Chrome Safari */
}
@keyframes fade {
    from {
        opacity: 1.0;
    }
    50% {
        opacity: 0.4;
    }
    to {
        opacity: 1.0;
    }
}

@-webkit-keyframes fade {
    from {
        opacity: 1.0;
    }
    50% {
        opacity: 0.6;
    }
    to {
        opacity: 1.0;
    }
}
.alarm-container{
  position:absolute;
  top: 0.08rem;
  // height: calc(100% - 0.2rem);
  right:4.25rem;
  width:2.3rem;
  animation: fade 600ms infinite;
  -webkit-animation: fade 600ms infinite;
  .alarm-item{
    height:0.5rem;
    // background-image:url('../drone-live/image/fire-suspected-bg.png');
    background-size: 100% 100%;
    margin-top:0.1rem;
    text-align:center;
    line-height: 0.5rem;
    font-size: 0.5vw; 
    white-space:nowrap;
    cursor:pointer;
  }
}
</style>
<style lang="scss">
.earthBorderCom .earthComponent .distance-legend {
  right: 4.2rem;
}
.el-date-editor .el-range-input {
}
.clickTime {
  .el-date-editor .el-range-input {
    color: #fff;
  }
  .el-range-input {
    background-color: transparent;
  }
  .el-range-separator {
    color: #606266;
  }
  .el-input__inner {
    background: none;
    @include borderSolid(1px, "op2MainColor");
  }
  .el-input__inner:hover {
    @include borderSolid(1px, "op2MainColor");
  }
}
.el-input.is-disabled .el-input__inner {
  background: transparent;
}
.homeNotify {
  width: 2.88rem;
  padding: 0.08rem;
  border-radius: 4px;
  @include borderColor("op1MainColor");
  // border: 1px solid transparent;
  // @include borderColor("op6MainColor");
  @include backgroundColor("op8BgColor", 'important');
  .el-notification__group {
    margin-left: 0.08rem;
    .el-notification__title {
      color: #fff;
      font-size: 0.16rem;
      font-weight: 400;
    }
  }
  .el-notification__closeBtn {
    top: 0.16rem;
    font-weight: 600;
  }
  .el-notification__closeBtn:hover {
    @include fontColor("mainColor");
  }
}
.homeNotify:hover {
  @include borderColor("op4MainColor");
}
.homeNotify.right {
  right: 4.3rem;
  // top: 1.2rem !important;
}
.tips2,
.tips3 {
  // height: 2rem;
  top: 0.7rem;
  right: 0.2rem;
  // padding-bottom: 0.2rem;
  background: rgba(5, 29, 40, 0.8);
  // @include borderSolid(1px, "op2MainColor");
  border: 1px #f00 solid;
  position: absolute;
  z-index: 1001;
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
      font-size: 0.14rem;
    }
  }
  .icon-alert {
    position: absolute;
    left: 0.1rem;
    top: 0.05rem;
    img {
      width: 0.2rem;
      height: 0.2rem;
    }
  }
}
.tips3 {
  top: 1.5rem;
}
.vector-layer-attr-container{
  position:absolute;
  left:23%;
  top:1%;
}
</style>
