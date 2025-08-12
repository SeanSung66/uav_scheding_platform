<template>
  <div
    class="sync-box"
  >
    <div class="sync-item" v-if="syncData.cps.show">
      <span class="title">下载到基站</span>
      <span class="storage">{{`${syncData.cps.currentSize}MB/${syncData.cps.totalSize}MB`}}</span>
      <div class="progress">
        <el-progress
          :percentage="Number(syncData.cps.progress)"
          :show-text="false"
          :color="progressColor"
        ></el-progress>
      </div>
      <div class="percentage">
        <span style="margin-right: 0.08rem">{{ syncData.cps.progress.toFixed(0) }}%</span>
        <span>{{`(${syncData.cps.currentNum}/${syncData.cps.totalNum})`}}</span>
      </div>
      <span class="time">{{syncData.cps.time}}</span>
    </div>
    <div class="sync-item" v-if="syncData.server.show">
      <span class="title">上传到平台</span>
      <span class="storage">{{`${syncData.server.currentSize}MB/${syncData.server.totalSize}MB`}}</span>
      <div class="progress">
        <el-progress
          :percentage="Number(syncData.server.progress)"
          :show-text="false"
          :color="progressColor"
        ></el-progress>
      </div>
      <div class="percentage">
        <span style="margin-right: 0.08rem">{{ syncData.server.progress.toFixed(0) }}%</span>
        <span>{{`(${syncData.server.currentNum}/${syncData.server.totalNum})`}}</span>
      </div>
      <span class="time">{{syncData.server.time}}</span>
    </div>
    <div class="cancle_btn" @click="stopProgress">取消同步</div>
  </div>
</template>

<script>
export default {
  props: {
    syncData: Object,
  },
  watch: {
    syncData(val) {
      // console.log('syncData', val);
      val.cps.time = this.formatSeconds(val.cps.remainTime);
      val.server.time = this.formatSeconds(val.server.remainTime);
    }
  },
  data() {
    return {
      progressColor:
        this.$store.state.themes === "blue"
          ? "rgba(28, 193, 255, 0.8)"
          : "rgba(17, 255, 241, 0.8)",
    }
  },
  methods: {
    stopProgress() {
      this.$emit('onstop');
    },
    formatSeconds(value) {
      var secondTime = parseInt(value);
      var minuteTime = 0; 
      var hourTime = 0;
      if (secondTime > 60) { 
        minuteTime = parseInt(secondTime / 60);
        secondTime = parseInt(secondTime % 60);
        if (minuteTime > 60) {
          hourTime = parseInt(minuteTime / 60);
          minuteTime = parseInt(minuteTime % 60);
        }
      }
      let result = "" + (secondTime < 10 ? "0" : "") + parseInt(secondTime);
      result = (minuteTime < 10 ? "0" : "") + parseInt(minuteTime) + ":" + result;
      if (hourTime > 0) {
        result = "" + parseInt(hourTime) + ":" + result;
      }
      return result;
    }
  },
}
</script>

<style lang="scss" scoped>
.sync-box {
  position: absolute;
  left: 50%;
  bottom: 1rem;
  transform: translateX(-50%);
  // width: 6.08rem;
  padding: 0.24rem;
  padding-bottom: .16rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #fff;
  z-index: 999;
  background: rgba(0,0,0,0.8);
  box-sizing: border-box;
  border-radius: .04rem;
  user-select: none;
  .sync-item {
    height: 0.21rem;
    width: 100%;
    margin-bottom: .14rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .title {
      min-width: 0.7rem;
      margin-right: 0.08rem;
      color: rgba(255,255,255,1);
      font-size: 0.14rem;
    }
    .storage {
      width: 1.3rem;
      color: rgba(255,255,255,0.6);
      font-size: 0.12rem;
      text-align: left;
    }
    /deep/.progress {
      width: 1.98rem;
      .el-progress-bar__outer {
        border-radius: 4px;
        // background: rgba(255, 255, 255, 0.2);
        background: rgba(255,255,255,0.2);
      }
      .el-progress-bar__inner {
        border-radius: 4px;
      }
    }
    .percentage {
      width: 1.3rem;
      color: rgba(255,255,255,1);
      font-size: 0.14rem;
      text-align: right;
    }
    .time {
      width: 0.4rem;
      margin-left: 0.08rem;
      color: rgba(255,255,255,1);
      font-size: 0.14rem;
      text-align: right;
    }
  }
  .cancle_btn {
    width: 0.88rem;
    height: 0.24rem;
    line-height: .24rem;
    color: rgba(241,46,13,1);
    border: 1px solid rgba(241,46,13,.8);
    text-align: center;
    font-size: 0.14rem;
    box-sizing: border-box;
    border-radius: .02rem;
    cursor: pointer;
    &:hover{
      border: 1px solid rgba(241,46,13,1);
    }
    &:active{
      border: 1px solid rgba(241,46,13,.6);
    }
  }
}
</style>