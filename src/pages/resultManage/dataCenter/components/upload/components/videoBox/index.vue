<template>
  <div
    :id="id + '_Box'"
    class="videoContainer"
    @mouseenter="handleMouseEter"
    @mouseleave="handleMouseLeave"
    @click="handleClickWindow"
  >
    <div v-show="duration === '00:00'" class="default_background">
      <span v-if="src !== 'unknow' && src.length && duration == '00:00'" class="default_tip">视频加载中 ...</span>
      <div v-if="src !== 'unknow' && !src.length" class="upload_top">暂无视频 ...<span v-if="haveUploadBtn" class="upload-btn" @click="handleUpload">请上传</span></div>
    </div>
    <video v-if="src.indexOf('.flv') == -1" class="videoDom" ref="video" :id="id" :src="this.src" alt="" name="media" preload="auto" ></video>
    <video
      v-else
      ref="video"
      class="videoDom"
      name="media"
      preload="none"
      :id="id"
    ></video>
    <div v-if="src.length" :class="['video_control', {'active': showControl}]">
      <!-- 视频标题 -->
      <!-- <div class="title">{{ title }}</div> -->
      <!-- 关闭 -->
      <!-- <div @click="closevideo" class="close">X</div> -->

      <div class="topBar">
        <!-- 全屏、退出全屏 -->
        <div v-if="fullscreenBtn == 'top'" class="fullscreen" @click="handleOnClickFullScreen">
          <img :src="fullScreenImg" alt="fs" />
        </div>
      </div>
      <!-- 播放、暂停 -->
      <div v-show="duration != '00:00'" class="playnpause" @click="handleOnPlayAndPause">
        <img :src="playBtnImg" alt="pnp" />
      </div>
      <div class="bottom-bar" v-if="showBottomBar">
        <!-- 进度条 -->
        <div class="imc_video_timeline">
          <div class="time">{{currentTime}}</div>
          <div class="timeline">
            <input
              class="imc_video_range"
              type="range"
              min="0"
              :style="`background: linear-gradient(to right, ${theme == 'blue' ? '#1cc1ff' : '#11FFF1'} ${playedPercentage}%, #fff ${playedPercentage}%, #fff ${preloadPercentage}%, #bbb ${preloadPercentage}%) !important`"
              :value="playedPercentage * 1e6"
              :max="showBottomBar ? 1e8 : Number.MAX_SAFE_INTEGER"
              @mousedown="handleOnSeeking"
              @mouseup="handleOnSeeked"
            />
              <!-- :max="showBottomBar ? 1e6 : Number.MAX_SAFE_INTEGER" -->
          </div>
          <div class="time">{{duration}}</div>
        </div>
        <!-- 全屏、退出全屏 -->
        <div v-if="fullscreenBtn == 'bottom'" class="fullscreen-bottom" @click="handleOnClickFullScreen">
          <img :src="fullScreenImg" alt="fs" />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import pause from './imgs/pause.png';
import play from './imgs/play.png';
import fullscreen from './imgs/fullscreen.png';
import unfullscreen from './imgs/unfullscreen.png';
import VideoPlayer from "../../../../../../dispatch-center-desc/components/DispatchMain/DispatchMainCenterLive/VideoPlayer";

