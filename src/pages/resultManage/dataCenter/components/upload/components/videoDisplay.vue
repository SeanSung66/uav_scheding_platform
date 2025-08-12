<template>
  <div class="video-display-container">
    <div v-show="!isShowPosterizePhoto" style="height: 100%">
      <div class="title">
        <div class="tab-container">
          <div
            :class="['tab-item', {'active': activeVideoTab == item.key}]"
            v-for="(item, i) in videoTabList"
            :key="i"
            @click="changeVideoTab(item)"
          >
            <span>{{item.label}}</span>
          </div>
        </div>
        <div v-if="haveUploadBtn && curMissionName.length" class="btn-container">
          <div class="btn-container">
            <template v-if="videoSrtData && videoSrtData.videoUrl">
              <div class="btn-item" @click="handleVideoUpload('srt')">
                <span>上传轨迹</span>
              </div>
              <div class="btn-item" @click="getSrt">
                <span>自动提取轨迹</span>
              </div>
              <el-popconfirm
                title="上传将覆盖原视频，确定上传吗？"
                @onConfirm="handleVideoUpload('video')"
              >
                <div slot="reference" class="btn-item">
                  <span>上传视频</span>
                </div>
              </el-popconfirm>
              <div class="btn-item" @click="deleteVideo">
                <span>删除视频</span>
              </div>
              <div class="btn-item" @click="deleteSrt">
                <span>删除轨迹</span>
              </div>
            </template>
            <div v-else class="btn-item" @click="handleVideoUpload('video')">
              <span>上传视频</span>
            </div>
          </div>
        </div>
      </div>
      <div
        v-show="activeVideoTab == 'video'"
        class="display-area-video"
      >
        <div class="video-title">
          <div class="title-left" v-if="curMissionName.length">
            <!-- 多个高清视频切换 -->
            <el-dropdown v-if="liveType && currentMissionRecord.videoType === '高清' && HDVideoList.length > 1" trigger="click" @command="changeHDVideo">
              <span class="type" @click.stop><span class="name" :title="HDVideoValue.name">[{{HDVideoTypeList[HDVideoValue.type - 1].label}}] {{HDVideoValue.name}}</span><i class="el-icon-arrow-down icon"></i></span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item v-for="item in HDVideoList" :key="item.id" :command="item.id">[{{HDVideoTypeList[item.type - 1].label}}] {{item.name}}</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
            <span v-else>
              <template v-if="liveType && currentMissionRecord.videoType === '高清' && HDVideoList.length === 1">[{{HDVideoTypeList[videoSrtData.type - 1].label}}]</template>
              <span class="name" :title="videoSrtData && videoSrtData.name">{{videoSrtData && videoSrtData.name}}</span>
            </span>
            <span style="margin-left: .16rem" v-if="liveType && currentMissionRecord.videoType === '高清' && HDVideoList.length > 1">高清视频{{missionSyncStatusMap[currentMissionRecord.dataStatus].text}}</span>
            <span class="posterTimePhoto" @click="showPosterTimePhoto">
              <i class="el-icon-picture-outline icon"></i>
              查看抽帧照片
              <i class="el-icon-arrow-right icon"></i>
            </span>
          </div>
          <div class="btn-wrap" v-if="curMissionName.length">
            <el-button
              type="text"
              size="mini"
              class="btn"
              @click="sync"
              v-if="liveType && currentMissionRecord.videoType === '高清'"
              >同步高清视频</el-button
            >
            <el-button
              type="text"
              size="mini"
              class="btn"
              @click="getSrt"
              v-if="liveType && videoSrtData.type === 2"
              >自动提取轨迹</el-button
            >
            <el-button
              type="text"
              size="mini"
              class="btn"
              @click="showProperty"
              v-if="liveType"
              >查看视频属性</el-button
            >
            <el-button
              type="text"
              size="mini"
              class="btn"
              @click="setVideoPosterizeTime"
              >视频抽帧</el-button
            >
            <el-button
              v-if="videoSrtData && videoSrtData.videoUrl"
              type="text"
              size="mini"
              class="btn"
              @click="handleVideoDownload"
              >下载视频</el-button
            >
            <el-button
              v-if="videoSrtData && videoSrtData.srtUrl"
              type="text"
              size="mini"
              class="btn"
              @click="handleSrtDownload(liveType)"
              >{{!liveType ? '下载轨迹' : '同步轨迹'}}</el-button
            >
          </div>
        </div>
        <div class="video-map-container">
          <VideoMap
            ref="VideoMap"
            :liveType="liveType"
            :videoSrtData="videoSrtData"
            :haveUploadBtn="haveUploadBtn"
            @onTimeUpdate="onTimeUpdate"
            @handleFullscreen="handleFullscreen"
            @handleUpload="handleVideoUpload('video')"
            @getDuration="getDuration"
            @changeMapSize="changeMapSize"
          >
            <div v-if="haveDroneInfo" class="msg_detail" slot="droneInfo">
              <NestDroneInfo
                v-show="!isBigMap && mold === 0 && JSON.stringify(nestDroneInfo.nestInfo) !== '{}'"
                :liveType="liveType"
                :typeValue="typeValue"
                :isResultVideo="true"
                :nestDroneInfo="nestDroneInfo"
                :concat="concat"
              ></NestDroneInfo>
              <AppLogsInfo
                v-show="!isBigMap && mold === 1 && aircraftInfo.length"
                :aircraftInfo="aircraftInfo"
                :nestInfo="nestInfo"
              ></AppLogsInfo>
            </div>
          </VideoMap>
        </div>
      </div>
      <div v-show="activeVideoTab == 'map'" class="map-display-container">
        <VideoEarth
          id="videoEarth"
          ref="videoEarth"
          :haveLayer="true"
          :layerConfig="layerConfig"
          :typeActive="typeActive"
          :haveSrt="true"
        ></VideoEarth>
      </div>
    </div>
    <!-- 视频抽帧照片 -->
    <PosterizeTimePhoto
      v-if="isShowPosterizePhoto"
      :curMissionName="curMissionName"
      :curTag="curTag"
      :isShowPosterizePhoto.sync="isShowPosterizePhoto"
      :currentMissionRecord="currentMissionRecord"
      :unitId="unitId"
      :nestDroneInfo="nestInfo"
      :typeActive="typeActive"
      :videoData="videoData"
      @setVideoPosterizeTime="setVideoPosterizeTime"
    >
    </PosterizeTimePhoto>
    <!-- 设置视频推帧 -->
    <SetVideoPosterizeTime
      v-if="isShowSetVideoPosterizeTime"
      :videoDuration="videoDuration"
      :videoSrtData="videoSrtData"
      :isShowSetVideoPosterizeTime.sync="isShowSetVideoPosterizeTime"
    >
    </SetVideoPosterizeTime>
  </div>
