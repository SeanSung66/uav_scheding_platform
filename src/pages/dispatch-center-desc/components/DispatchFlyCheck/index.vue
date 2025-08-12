<template>
  <ModalBox>
    <div class="dispatch-main-center-live-fly-check">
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

      <div class="check-item-box">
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
        <i class="el-icon-s-promotion icon-status" />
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
        <i class="el-icon-s-promotion icon-status" />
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

      <div
        v-show="
                    weatherCheck.status !== null && nestCheck.status !== null
                "
        class="check-ope"
      >
        <div class="left">
          <span @click="handleReCheckStatus">重新检查</span>
        </div>
        <div class="right">
          <span @click="handelCancelFly">取消执行
            {{
                            batchTaskCountDown ? countDownTimeTips : null
                        }}</span>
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
    }
  },
  data() {
    return {
      inFlightStrategy: this.flightStrategy,
      inGainDataMode: this.gainDataMode,
      countDownTimeTips: ""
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
    }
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
  width: 6.4rem;
  box-sizing: border-box;
  padding: 0.16rem;
  background: rgba(5, 29, 40, 0.5);
  @include borderSolid(1px, "op2MainColor");
  .check-item-box {
    font-size: 0.16rem;
    font-weight: 400;
    color: #fff;
    height: 0.4rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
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
  .check-ope {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 6.4rem;
    height: 0.48rem;
    @include borderSolidTop(0.01rem, "op6MainColor");
    position: relative;
    right: 0.16rem;
    top: 0.16rem;
    .left {
      padding-left: 0.32rem;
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
  }
}
</style>