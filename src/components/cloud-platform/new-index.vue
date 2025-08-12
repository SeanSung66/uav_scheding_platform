<template>
  <div class="dcdm-live_main_shoot_ctrl">
    <div class="cloud_border_top"></div>
    <div class="cloud_border_bottom"></div>
    <i
      class="el-icon-close"
      @click="closeCloudPlatform"
    ></i>
    <div class="dcdm-live_main_shoot_ctrl_operation">
      <div
        class="dcdm-live_main_shoot_ctrl_operation_direction"
        @click="handleCloudPlatformDirection"
      >
        <!-- <img :src="
            require('../../pages/dispatch-center-desc/image/' +
              $store.state.themes +
              '/direction_control.svg')
          " />
        <div
          class="up"
          data-direction="up"
        ></div>
        <div
          class="right"
          :class="[nestType == 0  || nestType == 5 ? 'disable' : null]"
          data-direction="right"
        ></div>
        <div
          class="down"
          data-direction="down"
        ></div>
        <div
          class="left"
          :class="[nestType == 0 || nestType == 5 ? 'disable' : null]"
          data-direction="left"
        ></div> -->
        <div
          class="rect"
          :class="[diffCloudPlatformStyle ? 'pos-rect' : '']"
        >
          <div class="outside">
            <div
              class="up"
              :class="[activeKeyCode === 84 ? `${ diffCloudPlatformStyle ? 'pos-active' : 'active' }` : '', diffCloudPlatformStyle ? 'pos-up' : '']"
            >
              <i class="icon" />
            </div>
            <div
              v-if="!diffCloudPlatformStyle"
              class="right"
              :class="[activeKeyCode === 72 ? 'active' : '']"
            >
              <i class="icon" />
            </div>
            <div
              class="down"
              :class="[activeKeyCode === 71 ? `${ diffCloudPlatformStyle ? 'pos-active' : 'active' }` : '', diffCloudPlatformStyle ? 'pos-down' : '']"
            >
              <i class="icon" />
            </div>
            <div
              v-if="!diffCloudPlatformStyle"
              class="left"
              :class="[activeKeyCode === 70 ? 'active' : '']"
            >
              <i class="icon" />
            </div>
          </div>

          <div class="inside">
            <i class="w">T</i>
            <i
              v-if="!diffCloudPlatformStyle"
              class="d"
            >H</i>
            <i class="s">G</i>
            <i
              v-if="!diffCloudPlatformStyle"
              class="a"
            >F</i>
          </div>
        </div>

      </div>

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
      <div class="dcdm-live_main_shoot_ctrl_operation_info">
        <!-- <div
                            class="dcdm-live_main_shoot_ctrl_operation_info_animation"
                        >
                            <div class="dcdm-live_main_shoot_ctrl_operation_info_animation"></div>
                        </div> -->
        <div class="dcdm-live_main_shoot_ctrl_operation_info_msg">
          <div>
            <span>水平角：</span>
            <span>{{ gimbalYaw && gimbalYaw.toFixed(0) }}°</span>
          </div>
          <div>
            <span>俯仰角：</span>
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
        <div class="taking_pic">
          <img
            src="../../pages/dispatch-center-desc/image/blue/taking_pictures.svg"
            alt=""
          >
          <span>拍照</span>
        </div>
      </div>
    </div>
    <div
      class="camera_zoom"
      v-if="nestType == 2 && shootModeIndex === 0"
    >
      <div
        class="camera_zoom_btn"
        :class="{'disable_zoom_btn':this.curScaleValue == 200}"
        @click="handleFocalDistanceAdd"
      >
        <div class="camera_zoom_add_btn">
          <div class="camera_zoom_btn_content"></div>
          <div class="camera_zoom_btn_content rotate"></div>
        </div>
      </div>
      <div class="camera_zoom_num">
        <div
          class="zoom_num"
          v-show="curScaleValue == 200"
        ></div>
        <div
          class="zoom_num"
          v-show="currentZoom.indexOf(index) != -1"
          :class="{'current_zoom_num': curScaleValue < 200 ? index == currentZoom[1] : index == currentZoom[0]}"
          v-for="(item,index) in zoomScaleList"
          :key="item"
        >
          <div
            v-if="curScaleValue < 200 ? index == currentZoom[1] : index == currentZoom[0]"
            class="triangle-left"
          ></div>
          <span style="margin-top:.02rem">{{item}}</span>
          <div
            v-if="curScaleValue < 200 ? index == currentZoom[1] : index == currentZoom[0]"
            class="triangle-right"
          ></div>
        </div>
        <div
          class="zoom_num"
          v-show="curScaleValue == 1"
        ></div>
      </div>
      <div
        class="camera_zoom_btn"
        :class="{'disable_zoom_btn':this.curScaleValue == 1}"
        @click="handleFocalDistanceSubtract"
      >
        <div class="camera_zoom_btn_content"></div>
      </div>
      <div
        class="camera_zoom_list_btn"
        @click="zoomQuickKeyShow = !zoomQuickKeyShow"
      >
        <img
          :src="require(`../../pages/dispatch-center-desc/image/${$store.state.themes}/zoom.svg`)"
          alt=""
        >
      </div>
    </div>
    <div
      class="camera_zoom_list"
      v-if="zoomQuickKeyShow"
    >
      <div class="title">焦距</div>
      <div class="list">
        <div
          class="item"
          @click="handleCurScale(item)"
          v-show="showMinZoomList"
          v-for="(item,index) in minZoomList"
          :key="index + '-'"
        >{{item.scaleName}}</div>
        <div
          class="item"
          @click="handleCurScale(item)"
          v-show="!showMinZoomList"
          v-for="(item,index) in maxZoomList"
          :key="index"
        >{{item.scaleName}}</div>
      </div>
    </div>
  </div>
