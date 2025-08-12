<template>
  <div class="droneInfo">
    <div class="headerInfo">
      <div class="info">
        <div class="name">电量</div>
        <span v-if="!nestAircraftInfoDto.aircraftInfoDto.batteryPercentage && !nestAircraftInfoDto.aircraftInfoDto.batteryChargeInPercent">0.0%</span>
        <span v-else>{{nestAircraftInfoDto.aircraftInfoDto.batteryPercentage || nestAircraftInfoDto.aircraftInfoDto.batteryChargeInPercent}}%</span>
      </div>
      <div class="info">
        <div class="name">RTK状态</div>
        <span>{{nestAircraftInfoDto.aircraftInfoDto.rtk || '未知'}}</span>
      </div>
      <div class="info">
        <div class="name">高度</div>
        <span v-if="!nestAircraftInfoDto.aircraftInfoDto.aircraftAltitude">0m</span>
        <span v-else>{{nestAircraftInfoDto.aircraftInfoDto.aircraftAltitude.toFixed(0)}}m</span>
      </div>
      <div class="info">
        <div class="name">距离</div>
        <span v-if="!nestAircraftInfoDto.aircraftInfoDto.distanceToHomePoint">0m</span>
        <span v-else>{{nestAircraftInfoDto.aircraftInfoDto.distanceToHomePoint.toFixed(0)}}m</span>
      </div>
    </div>
    <div class="stateInfo">
      <div class="dcdm-info_drone_filght">
        <div class="dcdm-info_drone_filght_transform">
          <div class="transform_direction">
            <div class="dcdm-info_drone_filght_transform_direction">
              <span class="dcdm-info_drone_filght_transform_direction_text"
                >{{ getAircraftHeadDirection }}°</span
              >
              <div
                class="dcdm-info_drone_filght_transform_direction_wrap"
                :style="{
                  transform:
                    'rotateZ(' + droneDynamicState.aircraftHeadDirection + 'deg)',
                }"
              >
                <i
                  class="dcdm-info_drone_filght_transform_direction_wrap_scope"
                />
                <i
                  class="dcdm-info_drone_filght_transform_direction_wrap_drone"
                />
              </div>

              <i class="dcdm-info_drone_filght_transform_direction_bg" />
            </div>
            <div class="gauge_text">
              机头朝向
            </div>
          </div>
          <div class="transform_cloud">
            <div class="dcdm-info_drone_filght_transform_cloud">
              <span class="dcdm-info_drone_filght_transform_cloud_text"
                >{{ getGimbalPitch }}°</span
              >
              <div
                class="dcdm-info_drone_filght_transform_cloud_wrap"
                :style="{
                  transform: 'rotateZ(' + droneDynamicState.gimbalPitch + 'deg)',
                }"
              >
                <i class="dcdm-info_drone_filght_transform_cloud_wrap_scope" />
                <i class="dcdm-info_drone_filght_transform_cloud_wrap_camera" />
              </div>

              <i class="dcdm-info_drone_filght_transform_cloud_holder" />
              <i class="dcdm-info_drone_filght_transform_cloud_bg" />
            </div>
            <div class="gauge_text">
              云台角度
            </div>
          </div>

        </div>
      </div>

      <div class="dcdm-info_drone_speed">
        <div class="dcdm-info_drone_speed_wrap">
          <div ref="vx" class="dcdm-info_drone_speed_vx"></div>
          <div class="gauge_text">水平速度</div>
        </div>
        <div class="dcdm-info_drone_speed_wrap">
          <div ref="vy" class="dcdm-info_drone_speed_vy"></div>
          <div class="gauge_text">垂直速度</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Echarts from 'echarts'
