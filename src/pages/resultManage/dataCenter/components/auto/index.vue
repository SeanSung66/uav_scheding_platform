<template>
  <div class="result-box">
    <div class="list-wrap">
      <div class="nest-list result-nest-list" v-show="!hasOneSmart">
        <NestList
          ref="NestList"
          :isResultHide="true"
          :nestOrAppId="nestOrAppId"
          :nestOrAppName="nestOrAppName"
          @nestInfo="getNestItem"
          @handleHasOneSmart="handleHasOneSmart"
        ></NestList>
      </div>
      <div class="misstion-list">
        <MisstionListHeader
          v-if="!isDeleteMisstion && !isManySync && !isMissionGroupChoose"
          @handle-search="search"
          @handle-show-del="handleShowDelete"
          @handel-create="handelCreate"
          @handle-show-many="handleShowMany"
          @handleOpeartion="handleOpeartion"
          :mold="mold"
          :showTypeActive.sync="showTypeActive"
        />
        <transition name="fade">
          <div class="search-box" v-if="isShowSearch">
            <el-input
              v-model="searchText"
              placeholder="请输入内容"
              @input="handleSearch"
              clearable
            ></el-input>
          </div>
        </transition>
        <template v-if="showTypeActive === '时间排序'">
          <MisstionCheckboxDelHeader
            v-if="isDeleteMisstion"
            :checkedLength="checkList.length"
            @handle-back="handleShowDelete"
            @handle-selected-all="handleSelectedAll"
            @handle-cancel="handleCancel"
            @handle-del="handleDelete"
            @handle-download="handleDownloadChecked"
          />
          <MisstionCheckboxManyHeader
            v-if="isManySync && !syncBox"
            :checkedLength="checkList.length"
            :syncBox="syncBox"
            :typeActive="typeActive"
            @handle-back="handleShowMany"
            @handle-selected-all="handleSelectedAll"
            @handle-cancel="handleCancel"
            @handle-many="manySync"
            @handle-many-set-video-posterizeTime="manySetVideoPosterizeTime"
          />
          <el-checkbox-group v-model="checkList" class="date-check-group" :class="isShowSearch ? 'searchHeight' : ''">
            <div class="scroll">
              <div
                v-for="(item, i) in misstionList"
                :key="item.id"
                @click="changeMission(i, item)"
              >
                <MisstionList
                  v-if="!isDeleteMisstion && !isManySync"
                  :missionItemObj="item"
                  :index="i"
                  :mold="mold"
                  :typeActive="typeActive"
                  :activeIndex="activeIndex"
                  @videoType="changeVideoType"
                />
                <MisstionCheckbox
                  v-if="isDeleteMisstion || isManySync"
                  :missionItemObj="item"
                  :mold="mold"
                  :index="i"
                  :activeIndex="activeIndex"
                />
              </div>
            </div>
          </el-checkbox-group>
          <div class="pagination">
            <el-pagination
              small
              layout="prev, pager, next"
              :current-page.sync="taskCurrentPage"
              :page-size="10"
              :total="taskTotalCount"
              @current-change="handleChange"
            >
            </el-pagination>
          </div>
        </template>
        <template 
          v-if="showTypeActive === '任务分组'"
        >
          <div
            v-if="isMissionGroupChoose"
            class="mission-header">
            <span class="title_left">
              <i 
                @click="handleOpeartion"
                class="el-icon-arrow-left icon"
              />
              <span @click="handleOpeartion">返回</span>
            </span>
            <div class="btn_wrap">
              <el-button
                size="mini"
                @click="handleDownloadChecked"
              >下载</el-button>
              <!-- <el-button
                type="text"
                size="mini"
                class="cancel"
                v-if="!syncBox"
                @click="manySync"
                >批量同步源数据
              </el-button> -->
              <el-button
                type="text"
                size="mini"
                class="cancel"
                v-if="typeActive === 1"
                @click="manySetVideoPosterizeTime"
                >视频抽帧
              </el-button>
              <el-button
                size="mini"
                @click="handleDelete"
              >删除</el-button>
            </div>
          </div>
          <MissionGroup
            ref="missionGroup"
            :typeActive="typeActive"
            :showTypeActive="showTypeActive"
            :nestId="nestId"
            :taskName="taskName"
            :isMissionGroupChoose="isMissionGroupChoose"
            :isShowSearch="isShowSearch"
            @handleTaskListClick="changeMission"
            @handleMissionGroupList="handleMissionGroupList"
            @videoType="changeVideoType"
          >
          </MissionGroup>
        </template>
      </div>
    </div>

    <div
      v-if="typeActive === 0"
      class="auto-right"
    >
      <div class="right-header">
        <div class="right-header-left">
          <div class="result-tab"
            v-for="(item, i) in showRightTypeList"
            :class="{ active: showRightTypeActive == i }"
            :key="i"
            @click="changeShowType(i)"
          >  
            {{ item.value }}
          </div> 
        </div>
        <div class="photo-operate" v-if="!syncBox">
          <el-button
            type="text"
            size="small"
            @click.stop="sync"
            v-if="mold == 0"
            >同步源数据</el-button
          >
          <template v-if="picList.length">
            <el-button
              type="text"
              size="small"
              @click.stop="download"
              >打包下载</el-button
            >
            <el-button
              type="text"
              size="small"
              @click.stop="chooseAll"
              v-if="chooseList.length < allPicList.length"
              >全选</el-button
            >
            <el-button
              type="text"
              size="small"
              @click.stop="cancelChoose"
              v-if="chooseList.length"
              >弃选</el-button
            >
            <el-button
              type="text"
              size="small"
              @click="download(1)"
              v-show="chooseList.length"
              >批量下载</el-button
            >
          </template>
          <el-button
            v-if="chooseList.length && isAuth"
            class="push"
            type="text"
            size="small"
            @click.stop="isShowPushAnalyse = true"
          >
            <img :src="require(`../../images/${$store.state.themes}/icon_push.svg`)" class="img">
            <!-- <span class="txt">推送分析</span> -->
          </el-button>
          <el-button
            type="text"
            size="small"
            class="delete"
            @click.stop="deletePhoto"
            v-if="chooseList.length"
            >删除</el-button
          >
        </div>
      </div>
      <template v-if="showRightTypeActive === 0">
        <div class="auto-right-content" v-show="typeActive == 0" v-cloak>
          <div class="auto-right-content-b">
            <div 
              class="result-pic" 
              v-for="(item, i) in picList" 
              :key="i" 
              :class="chooseList.map((item) => item.id).includes(item.id) ? 'choosed-pic' : ''"
              @mouseover="hoverItemId = item.id"
              @mouseleave="hoverItemId = -1"
            >
              <div
                v-if="chooseList.map((item) => item.id).includes(item.id) || hoverItemId == item.id"
                class="photo-check"
                @click="changeChoose(item, i)"
              >
                <img :src="chooseList.map((item) => item.id).includes(item.id) ? require(`../../images/${$store.state.themes}/icon_checked.svg`) : require('../../images/icon_checked.svg')" />
              </div>
              <img
                @click="showAllPic(i)"
                class="photo"
                alt=""
                :src="pic + item.thumbnailUrl"
              />
                <!-- src="../../../../login/images/bg.png" -->
              <div class="result-pic-t">
                <span class="left" :title="item.name">{{ item.name }}</span>
                <span class="right">
                  <img
                    src="./images/bianji.png"
                    :alt="item.name"
                    @click="changePhotoName(item)"
                  />
                  <el-dropdown
                    trigger="click"
                    @command="
                      (command) => {
                        handleShowMoreOpeartion(command, item, i);
                      }
                    "
                  >
                    <i class="el-icon-more"></i>
                    <el-dropdown-menu slot="dropdown">
                      <el-dropdown-item
                        command="showProperty"
                      >属性</el-dropdown-item>
                    </el-dropdown-menu>
                  </el-dropdown>
                </span>
              </div>
            </div>
            <div class="result-pic" style="height:0"></div>
            <div class="result-pic" style="height:0"></div>
            <div class="result-pic" style="height:0"></div>
            <div class="result-pic" style="height:0"></div>
          </div>
          <pages
            :totolPage="totalPage_r"
            @handleChange="handleChanges"
            :totalCount="totalCount_r"
          ></pages>
        </div>
        <DataSynchronization
          v-if="syncBox"
          :syncData="syncData"
          @onstop="stopProgress"
        ></DataSynchronization>
        <!-- <div class="sync-box" v-if="syncBox">
          <div class="tip-text" v-if="!readyto">
            正在同步数据 {{ current }}/{{ total }}
            <span>{{ progress.toFixed(2) }}%</span>
          </div>
          <div class="progress" v-if="!readyto">
            <el-progress
              :percentage="progress"
              :show-text="false"
              :color="progressColor"
            ></el-progress>
            <div class="button">
              <el-button type="danger" @click="stopProgress">取消同步</el-button>
            </div>
          </div>
          <div class="tip-text" v-if="readyto">即将开始同步数据</div>
        </div> -->
      </template>
      <div class="earth-container" v-if="showRightTypeActive === 1">
        <Earth
          ref="earth"
          :typeActive="typeActive"
          :haveLayer="showRightTypeActive === 1"
          :layerConfig="layerConfig"
          @viewer="cesiumStatus"
          @handle-layer-operation="handleLayerOperation"
        >
        </Earth>
      </div>
    </div>
    <!-- 气体数据 -->
    <GasDisplay
      v-if="typeActive == 7"
      ref="gasDisplay"
      :typeActive="typeActive"
      :zipName="zipName"
      @handle-upload-success="getResultList"
    ></GasDisplay>
    <!-- 视频展示 -->
    <VideoDisplay
      v-if="typeActive == 1"
      :typeActive="typeActive"
      :liveType="liveType"
      :typeValue="typeValue"
      :aircraftInfo="aircraftInfo"
      :nestInfo="nestInfos"
      :nestDroneInfo="nestDroneInfo"
      :concat="concat"
      :haveUploadBtn="false"
      :haveDroneInfo="true"
      :videoSrtData="currentVideo"
      :videoData="currentVideo"
      :currentMissionRecord="currentMissionRecordData"
      :curTag="{name: currentMissionRecordData.tagName, id: currentMissionRecordData.tagId}"
      :curMissionName="currentMissionRecordData.taskName"
      :mold="mold"
      :videoList="videoList"
      @onTimeUpdate="onPlayerTimeupdate"
      @handleFullscreen="viewFullScreen"
      @handle-video-download="downloadVideo"
      @sync="sync"
      @showProperty="showProperty"
      @changeHDVideo="changeHDVideo"
    ></VideoDisplay>

    <!-- 上传弹框 -->
    <UploadDialog
      :visible="showUpload"
      :uploadUrl="uploadUrl"
      :uploadInfo="uploadInfo"
      @close="closeUploadDialog"
    >
      <span slot="dialog-title">成果上传</span>
    </UploadDialog>
    <!-- 输入弹框 -->
    <InputDialog
      :visible="showInput"
      placeholder="请输入"
      defaultInfo="新建记录"
      @close="closeInputDialog"
    >
      <span slot="dialog-title">请输入记录名称</span>
    </InputDialog>
    <el-dialog
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      width="30%"
      class="stopModel"
    >
      <div class="modal-input-box">
        <span class="layer-title">图片名称：</span>
        <el-input placeholder="请输入图片名称：" v-model="picName" class="input"></el-input>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="updateName">保 存</el-button>
      </span>
    </el-dialog>
    <!-- 查看图片 -->
    <div id="images" v-viewer="{url: 'data-src'}" v-show="false">
      <img
        v-for="(item, index) in showBigImgList"
        :key="index"
        :src="item.thumbnailUrl"
        :data-src="item.photoUrl"
        alt=""
      />
    </div>
    <PushAnalyse
      v-if="isShowPushAnalyse"
      :isShowPushAnalyse.sync="isShowPushAnalyse"
      :nestId="nestId"
      :chooseList="chooseList"
      :tagId="currentMissionRecordData.tagId"
      :typeActive="typeActive"
    >
    </PushAnalyse>
    <ShowProperty
      v-if="isShowProperty"
      :isShowProperty.sync="isShowProperty"
      :curTaskData="currentShowPropertyData"
      :typeActive="typeActive"
      :currentMissionRecord="currentMissionRecordData"
      :isAuto="true"
    >
    </ShowProperty>
    <!-- 设置视频推帧 -->
    <SetVideoPosterizeTime
      v-if="isManySetVideoPosterizeTime"
      :videoList="posterizeTimeVideoList"
      :isShowSetVideoPosterizeTime.sync="isManySetVideoPosterizeTime"
    >
    </SetVideoPosterizeTime>
  </div>
