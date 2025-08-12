<template>
  <div
    class="dispatch-fly-place"
    :style="{ backgroundImage: `url(${require('../../image/'+ $store.state.themes +'/flyToPlaceBg.svg')})` }"
  >
    <div
      class="icon"
      @click="handleCloseFlyPlace"
    >
      <i class="el-icon-close"></i>
    </div>
    <div class="main">
      <div class="earth-warp">
        <Earth
          id="flyPlace"
          ref="earth"
          :nestLists="nestList"
          :isFlyToPlace="true"
          @handle-fly-to-place="handleFlyToPlace"
        />
      </div>
      <div class="fly-setting">
        <div class="fly-setting-wrap">
          <div class="nest">佛山测试基站-G900</div>
          <div class="info">
            <div class="item">
              <span>距离</span>
              <span>{{dis}}m</span>
            </div>
            <div class="item">
              <span>预计时间</span>
              <span>{{time}}min</span>
            </div>
            <div class="item">
              <span>经度</span>
              <span>{{lng}}</span>
            </div>
            <div class="item">
              <span>纬度</span>
              <span>{{lat}}</span>
            </div>
            <div class="item">
              <span>实时高度</span>
              <span>{{droneInfo.alt && droneInfo.alt.toFixed(2)}}</span>
            </div>
          </div>
          <div class="setting">
            <div class="set-progress">
              <div class="pro-txt">飞行高度</div>
              <div class="pro-div">
                <div
                  class="pro-btn"
                  @click="
              calculate({
                type: 'decrease',
                limit: 0,
                name: 'flyHeight',
              })
            "
                >
                  <span>-</span>
                </div>
                <el-slider
                  v-model="flyHeight"
                  :min="0"
                  :max="500"
                  :show-tooltip="false"
                  @change="(value) => handleInput('flyHeight', value)"
                >
                </el-slider>
                <div
                  class="pro-btn"
                  @click="
              calculate({ type: 'increase', limit: 500, name: 'flyHeight' })
            "
                >
                  <span>+</span>
                </div>
                <div>
                  <input
                    v-model="flyHeight"
                    class="pro-input"
                    :min="0"
                    max="500"
                    maxlength="3"
                    @input="() => handleInput('flyHeight', flyHeight)"
                  />
                  <span>m</span>
                </div>
              </div>
            </div>
            <div class="set-progress">
              <div class="pro-txt">垂直速度</div>
              <div class="pro-div">
                <div
                  class="pro-btn"
                  @click="
              calculate({
                type: 'decrease',
                limit: 0,
                name: 'verSpeed',
              })
            "
                >
                  <span>-</span>
                </div>
                <el-slider
                  v-model="verSpeed"
                  :min="0"
                  :max="10"
                  :show-tooltip="false"
                  @change="(value) => handleInput('verSpeed', value)"
                >
                </el-slider>
                <div
                  class="pro-btn"
                  @click="
              calculate({ type: 'increase', limit: 10, name: 'verSpeed' })
            "
                >
                  <span>+</span>
                </div>
                <div>
                  <input
                    v-model="verSpeed"
                    class="pro-input"
                    :min="6"
                    max="10"
                    maxlength="3"
                    @input="() => handleInput('verSpeed', verSpeed)"
                  />
                  <span>m/s</span>
                </div>
              </div>
            </div>
            <div class="set-progress">
              <div class="pro-txt">水平速度</div>
              <div class="pro-div">
                <div
                  class="pro-btn"
                  @click="
              calculate({
                type: 'decrease',
                limit: 0,
                name: 'hozSpeed',
              })
            "
                >
                  <span>-</span>
                </div>
                <el-slider
                  v-model="hozSpeed"
                  :min="0"
                  :max="15"
                  :show-tooltip="false"
                  @change="(value) => handleInput('hozSpeed', value)"
                >
                </el-slider>
                <div
                  class="pro-btn"
                  @click="
              calculate({ type: 'increase', limit: 15, name: 'hozSpeed' })
            "
                >
                  <span>+</span>
                </div>
                <div>
                  <input
                    v-model="hozSpeed"
                    class="pro-input"
                    :min="0"
                    max="15"
                    maxlength="3"
                    @input="() => handleInput('hozSpeed', hozSpeed)"
                  />
                  <span>m/s</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <el-button
          size="mini"
          @click="startFlyToPlace"
        >立即飞行</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import Earth from "@/pages/air-plan/components/earth-center";

