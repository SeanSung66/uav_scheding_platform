<template>
  <div class="tcPlayerComponent" :id="`${playerId}tcPlayer`" @click="handleTcplayer" @dblclick="viewFullScreen($event)"></div>
</template>

<script>
export default {
  data(){
    return{
      playerId: (Math.random() * 1000).toFixed(0),
      player: null,
      webRtcUrl:null,
      status:1,
    }
  },
  props: {
    options: {
      type: Object,
      required: true,
      default: function() {
        return {};
      },
    },
  },
  mounted(){
    this.createWebRtcUrl(this.options.sources[0].src)
    this.player = this.createVideo();
  },
  methods:{
    handleTcplayer(){
      if(this.player){
        if(!this.player.playing()){
          this.player.play()
        }
      }
    },
    createVideo(){
      console.log('this.webRtcUrl: ', this.webRtcUrl);
      if(!this.webRtcUrl){
        this.$message.error('播放地址错误')
        return
      }
      let player = new TcPlayer(`${this.playerId}tcPlayer`, {
          "webrtc": this.webRtcUrl,
          "autoplay": true,  
          "volume": 0,
          "controls": 'none',    
          "wording": {
              1001: "网络错误",
              2002: "调用拉流接口失败",
              2003: "连接失败"
          },
          "listener": msg =>{
              if(msg.type == 'load' || msg.type == 'play'){
                  console.log('msg: ', msg);
              }
          }
      });
      return player
    },
    // 生成webrtc地址
    createWebRtcUrl(url){
      if(url.indexOf('live.iflyer360.com') != -1){
        if(url.indexOf('https') != -1){
          this.webRtcUrl = url.replace(/https/, "webrtc")
        }else{
          this.webRtcUrl = url.replace(/http/, "webrtc")
        }
        this.webRtcUrl = this.webRtcUrl.substring(0,this.webRtcUrl.length-4)
      }
    },
    //双击事件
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
  destroyed(){
    this.player && this.player.destroy()
  }
}
</script>

<style lang="scss">
.tcPlayerComponent{
  width: 100%;
  height: 100%;
  background-color: #000;
  .vcp-player{
      width: 100% !important;
      height: 100% !important;
      video{
          width: 100% !important;
          height: 100% !important;
      }
  }
  .vcp-error-tips{
      height: auto;
      top: 50%;
      transform: translateY(-50%);
      margin-top:0;
      font-size: .14rem;
  }
}
video {
    object-fit: fill !important;
}
</style>