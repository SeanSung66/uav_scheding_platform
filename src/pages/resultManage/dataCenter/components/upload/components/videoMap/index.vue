<template>
  <div class="video-map-area" id="videoMap">
    <div class="fullscreen-btn" @click="handleFullscreen(!isFullscreen)">
      <img :src="fullScreenImg" alt="fs" />
    </div>
    <div :class="['video-area', {'small': isBigMap, 'fullscreen': isBigMap && isFullscreen}]">
        <!-- :src="videoUrl" -->
        <!-- let src = "http://42.194.134.148:8585/data/video/c0982c5b-2f12-4c7e-a3f2-df181b3301a7/2734/2018/新建线状巡视快速巡查任务-架次_录屏_2021-09-26-10-02-04.flv"
          let src = "http://42.194.134.148:8585/data/video/test/能正常播放的视频.mp4" -->
      <VideoBox
        :src="videoUrl"
        :exitFullscreen="exitFullscreen"
        :haveUploadBtn="haveUploadBtn"
        fullscreenBtn="none"
        @handleVideoEvent="handleVideoEvent"
        @fullscreen="handleFullscreen"
        @handleUpload="handleUpload"
        @getDuration="getDuration"
        @onTimeUpdate="onTimeUpdate"
        @clickWindow="handleSwitchWindow('video')"
      ></VideoBox>
    </div>
    <div :class="['map-area', {'big': isBigMap, 'fullscreen': !isBigMap && isFullscreen}]">
      <!-- <div class="map-controller">
        <img v-if="isBigMap" src="./images/zoom_out.png" title="缩小地图" @click="changeMapSize">
        <img v-else src="./images/zoom_in.png" title="放大地图" @click="changeMapSize">
      </div> -->
      <Earth
        ref="earth"
        :haveStreetInfo="true"
        :haveLayer="true"
        :layerConfig="layerConfig"
        :isBigMap="isBigMap"
        @handle-layer-operation="handleLayerOperation"
        @changeFrontView="handleSwitchWindow('map')"
      ></Earth>
    </div>
    <slot name="droneInfo"></slot>
  </div>
</template>

<script>
import VideoBox from '../videoBox';
import Earth from "@/pages/air-plan/components/earth-center.vue";

import fullscreen from '../videoBox/imgs/fullscreen.png';
import unfullscreen from '../videoBox/imgs/unfullscreen.png';