</template>


<script>
import VideoMap from './videoMap';
import VideoEarth from "@/pages/air-plan/components/earth-center.vue";
import NestDroneInfo from "@/components/common-live/components/nest-drone-info-task-progress";
import PosterizeTimePhoto from "../../videoPosterizeTime/posterizeTimePhoto";
import SetVideoPosterizeTime from "../../videoPosterizeTime/setVideoPosterizeTime";
import AppLogsInfo from './appLogs.vue'
import {HDVideoTypeList} from '../../../../config'
export default {
  props: {
    typeActive: Number,
    currentMissionRecord: Object,
    haveUploadBtn: {
      default: true,
      type: Boolean,
    },
    haveDroneInfo: {
      default: false,
      type: Boolean
    },
    nestInfo:{
      type:Object,
      default: function() {
        return {};
      }
    },
    liveType: {
      type: String,
      default: ""
    },
    typeValue: {
      type: Number,
      default: -1
    },
    aircraftInfo: {
      type: Array,
      default: function() {
        return [];
      }
    },
    curMissionName: {
      type: String,
      default: ""
    },
    videoSrtData: {
      type: Object,
      default: function() {
        return {};
      }
    },
    curTag: {
      type: Object,
      default: function() {
        return {};
      }
    },
    nestDroneInfo: {
      type: Object,
      default: function() {
        return {};
      }
    },
    videoData: {
      type: Object,
      default: function() {
        return {};
      }
    },
    concat: {
      type: Object,
      default: function() {
        return {};
      }
    },
    videoList: {
      type: Array,
      default: function() {
        return [];
      }
    },
    unitId: {
      type: Number,
      default: -1
    },
    mold: {
      type: Number,
      default: 0
    },
  },
  watch: {
    videoSrtData(val) {
      if (JSON.stringify(val) !== '{}') {
        let videoPot = val, position = [val.lng == 0 ? 113.302885 : val.lng, val.lat == 0 ? 23.148258 : val.lat];
        if (val.srtJson) {
          let list = [], srtJson = JSON.parse(videoPot.srtJson);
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
          videoPot.srtList = list;
          let lng = list[0].lon, lat = list[0].lat;
          position = [lng, lat];
          videoPot.lng = lng == 0 ? 113.302885 : lng;
          videoPot.lat = lat == 0 ? 23.148258 : lat;
        }
        this.$refs.videoEarth.toggleProblemPhoto([videoPot])
        this.$refs.videoEarth.flyToPosition(position, 0);
      } else {
        setTimeout(() => {
          this.$refs.videoEarth.toggleProblemPhoto([]);
          this.$refs.videoEarth.stopFlyAndRemove();
        }, 100);
      }
    },
    videoList(newVal) {
      this.HDVideoList = this.videoList.filter((item) => {
        return item.type !== 1
      })
      this.HDVideoValue = this.HDVideoList.length ? this.HDVideoList[0] : {}
    }
  },
  data() {
    return {
      activeVideoTab: 'video',
      videoTabList: [
        {
          key: "video",
          label: "视频展示"
        },
        {
          key: "map",
          label: "地图展示"
        }
      ],
      isShowPosterizePhoto: false,  // 显示抽帧照片
      isShowSetVideoPosterizeTime: false,  // 显示设置视频抽帧弹窗
      videoDuration: 0,  // 当前视频时长
      isBigMap: false,
      missionSyncStatusMap: {
        0: { text: "尚未同步", isSyncActive: false },
        1: { text: "已同步到机巢", isSyncActive: false },
        2: { text: "已同步到平台", isSyncActive: true },
        3: { text: "同步到机巢异常", isSyncActive: false },
        4: { text: "同步到平台异常", isSyncActive: false },
        5: { text: "已停止同步", isSyncActive: false },
      }, 
      // 高清录屏切换
      HDVideoList: [],  // 高清视频列表
      HDVideoValue: {},  // 高清视频value值
      HDVideoTypeList: HDVideoTypeList, // 高清类型列表
    }
  },
  components: {
    VideoMap,
    VideoEarth,
    NestDroneInfo,
    AppLogsInfo,
    PosterizeTimePhoto,
    SetVideoPosterizeTime
  },
  computed:{
    layerConfig() {
      return {
        styleObj: {
          right: this.isShowLayerManage ? '3.1rem' : '.15rem',
          bottom: '.15rem',
        },
        layerOperationConfigType: 'live',
        alpha: true
      }
    }
  },
  methods: {
    // 切换高清视频
    changeHDVideo(id) {
      this.HDVideoList.forEach((item) => {
        if(item.id === id) {
          this.HDVideoValue = item
        }
      })
      this.$emit("changeHDVideo", this.HDVideoValue)
    },
    // 切换视频展示、地图展示
    changeVideoTab({ key }) {
      this.activeVideoTab = key;
    },
    // 视频、轨迹上传
    handleVideoUpload(key) {
      this.$emit('handle-video-upload', key, this.videoData.id)
    },
    // 自动巡检时同步轨迹，人工上传下载轨迹srt
    handleSrtDownload(liveType) {
      // console.log('this.videoSrtData: ', this.videoSrtData);
      if (liveType) {
        this.$get('missionVideo/updateMissionVideoLatLng', {videoId: this.videoSrtData.id}).then(({code, msg}) => {
          if (code == 20000) {
            this.$message.success(`${msg && msg.length ? msg : '同步成功'}`)
          } else {
            this.$message.error(`${msg && msg.length ? msg : '同步失败'}`)
          }
        })
      } else {
        window.location.href =
          localStorage.getItem('photoPrefix') +
          `/dataCenter/downloadSrt?videoId=${
            this.videoSrtData.id
          }`;
      }
    },
    // 同步高清视频(同步源数据)
    sync() {
      this.$emit("sync")
    },
    // 自动提取轨迹
    getSrt() {
      this.$confirm("若已存在轨迹文件，自动提取得到新的轨迹文件将会覆盖现有轨迹，确认提取吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.$get("/missionVideoPhoto/extractSrt",{
          videoId: this.videoData.id
        }).then((res) => {
          if (res.code === 20000) {
            this.$message.success("提取轨迹成功");
          } else {
            this.$message({
              type: "error",
              message: res.msg
            });
          }
        }).catch((err)=>{
          console.log(err)
        })
      });
      
    },
    // 下载视频
    handleVideoDownload() {
      this.$emit(
        'handle-video-download',
        {
          videoData: this.videoSrtData,
          missionData: this.currentMissionRecord
        }
      )
    },
    // 删除视频
    deleteVideo() {
      this.$confirm("此操作将删除该视频, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.$post("/dataCenter/delData", {
          ids: [this.videoSrtData.id],
          dataType: this.typeActive
        }).then((res) => {
          if (res.code === 20000) {
            this.$message.success("删除视频成功");
            this.$emit("updateTaskData")
          } else {
            this.$message({
              type: "error",
              message: res.msg
            });
          }
        }).catch((err)=>{
          console.log(err)
        })
      });
    },
    // 删除srt
    deleteSrt() {
      this.$confirm("此操作将删除该轨迹, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.$get("/missionVideo/delSrt", {
          videoId: this.videoSrtData.id
        }).then((res) => {
          if (res.code === 20000) {
            this.$message.success("删除轨迹成功");
            this.$emit("updateTaskData")
          } else {
            this.$message({
              type: "error",
              message: res.msg
            });
          }
        }).catch((err)=>{
          console.log(err)
        })
      });
    },
    // 获取当前视频时长
    getDuration(duration) {
      this.videoDuration = duration
    },
    // 视频抽帧
    showPosterTimePhoto() {
      this.isShowPosterizePhoto = true
    },
    // 查看属性
    showProperty() {
      this.$emit("showProperty", this.videoSrtData)
    },
    // 抽帧时间设置
    setVideoPosterizeTime() {
      if (!this.videoSrtData || !this.videoSrtData.videoUrl || !this.videoSrtData.videoUrl.length) {
        this.$message.error('当前任务架次暂无视频')
        return
      }
      this.isShowSetVideoPosterizeTime = true
    },
    onTimeUpdate(e) {
      this.$emit('onTimeUpdate', e);
    },
    handleFullscreen(isFullscreen) {
      this.$emit('handleFullscreen', isFullscreen);
    },
    changeMapSize(val) {
      this.isBigMap = val;
    },
  },
}
</script>

