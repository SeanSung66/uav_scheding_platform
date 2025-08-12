<template>
  <div class="video-player-content" @dblclick="viewFullScreen">
    <video
      ref="videoPlayer"
      class="video-player-main"
      autoplay="autoplay"
      muted="muted"
    ></video>
  </div>
</template>

<script>
import videojs from "video.js";
import "videojs-flvjs-es6";

const DEFAULT_EVENTS = [
  "loadeddata",
  "canplay",
  "canplaythrough",
  "play",
  "pause",
  "waiting",
  "playing",
  "ended",
  "error",
];

export default {
  props: {
    options: {
      type: Object,
      required: true,
      default: function() {
        return {};
      },
    },
  },
  data() {
    return {
      player: null,
      status: 1,
      isPausedPlayer: false,
      timeupdate: 0,
      updateTimeRecord: [],
      bufferedEnd: 0,
    };
  },
  mounted() {
    this.player = this.createVideo();
  },
  beforeDestroy() {
    if (this.player) {
      this.player.dispose();
    }
  },
  methods: {
    onPlayerReady() {
      const events = DEFAULT_EVENTS;
      const onEdEvents = {};
      for (let i = 0; i < events.length; i++) {
        if (
          typeof events[i] === "string" &&
          onEdEvents[events[i]] === undefined
        ) {
          ((event) => {
            onEdEvents[event] = null;
            this.player.on(event, () => {
              this.playerState({ [event]: true });
            });
          })(events[i]);
        }
      }
      this.player.on("timeupdate", () => {
        this.playerState({ timeupdate: this.player.currentTime() });
      });
    },
    playerState(event) {
      if (event.play && this.isPausedPlayer) {
        let cur = this.player.currentTime();
        let end = this.player.bufferedEnd();
        if (end - cur > 0.15) {
          this.isPausedPlayer = false;
          this.player.currentTime(end - 0.1);
        }
      }

      if (event.pause) {
        setTimeout(() => {
          this.isPausedPlayer = true;
        }, 300);
      }

      if (event.timeupdate) {
        if (event.timeupdate === this.timeupdate) {
          // 网络较差也会出现同样的timeupdate
          this.updateTimeRecord.push(event.timeupdate);
          if (this.updateTimeRecord.length > 50) {
            // 直播断流重新加载视频
            this.$emit("handle-reload-video");
          }
        } else {
          this.updateTimeRecord = [];
          this.timeupdate = event.timeupdate;
        }
      }


      // 直播延迟超过3秒
      if (this.player.bufferedEnd() - event.timeupdate > 3) {
        this.player.currentTime(this.player.bufferedEnd() - 0.1);
      }


      // 直播卡住
      if (this.player.bufferedEnd() > 10000) {
        this.$emit("handle-reload-video");
      }
    },
    createVideo() {
      return videojs(
        this.$refs.videoPlayer,
        {
          ...this.options,
          autoplay: true,
          controls: false,
          controlBar: false,
          bigPlayButton: false,
          errorDisplay: false,
          textTrackDisplay: false,
          captionSettingsMenuItem: false,
          preload: "auto",
          techOrder: ["html5", "flvjs"], // 兼容顺序
          flvjs: {
            mediaDataSource: {
              type: "flv",
              isLive: true,
              cors: true,
              withCredentials: false,
              hasAudio: false,
            },
            config: {
              enableWorker: true,
              enableStashBuffer: true,
              stashInitialSize: 128,
              lazyLoad: false,
              autoCleanupSourceBuffer: true,
            },
          },
        },
        this.onPlayerReady
      );
      
    },
    viewFullScreen() {
      if (this.status == 1) {
        this.player.requestFullscreen();
        this.status = 2;
      } else if (this.status == 2) {
        this.player.exitFullscreen();
        this.status = 1;
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.video-player-content {
  width: 100%;
  height: 100%;
  .video-player-main {
    width: 100%;
    height: 100%;
    object-fit: fill;
    /deep/ .vjs-tech {
      width: 100%;
      // height: 100%;
      height: 100%;
      object-fit: fill;
    }
    /deep/.vjs-caption-settings {
      display: none;
    }
  }
}

/deep/ .vjs-waiting .vjs-loading-spinner {
  display: none !important;
}
</style>
