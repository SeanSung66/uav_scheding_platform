<template>
  <div class="container">
    <div class="info-box">
      <div class="info-item">
        <span class="info-value">{{pointCount || 0}}</span>
        <span class="info-name">航点数量</span>
      </div>
      <div class="info-item">
        <span class="info-value">{{predictMiles || 0}}</span>
        <span class="info-name">航线总长/m</span>
      </div>
      <div class="info-item" v-show="showInfoTime">
        <span class="info-value">{{(predictFlyTime/60).toFixed(2) || 0}}</span>
        <span class="info-name">预计时间/min</span>
      </div>
      <div class="info-item">
        <span class="info-value">{{photoCount || 0}}</span>
        <span class="info-name">预计拍照数</span>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  data() {
    return {
      airInfo: null,
      pointCount: 0,
      predictMiles: 0,
      predictFlyTime: 0,
      photoCount: 0,
      showTime: null,
    }
  },
  props: {
    info: Object,
    showInfoTime: Boolean,
  },
  watch: {
    info(value) {
      // console.log('get airInfo', value);
      this.airInfo = value;
      // airInfo.pointCount ? this.pointCount = airInfo.pointCount : this.pointCount = 'NA';
      this.pointCount = value.pointCount;
      this.predictMiles = value.predictMiles.toFixed(2);
      this.predictFlyTime = value.predictFlyTime;
      this.photoCount = value.photoCount;
    },
  },
  methods: {
    resetAirInfo() {
      this.pointCount = 0;
      this.predictMiles = 0;
      this.predictFlyTime = 0;
      this.photoCount = 0;
    }
  },
}
</script>
<style lang="scss" scoped>
  .container {
    position: absolute;
    width: 100%;
    height: 1.2rem;
    bottom: 0;
    right: 0;
    background: linear-gradient(
      0deg,
      rgba(5, 29, 40, 0.8) 0%,
      rgba(5, 29, 40, 0) 100%
    );
    .info-box {
      display: flex;
      // width: 6.08rem;
      justify-content: center;
      margin-left: auto;
      margin-right: auto;
      margin-top: 0.47rem;
      .info-item {
        width: 1.2rem;
        height: 0.49rem;
        margin: auto 0.16rem;
        font-family: Microsoft YaHei;
        display: grid;
        align-items: center;
        .info-value {
          font-size: 0.18rem;
          font-weight: 400;
          line-height: 0.24rem;
          text-align: center;
          color: #FFFFFF;
        }
        .info-name {
          font-size: 0.14rem;
          font-weight: 300;
          line-height: 0.19rem;
          text-align: center;
          color: rgba(255, 255, 255, 0.6);
        }
      }
    }
  }
</style>
