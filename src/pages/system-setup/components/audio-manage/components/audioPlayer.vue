<template>
  <div class="audioPlayer">
    <span class="name">测试音频</span>
    <div class="progress_wrap">
      <span class="time">{{getHis(currentTime)}}</span>
      <el-progress :percentage="percentage" class="progress" :show-text="false"></el-progress>
      <span class="time">{{getHis(totalTime)}}</span>
      <i class="el-icon-loading icon" v-if="loading"></i>
      <i class="el-icon-video-pause icon" v-if="!loading && playing" @click="playOrPause"></i>
      <i class="el-icon-video-play icon" v-if="!loading && !playing"  @click="playOrPause"></i>
    </div>
    <i class="el-icon-close icon" @click="closed"></i>
    <audio ref="audio" :src="currentAudio.audioUrl" :controls="false" @ended="end" @canplay="ready" @error="error" @timeupdate="updateTime"></audio>
  </div>
</template>

<script>
import {setHis} from "../unit/tool"
// let lamejs = require("lamejs")
export default {
  props:{
    currentAudio: {
      default: function () {
        return {};
      },
      type: Object,
    },
    showPlay: {
      default: false,
      type: Boolean
    }
  },
  data() {
    return {
      currentTime: "0:00", // 音频当前时间
      totalTime: "0:00",  // 音频总时长
      percentage: 0,  // 播放进度
      playing: false, // 是否在播放
      loading: true, // 音频是否已经加载
      audioUrl: "", // 转化后的播放路径
    }
  },
  watch:{
    playing(newPlaying){
      this.$nextTick(()=>{
        const audio = this.$refs.audio;
        newPlaying ? audio.play() : audio.pause();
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
  methods:{
    // 播放或暂停音频
    playOrPause(){
      this.playing = !this.playing
    },
    // 音频时间更新
    updateTime(e){
      this.currentTime = e.target.currentTime;
      this.percentage = (e.target.currentTime / e.target.duration) * 100 || 0
    },
    // 音频播放结束
    end(){
      this.percentage = 100
      this.playing = false
    },
    // 音频播放失败
    error(e){
      console.log('音频播放失败e: ', e);
      this.$message({
        type:'error',
        message: "音频播放失败"
      })
    },
    // 音频是否准备完成
    ready(e){
      this.totalTime = e.target.duration
      this.playing = true
      this.loading = false
    },
    // 关闭
    closed(){
      this.playOrPause()
      this.$emit('update:showPlay', false)
    },
    // encodeMono (channelNum, sampleRate, samples) {
    //     var buffer = [];
    //     // 128是指输出的MP3音频的比特率bitrate，单位是kbps
    //     var mp3enc = new lamejs.Mp3Encoder(channelNum, sampleRate, 128);
    //     console.log('mp3enc: ', mp3enc);
    //     // var remaining = samples.length;
    //     // var maxSamples = 1152;
    //     // for (var i = 0; remaining >= maxSamples; i += maxSamples) {
    //     //   console.log('i: ', i);
    //     //   console.log('remaining: ', remaining);
    //     //     var mono = samples.subarray(i, i + maxSamples);
    //     //     var mp3buf = mp3enc.encodeBuffer(mono);
    //     //     if (mp3buf.length > 0) {
    //     //         buffer.push(new Int8Array(mp3buf));
    //     //     }
    //     //     remaining -= maxSamples;
    //     // }
    //     var flushData = mp3enc.flush();
    //     if(flushData.length > 0){
    //         buffer.push(new Int8Array(flushData));
    //     }

    //     // 播放编码后的MP3
    //     console.log('done encoding, size=', buffer.length);
    //     var blob = new Blob(buffer, {type: 'audio/mp3'});
    //     var bUrl = window.URL.createObjectURL(blob);
    //     console.log('Blob created, URL:', bUrl);
    //     this.audioUrl = bUrl
    //     // window.myAudioPlayer = document.createElement('audio');
    //     // window.myAudioPlayer.src = bUrl;
    //     // window.myAudioPlayer.setAttribute('controls', '');
    //     // window.myAudioPlayer.play();
    // },
    // convertToMp3(url){
    //     var xhr = new XMLHttpRequest();
    //     xhr.open("GET", url, true);
    //     xhr.responseType = "arraybuffer";
    //     xhr.onload = () => {
    //       var samples = new Int16Array(xhr.response);
    //       console.log('samples: ', samples);
    //       this.encodeMono(1, 44100, samples);
    //     };
    //     xhr.send();
    // }
    // pcm 转 MP3
    // convertToMp3(url) {
    //   var xhr = new XMLHttpRequest();
    //   xhr.open("GET", url, true);
    //   xhr.responseType = "arraybuffer";
    //   xhr.onload = function () {
    //     // let wavDataView = new Int16Array(xhr.response);
    //     // 获取wav头信息
    //     const wav = lamejs.WavHeader.readHeader(new DataView(xhr.response)); // 此处其实可以不用去读wav头信息，毕竟有对应的config配置
    //     const { channels, sampleRate } = wav;
    //     console.log('channels: ', channels);
    //     const mp3enc = new lamejs.Mp3Encoder(channels, sampleRate, 128);
    //     // 获取左右通道数据
    //     // const result = recorder.getChannelData()
    //     const buffer = [];

    //     if(channels === 1){

    //     }
    //     const leftData = new Int16Array(xhr.response, wav.dataOffset, wav.dataLen / 2);
    //     console.log('leftData: ', leftData);
    //     const rightData = new Int16Array(xhr.response, wav.dataOffset, wav.dataLen / 2);
    //     console.log('rightData: ', rightData);
    //     const remaining = leftData.length + (rightData ? rightData.length : 0);

    //     const maxSamples = 1152;
    //     for (let i = 0; i < remaining; i += maxSamples) {
    //       const left = leftData.subarray(i, i + maxSamples);
    //       let right = null;
    //       let mp3buf = null;
    //       if (channels === 2) {
    //         right = rightData.subarray(i, i + maxSamples);
    //         mp3buf = mp3enc.encodeBuffer(left, right);
    //       } else {
    //         mp3buf = mp3enc.encodeBuffer(left);
    //       }
    //       if (mp3buf.length > 0) {
    //         buffer.push(mp3buf);
    //       }
    //     }
    //     const enc = mp3enc.flush();
    //     if (enc.length > 0) {
    //       buffer.push(enc);
    //     }
    //     this.audioUrl =  new Blob(buffer, { type: 'audio/mp3' });
    //     console.log('this.audioUrl: ', this.audioUrl);
    //   };
    //   xhr.send();
    // }
  }, 
}
</script>

<style lang="scss" scoped>
  .audioPlayer{
    width: 6.4rem;
    background: #051D28;
    @include borderSolid(1px, "op2MainColor");
    box-shadow: 0px 3px 6px rgba(0, 0, 0, 0.8);
    border-radius: 4px;
    position: fixed;
    bottom: 0;
    right: 0;
    padding: .11rem .16rem;
    display: flex;
    justify-content: space-between;
    font-size: .14rem;
    .name{
      color: #fff;
      flex-wrap: nowrap;
    }
    .progress_wrap{
      display: flex;
      // margin: 0 .54rem 0 1rem;
      .progress{
        width: 2.2rem;
        margin-top: .04rem;
      }
      .time{
        margin: 0 .16rem;
      }
    }
    /deep/ .el-progress-bar__inner{
      @include backgroundColor("mainColor");
    }
    /deep/ .el-progress-bar__outer{
      background: rgba(255, 255, 255, 0.4);
    }
    .icon{
      font-size: .16rem;
      @include fontColor("mainColor");
      cursor: pointer;
    }
  }
</style>
