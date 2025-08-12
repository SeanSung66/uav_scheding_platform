<template>
  <div class="virtual-stick">
    <div
      class="question"
      @click="handleShowVirtualStickTips"
    >
      <i class="icon" />
    </div>

    <div
      class="close"
      @click="handleCloseVirtualStick"
    >
      <i class="el-icon-circle-close" />
    </div>

    <div
      class="rect left"
      :class="[isPosDis ? 'pos-rect' : '']"
    >
      <div class="outside">
        <div
          class="up"
          :class="[activeKeyCode === 87 ? `${ isPosDis ? 'pos-active' : 'active' }` : '', isPosDis ? 'pos-up' : '']"
        >
          <i class="icon" />
        </div>
        <div
          v-if="!isPosDis"
          class="right"
          :class="[activeKeyCode === 68 ? 'active' : '']"
        >
          <i class="icon" />
        </div>
        <div
          class="down"
          :class="[activeKeyCode === 83 ? `${ isPosDis ? 'pos-active' : 'active' }` : '', isPosDis ? 'pos-down' : '']"
        >
          <i class="icon" />
        </div>
        <div
          v-if="!isPosDis"
          class="left"
          :class="[activeKeyCode === 65 ? 'active' : '']"
        >
          <i class="icon" />
        </div>
      </div>

      <div class="inside">
        <i class="w" />
        <i
          v-if="!isPosDis"
          class="d"
        />
        <i class="s" />
        <i
          v-if="!isPosDis"
          class="a"
        />
      </div>
    </div>

    <div
      v-if="isPosDis"
      class="center"
    >
      <div class="center-height">
        <div class="header">
          <span>定高</span>
        </div>
        <div class="body">
          <span>高度</span>
          <el-input-number
            v-model="stickHeight"
            size="small"
            controls-position="right"
            @focus="handleFocus"
            @blur="handleBlur"
          ></el-input-number>
          <i>m</i>
        </div>
        <div class="footer"></div>
      </div>
      <div class="center-distance">
        <div class="footer"></div>
        <div class="body">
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
        <div class="header"><span>定距</span></div>
      </div>
    </div>

    <div class="rect right">
      <div class="outside">
        <div
          class="up"
          :class="[activeKeyCode === 38 ? 'active' : '']"
        >
          <i class="icon" />
        </div>
        <div
          class="right"
          :class="[activeKeyCode === 39 ? 'active' : '']"
        >
          <i class="icon" />
        </div>
        <div
          class="down"
          :class="[activeKeyCode === 40 ? 'active' : '']"
        >
          <i class="icon" />
        </div>
        <div
          class="left"
          :class="[activeKeyCode === 37 ? 'active' : '']"
        >
          <i class="icon" />
        </div>
      </div>

      <div class="inside">
        <i class="forward-fly" />
        <i class="right-fly" />
        <i class="back-fly" />
        <i class="left-fly" />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    isPosDis: {
      type: Boolean,
      default: false
    },
    nestId: {
      type: Number
    }
  },
  data() {
    return {
      stickHeight: 50,
      stickRadius: 5,
      stickDis: 10,
      stickSpeed: 2,
      activeKeyCode: null
    };
  },
  mounted() {
    this.keyDownFn();
  },
  beforeDestroy() {
    document.onkeydown = null;
  },
  methods: {
    handleFocus() {
      document.onkeydown = null;
      document.onkeyup = null;
    },
    handleBlur() {
      this.keyDownFn();
    },
    keyDownFn() {
      document.onkeydown = event => {
        const e = event || window.event;

        // 上升
        if (e && e.keyCode === 87) {
          this.activeKeyCode = e.keyCode;
          if (this.isPosDis) {
            return this.handleChangeFlyHeight();
          }
          this.$emit("handle-control-virtual-stick", {
            pitch: 0,
            roll: 0,
            throttle: 2,
            yaw: 0
          });
        }

        // 下降
        if (e && e.keyCode === 83) {
          this.activeKeyCode = e.keyCode;
          if (this.isPosDis) {
            return this.handleChangeFlyHeight();
          }
          this.$emit("handle-control-virtual-stick", {
            pitch: 0,
            roll: 0,
            throttle: -2,
            yaw: 0
          });
        }

        // 左旋
        if (e && e.keyCode === 65) {
          this.activeKeyCode = e.keyCode;
          this.$emit("handle-control-virtual-stick", {
            pitch: 0,
            roll: 0,
            throttle: 0,
            yaw: -100
          });
        }

        // 右旋
        if (e && e.keyCode === 68) {
          this.activeKeyCode = e.keyCode;
          this.$emit("handle-control-virtual-stick", {
            pitch: 0,
            roll: 0,
            throttle: 0,
            yaw: 100
          });
        }

        // 前进
        if (e && e.keyCode === 38) {
          this.activeKeyCode = e.keyCode;
          if (this.isPosDis) {
            return this.handleCrestSendTaskOffOrder(3);
          }
          this.$emit("handle-control-virtual-stick", {
            pitch: this.$route.query.type == 100 ? 2 : 0,
            roll: this.$route.query.type != 100 ? 2 : 0,
            throttle: 0,
            yaw: 0
          });
        }

        //  右移
        if (e && e.keyCode === 39) {
          this.activeKeyCode = e.keyCode;
          if (this.isPosDis) {
            return this.handleCrestSendTaskOffOrder(1);
          }
          this.$emit("handle-control-virtual-stick", {
            pitch: this.$route.query.type !== 100 ? 2 : 0,
            roll: this.$route.query.type == 100 ? 2 : 0,
            throttle: 0,
            yaw: 0
          });
        }

        // 左移
        if (e && e.keyCode === 37) {
          this.activeKeyCode = e.keyCode;
          if (this.isPosDis) {
            return this.handleCrestSendTaskOffOrder(2);
          }
          this.$emit("handle-control-virtual-stick", {
            pitch: this.$route.query.type != 100 ? -2 : 0,
            roll: this.$route.query.type == 100 ? -2 : 0,
            throttle: 0,
            yaw: 0
          });
        }

        // 后退
        if (e && e.keyCode === 40) {
          this.activeKeyCode = e.keyCode;
          if (this.isPosDis) {
            return this.handleCrestSendTaskOffOrder(4);
          }
          this.$emit("handle-control-virtual-stick", {
            pitch: this.$route.query.type == 100 ? -2 : 0,
            roll: this.$route.query.type != 100 ? -2 : 0,
            throttle: 0,
            yaw: 0
          });
        }
      };

      document.onkeyup = () => {
        this.activeKeyCode = null;
      };
    },
    handleCloseVirtualStick() {
      this.$emit('handle-close-virtual-stick');
    },
    handleShowVirtualStickTips() {
      this.$emit("handle-show-virtual-stick-tips");
    },
    async handleChangeFlyHeight() {
      const { code, msg } = await this.$post(
        "/crest/batch/switch/height",
        [{ nestId: this.nestId, height: this.stickHeight }],
        {
          "Content-type": "application/json"
        }
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }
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
              speedFactor: this.stickSpeed
            }
          }
        ],
        { "Content-type": "application/json" }
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }
    }
  }
};
</script>

