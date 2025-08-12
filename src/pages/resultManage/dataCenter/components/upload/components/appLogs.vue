<template>
      <div class="drone-info">
      <div class="drone-title">无人机信息</div>
      <div class="drone-content">
        <h3 class="drone-header">{{ nestInfo ? nestInfo.nestName : '未知' }}</h3>
        <div class="drone-main">
          <div
            class="drone-main-info"
            v-for="(item, i) in aircraftInfo"
            :key="i"
          >
            <div>{{ item.name }}</div>
            <div class="value">
              {{ item.value }} {{ item.unit || "" }}
            </div>
          </div>
        </div>
      </div>
    </div>
</template>

<script>

export default {
  props:{
    aircraftInfo:{
      default:[],
      type: Array
    },
    nestInfo:{
      default:{},
      type:Object
    }
  }
}
</script>

<style lang="scss" scoped>
.drone-info {
  position: absolute;
  top: .16rem;
  left: .16rem;
  width: 2.4rem;
  z-index: 898;
  .drone-title {
    height: 0.24rem;
    line-height: 0.24rem;
    padding-left: 0.08rem;
    @include backgroundColor("mainColor");
  }
  .drone-content {
    margin-top: 0.19rem;
    color: #fff;
    .drone-header {
      margin-bottom: 0.15rem;
      font-size: 0.18rem;
      font-weight: normal;
    }
    .drone-main {
      width: 100%;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      .drone-main-info {
        width: 50%;
        margin-bottom: 0.23rem;
        div:first-child {
          margin-bottom: 0.02rem;
        }
        .value {
          font-size: 0.18rem;
        }
      }
    }
  }
}
</style>