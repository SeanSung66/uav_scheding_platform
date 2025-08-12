<template>
  <div>
    <div
      v-if="!echatsChangeSize"
      class="readingChange"
      :style="picChangeSizeMap"
    >
      <div class="tag">
        <span class="tag_txt">读数变化</span>
        <img
          :src="require('../../../image/'+$store.state.themes+'/toSmall.svg')"
          alt=""
          @click="changeBigAndSmall"
        >
      </div>
      <div class="changeTime">
        <el-date-picker
          v-model="partsTime"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="yyyy-MM-dd"
          style="margin-bottom:.1rem; width:75%"
          :clearable="false"
          @change="changeTime"
        >
        </el-date-picker>
        <div
          v-if="typeAction === 'thermometry'"
          style="display: flex;"
        >
          <div class="AMark">
            <div class="mark">
              <div class="heng red"></div>
              <div class="yuan red"></div>
            </div>
            <span>max</span>
          </div>
          <div class="AMark">
            <div class="mark">
              <div class="heng yellow"></div>
              <div class="yuan yellow"></div>
            </div>
            <span>min</span>
          </div>
          <div class="AMark">
            <div class="mark">
              <div class="heng blue"></div>
              <div class="yuan blue"></div>
            </div>
            <span>avg</span>
          </div>
        </div>
      </div>
      <div class="echartsBox">
        <div
          v-if="photoList.length"
          id="echartCurve"
          style="height: 90%; width: 100%"
        ></div>
      </div>
      <div class="echartsDate">
        <span>{{getEchartsDate(0)}}</span>
        <span>{{getEchartsDate(1)}}</span>
      </div>
    </div>
    <div
      v-if="echatsChangeSize"
      class="readingChange readingChangeSmall"
      :style="picChangeSizeMap"
      @click="changeBigAndSmall"
    >
      <img
        :src="require('../../../image/'+$store.state.themes+'/reading.svg')"
        alt=""
      >
      <p>读数变化</p>
    </div>
  </div>
</template>