</template>

<script>
import NestList from "@/components/nest-list";
import MisstionListHeader from "./components/misstion-list-header";
import MisstionList from "./components/misstion-list";
import MisstionCheckboxDelHeader from "./components/misstion-checkbox-del-header";
import MisstionCheckboxManyHeader from "./components/misstion-checkbox-many-header";
import MisstionCheckbox from "./components/misstion-checkbox";
import pages from "@/components/page/index";
import UploadDialog from "@/components/dialog/upload";
import InputDialog from "@/components/dialog/input";
import NestDroneInfo from "@/components/common-live/components/nest-drone-info-task-progress";
import PushAnalyse from "../pushAnalyse";
import Earth from "../../../../air-plan/components/earth-center"
import MissionGroup from "./components/autoMissionGroup";
import VideoDisplay from '../upload/components/videoDisplay.vue';
import GasDisplay from '../upload/components/gasDisplay.vue'
import ShowProperty from "../showProperty";
import DataSynchronization from '@/components/dataSynchronization';
import {videoTypeList} from "../../../config"

function debounce(func, wait) {
  let timeout;
  return function () {
    let context = this;
    let args = arguments;
    if (timeout) clearTimeout(timeout);

    timeout = setTimeout(() => {
      func.apply(context, args);
    }, wait);
  };
}
const aircraftAry = [
  { name: "图传信号", key: "ptSignal" },
  { name: "遥控信号", key: "rcSignal" },
  { name: "电量", key: "batteryLevels" },
  { name: "卫星数量", key: "satelliteCount" },
  { name: "RTK状态", key: "rtkState" },
  { name: "RTK卫星数量", key: "rtkSatelliteCount" },
  { name: "云台角度", key: "aircraftPitch", unit: "°" },
  { name: "飞机朝向", key: "aircraftHeadDirection", unit: "°" },
  { name: "水平速度", key: "aircraftHSpeed", unit: "m/s" },
  { name: "垂直速度", key: "aircraftVSpeed", unit: "m/s" },
  { name: "高度", key: "aircraftAltitude", unit: "m" },
  { name: "距离", key: "distance", unit: "m" }
];

