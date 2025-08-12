<template>
  <div class="dispatch-distance-fly">
    <div
      class="main"
      :style="{
        backgroundImage: `url(${require('../../../home-page/img/' +
          $store.state.themes +
          '/panel-ctrl-dis.svg')})`,
      }"
    >
      <div class="main-close" @click="handleCloseDistanceFly">
        <i class="el-icon-close" />
      </div>
      <div class="main-dis-left">
        <div>
          <span>航向</span>
          <el-input-number
            v-model="stickRadius"
            size="small"
            controls-position="right"
            @focus="handleFocus"
            @blur="handleBlur"
          ></el-input-number>
          <i>°</i>
        </div>
        <div>
          <span>距离</span>
          <el-input-number
            v-model="stickDis"
            size="small"
            controls-position="right"
            @focus="handleFocus"
            @blur="handleBlur"
          ></el-input-number>
          <i>m</i>
        </div>
        <div>
          <span>速度</span>
          <el-input-number
            v-model="stickSpeed"
            size="small"
            controls-position="right"
            @focus="handleFocus"
            @blur="handleBlur"
          ></el-input-number>
          <i>m/s</i>
        </div>
      </div>
      <div class="main-right">
        <div class="top" :class="[curActiveKeyCode === 38 ? 'active' : '']">
          <strong>
            <i class="el-icon-caret-top" />
          </strong>
          <span>前进</span>
        </div>
        <div class="left" :class="[curActiveKeyCode === 37 ? 'active' : '']">
          <strong>
            <i class="el-icon-caret-left" />
          </strong>
          <span>左移</span>
        </div>
        <div class="bottom" :class="[curActiveKeyCode === 40 ? 'active' : '']">
          <span>后退</span>
          <strong>
            <i class="el-icon-caret-bottom" />
          </strong>
        </div>
        <div class="right" :class="[curActiveKeyCode === 39 ? 'active' : '']">
          <span>右移</span>
          <strong>
            <i class="el-icon-caret-right" />
          </strong>
        </div>
      </div>
    </div>
    <div class="tips">请使用键盘操作摇杆</div>
  </div>
</template>

<script>
export default {
  props: {
    nestId: {
      type: Number,
    },
  },
  mounted() {
    this.keyDownFn();
  },
  data() {
    return {
      curActiveKeyCode: "",
      stickRadius: 5,
      stickDis: 10,
      stickSpeed: 2,
    };
  },
  methods: {
    handleFocus() {
      document.onkeydown = null;
    },
    handleBlur() {
      this.keyDownFn();
    },
    keyDownFn() {
      document.onkeydown = (event) => {
        const e = event || window.event;

        // 右
        if (e && e.keyCode === 39) {
          this.curActiveKeyCode = e.keyCode;
          this.handleCrestSendTaskOffOrder(1);
        }
        // 左
        if (e && e.keyCode === 37) {
          this.curActiveKeyCode = e.keyCode;
          this.handleCrestSendTaskOffOrder(2);
        }

        // 38上
        if (e && e.keyCode === 38) {
          this.curActiveKeyCode = e.keyCode;
          this.handleCrestSendTaskOffOrder(3);
        }

        // 40 下
        if (e && e.keyCode === 40) {
          this.curActiveKeyCode = e.keyCode;
          this.handleCrestSendTaskOffOrder(4);
        }
      };

      document.onkeyup = () => {
        this.curActiveKeyCode = null;
      };
    },
    handleCloseDistanceFly() {
      this.$emit("handle-close-distance-fly");
    },
    async handleCrestSendTaskOffOrder(direction) {
      const { code, msg } = await this.$post(
        "/crest/send/take/off/order",
        [
          {
            nestId: this.nestId,
            distancParam: {
              direction,
              targetDistance: this.stickDis,
              targetYaw: this.stickRadius,
              speedFactor: this.stickSpeed,
            },
          },
        ],
        { "Content-type": "application/json" }
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.dispatch-distance-fly {
  position: absolute;
  left: 50%;
  bottom: 1.2rem;
  width: 3.76rem;
  height: 2.24rem;
  margin-left: -1.88rem;
  border-radius: 0.04rem;
  .main-close {
    position: absolute;
    top: 0.1rem;
    right: 0.1rem;
    color: #fff;
    font-size: 0.16rem;
    cursor: pointer;
  }
  .main {
    display: flex;
    justify-content: space-around;
    align-items: center;
    height: 100%;
    background-size: 3.76rem 2.24rem;
    .main-dis-left {
      position: relative;
      display: flex;
      flex-wrap: wrap;
      width: 1.6rem;
      height: 1.16rem;
      margin-top: 0.12rem;
      color: #fff;
      span {
        margin-right: 0.08rem;
      }
      i {
        position: absolute;
        right: 0.28rem;
        display: inline-block;
        height: 0.3rem;
        line-height: 0.3rem;
      }
      .el-input-number {
        width: 1.2rem;
      }
      /deep/ .el-input__inner {
        color: #fff;
        text-align: left;
        @include borderColor("op4MainColor");
      }
      /deep/ .el-input-number__decrease {
        width: 0.16rem;
        background: transparent;
        @include borderColor("op4MainColor");
        .el-icon-arrow-down {
          @include fontColor("mainColor");
        }
      }
      /deep/ .el-input-number__increase {
        width: 0.16rem;
        background: transparent;
        @include borderColor("op4MainColor");
        .el-icon-arrow-up {
          @include fontColor("mainColor");
        }
      }
    }
    .main-right,
    .main-left {
      position: relative;
      display: flex;
      justify-content: center;
      width: 1.6rem;
      height: 1.6rem;
      margin-top: 0.12rem;
      .top,
      .right,
      .bottom,
      .left {
        // position: absolute;
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        width: 0.32rem;
        height: 0.78rem;
        border-radius: 0.16rem;
        @include backgroundColor("mainColor");
        > strong {
          display: block;
          width: 0.24rem;
          height: 0.24rem;
          line-height: 0.24rem;
          margin-top: 0.04rem;
          border-radius: 50%;
          text-align: center;
          @include backgroundColor("mainDeepColor");
          color: #fff;
        }
        > span {
          margin-bottom: 0.1rem;
          writing-mode: tb;
          color: rgba(5, 29, 40, 0.6);
        }
      }
      .active {
        transform: scale(0.6);
        transition: transform 0.2s ease-in-out;
      }
      .top {
        position: absolute;
        align-items: center;
        span {
          margin: 0;
          margin-top: 0.1rem;
        }
      }
      .right,
      .left {
        display: flex;
        justify-content: space-around;
        height: 0.32rem;
        line-height: 0.32rem;
        width: 0.78rem;
        align-self: center;
        > span {
          margin-bottom: 0;
          writing-mode: initial;
        }
      }
      .left {
        > span {
          margin-right: 0.1rem;
        }
      }
      .right {
        > span {
          margin-left: 0.1rem;
        }
      }
      .bottom {
        align-self: flex-end;
        > span {
          margin-top: 0.1rem;
          margin-bottom: 0;
        }
      }
    }
  }
  .tips {
    position: absolute;
    bottom: 0.05rem;
    width: 100%;
    text-align: center;
    color: rgba(255, 255, 255, 0.6);
  }
}
</style>