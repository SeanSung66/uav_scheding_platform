<template>
  <ModalBox>
    <div class="dispatch-main-center-live-fly-check modalBoxBorderStyle">
      <div class="topLeftBoder"></div>
      <div class="topRightBoder"></div>
      <div class="bottomLeftBoder"></div>
      <div class="bottomRightBoder"></div>
      <div class="sdAndCps">
        <div v-if="CPSSpace == -1" style="color:#F12F0D;font-size:.14rem">CPS已用空间获取失败；</div>
        <div v-if="CPSSpace != -1">CPS已用空间 <span :style="{'color':CPSSpace * 100 > 80 ? '#F12F0D': '#fff'}"> {{(CPSSpace * 100).toFixed(0)}} </span> %；</div>
        <div v-if="SDSpace == -1" style="color:#F12F0D;font-size:.14rem">SD卡已用空间获取失败；</div>
        <div v-if="SDSpace != -1">SD卡已用空间 <span :style="{'color':SDSpace * 100 > 80 ? '#F12F0D': '#fff'}"> {{(SDSpace * 100).toFixed(0)}} </span> %；</div>
        <div v-if="SDSpace != -1">剩余可拍照数 <span>{{residuePhotoCount}}</span>张 ；</div>
        <div v-if="SDSpace != -1">剩余可拍摄时长 <span>{{ (parseInt(residueVideoTimes / 60)) }}</span> min <span>{{residueVideoTimes % 60}}</span> s；</div>
        <div class="insufficient"
          v-if="(residueVideoTimes > 0 && residueVideoTimes <= videoLength) || (residuePhotoCount > 0 && residuePhotoCount <= photoCount)"
         >( SD卡空间可能不足 )</div>
      </div>
      <div class="check-item-box">
        <span class="icon-status">
          <img
            :class="[{ active: weatherCheck.status === null }]"
            :src="
                            require('../../image/pre-check/icon-' +
                                (weatherCheck.status === null
                                    ? 'loading'
                                    : weatherCheck.status === 1
                                    ? 'passed'
                                    : 'warning') +
                                '.png')
                        "
            alt
          />
        </span>
        <span class="text">天气状态</span>
        <span :class="[
                        'text-status',
                        {
                            danger: weatherCheck.status !== 1,
                        },
                        
                    ]">{{ weatherCheckMsg }}</span>
      </div>

      <div class="check-item-box">
        <span class="icon-status">
          <img
            :class="[{ active: nestCheck.status === null }]"
            :src="
                            require('../../image/pre-check/icon-' +
                                (nestCheck.status === null
                                    ? 'loading'
                                    : nestCheck.status === 1
                                    ? 'passed'
                                    : 'warning') +
                                '.png')
                        "
            alt
          />
        </span>
        <span class="text">基站状态</span>
        <span :class="['text-status', { danger: nestCheck.status !== 1 }]">{{ nestCheckMsg }}</span>
      </div>

      <div class="check-item-box" v-if="nestType != 1 && nestType != 5">
        <span class="icon-status">
          <img
            :class="[{ active: batteryCheck.status === null }]"
            :src="
                            require('../../image/pre-check/icon-' +
                                (batteryCheck.status === null
                                    ? 'loading'
                                    : batteryCheck.status === 1
                                    ? 'passed'
                                    : batteryCheck.status === 2
                                    ? 'error'
                                    : 'warning') +
                                '.png')
                        "
            alt
          />
        </span>
        <span class="text">电池状态</span>
        <span :class="['text-status', { danger: batteryCheck.status !== 1 },  {
                              dangerColor: batteryCheck.status === 2
                            }]">{{ batteryCheckMsg }}</span>
      </div>

      <div class="check-item-box">
        <img :src="require('../../image/'+$store.state.themes+'/strategy.svg')" alt="">
        <span class="text">飞行策略</span>
        <div class="flight-strategy">
          <el-radio-group
            v-model="inFlightStrategy"
            @change="handleRadioChange"
          >
            <el-radio :label="0">安全优先</el-radio>
            <el-radio :label="1">效率优先</el-radio>
          </el-radio-group>
        </div>
      </div>

      <div class="check-item-box">
        <img :src="require('../../image/'+$store.state.themes+'/transmission.svg')" alt="">
        <span class="text">数据同步</span>
        <div class="flight-strategy">
          <el-radio-group
            v-model="inGainDataMode"
            @change="handleGainDataModeRadioChange"
          >
            <el-radio :label="0">不上传数据</el-radio>
            <el-radio :label="1">上传基站</el-radio>
            <el-radio :label="2">上传服务器</el-radio>
          </el-radio-group>
        </div>
      </div>

      <div class="check-item-box">
        <div class="selectItem">
          <img :src="require('../../image/'+$store.state.themes+'/towerAlt.svg')" alt="">
          <span>航高信息</span>
        </div>
      </div>

      <div class="towerAlt-list"> 
        <div class="towerAlt-item" v-for="(item,index) in checkVehiclesList" :key="index">
          <div class="vehicles">{{item.name || item.missionName}}</div>
          <div class="towerAlt">
            <div>起降航高{{item.takeOffLandAlt ? `${item.takeOffLandAlt.toFixed(0)}m` : '未知'}}；最高航点{{item.heightPoint ? item.heightPoint.toFixed(1) : 0}}m</div>
            <div>拍摄照片 {{item.photoCount || 0}} 张；拍摄视频时长 {{ (parseInt(item.videoLength / 60)) }} min {{item.videoLength % 60}} s
            </div>
          </div>
        </div>
      </div>

      <div
        v-show="showCheckOpe"
        class="check-ope"
      >
        <div class="left">
          <span @click="handleReCheckStatus">重新检查</span>
        </div>
        <div class="right">
          <span @click="handelCancelFly">取消执行</span>
          <span @click="handleContinueFly">继续执行</span>
        </div>
      </div>
    </div>
  </ModalBox>
