<template>
  <div
    class="question-total"
    :style="{ height: isPackUp ? '.65rem' : 'calc(100% - 2.6rem)' }"
  >
    <div class="question-title">
      <div class="text">数据统计</div>
      <img :src="require('../images/'+$store.state.themes+'/border_top.png')" alt="" />
    </div>
    <div class="question-content" v-if="!isPackUp">
      <!-- <img class="shadow" :src="require('../images/'+$store.state.themes+'/shadow_top.png')" alt="" />
      <img
        class="shadow shadow-bottom"
        :src="require('../images/'+$store.state.themes+'/shadow_bottom.png')"
        alt=""
      /> -->
      <div class="content-top">
        <div 
          v-for="(item, index) in typeList"
          class="top-item"
          :key="index"
        >
          <span class="icon_bg">
            <img :src="item.urlActive" alt="" class="icon">
          </span>
          <span class="item-right">
            <span class="txt">{{item.txt}}</span>
            <span class="num">{{item.num}}</span>
          </span>
        </div>
      </div>
      <div
        id="dataTotalChart"
        style="width: 99%; height: calc(100% - 2.5rem);"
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
import Moment from "moment";
import {typeList} from "../config"
export default {
  props: {
    timeObj: {
      default: {},
      type: Object,
    },
  },
  data() {
    return {
      typeList,
      isPackUp: false, // 是否收起
      questionNum:0, // 发现问题趋势总数
      queryDays:7, // 查询天数
      dataTotalChart: null,  // 数据统计图例
      dataTotalChartData: {  // 数据统计条形图数据
        nameList: [],  // 名字
        numList: [],  // 数据
      },
    };
  },
  watch: {
    timeObj: {
  　　handler(newVal,oldVal) {
        this.dataTotalEChart()
        this.init()
  　　},
　　	immediate: true
    }
  },
  methods: {
    packUp() {
      this.isPackUp = !this.isPackUp;
      this.$emit('onpackUp', this.isPackUp)
      if (this.isPackUp) {
        return;
      }
      setTimeout(() => {
        this.init();
        this.dataTotalEChart();
      },500);
    },
    // 数据统计柱状图
    async dataTotalEChart() {
      let res = await this.$get("/dataCenter/total", {
        ...this.timeObj
      });
      if (res.code == 20000) {
        this.dataTotalChartData = {
          nameList: [],
          numList: [],
        }
        for(let key in res.param.dataTotal) {
          for(let i = 0; i < this.typeList.length; i++){
            if(this.typeList[i].keyName === key){
              this.dataTotalChartData.nameList.push(this.typeList[i].txt)
              this.dataTotalChartData.numList.push(res.param.dataTotal[key])
              this.typeList[i].num = res.param.dataTotal[key]
              break
            }
          }
        }
      } else {
        this.$message.error(res.msg);
        this.dataTotalChartData = {
          nameList: [],
          numList: [],
        }
        this.typeList = this.typeList.map((item, index) => {
          return {
            ...item,
            num: 0
          }
        })
      }
      this.drawDataTotalChart();
    },
    // 巡检曲线折现图
    drawDataTotalChart() {
      this.dataTotalChart = Echarts.init(document.getElementById("dataTotalChart"));
      function getRandomColor() {
        var r = Math.floor(Math.random() * 256);
        var g = Math.floor(Math.random() * 256);
        var b = Math.floor(Math.random() * 256);
        return "rgba(" + r + ',' + g + ',' + b + ','
      }
      let arr = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      let barStartColor = [];
      let barEndColor = [];
      this.dataTotalChartData.nameList.forEach(item=>{
        let str = getRandomColor()
        barStartColor.push(`${str}.6)`)
        barEndColor.push(`${str}1)`)
      })
      this.dataTotalChart.setOption({
        grid: {
          top: "20%",
          left: "-10%",
          right: "0%",
          bottom: "1%",
          containLabel: true,
        },
        xAxis: {
          type: 'category',
          data: this.dataTotalChartData.nameList,
          axisLine: {
            lineStyle: {
              color: "#fff",
            },
          },
          splitLine:{
            show:false
          }
        },
        yAxis: {
          type: 'value',
          show: false,
          // splitLine:{
          //   show:false
          // }
        },
        series: [{
          data: this.dataTotalChartData.numList,
          type: 'bar',
          barWidth : 20,//柱图宽度
          itemStyle: {
            normal: {
              label: {
                show: true,
                position: "top",
                textStyle: {	    //数值样式
                  color: '#fff',
                }
              },
              color: function (params) {
                return new Echarts.graphic.LinearGradient(0, 0, 1, 0, [
                  {
                    offset: 0,
                    color: barStartColor[params.dataIndex],
                  },
                  {
                    offset: 1,
                    color: barEndColor[params.dataIndex],
                  },
                ]);
              },
            },
          },
        }]
      });
    },
    // echarts 初始化
    init() {
      setTimeout(() => {
        window.addEventListener("resize", () => {
          this.dataTotalChart && this.dataTotalChart.resize();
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
.question-total {
  width: 100%;
  // height: 64vh;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: height 0.5s;
  font-size: .14rem;
  .question-content {
    width: 100%;
    flex: 1;
    height: 0;
    position: relative;
    padding: 0.2rem .24rem;
    box-sizing: border-box;
    @include bgUrl("../images/", "/content_bg.png"); // 之前的绿色版里用颜色值
    background-size: 100% 100%;
    .content-top {
      display: flex;
      flex-wrap: wrap;
      height: 2.6rem;
      .top-item{
        display: flex;
        justify-content: flex-start;
        width: 50%;
        margin-bottom: .16rem;
        .icon_bg{
          display: flex;
          justify-content: center;
          align-items: center;
          width: .48rem;
          height: .48rem;
          border-radius: 50%;
          @include backgroundColor("op1MainColor");
          margin-right: .16rem;
          .icon {
            width: .24rem;
          }
        }
        .txt {
          display: block;
          color: rgba(255, 255, 255, 0.8);
          font-size: .14rem;
          margin-bottom: .08rem;
        }
        .num {
          font-size: .2rem;
          @include fontColor("mainColor");
        }
      }
    }
    .content-bottom{
      height: 30%;
      margin-bottom: .1rem;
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
  }
  .question-title {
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
  .bottom-swith {
    width: 100%;
    height: 0.23rem;
    img {
      width: 100%;
      height: 100%;
      cursor: pointer;
    }
  }
}
</style>