export default {
  props: {
    typeActive: {
      type: Number,
      default: 0
    }
  },
  components: {
    pages,
    NestList,
    MisstionListHeader,
    MisstionCheckboxDelHeader,
    MisstionList,
    MisstionCheckbox,
    UploadDialog,
    InputDialog,
    NestDroneInfo,
    PushAnalyse,
    MisstionCheckboxManyHeader,
    Earth,
    MissionGroup,
    VideoDisplay,
    GasDisplay,
    ShowProperty,
    SetVideoPosterizeTime: () => import("../videoPosterizeTime/setVideoPosterizeTime"),
    DataSynchronization,
  },
  data() {
    return {
      mold: 0,
      showUpload: false,
      uploadUrl: `${this.baseUrl}/missionPhoto/result/appUploadPhoto`, //成果上传接口
      uploadInfo: {
        recordId: null, //架次记录id
        unitId: null, //单位id
      },
      showInput: false,
      picName: "",
      taskName: "",
      checkList: [],
      isCleanChecked: false,
      isDeleteMisstion: false,
      isManySync: false,
      dialogVisible: false,
      taskCurrentPage: 1,
      pic: `http://${this.wsBaseUrl}`,
      videoUrls: `http://${this.wsBaseUrl}`,
      currPages: 1,
      showRightTypeActive: 0,

      readyto: false,
      total: 0,
      current: 0,
      progress: 0,

      serverCurrent: 0, // 数据同步-平台
      serverTotal: 0,
      serverRemainTime: 0,
      serverCurrentSize: 0,
      serverTotalSize: 0,
      serverProgress: 0,
      cpsCurrent: 0, // 数据同步-基站
      cpsTotal: 0,
      cpsRemainTime: 0,
      cpsCurrentSize: 0,
      cpsTotalSize: 0,
      cpsProgress: 0,

      missionRecordsId: "",
      nestId: null,
      videoList: [],
      searchText: "",
      // photoSyn: false,
      nestInfos: null,
      syncBox: false, //数据同步百分比
      showbtn: true,
      misstionList: null,
      isShowSearch: false,
      postId: null,
      taskTotalPage: 1,
      picList: [],
      showBigImgList: [],
      currentMissionRecordData: {},  // 当前任务列表选中的架次
      activeIndex: 0,
      taskTotalCount: 1,
      totalPage_r: 1,
      airLineId: null,
      totalCount_r: 1,
      showRightTypeList: [
        {
          key: 0,
          value: "缩图展示",
          index: 0,
        },
        {
          key: 0,
          value: "地图展示",
          index: 1,
        },
      ],
      showTypeActive: "时间排序", // 当前任务展示的形式
      nestOrAppId: -1, // 首页跳到该页面的机巢或者移动终端的id
      nestOrAppName: "", // 首页跳到该页面的机巢或者移动终端的activeName
      // isFullScreen: false, // 是否全屏
      nestDroneInfo: {
        // 基站、无人机信息详情
        nestInfo: {},
        droneInfo: {},
      },
      chooseList: [],  // 批量已选的列表
      concat: {},
      liveType: "normal",
      typeValue: -1,
      videoDateList:[],
      nestTypeList:new Map()
        .set( 0, 'normal')
        .set( 1, 'mini')
        .set( 2, 'm300')
        .set( 3, 'simple')
        .set( 4, 'normal')
        .set( 5, 'mini'),
      isShowLayerManage: false, // 是否显示地图配置
      loadTimer:null,
      isShowPushAnalyse: false,  // 是否展开推送分析
      progressColor: this.$store.state.themes == 'blue' ? "#1CC1FF" : "#10FFF2",
      isMissionGroupChoose: false,  // 任务分组是否批量操作
      isShowProperty: false,  // 显示属性
      currentShowPropertyData: {}, // 当前展示属性的数据
      aircraftInfo:[], // 移动终端视频日志
      isManySetVideoPosterizeTime: false, // 是否展示批量视频抽帧
      posterizeTimeVideoList: [],  // 进行批量抽帧的视频列表
      currentVideo: {},  // 当前显示的视频
      hoverItemId: -1,  // 当前hover的照片
      allPicList: [], // 所有照片列表
      videoTypeList: videoTypeList,  // 自动巡检视频列表
      hasOneSmart:false,
      syncMessage: '',
    };
  },
  computed:{
    isAuth(){
      // 菜单只能用url来判断
      return JSON.parse(localStorage.getItem("auth")).some((item) => item.url === "abnormal-find")
    },
    layerConfig() {
      return {
        styleObj: {
          right: this.isShowLayerManage ? '3.1rem' : '.15rem',
          bottom: '.15rem',
        },
        layerOperationConfigType: 'live',
        alpha: true
      }
    },
    zipName() {
      return `${this.nestInfos && this.nestInfos.nestName || ''}_${this.currentMissionRecordData.name || ''}_${this.currentMissionRecordData.startTime || ''}_气体检测报告`
    },
    syncData() {
      return {
        message: this.syncMessage,
        cps: {
          show: this.syncBox,
          currentSize: this.cpsCurrentSize,
          totalSize: this.cpsTotalSize,
          progress: this.cpsProgress,
          currentNum: this.cpsCurrent,
          totalNum: this.cpsTotal,
          remainTime: this.cpsRemainTime,
        },
        server: {
          show: this.syncBox,
          currentSize: this.serverCurrentSize,
          totalSize: this.serverTotalSize,
          progress: this.serverProgress,
          currentNum: this.serverCurrent,
          totalNum: this.serverTotal,
          remainTime: this.serverRemainTime,
        }
      }   
    },
  },
  created() {
    if (this.$route.query.id) {
      this.nestOrAppId = Number(this.$route.query.id);
      this.nestOrAppName = this.$route.query.nestOrAppName;
    } else {
      this.nestOrAppId = -1;
      this.nestOrAppName = "";
    }
    // document.addEventListener("fullscreenchange", () => {
    //   this.isFullScreen = !this.isFullScreen;
    // });
    // document.addEventListener("mozfullscreenchange", () => {
    //   this.isFullScreen = !this.isFullScreen;
    // });
    // document.addEventListener("webkitfullscreenchange", () => {
    //   this.isFullScreen = !this.isFullScreen;
    // });
    // document.addEventListener("msfullscreenchange", () => {
    //   this.isFullScreen = !this.isFullScreen;
    // });
    this.currentSyncId = -1
    this.currentSyncCheckedList = []
    this.HDVideoList = []   // 高清的视频列表
    this.screencapVideoList = []   // 录像的视频列表
  },
  destroyed() {
    if (this.websock) {
      this.websock.close();
      this.websocketclose(); // 离开路由之后断开websocket连接
    }
  },
  watch: {
    typeActive(newVal){
      if(this.mold == 0){
        this.getStationMisstionList();
      }else{
        this.getDroneMissionList();
      }
    },
    currentMissionRecordData(newVal) {
      this.$emit("currentMissionRecordData", newVal)
    },
    showTypeActive(newVal) {
      if(newVal === '时间排序') {
        let v = this.mold === 0 ? "station" : "drone"
        this.getNestItem(this.nestId, null, v, this.nestInfos)
      }
    }
  },
  methods: {
    //  只有一台设备的时候隐藏设备列表
    handleHasOneSmart(){
      this.hasOneSmart = true
    },
    // 改变高清视频的显示
    changeHDVideo(videoData) {
      this.currentVideo = videoData
    },
    // 改变视频类型
    changeVideoType(val, index, missionGroupRecords) {
      if(this.showTypeActive === "时间排序") {
        this.$set(this.misstionList, index, {
          ...this.misstionList[index],
          videoType: val
        })
        if(this.misstionList[index].id === this.currentMissionRecordData.id) {
          this.currentMissionRecordData = this.misstionList[index]
        }
      } else {
        this.currentMissionRecordData = missionGroupRecords
      }
      if(val === "高清") {
        this.currentVideo = this.HDVideoList.length ? this.HDVideoList[0] : {}
      } else {
        this.currentVideo = this.screencapVideoList.length ? this.screencapVideoList[0] : {}
      }
    },
    // 批量视频抽帧
    async manySetVideoPosterizeTime() {
      let chooseList = this.showTypeActive === "时间排序" ? this.checkList : this.$refs.missionGroup.chooseRecordList
      if(!chooseList.length) {
        this.$message.warning("请选择架次", 2000);
        return
      }
      const allQuery = [];
      chooseList.forEach((id)=>{
        allQuery.push(this.getVideoList(id));
      })
      this.posterizeTimeVideoList = []
      // 等待所有接口返回
      await Promise.all(allQuery).then(res => {
        if(res.length) {
          res.forEach(resItem => {
            this.posterizeTimeVideoList = this.posterizeTimeVideoList.concat(resItem.list)
          });
          if(this.posterizeTimeVideoList.length) {
            this.isManySetVideoPosterizeTime = true
          } else {
            this.$message.warning("所选的架次没有视频可以进行抽帧", 2000);
          }
        } else {
          this.posterizeTimeVideoList = []
        }
      });
    },
    // 属性
    handleShowMoreOpeartion(methodName, item) {
      this[methodName](item);
    },
    // 展示属性
    showProperty(data) {
      this.isShowProperty = true
      this.currentShowPropertyData = data
    },
    // cesium加载状态
    cesiumStatus(value){ 
      if(value){
        this.loadTimer = setTimeout(()=>{
          let list = this.typeActive === 0 ? this.picList : this.videoList
          this.$refs.earth.toggleProblemPhoto(list)
        },500)
      } else {
        clearTimeout(this.loadTimer)
      }
    },
    handleLayerOperation(params) {
      const { type, data } = params;
      if (type == 'showLayerManage') {
        this.isShowLayerManage = data.isShowLayerManage;
      }
    },
    // 批量操作选择
    changeChoose(item, index) { 
      this.hoverItemId = item.id
      this.chooseList =
        this.chooseList.length &&
        this.chooseList.map(cItem => cItem.id).includes(item.id)
          ? this.chooseList.filter(cItem => cItem.id !== item.id)
          : this.chooseList.concat({ ...item });
    },
    // 删除照片
    deletePhoto(){
      this.$confirm("此操作将会永久删除所选照片，确认删除吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.$post("/dataCenter/delData", {
          dataType: this.typeActive,
          ids: this.chooseList.map((item)=>{ return item.id })
        }).then((res) => {
          if (res.code == 20000) {
            this.$message({
              type: "success",
              message: "删除成功",
            });
            this.getResultList(this.typeActive)
            this.cancelChoose()
          } else {
            this.$message({
              type: "warning",
              message: `${res.msg}`,
            });
          }
        }).catch((err)=>{
          console.log(err)
        })
      });
    },
    // 获取所有照片列表
    getAllPicList() {
      this.$get('/missionPhoto/getAllPhotoByRecordsId', {
        missionRecordsId: this.currentMissionRecordData.missionRecordsId
      }).then(res => {
        if (res.code == 20000) {
          this.allPicList = res.param.list
        } else {
          this.$message.error(res.msg, 2000);
          this.allPicList = []
        }
      })
    },
    // 全选
    chooseAll(){
      // 选中所有的照片，不只是选中当前页的照片
      this.chooseList = this.allPicList
    },
    // 取消选择
    cancelChoose(){
      this.chooseList = []
    },
    // 获取视频日志信息
    async getVideoDate(){    
      this.videoDateList = []
      if(this.mold == 1){
        await this.$get(`/missionRecords/list/app/air/msg/${this.missionRecordsId}`).then(res =>{
          if(res.code == 20000){
            this.videoDateList = res.param.logs || []
            if(this.videoDateList.length){
              this.getAppLogs(JSON.parse(this.videoDateList[0].msg))
            }else{
              this.aircraftInfo = []
            }
          }else{
            this.aircraftInfo = []
            this.$message.error(res.msg,3)
          }
        })
        return
      }
      await this.$get(`missionRecords/list/nest/drone/logs/${this.missionRecordsId}`).then(res=>{
      // await this.$get(`missionRecords/list/nest/drone/logs/1`).then(res=>{
        if(res.code == 20000){
          this.videoDateList = res.param.logs || []
          if(this.videoDateList.length){
            this.liveType = this.nestTypeList.get(this.videoDateList[0].nestType)

            let { aircraftMsg,connectState,nestMsg,droneMemoryPercentage,cpsMemoryPercentage } = this.videoDateList[0].msg
            this.nestDroneInfo.nestInfo = nestMsg || {}
            this.nestDroneInfo.droneInfo = aircraftMsg || {}
            this.concat = connectState || {}
            this.concat.droneMemoryPercentage = droneMemoryPercentage || 0
            this.concat.cpsMemoryPercentage = cpsMemoryPercentage || 0
          }else{
            this.nestDroneInfo.nestInfo = {}
            this.nestDroneInfo.droneInfo = {}
            this.concat = {}
            this.concat.droneMemoryPercentage = 0
            this.concat.cpsMemoryPercentage = 0
          }
        }else{
          this.$message.error(res.msg,3)
        }
      })
    },
    // 获取当前视频时间
    onPlayerTimeupdate(e) {
      if(!this.videoDateList.length) return
      // mold == 1 是移动终端
      // console.log(e.cache_.currentTime);
      if(parseInt(e.target.currentTime) > this.videoDateList.length){
        let index = this.videoDateList.length - 1
        if(this.mold == 1){
          this.getAppLogs(JSON.parse(this.videoDateList[index].msg))
          return
        }
        let { aircraftMsg,connectState,nestMsg,droneMemoryPercentage,cpsMemoryPercentage } = this.videoDateList[index].msg
        this.nestDroneInfo.nestInfo = nestMsg || {}
        this.nestDroneInfo.droneInfo = aircraftMsg || {}
        this.concat = connectState || {}
        this.concat.droneMemoryPercentage = droneMemoryPercentage || 0
        this.concat.cpsMemoryPercentage = cpsMemoryPercentage || 0
      }else{
        let index = parseInt(e.target.currentTime)
        if(this.mold == 1){
          this.getAppLogs(JSON.parse(this.videoDateList[index].msg))
          return
        }
        let { aircraftMsg,connectState,nestMsg,droneMemoryPercentage,cpsMemoryPercentage } = this.videoDateList[index].msg
        this.nestDroneInfo.nestInfo = nestMsg || {}
        this.nestDroneInfo.droneInfo = aircraftMsg || {}
        this.concat = connectState || {}
        this.concat.droneMemoryPercentage = droneMemoryPercentage || 0
        this.concat.cpsMemoryPercentage = cpsMemoryPercentage || 0
      }
    },
    // 移动终端日志信息
    getAppLogs(log){
      this.aircraftInfo = aircraftAry.map(item => {
        return {
          ...item,
          name: item.name,
          value:
            item.key === "aircraftAltitude" ||
            item.key === "distance" ||
            item.key === "aircraftHSpeed" ||
            item.key === "aircraftVSpeed"
              ? log[item.key].toFixed(1)
              : log[item.key]
        };
      });
    },
    // 全屏
    async viewFullScreen(type) {
      if(!this.videoDateList.length){
        await this.getVideoDate()
      }
      // event.stopPropagation();
      // event.preventDefault();
      // let el = event.path[1];
      // if (this.isFullScreen) {
      //   if (document.exitFullscreen) {
      //     document.exitFullscreen();
      //     // this.isFullScreen = false;
      //   } else if (document.msExitFullscreen) {
      //     document.msExitFullscreen();
      //     // this.isFullScreen = false;
      //   } else if (document.mozCancelFullScreen) {
      //     document.mozCancelFullScreen();
      //     // this.isFullScreen = false;
      //   } else if (document.webkitExitFullscreen) {
      //     document.webkitExitFullscreen();
      //     // this.isFullScreen = false;
      //   }
      // } else {
      //   if (el.requestFullscreen) {
      //     el.requestFullscreen();
      //     // this.isFullScreen = true;
      //   } else if (el.mozRequestFullScreen) {
      //     el.mozRequestFullScreen();
      //     // this.isFullScreen = true;
      //   } else if (el.msRequestFullscreen) {
      //     el.msRequestFullscreen();
      //     // this.isFullScreen = true;
      //   } else if (el.webkitRequestFullscreen) {
      //     el.webkitRequestFullScreen();
      //     // this.isFullScreen = true;
      //   }
      // }
    },
    //双击放大查看原图
    showAllPic(i) {
      this.showBigImgList = []
      this.picList.forEach((item) => {
        this.showBigImgList.push({
          id: this.picList.id,
          photoUrl: this.pic + item.photoUrl,
          thumbnailUrl: this.pic + item.thumbnailUrl,
        });
      });
      const viewer = this.$el.querySelector("#images").$viewer;
      viewer.index = i;
      viewer.show();
    },
    // 阻止默认事件和冒泡
    // stopPropagationAndPreventDefault(){
    //     event.stopPropagation();
    //     event.preventDefault();
    // },
    stopProgress() {
      this.$get("missionPhoto/result/stopGetMedia", {
        nestUuid: this.nestInfos.uuid,
        missionRecordId: this.currentSyncId,
      }).then((res) => {
        if (res.code == 20000) {
          this.syncBox = false;
          this.websock && this.websock.close()
          this.$message(
            {
              type: "success",
              message: `取消同步批量任务成功`,
            },
            100
          );
        } else {
          this.syncBox = false;
          this.websock && this.websock.close()
          this.$message(
            {
              type: "warning",
              message: `${res.msg}`,
            },
            100
          );
        }
      });
    },
    // 获取视频类型初始值
    getVideoType(missionItemObj) {
      if(missionItemObj.gainVideo){
        return "录屏"
      } else if(missionItemObj.videoCount){
        // return this.videoTypeList[missionItemObj.videoCount - 1].label
        return "高清"
      } else {
        return ""
      }
    },
    getNestItem(id, a, v, nestInfos) {
      console.log('id, a, v, nestInfos: ', id, a, v, nestInfos);
      // this.$cancel()
      this.nestId = id;
      this.nestInfos = nestInfos;
      this.mold = v === "station" ? 0 : 1
      if(this.mold == 0){
        this.$get(`aircraft/get/aircraft/type/value/${this.nestId}`).then(res=>{
          if(res.code == 20000){
            this.typeValue = res.param.typeValue
          }
        })
      }
      this.picList = [];
      this.chooseList = [];
      this.allPicList = [];
      this.currentSyncCheckedList = []
      this.totalCount_r = 1
      this.totalPage_r = 1
      if(this.showTypeActive === "时间排序") {
        this.taskTotalPage = 1;
        this.taskTotalCount = 1;
        this.taskCurrentPage = 1;
        this.activeIndex = 0;
        this.checkList = [];
        this.isDeleteMisstion = false;
        this.$set(this.uploadInfo, "unitId", nestInfos.unitId);
        if(v === "station") {
          this.getStationMisstionList()
        } else {
          this.getDroneMissionList();
        }
      } else {
        this.$nextTick(()=> {
          this.$refs.missionGroup.getMissionGroupList()
        })
      }
    },
    handleShowDelete() {
      this.currentSyncCheckedList = [];
      if(this.showTypeActive === "时间排序") { 
        this.checkList = [];
        this.isDeleteMisstion = !this.isDeleteMisstion;
        this.activeIndex = this.isDeleteMisstion ? null : 0;
      } else {
        this.handleOpeartion()
      }
    },
    handleOpeartion(){
      this.isMissionGroupChoose = !this.isMissionGroupChoose
    },
    handleShowMany(){
      this.currentSyncCheckedList = [];
      if(this.showTypeActive === "时间排序") {
        this.checkList = [];
        this.isManySync = !this.isManySync
        this.activeIndex = this.isDeleteMisstion ? null : 0;
      } else {
        this.isMissionGroupChoose = !this.isMissionGroupChoose
      }
    },
    handleSelectedAll() {
      this.checkList = this.misstionList.map((item) => item.id);
    },
    handleCancel() {
      this.activeIndex = null;
      this.checkList = [];
      this.currentSyncCheckedList = []
    },
    async handleDelete() {
      let delList = this.showTypeActive === "时间排序" ? this.checkList : this.$refs.missionGroup.chooseRecordList
      if (!delList.length) {
        this.$message.error("请选择任务进行删除！");
        return;
      }
      this.$confirm("此操作将永久删除该任务, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(async () => {
        try {
          const res = await this.$post(
            "/missionRecords/batchDeleteMissionRecords",
            {
              missionRecordIds: delList,
            }
          );
          if (res.code === 20000) {
            this.$message.success("删除任务成功！");
            if(this.showTypeActive === "时间排序") {
              this.checkList = [];
              this.isDeleteMisstion = false;
              this.activeIndex = 0;
              this.taskTotalPage = 1;
              this.taskCurrentPage = 1;
              this.mold === 0
                ? this.getStationMisstionList()
                : this.getDroneMissionList();
            } else {
              this.$nextTick(()=> {
                this.$refs.missionGroup.getMissionGroupList()
              })
            }
          } else {
            this.$message.error(res.msg);
          }
        } catch (e) {
          this.$message.error("删除任务出错请重试！");
        }
      });
    },
    handleSearch: debounce(function (value) {
      this.taskName = value;
      if(this.showTypeActive === "时间排序") {
        this.taskCurrentPage = 1;
        this.mold === 0
          ? this.getStationMisstionList()
          : this.getDroneMissionList();
      } else {
        this.$nextTick(()=>{
          this.$refs.missionGroup.getMissionGroupList()
        })
      }
    }, 300),

    // 新建移动终端任务记录
    handelCreate() {
      this.showInput = true;
    },
    // 关闭输入弹框
    closeInputDialog(val) {
      this.showInput = val;
    },
    // 成果上传
    handelUpload() {
      this.showUpload = true;
    },
    // 关闭上传弹框
    closeUploadDialog(val) {
      this.showUpload = val;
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
      if (redata.topic == "UPLOAD_MEDIA_TO_SERVER") {
        if (redata.param.mediaState.currentState == "IDLE") {
          this.syncBox = false;
        } else {
          // if (
          //   (this.progress =
          //     redata.param.mediaState.uploadState.uploadProgress != "undefined")
          // ) {
          //   this.progress = 0;
          //   if (
          //     redata.param.mediaState.uploadState.uploadOverallProgress
          //       .current > 0
          //   ) {
          //     this.readyto = false;
          //     const { currentSize, totalSize } = redata.param.mediaState.uploadState.uploadProgress;
          //     this.progress = currentSize && totalSize ? (currentSize / totalSize).toFixed(2) * 100 : 0;
          //     this.current =
          //       redata.param.mediaState.uploadState.uploadOverallProgress.current;
          //     this.total =
          //       redata.param.mediaState.uploadState.uploadOverallProgress.total;
          //     this.syncBox = true;
          //     const { currentSize, totalSize } = redata.param.mediaState.uploadState.downloadProgress;
          //     this.currentSize = currentSize ? (currentSize / Math.pow(2, 20)).toFixed(2) : 0 ;
          //     this.totalSize = totalSize ? (totalSize / Math.pow(2, 20)).toFixed(2) : 0;
          //   } else {
          //     this.readyto = true;
          //   }
          // }
          this.syncBox = true;
          if (redata.param.mediaState.uploadState.uploadProgress) {
            this.showSyncServer = true;
            // console.log('UPLOAD_MEDIA_TO_SERVER', redata);
            const {
              current,
              total
            } = redata.param.mediaState.uploadState.uploadOverallProgress;
            const {
              currentSize,
              totalSize,
              remainTime,
            } = redata.param.mediaState.uploadState.uploadProgress;
  
            this.currentMissionRecordId = redata.param.missionRecordId;
  
            this.serverCurrent = current || 0;
            this.serverTotal = total || 0;
            this.serverRemainTime = remainTime || 0;
            this.serverCurrentSize = currentSize ? (currentSize / Math.pow(2, 20)).toFixed(2) : 0;
            this.serverTotalSize = totalSize ? (totalSize / Math.pow(2, 20)).toFixed(2) : 0;
            this.serverProgress = currentSize ? (currentSize / totalSize).toFixed(2) * 100 : 0;
          }
          if (redata.param.mediaState.downloadState.downloadProgress) {
            this.showSyncCps = true;
            // console.log('UPLOAD_MEDIA_TO_CPS', redata);
            const {
              current,
              total
            } = redata.param.mediaState.downloadState.downloadOverallProgress;
            const {
              currentSize,
              totalSize,
              remainTime,
            } = redata.param.mediaState.downloadState.downloadProgress;

            this.currentMissionRecordId = redata.param.missionRecordId;

            this.cpsCurrent = current || 0;
            this.cpsTotal = total || 0;
            this.cpsRemainTime = remainTime || 0;
            this.cpsCurrentSize = currentSize ? (currentSize / Math.pow(2, 20)).toFixed(2) : 0;
            this.cpsTotalSize = totalSize ? (totalSize / Math.pow(2, 20)).toFixed(2) : 0;
            this.cpsProgress = currentSize ? (currentSize / totalSize).toFixed(2) * 100 : 0;
          }
          if(redata.param.mediaState.downloadState.stepProgress){
            this.syncMessage = redata.param.mediaState.downloadState.stepProgress.description
          }
        }
      }
      if (redata.topic == "UPLOAD_MEDIA_TO_SERVER_TIP") {
        if (redata.code == 20000) {
          this.$message(
            {
              type: "success",
              message: `本架次数据同步完成`,
            },
            100
          );
        } else {
          this.$message(
            {
              type: "warning",
              message: `${redata.msg}`,
            },
            100
          );
        }
        // 批量同步
        if(this.currentSyncCheckedList.length){
          this.checkManySync(()=>{
            if(this.missionRecordsId === this.currentSyncId){
              if (redata.code == 20000) {
                this.getStationMisstionList({
                  missionRecordsId: this.missionRecordsId,
                });
              } else {
                this.showbtn = true;
                if (!this.airLineId) {
                  this.airLineId =
                    this.misstionList[0] && this.misstionList[0].airLineId;
                }
              }
            }
          })
        } else {
          this.websock.close()
          if (redata.code == 20000) {
            this.syncBox = false;
            this.getStationMisstionList({
              missionRecordsId: this.missionRecordsId,
            });
          } else {
            this.syncBox = false;
            this.showbtn = true;
            // this.getStationMisstionList();
            if (!this.airLineId) {
              this.airLineId =
                this.misstionList[0] && this.misstionList[0].airLineId;
            }
            // this.getPicList(this.missionRecordsId, this.airLineId);
          }
        }
      }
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
        `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/4/${this.nestInfos.uuid}`
      );
      this.websock.onmessage = this.websocketonmessage;
      this.websock.onopen = this.websocketonopen;
      this.websock.onerror = this.websocketonerror;
      this.websock.onclose = this.websocketclose;
    },
    // createMyButton () {
    //   let Button = videojs.getComponent('Button')
    //   let myButton = videojs.extend(Button, {
    //     constructor: function (player, options) {
    //     Button.apply(this, arguments)
    //     this.addClass('fullscreen-enter')
    //     },
    //     handleClick: () => {
    //     // 绑定点击事件
    //     },
    //     buildCSSClass: function () {
    //     return 'vjs-icon-custombutton vjs-control vjs-button'
    //     }
    //   })
        
    //   //注册
    //   videojs.registerComponent('myButton', myButton)
        
    //   this.$nextTick(() => {
    //     // 添加到controlBar中
    //     this.$refs.videoPlayer.forEach((item) => {
    //       item.$refs.videoPlayer.player.getChild('controlBar').addChild('Button')
    //     })
    //   })
    // },
    // 批量下载
    handleDownloadChecked() {
      let downList = this.showTypeActive === "时间排序" ? this.checkList : this.$refs.missionGroup.chooseRecordList
      if (!downList.length) {
        this.$message({
          message: "请选择需要操作的项",
          type: "error",
          duration: 2000
        });
        return;
      }
      // 照片视频下载
      if (this.typeActive === 0 || this.typeActive === 1) {
        window.location.href =
          this.baseUrl +
          `/dataCenter/downloadByRecordIds?dataType=${
            this.typeActive
          }&missionRecordIds=${downList.join(",")}`;
      } else {
        downList.forEach((item) => {
          window.location.href =
            this.baseUrl +
            `/dataCenter/downloadData?dataType=${
              this.typeActive
            }&missionRecordId=${item}`;
        })
      }
    },
    // 改变展示方式
    changeShowType(i){
      this.showRightTypeActive = i
    },
    // 视频获取
    async getVideoList(recordId) {
      let missionRecordId = typeof(recordId) === 'number' ? recordId : this.missionRecordsId
      if(typeof(recordId) === 'number') {
        let res = await this.$get(`/missionVideo/result/getVideoPage`, {
          page: 1,
          limit: 15,
          missionRecordId,
        });
        return res.param.page
      } else {
        this.currPages = 1
        this.chooseList = []
        this.totalPage_r = 1;
        this.totalCount_r = 1;
        let res = await this.$get(`/missionVideo/result/getVideoPage`, {
          page: this.currPages,
          limit: 15,
          missionRecordId,
        });
        await this.getVideoDate()
        this.videoList = res.param.page.list;
        // 获取高清视频
        this.HDVideoList = res.param.page.list.filter(item => {
          return item.type !== 1
        })
        // 获取录像视频
        this.screencapVideoList = res.param.page.list.filter(item => {
          return item.type === 1
        })
        if(this.currentMissionRecordData.videoType === "录屏") {
          this.currentVideo = this.screencapVideoList.length ? this.screencapVideoList[0] : {}
        } else {
          this.currentVideo = this.HDVideoList.length ? this.HDVideoList[0] : {}
        }
        res.param.page.list.length && this.$refs.earth && this.cesiumStatus(1)
        this.totalPage_r = res.param.page.totalPage;
        this.totalCount_r = res.param.page.totalCount;
      }
    },
    // 单个同步源数据
    async sync() {
      this.currentSyncCheckedList = []
      this.currentSyncId = this.missionRecordsId
      let res = await this.$post(
        `/missionPhoto/result/getPhoto?recordId=${this.missionRecordsId}`
      );
      if (res.code == 20000) {
        this.showbtn = false;
        this.$message({
          type: "success",
          message: `${res.msg}`,
        });
        this.initWebSocket();
      } else {
        this.$message({
          type: "warning",
          message: `${res.msg}`,
        });
      }
    },
    //批量同步源数据
    async manySync(id) {
      // 批量同步(下一个)
      if(typeof(id) === 'number'){
        this.$post(`/missionPhoto/result/getPhoto?recordId=${id}`).then((res)=>{
          if (res.code == 20000) {
            this.showbtn = false;
            this.$message({
              type: "success",
              message: `${res.msg}`,
            });
            !this.websock && this.initWebSocket()
          } else {
            this.$message({
              type: "warning",
              message: `${res.msg}`,
            });
            this.checkManySync()
          }
        })
      } else {   // 首个同步
        let checkedList = this.showTypeActive === "时间排序" ? this.checkList : this.$refs.missionGroup.chooseRecordList
        if(checkedList.length){
          this.$confirm(("确定要同步数据吗?", `已选择了${checkedList.length}个任务，确定要把这些任务进行数据同步吗？`), {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning",
            customClass:"aiConfirm"
          }).then(() => {
            // this.isManySync = false
            this.currentSyncCheckedList = [...checkedList]
            this.currentSyncId = this.currentSyncCheckedList[0]
            this.$post(`/missionPhoto/result/getPhoto?recordId=${this.currentSyncCheckedList[0]}`).then((res)=>{
              if (res.code == 20000) {
                this.showbtn = false;
                this.$message({
                  type: "success",
                  message: `${res.msg}`,
                });
                this.initWebSocket();
              } else {
                this.$message({
                  type: "warning",
                  message: `${res.msg}`,
                });
                this.checkManySync()
              }
            })
          });
        } else {
          this.$message({
            type: "warning",
            message: "请选择任务",
          });
        }
      }
    },
    // 批量同步检查是否需要同步下一个
    checkManySync(callback){
      let index = this.currentSyncCheckedList.indexOf(this.currentSyncId)
      if(index < this.currentSyncCheckedList.length - 1){
        setTimeout(()=>{
          this.currentSyncId = this.currentSyncCheckedList[index + 1]
          this.manySync(this.currentSyncId)
        },1000)
      } else {
        this.syncBox = false;
        this.websock && this.websock.close()
      }
      typeof(callback) === "function" && callback()
    },
    changePhotoName(item) {
      this.dialogVisible = true;
      this.picName = item.name;
      this.postId = item.id;
    },
    updateName() {
      if (this.typeActive == 0) {
        this.$get("missionPhoto/result/update/photo/name", {
          id: this.postId,
          photoName: this.picName,
        }).then((res) => {
          if (res.code == 20000) {
            this.$message({
              type: "success",
              message: `${res.msg}`,
            });
            this.getPicList(this.missionRecordsId, this.airLineId);
            this.getAllPicList()
          } else {
            this.$message({
              type: "warning",
              message: `${res.msg}`,
            });
          }
          this.dialogVisible = false;
        });
      } else {
        this.$get("missionVideo/result/update/video/name", {
          id: this.postId,
          videoName: this.picName,
        }).then((res) => {
          if (res.code == 20000) {
            this.$message({
              type: "success",
              message: `${res.msg}`,
            });
            this.getPicList(this.missionRecordsId, this.airLineId);
          } else {
            this.$message({
              type: "warning",
              message: `${res.msg}`,
            });
          }
          this.dialogVisible = false;
        });
      }
    },
    async download(type) {
      if(type === 1 && this.chooseList.length < this.allPicList.length){
        if(!this.chooseList.length){
          this.$message({
            message: "请选择需要操作的项",
            type: "error",
            duration: 2000,
          });
          return
        }
        let idList = this.chooseList.map((item) => {
          return item.id
        })
        const sliceNum = 100
        for(let i = 0; i < idList.length / sliceNum; i++) {
          let finalIdListItem = idList.slice(i * sliceNum, i * sliceNum + sliceNum)
          // setTimeout(() => {
          //   window.open = this.baseUrl + `/missionPhoto/result/downloadPic?isAll=false&missionRecordsId=${this.missionRecordsId}&ids=${finalIdListItem.join(',')}`
          // },500)
          setTimeout(()=>{
            const iframe = document.createElement("iframe");
            iframe.style.display = "none"; // 防止影响页面
            iframe.style.height = 0; // 防止影响页面
            iframe.src = localStorage.getItem('photoPrefix') + `/missionPhoto/result/downloadPic?isApp=true&isAll=false&missionRecordsId=${this.missionRecordsId}&ids=${finalIdListItem.join(',')}`
            console.log("下载图片url:", this.baseUrl + `/missionPhoto/result/downloadPic?isApp=true&isAll=true&missionRecordsId=${this.missionRecordsId}`);
            document.body.appendChild(iframe); // 这一行必须，iframe挂在到dom树上才会发请求
            // 不能马上将iframe进行删除，否者会出现马上取消的情况
            setTimeout(()=>{
              iframe.remove();
            }, 5 * 60 * 1000)
          }, 500)
        }
        // window.location.href = this.baseUrl + `/missionPhoto/result/downloadPic?isAll=false&missionRecordsId=${this.missionRecordsId}&ids=${idList.join(',')}`
      } else {
        window.location.href = this.baseUrl + `/missionPhoto/result/downloadPic?isApp=true&isAll=true&missionRecordsId=${this.missionRecordsId}`;
        console.log("下载图片url:", this.baseUrl + `/missionPhoto/result/downloadPic?isApp=true&isAll=true&missionRecordsId=${this.missionRecordsId}`);
      }
    },
    async downloadVideo() {
        window.location.href = this.baseUrl + `/missionVideo/result/downloadVideo?isAll=true&missionRecordsId=${this.missionRecordsId}`;
    },
    // 监听分组列表变化
    handleMissionGroupList(groupList) {
      if(!groupList.length) {
        this.totalPage_r = 1;
        this.totalCount_r = 1
      } 
    },
    // 改变任务
    changeMission(i, item) {
      // this.$cancel()
      this.totalPage_r = 1;
      this.totalCount_r = 1;
      this.currentMissionRecordData = item;
      this.currentMissionRecordData.missionRecordsId = item.id;
      if (item.dataStatus == 2) {
        this.showbtn = false;
      } else {
        this.showbtn = true;
      }
      if(this.$refs.videoDisplay) {
        this.$refs.videoDisplay.isShowPosterizePhoto = false
      }
      this.activeIndex = i;
      this.missionRecordsId = item.id;
      this.airLineId = item.airLineId;
      // this.videoList = [];
      this.picList = [];
      this.currPages = 1
      this.chooseList = []
      this.getResultList(this.typeActive)
      this.$emit('handle-change-mission', item);

    },
    search() {
      this.isShowSearch = !this.isShowSearch;
    },
    handleChange(i) {
      this.activeIndex = this.isDeleteMisstion ? null : 0;
      this.taskCurrentPage = i;
      this.mold === 0
        ? this.getStationMisstionList()
        : this.getDroneMissionList();
    },
    handleChanges(i) {
      this.currPages = i;
      this.getPicList(this.missionRecordsId, this.airLineId);
    },
    // 获取成果列表
    getResultList(key){
      switch (key) {
        case 0:
          this.getPicList(this.missionRecordsId, this.airLineId);
          this.getAllPicList()
          break
        case 1:
          this.getVideoList();
          break
        case 7:
        this.$refs.gasDisplay && this.$refs.gasDisplay.getAirData(this.missionRecordsId);
      }
    },
    //基站任务列表获取
    async getStationMisstionList({ missionRecordsId } = {}) {
      try {
        const {
          param: {
            page: { list, totalPage, totalCount, currPage: taskCurrentPage },
          },
        } = await this.$post("/mission/result/listByNest", {
          dataType: this.typeActive,
          taskName: this.taskName,
          nestId: this.nestId,
          pageNo: this.taskCurrentPage,
          pageSize: 10,
        });
        this.misstionList = list.map((item) => {
          return {
            ...item,
            videoType: this.getVideoType(item)
          }
        })

        this.taskCurrentPage = taskCurrentPage;
        // 总页码
        this.taskTotalPage = totalPage;
        // 总条数
        this.taskTotalCount = totalCount;
        
        if (missionRecordsId) {
          const missionRecord = list.find((item) => item.id === missionRecordsId);
          this.missionRecordsId = missionRecordsId;
          this.currentMissionRecordData = missionRecord;
          this.currentMissionRecordData.missionRecordsId = missionRecord.id;
          this.airLineId = missionRecord.airLineId;
          this.getResultList(this.typeActive)
        } else {
          if (this.misstionList.length) {
            const firstData = this.misstionList[0];
            this.missionRecordsId = firstData.id;
            this.currentMissionRecordData = firstData;
            this.currentMissionRecordData.missionRecordsId = firstData.id;
            this.airLineId = firstData.airLineId;
            this.getResultList(this.typeActive)
          } else {
            this.missionRecordsId = undefined;
            this.currentMissionRecordData = {};
          }
        }
        if (this.currentMissionRecordData.dataStatus == 2) {
          this.showbtn = false;
        } else {
          this.showbtn = true;
        }
        //  同步按钮常显，变量暂时不使用了
        // if (this.currentMissionRecordData.photoCount == 0) {
        //   this.photoSyn = false;
        // } else {
        //   this.photoSyn = true;
        // }
      } catch (e) {
        console.log(e);
        this.$message.error("获取基站列表错误，请刷新页面重试！");
      }
    },
    // 移动终端
    async getDroneMissionList() {
      try {
        const res = await this.$post(
          `/missionPhoto/result/app/mission/record/page/${
            this.taskCurrentPage
          }/${8}`,
          {
            appId: this.nestId,
            taskName: this.taskName,
          }
        );
        if (res.code === 20000) {
          this.misstionList = res.param.page.list.map((item) => {
            return {
              ...item,
              videoType: this.getVideoType(item)
            }
          })
          this.taskTotalPage = res.param.page.totalPage;
          this.taskTotalCount = res.param.page.totalCount;
          if(this.misstionList.length) {
            const firstData = this.misstionList.length
              ? this.misstionList[0]
              : {};
            this.missionRecordsId = firstData.id;
            this.currentMissionRecordData = firstData;
            this.currentMissionRecordData.missionRecordsId = firstData.id;
            this.getResultList(this.typeActive)
          }else{
            this.aircraftInfo = []
          }
        } else {
          this.$message({
            message: res.msg,
            type: "error",
            duration: 2000,
          });
        }
      } catch (error) {
        console.log(error);
      }
    },
    //图片列表获取
    async getPicList(id, lineId) {
      try {
        let res = await this.$get("/missionPhoto/result/getThumbnailPage", {
          // nestId: this.nestId,
          page: this.currPages,
          airLineId: lineId || 0,
          missionRecordId: id,
          limit: 16,
        });
        this.picList = res.param.page.list;
        this.totalPage_r = res.param.page.totalPage;
        this.totalCount_r = res.param.page.totalCount;
        this.$refs.earth && this.cesiumStatus(1)
      } catch (e) {
        this.picList = [];
      }
    },

    
  },
};
</script>

