<template>
  <div class="tips">
    <div class="tips-main">
      <span
        class="tips-close el-icon-circle-close"
        @click="handleCloseVirtualStickTips"
      ></span>
      <div class="tips-main-title">
        <span class="title">无人机操作提示</span>
        <div class="distinguish">
          <span> <i /> 无人机操作</span>
          <span><i /> 云台操作</span>
        </div>
      </div>
      <div class="tips-main-img">
        <img :src="keyboardUrl" />
      </div>
      <div class="tips-main-link">
        想要熟悉虚拟摇杆操作，可前往大疆官方模拟飞行网站
        <el-link
          type="primary"
          href="https://start.dji.com/"
        >https://start.dji.com/</el-link>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    isPosDis: {
      type: Boolean
    }
  },
  computed: {
    keyboardUrl() {
      let url = this.isPosDis
        ? require("../../image/blue/virtual_stick_pos_dis_keyboard.svg")
        : require("../../image/blue/virtual_stick_keyboard.svg");
      return url;
    }
  },
  methods: {
    handleCloseVirtualStickTips() {
      this.$emit("handle-close-virtual-stick-tips");
    }
  }
};
</script>

<style lang="scss" scoped>
.tips {
  position: absolute;
  top: 0;
  left: 0;
  height: 101%;
  width: 100%;
  text-align: right;
  background-color: rgba(0, 0, 0, 0.8);
  z-index: 99999;
  &-close {
    position: relative;
    right: -0.84rem;
    top: -0.24rem;
    // float: right;
    // margin: 0.26rem;
    font-size: 0.28rem;
    color: #fff;
    cursor: pointer;
  }
  &-main {
    width: 8.24rem;
    position: absolute;
    top: 50%;
    left: 50%;
    margin-top: -1.88rem;
    margin-left: -4.12rem;
    &-title {
      display: flex;
      align-items: center;
      margin-bottom: 0.16rem;
      text-align: center;
      color: #fff;
      .title {
        width: 100%;
        font-size: 0.16rem;
        font-weight: 500;
      }
      .distinguish {
        position: absolute;
        right: 0;
        display: flex;
        font-size: 0.12rem;
        color: rgba(255, 255, 255, 0.8);
        span {
          display: flex;
          align-items: center;
          i {
            display: inline-block;
            width: 0.14rem;
            height: 0.14rem;
            margin-right: 0.08rem;
            border-radius: 0.02rem;
          }
        }
        span:first-child {
          margin-right: 0.24rem;
          > i {
            border: 1px solid rgba(17, 255, 241, 0.8);
            background: rgba(17, 255, 241, 0.4);
          }
        }
        span:last-child {
          > i {
            border: 1px solid rgba(28, 193, 255, 0.8);
            background: rgba(28, 193, 255, 0.4);
          }
        }
      }
    }
    &-img {
      img {
        width: 100%;
        height: 100%;
      }
    }
    &-link {
      margin-top: 0.24rem;
      text-align: center;
      font-size: 0.14rem;
      color: #fff;
    }
  }
}
</style>