<script>
import Echarts from "echarts";
import Moment from "moment";
export default {
  props: {
    typeAction: {
      type: String,
      default: "defecting"
    },
    photoList: {
      type: Array,
      default: () => []
    },
    currentTreePhoto: {
      type: Object,
      default: () => {}
    },
    picChangeSize: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      partsTime: [`${Moment().subtract('days', 7).format('YYYY-MM-DD')} 00:00:00`, `${Moment().format('YYYY-MM-DD')} 23:59:59`], // 时间查询
      curveTime: [], // 曲线时间
      curve: [], // 曲线数据(表计)
      curve1: [], // 曲线数据(表计)
      curveMax: [], // max(红外)
      curveMin: [], // min(红外)
      curveAvg: [], // avg(红外)
      echatsChangeSize: false, // echats最小化
      echartCurve: null, // echart
    };
  },
  computed: {
    picChangeSizeMap() {
      if (this.typeAction === "thermometry") {
        return { bottom: !this.picChangeSize ? "2.9rem" : "0.52rem" };
      }

      return { bottom: "0.1rem" };
    }
  },
  watch: {
    currentTreePhoto() {
      setTimeout(()=>{
        this.changeTime();
      },100)
    }
  },
  methods: {
    // 切换大小
    changeBigAndSmall() {
      this.echatsChangeSize = !this.echatsChangeSize;
      if (!this.echatsChangeSize) {
        this.$nextTick(() => {
           switch (this.typeAction) {
            case "meterReading":
              this.drawMeterReadingCurve();
              break
            case "thermometry":
              this.drawChangeThermometryCurve()
              break
           }
        });
      }
    },
    // 改变时间
    changeTime() {
      // let startTime =
      //   (this.partsTime && this.partsTime[0]) ||
      //   this.toYYMMDD(new Date(new Date() - 7 * 24 * 3600 * 1000), "-", 1);
      // let endTime =
      //   (this.partsTime && this.partsTime[1]) ||
      //   this.toYYMMDD(new Date(), "-", 1);
      // this.getdiffdate(startTime, endTime);
      this.getdiffdate(this.partsTime[0], this.partsTime[1]);
      switch (this.typeAction) {
        case "meterReading":
          this.getMeterReadingCurve();
          break
        case "thermometry":
          this.getThermometryCurve();
          break
      }
    },
    getEchartsDate(value) {
      if (value == 0 && this.curveTime[0]) {
        let time = this.curveTime[0].split("-");
        return `${time[1]}${time[2]}`;
      }
      if (value == 1 && this.curveTime[this.curveTime.length - 1]) {
        let time = this.curveTime[this.curveTime.length - 1].split("-");
        return `${time[1]}${time[2]}`;
      }
      return "";
    },
    // thermometry 变化曲线
    getThermometryCurve() {
      // let startTime = this.partsTime
      //   ? `${this.partsTime[0]} 00:00:00`
      //   : `${this.dateFnc(-7)} 00:00:00`;
      // let endTime = this.partsTime
      //   ? `${this.partsTime[1]} 23:59:59`
      //   : `${this.dateFnc(0)} 23:59:59`;
      this.$get("/stationInfraredRecord/getPicByMonth", {
        tagId: this.currentTreePhoto.tagId,
        photoName: this.currentTreePhoto.photoName || this.currentTreePhoto.name,
        startTime: this.partsTime[0],
        endTime: this.partsTime[1],
        // startTime:
        //   (this.partsTime && this.partsTime[0]) ||
        //   this.toYYMMDD(new Date(new Date() - 7 * 24 * 3600 * 1000), "-", 1),
        // endTime:
        //   (this.partsTime && this.partsTime[1]) ||
        //   this.toYYMMDD(new Date(), "-", 1)
      }).then(res => {
        if (res.code == 20000) {
          this.showEchart = false;
          res.param.avgMonth.forEach(item => {
            this.curveTime.some((item1, index) => {
              if (item.createTime == item1) {
                this.curveAvg[index] = item.avgTemperature
                  ? item.avgTemperature.toFixed(1)
                  : 0;
                return true;
              }
            });
          });
          res.param.maxMonth.forEach(item => {
            this.curveTime.some((item1, index) => {
              if (item.createTime == item1) {
                this.curveMax[index] = item.maxTemperature
                  ? item.maxTemperature.toFixed(1)
                  : 0;
                return true;
              }
            });
          });
          res.param.minMonth.forEach(item => {
            this.curveTime.some((item1, index) => {
              if (item.createTime == item1) {
                this.curveMin[index] = item.minTemperature
                  ? item.minTemperature.toFixed(1)
                  : 0;
                return true;
              }
            });
          });
          this.$nextTick(() => {
            this.echartCurve = Echarts.init(
              document.getElementById("echartCurve")
            );
            this.drawChangeThermometryCurve();
            this.init();
          });
        } else {
          this.curveMax = [];
          this.curveMin = [];
          this.curveAvg = [];
        }
      });
    },

    // 两个日期之间的所有日期
    // MeterReading 变化曲线
    getMeterReadingCurve() {
      this.$post("/missionPhoto/meter/number/list", {
        photoName: this.currentTreePhoto.photoName,
        tagId: this.currentTreePhoto.tagId,
        startTime: this.partsTime[0],
        endTime: this.partsTime[1]
        // startTime:
        //   (this.partsTime && this.partsTime[0]) ||
        //   this.toYYMMDD(new Date(new Date() - 7 * 24 * 3600 * 1000), "-", 1),
        // endTime:
        //   (this.partsTime && this.partsTime[1]) ||
        //   this.toYYMMDD(new Date(), "-", 1)
      }).then(res => {
        if (res.code === 20000) {
          res.param.list.forEach(item => {
            this.curveTime.forEach((time, index) => {
              if (item.photoModifyTime.split(" ")[0] == time) {
                this.$set(this.curve, index, item.meterNum || 0);
                this.$set(this.curve1, index, item.meterNum1 || 0);
              }
            });
          });
          this.drawMeterReadingCurve();
        } else {
          this.$message({
            type: "warning",
            message: res.msg
          });
          this.curve = [];
          this.curve1 = [];
        }
      });
    },
    getdiffdate(stime, etime) {
      if(this.typeAction === 'meterReading') {
        this.curve = [];
        this.curve1 = [];
      } else {
        this.curveMax = [];
        this.curveMin = [];
        this.curveAvg = [];
      }
      this.curveTime = [];
      //初始化日期列表，数组
      var diffdate = new Array();
      var i = 0;
      //开始日期小于等于结束日期,并循环
      while (stime <= etime) {
        //获取开始日期时间戳
        var stime_ts = new Date(stime).getTime();
        // console.log("当前日期：" + stime + "当前时间戳：" + stime_ts);
        var next_date = stime_ts + 24 * 60 * 60 * 1000;
        diffdate[i] = stime;
        if(this.typeAction === 'meterReading') {
          this.curve[i] = 0;
          this.curve1[i] = 0;
        } else {
          this.curveMax[i] = 0;
          this.curveMin[i] = 0;
          this.curveAvg[i] = 0;
        }
        //拼接年月日，这里的月份会返回（0-11），所以要+1
        var next_dates_y = new Date(next_date).getFullYear() + "-";
        var next_dates_m =
          new Date(next_date).getMonth() + 1 < 10
            ? "0" + (new Date(next_date).getMonth() + 1) + "-"
            : new Date(next_date).getMonth() + 1 + "-";
        var next_dates_d =
          new Date(next_date).getDate() < 10
            ? "0" + new Date(next_date).getDate()
            : new Date(next_date).getDate();

        stime = next_dates_y + next_dates_m + next_dates_d;
        //增加数组key
        i++;
      }
      diffdate[0] = this.time(new Date(diffdate[0]), true);
      // console.log(diffdate);
      this.curveTime = diffdate;
    },
    drawChangeThermometryCurve() {
      this.echartCurve &&
        this.echartCurve.setOption({
          grid: {
            top: "3%",
            left: "0%",
            right: "0%",
            bottom: "0%",
            containLabel: true
          },
          tooltip: {
            trigger: "axis",
            padding: [2, 10],
            textStyle: {
              fontSize: 16
            }
            // axisPointer: {
            //   lineStyle: {
            //     width: 0,
            //   },
            // },
          },
          xAxis: {
            type: "category",
            data: this.curveTime,
            boundaryGap: false,
            splitLine: {
              show: false,
              interval: "auto",
              lineStyle: {
                color: ["#093f5a"]
              }
            },
            axisTick: {
              show: false
            },
            axisLine: {
              show: false,
              lineStyle: {
                color: "#609ee9"
              }
            },
            axisLabel: {
              show: false,
              align: "center",
              // margin: 10,
              interval: 30,
              showMaxLabel: true,
              showMinLabel: true,
              textStyle: {
                fontSize: 12,
                color: "rgba(255, 255, 255, 0.6)"
              },
              formatter: (value, index) => {
                if (index === 0) {
                  let time = value.split("-");
                  return `        ${time[1]}${time[2]}`;
                }
                if (index === this.curveTime.length - 1) {
                  let time = value.split("-");
                  return `${time[1]}${time[2]}         `;
                }
              }
            },
            splitLine: {
              show: false
            }
          },
          yAxis: {
            type: "value",
            minInterval: 1,
            splitLine: {
              show: false,
              lineStyle: {
                color: ["#093f5a"]
              }
            },
            axisTick: {
              show: false
            },
            axisLine: {
              show: false,
              lineStyle: {
                color: "#609ee9"
              }
            },
            axisLabel: {
              show: false
              // show: true,
            },
            splitLine: {
              show: false
            }
          },
          series: [
            {
              name: "max",
              type: "line",
              smooth: true,
              showSymbol: false,
              symbol: "circle",
              symbolSize: 2,
              data: this.curveMax,

              itemStyle: {
                normal: {
                  color: "#FF3211"
                }
              },
              lineStyle: {
                normal: {
                  width: 2
                }
              }
            },
            {
              name: "min",
              type: "line",
              smooth: true,
              showSymbol: false,
              symbol: "circle",
              symbolSize: 2,
              data: this.curveMin,

              itemStyle: {
                normal: {
                  color: "#FFE711"
                }
              },
              lineStyle: {
                normal: {
                  width: 2
                }
              }
            },
            {
              name: "avg",
              type: "line",
              smooth: true,
              showSymbol: false,
              symbol: "circle",
              symbolSize: 2,
              data: this.curveAvg,

              itemStyle: {
                normal: {
                  color:
                    this.$store.state.themes == "blue" ? "#1CC1FF" : "#10FFF2"
                }
              },
              lineStyle: {
                normal: {
                  width: 2
                }
              }
            }
          ]
        });
      setTimeout(() => {
        this.echartCurve && this.echartCurve.resize();
      }, 20);
    },
    drawMeterReadingCurve() {
      this.echartCurve = Echarts.init(
        document.getElementById("echartCurve")
      );
      let hasCurve1 = false
      this.curve1.forEach(item => {
        if(item) {
          hasCurve1 = true
        }
      })
      let series = [
        {
          name: "avg",
          type: "line",
          smooth: true,
          showSymbol: false,
          symbol: "circle",
          symbolSize: 2,
          data: this.curve,
          itemStyle: {
            normal: {
              color: "#fff"
            }
          },
          lineStyle: {
            normal: {
              width: 2
            }
          }
        }
      ]
      if(hasCurve1) {
        series.push({
          name: "avg",
          type: "line",
          smooth: true,
          showSymbol: false,
          symbol: "circle",
          symbolSize: 2,
          data: this.curve1,
          itemStyle: {
            normal: {
              color: "#fff"
            }
          },
          lineStyle: {
            normal: {
              width: 2
            }
          }
        },)
      }
      this.echartCurve.setOption({
        grid: {
          top: "3%",
          left: "0%",
          right: "0%",
          bottom: "0%",
          containLabel: true
        },
        tooltip: {
          trigger: "axis",
          padding: [2, 10],
          textStyle: {
            fontSize: 16
          }
        },
        xAxis: {
          type: "category",
          data: this.curveTime,
          boundaryGap: false,
          splitLine: {
            show: false,
            interval: "auto",
            lineStyle: {
              color: ["#093f5a"]
            }
          },
          axisTick: {
            show: false
          },
          axisLine: {
            show: false,
            lineStyle: {
              color: "#609ee9"
            }
          },
          axisLabel: {
            show: false,
            align: "center",
            // margin: 10,
            interval: 30,
            showMaxLabel: true,
            showMinLabel: true,
            textStyle: {
              fontSize: 12,
              color: "rgba(255, 255, 255, 0.6)"
            },
            formatter: (value, index) => {
              if (index === 0) {
                let time = value.split("-");
                return `        ${time[1]}${time[2]}`;
              }
              if (index === this.curveTime.length - 1) {
                let time = value.split("-");
                return `${time[1]}${time[2]}         `;
              }
            }
          },
          splitLine: {
            show: false
          }
        },
        yAxis: {
          type: "value",
          minInterval: 1,
          splitLine: {
            show: false,
            lineStyle: {
              color: ["#093f5a"]
            }
          },
          axisTick: {
            show: false
          },
          axisLine: {
            show: false,
            lineStyle: {
              color: "#609ee9"
            }
          },
          axisLabel: {
            show: false
            // show: true,
          }
        },
        series: [
          {
            name: "avg",
            type: "line",
            smooth: true,
            showSymbol: false,
            symbol: "circle",
            symbolSize: 2,
            data: this.curve,

            itemStyle: {
              normal: {
                color: "#fff"
              }
            },
            lineStyle: {
              normal: {
                width: 2
              }
            }
          },
          {
            name: "avg",
            type: "line",
            smooth: true,
            showSymbol: false,
            symbol: "circle",
            symbolSize: 2,
            data: this.curve1,

            itemStyle: {
              normal: {
                color: "#fff"
              }
            },
            lineStyle: {
              normal: {
                width: 2
              }
            }
          },
        ]
      });
      setTimeout(() => {
        this.echartCurve && this.echartCurve.resize();
      }, 20);
    },
    // 时间转换
    time(date, noHour) {
      var y = date.getFullYear();
      var m = date.getMonth() + 1;
      m = m < 10 ? "0" + m : m;
      var d = date.getDate();
      d = d < 10 ? "0" + d : d;
      var h = date.getHours();
      h = h < 10 ? "0" + h : h;
      var minute = date.getMinutes();
      minute = minute < 10 ? "0" + minute : minute;
      var second = date.getSeconds();
      second = second < 10 ? "0" + second : second;
      let time = noHour
        ? y + "-" + m + "-" + d
        : y + "-" + m + "-" + d + " " + h + ":" + minute + ":" + second;
      return time;
    },
    init() {
      //关键三
      let echartCurve = this.echartCurve;
      setTimeout(() => {
        window.addEventListener("resize", () => {
          echartCurve && echartCurve.resize();
        });
      }, 20);
    }
  }
};
</script>

