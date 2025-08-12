<template>
  <div class="sensor-panel-audio-volume-ctrl">
    <div class="sensor-panel-audio-volume">
      <span>{{ volume }}%</span>
      <el-slider
        v-model="volume"
        vertical
        height=".8rem"
        :show-tooltip="false"
        @change="handleVolumeChange"
      ></el-slider>
      <img :src="require('../../../images/volume.png')" />
    </div>
    <div class="sensor-panel-audio-playback">
      <el-switch
        v-model="switchValue"
        inactive-color="rgba(153, 153, 153, 1)"
        :active-color="activeColor"
        :disabled="isPlayActiveIndex!==-1"
        @change="handleAudioCtrlPlayback"
      ></el-switch>
      <span>循环播放</span>
      <span class="reset" @click="reset">重置</span>
    </div>
  </div>
</template>

<script>
const config = {
  "Content-type": "application/json",
};
export default {
  props: {
    nestId: Number,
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
          volume: value,
          switchValue: false,
          isPlayActiveIndex: null,
        }
        this.$emit("update:audioSettings", audioSettings)
      }
    }
  },
  methods:{
    // 重置喊话器
    reset(){
      this.$get(`/nestSensorAudio/reset/speaker/${this.nestId}`).then((res) => {
        if(res.code === 20000){
          this.$message({
            type:'success',
            message: "重置成功"
          })
        } else {
          this.$message({
            type:'warning',
            message: res.msg
          })
        }
      })
    },
    async handleVolumeChange(value) {
      try {
        const res = await this.$post(
          "/accessory/set/speaker/volume",
          {
            nestId: this.nestId,
            volume: value,
          },
          config
        );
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
        const res = await this.$post(
          "/accessory/set/if/repeat/play",
          {
            nestId: this.nestId,
            repeat: flag ? 1 : 0,
          },
          config
        );
        if (res.code === 20000) {
          this.$message.success(flag ? "开启重复播放成功！" : "关闭重复播放成功！");
          let setting = {...this.audioSettings}
          if(setting[this.nestId]){
            setting[this.nestId].switchValue = flag
          } else {
            setting[this.nestId] = { switchValue: flag }
          }
          this.$emit("update:audioSettings", setting)
          localStorage.setItem("audioSettings", JSON.stringify(setting));
          this.$emit("changeLoop", flag)
        } else {
          this.$message.error(res.msg);
          this.switchValue = !this.switchValue;
        }
      } catch (e) {
        this.$message.error("设置重复播放失败！请重试");
        this.switchValue = !this.switchValue;
      }
    },
  }, 
  components: {
          
  }
}
</script>

<style lang="scss" scoped>
  .reset{
    border: 1px solid #707070;
    padding: 0.03rem 0.1rem;
    font-size: 0.14rem;
    &:hover{
      color: #0eb1a6;
      border: 1px solid #0eb1a6;
    }
  }
  .sensor-panel-audio-volume-ctrl {
    height: 100%;
    width: 0.72rem;
    border-left: 1px solid rgba(255, 255, 255, 0.2);
    padding-left: 0.1rem;
    .sensor-panel-audio-playback {
      text-align: center;
      span {
        display: block;
      }
    }
  }
  .sensor-panel-audio-volume {
    padding: 0.1rem 0 0 0;
    margin-left: 0.02rem;
    text-align: center;
  }
  .sensor-panel-audio-playback {
    text-align: center;
    span {
      display: block;
    }
  }
  /deep/ .el-slider {
    margin: 0.08rem 0;
  }
  /deep/ .el-slider.is-vertical {
    right: -20%;
  }
</style>
