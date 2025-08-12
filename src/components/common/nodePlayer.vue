<template>
  <div class="video-player-content" @dblclick="viewFullScreen">
    <canvas
      :id="`videoPlayer_${nodePlayerId}`"
      style="width: 100%; height: 100%; background-color: black"
    ></canvas>
  </div>
</template>

<script>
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
      nodePlayerId: (Math.random() * 1000).toFixed(0),
    };
  },
  mounted() {
    this.player = this.createVideo();
  },
  beforeDestroy() {
    if (this.player) {
      this.player.release();
    }
  },
  methods: {
    createVideo() {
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