export default {
  props: {
    videoSrtData: Object,
    haveUploadBtn: {
      default: true,
      type: Boolean
    },
  },
  watch: {
    videoSrtData(data) {
      if (JSON.stringify(data) !== "{}") {
        this.videoUrl = `http://${this.wsBaseUrl}${data.videoUrl}`
        let list = [], srtJson = JSON.parse(data.srtJson);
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
        this.$refs.earth.drawDroneLine({
          posList: list,
          trackDrone: true,
          flyTo: true,
        })
      } else {
        this.videoUrl = '';
        this.$refs.earth.stopFlyAndRemove();
        this.$refs.earth.resetView();
      }
    },
    isBigMap(val) {
      this.$emit("changeMapSize", val)
    },
  },
  data() {
    return {
      isFullscreen: false, // 视频是否全屏
      exitFullscreen: false,
      isBigMap: false, // 地图是否放大
      videoName: "123",
      videoUrl: '',
      fullScreenImg: fullscreen,
    }
  },
  components: {
    VideoBox,
    Earth,
  },
  computed:{
    layerConfig() {
      return {
        styleObj: {
          right: this.isShowLayerManage ? '4.1rem' : '0.15rem',
          bottom: '2.5rem',
        },
        layerOperationConfigType: 'live',
        alpha: true
      }
    }
  },
  updated(){

  },
  methods: {
    // 处理视频事件
    handleVideoEvent(params) {
      let { type } = params;
      if(type === "pause") {
        // console.log("在此处执行视频暂停的关联事件");
        this.$refs.earth.handleOnVideoPause();
        return;
      }
      if(type === "play") {
        // console.log("在此处执行视频暂停播放的关联事件");
        this.$refs.earth.handleOnVideoPalay(params.id);
        return;
      }
      if(type === "close") {
        this.showVideo = false;
        this.$refs.earth.stopFlyAndRemove();
        // console.log("在此处执行视频关闭的关联事件");
        this.handleFullscreen(false);
        return;
      }
      if(type === "update") {
        // console.log("在此处执行视频进度条的关联事件");
        this.$refs.earth.handleOnVideoUpdate(params.currentTime);
        return;
      }
    },
    // 上传
    handleUpload() {
      this.$emit('handleUpload')
    },
    // 视频全屏切换
    handleFullscreen(isFullscreen) {
      this.isFullscreen = isFullscreen;
      this.fullScreenImg = this.isFullscreen ? unfullscreen : fullscreen;
      this.exitFullscreen = false;

      let videoMap = document.getElementById('videoMap');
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
      this.$emit('handleFullscreen', this.isFullscreen);
    },
    handleSwitchWindow(window) {
      if ((window == 'video' && this.isBigMap) || (window == 'map' && !this.isBigMap)) {
        this.changeMapSize();
      }
    },
    // 地图大小切换
    changeMapSize() {
      this.isBigMap = !this.isBigMap;
    },
    // 获取视频时长
    getDuration(duration) {
      this.$emit("getDuration", duration)
    },
    onTimeUpdate(e) {
      this.$emit('onTimeUpdate', e);
    },
    handleLayerOperation(params) {
      const { type, data } = params;
      if (type == 'showLayerManage') {
        this.isShowLayerManage = data.isShowLayerManage;
      }
    },
  },
  mounted() {
    let that = this;
    window.onresize = function() {
      if(!checkFull()) {
        that.exitFullscreen = true;
      }
    };
    function checkFull() {
      var isFull =  document.fullscreenElement || window.fullScreen || document.webkitIsFullScreen || document.msFullscreenElement;
      if(isFull === undefined) isFull = false;
      return isFull;
    }
  },
}
</script>

<style lang="scss" scoped>
.video-map-area {
  width: 100%;
  height: 100%;
  transition: all linear .2s;
  .fullscreen-btn {
    position: absolute;
    top: 0;
    right: 0;
    height: 18px;
    width: 18px;
    margin: 15px 20px 15px 0;
    cursor: pointer;
    z-index: 10;
    img {
      display: block;
      width: 100%;
      height: 100%;
    }
  }
  .video-area {
    position: relative;
    width: 100%;
    height: 100%;
    z-index: 9;
    transition: all linear .2s;
    &.small {
      position: absolute;
      right: 25px;
      bottom: 50px;
      width: 3.2rem;
      height: 1.8rem;
      z-index: 10;
    }
    &.fullscreen {
      width: 4.8rem !important;
      height: 2.7rem !important;
    }
  }
  .map-area {
    position: absolute;
    right: 25px;
    bottom: 50px;
    width: 3.2rem;
    height: 1.8rem;
    z-index: 10;
    transition: all linear .2s;
    &.big {
      position: relative;
      width: 100%;
      height: 100%;
      bottom: 0;
      right: 0;
      z-index: 9;
    }
    &.fullscreen {
      width: 4.8rem !important;
      height: 2.7rem !important;
    }
    .map-controller {
      position: absolute;
      top: 0;
      width: 100%;
      height: 0.32rem;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      background: linear-gradient(rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0) 71.96%, rgba(0, 0, 0, 0) 100%);
      z-index: 1;
      img {
        width: 0.18rem;
        height: 0.18rem;
        margin-right: 0.08rem;
        cursor: pointer;
      }
    }
  }
}
/deep/.earthComponent {
  height: 100% !important;
}
</style>