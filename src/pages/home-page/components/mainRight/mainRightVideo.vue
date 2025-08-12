<template>
  <div class="mainRightVideo" :class="{ fullScreen: tabHide }">
    <div class="checkBox" :class="{ isFullScreen: screenStatus }">
      <template v-if="!screenStatus">
        <div
          class="question"
          v-show="videoList.length > 1"
          :class="{ isactiveBtn: activeBtn == i }"
          @click="changeShow(i)"
          v-for="(item, i) in videoList"
          :key="i"
        >
          {{ item }}
        </div>
        <div v-show="videoList.length == 1" class="droneVideoTitle">
          移动终端图传
        </div>
        <img
          class="fullScreenImg"
          :src="require('../../img/' + $store.state.themes + '/fullScreen.svg')"
          alt="全屏"
          title="全屏"
          @click="changeScreen"
          style="margin-left: 0.16rem"
        />
      </template>
      <template v-if="screenStatus">
        <div class="checkedImg">
          <span
            class="num"
            @click="changeVideoNum(4)"
            :class="{ checked: pagination.pageSize == 4 }"
            >4</span
          >
          <span
            class="num"
            @click="changeVideoNum(9)"
            :class="{ checked: pagination.pageSize == 9 }"
            >9</span
          >
          <span
            class="num"
            @click="changeVideoNum(16)"
            :class="{ checked: pagination.pageSize == 16 }"
            >16</span
          >
          <!-- <img @click="changeVideoNum(4)" :class="{'checked':pagination.pageSize == 4}" :src="require('../../img/'+$store.state.themes+'/four.png')" alt="">
          <img @click="changeVideoNum(9)" :class="{'checked':pagination.pageSize == 9}" :src="require('../../img/'+$store.state.themes+'/nine.png')" alt="">
          <img @click="changeVideoNum(16)" :class="{'checked':pagination.pageSize == 16}" :src="require('../../img/'+$store.state.themes+'/sixteen.png')" alt=""> -->
        </div>
        <div class="center-btn">
          <div
            v-show="videoList.length > 1"
            class="question"
            :class="{ isactiveBtn: activeBtn == i }"
            @click="changeShow(i)"
            v-for="(item, i) in videoList"
            :key="i"
          >
            {{ item }}
          </div>
          <div v-show="videoList.length == 1" class="droneVideoTitle">
            移动终端图传
          </div>
        </div>
        <div class="right-btn">
          <div
            v-if="activeBtn === 2 && $isAuth('集群控制')"
            class="question"
            style="margin-right: 10px"
            @click="handleFlyCtrl"
          >
            一键控制
          </div>
          <div
            class="question"
            @click="showBatchTask(0)"
            style="margin-right: 10px"
            v-if="$isOperation() && $isAuth('一键下发')"
          >
            一键下发
          </div>
          <div
            class="question"
            @click="showBatchTask(1)"
            v-if="$isOperation() && $isAuth('一键下发')"
          >
            批量任务
          </div>
          <img
            :src="require('../../img/' + $store.state.themes + '/no_full.svg')"
            @click="changeScreen"
            class="full-pic"
          />
        </div>
      </template>
    </div>
    <!-- 收起屏幕显示的内容 -->
    <div class="scroll-box" v-if="!screenStatus">
      <div v-for="(item, i) in videoData" :key="i" class="video-list">
        <div
          v-if="
            flyCtrlItemList.filter(
              (hasItem) => hasItem.flowUrl === item.flowUrl
            ).length
          "
          class="video-list-info"
        >
          <!-- <span>
            <i><img :src="require('./components/img/common/battery.svg')" /></i>
            {{ item.batteryPercentage }}
          </span> -->
          <!-- <span>
            <i><img :src="require('./components/img/common/rtk.svg')" /></i>
            {{ item.rtkSatelliteCount }}</span
          > -->
          <span>
            <i>H</i>
            {{ item.alt && item.alt.toFixed(0) }}m</span
          >
          <span>
            <i>D</i>
            {{
              item.distanceToHomePoint && item.distanceToHomePoint.toFixed(0)
            }}m</span
          >
          <span>
            <i>经度</i>
            {{item.lng && item.lng.toFixed(5)}}
          </span>
          <span>
            <i>纬度</i>
             {{item.lat && item.lat.toFixed(5)}}
          </span>

          <span>
            <i>朝向</i>
            {{item.aircraftHeadDirection && item.aircraftHeadDirection.toFixed(0)}}
            °
          </span>
          <!-- <span> <i>V.S</i> {{ item.aircraftVSpeed && item.aircraftVSpeed.toFixed(2)}}m/s</span>
          <span> <i>V.H</i> {{ item.aircraftHSpeed && item.aircraftHSpeed.toFixed(2)}}m/s</span> -->
        </div>

        <div class="video-list-name">
          <span
            v-if="item.origin.length <= 1 && !item.showALLName"
            @click.stop="toSingleVideo(item, i)"
            style="cursor: pointer"
            >{{ item.origin[0].nestName }}</span
          >
          <!-- 基站名称轮播 -->
          <div
            class="scorllBox"
            v-show="item.origin.length > 1 && !item.showALLName"
            :data-index="i"
          >
            <div class="scorllBox2">
              <div v-for="(item1, index1) in item.origin" :key="index1">
                {{ item1.nestName }}
              </div>
              <div>{{ item.origin[0].nestName }}</div>
            </div>
          </div>
          <span v-show="item.showALLName"></span>
          <div
            class="nestNum"
            v-if="item.origin.length > 1 && !item.showALLName"
            @click="showMask(i)"
          >
            {{ item.origin.length }}
          </div>
          <img
            :src="require('../../img/' + $store.state.themes + '/close.svg')"
            v-if="item.origin.length > 1 && item.showALLName"
            @click="showMask(i)"
          />
          <div class="nestNum1" v-if="item.origin.length <= 1"></div>
        </div>
        <!-- <div
          v-if="isShowFlyCtrl && activeBtn === 2"
          class="video-list-ctrl"
        >
          <el-button
            :class="[flyCtrlItemList.includes(item.flowUrl) ? 'check' : '']"
            size="mini"
            icon="el-icon-check"
            @click="handleAddFlyCtrl(item.flowUrl, item)"
          >加入控制</el-button>
        </div> -->
        <!-- nodeplayer -->
        <!-- <canvas :ref="'item' + i" :id="'item' + i" @dblclick="viewFullScreen($event)" style="width:100%;height:100%;background-color: black;"></canvas> -->
        <!-- flvjs -->
        <!-- <video
          :ref="'item' + i"
          @dblclick="viewFullScreen($event)"
          muted
        ></video> -->
        <VideoPlayer
          v-if="!item.refreshVideo"
          :usePlayer="1"
          :msg="true"
          :playerOptions="{
            sources: [
              {
                src: item.videoUrl,
                type: 'video/x-flv',
              },
            ],
          }"
        >
        </VideoPlayer>
        <!-- 腾讯 -->
        <!-- <div :ref="'item' + i" :id="'item' + i" style="width:100%;height:100%;background-color: black;" @dblclick="viewFullScreen($event)" ></div> -->
        <div class="mask" v-if="item.origin.length > 1 && item.showALLName">
          <span class="name">监控包含基站:</span>
          <div
            class="name title"
            v-for="(item1, index1) in item.origin"
            :key="index1"
            @click="toSingleVideo(item1)"
          >
            <div>{{ item1.name || item1.nestName }}</div>
          </div>
        </div>
      </div>
      <div class="no-list" v-if="videoData.length == 0">暂无监控</div>
    </div>
    <div class="showPage" v-if="showPage">
      <Page
        :class="{
          pageChange: !this.screenStatus,
          pageChangeFull: this.screenStatus,
        }"
        v-show="videoData.length"
        :current="pagination.current"
        :totolPage="pagination.totalPage"
        :totalCount="pagination.total"
        totalName="视频"
        :isVideo="true"
        @handleChange="handleCurrentChange"
      ></Page>
    </div>
    <!-- 展开屏幕展示的内容 -->
    <div
      v-if="screenStatus"
      class="screen-max"
      :class="{
        'isone-s': videoData.length == 1,
        'isfour-s': videoData.length <= 4 && videoData.length > 1,
        'isnine-s': videoData.length <= 9 && videoData.length > 4,
        issixteen: videoData.length >= 16 || videoData.length > 9,
      }"
    >
      <div
        v-for="(item, i) in videoData"
        :key="i"
        class="video-list"
        :class="[
          flyCtrlItemList.filter((hasItem) => hasItem.flowUrl === item.flowUrl)
            .length
            ? 'check'
            : '',
        ]"
      >
        <div
          v-if="
            flyCtrlItemList.filter(
              (hasItem) => hasItem.flowUrl === item.flowUrl
            ).length
          "
          class="video-list-info"
        >
          <span>
            <i><img :src="require('./components/img/common/battery.svg')" /></i>
            {{ item.batteryPercentage }}
          </span>
          <span>
            <i><img :src="require('./components/img/common/rtk.svg')" /></i>
            {{ item.rtkSatelliteCount }}</span
          >
          <span>
            <i>H</i>
            {{ item.alt && item.alt.toFixed(0) }}m</span
          >
          <span>
            <i>D</i>
            {{
              item.distanceToHomePoint && item.distanceToHomePoint.toFixed(0)
            }}m</span
          >
          <span>
            <i>经度</i>
            {{item.lng && item.lng.toFixed(5)}}
          </span>
          <span>
            <i>纬度</i>
             {{item.lat && item.lng.toFixed(5)}}
          </span>
          <span>
            <i>朝向</i>
            {{item.aircraftHeadDirection && item.aircraftHeadDirection.toFixed(0)}}
            °
          </span>
          
          <!-- <span> <i>V.S</i> {{ item.aircraftVSpeed && item.aircraftVSpeed.toFixed(0)}}m/s</span>
          <span> <i>V.H</i> {{ item.aircraftHSpeed && item.aircraftHSpeed.toFixed(0)}}m/s</span> -->
        </div>
        <div class="video-list-name">
          <span
            v-if="item.origin.length <= 1 && !item.showALLName"
            @click.stop="toSingleVideo(item, i)"
            style="cursor: pointer"
            >{{ item.origin[0].name || item.origin[0].nestName }}</span
          >
          <!-- 基站名称轮播 -->
          <div
            class="ScreenScorllBox"
            v-show="item.origin.length > 1 && !item.showALLName"
            :data-index="i"
          >
            <div class="ScreenScorllBox2">
              <div v-for="(item1, index1) in item.origin" :key="index1">
                {{ item1.name || item1.nestName }}
              </div>
              <div>{{ item.origin[0].name || item.origin[0].nestName }}</div>
            </div>
          </div>
          <span v-show="item.showALLName"></span>
          <div
            class="nestNum"
            v-if="item.origin.length > 1 && !item.showALLName"
            @click="showMask(i)"
          >
            {{ item.origin.length }}
          </div>
          <img
            :src="require('../../img/' + $store.state.themes + '/close.svg')"
            v-if="item.origin.length > 1 && item.showALLName"
            @click="showMask(i)"
          />
          <div class="nestNum1" v-if="item.origin.length <= 1"></div>
        </div>
        <div v-if="isShowFlyCtrl && activeBtn === 2" class="video-list-ctrl">
          <el-button
            :class="[
              flyCtrlItemList.filter(
                (hasItem) => hasItem.flowUrl === item.flowUrl
              ).length
                ? 'check'
                : '',
            ]"
            size="mini"
            icon="el-icon-check"
            @click="handleAddFlyCtrl(item.flowUrl, item)"
            >加入控制</el-button
          >
        </div>
        <!-- nodeplayer -->
        <!-- <canvas :ref="'item' + i" :id="'item' + i" @dblclick="viewFullScreen($event)" style="width:100%;height:100%;background-color: black;"></canvas> -->
        <!-- <video
            :ref="'item' + i"
            @dblclick="viewFullScreen($event)"
            muted 
          ></video> -->
        <!-- flvjs -->
        <!-- <video
          :ref="'item' + i"
          @dblclick="viewFullScreen($event)"
          muted
        ></video> -->
        <!-- 腾讯 -->
        <!-- <div :ref="'item' + i" :id="'sItem' + i" style="width:100%;height:100%;background-color: black;" @dblclick="viewFullScreen($event)" ></div> -->
        <!-- video.js -->
        <VideoPlayer
          v-if="!item.refreshVideo"
          :usePlayer="1"
          :playerOptions="{
            sources: [
              {
                src: item.videoUrl,
                type: 'video/x-flv',
              },
            ],
          }"
          @handle-reload-video="handleReloadAIVideo"
        >
        </VideoPlayer>
        <div class="mask" v-if="item.origin.length > 1 && item.showALLName">
          <span class="name">监控包含基站:</span>
          <div
            class="name title"
            v-for="(item1, index1) in item.origin"
            :key="index1"
            @click="toSingleVideo(item1)"
          >
            <div>{{ item1.name || item1.nestName }}</div>
          </div>
        </div>
      </div>
    </div>
    <!-- v-if="batchTaskVisiable"  -->
    <BatchTask
      :batchTaskVisiable="batchTaskVisiable"
      :lastTimeSelected="lastTimeSelected"
      @closeDrawer="closeDrawer"
    />
    <div
      v-if="dispatchVisiable"
      class="modal_dispatch"
      customClass="dispatchLoading"
      v-loading="taskDispatching"
      element-loading-text="数据发送中,请稍后"
      element-loading-spinner="el-icon-loading"
      element-loading-background="rgba(0, 0, 0, 0.6)"
    >
      <div class="task" @click="showTaskList">
        共{{ lastTimeSelected.nestMissionList.length }}个任务
        <i class="el-icon-caret-right"></i>
      </div>
      <div class="main">
        <img
          :src="
            require('../../img/' + $store.state.themes + '/dispatch_fly.png')
          "
          alt=""
          @click="dispatchTask"
        />
      </div>
      <div class="back" @click="goBack">
        <img
          :src="require('../../img/' + $store.state.themes + '/back.png')"
          alt=""
        />返回
      </div>
    </div>
    <div v-if="dispatchVisiable && taskListVisiable" class="taskList">
      <img
        :src="require('../../img/' + $store.state.themes + '/top_left.png')"
        class="tl"
      />
      <img
        :src="require('../../img/' + $store.state.themes + '/top_right.png')"
        class="tr"
      />
      <img
        :src="require('../../img/' + $store.state.themes + '/bottom_left.png')"
        class="bl"
      />
      <img
        :src="require('../../img/' + $store.state.themes + '/bottom_right.png')"
        class="br"
      />
      <div class="content" v-if="lastTimeSelected.nestMissionList.length">
        <div
          v-for="(nest, index) in lastTimeSelected.nestMissionList"
          :key="nest.nestId"
          :class="['nest-box']"
        >
          <div class="nest-bottom" :title="nest.taskName">
            {{ index < 9 ? "0" + (index + 1) + " ." : index + 1 + " ."
            }}{{ nest.taskName }}
          </div>
          <div class="nest-top">
            <span class="nest-name" :title="nest.nestName">
              <img
                :src="
                  require('../../../air-plan/components/images/icon_' +
                    (nest.nestType == 0
                      ? 'sit'
                      : nest.nestType == 1
                      ? 'mini'
                      : 'sit') +
                    '.png')
                "
              />
              {{ nest.nestName }}
            </span>
          </div>
        </div>
      </div>
      <div class="nocontent" v-else>暂无内容</div>
    </div>
  </div>
