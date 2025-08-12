<template>
  <div class="dcdm-live_main_shoot_ctrl">
    <div
      class="dcdm-live_main_shoot_ctrl_shirk"
      @click="handelCloseShootCtrl"
    >
      <img
        :src="
          require('../../pages/dispatch-center-desc/image/' +
            $store.state.themes +
            '/no_full.svg')
        "
        alt="收起"
      />
      收起
    </div>

    <div class="dcdm-live_main_shoot_ctrl_operation">
      <div class="reset_operation">
        <el-button
          size="mini"
          type="primary"
          class="reset_platform"
          @click="resetCloudPlatformDirection"
        >归中</el-button>
        <el-button
          size="mini"
          type="primary"
          class="reset_prev_angle"
          @click="resetPrevCloudPlatformDirection"
        >恢复</el-button>
      </div>
      <div
        class="dcdm-live_main_shoot_ctrl_operation_direction"
        @click="handleCloudPlatformDirection"
      >
        <img :src="
            require('../../pages/dispatch-center-desc/image/' +
              $store.state.themes +
              '/cloud_platform_ctrl.svg')
          " />
        <div
          class="up"
          data-direction="up"
        ></div>
        <div
          class="right"
          data-direction="right"
        ></div>
        <div
          class="down"
          data-direction="down"
        ></div>
        <div
          class="left"
          data-direction="left"
        ></div>
      </div>
      <div class="dcdm-live_main_shoot_ctrl_operation_info">
        <!-- <div
                            class="dcdm-live_main_shoot_ctrl_operation_info_animation"
                        >
                            <div class="dcdm-live_main_shoot_ctrl_operation_info_animation"></div>
                        </div> -->
        <div class="dcdm-live_main_shoot_ctrl_operation_info_msg">
          <div>
            <span>水平角</span>
            <span>{{ gimbalYaw && gimbalYaw.toFixed(0) }}°</span>
          </div>
          <div>
            <span>俯仰角</span>
            <span>{{ gimbalPitch && gimbalPitch.toFixed(0) }}°</span>
          </div>
        </div>

        <div class="dcdm-live_main_shoot_ctrl_operation_info_section">
          <span>转幅</span>
          <el-input-number
            v-model="sectionNum"
            controls-position="right"
            size="mini"
            :min="1"
            :max="10"
          ></el-input-number>
        </div>
      </div>

      <div
        class="dcdm-live_main_shoot_ctrl_operation_shoot"
        @click="handleCloudPlatformShoot"
      >
        <img :src="
            require('../../pages/dispatch-center-desc/image/' +
              $store.state.themes +
              '/cloud_platform_shoot_comb.svg')
          " />
      </div>
      <!-- <div class="dcdm-live_main_shoot_ctrl_operation_setting">
                        <img src="../../../image/cloud_platform_setting.png" />
                        <span>设置</span>
                    </div> -->
    </div>
    <div
      v-if="Number($route.query.type) === 2 && shootModeIndex === 0"
      class="dcdm-live_main_shoot_ctrl_focal_distance"
    >
      <div
        class="dcdm-live_main_shoot_ctrl_focal_distance_add"
        @click="handleFocalDistanceAdd"
      >
        <div class="main">+</div>
      </div>
      <div class="header-num">{{ curScale }}</div>
      <div class="content-num">
        <div class="num-list">
          <ul>
            <li
              v-for="(item, i) in shootScaleFocalList"
              :key="i"
              @click="handleCurScale(item)"
            >
              {{ item.scaleName }}
            </li>
          </ul>
        </div>
        <div class="num-scale">
          <ul>
            <li
              v-for="(item, i) in shootModeFocalDistance"
              :key="i"
              :class="{ active: i + 1 === curActiveScale }"
            ></li>
          </ul>
        </div>
      </div>
      <div
        class="dcdm-live_main_shoot_ctrl_focal_distance_subtract"
        @click="handleFocalDistanceSubtract"
      >
        <div class="main">-</div>
      </div>
    </div>
  </div>
</template>

<script>
import { OtherHttp } from "../../pages/dispatch-center-desc/unit/http";

const MAX_SCALE = 170;
const MIN_SCALE = 1;

