<template>
  <div class="video-item">
    <img
      v-if="isFullScreen"
      class="icon_btn no_full"
      src="../images/no_full.png"
      alt=""
      @click="viewFullScreen($event)"
    />
    <img
      class="icon_btn"
      src="../images/fullScreen.png"
      alt=""
      v-else
      @click="viewFullScreen($event)"
    />
    <video-player
      ref="videoPlayer"
      :playsinline="true"
      :options="optionsConfig"
      :events="events"
      @timeupdate="onPlayerTimeupdate($event)"
      @fullscreenchange="onPlayerFullScreenchange($event)"
    >
    </video-player>
    <div class="msg_detail" v-if="isShowMsg">
      <NestDroneInfo
        :liveType="liveType"
        :isResultVideo="true"
        :nestDroneInfo="nestDroneInfo"
        :concat="concat"
        v-if="isFullScreen && videoDateList.length"
      ></NestDroneInfo>
    </div>
  </div>
</template>

<script>
import NestDroneInfo from "@/components/common-live/components/nest-drone-info-task-progress";
export default {
  props: {
    isShowMsg: {
      type: Boolean,
      default: false
    },
    options: {
      type: Object,
      required: true,
      default: function() {
        return {};
      }
    },
    liveType: {
      type: String,
      default: "normal"
    },
    videoDateList: {
      type: Array,
      default: function() {
        return [];
      }
    },
    nestDroneInfo: {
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
  },
  watch: {
    options(newVal, oldVal){
      if(newVal.sources[0].src !== oldVal.sources[0].src){
        this.optionsConfig = {
          ...this.optionsConfig,
          ...this.options
        }
      }
    }
  },
  data() {
    return {
      optionsConfig: {
        playbackRates: [0.5, 1.0, 1.5, 2.0], // 可选的播放速度
        autoplay: false, // 如果为true,浏览器准备好时开始回放。
        muted: false, // 默认情况下将会消除任何音频。
        loop: false, // 是否视频一结束就重新开始。
        preload: "auto", // 建议浏览器在<video>加载元素后是否应该开始下载视频数据。auto浏览器选择最佳行为,立即开始加载视频（如果浏览器支持）
        language: "zh-CN",
        aspectRatio: "16:9", // 将播放器置于流畅模式，并在计算播放器的动态大小时使用该值。值应该代表一个比例 - 用冒号分隔的两个数字（例如"16:9"或"4:3"）
        fluid: true, // 当true时，Video.js player将拥有流体大小。换句话说，它将按比例缩放以适应其容器。
        poster: "", // 封面地址
        notSupportedMessage: "此视频暂无法播放，请稍后再试", // 允许覆盖Video.js无法播放媒体源时显示的默认信息。
        controlBar: {
          timeDivider: true, // 当前时间和持续时间的分隔符
          durationDisplay: true, // 显示持续时间
          remainingTimeDisplay: false, // 是否显示剩余时间功能
          fullscreenToggle: false, // 是否显示全屏按钮
        },
      },
      events: ["fullscreenchange"],
      showVideo: false,
      isFullScreen: false, // 是否全屏
    }
  },
  created() {
    this.optionsConfig = {
      ...this.optionsConfig,
      ...this.options
    }
    this.showVideo = true
    document.addEventListener("fullscreenchange", () => {
      this.isFullScreen = !this.isFullScreen
    });
    document.addEventListener("mozfullscreenchange", () => {
      this.isFullScreen = !this.isFullScreen
    });
    document.addEventListener("webkitfullscreenchange", () => {
      this.isFullScreen = !this.isFullScreen
    });
    document.addEventListener("msfullscreenchange", () => {
      this.isFullScreen = !this.isFullScreen
    });
  },
  destroyed() {
    document.removeEventListener("fullscreenchange", () => {
      this.isFullScreen = !this.isFullScreen
    });
    document.removeEventListener("mozfullscreenchange", () => {
      this.isFullScreen = !this.isFullScreen
    });
    document.removeEventListener("webkitfullscreenchange", () => {
      this.isFullScreen = !this.isFullScreen
    });
    document.removeEventListener("msfullscreenchange", () => {
      this.isFullScreen = !this.isFullScreen
    });
  },
  methods:{
    onPlayerTimeupdate(e){
      this.$emit("onPlayerTimeupdate", e)
    },
    onPlayerFullScreenchange(e){
      this.$emit("onPlayerFullScreenchange", e)
    },
    // 全屏
    async viewFullScreen(event) {
      event.stopPropagation();
      event.preventDefault();
      let el = event.path[1];
      if (this.isFullScreen) {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        } else if (document.msExitFullscreen) {
          document.msExitFullscreen();
        } else if (document.mozCancelFullScreen) {
          document.mozCancelFullScreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
        this.$emit("viewFullScreen", true)
      } else {
        if (el.requestFullscreen) {
          el.requestFullscreen();
        } else if (el.mozRequestFullScreen) {
          el.mozRequestFullScreen();
        } else if (el.msRequestFullscreen) {
          el.msRequestFullscreen();
        } else if (el.webkitRequestFullscreen) {
          el.webkitRequestFullScreen();
        }
        this.$emit("viewFullScreen", true)
      }
    },
          
  }, 
  components: {
    NestDroneInfo
  }
}
</script>

<style lang="scss" scoped>
  .video-item{
    position: relative;
    .icon_btn {
      width: .16rem !important;
      height: .16rem !important;
      position: absolute;
      right: .14rem;
      bottom: .07rem;
      z-index: 3;
      &.no_full {
        width: .16rem !important;
        height: .16rem !important;
        right: .14rem;
        bottom: .07rem;
      }
    }
    .msg_detail {
      position: absolute;
      top: .5rem;
      left: .5rem;
      z-index: 2;
    }
  }
  /deep/ .video-player {
    position: relative;
  }
  /deep/.vjs-tech {
    &:focus {
      outline: none;
    }
  }
  /deep/ .vjs-playback-rate, /deep/ .vjs-playback-rate-value,/deep/ .vjs-play-control, /deep/ .vjs-mute-control, /deep/ .vjs-volume-panel {
    width: 0.4rem;
    height: 0.4rem;
    line-height: 0.4rem;
  }

  /deep/.vjs-volume-control {
    display: none;
  }
  /deep/.video-js .vjs-play-progress:before {
    top: 50%;
    transform: translateY(-52%);
  }
  /deep/ .vjs-control-bar{
    height: 0.4rem;
    padding-right: 0.4rem;
  }
  /deep/.vjs-has-started.vjs-user-inactive.vjs-playing .vjs-control-bar{
    opacity: 1;
    height: 0.4rem;
    padding-right: 0.4rem;
  }   
  /deep/ .vjs-big-play-button {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }
</style>