<style lang="scss" scoped>
.pagination{
  position: absolute;
  bottom: .16rem;
  right: 0;
  /deep/.el-pagination {
    padding: .02rem .05rem;
    button {
      background: none;
    }
    button:disabled {
      color: rgba(255, 255, 255, 0.6);
      cursor: pointer;
    }
    .btn-prev {
      color: #fff;
    }
    .btn-prev:hover {
      @include fontColor("mainColor");
    }
    .btn-next {
      color: #fff;
    }
    .btn-next:hover {
      @include fontColor("mainColor");
    }
    .el-pager li {
      font-weight: 200;
      font-size: 0.16rem;
      min-width: 0.3rem;
      color: #fff;
      background: none;
    }
    .el-pager li.active {
      @include fontColor("mainColor");
    }
    .el-input__inner {
      background: none;
      @include borderSolid(1px, "op2MainColor");
    }
  }
}

.stopModel {
  /deep/.el-dialog {
    margin-top: 30vh !important;
  }
  .modal-input-box {
    .layer-title {
      margin-bottom: 0.1rem;
    }
    .input{
      margin-top: .16rem;
    }
  }

  /deep/.el-button {
    background: none;
    margin-right: 0.1rem;
    @include borderSolid(1px, "op2MainColor");
  }
  span {
    @include fontColor("mainColor");
  }
  .stopTop {
    display: flex;
    align-items: center;

    margin-left: 0.3rem;
    margin-bottom: 0.1rem;
    img {
      margin-right: 0.1rem;
    }
    span {
      color: rgba(255, 255, 255, 1);
      letter-spacing: 2px;
    }
  }
  .stopcenter {
    margin-left: 0.6rem;
    span {
      color: rgba(255, 255, 255, 0.6);
    }
  }
  /deep/.el-input__inner {
    background: #000;
  }
  /deep/.el-input__inner {
    background: transparent;
    @include borderSolid(1px, "op2MainColor");
    border-radius: 0;
    color: white;
  }
  /deep/.el-input__suffix {
    display: flex;
    align-items: center;
    margin-right: 0.2rem;
    input {
      color: white;
    }
  }
}
.date-check-group {
  font-size: .14rem;
  height: calc(100% - 1rem);
  overflow: auto;
  &.searchHeight {
    height: calc(100% - 1.48rem);
  }
}

