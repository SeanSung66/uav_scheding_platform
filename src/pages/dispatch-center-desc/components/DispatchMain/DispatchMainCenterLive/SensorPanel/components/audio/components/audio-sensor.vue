<template>
  <div class="audio-sensor">
    <ul class="sensor-panel-audio" v-if="audioList.length">
      <li
        class="sensor-panel-audio-item"
        v-for="(item, i) in audioList"
        :key="i"
      >
        <div class="sensor-panel-audio-content">
          <div class="sensor-panel-audio-active-warp">
            <span
              class="sensor-panel-audio-active"
              v-show="isPlayActiveIndex === i"
            ></span>
          </div>
          <el-form
            class="sensro-panel-audio-edit"
            v-if="curEditActiveIndex === i"
          >
            <el-input
              :value="item.fileName"
              @input="(value) => handleAudioFileNameInput(value, i)"
            ></el-input>
          </el-form>
          <div class="sensor-panel-audio-name" v-else>{{ item.fileName }}</div>
        </div>
        <div
          class="sensro-panel-audio-edit-btns"
          v-if="curEditActiveIndex === i"
        >
          <el-button size="mini" @click="handleConfirmAudioFileName"
            >确定</el-button
          >
          <el-button size="mini" @click="handleCancelAudioFileName"
            >取消</el-button
          >
        </div>
        <div class="sensor-panel-audio-ctrl" v-else>
          <el-tooltip effect="dark" placement="top-start" content="编辑名称">
            <img
              style="margin: 0 0.16rem"
              :src="require('../../../../../../../image/edit.png')"
              @click="handleAudioCtrlEdit(item, i)"
              alt="编辑名称"
            />
          </el-tooltip>
          <el-tooltip effect="dark" placement="top-start" content="删除">
            <i
              style="font-size:0.2rem"
              class="el-icon-delete"
              @click="handleAudioDel(item, i)"
              alt="删除"
            />
          </el-tooltip>
          <el-tooltip effect="dark" placement="top-start" content="播放">
            <img
              style="margin-left:0.16rem"
              class="sensor-panel-audio-ctrl-play"
              :src="require('../../../../../../../image/play.png')"
              @click="handleAudioCtrlPlay(item, i)"
              alt="播放"
            />
          </el-tooltip>
           <!-- v-if="isPlayActiveIndex === i" -->
          <el-tooltip effect="dark" placement="top-start" content="停止">
            <img
              style="margin-left:0.16rem"
              class="sensor-panel-audio-ctrl-play"
              :src="require('../../../../../../../image/stop.png')"
              @click="handleAudioCtrlStop(item, i)"
              alt="停止"
            />
          </el-tooltip>
          <!-- <span class="audioTime" v-if="item.audioUrl">
            {{currentAudio.id === item.id ? getHis(currentTime) : '00:00'}} / {{item.audioTime}}
          </span> -->
        </div>
      </li>
    </ul>
    <div class="nodata" v-else>
      暂无数据
    </div>
    <VolumeControl
      ref="volumeControl"
      class="volumeControl"
      :nestId="nestId"
      :nestDeviceId="nestDeviceId"
      :audioSettings.sync="audioSettings"
      :isPlayActiveIndex="isPlayActiveIndex"
      @changeLoop="changeLoop"
    ></VolumeControl>
    <audio ref="audio" v-show="false" :src="`http://${wsBaseUrl}${currentAudio.audioUrl}`" :controls="false" :autoplay="false"  @ended="end" @error="error" @timeupdate="updateTime" :loop="isLoop"></audio>
  </div>
</template>
<script>
import {setHis} from "../../../../../../../../system-setup/components/audio-manage/unit/tool"
import VolumeControl from "./volumeControl"
const config = {
  "Content-type": "application/json",
};