</template>

<script>
import ModalBox from "@/components/modal-box";

export default {
  props: {
    nestDesc:{
      type:Object,
      default: ()=>{
        return {}
      }
    },
    flyCheck: {
      type: Object,
      default: () => ({
        nest: {
          status: null,
          msg: "正在检查"
        },
        weather: {
          status: null,
          msg: "正在检查"
        }
      })
    },
    batchTaskCountDown: {
      type: Number,
      default: 0
    },
    flightStrategy: {
      type: Number,
      default: 0
    },
    gainDataMode: {
      type: Number,
      default: 0
    },
    checkVehiclesList:{
      type:Array,
      default:()=>{
        return []
      }
    }
  },
  watch: {
    batchTaskCountDown(nextValue) {
      // status -1， 0 ， 1， 2
      if (nextValue) {
        let countDownTime = nextValue;
        let countTimer = setInterval(() => {
          if (countDownTime > 0) {
            this.countDownTimeTips = countDownTime + "s";
            countDownTime--;
          } else {
            this.$emit("handle-continue-fly", countDownTime);
            window.clearInterval(countTimer);
          }
        }, 1000);
      }
    },
    checkVehiclesList(){
      this.photoCount = 0
      this.videoLength = 0
      // console.log('this.checkVehiclesList: ', this.checkVehiclesList);
      this.checkVehiclesList.forEach(item=>{
        if(!item.photoCount && !item.videoLength){
          item.photoCount = 0
          item.videoLength = 0
        }else{
          this.photoCount = this.photoCount + item.photoCount || 0
          this.videoLength = this.videoLength + item.videoLength || 0
        }
      })
    }
  },
  data() {
    return {
      inFlightStrategy: this.flightStrategy,
      inGainDataMode: this.gainDataMode,
      countDownTimeTips: "",
      photoCount:0, // 共拍照张数
      videoLength:0, // 共视频录制时长
      SDSpace:0, // sd卡剩余空间
      CPSSpace:0, // cps剩余空间
      residueVideoTimes:0, // 剩余视频录制时长
      residuePhotoCount:0, // 剩余拍照张数
    };
  },
  components: {
    ModalBox
  },
  computed: {
    weatherCheck() {
      return this.flyCheck.weather;
    },
    weatherCheckMsg() {
      return this.weatherCheck.msg;
    },
    nestCheck() {
      return this.flyCheck.nest;
    },
    nestCheckMsg() {
      return this.nestCheck.msg;
    },
    batteryCheck() {
      return this.flyCheck.battery;
    },
    batteryCheckMsg() {
      return this.batteryCheck.msg;
    },
    nestType(){
      return Number(this.$route.query.type)
    },
    showCheckOpe(){
      if(this.nestType == 1 || this.nestType == 5){
        return this.weatherCheck.status !== null && this.nestCheck.status !== null
      }else{
        return this.weatherCheck.status !== null && this.nestCheck.status !== null && this.batteryCheck.status !== null

      }
    }
  },
  async mounted(){

    this.$get(`/nest/get/sdCard/available/record/times/${this.nestDesc.id}`).then(res=>{
      if(res.code == 20000){
        this.residueVideoTimes = Number(res.param.times)
      }
      // else{
      //   this.$message.error(res.msg)
      // }
    })
    this.$get(`/nest/get/sdCard/available/capture/count/${this.nestDesc.id}`).then(res=>{
      if(res.code == 20000){
        this.residuePhotoCount = Number(res.param.count)
      }
      // else{
      //   this.$message.error(res.msg)
      // }
    })
    this.$get(`/nest/get/cps/and/sd/memory/use/rate/${this.nestDesc.id}`).then(res=>{
      if(res.code == 20000){
        this.CPSSpace = res.param.cpsMemoryUseRate
        this.SDSpace = res.param.sdMemoryUseRate
      }
    })
    // this.$get(`/nest/get/cps/memory/remian/space/${this.nestDesc.id}`).then(res=>{
    //   if(res.code == 20000){
    //     this.CPSSpace = res.param.percentage
    //   }
    // })
    // this.$get(`/nest/get/air/sd/card/remain/space/${this.nestDesc.id}`).then(res=>{
    //   if(res.code == 20000){
    //     this.SDSpace = res.param.percentage
    //   }
    // })
  },
  methods: {
    handleReCheckStatus() {
      this.$emit("handle-recheck-status");
    },
    handelCancelFly() {
      this.$emit("handle-cancel-fly");
    },
    handleContinueFly(countDownTime) {
      this.$emit("handle-continue-fly", countDownTime);
    },
    handleRadioChange(label) {
      this.$emit("handle-radio-change", label);
    },
    handleGainDataModeRadioChange(label) {
      this.$emit("handle-gain-data-mode-radio-change", label);
    }
  }
};
</script>

