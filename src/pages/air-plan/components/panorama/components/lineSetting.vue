<template>
  <div class="line-setting">
    <div class="line-back-mode">
      <slot name="AircarftCameraName"></slot>
      <span>返航模式</span>
      <div class="back-mode">
        <span
          :class="{ 'is-choose': returnMode === 'LINE' }"
          @click="handleChooseBackMode('LINE')"
        >直线返航</span>
        <span
          :class="{ 'is-choose': returnMode === 'ORIGINAL' }"
          @click="handleChooseBackMode('ORIGINAL')"
        >原路返航</span>
      </div>
    </div>
    <div class="line-altitude">
      <div class="set-input">
        <span>航线高度</span>
        <el-select
          v-model="headingMode"
          placeholder="请选择"
          popper-class="set-select"
          style="margin-bottom: 0.08rem"
          :popper-append-to-body="false"
          @change="handleModeSelectChange"
        >
          <el-option
            class="select-menu"
            v-for="item in headingModeList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>

        <div
          class="set-progress"
          v-show="headingMode === 'UNIFORM_HEIGHT'"
        >
          <div class="pro-div">
            <div
              class="pro-btn"
              @click="
                                calculate({
                                    type: 'decrease',
                                    limit: 5,
                                    name: 'uniformHeight',
                                })
                            "
            >
              <span>-</span>
            </div>
            <el-slider
              v-model="uniformHeightSid"
              :min="5"
              :max="499"
              :show-tooltip="false"
              @input="
                                (value) => handleInput('uniformHeight', value)
                            "
            >
            </el-slider>
            <div
              class="pro-btn"
              @click="
                                calculate({
                                    type: 'increase',
                                    limit: 495,
                                    name: 'uniformHeight',
                                })
                            "
            >
              <span>+</span>
            </div>
            <div>
              <input
                v-model="uniformHeight"
                class="pro-input"
                min="5"
                max="495"
                maxlength="3"
                @blur="
                                    () =>
                                        handleInput(
                                            'uniformHeight',
                                            uniformHeight
                                        )
                                "
                @keyup.enter="() => handleInput('uniformHeight', uniformHeight)"
              />
              <span>m</span>
            </div>
          </div>
        </div>
      </div>

      <div class="set-progress">
        <div class="pro-txt">起降高度</div>
        <div class="pro-div">
          <div
            class="pro-btn"
            @click="
                            calculate({
                                type: 'decrease',
                                limit: uniformHeightMinLimit,
                                name: 'landingHeight',
                            })
                        "
          >
            <span>-</span>
          </div>
          <el-slider
            v-model="landingHeightSid"
            :min="6"
            :max="500"
            :show-tooltip="false"
            @input="handleLandingChange"
          >
          </el-slider>
          <div
            class="pro-btn"
            @click="
                            calculate({
                                type: 'increase',
                                limit: 500,
                                name: 'landingHeight',
                            })
                        "
          >
            <span>+</span>
          </div>
          <div>
            <input
              v-model="landingHeight"
              class="pro-input"
              :min="6"
              max="500"
              maxlength="3"
              @blur="
                                () =>
                                    handleInput('landingHeight', landingHeight)
                            "
              @change="(e) => handleLandingChange(e.target.value)"
              @keyup.enter="() => handleInput('landingHeight', landingHeight)"
            />
            <span>m</span>
          </div>
        </div>
      </div>

      <div class="set-progress">
        <div class="pro-txt">往返速度</div>
        <div class="pro-div">
          <div
            class="pro-btn"
            @click="
                            calculate({
                                type: 'decrease',
                                limit: 1,
                                name: 'autoFlightSpeed',
                            })
                        "
          >
            <span>-</span>
          </div>
          <el-slider
            v-model="autoFlightSpeedSid"
            :min="1"
            :max="15"
            :show-tooltip="false"
            @input="(value) => handleInput('autoFlightSpeed', value)"
          >
          </el-slider>
          <div
            class="pro-btn"
            @click="
                            calculate({
                                type: 'increase',
                                limit: 15,
                                name: 'autoFlightSpeed',
                            })
                        "
          >
            <span>+</span>
          </div>
          <div>
            <input
              v-model="autoFlightSpeed"
              class="pro-input"
              max="120"
              maxlength="3"
              @blur="
                                () => handleInput('autoFlightSpeed', autoFlightSpeed)
                            "
              @keyup.enter="() => handleInput('autoFlightSpeed', autoFlightSpeed)"
            />
            <span>m/s</span>
          </div>
        </div>
      </div>

      <div class="set-progress">
        <div class="pro-txt">飞行速度</div>
        <div class="pro-div">
          <div
            class="pro-btn"
            @click="
                            calculate({
                                type: 'decrease',
                                limit: 1,
                                name: 'flightHeight',
                            })
                        "
          >
            <span>-</span>
          </div>
          <el-slider
            v-model="flightHeightSid"
            :min="1"
            :max="15"
            :show-tooltip="false"
            @input="(value) => handleInput('flightHeight', value)"
          >
          </el-slider>
          <div
            class="pro-btn"
            @click="
                            calculate({
                                type: 'increase',
                                limit: 15,
                                name: 'flightHeight',
                            })
                        "
          >
            <span>+</span>
          </div>
          <div>
            <input
              v-model="flightHeight"
              class="pro-input"
              max="120"
              maxlength="3"
              @blur="
                                () => handleInput('flightHeight', flightHeight)
                            "
              @keyup.enter="() => handleInput('flightHeight', flightHeight)"
            />
            <span>m/s</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  props: {
    returnMode: String,
    editMode: String,
    editFlightHeight: Number,
    editLandingHeight: Number,
    editAutoFlightSpeed: Number,
    lineSetting: Array
  },
  data() {
    return {
      headingMode: this.editMode || "UNIFORM_HEIGHT",
      uniformHeight: this.lineSetting.length
        ? this.lineSetting[0].curPos[2]
        : 75,
      landingHeight: this.editLandingHeight || 85,
      flightHeight: this.editFlightHeight || 15,
      autoFlightSpeed: this.editAutoFlightSpeed || 15,
      uniformHeightSid: this.lineSetting.length
        ? this.lineSetting[0].curPos[2]
        : 75,
      landingHeightSid: this.editLandingHeight || 85,
      flightHeightSid: this.editFlightHeight || 15,
      autoFlightSpeedSid: this.editAutoFlightSpeed || 15,
      isChoose: 0,
      headingModeList: [
        {
          label: "统一高度",
          value: "UNIFORM_HEIGHT"
        },
        {
          label: "可变高度",
          value: "VARIABLE_HEIGHT"
        }
      ]
    };
  },
  computed: {
    uniformHeightMinLimit() {
      return this.headingMode === "VARIABLE_HEIGHT" && this.lineSetting.length
        ? this.lineSetting[0].curPos[2] + 2
        : this.uniformHeight + 2;
    }
  },
  watch: {
    lineSetting(nextValue) {
      if (nextValue.length) {
        this.uniformHeight = nextValue[0].curPos[2];
      }
    },
    uniformHeight(nextValue) {
      if (this.landingHeight <= nextValue) {
        const numberValue = Number(nextValue);
        this.landingHeight = numberValue + 2;
        this.$emit("handleInput", "landingHeight", numberValue + 2);
      }
    }
  },
  methods: {
    handleChooseBackMode(mode) {
      this.$emit("handleReturnMode", mode);
    },
    handleModeSelectChange(value) {
      this.$emit("handleModeSelectChange", value);
      this.$emit("handleInput", "uniformHeight", this.uniformHeight);
    },
    handleInput(name, value) {
      // limit 小于 uniformHeightMinLimit
      let val = Number(value);
      if (name === "uniformHeight") {
        val = val > 499 ? 499 : val < 6 ? 6 : val;
      }
      this[name] = val;
      this[name + "Sid"] = val;
      this.$emit("handleInput", name, val);
      this.handleLandingChange(this.landingHeight);
    },
    handleLandingChange(value) {
      if (Number(value) < this.uniformHeightMinLimit) {
        this.landingHeight = this.uniformHeightMinLimit;
        this.$emit("handleInput", "landingHeight", this.uniformHeightMinLimit);
      } else {
        this.landingHeight = Number(value);
        this.$emit("handleInput", "landingHeight", Number(value));
      }
      this.landingHeightSid = this.landingHeight;
    },
    calculate({ type, limit, name }) {
      let tempValue = this[name];
      this[name] === limit
        ? (this[name] = limit)
        : type === "increase"
        ? tempValue++
        : tempValue--;
      this[name] = tempValue;
      this[name + "Sid"] = this[name];
      this.$emit("handleInput", name, tempValue);
    }
  }
};
</script>
<style lang="scss" scoped>
.line-setting {
  .line-back-mode {
    margin-bottom: 0.16rem;
    .back-mode {
      width: 100%;
      display: flex;
      justify-content: space-around;
      margin-top: 0.08rem;
      span {
        display: inline-block;
        width: 50%;
        text-align: center;
        padding: 0.07rem 0;
        border: 1px solid rgba(255, 255, 255, 0.4);
        border-radius: 4px 0px 0px 4px;
        cursor: pointer;
        &:last-child {
          // border-left: none;
          border-radius: 0px 4px 4px 0px;
        }
      }
      .is-choose {
        @include fontColor("mainColor");
        @include borderSolid(1px, "mainColor");
        // &:first-child {
        //   border-right: none;
        // }
      }
    }
  }

  .set-input {
    margin-bottom: 0.16rem;
    span {
      font-size: 0.15rem;
      font-family: Microsoft YaHei;
      font-weight: 300;
      line-height: 20px;
      color: rgba(255, 255, 255, 1);
    }

    .plane-name {
      margin-top: 0.05rem;
      height: 0.32rem;
      display: flex;
      background: rgba(0, 198, 255, 0.1);
      @include borderSolid(1px, "op2MainColor");
      align-items: center;
      padding-left: 0.1rem;
      border-radius: 2px;
      span {
        font-size: 0.15rem;
        font-family: Microsoft YaHei;
        font-weight: 300;
        @include fontColor("mainColor");
      }
    }
    /deep/.el-select {
      @include borderSolid(1px, "op2MainColor");
      width: 99%;
      border-radius: 2px;
      margin-top: 0.05rem;
      height: 0.32rem;
      background: transparent;
      .el-input__icon {
        line-height: normal;
      }
      .el-input__inner {
        padding-left: 0.1rem;
        text-align: left;
        font-size: 0.15rem;
        height: 0.32rem;
        border-radius: 0px;
        @include fontColor("mainColor");
        border: none;
        background: transparent;
        line-height: normal;
        @include borderColor("op6MainColor");
      }
      input::-webkit-input-placeholder {
        /* WebKit browsers 适配谷歌 */
        @include fontColor("op6MainColor");
      }
    }
  }

  .set-progress {
    margin-bottom: 0.16rem;
    /deep/.el-slider {
      width: 1.44rem;
      display: flex;

      align-items: center;
      .el-slider__runway {
        height: 4px;
        margin: 0 0;
      }
      .el-slider__button {
        width: 0.14rem;
        height: 0.14rem;
        background: rgba(255, 255, 255, 1);
        @include borderSolid(1px, "mainColor");
        border-radius: 50%;
        opacity: 1;
      }
      .el-slider__bar {
        height: 4px;
        @include backgroundColor("mainColor");
        opacity: 1;
      }
      .el-slider__button-wrapper {
        width: 0.14rem;
        height: 0.14rem;
        top: -6px;
      }
    }
    .pro-txt {
      margin-bottom: 0.1rem;
      font-size: 0.15rem;
      font-family: Microsoft YaHei;
      font-weight: 300;
      line-height: 20px;
      color: rgba(255, 255, 255, 1);
      .pro-txt-value {
        float: right;
      }
    }
    .pro-input {
      width: 0.48rem;
      margin-right: 0.1rem;
      text-align: center;
      @include borderSolid(1px, "op2MainColor");
      background: transparent;
      @include fontColor("mainColor");
      border-radius: 2px;
    }
    .pro-div {
      display: flex;
      align-items: center;
      justify-content: space-between;
      .pro-btn {
        cursor: pointer;
        width: 0.2rem;
        height: 0.2rem;
        @include backgroundColor("op2MainColor");
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 2px;
        font-size: 0.16rem;
        span {
          font-weight: 400;
          text-align: center;
          @include fontColor("mainColor");
        }
      }
    }
  }
}
</style>