export default {
  props: {
    nestId: Number,
    nestDeviceId:String,
    currentView: {
      default: function () {
        return {};
      },
      type: Object,
    },
    audioListWS:Array,
  },
  data() {
    return {
      isPlayActiveIndex: -1,
      curEditActiveIndex: null,
      editAudioList: [],
      editAudio: {},
      audioSettings: {},
      currentAudio:{}, // 当前播放的音频
      currentTime: "00:00", // 音频当前时间
      isLoop: false,
      audioList:[],
    };
  },
  watch: {
    "currentView.key": {
      handler(nextValue) {
        if (nextValue === 0) {
          this.getAudioList()
        }
      },
      immediate: true
    },
    isPlayActiveIndex(newVal){
      this.$nextTick(()=>{
        const audio = this.$refs.audio;
        if(newVal === 1) {
          audio.pause()
        } else {
          audio.currentTime = 0
          audio.play()
        }
      });
    }
  },
  computed:{
    getHis(){
      return function (data) {
        return setHis(data);
      };
    },
  },
  created() {
    // 页面打开前发送获取列表的请求 
    this.getAudioList();
  },
  mounted() {
    this.isLoop =JSON.parse(localStorage.getItem("audioSettings"))[this.nestDeviceId] ? JSON.parse(localStorage.getItem("audioSettings"))[this.nestDeviceId].switchValue : false;
    this.getServerAudioInterVal();
  },
  methods: {
    // 递归 huoq
    getServerAudioInterVal(){
      if(this.audioListWS.length > 0) {
        this.getServerAudioList()
      }else{
        setTimeout(() => {
          this.getServerAudioInterVal();
        }, 1000);
      }
    },
    // 切换循环播放
    changeLoop(flag) {
      this.isLoop = flag
    },
    // 音频播放结束
    end() {
      this.isPlayActiveIndex = -1
    },
    // 音频时间更新
    updateTime(e){
      this.currentTime = e.target.currentTime;
      this.percentage = (e.target.currentTime / e.target.duration) * 100 || 0
    },
    // 获取音频列表
    async getAudioList(){
      const resWs = await this.$get(`/appSensorAudio/get/audio/list/${this.nestDeviceId}`)
      if (resWs.code === 20000) {
        console.log("请求音频列表成功");
      }else{
        this.$message.error("请求音频列表出错-http请求错误：")
      }
    },
    // 获取服务器音频列表
    getServerAudioList(){
      console.log("getServerAudioList");
      this.$get("/appSensorAudio/all/list",{
        deviceId: this.nestDeviceId,
      }).then((res)=>{
        if(res.code === 20000){
          console.log("处理音频列表:", this.audioListWS);
          this.serverAudioList = res.param.list
          this.audioList = this.audioListWS.map((audio) => {
            let serverData = {}
            res.param.list.forEach((sAudio) => {
              if(audio.fileName === sAudio.audioName) {
                serverData = {
                  audioUrl: sAudio.audioUrl,
                  audioTime: sAudio.audioTime,
                  id: sAudio.id,
                }
              }
            })
            return {
              ...audio,
              ...serverData
            }
          })
        } else {
          console.log('获取服务器音频列表失败: ', res.msg);
        }
      }).catch((e) => {
        console.log('获取服务器音频列表失败: ', e);
      });
    },
    handleAudioDel(item, curIndex) {
      this.$get(`/appSensorAudio/delete/speaker/audio/${this.nestDeviceId}?indexStr=${String(curIndex+1)}`,
      ).then((res) => {
        if (res.code === 20000) {
          setTimeout(() => {
            this.getAudioList()  
          }, 500);
          // this.$message.success("删除音频成功");
        } else {
          this.$message.error(res.msg);
        }
      })
    },
    handleAudioFileNameInput(value, curIndex) {
      this.audioList = this.audioList.map((item, i) => {
        return {
          ...item,
          fileName: i === curIndex ? value : item.fileName,
        };
      });
      this.editAudio = this.audioList.find((item, i) => i === curIndex);
      this.editAudio.index=curIndex;
    },
    async handleConfirmAudioFileName() {
      //   this.curEditActiveIndex = null; // 需要注释
      //   this.editAudioList = this.audioList;
      //   this.$message.success("修改音频名称成功");
      try {
        const res = await this.$get(
          `appSensorAudio/rename/audio/${this.nestDeviceId}?name=${this.editAudio.fileName}&index=${this.editAudio.index+1}`,
        )
        if (res.code === 20000) {
          this.curEditActiveIndex = null;
          this.editAudioList = this.audioList;
          // this.$message.success("修改音频名称成功");
        } else {
          this.$message.error(res.msg);
        }
      } catch (e) {
        this.$message.error("修改音频名称失败！请重试！");
      }
    },
    handleCancelAudioFileName() {
      this.curEditActiveIndex = null;
      // this.audioList = this.editAudioList;
    },
    handleAudioCtrlEdit(curAudio, curIndex) {
      this.curEditActiveIndex = curIndex;
      this.editAudio = curAudio
    },
    async handleAudioCtrlPlay(curAudio, curIndex) {
      try {
        const res = await this.$get(
          `/appSensorAudio/play/audio/${this.nestDeviceId}?index=${curIndex+1}`
        )
        if (res.code === 20000) {
          this.isPlayActiveIndex = curIndex;
          this.isPlayActive = true;
          // 监听webSocket 接口
          if(curAudio.audioUrl) {
            // this.$message.success("音频播放成功！");
            this.currentAudio = curAudio;
          } else {
            this.$message.warning("当前音频在喊话器播放成功，但与服务器无法匹配，平台无法播放");
          }
          this.audioSettings[this.nestId].isPlayActiveIndex = curIndex;
          localStorage.setItem("audioSettings", JSON.stringify(this.audioSettings));
        } else {
          // this.isPlayActive = false;
          this.$message.error(res.msg);
        }
      } catch (e) {
        console.log(e);
        // this.isPlayActive = false;
        this.$message.error("当前音频播放失败！请重试！");
      }
    },
    async handleAudioCtrlStop(curAudio, curIndex) {
      if (this.isPlayActiveIndex == -1 || this.isPlayActiveIndex != curIndex) return;
      try {
        const res = await this.$get(
          `appSensorAudio/stop/audio/${this.nestDeviceId}`
        )
        if (res.code === 20000) {
          this.isPlayActiveIndex = -1;
          // this.$message.success("当前音频停止成功！");
          const audio = this.$refs.audio;
          audio.pause()
        } else {
          this.isPlayActiveIndex = -1;
          this.$message.error(res.msg);
        }
      } catch (e) {
        this.isPlayActiveIndex = -1;
        this.$message.error("当前音频停止失败！请重试！");
      }
    },
    // 音频播放失败
    error(e){
      console.log('音频播放失败e: ', e);
      // this.$message({
      //   type:'error',
      //   message: "音频播放失败"
      // })
    },
  },
  components:{
    VolumeControl
  }
};
</script>