export default {
  name: "VideoBox",
  props: {
    id: {
      default: 'video',
    },
    title: String,
    src: {
      default: 'unknow',
      type: String
    },
    haveFullscreenBtn: {
      default: true,
      type: Boolean,
    },
    haveFullscreenBtnBottom: {
      default: false,
      type: Boolean,
    },
    fullscreenBtn: {
      default: 'bottom',
      type: String
    },
    exitFullscreen: {
      default: false,
      type: Boolean
    },
    haveUploadBtn: {
      default: true,
      type: Boolean
    },
    isEarthCenter: {
      default: false,
      type: Boolean
    }
  },
  watch: {
    exitFullscreen(val) {
      if (val) {
        this.isFullscreen = false;
        this.fullScreenImg = this.isFullscreen ? unfullscreen : fullscreen;
      }
    },
    src(val) {
      if(this.waitSrcChangeTime){
        clearTimeout(this.waitSrcChangeTime)
        this.waitSrcChangeTime = null
      }
      this.duration = '00:00'
      this.preloadPercentage = 0
      if (!val || val.length == 0) {
        this.player && this.player.destroy()
        this.player = null
        return
      }
      this.waitSrcChangeTime = setTimeout(()=>{
        if(val.indexOf('.flv') !== -1) {
          this.player && this.player.destroy()
          this.player = null
          this.$nextTick(()=>{
            this.createVideo();
          })
        }
        if (!this.paused) {
          this.handleOnPlayAndPause();
        }
      },500)
    },
  },
  data() {
    return {
      showControl: false,
      paused: true,
      isFullscreen: false,
      playBtnImg: play,
      fullScreenImg: fullscreen,
      currentTime: "00:00",
      duration: "00:00",
      playedPercentage: 0,
      preloadPercentage: 0,
      changingProgress: false,
      theme: localStorage.getItem('themes'),
      player: null,
      showBottomBar: true,
	    waitSrcChangeTime: null
    };
  },
  mounted() {
    let media = document.getElementById(this.id);
    this.media = media;
    if(this.src.indexOf('.flv') !== -1 && this.isEarthCenter) {
      this.createVideo()
    }
    // 播放器相关事件监听
    this.media.addEventListener("loadedmetadata", this.handleOnLoadedMetadata);
    this.media.addEventListener("progress", this.handleOnLoadedVideo);
    this.media.addEventListener("timeupdate", this.handleOnTimeUpdate);
    this.media && this.media.removeEventListener("waiting", this.handleOnWaiting);


    // let that = this;
    // window.onresize = function() {
    //   if(!checkFull()) {
    //     //要执行的动作
    //     // that.isFullscreen = false;
    //     that.handleOnClickFullScreen();
    //   }
    // };
    // function checkFull() {
    //   var isFull =  document.fullscreenElement || window.fullScreen || document.webkitIsFullScreen || document.msFullscreenElement;
    //   //to fix : false || undefined == undefined
    //   if(isFull === undefined) isFull = false;
    //   return isFull;
    // }
  },
  beforeDestroy() {
    this.media && this.media.removeEventListener("loadedmetadata", this.handleOnLoadedMetadata);
    this.media && this.media.removeEventListener("progress", this.handleOnLoadedVideo);
    this.media && this.media.removeEventListener("timeupdate", this.handleOnTimeUpdate);
    this.media && this.media.removeEventListener("waiting", this.handleOnWaiting);
    if(this.src.indexOf('.flv') !== -1) {
      this.player && this.player.destroy();
    }
  },
  methods: {
    createVideo() {
      let FlvJs = require("@/components/common-live/flv/flv.js").default

      if (FlvJs.isSupported()) {
        // 配置到flvConfig.js里面设置
        this.$nextTick(() => {
          let type = this.src.split(".")[this.src.split(".").length - 1]
          this.player = FlvJs.createPlayer(
            {
              type: type,
              url: this.src,
              controls: "controls",
              hasAudio: false,
              isLive: false
            },
          );
          this.player.attachMediaElement(this.$refs.video);
          this.player.load();
          this.player.on("loading_complete", this.handleOnLoadedMetadata);
          setTimeout(() => {
            // this.player.play();
            this.player.on("error", (err) => {
            });
          }, 100)
        });
      }
    },
    handleOnWaiting() {
      this.$message.warning("当前网速较卡，建议暂停缓存一会再播放更顺畅")
    },
    handleTimeLineColor() {
      let bg = `background: linear-gradient(to right, #03a0e2 ${this.playedPercentage}%, #fff ${this.playedPercentage}%, #fff ${this.preloadPercentage}%, #bbb ${this.preloadPercentage}%)`;
      document.getElementsByTagName('body')[0].style.setProperty('--timelineBg', bg);
    },
    timeToSeconds(time) {
      return Number(time.split(':')[0]) * 60 + Number(time.split(':')[1])
    },
    sendOpeartion(param) {  
      this.$emit('handleVideoEvent', param)
    },
    handleMouseEter() {
      this.showControl = true;
    },
    handleMouseLeave() {
      this.showControl = false;
    },
    handleClickWindow() {
      this.$emit('clickWindow')
    },
    closevideo() {
      let param = {
        type: "close"
      }
      this.sendOpeartion(param)
    },
    // 点击上传按钮
    handleUpload() {
      this.$emit('handleUpload')
    },
    // 切换全屏
    handleOnClickFullScreen() {
      this.isFullscreen = !this.isFullscreen;
      this.fullScreenImg = this.isFullscreen ? unfullscreen : fullscreen;

      // let videoBox = document.getElementById('videoBox');
      // if (this.isFullscreen) {
      //   if (videoBox.requestFullscreen) {
      //     videoBox.requestFullscreen();
      //   } else if (videoBox.webkitRequestFullScreen) {
      //     videoBox.webkitRequestFullScreen();
      //   } else if (videoBox.mozRequestFullScreen) {
      //     videoBox.mozRequestFullScreen();
      //   } else if (videoBox.msRequestFullscreen) {
      //     videoBox.msRequestFullscreen();
      //   }
      // } else {
      //   if (document.exitFullscreen) {
      //     document.exitFullscreen();
      //   } else if (document.webkitCancelFullScreen) {
      //     document.webkitCancelFullScreen();
      //   } else if (document.mozCancelFullScreen) {
      //     document.mozCancelFullScreen();
      //   } else if (document.msExitFullscreen) {
      //     document.msExitFullscreen();
      //   }
      // }
      this.$emit('fullscreen', this.isFullscreen, this.id + '_Box');
    },
    // 暂停、播放操作
    handleOnPlayAndPause () {
      this.paused = !this.paused;
      this.playBtnImg = this.paused ? play : pause;
      this.sendOpeartion(this.paused ? {type: "pause"} : {type: "play", id: this.id});
      if (this.paused) {
        let pausePromise = this.media.pause();
        if(pausePromise) {
          pausePromise.then(() => {
            this.media.pause()
          })
        }
      }else {
        let playPromise = this.media.play();
        if(playPromise) {
          playPromise.then(() => {
            this.media.play()
          })
        }
      }
    },
    // 拖动进度条
    handleOnSeeking(e) {
      // console.log('handleOnSeeking', e);
      this.changingProgress = true;
      this.playedPercentage = e.target.value / 1e6;
      let currentTime = this.media.duration * this.playedPercentage / 100;
      let min = ("00" + parseInt(currentTime / 60, 10)).slice(-2);
      let sec = ("00" + parseInt(currentTime % 60, 10)).slice(-2);
      this.currentTime = `${min}:${sec}`;
    },
    // 进度条调整完毕
    handleOnSeeked(e) {
      // console.log('handleOnSeeked', e);
      this.changingProgress = false;

      this.playedPercentage = e.target.value / 1e6;
      this.media.currentTime = (this.media.duration * this.playedPercentage / 100).toFixed(3);
    },
    // 视频加载监听
    handleOnLoadedMetadata(e) {
      if(!e) {
        return
      }
      let duration = 0
      if(this.src.indexOf('.flv') !== -1) {
        if (!Number.isFinite(e.srcElement.duration)) {
          // this.media.currentTime = Number.MAX_SAFE_INTEGER;
          // this.media.currentTime = 0;
          duration = Number.MAX_SAFE_INTEGER
          // duration = 1e101
          this.showBottomBar = false
        }  else {
          duration = e.srcElement.duration
          this.showBottomBar = true
        }
      } else {
        duration = e.target.duration
        this.showBottomBar = true
      }
      let min = ("00" + parseInt(duration / 60, 10)).slice(-2),
        sec = ("00" + parseInt(duration % 60, 10)).slice(-2);
      this.$emit("getDuration", duration)
      this.currentTime = "00:00";
      this.duration = `${min}:${sec}`;
    },
    // 进度条监听
    handleOnLoadedVideo(e) {
      // let buffered = this.player.buffered,
      let buffered = e.target.buffered,
        length = buffered.length;

      if (length > 0) {
        let endTime = 0;

        for (let i = 0; i < length; i++) {
          let s = buffered.start(i),
            e = buffered.end(i),
            c = this.timeToSeconds(this.currentTime);
          c >= s && c <= e && (endTime = e);
        }
        this.preloadPercentage = endTime / this.timeToSeconds(this.duration) * 100;
      }
    },
    // 时间更新监听
    handleOnTimeUpdate(e) {
      if(this.changingProgress) return;  

      // let duration = this.player.duration,
      //     currentTime = this.player.currentTime,
      let duration = e.target.duration,
          currentTime = e.target.currentTime,
          min = ("00" + parseInt(currentTime/60, 10)).slice(-2),
          sec = ("00" + parseInt(currentTime%60, 10)).slice(-2);
      this.playedPercentage = currentTime / duration * 100 || 0;

      let param = {
        type: 'update',
        currentTime: currentTime
      };
      this.sendOpeartion(param)

      this.currentTime = `${min}:${sec}`;
      if (this.playedPercentage == 100) {
        this.paused = true;
        this.playBtnImg = play;
        this.sendOpeartion({type: "pause"});
      }
      this.$emit('onTimeUpdate', e);
    },
  },
  components: {
    VideoPlayer,
  }
};
</script>