<style lang="scss" scoped>
.readingChange {
  position: absolute;
  left: 0.1rem;
  bottom: 0.1rem;
  width: 4.8rem;
  height: 2.38rem;
  padding: 0.11rem 0.16rem;
  box-sizing: border-box;
  @include borderSolid(1px, "op2MainColor");
  background: rgba(5, 29, 40, 0.8);
  border-radius: 2px;
  img {
    width: 0.18rem;
    height: 0.18rem;
  }
  .echartsBox {
    height: 50%;
    border: 1px solid rgba(255, 255, 255, 0.4);
    display: flex;
    align-items: center;
  }
  .echartsDate {
    display: flex;
    justify-content: space-between;
    margin-top: 0.05rem;
    font-size: 0.12rem;
    color: rgba(255, 255, 255, 0.6);
  }
  .tag {
    display: flex;
    justify-content: space-between;
    margin-bottom: 0.11rem;
    color: #fff;
    .tag_txt {
      height: 0.32rem;
      line-height: 0.32rem;
    }
    img {
      cursor: pointer;
    }
  }
  .nodata {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%);
    font-size: 14px;
    color: #909399;
  }
  // 时间组件样式修改
  /deep/.el-input__inner {
    height: 0.32rem;
    line-height: 0.32rem;
    padding: 0 10px;
    color: #fff;
    background-color: transparent;
    @include borderSolid(1px, "op2MainColor");
  }
  /deep/.el-date-editor .el-range-input {
    background: none;
    color: #fff;
  }
  /deep/.el-date-editor .el-range-separator {
    color: #fff;
  }
}
.readingChangeSmall {
  padding: 0;
  width: 1rem;
  height: 0.32rem;
  @include borderSolid(1px, "op2MainColor");
  background: rgba(5, 29, 40, 0.8);
  @include fontColor("mainColor");
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  img {
    margin-right: 0.05rem;
  }
}

.changeTime {
  width: 100%;
  display: flex;
  align-items: center;
  margin-bottom: 0.1rem;
  .AMark {
    display: flex;
    align-items: center;
    width: 0.42rem;
    justify-content: space-around;
    margin-left: 0.2rem;
    color: #fff;
    .mark {
      position: relative;
      width: 0.1rem;
      height: 0.1rem;
      .heng {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 0.17rem;
        height: 0.03rem;
        border-radius: 0.01rem;
      }
      .yuan {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 0.08rem;
        height: 0.08rem;
        border-radius: 50%;
      }
      .red {
        background-color: #ff3211;
      }
      .yellow {
        background-color: #ffe711;
      }
      .blue {
        @include backgroundColor("mainColor");
      }
    }
  }
}

.readingBottom {
  bottom: auto;
  bottom: 0.5rem;
}
</style>