[v-cloak] {
  display: none;
}
::-webkit-scrollbar {
  display: none;
}

.scroll {
  overflow: auto;
}
.fade-enter-active {
  transition: opacity 0.5s;
}
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter, .fade-leave-to /* .fade-leave-active below version 2.1.8 */ {
  opacity: 0;
}
.fades-enter-active {
  transition: opacity 1s;
}
.fades-leave-active {
  transition: opacity 0.5s;
}
.fades-enter, .fades-leave-to /* .fade-leave-active below version 2.1.8 */ {
  opacity: 0;
}
.result-box {
  height: 100%;
  // padding-top: 0.72rem;
  position: relative;
  display: flex;
  box-sizing: border-box;
  color: white;
  @include bgUrl("/img/", "/center_bgc.png");
  background-size: cover;
  @include borderSolid(1px, "op2MainColor");
}
//查询框
.search-box /deep/{
  width: 100%;
  height: 0.48rem;
  display: flex;
  justify-content: center;
  align-items: center;
  .el-input {
    height: 0.32rem;
    width: 3.68rem;
  }
  .el-input__inner {
    height: 0.32rem;
    padding: 0.1rem 0.16rem 0.1rem 0.16rem;
    color: #fff;
    background-color: transparent;
    text-align: left;
    @include borderSolidBottom(1px, "op2MainColor");
    @include borderColor("op6MainColor");
  }
  .el-input__inner:focus {
    @include borderColor("op6MainColor");
  }
}

