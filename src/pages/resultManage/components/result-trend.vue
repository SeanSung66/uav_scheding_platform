<template>
  <div class="result-trend" :style="{height:isPackUp ? '.65rem' : '2.65rem'}">
    <div class="result-title">
      <div class="text">巡检数据变化趋势</div>
      <img :src="require('../images/'+$store.state.themes+'/border_top.png')" alt="" />
    </div>
    <div class="content" v-if="!isPackUp">
      <!-- <img class="shadow" :src="require('../images/'+$store.state.themes+'/shadow_top.png')" alt="" />
      <img
        class="shadow shadow-bottom"
        :src="require('../images/'+$store.state.themes+'/shadow_bottom.png')"
        alt=""
      /> -->
      <div
        id="inspectionChart"
        style="width: 100%; height: 90%; margin: 0.1rem 0"
      ></div>
    </div>
    <div class="bottom-swith">
      <img
        v-if="!isPackUp"
        @click="packUp"
        :src="require('../images/'+$store.state.themes+'/bottom_on.png')"
        alt=""
      />
      <img
        v-if="isPackUp"
        @click="packUp"
        :src="require('../images/'+$store.state.themes+'/bottom_off.png')"
        alt=""
      />
    </div>
  </div>
</template>

<script>
import Echarts from "echarts";
import Moment from 'moment'
export default {
  props: {
    timeObj: {
      default: {},
      type: Object,
    },
  },
  data() {
    return {
      isPackUp: false, // 是否收起
      inspectionChart: null, // 巡检曲线图
      inspectionDataTime: [], // 巡检曲线折现图时间数据
      inspectionDataTotal: { // 巡检曲线折现图数据
        orthoMap: [],
        panoramaMap: [],
        photoMap: [],
        pointCloudMap: [],
        tiltMap: [],
        vectorMap: [],
        videoMap: [],
      },
    };
  },
  watch: {
    timeObj: {
  　　handler(newVal,oldVal) {
        this.getdiffdate(
          this.timeObj.startTime,
          this.timeObj.endTime
        );
        this.inspectionCurveEcharts()
        this.init()
  　　},
　　	immediate: true
    }
  },
  created() {
    this.seriesConfigList = []
    this.inspectionDataColor = {
      videoMap: {
        txt: "视频",
        color: "#00faf2"
      },
      photoMap: {
        txt: "照片",
        color: "#1CC1FF"
      },
    }
  },
  methods: {
    packUp() {
      this.isPackUp = !this.isPackUp;
      this.$emit('onpackUp', this.isPackUp)
      if(this.isPackUp){
        return
      }
      setTimeout(() => {
        this.inspectionCurveEcharts();
        this.init();
      },500);
    },
    // 巡检曲线
    async inspectionCurveEcharts() {
      this.seriesConfigList = []
      let res = await this.$get("/dataCenter/inspect", {
        ...this.timeObj
      });
      if (res.code == 20000) {
        for(let key in res.param) {
          if( res.param[key].length ){
            res.param[key].forEach((item) => {
              this.inspectionDataTotal[key] = this.inspectionDataTime.map((time, index) => {
                return item.oneDay == time ? item.num : 0
              });
            });
          } else {
            this.inspectionDataTotal[key] = this.inspectionDataTime.map((time, index) => {
              return 0
            });
          }
          // 暂时只有视频和图片是巡检的数据，所以只需要显示图片和视频
          if(key === 'photoMap' || key === 'videoMap'){
            this.seriesConfigList.push({
              type: "line",
              smooth: 0.6,
              symbol: "none",
              lineStyle: {
                color: this.inspectionDataColor[key].color,
                width: 1.5,
              },
              name: this.inspectionDataColor[key].txt,
              markLine: {
                symbol: ["none", "none"],
                label: { show: false },
              },
              areaStyle: {
                normal: {
                  color: new Echarts.graphic.LinearGradient(
                    0,
                    0,
                    0,
                    1,
                    [
                      {
                        offset: 0,
                        color: this.$store.state.themes === 'blue' ? "rgba(28, 193, 255, 0.2)" : "rgba(17, 255, 241, 0.2)",
                      },
                      {
                        offset: 1,
                        color: "rgba(255, 255, 255, 0)",
                      },
                    ],
                    false
                  ),
                },
              },
              data: this.inspectionDataTotal[key],
            })
          }
        }
      } else {
        this.$message.error(res.msg);
        for(let key in this.inspectionDataTotal){
          this.inspectionDataTotal[key] = this.inspectionDataTotal[key].map((item) => {
            return 0
          })
        }
      }
      this.drawInspectionChart();
    },
    // 巡检曲线折现图
    drawInspectionChart() {
      this.inspectionChart = Echarts.init(document.getElementById("inspectionChart"));
      let legend = []
      let legendColor = []
      for(let key in this.inspectionDataColor){
        legend.push(this.inspectionDataColor[key].txt)
        legendColor.push(this.inspectionDataColor[key].color)
      }
      this.inspectionChart.setOption({
        color: legendColor,
        grid: {
          top: "3%",
          left: "3%",
          right: "3%",
          bottom: "1%",
          containLabel: true,
        },
        tooltip: {
          trigger: 'axis',
          padding: [2, 10],
          textStyle: {
            fontSize: 16
          },
          axisPointer: {
            lineStyle: {
              width: 0,
            },
          },
        },
        legend: {
          textStyle: {
            color: legendColor,
          },
          top: "5%",
          data: legend
        },
        xAxis: {
          type: "category",
          boundaryGap: false,
          data: this.inspectionDataTime,
          axisLine: {
            show: false,
          },
          splitArea: {
            show: true,
            areaStyle: {
              color: this.$store.state.themes == 'blue' ? ["rgba(0, 153, 232, 0.1)"] : ["rgba(0, 174, 187, 0.1)"],
            },
          },
          axisLabel: {
            color: "rgba(255, 255, 255, 0.6)",
            interval: 6,
            showMaxLabel: true,
            showMinLabel: true,
            //X轴标签 label 做了特殊处理，防止左右溢出
            formatter: (value, index) => {
              if (index === 0) {
                let time = value.split("-");
                return `                 ${time[0]}${time[1]}${time[2]}`;
              }
              if (index === this.inspectionDataTime.length - 1) {
                let time = value.split("-");
                return `${time[0]}${time[1]}${time[2]}                `;
              }
            },
          },
          axisTick: {
            show: false,
          },
        },
        yAxis: {
          type: "value",
          boundaryGap: [0, "10%"],
          axisLine: {
            show: false,
          },
          splitLine: {
            show: false,
          },
          axisLabel: {
            show: false,
          },
          axisTick: {
            show: false,
          },
          length: 20,
        },
        visualMap: {
          type: "piecewise",
          show: false,
          dimension: 0,
          seriesIndex: 0,
        },
        series: this.seriesConfigList
      });
    },
    getdiffdate(stime, etime) {
      for(let key in this.inspectionDataTotal){
        this.inspectionDataTotal[key] = this.inspectionDataTotal[key].map((item) => {
          return 0
        })
      }
      this.inspectionDataTime = [];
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
      this.inspectionDataTime = diffdate;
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
    // echarts 初始化
    init() {
      setTimeout(() => {
        window.addEventListener("resize", () => {
          this.inspectionChart && this.inspectionChart.resize();
        });
      }, 20);
    },
    // 时间戳换年月日
    /**
     * date: 时间戳
     * connect：连接字符
     * year是否需要年
     */
    toYYMMDD(date, connect, year) {
      let Y = `${date.getFullYear()}${connect}`;
      let M = `${
        date.getMonth() + 1 < 10
          ? "0" + (date.getMonth() + 1)
          : date.getMonth() + 1
      }${connect}`;
      let D = `${date.getDate() < 10 ? "0" + date.getDate() : date.getDate()}`;
      // let h = date.getHours() + ':';
      // let m = date.getMinutes() + ':';
      // let s = date.getSeconds();
      if (year) {
        return `${Y}${M}${D}`;
      } else {
        return `${M}${D}`;
      }
    },
  },
  // 移除监听
  destroyed() {
    window.removeEventListener("resize", this.init, 20);
  },
};
</script>

<style lang="scss" scoped>
.result-trend {
  width: 100%;
  height: 2.65rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  margin-top: .15rem;
  position: relative;
  z-index: 2;
  transition: height .5s;
  font-size: .14rem;
  // @include backgroundColor("op2MainColor");
  .result-title {
    width: 100%;
    height: 0.42rem;
    position: relative;
    .text {
      position: absolute;
      left: 0.16rem;
      bottom: 0.06rem;
    }
    img {
      width: 100%;
      height: 100%;
    }
  }
  .date-picker{
    margin: .4rem .3rem .16rem .25rem;
    width: 85%;
  }
  /deep/ .el-range-input{
    color: #fff;
    background-color: transparent;
  }
  /deep/ .el-range-separator{
    color: #606266;
  }
  /deep/.el-input__inner{
    background: none;
    @include borderSolid(1px, "op2MainColor");
  }
  .bottom-swith {
    width: 100%;
    height: 0.23rem;
    img {
      width: 100%;
      height: 100%;
      cursor: pointer;
    }
  }
  .content {
    flex: 1;
    height: 0;
    display: flex;
    justify-content: center;
    width: 100%;
    position: relative;
    @include bgUrl("../images/", "/content_bg.png"); // 之前的绿色版里用颜色值
    background-size: 100% 100%;
    .content-text{
      width: 100%;
    }
    .shadow {
      width: 100%;
      height: 0.48rem;
      position: absolute;
      top: 0;
      left: 0;
    }
    .shadow-bottom {
      top: auto;
      bottom: 0;
    }
    .data_item {
      position: relative;
      border: 1px solid rgba(0, 255, 182, 0.2);
      box-sizing: border-box;
      height: 1.46rem;
    }
  }
}
.icon {
  width: 80%;
  margin-left: 10%;
  margin: 10%;
}
</style>