</template>

<script>
import env from "@/env.js";
import { mapState, mapGetters } from "vuex";
import flvjs from "../../../../components/common-live/flv/flv.js";
import Page from "../../../../components/page";
import BatchTask from "./batchTask";
// import VideoPlayer from "../../../dispatch-center-desc/components/DispatchMain/DispatchMainCenterLive/VideoPlayer";
import VideoPlayer from "../../../dispatch-center-desc/components/DispatchMain/DispatchMainCenterLive/videoCommon";
export default {
  data() {
    return {
      isShowFlyCtrl: false,
      videoList: ["外部监控", "内部监控", "图传"],
      activeBtn: 0,
      status: 1,
      videoPlayerList: [],
      videoData: [],
      flyCtrlItemList: [],
      // videoDataPic:[], // 图传列表
      timeOutList: [],
      taskList: [],
      // postVideoList: [],
      taskDispatching: false,
      taskListVisiable: false,
      batchTaskVisiable: false,
      dispatchVisiable: false,
      screenStatus: false,
      backFromMonitor: false,
      pagination: {
        // 分页器
        pageSize: 4, // 每页查询条数
        total: 0,
        current: 1,
        totalPage: 0,
      },
      showPage: true,
      lastTimeSelected: {},
      curSelectedItem: [],
      flyCtrlItemPropsList: [],
      socketMap: {},
    };
  },
  props: {
    nestLists: {
      type: Array,
      require: true,
    },
    tabHide: {
      type: Boolean,
      default: false,
    },
    tabActive: {
      type: Number,
      default: 0,
    }
  },
  computed: {
    ...mapGetters(["nestInfo"]),
  },
  methods: {
    goBack() {
      this.dispatchVisiable = false;
      this.taskListVisiable = false;
    },
    showTaskList() {
      this.taskListVisiable = !this.taskListVisiable;
    },
    handleFlyCtrl() {
      this.isShowFlyCtrl = !this.isShowFlyCtrl;
      this.$emit("handle-fly-ctrl", this.isShowFlyCtrl);
    },
    handleAddFlyCtrl(flowUrl, item) {
      let isIncludeList = this.flyCtrlItemList.find(
        (findItem) => findItem.flowUrl === flowUrl
      );
      this.flyCtrlItemList = isIncludeList
        ? this.flyCtrlItemList.filter(
            (filterItem) => filterItem.flowUrl !== flowUrl
          )
        : this.flyCtrlItemList.concat(item);

      this.$emit("handle-add-fly-ctrl", this.flyCtrlItemList);
      if (isIncludeList) {
        // 断开链接
        this.closeSocket(isIncludeList.nestUuid);
      } else {
        // 建立链接
        this.openSocket(2, item.nestUuid);
      }
    },
    removeFlyCtrl() {
      this.flyCtrlItemList = [];
      this.curSelectedItem = [];
    },
    openSocket(type, uuid) {
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      this.socketMap[uuid] = new WebSocket(
        `${this.wsProtocol}//${env.wsBaseUrl}ws/${userName}/${type}/${uuid}`
      );
      let tempParam = null;
      this.socketMap[uuid].onmessage = ({ data: socketData }) => {
        const { topic, param } = JSON.parse(socketData);
        switch (topic) {
          case "CLOUD_CROWN_AIRCRAFT_INFO_DTO":
            tempParam = param.dto.aircraftInfoDto;
            break;
          case "NEST_AIRCRAFT_INFO_DTO":
            tempParam = param.dto.droneInfo;
            break;
          case "MINI_NEST_AIRCRAFT_INFO_DTO":
            tempParam = param.dto.droneInfo;
            break;
          case "M300_NEST_AIRCRAFT_INFO_DTO":
            tempParam = param.dto.m300AircraftInfoDto;
            break;
          case "SIMPLE_NEST_AIRCRAFT_INFO_DTO":
            tempParam = param.dto.droneInfo;
            break;
        }

        this.videoData = this.videoData.map((item) => {
          if (item.nestUuid === uuid) {
            return {
              ...item,
              alt: tempParam.aircraftAltitude,
              distanceToHomePoint: tempParam.distanceToHomePoint,
              rtkSatelliteCount: tempParam.rtkSatelliteCount,
              aircraftVSpeed: tempParam.aircraftVSpeed,
              aircraftHSpeed: tempParam.aircraftHSpeed,
              batteryPercentage: tempParam.batteryPercentage,
              lng: tempParam.lng,
              lat: tempParam.lat,
              aircraftHeadDirection: tempParam.aircraftHeadDirection,
            };
          }
          return item;
        });
      };
    },
    closeSocket(uuid) {
      if (uuid) {
        this.socketMap[uuid].close();
      } else {
        for (let key in this.socketMap) {
          this.socketMap[key].close();
        }
      }
    },
    // clickVideo(item, i) {
    //   console.log('item: ', item);
    //   // if (item.origin.length <= 1) {
    //     this.toSingleVideo(item)
    //   // }
    //   // if (item.origin.length > 1 && !item.showALLName) {
    //   //   this.showMask(i)
    //   // }
    // },
    toSingleVideo(item, i) {
      // console.log("toSingleVideo set nest in mainRightVideo")
      let allList =
          JSON.parse(localStorage.getItem("stationTargetNestList")) || [],
        selectedNest = {},
        routeName = "";
      allList.length &&
        allList.forEach((area) => {
          area.children.length &&
            area.children.forEach((station) => {
              if (station.id == (item.nestId || item.origin[0].nestId)) {
                selectedNest = station;
                const datas = {
                  data: station,
                  list: allList,
                };
                sessionStorage.setItem("nest", JSON.stringify(datas));
              }
            });
        });
      console.log("selectedNest.nestType: ", selectedNest.nestType);
      if (selectedNest.nestType || selectedNest.nestType == 0) {
        const routeMap = new Map()
          .set(0, "dispatch-center-desc") //固定
          .set(1, "dispatch-center-desc") //mini一代
          .set(2, "dispatch-center-desc") //M300
          .set(3, "dispatch-center-desc") //简易机巢
          .set(4, "car") //车载机巢
          .set(5, "dispatch-center-desc") //mini2代
          .set(100, "dispatch-center-desc");

        routeName = routeMap.get(selectedNest.nestType);
      } else {
        routeName = "drone-live";
      }
      this.$router.push({
        path: routeName,
        query: {
          type: selectedNest.nestType,
        },
      });
      let status = {
        pagination: this.pagination,
        screenStatus: this.screenStatus,
        activeBtn: this.activeBtn,
      };
      localStorage.setItem("multiMornitorRouteStatus", JSON.stringify(status));
    },
    closeDrawer() {
      this.batchTaskVisiable = false;
    },
    showDispatch() {
      this.dispatchVisiable = true;
    },
    dispatchTask() {
      this.taskDispatching = true;
      this.$post(
        `mission/start/multi/nest/concurrent/mission/${localStorage.getItem(
          "sysUserId"
        )}`
      ).then((res) => {
        this.taskDispatching = false;
        if (res.code == 20000) {
          this.$message.success(`${res.msg}`);
          this.dispatchVisiable = false;
        } else {
          this.$message.error(`${res.msg || "下发任务失败"}`);
        }
      });
    },
    // 刷新分页器
    refechPage() {
      this.showPage = false;
      this.$nextTick(() => {
        this.showPage = true;
      });
    },
    // 多屏切换
    changeVideoNum(value) {
      //解决切换页面器不归1
      this.refechPage();
      this.pagination.pageSize = value;
      this.getVideoList(true);
    },
    // 分页
    async handleCurrentChange(i) {
      this.pagination.current = i;
      this.getVideoList();
    },
    // 机巢名称开始滚动    t代表时间  index代表有名称滚动的视频的下标
    roll(t, nestIndex) {
      var ulbox = null;
      this.screenStatus
        ? (ulbox = document.getElementsByClassName("ScreenScorllBox"))
        : (ulbox = document.getElementsByClassName("scorllBox"));
      if (ulbox) {
        // 开始无滚动时设为0
        ulbox.forEach((item, index) => {
          if (nestIndex != undefined && nestIndex != null) {
            if (nestIndex == item.dataset.index) {
              // ulbox[index].scrollTop = 0
              // 设置定时器，参数t用在这为间隔时间（单位毫秒），参数t越小，滚动速度越快
              this.videoData[item.dataset.index].timer = setInterval(() => {
                if (this.screenStatus) {
                  var ul1 =
                    document.getElementsByClassName("ScreenScorllBox2")[index];
                  var ulbox =
                    document.getElementsByClassName("ScreenScorllBox")[index];
                } else {
                  var ul1 =
                    document.getElementsByClassName("scorllBox2")[index];
                  var ulbox =
                    document.getElementsByClassName("scorllBox")[index];
                } // 正常滚动不断给scrollTop的值+1,当滚动高度大于列表内容高度时恢复为0
                if (ulbox.scrollTop >= ul1.scrollHeight - 20) {
                  ulbox.scrollTop = 0;
                } else {
                  ulbox.scrollTop++;
                }
              }, t);
            }
          } else {
            ulbox[index].scrollTop = 0;
            // 设置定时器，参数t用在这为间隔时间（单位毫秒），参数t越小，滚动速度越快
            this.videoData[item.dataset.index].timer = setInterval(() => {
              if (this.screenStatus) {
                var ul1 =
                  document.getElementsByClassName("ScreenScorllBox2")[index];
                var ulbox =
                  document.getElementsByClassName("ScreenScorllBox")[index];
              } else {
                var ul1 = document.getElementsByClassName("scorllBox2")[index];
                var ulbox = document.getElementsByClassName("scorllBox")[index];
              } // 正常滚动不断给scrollTop的值+1,当滚动高度大于列表内容高度时恢复为0
              if (ulbox) {
                if (ulbox.scrollTop >= ul1.scrollHeight - 20) {
                  ulbox.scrollTop = 0;
                } else {
                  ulbox.scrollTop++;
                }
              }
            }, t);
          }
        });
      }
    },
    // 清空视频列表的定时器
    clearListTimer() {
      this.videoData.forEach((item) => {
        item.timer && clearInterval(item.timer);
        item.timer = null;
      });
    },
    // 显示所有基站名称
    showMask(i) {
      let yesOrNo = this.videoData[i].showALLName;
      this.videoData[i].showALLName = !this.videoData[i].showALLName;
      if (!yesOrNo) {
        this.videoData[i].timer && clearInterval(this.videoData[i].timer);
      } else {
        this.$nextTick(() => {
          this.roll(100, i);
        });
      }
    },
    showBatchTask(tag) {
      this.$get(
        `task/list/multi/nest/mission/${localStorage.getItem("sysUserId")}`
      ).then((res) => {
        if (res.code == 20000) {
          this.lastTimeSelected = res.param.nestMissionParam;
        } else {
          this.lastTimeSelected = {
            gainDataMode: 0,
            gainVideo: 1,
            nestMissionList: [],
          };
        }
        if (tag == 0) {
          this.dispatchVisiable = true;
        } else {
          this.batchTaskVisiable = true;
        }
        // this.lastTimeSelected = [
        //   {
        //     nestId: 169,
        //     nestName: "广州公司楼顶M300基站",
        //     nestType: 2,
        //     taskId: 1081,
        //     taskName: "0416变电测试",
        //   }
        // ]
      });
    },
    changeScreen() {
      let isTrue = this.screenStatus;
      this.screenStatus = !this.screenStatus;
      if (isTrue) {
        this.getVideoList(true);
      }
      this.$emit("change-screen", this.screenStatus);
    },
    viewFullScreen(event) {
      let el = event.path[1];
      if (this.status == 1) {
        if (el.requestFullscreen) {
          el.requestFullscreen();
          this.status = 2;
        } else if (el.mozRequestFullScreen) {
          el.mozRequestFullScreen();
          this.status = 2;
        } else if (el.msRequestFullscreen) {
          el.msRequestFullscreen();
          this.status = 2;
        } else if (el.webkitRequestFullscreen) {
          el.webkitRequestFullScreen();
          this.status = 2;
        }
      } else if (this.status == 2) {
        if (document.exitFullscreen) {
          document.exitFullscreen();
          this.status = 1;
        } else if (document.msExitFullscreen) {
          document.msExitFullscreen();
          this.status = 1;
        } else if (document.mozCancelFullScreen) {
          document.mozCancelFullScreen();
          this.status = 1;
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
          this.status = 1;
        }
      }
    },
    changeShow(val) {
      //解决切换页面器不归1
      this.refechPage();
      this.clearListTimer();
      this.videoData = [];
      this.activeBtn = val;
      this.getVideoList(true);
    },
    flvsets(url, ref) {
      let that = this;
      // let gv = this.screenStatus ? "sItem" + ref : "item" + ref;
      let gv = "item" + ref;
      this.$nextTick(() => {
        if (flvjs.isSupported()) {
          switch (this.activeBtn) {
            case 0:
              let chaowaijiankong_a = flvjs.createPlayer(
                {
                  type: "flv",
                  isLive: false,
                  url: url,
                },
                {
                  enableWorker: true,
                  enableStashBuffer: false,
                  stashInitialSize: 128,
                  isLive: false,
                  lazyLoad: false,
                  lazyLoadMaxDuration: 1,
                  lazyLoadRecoverDuration: 1,
                  deferLoadAfterSourceOpen: false,
                  autoCleanupMaxBackwardDuration: 1,
                  autoCleanupMinBackwardDuration: 1,
                  statisticsInfoReportInterval: 1,
                  fixAudioTimestampGap: false,
                }
              );
              chaowaijiankong_a.attachMediaElement(this.$refs[gv][0]);
              chaowaijiankong_a.load();
              setTimeout(() => {
                chaowaijiankong_a.play();
              }, 100);
              let chaowaijiankong_b = setInterval(() => {
                if (chaowaijiankong_a.buffered.length <= 0) {
                  return;
                } else {
                  let end = chaowaijiankong_a.buffered.end(0);
                  let diff = end - chaowaijiankong_a.currentTime;
                  // console.log(end,diff);
                  if (diff >= 0.05) {
                    chaowaijiankong_a.currentTime = end - 0.05;
                  }
                }
              }, 30 * 1000);
              this.$refs[gv][0].addEventListener(
                "durationchange",
                function (e) {
                  // console.log('durationchange')
                  // console.log(e)
                }
              );
              this.videoPlayerList.push(chaowaijiankong_a);
              this.timeOutList.push(chaowaijiankong_b);
              break;
            case 1:
              let chaoneijiankong_a = flvjs.createPlayer(
                {
                  type: "flv",
                  isLive: false,
                  url: url,
                },
                {
                  enableWorker: true,
                  enableStashBuffer: false,
                  stashInitialSize: 128,
                  isLive: false,
                  lazyLoad: false,
                  lazyLoadMaxDuration: 1,
                  lazyLoadRecoverDuration: 1,
                  deferLoadAfterSourceOpen: false,
                  autoCleanupMaxBackwardDuration: 1,
                  autoCleanupMinBackwardDuration: 1,
                  statisticsInfoReportInterval: 1,
                  fixAudioTimestampGap: false,
                }
              );
              // console.log(this.chaowaijiankong_a);
              chaoneijiankong_a.attachMediaElement(this.$refs[gv][0]);
              chaoneijiankong_a.load();
              setTimeout(() => {
                chaoneijiankong_a.play();
              }, 100);
              this.$refs[gv][0].addEventListener(
                "durationchange",
                function (e) {
                  console.log("durationchange");
                  console.log(e);
                }
              );
              let chaoneijiankong_b = setInterval(() => {
                if (chaoneijiankong_a.buffered.length <= 0) {
                  return;
                } else {
                  let end = chaoneijiankong_a.buffered.end(0);
                  let diff = end - chaoneijiankong_a.currentTime;
                  if (diff >= 0.05) {
                    chaoneijiankong_a.currentTime = end - 0.05;
                  }
                }
              }, 10 * 3000);
              this.videoPlayerList.push(chaoneijiankong_a);
              this.timeOutList.push(chaoneijiankong_b);
              break;
            case 2:
              let tuchuan_a = flvjs.createPlayer(
                {
                  type: "flv",
                  isLive: true,
                  url: url,
                },
                {
                  enableWorker: false,
                  enableStashBuffer: false,
                  stashInitialSize: 1,
                  isLive: true,
                  lazyLoad: false,
                  lazyLoadMaxDuration: 1,
                  lazyLoadRecoverDuration: 1,
                  deferLoadAfterSourceOpen: false,
                  autoCleanupMaxBackwardDuration: 1,
                  autoCleanupMinBackwardDuration: 1,
                  statisticsInfoReportInterval: 1,
                  fixAudioTimestampGap: false,
                }
              );
              tuchuan_a.attachMediaElement(this.$refs[gv][0]);
              tuchuan_a.load();
              setTimeout(() => {
                tuchuan_a.play();
              }, 100);
              this.$refs[gv][0].addEventListener(
                "durationchange",
                function (e) {}
              );
              let tuchuan_b = setInterval(() => {
                if (!tuchuan_a && !tuchuan_a.buffered.length) {
                  return;
                } else {
                  let end = tuchuan_a.buffered.end(0);
                  let diff = end - tuchuan_a.currentTime;
                  if (diff >= 0.05) {
                    tuchuan_a.currentTime = end - 0.05;
                  }
                }
              }, 10 * 1000);
              this.videoPlayerList.push(tuchuan_a);
              this.timeOutList.push(tuchuan_b);
              break;
            default:
              break;
          }
        }
      });
      // let monitor =  new TcPlayer(gv, {
      //   flv: "http://flv.bdplay.nodemedia.cn/live/bbb.flv", //增加了一个 flv 的播放地址，用于PC平台的播放 请替换成实际可用的播放地址
      //   autoplay : true,      //iOS 下 safari 浏览器，以及大部分移动端浏览器是不开放视频自动播放这个能力的
      //   // poster : {
      //   //   style: "stretch",
      //   //   src: require("./images/live_empty.png")
      //   // },
      //   width :  '100%',//视频的显示宽度，请尽量使用视频分辨率宽度
      //   height : "100%",//视频的显示高度，请尽量使用视频分辨率高度
      //   flash : false,
      //   h5_flv: true,
      //   systemFullscreen: true,
      //   volume: 0,
      //   controls: "none",
      //   live: true
      // });
      // monitor.play()
      // monitor.buffered(0)
      // monitor.mute(true)
      // NodePlayer.load(()=>{
      //   let monitor = new NodePlayer();
      //   monitor.useWorker();
      //   // monitor.useMSE();
      //   monitor.setView(gv);
      //   monitor.setScaleMode(0);
      //   monitor.setVolume(0.0);
      //   monitor.setBufferTime(50);
      //   setTimeout(() => {
      //     // let url1 = url || "http://192.168.1.203:8000/live/123456.flv"
      //     monitor.start(url)
      //     // monitor.start("https://3891.liveplay.myqcloud.com/live/1400188366_94048341_94714_main.flv")
      //     monitor.on("error", (e) => {
      //       // 当连接错误或播放中发生错误
      //       console.log("视频播放错误: ", e);
      //     });
      //     monitor.on("stats",(s)=>{
      //       console.log(s);
      //     });
      //   }, 100);
      //   this.videoPlayerList.push(monitor);
      // })
    },
    async updateVideoList() {
      let data = await this.getVideoList();
      console.log("--------------", data);
      if (data.length == 0 && this.pagination.current !== 1) {
        console.log("切换上一页");
        this.pagination.current = this.pagination.current - 1;
        this.getVideoList(this.pagination.current);
      }
    },
    async getVideoList(value) {
      console.log("getVideoList", value);
      if (!this.backFromMonitor) {
        if (value) {
          value ? (this.pagination.current = 1) : "";
          //解决多屏切换分页器不归1的问题
          this.refechPage();
        }
        if (this.screenStatus == false) {
          this.pagination.pageSize = 4;
        }
      } else {
        // this.backFromMonitor = false
      }
      this.clearListTimer();
      this.videoData = [];
      if (this.tabActive === 0) {
        // 基站
        let res = await this.$post("nest/listFlowUrlBy2", {
          flowType: this.activeBtn,
          pageNo: this.pagination.current,
          pageSize: this.pagination.pageSize,
        });

        if (res.code == 20000) {
          let records = JSON.parse(JSON.stringify(res.param.records));
          this.pagination.total = res.param.total;
          this.pagination.totalPage = res.param.pages;
          if (this.videoPlayerList.length > 0) {
            // flv和腾讯
            this.videoPlayerList.forEach((item) => {
              item.destroy();
            });
            // nodeplayer
            // this.videoPlayerList.forEach((item) => {
            //   item.stop();
            // });
          }
          this.videoPlayerList = [];
          if (this.timeOutList.length > 0) {
            this.videoPlayerList.forEach((item) => {
              clearInterval(item);
            });
          }
          let afterData = [];
          records.forEach((item) => {
            afterData.push({
              flowUrl: item.flowUrl,
              videoUrl: item.flowUrl,
              showALLName: false,
              timer: null,
              origin: item.nestNameAndStatusList,
              type: item.nestNameAndStatusList[0].type,
              nestId: item.nestNameAndStatusList[0].nestId,
              nestUuid: item.nestNameAndStatusList[0].nestUuid,
              nestName: item.nestNameAndStatusList[0].nestName,
              nestStatus: item.nestNameAndStatusList[0].nestStatus,
            });
          });
          this.videoData = afterData;
          // 播放
          // this.videoData.forEach((item, i) => {
          //   if (item.videoUrl != "") {
          //     // item.videoUrl = item.videoUrl.replace(/http/, "ws")
          //     this.flvsets(item.videoUrl, i);
          //   }
          // });
          this.$nextTick(() => {
            this.roll(100);
          });
        }
      } else {
        // 移动终端
        let res = await this.$get("/sysApp/list/app/flow/url", {
          currentPage: this.pagination.current,
          pageSize: this.pagination.pageSize,
        });

        if (res.code == 20000) {
          this.pagination.total = res.param.total;
          this.pagination.totalPage = res.param.pages;
          if (this.videoPlayerList.length > 0) {
            // flv和腾讯
            this.videoPlayerList.forEach((item) => {
              item.destroy();
            });
            // nodeplayer
            // this.videoPlayerList.forEach((item) => {
            //   item.stop();
            // });
          }
          this.videoPlayerList = [];
          if (this.timeOutList.length > 0) {
            this.videoPlayerList.forEach((item) => {
              clearInterval(item);
            });
          }
          this.videoData = res.param.records.map((item) => {
            return {
              videoUrl: item.pullHttp,
              showALLName: false,
              timer: null,
              origin: [
                {
                  nestName: item.appName,
                  nestId: item.appId,
                  nestStatus: item.appStatus,
                },
              ],
            };
          });
          // 播放
          // this.videoData.forEach((item, i) => {
          //   if (item.videoUrl != "") {
          //     // item.videoUrl = item.videoUrl.replace(/http/, "ws")
          //     this.flvsets(item.videoUrl, i);
          //   }
          // });
          this.$nextTick(() => {
            this.roll(100);
          });
        }
      }
      return this.videoData;
    },
    refreshVideo(index, refresh) {
      this.videoData[index].flying = refresh;
      this.videoData[index].refreshVideo = true;
      this.$forceUpdate();
      this.$nextTick(() => {
        this.videoData[index].refreshVideo = false;
        this.$forceUpdate();
      });
    },
  },
  mounted() {
    // 从多屏监控跳转到监控页再跳转回来，保存跳转前状态
    if (localStorage.getItem("multiMornitorRouteStatus")) {
      let status = JSON.parse(localStorage.getItem("multiMornitorRouteStatus"));
      this.pagination = status.pagination;
      this.screenStatus = status.screenStatus;
      this.activeBtn = status.activeBtn;
      this.backFromMonitor = true;
      localStorage.removeItem("multiMornitorRouteStatus");
    }
    this.getVideoList(true);
    if (this.tabActive === 1) {
      this.videoList = ["图传"];
    } else {
      this.videoList = ["外部监控", "内部监控", "图传"];
    }
  },
  watch: {
    nestInfo() {
      if (this.activeBtn == 2) {
        this.videoData.forEach((item, index) => {
          this.nestInfo.forEach((nitem) => {
            if (item.origin[0].nestUuid == nitem.uuid) {
              let isFlying = nitem.flying == 1 ? true : false;
              if (isFlying && !this.videoData[index].flying) {
                this.refreshVideo(index, isFlying);
              } else if (!isFlying && this.videoData[index].flying) {
                this.refreshVideo(index, isFlying);
              }
            }
          });
        });
      }
    },
    // nestLists(newVal){
    //   newVal.forEach(item=>{
    //     console.log("+===========================+");
    //     if(item.showStatus===0){
    //       console.log(item.name)
    //       // 找到对应的 无人机
    //       let tarIndex = this.videoData.findIndex(videoItem=>{
    //         return item.pullHttp == videoItem.videoUrl;
    //       })
    //       if(tarIndex>0){
    //         this.refreshVideo(tarIndex, false);
    //       }
    //     }
    //   })
    // },
    videoList(){
      console.log(this.videoList);
    },
    tabActive(newVal) {
      if (newVal === 1) {
        this.videoList = ["图传"];
      } else {
        this.videoList = ["外部监控", "内部监控", "图传"];
      }
    },
  },
  components: {
    Page,
    BatchTask,
    VideoPlayer,
  },
  beforeDestroy() {
    if (this.videoPlayerList.length > 0) {
      this.videoPlayerList.forEach((item) => {
        item.destroy();
      });
    }
    this.clearListTimer();
    // console.log(this.videoPlayerList);
  },
};
</script>

