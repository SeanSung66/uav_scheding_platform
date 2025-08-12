<template>
  <div class="content">
    <!-- <span class="reset" @click="reset" v-if="immediatelySpeeking">重置喊话器</span> -->
    <div class="time" v-if="!uploading">{{duration}}</div>
    <canvas id="canvas" v-show="recording && !uploading" style="width:4rem;height:0.8rem"></canvas>
    <div class="icon_bg" @click="start" v-if="!recording && !uploading">
      <span class="record"></span>
    </div>
    <div class="icon_bg" @click="pause" v-if="recording && !immediatelySpeeking && !uploading"> | | </div>
    <div class="stop" v-if="recording && immediatelySpeeking">
      <img class="stop_img" src="../images/stop.png" alt="" @click="stop">
    </div>
    <div v-if="uploading" class="loading">
      <i class="el-icon-loading icon"/>
      <span class="txt">语音正在上传到机巢，请稍候</span>
    </div>
  </div>
</template>

<script>
  import Recorder from 'js-audio-recorder';
  import {recorderConfig, encodeWAV} from "../unit/tool"
  let lamejs = require("lamejs")
  export default {
    props:{
      showRecord:{
        default: false,
        type: Boolean
      },
      immediatelySpeeking:{
        default: false,
        type: Boolean
      },
      // nestId:{
      //   default: -1,
      //   type: Number
      // },
      nest: {
        type: Object,
        default: () => {},
      },
      subType:Number,
    },
    // mounted() {
    //   console.log("创建record ws 连接")
    //   this.initWebSocket();
    // },
    data() {
      return {
        transmittedDataSize:0, //上传到喊话器的音频文件大小
        // subType:1,
        isSuccess: false,
        recorder: null, // recorder对象
        resume: false, // 录音是继续录还是新录的
        duration: "0:00", // 录制的时间
        recording: false, // 录音中
        uploading: false, // 录音结束上传中(实时)
      }
    },
    created(){
      this.drawRecordId = null   // 画图
      this.playTimer = null   // 边录边转定时器
      this.totalDataLength = 0  // 总文件大小
      this.recordWs = null  // websocket
      this.sameTransmittedDataSizeTimes = 0 // 飞机接受到的语音大小相同次数
      this.oldTransmittedDataSize = 0 // 上次飞机接受到的总语音大小
    },
    beforeDestroy(){
      console.log("关闭 record ws 连接")
      this.recordWs && this.recordWs.close()
      this.recordWs = null
    },
    watch: {
      subType(newVal){
        console.log("subType in record newVal", newVal)
        if(newVal===18002){
          this.stop();
        }
      }
    },
    methods:{
      // 初始化录音插件
      initRecord(){
        // console.log("initRecord")
        if(!this.recorder){
          // let sampleBits = this.nest && this.nest.nestType && recorderConfig[this.nest.nestType] && recorderConfig[this.nest.nestType].sampleBits ? recorderConfig[this.nest.nestType].sampleBits : 16
          // let sampleRate = this.nest && this.nest.nestType && recorderConfig[this.nest.nestType] && recorderConfig[this.nest.nestType].sampleRate ? recorderConfig[this.nest.nestType].sampleRate : 44100
          this.recorder = new Recorder({
            // sampleBits,                 // 采样位数，支持 8 或 16，默认是16
            // sampleRate,              // 采样率，支持 11025、16000、22050、24000、44100、48000，根据浏览器默认值，我的chrome是48000
            sampleBits:16,
            sampleRate: 44100,
            numChannels: 1,                 // 声道，支持 1 或 2， 默认是1
            compiling: this.immediatelySpeeking,                // 是否边录边转换，默认是false   
          });
          this.recorder.onprogress = (params) => {
            this.duration = params.duration.toFixed(2)
          }
          // 定时获取录音的数据并上传
          let uploadTime = 0;
          this.immediatelySpeeking && (this.playTimer = setInterval(() => {
            if (!this.recorder) {
              return;
            }
            let newData = this.recorder.getNextData();
            if (!newData.length) {
              return;
            }
            let byteLength = newData[0].byteLength
            let buffer = new ArrayBuffer(newData.length * byteLength)
            let dataView = new DataView(buffer)
            // 数据合并
            for (let i = 0, iLen = newData.length; i < iLen; ++i) {
              for (let j = 0, jLen = newData[i].byteLength; j < jLen; ++j) {
                dataView.setInt8(i * byteLength + j, newData[i].getInt8(j))
              }
            }
            this.uploadAudio( new Blob([ dataView ], { type: 'audio/pcm'}),uploadTime)
            this.totalDataLength = this.recorder.getWholeData().length * byteLength
            // m300需要把pcm转wav
            // if(this.nest && this.nest.nestType === 2){
            //   // let mp3DataViewBlob = this.convertToMp3({dataView, channels: 1, sampleRate})
            //   let wavData = encodeWAV(dataView, sampleRate, sampleRate, 1, sampleBits, true)
            //   // console.log('wavData: ', wavData);
            //   let wavBlobData = new Blob([ wavData ], { type: 'audio/wav'})
            //   this.uploadAudio( wavBlobData )
            //   // this.uploadAudio( mp3DataViewBlob )
            //   this.totalDataLength += wavBlobData.size
            //   // console.log('this.totalDataLength: ', this.totalDataLength);
            // } else {
            //   this.uploadAudio( new Blob([ dataView ], { type: 'audio/pcm'}) )
            //   this.totalDataLength = this.recorder.getWholeData().length * byteLength
            // }
            uploadTime ++;
          }, recorderConfig[this.nest.nestType || 1].sendDataSecond || 200))
          // this.recorder.onplay = () => {
          //   console.log('%c回调监听，开始播放音频', 'color: #2196f3')
          // }
          // this.recorder.onpauseplay = () => {
          //   console.log('%c回调监听，暂停播放音频', 'color: #2196f3')
          // }
          // this.recorder.onresumeplay = () => {
          //   console.log('%c回调监听，恢复播放音频', 'color: #2196f3')
          // }
          // this.recorder.onstopplay = () => {
          //   console.log('%c回调监听，停止播放音频', 'color: #2196f3')
          // }
          // this.recorder.onplayend = () => {
          //   console.log('%c回调监听，音频已经完成播放', 'color: #2196f3')
          // }
        }
      },
      // 实时
      // // 重置喊话器
      // reset(){
      //   this.$get(`/nestSensorAudio/reset/speaker/${this.nest.id}`).then((res) => {
      //     if(res.code === 20000){
      //       this.uploading = false
      //       this.$message({
      //         type:'success',
      //         message: "重置成功"
      //       })
      //     } else {
      //       this.$message({
      //         type:'warning',
      //         message: res.msg
      //       })
      //     }
      //   })
      // },
      // 开始录音
      start(){
        // 实时通话
        if(this.immediatelySpeeking){
          if(navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
            let _this = this
            navigator.mediaDevices
            .getUserMedia({ audio: true })
            .then(() => {
              _this.initRecord()
              _this.sendStart()
            })
            .catch((e) => {
              console.log('e: ', e);
              
              if(e.indexOf("Only secure origins are allowed") !== -1) {
                this.$message({
                  type:'warning',
                  message: "请开通当前网址录音权限，操作步骤可点击详情查看"
                })
              } else if(e.message.indexOf("device not found") !== -1){
                this.$message({
                  type:'warning',
                  message: "当前浏览器没有可供录音设备，请接入录音设备或更换电脑重试"
                })
              }
            });
          } else {
            this.$message({
              type:'warning',
              message: "请开通当前网址录音权限，操作步骤可点击详情查看"
            })
          }
        } else {
          this.initRecord()
          if(!this.resume){
            this.recorder.start().then(() => {
              this.resume = true
              console.log("开始录音")
              // 开始录音
            }, (error) => {
              // 出错了
              console.log(`录音出错${error.name} : ${error.message}`);
            });
          } else {
            this.recorder.resume()
          }
          this.recording = true
          this.drawRecord();
        }
      },
      // 实时
      // 发送开始录音请求
      async sendStart(){
        let that = this;
        // this.$get(`/nestSensorAudio/start/record/${this.nest.id}`).then((res) => {
        await this.$get(`appSensorAudio/start/record/${this.nest.deviceId}`).then((res) => {
          if(res.code === 20000){
            console.log("发送消息成功")
          } else {
            this.$message({
              type:'warning',
              message: res.msg
            })
          }
          setTimeout(() => {
            if(that.subType === 18001){
              this.$message.success("开始实时喊话");
              that.recorder.start().then(() => {
                that.totalDataLength = 0
                that.recording = true
                that.drawRecord();
                // 开始录音
              }, (error) => {
                // 出错了
                console.log(`录音出错${error.name} : ${error.message}`);
              });
            }
          }, 1000);
        })
      },
      // 实时
      // 上传录音
      uploadAudio(data, time){
        // console.log("uploadAudio 上传录音, time, data",time , data);
        var reader = new FileReader();
        reader.readAsDataURL(data);
        let base64Data;
        let that = this;
        reader.onload = ()=>{
          // console.log(reader.result); //获取到base64格式图片
          base64Data = reader.result;
          let formData = new FormData()
          formData.append("fileBase64", base64Data)
          formData.append("deviceId", that.nest.deviceId)
          formData.append("index", time)
          // this.$post("nestSensorAudio/record/file",formData).then((res) => {
          this.$post("appSensorAudio/record/file",formData).then((res) => {
            if(res.code === 20000){
              // console.log("上传成功")
            } else {
              this.$message({
                type:'warning',
                message: res.msg
              })
            }
          })
        };
      },
      // 实时
      // 告诉后台结束录音
      finishAudio(){
        // this.$get(`nestSensorAudio/end/record/${this.nest.id}`,{
        //   fileSize: this.totalDataLength,
        //   nestId: this.nest.id
        // }).then((res) => {
        //从app接收到停止指令，跳过
        if(this.subType===18002){
          this.subType=-1
          this.sameTransmittedDataSizeTimes = 0
          this.oldTransmittedDataSize = 0
          return
        }
        this.$get(`appSensorAudio/end/record/${this.nest.deviceId}`).then((res) => {
          this.sameTransmittedDataSizeTimes = 0
          this.oldTransmittedDataSize = 0
          if(res.code === 20000){

          } else {
            this.$message({
              type:'warning',
              message: res.msg
            })
          }
        })
      },
      // 实时
      // 停止录音
      stop(){

        // console.log("stop")
        // if(this.nest && this.nest.nestType === 2){
        //   // 获取mp3大小
        //   let newTotalData = this.recorder.getWholeData();
        //   if (!newTotalData.length) {
        //     return;
        //   }
        //   let byteTotalLength = newTotalData[0].byteLength
        //   let totalBuffer = new ArrayBuffer(newTotalData.length * byteTotalLength)
        //   let totalDataView = new DataView(totalBuffer)
        //   this.totalDataLength = this.convertToMp3({dataView:totalDataView, channels: 1, sampleRate: 11025}).size
        //   console.log('this.totalDataLength-----: ', this.totalDataLength);
        // }
        // this.initWebSocket()
        if(this.oldTransmittedDataSize === this.transmittedDataSize) {
          this.sameTransmittedDataSizeTimes = this.sameTransmittedDataSizeTimes + 1
        } else {
          this.oldTransmittedDataSize = this.transmittedDataSize
          this.sameTransmittedDataSizeTimes = 0
        }
        // console.log("暂停录音");
        // if(jsonData.topic === "UPLOAD_AUDIO_TO_CPS"){
          // if( this.totalDataLength !== 0 && (this.transmittedDataSize >= this.totalDataLength || this.sameTransmittedDataSizeTimes === 5 ) ){
          if( this.totalDataLength !== 0 ){
            this.finishAudio()
            this.uploading = false
          }
        // }
        this.resume = false
        if(this.recorder){
          this.recorder.stop()
        }
        // this.recorder.stop()
        this.recorder = null
        this.sameTransmittedDataSizeTimes = 0
        this.oldTransmittedDataSize = 0
        this.stopDraw()
      },
      // 实时
      // 建立websocket监听机巢上传的文件大小
      initWebSocket() {
        this.recordWs = new WebSocket(
          // `${this.wsProtocol}//${this.wsBaseUrl}ws/${localStorage.getItem("account")}/8/${this.nest.uuid}`
          `${this.wsProtocol}//${this.wsBaseUrl}ws/${localStorage.getItem("account")}/14/${this.nest.deviceId}`
        );
        this.recordWs.onmessage = this.websocketOnMessage;
        // this.recordWs.onopen = this.websocketConnected;
        // this.recordWs.onerror = this.websocketOnError;
        // this.recordWs.onclose = this.websocketClosed;
      },
      // 监听websocket信息
      websocketOnMessage(e){
        let jsonData = JSON.parse(e.data)
        try {
          // 判断机巢是否已经把音频上传完
          if(jsonData.topic === "SPEAKER_STATUS_ACCESSORY"){
            // this.transmittedDataSize = Number(jsonData.param.accessoryStatus.speaker.transmittedDataSize); 
            this.transmittedDataSize = Number(jsonData.param.transmittedDataSize); 
          }
          if(jsonData.topic === "SPEAKER_OPERATE_CALLBACK"){
            const { param : {subType, isSuccess} } = jsonData;
            if(subType && isSuccess){
              this.subType = subType;
              this.isSuccess = isSuccess;
            }
            // console.log("喊话器获取 ws 回调 subType, isSuccess",subType,isSuccess)
          }
				} catch (error) {
					console.log("机巢接收错误",error)
				}
      },
      // websocket连接成功
      websocketConnected() {
        // 连接建立之后执行send方法发送数据
        let actions = { test: "12345" };
        this.websocketSend(JSON.stringify(actions));
      },
      websocketSend(Data) {
        // 数据发送
        this.recordWs.send(Data);
      },
      // 连接建立失败
      websocketOnError(e) {
        // 连接建立失败重连
        console.log("websocketOnError")
        this.initWebSocket();
      },
      // 关闭websocket
      websocketClosed(e) {
        console.log("断开连接", e);
      },
      // 暂停录音
      pause(){
        this.recorder.pause();
        console.log("暂停录音")
        this.stopDraw()
      },
      // 停止画声纹
      stopDraw(){
        if (this.playTimer) {
          clearInterval(this.playTimer);
          this.playTimer = null;
        }
        this.recording = false
        this.drawRecordId && cancelAnimationFrame(this.drawRecordId)
        this.drawRecordId = null
      },
      // 转化成MP3
      convertToMp3() {
        // 获取wav头信息
        let wavData = this.recorder.getWAV()
        const wav = lamejs.WavHeader.readHeader(this.recorder.getWAV()); // 此处其实可以不用去读wav头信息，毕竟有对应的config配置
        const { channels, sampleRate } = wav;
        const mp3enc = new lamejs.Mp3Encoder(channels, sampleRate, 128);
        const buffer = [];
        const leftData = new Int16Array(wavData.buffer, 0, wavData.byteLength / 2)
        const remaining = leftData.length
        const maxSamples = 1152;
        for (let i = 0; i < remaining; i += maxSamples) {
          const left = leftData.subarray(i, i + maxSamples);
          let right = null;
          let mp3buf = null;
          if (channels === 2) {
            right = rightData.subarray(i, i + maxSamples);
            mp3buf = mp3enc.encodeBuffer(left, right);
          } else {
            mp3buf = mp3enc.encodeBuffer(left);
          }

          if (mp3buf.length > 0) {
            buffer.push(mp3buf);
          }
        }
        const enc = mp3enc.flush();
        if (enc.length > 0) {
          buffer.push(enc);
        }

        return new Blob(buffer, { type: 'audio/mp3' });
      },
      // 绘制声纹
      drawRecord(){
        // console.log("drawRecord")
        let oCanvas = document.getElementById('canvas');
        let ctx = oCanvas.getContext("2d");
        // 用requestAnimationFrame稳定60fps绘制
        this.drawRecordId = requestAnimationFrame(this.drawRecord);
        // 实时获取音频大小数据
        let dataArray = this.recorder.getRecordAnalyseData()
        // console.log('dataArray: ', dataArray);
        let bufferLength = dataArray.length;
        let mainColor = this.$store.state.themes == 'blue' ? "#1CC1FF" : "#10FFF2"
        // 填充背景色
        // let fillStyle = this.immediatelySpeeking ? "rgba(5, 29, 40, 0.6)" : 'rgb(5, 29, 40)'
        ctx.fillStyle = 'rgb(5, 29, 40)';
        ctx.fillRect(0, 0, oCanvas.width, oCanvas.height);
        // 设定波形绘制颜色
        ctx.lineWidth = 2;
        ctx.strokeStyle = mainColor;
        ctx.beginPath();
        let sliceWidth = oCanvas.width * 1.0 / bufferLength, // 一个点占多少位置，共有bufferLength个点要绘制
            x = 0;          // 绘制点的x轴位置
        for (let i = 0; i < bufferLength; i++) {
          let v = dataArray[i] / 128.0;
          let y = v * oCanvas.height / 2;
          if (i === 0) {
            // 第一个点
            ctx.moveTo(x, y);
          } else {
            // 剩余的点
            ctx.lineTo(x, y);
          }
          // 依次平移，绘制所有点
          x += sliceWidth;
        }
        ctx.lineTo(oCanvas.width, oCanvas.height / 2);
        ctx.stroke();
      },
      // 关闭
      // beforeClose(needAsk){
      //   console.log('needAsk: ', needAsk);
      //     console.log('this.resume: ', this.resume);
      //   if(needAsk && this.resume){
      //     this.$confirm('此操作将直接关闭并不保存录音, 是否继续?', '提示', {
      //       confirmButtonText: '确定',
      //       cancelButtonText: '取消',
      //       type: 'warning'
      //     }).then(() => {
      //       this.close()
      //     }).catch(() => {
                   
      //     });
      //   } else {
      //     this.close()
      //   }
      // },
      // 关闭录音弹窗
      close(){
        this.stopDraw()
        this.recorder && this.recorder.stop();
        this.$emit('update:showRecord', false)
      }
    }, 
  }