export default {
  props: {
    isAircraftConnected: {
      type: Boolean,
      default: false
    },
    gimbalYaw: {
      type: Number,
      default: 0
    },
    gimbalPitch: {
      type: Number,
      default: 0
    },
    nestUuid: {
      type: String
    },
    nestId: {
      type: Number
    },
    shootModeIndex: {
      type: Number
    }
  },
  watch: {
    gimbalPitch(nextVal) {
      if (nextVal && !this.prevGimbalPitch) {
          this.prevGimbalPitch = nextVal;
      }
      if (nextVal && this.pitchAngle == 0) {
        this.pitchAngle = nextVal
      }
    },
    gimbalYaw(nextVal){
      if (nextVal && this.rollAngle == 0) {
        this.rollAngle = nextVal
      }
    }
  },
  data() {
    return {
      sectionNum: 5,
      pitchAngle: 0, //俯仰 -120 至 30
      rollAngle: 0, // 朝向 ±320
      focalDistance: -200,
      curScale: "1X",
      curScaleValue: 1,
      curActiveScale: 1,
      prevGimbalPitch: null,
      shootScaleFocalList: [
        {
          scaleName: `${MAX_SCALE}X`,
          scaleValue: MAX_SCALE
        },
        {
          scaleName: "150X",
          scaleValue: 150
        },
        {
          scaleName: "100X",
          scaleValue: 100
        },
        {
          scaleName: "23X",
          scaleValue: 23
        },
        {
          scaleName: `${MIN_SCALE}X`,
          scaleValue: MIN_SCALE
        }
      ],
      shootModeFocalDistance: Array(30)
    };
  },
  mounted() {
    this.$get("/nest/get/ratio", {
      nestUuid: this.nestUuid
    }).then(({ code, param, msg }) => {
      // if (code !== 20000) {
      //   return this.$message.error(msg);
      // }
      if (code === 20000) {
        this.curScaleValue = Number(param.ratio.toFixed(2));
        this.curScale = `${this.curScaleValue}X`;
        this.curActiveScale = Math.ceil(this.curScaleValue * 0.175);
      }
    });
  },
  methods: {
    handleCloudPlatformDirection(e) {
      let pitch = false;
      const { direction } = e.target.dataset;
      switch (direction) {
        case "up":
          pitch = true;
          this.pitchAngle += this.sectionNum;
          break;
        case "right":
          pitch = false;
          this.rollAngle += this.sectionNum;
          break;
        case "down":
          pitch = true;
          this.pitchAngle -= this.sectionNum;
          break;
        case "left":
          pitch = false;
          this.rollAngle -= this.sectionNum;
          break;
      }

      if (this.pitchAngle >= 30 || this.pitchAngle < -120) {
        return this.$message.info(`超出俯仰范围${this.pitchAngle}`);
      }

      if (this.rollAngle >= 320 || this.rollAngle <= -320) {
        return this.$message.info(`超出朝向范围${this.rollAngle}`);
      }
      this.setCloudPlatformDirection(pitch, this.pitchAngle, this.rollAngle);
    },
    handelCloseShootCtrl() {
      this.$emit("handle-close-shoot-ctrl");
    },
    handleCloudPlatformShoot() {
      this.$emit("handle-cloud-platform-shoot");
    },
    handleCurScale(scale) {
      this.setRatio("other", scale.scaleValue);
    },
    handleFocalDistanceAdd() {
      // 每一个格0.18
      if (this.curScaleValue !== MAX_SCALE && this.curScaleValue < MAX_SCALE) {
        this.setRatio("add");
      }
    },
    handleFocalDistanceSubtract() {
      if (this.curScaleValue !== MIN_SCALE && this.curScaleValue > MIN_SCALE) {
        this.setRatio("subtract");
      }
    },
    setRatio(type, ratio) {
      let scaleValue;
      if (type === "add") {
        scaleValue = this.curScaleValue + 1;
      } else if (type === "subtract") {
        scaleValue = this.curScaleValue - 1;
      } else {
        scaleValue = ratio;
      }

      this.$get("/nest/set/ratio", {
        nestUuid: this.nestUuid,
        ratio: scaleValue
      }).then(({ code, msg }) => {
        if (code !== 20000) {
          return this.$message.error(`${msg}, 当前值为${this.curScaleValue}`);
        }
        this.curScaleValue = scaleValue;
        this.curScale = `${this.curScaleValue}X`;
        this.curActiveScale = Math.ceil(this.curScaleValue * 0.175);
      });
    },
    resetPrevCloudPlatformDirection() {
      this.setCloudPlatformDirection(true, this.prevGimbalPitch, this.rollAngle);
    },
    async setCloudPlatformDirection(isPitch, pitchAngle, rollAngle) {
      const [err, { code, msg }] = await OtherHttp.nestControlGimbal({
        nestId: this.nestId,
        isPitch,
        pitchAngle,
        rollAngle
      });
      if (err || code !== 20000) {
        console.error(err);
        return this.$message.error(msg);
      }

      // this.$message.success(msg);
    },
    async resetCloudPlatformDirection() {
      const { code, msg } = await this.$get(
        `/nest/reset/angle?nestUuid=${this.nestUuid}`
      );

      if (code === 20000) {
        this.$message.success(msg);
      }
    }
  }
};
</script>