<style lang="scss" scoped>
// $timelineBg: var(--timelineBg, linear-gradient(to right, #03a0e2 0%, #fff 0%, #fff 0%, #bbb 0%));

.videoContainer {
  position: relative;
  width: 100%;
  height: 100%;
  // z-index: 1000;
  // background: #fff;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
  .video_control {
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    width: 100%;
    // background-image: url("./imgs/ctrl_bg.png");
    // background-size: 100% 100%;
    opacity: 0;
    .topBar {
      width: 100%;
      height: 40px;
      background: linear-gradient(rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0) 100%);
    }
    &.active {
      opacity: 1;
      .playnpause {
        display: block;
      }
    }
    .playnpause {
      position: absolute;
      top: 50%;
      left: 50%;
      height: 0.4rem;
      width: 0.4rem;
      border-radius: 0.2rem;
      overflow: hidden;
      transform: translate(-50%, -50%);
      cursor: pointer;
      display: none;
      img {
        width: 0.4rem;
        height: 0.4rem;
      }
    }
    .bottom-bar {
      position: absolute;
      bottom: 0;
      width: 100%;
      height: 48px;
      display: flex;
      padding: 0 20px;
      box-sizing: border-box;
      align-items: center;
      background: linear-gradient(0deg, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0) 100%);
      .imc_video_timeline {
        // position: absolute;
        // bottom: 0;
        // left: 0;
        // width: calc(100% -  60px);
        width: 100%;
        height: 100%;
        display: flex;
        justify-content: space-between;
        .time {
          line-height: 48px;
          height: 48px;
          width: 42px;
          font-size: 16px;
          color: #fff;
        }
        .timeline {
          position: relative;
          width: calc(100% - 104px);
          height: 48px;
          // padding: 10px 10px;
          display: flex;
          align-items: center;
          box-sizing: border-box;
          cursor: pointer;
          .imc_video_range {
            display: block;
            -webkit-appearance: none;
            width: 100%;
            height: 2px;
            margin: 13px 0;
            background-clip: content-box;
            cursor: pointer;
            outline: none;
            transition: all linear .2s;
            border-radius: 2px;
            // background: $timelineBg;
          }
          .imc_video_range:hover {
            height: 4px;
          }
          .imc_video_range::-ms-track {
            width: 100%;
            cursor: pointer;
            background: transparent;
            border-color: transparent;
            color: transparent;
          }
          /*给轨道添加样式*/
          .imc_video_range::-webkit-slider-runnable-track {
            width: 100%;
            height: 28px;
            background: transparent;
          }
          .imc_video_range::-moz-range-track {
            width: 100%;
            height: 28px;
            background: transparent;
          }
          .imc_video_range::-ms-track {
            width: 100%;
            height: 28px;
            background: transparent;
          }
          .imc_video_range::-ms-fill-lower,
          .imc_video_range::-ms-fill-upper {
            background: transparent;
          }
          /*给滑块添加样式*/
          .imc_video_range::-webkit-slider-thumb {
            -webkit-appearance: none;
            margin: 8px 0;
            height: 12px;
            width: 12px;
            border-radius: 6px;
            background: #fff;
          }
          .imc_video_range::-moz-range-thumb {
            margin: 8px 0;
            height: 12px;
            width: 12px;
            border-radius: 6px;
            background: #fff;
            border: 0;
          }
          .imc_video_range::-ms-thumb {
            margin: 8px 0;
            height: 12px;
            width: 12px;
            border-radius: 6px;
            background: #fff;
            border: 0;
          }
        }
      }
      .fullscreen-bottom {
        height: 18px;
        width: 18px;
        margin-left: 5px;
        cursor: pointer;
        img {
          display: block;
          width: 100%;
          height: 100%;
        }
      }
    }
    .fullscreen {
      position: absolute;
      top: 0;
      right: 0;
      height: 18px;
      width: 18px;
      margin: 15px 20px 15px 0;
      cursor: pointer;
      img {
        display: block;
        width: 100%;
        height: 100%;
      }
    }
  }
  .default_background {
    display: flex;
    position: absolute;
    top: 0;
    left: 0;
    height: 100%;
    width: 100%;
    // background-image: linear-gradient(120deg, #6fd193 0%, #76adca 100%);
    // @include backgroundLinearColor(45deg, "op6MainColor", 0%, "op7MainColor", 100%);
    background: #000;
    user-select: none;
    .default_tip {
      display: flex;
      width: 100%;
      font-size: 18px;
      color: #fff;
      align-items: center;
      justify-content: center;
    }
    .upload_top {
      @extend .default_tip;
      z-index: 10;
      .upload-btn {
        margin-left: 0.16rem;
        cursor: pointer;
        @include fontColor('mainColor')
      }
    }
  }
}
.videoDom {
  // max-width: 100%;
  // max-height: 100%;
  width: 100%;
  height: 100%;
  // object-fit: cover;
  object-fit: fill;
  // z-index: 1002;
}
.title {
  position: absolute;
  top: 5px;
  left: 5px;
  font-size: 16px;
  // z-index: 1005;
  color: #fff;
}
.close {
  position: absolute;
  top: 5px;
  right: 0;
  width: 25px;
  height: 25px;
  // z-index: 1005;
  font-size: 18px;
  color: #fff;
  cursor: pointer;
}
.close:hover {
  color: #00feef;
}
</style>