<style lang="scss" scoped>
@mixin baseTitle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 0.38rem;
  padding: 0 0.16rem;
  @include backgroundColor("op04MainColor");
  @include borderSolidBottom(1px, "op2MainColor");
}

.video-display-container {
  width: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
  .title {
    width: 100%;
    height: 0.42rem !important;
    box-sizing: border-box;
    @include baseTitle;
    .tab-container {
      height: 100%;
      display: flex;
      .tab-item {
        width: 0.88rem;
        height: 100%;
        margin-right: 0.32rem;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        &.active {
          @include borderSolidBottom(1px, "mainColor");
        }
      }
    }
    .btn-container {
      display: flex;
      .btn-item {
        padding: 0 .1rem;
        height: 0.24rem;
        margin-left: 0.08rem;
        border-radius: 2px;
        text-align: center;
        line-height: 0.24rem;
        background: transparent;
        cursor: pointer;
        @include fontColor("mainColor");
        @include borderSolid(1px, "op6MainColor");
      }
    }
  }
  .display-area {
    width: 100%;
    height: 100%;
    // overflow: auto;
  }
  .display-area-video {
    @extend .display-area;
    height: calc(100% - 0.42rem);
    display: flex;
    flex-direction: column;
    padding: 0.08rem 0.16rem 0.16rem 0.16rem;
    box-sizing: border-box;
    .video-title {
      width: 100%;
      height: 0.4rem;
      font-weight: normal;
      font-size: 0.14rem;
      color: rgba(255, 255, 255, 0.8);
      display: flex;
      justify-content: space-between;
      align-items: center;
      // margin-bottom: .08rem;
      .btn-wrap {
        .btn {
          @include fontColor("mainColor");
        }
      }
      .posterTimePhoto {
        cursor: pointer;
        .icon {
          color: #fff;
          margin-right: .05rem;
          &:first-child {
            margin-left: .25rem;
          }
          &:last-child {
            @include fontColor("mainColor");
          }
        }
      }
      .title-left {
        .type {
          color: rgba(255, 255, 255, 0.8);
        }
        .name {
          max-width: 3rem;
          overflow: hidden;
          text-overflow:ellipsis;
          white-space: nowrap;
          display: inline-block;
          vertical-align: bottom;
        }
        // .video-select {
        //   width: auto;
        //   margin-right: .16rem;
        //   /deep/ .el-input__inner {
        //     border: 1px solid #fff;
        //     height: .26rem;
        //     color: #fff;
        //     padding: .02rem .08rem;
        //     width: .48rem;
        //     font-size: .14rem;
        //   }
        // }
        // /deep/ .el-input__suffix{
        //   display: none;
        // }
      }
    }
    .video-map-container {
      position: relative;
      width: 100%;
      height: calc(100% - 0.4rem);
      .map {
        position: absolute;
        right: 0;
        bottom: 60px;
        width: 3.2rem;
        height: 1.8rem;
      }
      .msg_detail {
        position: absolute;
        top: 0;
        left: 0;
        z-index: 9;
        .nest-drone-info-task-progress-box {
          padding: .16rem;
          padding-bottom: 0;
          top: 0rem;
          left: 0rem;
          // background-color: rgba(0,0,0,.4);
          background: linear-gradient(
            to bottom right,
            rgba(61, 84, 95, 0.8) 0%,
            rgba(5, 29, 40, 0) 100%
          );
          /deep/.nest-drone-info-box{
            .nest-info,.drone-info{
              .nest-info-item-box,.drone-info-item-box{
                .nest-info-item,.drone-info-item{
                  .title{
                    color: #fff !important;
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  .map-display-container {
    @extend .display-area;
    height: calc(100% - 0.42rem);
    position: relative;
    overflow: hidden;
    /deep/ .earthComponent {
      height: 100% !important;
    }
  }
}
</style>