</script>

<style lang="scss" scoped>
  .content{
    font-size: .32rem;
    text-align: center;
    margin-bottom: .16rem;
    position: relative;
    .time{
      margin-bottom: .16rem;
      @include fontColor("op8MainColor");
    }
    .reset{
      position: absolute;
      top: 0;
      right: 0.1rem;
      border: 1px solid #707070;
      padding: 0.03rem 0.11rem;
      font-size: 0.14rem;
      &:hover{
        color: #0eb1a6;
        border: 1px solid #0eb1a6;
      }
    }
    #canvas{
      position:absolute;
      right: 0.4rem;
      bottom:-0.32rem;
      z-index: -1;
    }
    .icon_bg{
      width: .48rem;
      height: .48rem;
      background: #EF2100;
      border-radius: 50%;
      text-align: center;
      line-height: .48rem;
      color: #fff;
      font-size: .2rem;
      font-weight: bolder;
      position: relative;
      left: 50%;
      transform: translateX(-50%);
      cursor: pointer;
      .record{
        display: inline-block;
        width: .16rem;
        height: .16rem;
        background: #fff;
        border-radius: 50%;
      }
    }
    .stop{
      display: absolute;
      text-align: center;
      .stop_img{
        height: .48rem;
        width: .48rem;
      }
    }
    .loading{
      font-size: .18rem;
      padding-top: .5rem;
      .txt{
        margin-left: .1rem;
      }
    }
  }
</style>