.list-wrap {
  display: flex;
  /deep/ .el-tabs__header {
    @include backgroundColor("op04MainColor")
  }
  .nest-list {
    position: relative;
    width: 2.8rem;
    height: 100%;
  }
  .misstion-list {
    width: 4rem;
    height: 100%;
    position: relative;
    @include borderSolidLeft(1px, "op2MainColor");
    @include borderSolidRight(1px, "op2MainColor");
    border-top: none;
    box-sizing: border-box;
    position: relative;
    //任务列表标题
    // .misstion-tip {
    //   height: 0.4rem;
    //   display: flex;
    //   padding: 0 0.16rem;
    //   align-items: center;
    //   @include borderSolidBottom(1px, "op2MainColor");
    //   justify-content: space-between;
    //   @include backgroundColor("op04MainColor")
    //   span {
    //     height: 0.19rem;
    //     text-align: center;
    //     font-size: 14px;
    //     font-family: Microsoft YaHei;
    //     font-weight: 400;
    //     line-height: 0.19rem;
    //     color: rgba(255, 255, 255, 0.8);
    //     opacity: 1;
    //   }
    //   img {
    //     cursor: pointer;
    //   }
    //   img:nth-child(1) {
    //     margin-right: 0.16rem;
    //   }
    // }
    //任务列表
    .misstion-list-l {
      width: 100%;
      box-sizing: border-box;
      background: none;
      display: flex;
      flex-direction: column;
      @include borderSolidBottom(1px, "op2MainColor");
      .misstion-con {
        margin: 0.18rem 0.16rem 0.1rem 0.18rem;
        display: flex;
        margin-top: 0;
        padding-top: 0.18rem;
        justify-content: space-between;
        .noactive {
          @include fontColor("mainColor");
        }
        .noactives {
          color: rgba(255, 255, 255, 0.6);
        }
      }
      .misstion-ton {
        margin: 0 0.16rem 0rem 0.18rem;
        display: flex;
        justify-content: space-between;
        span {
          color: rgba(255, 255, 255, 0.6);
        }
      }
      &.active {
        @include backgroundColor("op1MainColor");
        @include borderSolidRight(2px, "mainColor");
      }
      .misstion-time {
        margin: 0 0.16rem 0.18rem 0.18rem;
        display: flex;
      }
    }
    .mission-header{
      display: flex;
      justify-content: space-between;
      padding: 0 0.16rem;
      align-items: center;
      @include borderSolidBottom(1px, "op2MainColor");
      min-height: 0.4rem;
      flex-wrap: wrap;
      @include backgroundColor("op04MainColor");
      .el-button {
        height: 0.28rem;
        // width: 0.54rem;
        padding: 0 .08rem;
        margin: .05rem .1rem .05rem  0;
        color: #051a28;
        @include borderColor("mainColor");
        @include backgroundColor("mainColor");
      }
      .el-button:last-child {
        color: #f85e5e;
        border-color: #f85e5e;
        background-color: transparent;
      }
      .title_left {
        .icon {
          cursor: pointer;
          @include fontColor("mainColor");
          margin-right: .06rem;
          font-size: .16rem;
        }
      }
    }
  }
}