<style lang="scss" scoped>
.audio-sensor {
  // height: 2.16rem;
  position: relative;
  display: flex;
  justify-content: space-between;
  height: calc(100% - .74rem);
  padding: 0 .35rem;
  color: #fff;
  box-sizing: border-box;
  .nodata {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: .16rem;
  }
  .volumeControl{
    position: absolute;
    top: -.4rem;
    right: .4rem;
  }
  .sensor-panel-audio {
    // padding-top: 0.23rem;
    overflow: auto;
    &::-webkit-scrollbar {
      width: 0.05rem;
      height: 0.4rem;
    }
    &::-webkit-scrollbar-thumb {
      border-radius: 0.1rem;
      background: rgba(255, 255, 255, 0.6);
    }
    &::-webkit-scrollbar-track {
      opacity: 0;
    }
    .sensor-panel-audio-item {
      width: 100%;
      height: 0.45rem;
      line-height: 0.32rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      .audioTime {
        margin: auto 0.16rem;
      }
      .sensor-panel-audio-content {
        display: flex;
        align-items: center;
        .sensor-panel-audio-name {
          //   position: relative;
        }
        .sensro-panel-audio-edit {
          margin-right: 0.1rem;
          .el-input {
            .el-input__inner {
              background-color: transparent;
              @include borderColor("mainColor");
              color: #fff;
            }
          }
        }

        .sensor-panel-audio-active-warp {
          width: 0.24rem;
          height: 0.24rem;
          display: flex;
          align-items: center;
          justify-content: center;
          .sensor-panel-audio-active {
            display: inline-block;
            height: 0.08rem;
            width: 0.08rem;
            border-radius: 50%;
            @include backgroundColor("mainColor");
          }
        }

        .sensro-panel-audio-time {
          padding-left: 0.16rem;
          font-weight: 300;
          color: rgba(255, 255, 255, 0.6);
        }
      }

      .sensro-panel-audio-edit-btns {
        margin-right: 0.16rem;
        .el-button {
          background-color: transparent;
          @include borderColor("mainColor");
          @include fontColor("mainColor");
        }
      }

      .sensor-panel-audio-ctrl {
        display: flex;
        margin-right: 0.24rem;
        align-items: center;
        .sensor-panel-audio-ctrl-playback {
          margin-right: 0.16rem;
        }
      }
    }
  }
  // .sensor-panel-audio-volume-ctrl {
  //   height: 100%;
  //   width: 0.72rem;
  //   border-left: 1px solid rgba(255, 255, 255, 0.2);
  //   .sensor-panel-audio-playback {
  //     text-align: center;
  //     span {
  //       display: block;
  //     }
  //   }
  // }

  img {
    height: 0.2rem;
    width: 0.2rem;
  }
  cursor: pointer;

  .el-slider.is-vertical {
    right: -20%;
  }
}
</style>