<style lang="scss" scoped>
.el-loading-text {
  font-size: 20px;
}
/deep/ .el-loading-spinner .el-loading-text {
  font-size: 20px;
  @include fontColor("mainColor");
}
/deep/ .el-loading-spinner i {
  @include fontColor("mainColor");
  font-size: 50px;
}
.modal_dispatch {
  width: 100vw;
  height: 100vh;
  background: rgba(5, 29, 40, 0.8);
  // border: 1px solid red;
  position: fixed;
  top: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 999;
  .main {
    cursor: pointer;
    img {
      width: 60vh;
      height: 60vh;
    }
  }
  .task {
    padding-left: 10px;
    color: black;
    position: relative;
    top: 25vh;
    cursor: pointer;
    i {
      font-size: 14px;
      position: relative;
      left: -3px;
    }
  }
  .back {
    img {
      margin-right: 40px;
    }
    margin-top: 10px;
    width: 120px;
    // height: 24px;
    padding: 3px 8px;
    cursor: pointer;
    border: 1px solid rgba(255, 255, 255, 0.6);
    color: white;
  }
}
.taskList {
  position: absolute;
  right: 12px;
  top: 30px;
  @include borderDashed(1px, "mainColor");
  width: 280px;
  padding: 0 12px;
  background: #051d28;
  z-index: 999;
  font-size: 14px;
  .tl {
    position: absolute;
    top: 0;
    left: 0;
  }
  .tr {
    position: absolute;
    top: 0;
    right: 0;
  }
  .bl {
    position: absolute;
    bottom: 0;
    left: 0;
  }
  .br {
    position: absolute;
    bottom: 0;
    right: 0;
  }
  .content {
    max-height: 80vh;
    overflow: auto;
    .nest-box {
      @include borderSolidBottom(1px, "op2MainColor");
      // border: 1px solid red;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      align-items: center;
      .nest-top {
        margin-top: 5px;
        margin-bottom: 12px;
        font-weight: 400;
        color: rgba(255, 255, 255, 0.6);
        // width: 92%;
        .nest-name {
          width: 270px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          // margin-right: 0.16rem;
          img {
            width: 0.3rem;
            position: relative;
            top: 0.04rem;
            margin-right: 0.1rem;
          }
        }
      }
      .nest-bottom {
        color: #ffffff;
        width: 92%;
        margin-top: 15px;
      }
      .nest-bottom,
      .nest-name {
        display: inline-block;
        width: 270px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
    &::-webkit-scrollbar {
      width: 0.05rem;
      height: 0.4rem;
    }
    &::-webkit-scrollbar-thumb {
      border-radius: 0.1rem;
      @include backgroundColor("op2MainColor");
    }
    &::-webkit-scrollbar-track {
      opacity: 0;
    }
  }
  .nocontent {
    text-align: center;
    padding: 16px 0;
  }
}
/deep/ video {
  object-fit: fill !important;
}
.mainRightVideo {
  height: 100%;
  &.fullScreen {
    border: 1px solid red;
    // border-image-source: url("../../img/blue/earth_border.png")!important;
    @include bgISUrl("../../img/", "/earth_border.png", !important);
    border-image-slice: 29 29 29 29 !important;
    border-image-width: 29px 29px 29px 29px !important;
    border-image-repeat: repeat !important;
    padding: 0;
  }
  .screen-max {
    margin-left: 4%;
    /* display: flex; */
    /* flex-direction: column; */
    /* float: left; */
    height: calc(100% - 0.52rem);
    width: 100%;
    .video-list {
      position: relative;
      width: 45%;
      height: 45%;
      float: left;
      margin-right: 1%;
      margin-bottom: 1%;
      video {
        width: 100%;
        height: 100%;
      }
    }
  }
  .isone-s {
    margin-left: 2%;
    .video-list {
      width: 96%;
      height: 92%;
      float: left;
      margin-right: 1%;
      margin-bottom: 1%;
      video {
        width: 100%;
        height: 100%;
      }
    }
  }
  .isnine-s {
    margin-left: 5%;
    .video-list {
      width: 29%;
      height: 29%;
      float: left;
      margin-right: 1%;
      margin-bottom: 1%;
      video {
        width: 100%;
        height: 100%;
      }
    }
  }
  .issixteen {
    // overflow: scroll;
    height: 87%;
    margin-bottom: 1rem;
    .video-list {
      width: 22%;
      height: 24%;
      float: left;
      margin-right: 1%;
      margin-bottom: 0.7%;
      video {
        width: 100%;
        height: 100%;
      }
    }
  }
  .checkBox {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 0.12rem;
    position: relative;
    z-index: 1;
    .question,
    .results,
    .inspection {
      padding: 0.01rem 0.1rem;
      border: 1px solid rgba(255, 255, 255, 0.6);
      color: rgba(255, 255, 255, 0.6);
      position: relative;
      cursor: pointer;
      display: inline-block;
    }
    .fullScreenImg{
      position: absolute;
      right: .6rem;
      top: 50%;
      transform: translateY(-50%);
      cursor: pointer;
    }
    .full-pic {
      cursor: pointer;
      margin-left: 0.1rem;
    }

    .question:last-child {
      border-right-color: rgba(255, 255, 255, 0.6);
      &.isactiveBtn {
        @include borderSolid(1px, "mainColor");
        @include fontColor("mainColor");
        z-index: 1;
      }
    }
    .isactiveBtn {
      @include borderSolid(1px, "mainColor");
      @include fontColor("mainColor");
      z-index: 1;
    }
  }
  .isFullScreen {
    margin-bottom: 0.12rem;
    height: 0.4rem;
    justify-content: space-between;
    // background: url("../../img/blue/btn_bg.png") repeat-x 0 0;
    @include bgUrl("../../img/", "/btn_bg.png"); //绿色
    background-repeat: repeat-x;
    background-position: 0 0;
    background-size: 100% 100%;
    video {
      width: 100%;
      height: 100%;
    }
    .center-btn {
      display: flex;
      justify-content: center;
      width: 4rem;
      .question {
        background: rgba(5, 29, 40, 0.6);
      }
    }
    .right-btn {
      flex: 1;
      margin-right: 0.2rem;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      .question {
        @include borderSolid(1px, "mainColor");
        @include fontColor("mainColor");
      }
    }
  }
  .totalContent {
    height: calc(100% - 0.37rem);
  }
  .scroll-box {
    box-sizing: border-box;
    height: 87%;
    overflow-y: scroll;
    position: relative;
    width: 100%;
    // padding-left: 5%;
    padding: 0 0.05rem;
    .no-list {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      font-size: 0.16rem;
    }
    video {
      width: 100%;
      height: 100%;
    }
  }
  .video-list {
    position: relative;
    width: 100%;
    height: 2.14rem;
    @include borderSolid(1px, "op2MainColor");
    box-sizing: border-box;
    margin-bottom: 0.05rem;

    .video-list-info {
      position: absolute;
      top: 0rem;
      bottom: 0rem;
      display: flex;
      align-items: center;
      justify-content: space-around;
      width: 100%;
      height: 0.3rem;
      background: linear-gradient(
        180deg,
        rgba(0, 0, 0, 0.6) 0%,
        rgba(0, 0, 0, 0.6) 100%
      );
      z-index: 3;
      span {
        display: flex;
        align-items: center;
        i {
          display: inline-block;
          margin-right: 0.08rem;
          color: rgba(255, 255, 255, 0.6);
        }
      }
    }

    .video-list-name {
      position: absolute;
      left: 0rem;
      bottom: 0rem;
      height: 0.3rem;
      width: 100%;
      padding: 0 0.1rem;
      box-sizing: border-box;
      display: flex;
      justify-content: space-between;
      align-items: center;
      z-index: 3;
      background: linear-gradient(
        180deg,
        rgba(0, 0, 0, 0.6) 0%,
        rgba(0, 0, 0, 0.6) 100%
      );
      .scorllBox,
      .ScreenScorllBox {
        height: 0.2rem;
        line-height: 0.2rem;
        overflow: hidden;
      }
      .nestNum {
        padding: 0 0.05rem;
        background: rgba(5, 29, 40, 0.6);
        @include borderSolid(1px, "mainColor");
        border-radius: 2px;
        cursor: pointer;
      }
      img {
        width: 0.16rem;
        height: 0.16rem;
        cursor: pointer;
        // position: absolute;
        // z-index: 3;
      }
    }
    .video-list-ctrl {
      position: absolute;
      bottom: 0.35rem;
      right: 0.16rem;
      z-index: 4;
      .check {
        color: #051d28;
        @include borderColor("mainColor");
        @include backgroundColor("mainColor");
      }
    }
  }
  .check {
    @include borderSolid(2px, "op4MainColor");
  }
  .mask {
    width: 100%;
    height: 83%;
    background: rgba(0, 0, 0, 0.8);
    position: absolute;
    top: 0;
    left: 0;
    padding: 0.07rem;
    box-sizing: border-box;
    overflow: auto;
    // z-index: 2;
    .name {
      position: relative;
      z-index: 3;
    }
    .title {
      cursor: pointer;
    }
  }
}
.pageChange {
  height: 0.5rem;
  bottom: 0;
}
.pageChangeFull {
  position: fixed;
  bottom: 0.3rem;
  right: 0.4rem;
}
.btn_wrap {
  display: flex;
  justify-content: space-between;
}
.checkedImg {
  flex: 1;
  margin-left: 0.2rem;
  display: flex;
  // justify-content: space-around;
  align-items: center;
  .num {
    display: inline-block;
    width: 0.32rem;
    height: 0.2rem;
    cursor: pointer;
    line-height: 0.2rem;
    text-align: center;
    margin-left: .2rem;
    background: url("../../img/blue/num_bg.png") no-repeat 0 0;
    // @include bgUrl("../../img/", "/num_bg.png");//!!!!
    background-repeat: no-repeat;
    background-position: 0 0;
    background-size: 100% 100%;
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.12rem;
  }
  .checked {
    // background: url("../../img/blue/num_bg_active.png") no-repeat 0 0;
    @include bgUrl("../../img/", "/num_bg_active.svg"); //!!!!
    background-repeat: no-repeat;
    background-position: 0 0;
    background-size: 100% 100%;
    @include fontColor("mainColor");
  }
}
</style>