<style lang="scss" scoped="scoped">
.virtual-stick {
  position: absolute;
  bottom: 0.18rem;
  left: 50%;
  display: flex;
  justify-content: space-between;
  width: 12.88rem;
  margin-left: -6.44rem;
  z-index: 88;
  .question, .close {
    position: absolute;
    top: -.56rem;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 0.34rem;
    height: 0.34rem;
    margin: 0 0.08rem;
    border-radius: 50%;
    background: rgba(5, 29, 40, 0.6);
    cursor: pointer;
    z-index: 89;
    .icon {
      display: inline-block;
      height: 0.22rem;
      width: 0.22rem;
      @include bgUrl("../../image/", "/virtual_stick_question.svg");
      background-size: 0.22rem 0.22rem;
    }
  }

  .close {
    right: 0;
    .el-icon-circle-close {
      font-size: 0.22rem;
      @include fontColor('mainColor');
    }
  }
  .rect {
    position: relative;
    width: 2.4rem;
    height: 2.4rem;
    margin: 0 0.08rem;
    @include bgUrl("../../image/", "/virtual_stick_bg.svg");
    background-size: 2.4rem 2.4rem;
    .outside {
      position: relative;
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      width: 2.4rem;
      height: 2.4rem;
      .up,
      .left,
      .right,
      .down {
        position: absolute;
        width: 1.54rem;
        height: 0.65rem;
        line-height: 0.65rem;
        text-align: center;
        @include bgUrl("../../image/", "/virtual_stick_direction_bg.svg");
        background-size: 1.54rem 0.65rem;
      }
      .up {
        top: 0.07rem;
      }
      .right {
        right: -0.38rem;
        top: 50%;
        margin-top: -0.325rem;
        transform: rotateZ(90deg);
      }
      .left {
        left: -0.38rem;
        top: 50%;
        margin-top: -0.325rem;
        transform: rotateZ(-90deg);
      }

      .down {
        bottom: 0.07rem;
        transform: rotateZ(180deg);
      }

      .pos-up,
      .pos-down {
        position: absolute;
        width: 2.26rem;
        height: 1.08rem;
        line-height: 0.7rem;
        text-align: center;
        @include bgUrl("../../image/", "/virtual_stick_pos_dis_dir_bg.svg");
        background-size: 2.26rem 1.08rem;
      }

      .pos-down {
        bottom: 0.07rem;
        transform: rotateZ(180deg);
      }

      .pos-active {
        width: 2.26rem;
        height: 1.08rem;
        @include bgUrl(
          "../../image/",
          "/virtual_stick_pos_dis_dir_active_bg.svg"
        );
        background-size: 2.26rem 1.08rem;
      }

      .active {
        width: 1.54rem;
        height: 0.65rem;
        @include bgUrl(
          "../../image/",
          "/virtual_stick_direction_active_bg.svg"
        );
        background-size: 1.54rem 0.65rem;
      }
    }

    .inside {
      position: absolute;
      top: 50%;
      left: 50%;
      margin-left: -0.4rem;
      margin-top: -0.4rem;
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      width: 0.8rem;
      height: 0.8rem;
      .w,
      .d,
      .s,
      .a,
      .forward-fly,
      .right-fly,
      .back-fly,
      .left-fly {
        position: absolute;
        display: inline-block;
      }

      .w,
      .s {
        width: 0.14rem;
        height: 0.12rem;
        background-size: 0.14rem 0.12rem;
      }
      .d,
      .a {
        width: 0.1rem;
        height: 0.12rem;
        top: 50%;
        margin-top: -0.06rem;
        background-size: 0.1rem 0.12rem;
      }
      .w {
        top: 0;
        background-image: url("../../image/blue/virtual_stick_w.svg");
      }

      .s {
        width: 0.1rem;
        height: 0.14rem;
        bottom: 0;
        background-image: url("../../image/blue/virtual_stick_s.svg");
        background-size: 0.1rem 0.14rem;
      }

      .d {
        right: 0;
        background-image: url("../../image/blue/virtual_stick_d.svg");
      }
      .a {
        left: 0;
        background-image: url("../../image/blue/virtual_stick_a.svg");
      }

      .forward-fly,
      .right-fly,
      .back-fly,
      .left-fly {
        width: 0.14rem;
        height: 0.14rem;
        background: url("../../image/blue/virtual_stick_arrow.svg");
        background-size: 0.14rem 0.14rem;
      }

      .forward-fly {
        top: 0;
      }

      .back-fly {
        bottom: 0;
        transform: rotateZ(180deg);
      }

      .right-fly {
        top: 50%;
        right: 0;
        margin-top: -0.07rem;
        transform: rotateZ(90deg);
      }
      .left-fly {
        top: 50%;
        left: 0;
        margin-top: -0.07rem;
        transform: rotateZ(-90deg);
      }
    }
  }

  .pos-rect {
    @include bgUrl("../../image/", "/virtual_stick_pos_dis_bg.svg");
  }
  .left {
    .up,
    .right,
    .down,
    .left {
      .icon {
        display: inline-block;
        width: 0.24rem;
        height: 0.24rem;
        @include bgUrl("../../image/", "/virtual_stick_lift.svg");
        background-size: 0.24rem 0.24rem;
      }
    }

    .right {
      .icon {
        transform: rotateZ(90deg) rotateX(180deg);
        @include bgUrl("../../image/", "/virtual_stick_rotating.svg");
      }
    }

    .left {
      .icon {
        transform: rotateZ(90deg);
        @include bgUrl("../../image/", "/virtual_stick_rotating.svg");
      }
    }
  }

  .center {
    display: flex;
    justify-content: space-between;
    width: 5.4rem;
    height: 0.62rem;
    margin-top: 0.8rem;
    &-height,
    &-distance {
      display: flex;
      .header {
        height: 0.62rem;
        width: 0.36rem;
        text-align: center;
        color: rgba(255, 221, 0, 1);
        writing-mode: vertical-lr;
        @include bgUrl("../../image/", "/banner_header.svg");
        background-size: 0.36rem 0.62rem;
        span {
          display: inline-block;
          padding-left: 0.06rem;
        }
      }
      .body {
        position: relative;
        height: 0.62rem;
        width: 0.96rem;
        @include bgUrl("../../image/", "/banner_body.svg");
        background-repeat: repeat-x;
        background-size: 0.17rem 0.62rem;
        color: #fff;
        span {
          display: inline-block;
          margin: 0.06rem 0;
        }
        i {
          position: absolute;
          right: 0.38rem;
          display: inline-block;
          height: 0.24rem;
          line-height: 0.24rem;
        }
        .el-input-number {
          width: 0.96rem;
        }
        /deep/ .el-input__inner {
          height: 0.24rem;
          line-height: 0.24rem;
          color: #fff;
          text-align: left;
          border: 1px solid rgba(204, 204, 204, 0.5);
        }
        /deep/ .el-input-number--small {
          line-height: 0.24rem;
        }
        /deep/ .el-input-number__decrease {
          width: 0.28rem;
          line-height: 0.08rem;
          background: transparent;
          border-bottom: 0;
          border-color: rgba(204, 204, 204, 0.5);
          .el-icon-arrow-down {
            color: #fff;
          }
        }
        /deep/ .el-input-number__increase {
          width: 0.28rem;
          line-height: 0.08rem;
          background: transparent;
          border-bottom: 0;
          border-color: rgba(204, 204, 204, 0.5);
          .el-icon-arrow-up {
            color: #fff;
          }
        }
      }
      .footer {
        height: 0.62rem;
        width: 0.11rem;
        @include bgUrl("../../image/", "/banner_footer.svg");
        background-size: 0.11rem 0.62rem;
      }
    }
    &-distance {
      .footer {
        transform: rotateY(180deg);
      }
      .body {
        display: flex;
        justify-content: space-between;
        width: 3.32rem;
        > div {
          width: 0.96rem;
          position: relative;
        }
      }
      .header {
        transform: rotateY(180deg);
        span {
          padding-left: 0;
          padding-right: 0.06rem;
          transform: rotateY(180deg);
        }
      }
    }
  }

  .right {
    .up,
    .right,
    .down,
    .left {
      .icon {
        display: inline-block;
        width: 0.24rem;
        height: 0.24rem;
        text-align: center;
        @include bgUrl("../../image/", "/virtual_stick_direction.svg");
        background-size: 0.24rem 0.24rem;
      }
    }
  }
}
</style>