<style lang="scss" scoped>
@import "../../base.scss";

.dispatch-main-center-live-fly-check {
  width: 7.4rem;
  box-sizing: border-box;
  padding: 0.16rem;
  background: rgba(5, 29, 40, 0.8);
  position: relative;
  @include borderSolid(5px, "op1MainColor");
  .sdAndCps{
    width: 100%;
    // height: .32rem;
    padding: .05rem 0;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    font-size: .14rem;
    background-color: rgba(255, 255, 255, 0.04);
    color: #fff;
    .insufficient{
      width: 100%;
      text-align: center;
      font-size:.14rem;
      color:#F12F0D
    }
    span{
      margin: 0 .03rem;
      font-size: .16rem;
      margin-top: .02rem;
    }
  }
  .error{
    span{
      margin: 0;
      font-size: .14rem;
    }
  }
  .check-item-box {
    font-size: 0.16rem;
    font-weight: 400;
    color: #fff;
    height: 0.4rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .selectItem{
      display: flex;
      align-items: center;
      /deep/.el-input__inner{
        height: .24rem;
        line-height: .24rem;
        border-radius: .02rem;
        color: #fff;  
        border: 1px solid rgba(255, 255, 255, 0.4);
      }
      /deep/.el-input__icon {
        line-height: 0.24rem;
      }
    }
    /deep/.el-radio{
      color: #fff;
    }
    img{
      width: .18rem;
      height: .18rem;
      margin-right: .14rem;
    }
    .icon-status {
      display: inline-block;
      text-align: left;
      width: 0.32rem;
      @include fontColor("mainColor");
      @keyframes rotate-ani {
        0% {
          transform: rotate(0);
        }
        50% {
          transform: rotate(180deg);
        }
        100% {
          transform: rotate(360deg);
        }
      }
      img {
        width: 0.16rem;
        height: 0.16rem;
        vertical-align: bottom;
        &.active {
          animation: rotate-ani 0.8s infinite;
          -webkit-animation: rotate-ani 0.8s infinite;
        }
      }
    }
    .text {
      flex: 1;
    }
    .text-status {
      display: inline-block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-align: right;
      &.danger {
        color: #ffe814;
      }
      &.dangerColor {
        color: #ef2100;
      }
    }

    .flight-strategy {
      /deep/ .el-radio__input.is-checked .el-radio__inner {
        @include borderSolid(1px, "mainColor");
        @include backgroundColor("mainColor");
      }
      /deep/ .el-radio__input.is-checked + .el-radio__label {
        @include fontColor("mainColor");
      }
    }
  }
  .towerAlt-list{
    background-color: rgba(255, 255, 255, 0.04);
    color: #fff;
    font-size: .14rem;
    padding: 0 .16rem;
    box-sizing: border-box;
    max-height: 1rem;
    overflow-y: scroll;
    .towerAlt-item{
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: .04rem 0;
      .towerAlt{
        text-align: right;
      }
    }
  }
  .check-ope {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 7.3rem;
    height: 0.48rem;
    @include borderSolidTop(0.01rem, "op6MainColor");
    position: relative;
    right: 0.16rem;
    top: 0.16rem;
    .left {
      padding-left: 0.22rem;
      span {
        display: inline-block;
        width: 0.88rem;
        height: 0.32rem;
        line-height: 0.32rem;
        text-align: center;
        @include fontColor("mainColor");
        font-size: 0.14rem;
        font-weight: 400;
        @include borderSolid(0.01rem, "op6MainColor");
        border-radius: 0.04rem;
        cursor: pointer;
        user-select: none;
      }
    }
    .right {
      flex: 1;
      text-align: right;
      padding-right: 0.16rem;
      span {
        display: inline-block;
        width: 0.88rem;
        height: 0.32rem;
        line-height: 0.32rem;
        text-align: center;
        @include fontColor("mainColor");
        font-size: 0.14rem;
        font-weight: 400;
        @include borderSolid(0.01rem, "op6MainColor");
        border-radius: 0.04rem;
        margin-right: 0.16rem;
        cursor: pointer;
        user-select: none;
        &:last-child {
          margin-right: 0;
        }
      }
    }
    span{
      &:hover{
        @include borderSolid(0.01rem, "mainColor");
      }
      &:active{
        @include borderSolid(0.01rem, "op6MainColor");
      }
    }
  }
}
/deep/::-webkit-scrollbar{
  width: 2px;
  height: 0px;
}
</style>