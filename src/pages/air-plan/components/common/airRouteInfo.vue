<template>
  <div>
    <div class="misstion-info">
      <div class="nest-info-item" v-if="mold===0">
        <div class="title">航线总长</div>
        <div class="info">{{ predictMiles.toFixed(2) + " " }}m</div>
      </div>
      <div class="nest-info-item">
        <div class="title">任务长度</div>
        <div class="info">{{ taskLength.toFixed(2) + " " }}m</div>
      </div>
      <div class="nest-info-item" v-if="mold===0">
        <div class="title">往返长度</div>
        <div class="info">{{ (predictMiles-taskLength).toFixed(2) + " " }}m</div>
      </div>
      <div class="nest-info-item">
        <div class="title">航点数量</div>
        <div class="info">{{ pointNum }}</div>
      </div>
      <div class="nest-info-item">
        <div class="title">预计时间</div>
        <div class="info">{{ (predictFlyTime / 60).toFixed(2) + " " }}min</div>
      </div>
      <div class="nest-info-item">
        <div class="title">预计拍照数</div>
        <div class="info">{{ photoCount }}</div>
      </div>
      <!-- <div class="nest-info-item">
        <div class="title">图片分辨率</div>
        <div class="info">{{ photoResolution }}cm</div>
      </div> -->
    </div>
  </div>
</template>
<script>
export default {
  props: {
    mold:Number,
    pointNum: Number,
    predictMiles: Number, // 总长度
    taskLength:Number, // 任务长度
    photoCount: Number,
    lineDistance:Number, // taskLenth + 自动飞行的水平距离
    predictFlyTime: Number
  },
  data() {
    return {
      // pointNum: 0,
      // predictMiles: 0,
      // predictFlyTime: 0,
      // photoCount: 0,
      // photoResolution: 0.1,
    };
  },
};
</script>

<style lang="scss" scoped>
.misstion-info {
  // display: flex;
  overflow: hidden;
  .nest-info-item {
    float: left;
    width: 1.0rem;
    height: 0.5rem;
    padding: 0.16rem 0rem 0rem 0.32rem;
    .info {
      font-size: 0.18rem;
      color: #fff;
      margin-bottom: 0.04rem;
    }
    .title {
      margin-bottom: 0.05rem;
      font-size: 0.14rem;
      color: rgba(255, 255, 255, 0.6);
    }
  }
}
</style>