export default {
  props: {
    nestAircraftInfoDto: {
      type: Object,
      default() {
        return {};
      },
    },
    droneDynamicState: {
      type: Object,
      default() {
        return {};
      },
    },
  },
  data() {
    return {
    };
  },
  computed: {
    getAircraftHeadDirection() {
      return (
        Object.keys(this.droneDynamicState).length &&
        this.droneDynamicState.aircraftHeadDirection.toFixed(0)
      );
    },
    getGimbalPitch() {
      return (
        Object.keys(this.droneDynamicState).length &&
        this.droneDynamicState.gimbalPitch.toFixed(0)
      );
    },
  },
  watch: {
    droneDynamicState: {
      handler(nextValue) {
          const { aircraftVSpeed = 0, aircraftHSpeed = 0 } = nextValue;
          this.drawEchartsVX(aircraftHSpeed);
          this.drawEchartsVY(aircraftVSpeed);
      }
    }
  },
  mounted(){
    this.vx = Echarts.init(this.$refs.vx);
    this.vy = Echarts.init(this.$refs.vy);
    this.init()
  },  
  methods: {
    drawEchartsVX(aircraftHSpeed) {
      this.vx &&
        this.vx.setOption({
          series: [
            {
              type: "pie",
              name: "内层细圆环",
              radius: "8%",
              startAngle: 90,
              hoverAnimation: false,
              clockWise: true,
              labelLine: {
                normal: {
                  show: false,
                },
              },
              z: 15,
              data: [
                {
                  value: 100,
                  itemStyle: {
                    color: "#fff",
                  },
                },
              ],
            },
            {
              tooltip: {
                show: false,
              },
              name: "本期",
              type: "gauge",
              radius: "95%",
              min: 0,
              max: 15,
              center: ["50%", "50%"],
              data: [
                {
                  value: aircraftHSpeed,
                  name: "m/s",
                },
              ],
              splitNumber: 15, //刻度数量
              startAngle: 245,
              endAngle: -65,
              z: 5,
              axisLabel: {
                show: false, // 坐标轴小标记
              },
              axisLine: {
                show: false,
                lineStyle: {
                  width: 0,
                  color: [
                    [0.35, "#2BCCFF"],
                    [0.8, "#00E372"],
                    [1, "#EF2100"],
                  ],
                },
              }, //仪表盘轴线
              axisTick: {
                splitNumber: 5,
                show: true,
                lineStyle: {
                  color: "auto",
                  width: 1,
                },
                length: 6,
              }, //刻度样式
              splitLine: {
                show: true,
                length: 12,
                lineStyle: {
                  width: 3,
                  color: "auto",
                },
              }, //分隔线样式
              itemStyle: {
                normal: {
                  color: "#FFDD00", //指针颜色
                },
              },
              pointer: {
                width: 2,
                length: "72%",
              },
              detail: {
                formatter: function (params) {
                  return params.toFixed(1);
                },
                fontSize: 14,
                color: "#fff",
                offsetCenter: ["0%", "50%"],
              },
              title: {
                offsetCenter: ["0", "-40%"],
                fontSize: 12,
                color: "rgba(255, 255, 255, 0.4)",
                show: true,
              },
            },
            {
              type: "pie",
              name: "内层细圆环",
              radius: ["100%", "95%"],
              startAngle: 90,
              hoverAnimation: false,
              clockWise: true,
              labelLine: {
                normal: {
                  show: false,
                },
              },
              data: [
                {
                  value: 100,
                  itemStyle: {
                    color:
                      this.$store.state.themes === "blue"
                        ? "rgba(28, 193, 255, 0.6)"
                        : "rgba(17, 255, 241, 0.6)",
                  },
                },
              ],
            },
            {
              type: "pie",
              sttartAngle: 90,
              radius: "98%",
              hoverAnimation: false,
              legendHoverLink: false,
              labelLine: {
                normal: {
                  show: false,
                },
              },
              center: ["50%", "50%"],
              z: -15,
              data: [
                {
                  value: 100,
                  itemStyle: {
                    color:
                      this.$store.state.themes === "blue"
                        ? "rgba(28, 193, 255, 0.1)"
                        : "rgba(17, 255, 241, 0.1)",
                  },
                },
              ],
            },
          ],
        });
    },
    drawEchartsVY(aircraftVSpeed) {
      this.vy &&
        this.vy.setOption({
          series: [
            {
              type: "pie",
              name: "内层细圆环",
              radius: "8%",
              startAngle: 90,
              hoverAnimation: false,
              clockWise: true,
              labelLine: {
                normal: {
                  show: false,
                },
              },
              z: 15,
              data: [
                {
                  value: 100,
                  itemStyle: {
                    color: "#fff",
                  },
                },
              ],
            },
            {
              tooltip: {
                show: false,
              },
              name: "本期",
              type: "gauge",
              radius: "95%",
              min: 0,
              max: 15,
              center: ["50%", "50%"],
              data: [
                {
                  value: aircraftVSpeed,
                  name: "m/s",
                },
              ],
              splitNumber: 15, //刻度数量
              startAngle: 245,
              endAngle: -65,
              z: 5,
              axisLabel: {
                show: false, // 坐标轴小标记
              },
              axisLine: {
                show: false,
                lineStyle: {
                  width: 0,
                  color: [
                    [0.35, "#2BCCFF"],
                    [0.8, "#00E372"],
                    [1, "#EF2100"],
                  ],
                },
              }, //仪表盘轴线
              axisTick: {
                splitNumber: 5,
                show: true,
                lineStyle: {
                  color: "auto",
                  width: 1,
                },
                length: 6,
              }, //刻度样式
              splitLine: {
                show: true,
                length: 12,
                lineStyle: {
                  width: 3,
                  color: "auto",
                },
              }, //分隔线样式
              itemStyle: {
                normal: {
                  color: "#FFDD00", //指针颜色
                },
              },
              pointer: {
                width: 2,
                length: "72%",
              },
              detail: {
                formatter: function (params) {
                  return params.toFixed(1);
                },
                fontSize: 14,
                color: "#fff",
                offsetCenter: ["0%", "50%"],
              },
              title: {
                offsetCenter: ["0", "-40%"],
                fontSize: 12,
                color: "rgba(255, 255, 255, 0.4)",
                show: true,
              },
            },
            {
              type: "pie",
              name: "内层细圆环",
              radius: ["100%", "95%"],
              startAngle: 90,
              hoverAnimation: false,
              clockWise: true,
              labelLine: {
                normal: {
                  show: false,
                },
              },
              data: [
                {
                  value: 100,
                  itemStyle: {
                    color:
                      this.$store.state.themes === "blue"
                        ? "rgba(28, 193, 255, 0.6)"
                        : "rgba(17, 255, 241, 0.6)",
                  },
                },
              ],
            },
            {
              type: "pie",
              sttartAngle: 90,
              radius: "98%",
              hoverAnimation: false,
              legendHoverLink: false,
              labelLine: {
                normal: {
                  show: false,
                },
              },
              center: ["50%", "50%"],
              z: -15,
              data: [
                {
                  value: 100,
                  itemStyle: {
                    color:
                      this.$store.state.themes === "blue"
                        ? "rgba(28, 193, 255, 0.1)"
                        : "rgba(17, 255, 241, 0.1)",
                  },
                },
              ],
            },
          ],
        });
    },
    init() {
      setTimeout(() => {
        window.addEventListener("resize", () => {
          this.vx && this.vx.resize();
          this.vy && this.vy.resize();
        });
      }, 20);
    },
  },
  // 移除监听
  destroyed() {
    window.removeEventListener("resize", this.init, 20);
  },
};
</script>