//总列表
.photo-operate {
  /deep/ .el-button {
    @include fontColor("mainColor");
    background-color: transparent;
  }
  .delete {
    color: #fe3737 !important;
  }
  .push {
    @include borderColor("mainColor");
    padding: .03rem .08rem;
    .img {
      width: .16rem;
      height: .16rem;
      vertical-align: middle;
    }
    .txt {
      vertical-align: middle;
      margin-left: .02rem;
    }
  }
}
.auto-right {
  width: 80%;
  // position: relative;
  height: 100%;
  border-left: none;
  box-sizing: border-box;
  .right-header {
    @include backgroundColor("op04MainColor");
    @include borderSolidBottom(1px, "op2MainColor");
    padding: 0 0.16rem;
    font-size: .14rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .right-header-left {
    height: 0.4rem;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    .result-tab {
      cursor: pointer;
      height: 100%;
      text-align: center;
      margin-right: .16rem;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: .14rem;
      color: rgba(255, 255, 255, 0.8);
      padding: 0 .16rem;
      box-sizing: border-box;
      &.active {
        @include borderSolidBottom(1px, "mainColor");
        @include fontColor("mainColor");
      }
    }
  }
  // .progress-box{
  //   opacity: .1;
  //   height: 100%;
  //   padding: 0.16rem;
  // }
  .auto-right-content {
    height: calc(100% - 0.72rem);
    padding: 0.16rem;
    > div:nth-child(1) {
      margin-bottom: 0.16rem;
    }
    .photo-more{
      .chooseItem{
        @include backgroundColor("op1MainColor");
        padding: .07rem .08rem;
        margin: .12rem 0;
        display: flex;
        justify-content: flex-start;
        color: #fff;
        .cancelChoose{
          @include fontColor("mainColor");
          cursor: pointer;
          margin-left: .32rem;
        }
      }
    }
    .auto-right-content-b {
      display: flex;
      overflow: scroll;
      height: calc(100% - 0.4rem);
      flex-wrap: wrap;
      align-content: flex-start;
      justify-content: space-between;
    }
    .el-button {
      @include fontColor("mainColor");
      background-color: transparent;
      @include borderColor("mainColor");
      padding: 0.12rem 0.2rem 0.28rem 0.2rem;
      border-radius: 2px;
      height: 0.32rem;
      font-family: Microsoft YaHei;
      font-weight: 400;
      @include fontColor("mainColor");
      &.click {
        background-color: rgba(5, 29, 40, 0.4);
        @include fontColor("op6MainColor");
      }
    }
    .result-pic {
      width: 2.5rem;
      padding: .06rem;
      margin: 0 0.08rem .16rem 0;
      position: relative;
      &.choosed-pic {
        position: relative;
        @include backgroundColor("op1MainColor");
        &::after,
        &::before {
          position: absolute;
          top: 0;
          left: 0;
          width: 0.24rem;
          height: 0.24rem;
        }
      }
      .photo-check {
        position: absolute;
        top: 0.1rem;
        left: 0.1rem;
        z-index: 8;
        cursor: pointer;
      }
      .result-video-item {
        position: relative;
      }
      .result-video-icon-wrap {
        position: absolute;
        right: 0.1rem;
        top: 0.1rem;
        z-index: 1;
        .icon {
          width: auto;
          height: auto;
        }
      }
      .result-video {
        width: 100%;
        height: 100%;
        outline: none;
        position: relative;
        z-index: 1 !important;
      }
      .result-pic-t {
        width: 100%;
        height: 0.19rem;
        white-space: nowrap;
        position: relative;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 0.08rem;
        font-family: Microsoft YaHei;
        font-weight: 400;
        line-height: 0.19rem;
        word-break: break-word;
        color: rgba(255, 255, 255, 0.8);
        opacity: 1;
        display: flex;
        margin-right: 0.1rem;
        justify-content: space-between;
        .left {
          display: inline-block;
          max-width: 2rem;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-right: 0.1rem;
        }
        .right {
          img {
            width: .2rem;
            height: .2rem;
            vertical-align: middle;
            margin-right: .1rem;
          }
          [class*="el-icon"] {
            @include fontColor("mainColor");
          }
        }
      }
      .photo {
        width: 100%;
        height: 1.5rem;
        cursor: pointer;
      }
    }
  }
  .earth-container {
    position: relative;
    width: 100%;
    height: calc(100% - 0.42rem);
    overflow: hidden;
    .gas_item {
      display: flex;
      align-items: center;
      position: absolute;
      top: 0.15rem;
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
}
</style>