<style lang="scss" scoped>
@import "../../pages/dispatch-center-desc/base.scss";

.dcdm-live_main_shoot_ctrl {
  position: absolute;
  top: 50%;
  // left: pxToRem(0px);
  margin-top: pxToRem(-186px);
  width: pxToRem(128px);
  // height: pxToRem(336px);
  border-radius: pxToRem(4px);
  background: rgba(5, 29, 40, 0.8);
  z-index: 300;
  opacity: 1;
  &_shirk {
    display: flex;
    align-items: center;
    justify-content: center;
    height: pxToRem(32px);
    @include fontColor("mainColor");
    border-bottom: 1px solid rgba(112, 112, 112, 0.5);
    font-size: pxToRem(14px);
    cursor: pointer;
    img {
      margin-right: pxToRem(8px);
    }
  }
  &_operation {
    .reset_operation {
      margin-top: 0.16rem;
      // text-align: center;
      display: flex;
      justify-content: space-around;
      .el-button {
        width: .5rem;
        height: .28rem;
        @include backgroundColor("mainColor");
        margin-left: 0;
        font-size: .12rem;
        padding: 0;
        color: #000;
        &:active {
          transform: scale(0.9);
          transition: transform 0.2s ease-in-out;
        }
      }
    }
    /deep/.el-input-number__decrease,/deep/.el-input-number__increase{
      height: .13rem;
    }
    /deep/.el-icon-arrow-down,/deep/.el-icon-arrow-up{
      line-height: .15rem !important;
    }
    &_direction {
      position: relative;
      margin: pxToRem(24px) pxToRem(16px) pxToRem(16px) pxToRem(16px);
      cursor: pointer;
      img {
        width: pxToRem(96px);
        height: pxToRem(96px);
      }
      .up,
      .right,
      .down,
      .left {
        position: absolute;
        width: pxToRem(32px);
        height: pxToRem(32px);
        border-radius: 50%;
        z-index: 1;
        &:active {
          background: rgba(0, 0, 0, 0.6);
        }
      }
      .up {
        top: 0;
        left: 50%;
        margin-left: pxToRem(-16px);
      }
      .right {
        right: 0;
        top: 50%;
        margin-top: pxToRem(-16px);
      }
      .down {
        bottom: 0;
        left: 50%;
        margin-left: pxToRem(-16px);
      }
      .left {
        left: 0;
        top: 50%;
        margin-top: pxToRem(-16px);
      }
    }
    &_info {
      &_animation {
        position: relative;
        width: pxToRem(92px);
        height: pxToRem(92px);
        margin: 0 pxToRem(16px) pxToRem(16px) pxToRem(16px);
        border-radius: 50%;
        border: 2px solid rgba(112, 112, 112, 0.8);
        background: rgba(112, 112, 112, 0.3);
        &::after,
        &::before {
          content: " ";
          position: absolute;
          border-radius: pxToRem(2px);
          background: rgba(112, 112, 112, 0.8);
        }
        &::after {
          left: 50%;
          margin-left: pxToRem(-2px);
          width: pxToRem(4px);
          height: 100%;
        }
        &::before {
          top: 50%;
          margin-top: pxToRem(-2px);
          height: pxToRem(4px);
          width: 100%;
        }
      }
      &_msg {
        display: flex;
        justify-content: space-around;
        padding-bottom: pxToRem(16px);
        font-size: pxToRem(15px);
        color: #fff;
        div {
          width: 0.55rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          span:first-child {
            display: inline-block;
            font-size: pxToRem(12px);
            color: rgba(255, 255, 255, 0.6);
          }
        }
      }
      &_section {
        display: flex;
        justify-content: space-around;
        align-items: center;
        padding: 0 pxToRem(8px);
        padding-bottom: pxToRem(24px);
        border-bottom: 1px solid rgba(112, 112, 112, 0.5);
        color: #fff;
        font-size: pxToRem(14px);
        span {
          display: inline-block;
        }

        .el-input-number--mini {
          width: pxToRem(76px);
        }

        /deep/ .el-input-number__decrease,
        /deep/ .el-input-number__increase {
          background: transparent;
          @include borderColor("op6MainColor");
        }

        /deep/ .el-icon-arrow-down,
        /deep/ .el-icon-arrow-up {
          @include fontColor("op6MainColor");
          transform: scale(1.1) !important;
        }

        /deep/ .el-input__inner {
          padding-right: pxToRem(45px);
          @include borderSolid(1px, "op2MainColor");
          border-radius: pxToRem(2px);
          color: #fff;
        }
      }
    }
    &_shoot {
      display: flex;
      justify-content: center;
      padding: pxToRem(16px) 0;
      border-bottom: 1px solid rgba(112, 112, 112, 0.5);
      cursor: pointer;
      img {
        width: pxToRem(64px);
        height: pxToRem(64px);
        &:active {
          transform: scale(0.6);
          transition: transform 0.2s ease-in-out;
        }
      }
    }
    &_setting {
      display: flex;
      justify-content: center;
      align-items: center;
      height: pxToRem(32px);
      @include fontColor("mainColor");
      cursor: pointer;
      > img {
        margin-right: pxToRem(8px);
      }
    }
  }
  &_focal_distance {
    position: absolute;
    right: pxToRem(-80px);
    top: 47%;
    // height: pxToRem(328px);
    width: pxToRem(67px);
    margin-top: pxToRem(-162.5px);
    background: rgba(5, 29, 40, 0.8);
    &_add,
    &_subtract {
      display: flex;
      justify-content: center;
      align-items: center;
      height: pxToRem(30px);
      // width: pxToRem(40px);
      // line-height: pxToRem(40px);
      text-align: center;
      font-size: pxToRem(28px);
      color: #051d28;
      .main {
        width: pxToRem(55px);
        height: pxToRem(18px);
        line-height: pxToRem(18px);
        border-radius: 2px;
        @include backgroundColor("mainColor");
        cursor: pointer;
        &:active {
          transform: scale(0.6);
          transition: transform 0.2s ease-in-out;
        }
      }
    }
    .header-num {
      font-size: pxToRem(20px);
      text-align: center;
      color: #fff;
      padding: 0.06rem 0;
      border-bottom: 1px solid rgba(112, 112, 112, 0.5);
    }
    .content-num {
      display: flex;
      justify-content: space-between;
      // height: pxToRem(240px);
      padding: pxToRem(8px) pxToRem(4.5px);
      .num-list {
        ul {
          display: grid;
          grid-row-gap: pxToRem(30.5px);
          width: pxToRem(32px);
          li {
            width: pxToRem(32px);
            height: pxToRem(22px);
            line-height: pxToRem(22px);
            text-align: center;
            // margin-bottom: pxToRem(30.5px);
            color: #fff;
            border-radius: 2px;
            background: rgba(255, 255, 255, 0.1);
            cursor: pointer;
            &:active {
              transform: scale(0.6);
              transition: transform 0.2s ease-in-out;
            }
          }
        }
      }
      .num-scale {
        ul {
          display: grid;
          grid-row-gap: pxToRem(7px);
          width: pxToRem(16px);
          transform: rotateZ(180deg);
          li {
            width: pxToRem(16px);
            height: pxToRem(1px);
            background: rgba(255, 255, 255, 0.4);
          }
          .active {
            height: pxToRem(2px);
            @include backgroundColor("mainColor");
          }
        }
      }
    }
    &_slider {
      display: flex;
      align-items: center;
      height: pxToRem(245px);
      &_val {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
        position: absolute;
        left: pxToRem(-4px);
        width: pxToRem(48px);
        height: pxToRem(43px);
        border-radius: pxToRem(2px);
        @include backgroundColor("mainColor");
        span:first-child {
          margin-top: pxToRem(4px);
          font-size: pxToRem(12px);
          color: rgba(5, 29, 40, 0.6);
        }
        span:last-child {
          margin-bottom: pxToRem(4px);
        }
        span {
          line-height: 1;
          font-size: pxToRem(14px);
          font-weight: bold;
          font-family: Microsoft YaHei;
          color: #051d28;
        }
      }

      &_list {
        position: absolute;
        width: 100%;
        text-align: center;
        span {
          font-size: pxToRem(12px);
          color: #fff;
        }
        div {
          height: pxToRem(198px);
          overflow: hidden;
          ul {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            width: pxToRem(12px);
            margin: pxToRem(9px) auto;
            // transform: translateY(0);
            transition: transform 0.4s ease-in-out;
            li:first-child {
              height: pxToRem(1px);
              width: pxToRem(12px);
              margin-bottom: pxToRem(9px);
              background: rgba(255, 255, 255, 0.4);
            }
            li:last-child {
              width: pxToRem(6px);
              height: pxToRem(1px);
              background: rgba(255, 255, 255, 0.2);
            }
          }
        }
      }
    }
    &_add {
      border-top-left-radius: 5px;
      border-top-right-radius: 5px;
      border-bottom: 1px solid rgba(112, 112, 112, 0.5);
    }
    &_subtract {
      border-bottom-left-radius: 5px;
      border-bottom-right-radius: 5px;
      border-top: 1px solid rgba(112, 112, 112, 0.5);
    }
  }
}
</style>