<style lang="scss" scoped>
@import "../../../../dispatch-center-desc/base.scss";

@mixin rotateTextStyle {
    position: absolute;
    bottom: pxToRem(20px);
    left: 50%;
    width: pxToRem(35px);
    height: pxToRem(20px);
    line-height: pxToRem(20px);
    margin-left: pxToRem(-17.5px);
    background-color: rgba(5, 29, 40, 0.8);
    @include borderSolid(1px, "op2MainColor");
    text-align: center;
    font-size: pxToRem(14px);
    z-index: 88;
}

@mixin gaugeTextStyle {
    // margin-top: pxToRem(8px);
    color: rgba(255, 255, 255, 0.6);
    text-align: center;
    font-size: pxToRem(14px);
}

@mixin commonWrap {
    position: absolute;
    left: 50%;
    top: 48%;
    width: pxToRem(52px);
    height: pxToRem(52px);
    margin-left: pxToRem(-26.5px);
    margin-top: pxToRem(-26.5px);
    transition: transform 1s;
}

@mixin taskBtnStyle {
    width: pxToRem(100px);
    height: pxToRem(32px);
    line-height: pxToRem(32px);
    @include borderSolid(1px, "mainColor");
    @include fontColor("mainColor");
    text-align: center;
    font-size: pxToRem(14px);
    cursor: pointer;
}

