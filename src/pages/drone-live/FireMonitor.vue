<template>
  <div class="fire-monitor">
    <div class="header">
    </div>
    <div class="main">
      <div class="title">

      </div>
      <div class="top-content">
        <div 
          class="confirmed-item" 
          v-for="(item,index) in confirmedInfo" 
          :key="index"
          :ref="`confirmed${index}`"
          @click="toggle(item)"
        >
          <img
            class="confirmed-icon" 
            :src="require(`./image/${item.type}.png`)" ></img>
          <span
            :style=" {marginRight: '0.1rem'} "
          >
            确认{{item.type==='fire' ? '着火点' : '烟雾'}}
          </span>
          <span
            :style=" {color: 'rgba(255,255,255,0.6)', marginRight: '0.1rem'} "
          >
            {{item.findtime}}
          </span>
          <!-- <span 
            :style=" {color: '#FE6442', cursor:'pointer', fontSize: '12px', background: item.checked ? '#a9a9a9' : '#ff8c00' }"
            @click="GrayedInfo(item)"
          >
            确认
          </span> -->
        </div>
      </div>
      <div class="main-content">
        <!-- 点击确认信息的微信 -->
        <div 
          class="toConfirmed-item"
        >
          <div class="info-summary">
            <span

            >
              待确认{{unConfirmedInfo.length}}条
            </span>
            <span
              :style=" {color: '#1CC1FF'}"
              @click="clearAllInfo"
            > 
              清除全部
            </span>
          </div>
        </div>
        <div
          class="info-menu"
          @mouseover="mouseOver"
          @mouseleave="mouseLeave"
        >
          <!-- 待确认的信息 -->
          <div 
            class="unConfirmed-item"
            v-for="(item,index) in unConfirmedInfo"
            :key="index"
            :ref="`UnConfirmed${index}`"

          >
            <span
              :style="{ width: '0.8rem'}"
            >
              疑似{{item.type==='fire' ? '着火点' : '烟雾'}}
            </span>
            <span
              :style=" {color: 'rgba(255,255,255,0.6)', marginLeft: '0.1rem'} "
            >
              {{item.time}}
            </span>
          </div>
        </div>
        
      </div>
    </div>
    <div class="footer"></div>
    <div class="cur_canvas_container">
      <canvas
        :width="canvasWidth"
        :height="canvasHeight"
        ref="canvas"
        v-if="cropperModel"
        class="cur_canvas"
      ></canvas>
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex';
export default {
  components: {

  },
  computed:{
    ...mapState(['deviceAlarmOneInfo']),
  },
  props:{
    drone:Object,
    frontViewConfig:Object,
  },
  data(){
    return {
      confirmedInfo:[
        // {"type":"fire","time":"2021-11-24 18:04:26","lat":0,"lng":0,"cls":"可见光","coordinates":"(628.0,359.0)(641.0,374.0)","deviceId":"854ACFBF353D59E4","alarmName":"疑似着火点"},
        // {"type":"smoke","time":"2021-11-24 18:04:26","lat":0,"lng":0,"cls":"可见光","coordinates":"(412.0,213.0)(639.0,371.0)","deviceId":"854ACFBF353D59E4","alarmName":"疑似烟雾"},
        // {"type":"fire","time":"2021-11-24 18:04:26","lat":0,"lng":0,"cls":"可见光","coordinates":"(628.0,359.0)(641.0,374.0)","deviceId":"854ACFBF353D59E4","alarmName":"疑似着火点"},
        // {"type":"smoke","time":"2021-11-24 18:04:26","lat":0,"lng":0,"cls":"可见光","coordinates":"(412.0,213.0)(639.0,371.0)","deviceId":"854ACFBF353D59E4","alarmName":"疑似烟雾"},
      ],
      toConfirmInfo:{},
      unConfirmedInfo:[
        // {"type":"fire","time":"2021-11-24 18:04:26","lat":0,"lng":0,"cls":"可见光","coordinates":"(628.0,359.0)(641.0,374.0)","deviceId":"854ACFBF353D59E4","alarmName":"疑似着火点"},
        // {"type":"smoke","time":"2021-11-24 18:04:26","lat":0,"lng":0,"cls":"可见光","coordinates":"(412.0,213.0)(639.0,371.0)","deviceId":"854ACFBF353D59E4","alarmName":"疑似烟雾"},
        // {"type":"fire","time":"2021-11-24 18:04:26","lat":0,"lng":0,"cls":"可见光","coordinates":"(628.0,359.0)(641.0,374.0)","deviceId":"854ACFBF353D59E4","alarmName":"疑似着火点"},
        // {"type":"smoke","time":"2021-11-24 18:04:26","lat":0,"lng":0,"cls":"可见光","coordinates":"(412.0,213.0)(639.0,371.0)","deviceId":"854ACFBF353D59E4","alarmName":"疑似烟雾"},
        // {"type":"fire","time":"2021-11-24 18:04:26","lat":0,"lng":0,"cls":"可见光","coordinates":"(628.0,359.0)(641.0,374.0)","deviceId":"854ACFBF353D59E4","alarmName":"疑似着火点"},
        // {"type":"smoke","time":"2021-11-24 18:04:26","lat":0,"lng":0,"cls":"可见光","coordinates":"(412.0,213.0)(639.0,371.0)","deviceId":"854ACFBF353D59E4","alarmName":"疑似烟雾"},
        // {"type":"fire","time":"2021-11-24 18:04:26","lat":0,"lng":0,"cls":"可见光","coordinates":"(628.0,359.0)(641.0,374.0)","deviceId":"854ACFBF353D59E4","alarmName":"疑似着火点"},
        // {"type":"smoke","time":"2021-11-24 18:04:26","lat":0,"lng":0,"cls":"可见光","coordinates":"(412.0,213.0)(639.0,371.0)","deviceId":"854ACFBF353D59E4","alarmName":"疑似烟雾"},
      ],
      mouseState:"out",
      clc:"",
      cropperModel:false,
      canvasWidth:0,
      canvasHeight:0,
    }
  },
  mounted() {
    if(this.deviceAlarmOneInfo[this.drone.deviceId]){
      this.unConfirmedInfo.push(this.deviceAlarmOneInfo[this.drone.deviceId])
    }
    this.initSocket();
  },
  watch: {
    confirmedInfo(newVal){
      let that = this;
      setTimeout(() => {
        let tarEle = that.$refs['confirmed' + (newVal.length-1).toString()]
        if(tarEle){
          tarEle[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);

    },
    unConfirmedInfo(newVal){
      let that = this;
      setTimeout(() => {
        if(that.mouseState === "out") {
          let tarEle = that.$refs['UnConfirmed' + (newVal.length-1).toString()]
          tarEle[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    }
  },
  methods: {
    initSocket() {
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      this.socket = new WebSocket(
        `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/6/${this.drone.deviceId}`
        // `${this.wsProtocol}//${this.wsBaseUrl}ws/qxda/6/1B73242FBD88C377`
      );
      this.socket.onopen = () => {
        // console.log("socket in FireMonitor open", this.socket);
        // this.socket.send(JSON.stringify({'messageType': 13, 'messageBody': {'cls': '可见光', 'UAVID': '854ACFBF353D59E4', 'rtmp': 'rtmp://121.37.220.243:11935/live/aifile?sign=1651910429045-2af487107678c998fa46c27eca70c80e', 'location': {'lng': 0.0, 'lat': 0.0}, 'fire': [{'coordinates': '(628.0,359.0)(641.0,374.0)', 'findtime': '2021-11-24 18:04:26', 'id': 1}], 'smoke': [{'coordinates': '(412.0,213.0)(639.0,371.0)', 'findtime': '2021-11-24 18:04:26', 'id': 1}], 'person': [], 'number': 0}}));
      };
      const alarmTypeMap= {
        "疑似着火点":"fire",
        "疑似烟雾":"smoke",
      }
      let that=this;
      let confirmInfoLength;
      this.socket.onmessage = (e) => {
        let rData = JSON.parse(e.data);
        let topic = rData.topic;
        if(topic==="AI_STREAM_INFO"){
          let {alarmName, cls, coordinates, deviceId, findtime, id, lat, lng, ratio, 
          aircraftAltitude,aircraftHSpeed, aircraftHeadDirection, aircraftPitch,aircraftVSpeed, aircraftYaw, recordId }=rData.param;
          that.unConfirmedInfo.push(
            {"type":alarmTypeMap[alarmName], "time":findtime, "lat":lat, "lng":lng, "cls":cls,"coordinates":coordinates,"deviceId":deviceId,"alarmName":alarmName, "recordId":recordId}
          )
        }
        if(topic==="CONFIRM_AI_STREAM_INFO") {
          // let {alarmName, cls, coordinates, deviceId, findtime, id, lat, lng,recordId} = rData.param;
          if(confirmInfoLength!==rData.param.length){
            confirmInfoLength = rData.param.length;
            that.confirmedInfo = rData.param.map(item=>{
              return {
                ...item,
                type:alarmTypeMap[item.alarmName],
                checked:false,
              }
            });
          }
          // rData.param.forEach(item => {
          //   let {alarmName, cls, coordinates, deviceId, findtime, id, lat, lng,recordId} = item;
          //   if(lat && lng && alarmName && findtime){
          //     that.confirmedInfo.push(
          //       {"type":alarmTypeMap[alarmName], "time":findtime, "lat":lat, "lng":lng, "cls":cls,"coordinates":coordinates,"deviceId":deviceId,"alarmName":alarmName, "recordId":recordId}
          //     );
          //   }
          // })
          
        }
      };

      this.socket.onerror = () => {
        this.initSocket();
      };
    },
    handleUnconfirmedInfo(item, index){
      this.toConfirmInfo=item;
      this.unConfirmedInfo[index];
      this.unConfirmedInfo.splice(index, 1);
    },
    clearAllInfo(){
      this.unConfirmedInfo=[];
      this.toConfirmInfo={};
    },
    /**
     * 确定发现的异常类型
     * 1-可见光着火点；2-红外着火点；3-烟雾；4-人员
     * @params : cls, alarmName
     */
    getAlarmType(cls,alarmName){
      if(alarmName==="疑似着火点"){
        if(cls==="可见光"){
          return 1
        }else{
          return 2
        }
      } else if(alarmName==="疑似烟雾") {
        return 3
      } else {
        return 4
      }
    },
    async confirm(){
      this.cropperModel = true;
      if(this.frontViewConfig["AI"] === "third"){
        this.$parent.changeAILayout("AI");
      }
      console.log("开始获取截图")
      this.$nextTick(() => {
        this.photograph();
      });
      this.confirmedInfo.push(this.toConfirmInfo);
      // 在地图上添加报警点
      this.$emit('add-fire-or-smoke',this.toConfirmInfo)
    },
    GrayedInfo(data){
      data.checked=true;
    },
    remove(){
      this.toConfirmInfo={};
      // 在地图上添加险情点
    },
    mouseOver(){
      this.mouseState="in";
    },
    mouseLeave(){
      this.mouseState="out";
    },
    // 定位到目标
    toggle(item){
      console.log("toggle");
      if(item.lat && item.lng){
        this.$parent.$refs.earth.flyToParticleSystem([item.lng, item.lat, 500]);
      }
    },
    async photograph() {
      // 把当前视频帧内容渲染到canvas上
      let video = document.getElementsByClassName("flv-player-main")[1]; //两个视频0->原视频， 1->Ai视频
      let width = video.clientWidth; //获取屏幕尺寸
      let height = video.clientHeight;
      this.canvasWidth = width;
      this.canvasHeight = height;
      //getContext方法返回一个用于在画布上绘图的环境。
      let ctx = this.$refs["canvas"].getContext("2d"); 
      this.$nextTick(() => {
        ctx.drawImage(video, 0, 0, width, height);  //在画布上定位图像
        //drawImage(img,x,y,width,height);
        // canvas转化为图片
        let newCanvas = this.$refs["canvas"]; 
        let bigImg = newCanvas.toDataURL("image/png"); //这里重点 toDataURL 转换为Base 64
        let smallImg = newCanvas.toDataURL("image/png", 0.2);
        console.log(smallImg, "img");
        console.log("截图完成")
        let type = this.getAlarmType(this.toConfirmInfo.cls,this.toConfirmInfo.alarmName )
        // 确认时发送报警信息
        // console.log("向后台发送消息")
        console.log(this.toConfirmInfo);
        this.$post('/aiStreamInfo/confirmAlarm', 
        { 
          "alarmName":this.toConfirmInfo.alarmName,
          "deviceId": this.drone.deviceId || this.toConfirmInfo.deviceId,
          "deviceName": this.drone.nestName,
          "cls": this.toConfirmInfo.cls || '可见光',
          "lat": this.toConfirmInfo.lat || "23.14419065680592",
          "lng": this.toConfirmInfo.lng || "113.29075390247523",
          "findTime": this.toConfirmInfo.time || "unknown" ,
          "coordinates": this.toConfirmInfo.coordinates || "(unknown,unknown)(unknown,unknown)",
          "missionRecordsId":this.toConfirmInfo.recordId || 0,
          "type": type || 1,
          "file": bigImg,
        }, 
        {
          "Content-Type": "application/json"
        }).then(res=>{
          if(res.code===200 || res.code===20000){
            this.toConfirmInfo={};
          }else{
            this.toConfirmInfo={};
            console.log("发送着火点确认信息失败")
          }
        }).catch(err=>{
          this.toConfirmInfo={};
          console.log("发送着火点确认信息失败")
        })
        this.cropperModel = false;
      });
      // return img
    },
    base64ToBlob(urlData, type) {
        let arr = urlData.split(',');
        let mime = arr[0].match(/:(.*?);/)[1] || type;
        // 去掉url的头，并转化为byte
        let bytes = window.atob(arr[1]);
        // 处理异常,将ascii码小于0的转换为大于0
        let ab = new ArrayBuffer(bytes.length);
        // 生成视图（直接针对内存）：8位无符号整数，长度1个字节
        let ia = new Uint8Array(ab);
        for (let i = 0; i < bytes.length; i++) {
            ia[i] = bytes.charCodeAt(i);
        }
        return new Blob([ab], {
            type: mime
        });
    },

  }
}
</script>

<style lang="scss" scoped>
  .fire-monitor{
    position: absolute;
    color: aliceblue;
    right: 1%;
    top: 8%;
    width: 3.3rem;
    height: calc(100% - 5.1rem);
    // background-color: aqua;
    background-image: url('./image/fire-bg.png');
    background-size: 100% 100%;
    z-index:400;
    .header{
      height:0.4rem;
      width:100%;
      background-image: url('./image/fire-header.png');
      background-size: 100% 100%;
    }
    .main{
      // height: 4.5rem;
      height: calc(100% - 0.65rem);
      width: 100%;
      .title{
        position: absolute;
        top:0.2rem;
        height: 0.38rem;
        width: 100%;
        background-image: url('./image/fire-monitor-title.png');
        background-size: 100% 100%;
      }
      .top-content{
        // display: flex;
        // flex-direction: column;
        margin-top: 0.23rem;
        height: 1.2rem;
        scrollbar-width: none; /* firefox */
        -ms-overflow-style: none; /* IE 10+ */
        overflow-x: hidden;
        overflow-y: scroll;
        .confirmed-item {
          background-image: url('./image/fire-confirmed.png');
          background-size: 100% 100%;
          height: 0.5rem;
          left: 0;
          right: 0;
          margin: auto;
          width: 90%;
          // padding-left:0.1rem;
          margin-bottom:0.05rem;
          display: grid;
          grid-template-columns:15% 35% 50%;
          align-items: center;
          span{
            text-align: center;
          }
          .confirmed-icon{
            width:0.3rem;
            margin-left: 0.1rem;
          }
        }
      }
      // .top-content ::-webkit-scrollbar {
      //   display:none
      // }
      .main-content{
        height: calc(100% - 1.2rem);
        .toConfirmed-item{
          padding-right: 0.08rem;
          height: 0.3rem;
          border-bottom: 1px solid rgba(17, 255, 241, 0.4);
          border-top: 1px solid rgba(17, 255, 241, 0.4);
          // display:grid;
          // grid-template-columns:40% 60%;
          margin: 0.1rem 0.1rem 0.1rem 0.2rem;
          font-size: 0.15rem;
          align-items: center;
          .info-summary{
            margin: 0.05rem 0.1rem 0.05rem 0.2rem;
            display:grid;
            grid-template-columns:70% 30%;
          }
        }
        .info-menu {
          margin-top: 0.02rem;
          // height: 3.35rem;
          max-height: calc(100% - 0.58rem);
          // background:white;
          scrollbar-width: none; /* firefox */
          -ms-overflow-style: none; /* IE 10+ */
          overflow-x: hidden;
          overflow-y: auto;
          .unConfirmed-item{
            padding-left: .15rem;
            display:grid;
            grid-template-columns:40% 60%;
            margin: 0.1rem 0.1rem 0.1rem 0.2rem;
            font-size: 0.15rem;
          }
          
        }

      }
    }
    .footer{
      height: .4rem;
      width: 100%;
      background-image:url('./image/fire-footer.png');
      background-size: 100% 100%;
    }
    ::-webkit-scrollbar {
      display: none; /* Chrome Safari */
    }
  }
</style>