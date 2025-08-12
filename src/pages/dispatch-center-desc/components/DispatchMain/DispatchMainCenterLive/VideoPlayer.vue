<template>
  <div class="video-player-content" @dblclick="viewFullScreen">
    <canvas
      v-if="$route.query.type == 100 && $route.query.flv != 1"
      :id="`videoPlayer_${nodePlayerId}`"
      style="width: 100%; height: 100%; background-color: black"
    >
    </canvas>
    <video
      v-else
      ref="videoPlayer"
      class="video-player-main"
      autoplay="autoplay"
      muted="muted"
    ></video>
    <div class="default-bg" v-if="msg">
      <img src="../../../image/signal.svg" alt="">
      <span>视频信号未连接</span>
    </div>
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
  name: "VideoPlayer",
  props: {
    options: {
      type: Object,
      required: true,
      default: function() {
        return {};
      },
    },
    msg: {
      default: true,
      type: Boolean
    }
  },
  data() {
    return {
      player: null,
      status: 1,
      isReloadVideo: false,
      isPausedPlayer: false,
      timeupdate: 0,
      updateTimeRecord: [],
      bufferedEnd: 0,
      bufferedEndRecord: [],
      nodePlayerId: (Math.random() * 1000).toFixed(0),
    };
  },
  mounted() {
    this.videoTimer = null
    this.player = this.createVideo();
  },
  beforeDestroy() {
    if (this.player) {
      if (this.$route.query.type == 100) {
        this.player.stop();
        this.player.release();
      } else {
        this.player.dispose();
      }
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

      // this.player.on("progress", () => {
      //     // let end = this.player.bufferedEnd();
      //     // let cur = this.player.currentTime();
      //     // console.log(end, 'playerEndTime');
      //     // console.log(cur, 'playerCurTime');

      //     // 避免直播窗口初始化失败，无法显示直播内容
      //     // if (!cur) {
      //     //     // bufferedEnd 有可能为 0
      //     //     let bufferedEnd = end || 0.1;
      //     //     this.player.currentTime(bufferedEnd);
      //     // }

      //     // console.log(end, cur);
      //     // console.log(end - cur);

      //     //  延时超过3秒跳帧
      //     // if (end - cur > 3) {
      //     //     this.player.currentTime(end - 0.1);
      //     // }
      //     this.playerState({ bufferedEnd: this.player.bufferedEnd() })

      // });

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

      // console.log('check', this.player.bufferedEnd(), event.timeupdate);

      // 直播延迟超过3秒
      if (this.player.bufferedEnd() - event.timeupdate > 3) {
        this.player.currentTime(this.player.bufferedEnd() - 0.1);
      }

      // console.log(this.player.bufferedEnd());
      // if (this.player.bufferedEnd()) {
      //     if (this.player.bufferedEnd() === this.bufferedEnd) {
      //         this.bufferedEndRecord.push(this.player.bufferedEnd());
      //         // console.log(this.bufferedEndRecord.length);
      //         if (this.bufferedEndRecord.length > 5) {
      //             // this.$emit('handle-reload-video');
      //             // this.player.dispose();
      //             // this.player = this.createVideo();
      //         }
      //     } else {
      //         this.bufferedEndRecord = [];
      //         this.bufferedEnd = this.player.bufferedEnd()
      //     }
      // }

      // 直播卡住
      if (this.player.bufferedEnd() > 10000) {
        this.$emit("handle-reload-video");
      }
    },
    createVideo() {
      if (this.$route.query.type == 100) {
        if (this.$route.query.flv) {
          let FlvJs = require("@/components/common-live/flv/flv.js").default
          if (FlvJs.isSupported()) {
            let flvConfig = require("@/components/common-live/flvConfig").flvConfig
            let ref = "tuchuan"
            let player = null
            let enableStashBuffer = flvConfig[ref].enableStashBuffer;
            // 配置到flvConfig.js里面设置
            this.$nextTick(() => {
              player = FlvJs.createPlayer(
                {
                  type: "flv",
                  isLive: flvConfig[ref].isLive,
                  url: this.options.sources[0].src,
                  hasAudio: false,
                },
                {
                  enableWorker: flvConfig[ref].enableWorker,
                  enableStashBuffer: enableStashBuffer,
                  stashInitialSize: flvConfig[ref].stashInitialSize,
                  isLive: flvConfig[ref].isLive,
                  lazyLoad: flvConfig[ref].lazyLoad,
                  lazyLoadMaxDuration: flvConfig[ref].lazyLoadMaxDuration,
                  lazyLoadRecoverDuration:
                    flvConfig[ref].lazyLoadRecoverDuration,
                  deferLoadAfterSourceOpen:
                    flvConfig[ref].deferLoadAfterSourceOpen,
                  autoCleanupMaxBackwardDuration:
                    flvConfig[ref].autoCleanupMaxBackwardDuration,
                  autoCleanupMinBackwardDuration:
                    flvConfig[ref].autoCleanupMinBackwardDuration,
                  statisticsInfoReportInterval:
                    flvConfig[ref].statisticsInfoReportInterval,
                  fixAudioTimestampGap: flvConfig[ref].fixAudioTimestampGap,
                }
              );
              player.attachMediaElement(this.$refs.videoPlayer);
              player.load();
              setTimeout(() => {
                player.play();
                // player.on(FlvJs.Events.MEDIA_INFO, (flvPlayer) => {
                //   console.log("flvPlayer: ", flvPlayer);
                // });
                player.on("error", (err) => {
                  player = null;
                });
                return player
              }, 100);
              this.videoTimer = setInterval(() => {
                if(!player) {
                  clearInterval(this.videoTimer)
                  return
                }
                if (player.buffered.length <= 0) {
                  return;
                } else {
                  let end = player.buffered.end(0);
                  let diff = end - player.currentTime;
                  if (diff >= 0.05) {
                    player.currentTime = end - 0.05;
                  }
                }
              }, 1 * 1000);
            });
          }
        } else {
          if(!this.options.sources[0].src){
            return
          }
          let player;
          NodePlayer.load(() => {
            player = new NodePlayer();
            player.setView(`videoPlayer_${this.nodePlayerId}`);
            player.useWCS();
            player.setScaleMode(2);
            player.setBufferTime(10);
            player.setVolume(0.0);
            console.log(
              "NodePlayer Init",
              this.nodePlayerId,
              this.options.sources[0].src,
              player
            );
            setTimeout(() => {
              player.start(this.options.sources[0].src);
              // player.start('http://flv.bdplay.nodemedia.cn/live/bbb.flv');
              // player.start('http://live.iflyer360.com/live/outside_7c6fb708.flv');
            }, 100);
            player.on("start", (res) => {
              console.log("Nodeplayer Start", res);
            });
            player.on("stop", (res) => {
              console.log("Nodeplayer Stop", res);
            });
            player.on("error", (e) => {
              console.log("NodePlayer Error", e);
            });
            player.on("stats", s => {
                console.log(s);
            });
          });
          return player;
        }
      } else {
        return videojs(
          this.$refs.videoPlayer,
          {
            autoplay: true,
            controls: false,
            controlBar: false,
            bigPlayButton: false,
            errorDisplay: false,
            textTrackDisplay: false,
            captionSettingsMenuItem: false,
            preload: "auto",
            ...this.options,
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
      }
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
  display: flex;
  .video-player-main {
    width: 100%;
    height: 100%;
    object-fit: fill;
    z-index: 2;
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
  .default-bg {
    width: 100%;
    height: 100%;
    position: absolute;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    font-size: 0.14rem;
    color: #6e6e6e;
    background: rgba(0, 0, 0, 0.4);
    z-index: 1;
    img {
      width: 0.48rem;
      margin-bottom: 0.16rem;
    }
  }
}

/deep/ .vjs-waiting .vjs-loading-spinner {
  display: none !important;
}
</style>