.droneInfo {
  width: 100%;
  height: 68%;
  position: relative;
  @include borderSolid(1px, "op2MainColor");
  box-sizing: border-box;
  .headerInfo {
    display: flex;
    justify-content: space-around;
    margin-top: 0.08rem;
    .info {
      display: flex;
      align-items: center;
      .name {
        margin-right: 0.08rem;
        color: rgba(255, 255, 255, 0.6);
      }
      span {
        margin-top: 0.01rem;
      }
    }
  }
  .stateInfo {
    margin-top: 2%;
    height: calc(100% - 0.47rem);
    padding: 0 0.1rem;
    display: flex;
    flex-wrap: wrap;
    .div {
      width: 45%;
      height: 50%;
      @include borderSolid(1px, "op2MainColor");
      box-sizing: border-box;
    }
  }
  .dcdm-info {
    height: 100%;
    width: pxToRem(280px);
    .dcdm-info_drone_kwh_wrap {
      position: relative;
      width: 100%;
      height: pxToRem(32px);
      line-height: pxToRem(32px);
      background-color: rgba($color: #fff, $alpha: 0.2);
      text-align: center;
      font-size: pxToRem(14px);
      .dcdm-info_drone_kwh {
        position: absolute;
        width: 100%;
        height: pxToRem(32px);
        line-height: pxToRem(32px);
        @include borderSolidRight(2px, "mainColor");
        @include backgroundLinearColor(
          270deg,
          "op6MainColor",
          0%,
          "op0MainColor",
          100%
        );
        transition: width 1s;
      }
    }

    &_drone_filght {
      display: flex;
      align-items: center;
      width: 100%;
      height: 50%;
      // margin-top: pxToRem(32px);

      &_transform {
        display: flex;
        justify-content: space-around;
        width: 100%;
        // margin-bottom: pxToRem(32px);
        &_direction {
          position: relative;
          &_text {
            @include rotateTextStyle;
          }
          &_wrap {
            @include commonWrap;
            &_scope {
              position: absolute;
              top: 5%;
              left: 50%;
              margin-top: pxToRem(-30px);
              margin-left: pxToRem(-28.5px);
              @include baseIconStyle(60px, 60px);
              @include baseIconImage(-1214px, -6px);
            }
            &_drone {
              position: absolute;
              top: 50%;
              left: 50%;
              margin-top: pxToRem(-9px);
              margin-left: pxToRem(-6.5px);
              @include baseIconStyle;
              @include baseIconImage(-1235px, -78px);
            }
          }

          &_bg {
            @include baseIconStyle(105px, 105px);
            @include baseIconImage(-1108px, -14px);
          }
          &_gauge_text {
            @include gaugeTextStyle;
          }
        }

        &_cloud {
          position: relative;
          &_text {
            @include rotateTextStyle;
          }
          &_wrap {
            @include commonWrap;
            &_scope {
              position: absolute;
              top: 50%;
              left: 5%;
              margin-top: pxToRem(-20px);
              margin-left: pxToRem(-25px);
              @include baseIconStyle(50px, 40px);
              @include baseIconImage(-1215px, -135px);
            }
            &_camera {
              position: absolute;
              top: 50%;
              left: 50%;
              margin-top: pxToRem(-8px);
              margin-left: pxToRem(-12.5px);
              @include baseIconStyle(25px, 16px);
              @include baseIconImage(-1228px, -211px);
            }
          }

          &_holder {
            position: absolute;
            top: 40%;
            left: 50%;
            margin-top: pxToRem(-16px);
            margin-left: pxToRem(-10px);
            @include baseIconStyle(26px, 20px);
            @include baseIconImage(-1224px, -180px);
          }
          &_bg {
            @include baseIconStyle(105px, 105px);
            @include baseIconImage(-1108px, -134px);
          }

          &_gauge_text {
            @include gaugeTextStyle;
          }
        }
      }

      &_info {
        display: flex;
        justify-content: space-between;
        flex-direction: column;
        height: pxToRem(120px);
        &_item {
          span:first-child {
            display: inline-block;
            width: pxToRem(32px);
            color: rgba(255, 255, 255, 0.6);
            font-size: pxToRem(14px);
          }
          span:last-child {
            color: #fff;
            font-size: pxToRem(16px);
          }
        }
      }
    }

    &_drone_speed {
      width: 100%;
      display: flex;
      justify-content: space-around;
      margin-top: 2%;
      &_wrap {
        &_gauge_text {
          @include gaugeTextStyle;
        }
      }
      &_vx,
      &_vy {
        height: pxToRem(104px);
        width: pxToRem(104px);
      }
    }

    .dcdm-info_drone_task_shoot {
      position: absolute;
      bottom: pxToRem(58px);
      left: pxToRem(15px);
      display: flex;
      justify-content: center;
      align-items: center;
      width: pxToRem(32px);
      height: pxToRem(32px);
      border-radius: pxToRem(2px);
      @include borderSolid(1px, "mainColor");
      @include backgroundColor("mainColor");
      > img {
        width: pxToRem(18px);
        height: pxToRem(18px);
        cursor: pointer;
      }
    }

    &_drone_task {
      position: absolute;
      bottom: pxToRem(4px);
      display: flex;
      justify-content: space-around;
      align-items: center;
      width: calc(100% - 8px);
      height: pxToRem(47px);
      @include borderSolidTop(1px, "op2MainColor");
      cursor: pointer;

      &_stop {
        @include taskBtnStyle;
      }
      &_manual {
        @include taskBtnStyle;
        border-color: $baseErrorColor;
        color: $baseErrorColor;
      }
    }
  }
}
.transform_direction,.transform_cloud{
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
}  
.gauge_text{
  color: rgba(255, 255, 255, 0.6);
  text-align: center;
  font-size: 0.14rem;
  margin-top: .05rem;
}
</style>