<template>
  <div class="videoCommon">
    <!-- <VideoJs
      v-if="usePlayer == 0"
      :options="playerOptions"
      @handle-reload-video="handleReloadVideo"
    /> -->
    <div class="default-bg" v-if="msg">
      <img src="../../../image/signal.svg" alt="">
      <span>视频信号未连接</span>
    </div>
    <FlvJs
      class="video"
      v-if="usePlayer == 1"
      :videoUrl="playerOptions.sources[0].src"
    />
    <NodePlayer
      class="video"
      v-if="usePlayer == 2"
      :options="playerOptions"
    />
    <TcPlayer
      class="video"
      v-if="usePlayer == 3"
      :options="playerOptions"
    />

  </div>
</template>

<script>
import TcPlayer from "@/components/common/tcPlayer.vue"
import NodePlayer from '@/components/common/nodePlayer.vue'
import VideoJs from '@/components/common/videoJs.vue'
import FlvJs from '@/components/common/flvJs.vue'
export default {
  props:{
    playerOptions:Object,
    usePlayer:Number,
    msg: {
      default: false,
      type: Boolean
    }
  },
  mounted(){
    // console.log(this.playerOptions.sources[0].src);
  },
  methods:{
    handleReloadVideo(){
      this.$emit('handle-reload-video')
    }
  },
  components: {
    TcPlayer,
    NodePlayer,
    VideoJs,
    FlvJs
  },
};
</script>

<style lang="scss" scoped>
.videoCommon{
  position: relative;
  width: 100%;
  height: 100%;
  .default-bg {
    width: 100%;
    height: 100%;
    position: absolute;
    top: 0;
    left: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    font-size: 0.14rem;
    color: #6e6e6e;
    background: rgba(0, 0, 0, 0.4);
    img {
      width: 0.48rem;
      margin-bottom: 0.16rem;
    }
  }
  .video{
    position: absolute;
    z-index: 1;
  }
}
</style>