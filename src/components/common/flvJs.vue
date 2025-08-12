<template>
  <div class="flv-player-content" @dblclick="viewFullScreen($event)">
    <video
      ref="flvJs"
      class="flv-player-main"
      autoplay="autoplay"
      muted="muted"
    ></video>
  </div>
</template>

<script>
export default {
  props: {
    videoUrl: {
      type: String,
      default:''
    },
  },
  data() {
    return {
      player: null,
      status: 1,
      videoTimer:null,
      lastDecodedFrame:0,
      someTimer:null,
      windowShow:true,
      prepareDestroyVideo:null
    };
  },
  mounted() {
    this.createVideo();
    document.addEventListener('webkitvisibilitychange', this.listenerWindow)
  },
  beforeDestroy() {
    if (this.player) {
        this.player.destroy();
    }
    clearInterval(this.videoTimer)
    clearTimeout(this.someTimer)
    document.removeEventListener('webkitvisibilitychange', this.listenerWindow)
  },
  methods: {
    // 监听页面显示隐藏
    listenerWindow(){
      if (document.webkitVisibilityState === 'visible') {
        // console.log("页面显示")
        if(this.prepareDestroyVideo){
          clearTimeout(this.prepareDestroyVideo)
          this.prepareDestroyVideo = null
        }else{
          this.createVideo()
        }
        this.windowShow = true
      } else {
        // console.log("页面隐藏")
        this.prepareDestroyVideo = setTimeout(()=>{
          this.player.destroy();
          this.player = null 
          this.prepareDestroyVideo = null
        },5000)
        this.windowShow = false
        clearInterval(this.someTimer)
      }
    },
    createVideo() {
      let FlvJs = require("@/components/common-live/flv/flv.js").default

      if (FlvJs.isSupported()) {
        let flvConfig = require("@/components/common-live/flvConfig").flvConfig
        let ref = 'tuchuan'
        // 配置到flvConfig.js里面设置
        this.$nextTick(() => {
          this.player = FlvJs.createPlayer(
            {
              type: "flv",
              isLive: flvConfig[ref].isLive,
              url: this.videoUrl,
              hasAudio: false,
            },
            {
              enableWorker: flvConfig[ref].enableWorker,
              enableStashBuffer: flvConfig[ref].enableStashBuffer,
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
          this.player.attachMediaElement(this.$refs.flvJs);
          this.player.load();
          setTimeout(() => {
            this.player.play();
            // this.player.on(FlvJs.Events.MEDIA_INFO, (flvPlayer) => {
            //   console.log("flvPlayer: ", flvPlayer);
            // });
            this.player.on("error", (err) => {
              // this.player = null;
            });
            this.player.on("statistics_info", (res)=> {
              // if(this.videoUrl == 'http://live.iflyer360.com/live/1eaa0b59.flv'){
              //   console.log('res.decodedFrames: ', res.decodedFrames);
              // }
              if (this.lastDecodedFrame == 0) {
                this.lastDecodedFrame = res.decodedFrames;
                return;
              }
              if (this.lastDecodedFrame != res.decodedFrames) {
                if(this.someTimer){
                  clearTimeout(this.someTimer)
                  this.someTimer = null
                }
                this.lastDecodedFrame = res.decodedFrames;
              } else {
                this.lastDecodedFrame = 0;
                if (this.player) {
                  if(!this.someTimer){
                    this.someTimesRefreshVideo()
                  }
                }
              }
            });
          }, 100);
          this.videoTimer = setInterval(() => {
            if(!this.player) return
            if(!this.windowShow) return
            if (this.player.buffered.length <= 0) {
              return;
            } else {
              let end = this.player.buffered.end(0);
              let diff = end - this.player.currentTime;
              if (diff >= 2) {
                this.player.currentTime = end - 0.5;
              }
            }
          }, 5 * 1000);
        });
      }
    },
    someTimesRefreshVideo(){
      if(!this.windowShow) return
      this.someTimer = setTimeout(() => {
        this.player.destroy();
        this.player= null;
        setTimeout(()=>{
          this.createVideo();
        },200)
      }, 1000 * 5);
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
  },
};
</script>

<style lang="scss" scoped>
.flv-player-content {
  width: 100%;
  height: 100%;
  .flv-player-main {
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