</template>

<script>
import { OtherHttp } from "../../pages/dispatch-center-desc/unit/http";

const MAX_SCALE = 200;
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
      type: Number,
      default: 0
    },
    nestType: {
      type: Number
    }
  },
  data() {
    return {
      sectionNum: 5,
      pitchAngle: 0, //俯仰 -120 至 30
      rollAngle: 0, // 朝向 ±320
      focalDistance: -200,
      curScaleValue: 1,
      prevGimbalPitch: null,
      activeKeyCode: null,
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
      minZoomList: [
        {
          scaleName: `${MAX_SCALE}X`,
          scaleValue: MAX_SCALE
        },
        {
          scaleName: "23X",
          scaleValue: 23
        },
        {
          scaleName: "15X",
          scaleValue: 15
        },
        {
          scaleName: "10X",
          scaleValue: 10
        },
        {
          scaleName: "5X",
          scaleValue: 5
        },
        {
          scaleName: `${MIN_SCALE}X`,
          scaleValue: MIN_SCALE
        }
      ],
      maxZoomList: [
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
          scaleName: "50X",
          scaleValue: 50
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
      showMinZoomList: true,
      shootModeFocalDistance: Array(30),
      zoomScaleList: [],
      zoomQuickKeyShow: false,
      oldCurScaleValue: 0
    };
  },
  watch: {
    gimbalPitch(nextVal) {
      if (nextVal && !this.prevGimbalPitch) {
        this.prevGimbalPitch = nextVal;
      }
      if (nextVal && this.pitchAngle == 0) {
        this.pitchAngle = nextVal;
      }
    },
    gimbalYaw(nextVal) {
      if (nextVal && this.rollAngle == 0) {
        this.rollAngle = nextVal;
      }
    },
    curScaleValue(nextVal, oldVal) {
      if (nextVal == 23) {
        if (nextVal > oldVal) {
          this.showMinZoomList = false;
        } else {
          this.showMinZoomList = true;
        }
      } else if (nextVal > 23) {
        this.showMinZoomList = false;
      } else {
        this.showMinZoomList = true;
      }
    }
  },
  computed: {
    currentZoom() {
      let num = this.zoomScaleList.findIndex(
        item => item == this.curScaleValue
      );
      let arr = [];
      if (num == 0) {
        arr = [0, 1];
      } else if (num == this.zoomScaleList.length - 1) {
        arr = [num - 1, num];
      } else {
        arr = [num - 1, num, num + 1];
      }
      return arr;
    },
    diffCloudPlatformStyle() {
      return this.nestType == 0 || this.nestType == 5;
    }
  },
  created() {
    for (let i = 1; i < 24; i++) {
      this.zoomScaleList.push(i);
    }
    for (let i = 5; i < 41; i++) {
      this.zoomScaleList.push(i * 5);
    }
    this.zoomScaleList.reverse();
  },
  mounted() {
    this.keyDownFn();
    this.$get("/nest/get/ratio", {
      nestUuid: this.nestUuid
    }).then(({ code, param, msg }) => {
      // if (code !== 20000) {
      //   return this.$message.error(msg);
      // }
      if (code === 20000) {
        if (param.ratio > 23) {
          this.curScaleValue = Math.floor(
            param.ratio + (5 - (param.ratio % 5))
          );
        } else {
          this.curScaleValue = Math.floor(param.ratio);
        }
      }
    });
  },
  beforeDestroy() {
    document.onkeydown = null;
    document.onkeyup = null;
  },
  methods: {
    closeCloudPlatform() {
      this.$emit("handle-close-cloud-platform");
    },
    keyDownFn() {
      document.onkeydown = event => {
        const e = event || window.event;

        // 上升
        if (e && e.keyCode === 84) {
          this.activeKeyCode = e.keyCode;
          this.handleCloudPlatformDirection("up");
        }

        // 下降
        if (e && e.keyCode === 71) {
          this.activeKeyCode = e.keyCode;
          this.handleCloudPlatformDirection("down");
        }

        // 左旋
        if (e && e.keyCode === 70) {
          this.activeKeyCode = e.keyCode;
          this.handleCloudPlatformDirection("left");
        }

        // 右旋
        if (e && e.keyCode === 72) {
          this.activeKeyCode = e.keyCode;
          this.handleCloudPlatformDirection("right");
        }

        if (e && e.keyCode === 80) {
          this.handleCloudPlatformShoot();
        }
      };

      document.onkeyup = () => {
        this.activeKeyCode = null;
      };
    },
    handleCloudPlatformDirection(direction) {
      let pitch = false;
      if (
        (direction === "right" || direction === "left") &&
        this.diffCloudPlatformStyle
      ) {
        return;
      }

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
    // 直接选中
    handleCurScale(scale) {
      this.oldCurScaleValue = this.curScaleValue;
      this.curScaleValue = scale.scaleValue;
      this.setRatio("other", scale.scaleValue);
    },
    // +
    handleFocalDistanceAdd() {
      if (this.curScaleValue !== MAX_SCALE) {
        let num = this.zoomScaleList.findIndex(
          item => item == this.curScaleValue
        );
        this.oldCurScaleValue = this.curScaleValue;
        this.curScaleValue = this.zoomScaleList[num - 1];
        this.setRatio("add");
      }
    },
    // -
    handleFocalDistanceSubtract() {
      if (this.curScaleValue !== MIN_SCALE) {
        let num = this.zoomScaleList.findIndex(
          item => item == this.curScaleValue
        );
        this.oldCurScaleValue = this.curScaleValue;
        this.curScaleValue = this.zoomScaleList[num + 1];
        this.setRatio("subtract");
      }
    },
    setRatio(type, ratio) {
      let scaleValue;
      if (type === "add") {
        scaleValue = this.curScaleValue;
      } else if (type === "subtract") {
        scaleValue = this.curScaleValue;
      } else {
        scaleValue = ratio;
      }

      this.$get("/nest/set/ratio", {
        nestUuid: this.nestUuid,
        ratio: scaleValue
      }).then(({ code, msg }) => {
        if (code !== 20000) {
          this.curScaleValue = this.oldCurScaleValue;
          return this.$message.error(`${msg}, 当前值为${this.curScaleValue}`);
        }
        this.curScaleValue = scaleValue;
      });
    },
    async setCloudPlatformDirection(isPitch, pitchAngle, rollAngle) {
      const [err, { code, msg }] = await OtherHttp.nestControlGimbal({
        nestId: this.nestId,
        isPitch,
        pitchAngle,
        rollAngle
      });
      if (err || code !== 20000) {
        return this.$message.error(msg);
      }
      return { msg, code };
      // this.$message.success(msg);
    },
    async resetPrevCloudPlatformDirection() {
      let { msg, code } = await this.setCloudPlatformDirection(
        true,
        this.prevGimbalPitch,
        this.rollAngle
      );
      if (code == 20000) {
        this.$message.success(msg);
      }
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
  bottom: 3rem;
  right: 1rem;
  margin-top: pxToRem(-186px);
  width: pxToRem(128px);
  background: rgba(5, 29, 40, 0.8);
  @include borderSolidLeft(1px, "op6MainColor");
  @include borderSolidRight(1px, "op6MainColor");
  z-index: 300;
  user-select: none;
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
    &_direction {
      position: relative;
      margin: pxToRem(6px) pxToRem(16px) pxToRem(16px) pxToRem(16px);
      .rect {
        position: relative;
        width: 0.96rem;
        height: 0.96rem;
        @include bgUrl("./image/", "/cloud_platform_bg.svg");
        background-size: 0.96rem 0.96rem;
        .outside {
          position: relative;
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          width: 0.96rem;
          height: 0.96rem;
          .up,
          .left,
          .right,
          .down {
            position: absolute;
            width: 0.6rem;
            height: 0.24rem;
            text-align: center;
            @include bgUrl("./image/", "/cloud_platform_dir_bg.svg");
            background-size: 0.6rem 0.24rem;
            .icon {
              display: inline-block;
              width: 0.08rem;
              height: 0.05rem;
              @include bgUrl("./image/", "/cloud_platform_dir_icon.svg");
              background-size: 0.08rem 0.05rem;
            }
          }
          .up {
            top: 0.035rem;
          }
          .right {
            right: -0.145rem;
            top: 50%;
            margin-top: -0.12rem;
            transform: rotateZ(90deg);
          }
          .left {
            left: -0.145rem;
            top: 50%;
            margin-top: -0.12rem;
            transform: rotateZ(-90deg);
          }

          .down {
            bottom: 0.045rem;
            transform: rotateZ(180deg);
          }

          .pos-up,
          .pos-down {
            position: absolute;
            width: 0.86rem;
            height: 0.42rem;
            line-height: 0.35rem;
            text-align: center;
            @include bgUrl("./image/", "/cloud_platform_halfway_dir_bg.svg");
            background-size: 0.86rem 0.42rem;
            .icon {
              display: inline-block;
              width: 0.08rem;
              height: 0.05rem;
              @include bgUrl("./image/", "/cloud_platform_dir_icon.svg");
              background-size: 0.08rem 0.05rem;
            }
          }

          .pos-down {
            bottom: 0.035rem;
            transform: rotateZ(180deg);
          }

          .pos-active {
            width: 0.86rem;
            height: 0.42rem;
            @include bgUrl(
              "./image/",
              "/cloud_platform_halfway_dir_active.svg"
            );
            background-size: 0.86rem 0.42rem;
          }

          .active {
            width: 0.6rem;
            height: 0.24rem;
            @include bgUrl("./image/", "/cloud_platform_dir_active.svg");
            background-size: 0.6rem 0.24rem;
          }
        }

        .inside {
          position: absolute;
          top: 50%;
          left: 50%;
          margin-left: -0.215rem;
          margin-top: -0.215rem;
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          width: 0.43rem;
          height: 0.43rem;
          .w,
          .d,
          .s,
          .a {
            position: absolute;
            display: inline-block;
            font-weight: 500;
            font-style: normal;
            color: rgba(255, 255, 255, 0.6);
          }

          .s {
            bottom: 0;
          }

          .d {
            right: 0;
          }

          .a {
            left: 0;
          }

          .d,
          .a {
            top: 50%;
            margin-top: -0.06rem;
          }
        }
      }

      .pos-rect {
        @include bgUrl("./image/", "/cloud_platform_halfway_bg.svg");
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
        text-align: center;
        font-size: pxToRem(12px);
        color: #fff;
        margin-bottom: 0.2rem;
        div {
          span:first-child {
            display: inline-block;
            font-size: pxToRem(12px);
          }
          &:first-child {
            margin-bottom: 0.05rem;
          }
        }
      }
      &_section {
        display: flex;
        justify-content: space-around;
        align-items: center;
        padding: 0 pxToRem(8px);
        padding-bottom: pxToRem(16px);
        color: #fff;
        font-size: pxToRem(12px);
        span {
          display: inline-block;
        }

        .el-input-number--mini {
          width: pxToRem(76px);
        }

        /deep/ .el-input-number__decrease,
        /deep/ .el-input-number__increase {
          color: #fff;
          background: transparent;
          border-color: rgba($color: #fff, $alpha: 0.6);
          &:active {
            color: rgba($color: #fff, $alpha: 0.6);
          }
        }

        /deep/ .el-icon-arrow-down,
        /deep/ .el-icon-arrow-up {
          transform: scale(1.1) !important;
        }
        /deep/ .el-input__inner {
          padding-right: pxToRem(45px);
          // @include borderSolid(1px, "op5MainColor");
          border: 1px solid rgba($color: #fff, $alpha: 0.6);
          border-radius: pxToRem(2px);
          color: #fff;
        }
        /deep/.el-input-number__decrease:hover:not(.is-disabled)
          ~ .el-input
          .el-input__inner:not(.is-disabled),
        .el-input-number__increase:hover:not(.is-disabled)
          ~ .el-input
          .el-input__inner:not(.is-disabled) {
          border: 1px solid rgba($color: #fff, $alpha: 0.8);
        }
      }
    }
    &_shoot {
      display: flex;
      justify-content: center;
      .taking_pic {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 0.78rem;
        height: 0.32rem;
        color: #051d28;
        @include backgroundColor("op9MainColor");
        border-radius: 0.04rem;
        cursor: pointer;
        &:hover {
          @include backgroundColor("mainColor");
        }
        &:active {
          @include backgroundColor("op6MainColor");
        }
      }
      img {
        width: pxToRem(16px);
        height: pxToRem(16px);
        margin-right: 0.05rem;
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
    right: pxToRem(150px);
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
.cloud_border_top,
.cloud_border_bottom {
  position: absolute;
  top: -0.27rem;
  left: -0.01rem;
  width: 1.3rem;
  height: 0.27rem;
  background: url("../../pages/dispatch-center-desc/image/control_plane_cloud.png");
  background-size: 100% 100%;
}
.cloud_border_bottom {
  top: auto;
  bottom: -0.27rem;
  transform: rotateX(180deg);
}
.el-icon-close {
  position: absolute;
  top: 0rem;
  right: 0.1rem;
  color: #fff;
  cursor: pointer;
  &:hover {
    font-size: 0.14rem;
  }
}
.reset_operation {
  display: flex;
  justify-content: center;
  margin-bottom: 0.2rem;
  .el-button {
    width: 0.5rem;
    height: 0.28rem;
    background-color: transparent;
    margin-left: 0;
    font-size: 0.12rem;
    padding: 0;
    margin: 0 0.03rem;
    @include fontColor("mainColor");
    @include borderSolid(1px, "op6MainColor");
    &:hover {
      @include borderSolid(1px, "mainColor");
    }
    &:active {
      @include borderSolid(1px, "op6MainColor");
    }
  }
}
.camera_zoom {
  position: absolute;
  right: pxToRem(150px);
  top: 50%;
  transform: translateY(-50%);
  width: 0.56rem;
  height: 2.2rem;
  background: rgba(5, 29, 40, 0.8);
  border-radius: 0.05rem;
  .camera_zoom_num {
    display: flex;
    flex-direction: column;
    justify-content: center;
    width: 100%;
    height: 1.27rem;
    @include borderSolidTop(1px, "op3MainColor");
    @include borderSolidBottom(1px, "op3MainColor");
    background-image: url("../../pages/dispatch-center-desc/image/scale.svg");
    background-size: 100% 100%;
    color: #fff;
    .zoom_num {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 0.3rem;
      font-size: 0.16rem;
      color: rgba(255, 255, 255, 0.6);
    }
    .current_zoom_num {
      justify-content: space-between;
      margin: 0.08rem 0;
      padding: 0 0.05rem;
      box-sizing: border-box;
      background: rgba(255, 255, 255, 0.2);
      font-size: 0.18rem;
      color: #fff;
      .triangle-right {
        width: 0;
        height: 0;
        border-top: 0.05rem solid transparent;
        border-right: 0.07rem solid #fff;
        border-bottom: 0.05rem solid transparent;
      }
      .triangle-left {
        width: 0;
        height: 0;
        border-top: 0.05rem solid transparent;
        border-left: 0.07rem solid #fff;
        border-bottom: 0.05rem solid transparent;
      }
    }
  }
  .camera_zoom_btn {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 0.44rem;
    height: 0.18rem;
    margin: 0.06rem;
    font-size: 0.12rem;
    @include backgroundColor("op9MainColor");
    border-radius: 0.04rem;
    cursor: pointer;
    &:hover {
      @include backgroundColor("mainColor");
    }
    &:active {
      @include backgroundColor("op6MainColor");
    }
    .camera_zoom_btn_content {
      width: 0.1rem;
      height: 0.02rem;
      border-radius: 0.01rem;
      background: #051d28;
    }
    .camera_zoom_add_btn {
      position: relative;
      width: 0.1rem;
      height: 0.1rem;
      .camera_zoom_btn_content {
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
      }
      .rotate {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) rotate(90deg);
      }
    }
  }
  .disable_zoom_btn {
    background-color: gray !important;
    cursor: no-drop;
  }
  .camera_zoom_list_btn {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 0.32rem;
    @include borderSolidTop(1px, "op3MainColor");
    cursor: pointer;
    img {
      width: 0.24rem;
      height: 0.12rem;
    }
  }
}
.camera_zoom_list {
  position: absolute;
  right: pxToRem(220px);
  top: 50%;
  transform: translateY(-50%);
  width: 0.64rem;
  height: 2.29rem;
  background: rgba(5, 29, 40, 0.8);
  border-radius: 0.05rem;
  color: #fff;
  .title {
    margin: 0.08rem;
    text-align: center;
    font-size: 0.14rem;
  }
  .list {
    .item {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 0.48rem;
      height: 0.24rem;
      border: 1px solid rgba(255, 255, 255, 0.6);
      border-radius: 2px;
      box-sizing: border-box;
      margin: auto;
      margin-bottom: 0.08rem;
      cursor: pointer;
      &:hover {
        border-color: #fff;
      }
      &:active {
        border-color: rgba(255, 255, 255, 0.6);
      }
    }
  }
}
/deep/.el-input-number {
  .el-input-number__decrease,
  .el-input-number__increase {
    height: 0.13rem;
  }
}
/deep/.el-icon-arrow-down,
/deep/.el-icon-arrow-up {
  line-height: 0.15rem !important;
}
</style>
<style lang="scss">
.dcdm-live_main_shoot_ctrl {
  .el-input-number__decrease:hover:not(.is-disabled)
    ~ .el-input
    .el-input__inner:not(.is-disabled),
  .el-input-number__increase:hover:not(.is-disabled)
    ~ .el-input
    .el-input__inner:not(.is-disabled) {
    border: 1px solid rgba($color: #fff, $alpha: 0.8);
  }
}
</style>