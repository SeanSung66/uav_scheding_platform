<template>
  <div
    class="dispatch-fly-ctrl"
    :style="{ backgroundImage: `url(${require('../../image/'+ $store.state.themes +'/flyCtrlBg.svg')})` }"
  >
    <i
      class="close"
      @click="handleCloseFlyCtrl"
    />

    <div class="main">
      <div class="main-left">
        <div
          class="top"
          :class="[curActiveKeyCode === 87 ? 'active' : '']"
        >
          <strong>W</strong>
          <span>上升</span>
        </div>
        <div
          class="left"
          :class="[curActiveKeyCode === 65 ? 'active' : '']"
        >
          <strong>A</strong>
          <span>左旋</span>
        </div> 
        <div
          class="bottom"
          :class="[curActiveKeyCode === 83 ? 'active' : '']"
        >
          <span>下降</span>
          <strong>S</strong>
        </div>
        <div
          class="right"
          :class="[curActiveKeyCode === 68 ? 'active' : '']"
        >
          <span>右旋</span>
          <strong>D</strong>
        </div>
      </div>
      <div class="main-center">
        <el-button
          v-if="$route.query.type == 100"
          size="mini"
          @click="handelFlyToPlace"
        >指点飞行</el-button>
        <el-button
          v-if="$route.query.type == 100"
          size="mini"
          @click="handleChangeHeight"
        >改变高度</el-button>
        <el-button
          size="mini"
          @click="handleBack"
        >一键返航</el-button>
        <el-button
          size="mini"
          @click="handleStop"
        >一键悬停</el-button>
      </div>
      <div class="main-right">
        <div
          class="top"
          :class="[curActiveKeyCode === 38 ? 'active' : '']"
        >
          <strong>
            <i class="el-icon-caret-top" />
          </strong>
          <span>前进</span>
        </div>
        <div
          class="left"
          :class="[curActiveKeyCode === 37 ? 'active' : '']"
        >
          <strong>
            <i class="el-icon-caret-left" />
          </strong>
          <span>左移</span>
        </div>
        <div
          class="bottom"
          :class="[curActiveKeyCode === 40 ? 'active' : '']"
        >
          <span>后退</span>
          <strong>
            <i class="el-icon-caret-bottom" />
          </strong>
        </div>
        <div
          class="right"
          :class="[curActiveKeyCode === 39 ? 'active' : '']"
        >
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
    nestInfo: {
      type: Object
    }
  },
  mounted() {
    document.onkeydown = event => {
      const e = event || window.event;

      // 87
      if (e && e.keyCode === 87) {
        this.curActiveKeyCode = e.keyCode;
        this.$emit("handle-control-virtual-stick", {
          pitch: 0,
          roll: 0,
          throttle: 2,
          yaw: 0
        });
      }

      //83
      if (e && e.keyCode === 83) {
        this.curActiveKeyCode = e.keyCode;
        this.$emit("handle-control-virtual-stick", {
          pitch: 0,
          roll: 0,
          throttle: -2,
          yaw: 0
        });
      }

      if (e && e.keyCode === 65) {
        this.curActiveKeyCode = e.keyCode;
        this.$emit("handle-control-virtual-stick", {
          pitch: 0,
          roll: 0,
          throttle: 0,
          yaw: -100
        });
      }

      if (e && e.keyCode === 68) {
        this.curActiveKeyCode = e.keyCode;
        this.$emit("handle-control-virtual-stick", {
          pitch: 0,
          roll: 0,
          throttle: 0,
          yaw: 100
        });
      }

      if (e && e.keyCode === 39) {
        this.curActiveKeyCode = e.keyCode;
        this.$emit("handle-control-virtual-stick", {
          pitch: 0,
          roll: 2,
          throttle: 0,
          yaw: 0
        });
      }

      if (e && e.keyCode === 37) {
        this.curActiveKeyCode = e.keyCode;
        this.$emit("handle-control-virtual-stick", {
          pitch: 0,
          roll: -2,
          throttle: 0,
          yaw: 0
        });
      }

      // 38
      if (e && e.keyCode === 38) {
        this.curActiveKeyCode = e.keyCode;
        this.$emit("handle-control-virtual-stick", {
          pitch: 2,
          roll: 0,
          throttle: 0,
          yaw: 0
        });
      }

      // 40
      if (e && e.keyCode === 40) {
        this.curActiveKeyCode = e.keyCode;
        this.$emit("handle-control-virtual-stick", {
          pitch: -2,
          roll: 0,
          throttle: 0,
          yaw: 0
        });
      }
    };
    document.onkeyup = () => {
      this.curActiveKeyCode = null;
    };
  },
  data() {
    return {
      curActiveKeyCode: 0,
      pitch: 0, //前后
      roll: 0, //左移动
      yaw: 0, //机头左右
      throttle: 0 //升降
    };
  },
  methods: {
    handleCloseFlyCtrl() {
      this.$emit("handle-close-fly-ctrl");
    },
    handelFlyToPlace() {
      this.$emit("handle-fly-to-place");
    },
    handleChangeHeight() {
      this.$emit("handle-change-height");
    },
    handleBack() {
      this.$confirm("确定要一键返航吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.$post("/crest/batch/return/to/home",
          [this.nestInfo.id],
          {
            "Content-type": "application/json"
          }).then(res => {
          if (res.code == 20000) {
            this.$message.success(res.msg);
          } else {
            this.$message.error(res.msg);
          }
        });
      });
    },
    handleStop() {
      this.$confirm("确定要一键悬停吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.$post(`/crest/batch/one/key/hover`, [this.nestInfo.id], {
          "Content-type": "application/json"
        }).then(res => {
          if (res.code == 20000) {
            this.$message.success(res.msg);
          } else {
            this.$message.error(res.msg);
          }
        });
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.dispatch-fly-ctrl {
  position: absolute;
  bottom: 0.34rem;
  left: 50%;
  width: 5.36rem;
  height: 2.4rem;
  margin-left: -2.68rem;
  background-repeat: no-repeat;
  background-size: 5.36rem 2.4rem;
  z-index: 888;
  .close {
    position: absolute;
    height: 0.2rem;
    width: 0.2rem;
    right: 0.38rem;
    cursor: pointer;
  }
  .main {
    display: flex;
    justify-content: space-around;
    align-items: center;
    height: 100%;
    padding: 0 0.34rem;
    .main-right,
    .main-left {
      position: relative;
      display: flex;
      justify-content: center;
      width: 1.6rem;
      height: 1.6rem;
      .top,
      .right,
      .bottom,
      .left {
        // position: absolute;
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        width: 0.32rem;
        height: 0.68rem;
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
      }
      .right,
      .left {
        display: flex;
        justify-content: space-around;
        height: 0.32rem;
        line-height: 0.32rem;
        width: 0.68rem;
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
    .main-center {
      position: relative;
      width: 0.64rem;
      .el-button {
        margin-left: 0;
        margin-bottom: 0.15rem;
        padding: 0.05rem 0.07rem;
        background: transparent;
        @include borderColor("mainColor");
        @include fontColor("mainColor");
      }
    }
  }

  .tips {
    position: absolute;
    bottom: 0.25rem;
    width: 100%;
    text-align: center;
    color: rgba(255, 255, 255, 0.6);
  }
}
</style>