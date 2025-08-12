<template>
  <div class="sensor-panel-audio-volume-ctrl">
    <img src="../../../../../../../image/reset_audio.svg" @click="reset" title="重置" alt="">
    <div class="sensor-panel-audio-playback">
      <img v-show='!switchValue' title="循环播放" @click="handleAudioCtrlPlayback(true)" src="../../../../../../../image/blue/cycle.svg" alt="">
      <img v-show='switchValue' title="停止循环" @click="handleAudioCtrlPlayback(false)" :src="require(`../../../../../../../image/${$store.state.themes}/cycle_active.svg`)" alt="">
    </div>
    <div class="sensor-panel-audio-volume">
      <img src="../../../../../../../image/volume.svg" title="音量调节" @click="showVolumeChange" alt="">
      <transition name="el-fade-in-linear">
        <div class="volume_box" v-show="volumeChange">
          <span>音量</span>
          <el-slider
            v-model="volume"
            :show-tooltip="false"
            @change="handleVolumeChange"
          ></el-slider>
          <span>{{ volume }}%</span>
        </div>
      </transition>
      <!-- <img :src="require('../../../../../../../image/volume.png')" /> -->
    </div>

  </div>
</template>

<script>
const config = {
  "Content-type": "application/json",
};
export default {
  props: {
    nestId: Number || String,
    nestDeviceId:String,
    audioSettings: {
      type: Object,
      default: () => {},
    },
    isPlayActiveIndex: {
      type: Number,
      default: -1
    }
  },
  data() {
    return {
      volume: 0,
      switchValue: false,
      activeColor: this.$store.state.themes == 'blue' ? "#1CC1FF" : "#10FFF2",
      volumeChange:false
    }
  },
  mounted() {
    let audioSettings = localStorage.getItem("audioSettings")
    if (audioSettings) {
      audioSettings = JSON.parse(audioSettings)
      this.$emit("update:audioSettings", audioSettings)
      if (audioSettings[this.nestId]) {
        this.volume = Number(audioSettings[this.nestId].volume);
        this.switchValue = audioSettings[this.nestId].switchValue;
      } else {
        audioSettings = {}
        audioSettings[this.nestId] = {
          volume: 100, // 此处 原值 为 volume:value,
          switchValue: false,
          isPlayActiveIndex: null,
        }
        this.$emit("update:audioSettings", audioSettings)
      }
    }
  },
  methods:{
    showVolumeChange(){
      this.volumeChange = !this.volumeChange
    },
    // 重置喊话器
    async reset(){
      let res = await this.$get(`/appSensorAudio/reset/speaker/${this.nestDeviceId}`)
      if(res.code === 20000){

      } else {
        this.$message({
          type:'warning',
          message: res.msg
        })
      }
    },
    // 调节音量大小
    async handleVolumeChange(value) {
      try {
        // const res = await this.$post(
        //   "/accessory/set/speaker/volume",
        //   {
        //     nestId: this.nestId,
        //     volume: value,
        //   },
        //   config
        // );
        const res = await this.$get(
          `appSensorAudio/set/repeat/volume/${this.nestDeviceId}?volume=${value}`
        )
        if (res.code === 20000) {
          let setting = {...this.audioSettings}
          if(setting[this.nestId]){
            setting[this.nestId].volume = value
          } else {
            setting[this.nestId] = { volume: value }
          }
          this.$emit("update:audioSettings", setting)
          localStorage.setItem("audioSettings", JSON.stringify(setting));
        } else {
          this.$message.error(res.msg);
        }
      } catch (e) {
        this.$message.error("设置喊话器音量失败！请重试！");
      }
    },
    async handleAudioCtrlPlayback(flag) {
      try {
        // const res = await this.$post(
        //   "/accessory/set/if/repeat/play",
        //   {
        //     nestId: this.nestId,
        //     repeat: flag ? 1 : 0,
        //   },
        //   config
        // );
        const res = await this.$get(
          `appSensorAudio/set/repeat/audio/${this.nestDeviceId}?isRepeat=${flag ? true : false}`
        )
        if (res.code === 20000) {
          // this.$message.success(flag ? "开启重复播放成功！" : "关闭重复播放成功！");
          let setting = {...this.audioSettings}
          if(setting[this.nestId]){
            setting[this.nestId].switchValue = flag
          } else {
            setting[this.nestId] = { switchValue: flag }
          }
          this.$emit("update:audioSettings", setting)
          localStorage.setItem("audioSettings", JSON.stringify(setting));
          this.$emit("changeLoop", flag)
          this.switchValue = flag
        } else {
          this.$message.error(res.msg);
          this.switchValue = !flag;
        }
      } catch (e) {
        this.$message.error("设置重复播放失败！请重试");
        this.switchValue = !flag;
      }
    },
  }, 
  components: {
          
  }
}
</script>

<style lang="scss" scoped>
  .sensor-panel-audio-volume-ctrl {
    display: flex;
    height: .25rem;
    .sensor-panel-audio-playback {
      margin:0 .1rem;
    }
    .sensor-panel-audio-volume{
      position: relative;
      .volume_box{
        position: absolute;
        top: -.35rem;
        right: -.15rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 2.36rem;
        height: .32rem;
        padding: 0 .1rem;
        border-radius: 2px;
        background: rgba(0,0,0,0.8);
        box-sizing: border-box;
      }
    }

  }

  .sensor-panel-audio-playback {
    text-align: center;
    span {
      display: block;
    }
  }
  .reset{
    border: 1px solid #707070;
    padding: 0.03rem 0.1rem;
    font-size: 0.14rem;
    &:hover{
      color: #0eb1a6;
      border: 1px solid #0eb1a6;
    }
  }
  /deep/ .el-slider {
    width: 1.5rem;
  }
  /deep/.el-slider__runway{
    height: .04rem;
  }
  /deep/.el-slider__button{
    width: .1rem;
    height: .1rem;
  }
  /deep/ .el-slider.is-vertical {
    right: -20%;
  }
</style>