export default {
  props: {
    nestList: {
      type: Object,
      default: () => {}
    },
    droneInfo: {
      type: Object,
      default: () => {}
    }
  },
  components: {
    Earth
  },
  data() {
    return {
      flyHeight: 60,
      verSpeed: 2,
      hozSpeed: 2,
      lng: 0,
      lat: 0,
      dis: 0
    };
  },
  computed: {
    time() {
      let verTime = this.flyHeight / this.verSpeed;
      let hozTime = this.dis / this.hozSpeed;
      let allTime = verTime + hozTime;
      return (allTime / 60).toFixed(2);
    }
  },
  mounted() {
    const flyingList = [
      {
        id: this.nestList.uuid,
        lat: this.nestList.lat,
        lon: this.nestList.lon,
        nestId: this.nestList.id,
        altitude: 10,
        flying: 1
      }
    ];
    setTimeout(() => {
      this.$refs.earth.drawAircraft(flyingList);
    }, 1000);
  },
  methods: {
    handleCloseFlyPlace() {
      this.$emit("handle-close-fly-place");
    },
    calculate({ type, limit, name }) {
      let tempValue = this[name];
      this[name] === limit
        ? (tempValue = limit)
        : type === "increase"
        ? tempValue++
        : tempValue--;
      // this[name] = tempValue;
      this.handleInput(name, tempValue);
    },
    handleInput(key, val) {
      let value = Number(val);
      if (isNaN(value)) {
        value = 0;
      }
      this[key] = value;
      // this.calculateTime();
    },
    handleFlyToPlace(lng, lat, dis) {
      this.lng = lng.toFixed(5);
      this.lat = lat.toFixed(5);
      this.dis = dis;
    },
    startFlyToPlace() {
      this.$confirm("是否要立即起飞?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        if (this.$route.query.type == 100) {
          this.crestDistanceTakeOff();
        } else {
          // this.nestDistanceTakeOff();
        }
        this.$emit("handle-start-fly-to-place", this.lat, this.lng);
      });
    },
    async crestDistanceTakeOff() {
      const { code, msg } = await this.$post(
        "/crest/batch/destination/take/off",
        [
          {
            nestId: this.nestList.id,
            destinationParam: {
              latTarget: this.lat,
              lngTarget: this.lng,
              heightTarget: this.flyHeight,
              horizontalSpeedFactor: this.hozSpeed,
              verticalSpeedFactor: this.verSpeed
            }
          }
        ],
        { "Content-type": "application/json" }
      );

      if (code !== 20000) {
        return this.$message.error(msg);
      }
    },
    async nestDistanceTakeOff() {
      const { code, msg } = await this.$post(
        "/nest/one/distance/take/off",
        {
          nestId: this.nestList.id,
          latTarget: this.lat,
          lngTarget: this.lng,
          heightTarget: this.flyHeight,
          horizontalSpeedFactor: this.hozSpeed,
          verticalSpeedFactor: this.verSpeed
        },
        { "Content-type": "application/json" }
      );

      if (code !== 20000) {
        return this.$message.error(msg);
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.dispatch-fly-place {
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  top: 1.25rem;
  left: 50%;
  width: 13.14rem;
  height: 7.78rem;
  background-size: 13.14rem;
  margin-left: -6.57rem;
  z-index: 999;
  .icon {
    position: absolute;
    top: 0.08rem;
    right: 0.17rem;
    cursor: pointer;
    .el-icon-close {
      font-size: 0.16rem;
      color: #fff;
    }
  }
  .main {
    display: flex;
    margin-top: 0.16rem;
    .earth-warp {
      height: 7.2rem;
      width: 9.56rem;
    }
    .fly-setting {
      position: relative;
      height: 7.2rem;
      width: 3.24rem;
      @include borderSolid(2px, "op4MainColor");
      .nest {
        height: 0.4rem;
        line-height: 0.4rem;
        font-size: 0.14rem;
        padding: 0 0.16rem;
        color: #fff;
        @include borderSolidBottom(1px, "op2MainColor");
      }
      .info {
        display: flex;
        flex-wrap: wrap;
        height: 1.8rem;
        padding: 0.16rem 0.16rem;
        padding-bottom: 0;
        @include borderSolidBottom(1px, "op2MainColor");
        color: #fff;
        .item {
          width: 1.42rem;
          height: 0.52rem;
          span {
            display: block;
          }
          span:first-child {
            margin-bottom: 0.04rem;
            font-size: 0.14rem;
            color: rgba(255, 255, 255, 0.6);
          }

          span:last-child {
            font-size: 0.18rem;
          }
        }
      }
      .setting {
        padding: 0.16rem;
        .set-progress {
          margin-bottom: 0.1rem;
          // transition: linear all 0.1s;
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
            @include borderSolid(1px, "op4MainColor");
            background: transparent;
            @include fontColor("mainColor");
            border-radius: 2px;
          }
          .pro-div {
            display: flex;
            align-items: center;
            justify-content: space-between;
            @include fontColor("mainColor");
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
              }
            }
          }
        }
      }

      .el-button {
        position: absolute;
        bottom: 0.1rem;
        left: 50%;
        width: 80%;
        margin-left: -40%;
        @include borderColor("mainColor");
        @include backgroundColor("mainColor");
      }
    }
  }
}
</style>