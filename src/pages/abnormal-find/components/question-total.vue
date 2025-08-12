<template>
  <div
    class="question-total"
    :style="{ height: isPackUp ? '.65rem' : 'calc(100% - 2.8rem)' }"
  >
    <div class="question-title">
      <div class="text">问题统计</div>
      <img :src="require('../images/'+$store.state.themes+'/border_top.png')" alt="" />
    </div>
    <div class="question-content" v-if="!isPackUp">
      <!-- <img class="shadow" :src="require('../images/'+$store.state.themes+'/shadow_top.png')" alt="" />
      <img
        class="shadow shadow-bottom"
        :src="require('../images/'+$store.state.themes+'/shadow_bottom.png')"
        alt=""
      /> -->
      <!-- 问题分类 -->
      <div class="title" :class="{'title-green':$store.state.themes == 'green'}">问题分类</div>
      <div id="questionClassify" style="width: 100%; height: 40%"></div>
      <!-- 发现问题趋势 -->
      <div class="title" :class="{'title-green':$store.state.themes == 'green'}">发现问题趋势</div>
      <!-- <div class="avgDaily">日均发现问题 {{(questionNum/queryDays).toFixed(0)}}</div> -->
      <div id="questionFind" style="width: 100%; height: 40%; margin-top:0.32rem"></div>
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
export default {
  props: {
    questionTotal: {
      default: {},
      type: Object,
    },
    industryList:{
      default:[],
      type: Array
    },
    timeObj: {
      default: {},
      type: Object,
    },
  },
  data() {
    return {
      questionClassify: null, // 问题分类
      questionClassifyNameList: [], // 问题分类名称
      questionClassifyNumList: [], // 问题分类数量
      questionFind: null, // 发现问题趋势
      questionFindDataTime: [], // 发现问题趋势时间
      questionFindDataTotal: [], // 发现问题趋势数量
      isPackUp: false, // 是否收起
      questionNum:0, // 发现问题趋势总数
      queryDays:7, // 查询天数
    };
  },
  watch: {
    questionTotal() {
      if (JSON.stringify(this.questionTotal) != "{}") {
        this.questionClassifyNameList = []
        this.questionClassifyNumList = []
        this.questionTotal.map && this.questionTotal.map.forEach(item=>{       
          // this.industryList.forEach(t=>{
          //   if(item.name == t.idenValue){          
              this.questionClassifyNameList.push(item.name)
              this.questionClassifyNumList.push({
                name: item.name,
                value: item.num,
              })
          //   }
          // })

        })
        this.questionClassifyChart();
        if (
          this.questionTotal.resultNumList &&
          this.questionTotal.resultNumList.length
        ) {
          this.questionNum = 0
          let startTime = this.timeObj.startTime ? this.timeObj.startTime : "2020-01-01"
          let endTime = this.timeObj.endTime ? this.timeObj.endTime : Moment().format('YYYY-MM-DD')
          this.getdiffdate(startTime, endTime);
          this.questionTotal.resultNumList.forEach(item => {
            this.questionNum += item.num
            this.questionFindDataTime.some((item1, index) => {
              if (item.photoTime == item1) {
                this.questionFindDataTotal[index] = item.num
                return true;
              }
            });
          });
          this.questionFindChart();
        }else{
          this.questionNum = 0
          this.questionFindDataTime = [] // 发现问题趋势时间
          this.questionFindDataTotal = [] // 发现问题趋势数量
          this.questionFindChart();
        }
      }
    }
  },
  mounted() {
    // let questionArr = ["水务", "变电站", "未定义", "越秀", "黄花岗"];
    // for (let i = 0; i <= 4; i++) {
    //   this.questionClassifyNameList.push(questionArr[i]);
    //   this.questionClassifyNumList.push({
    //     name: questionArr[i],
    //     value: parseInt(100 * Math.random()),
    //   });
    // }
    this.questionClassifyChart();
    this.questionFindChart();
    this.init();
  },
  methods: {
    packUp() {
      this.isPackUp = !this.isPackUp;
      if (this.isPackUp) {
        return;
      }
      setTimeout(() => {
        this.questionClassifyChart();
        this.questionFindChart();
        this.init();
      }, 500);
    },
    // 问题分类环形图
    questionClassifyChart() {
      this.questionClassify = Echarts.init(
        document.getElementById("questionClassify")
      );
      this.questionClassify.setOption({
        legend: {
          type: "scroll",
          orient: "vertical",
          right: 10,
          top: "center",
          // bottom:3,
          icon: "circle",
          itemHeight: 12,
          textStyle: {
            fontSize: 11,
            color: "#fff",
          },
          data: this.picOrVideoNameList,
          formatter: function(name){
      　　　　return name.length>6?name.substr(0,5)+"...":name;
      　　}
        },

        series: [
          {
            type: "pie",
            radius: ["45%", "80%"],
            center: ["50%", "50%"], //图的位置，距离左跟上的位置
            avoidLabelOverlap: false,
            label: {
              show: false,
              formatter: "{c}\n{b}",
              position: "center",
              lineHeight: 14,
              emphasis: {
                show: true,
                textStyle: {
                  fontSize: "14",
                  fontWeight: "bold",
                },
              },
            },
            itemStyle: {
              normal: {
                  // 随机显示
                  // color:function(d){return "#"+Math.floor(Math.random()*(256*256*256-1)).toString(16);}
                
                  // 定制显示（按顺序）
                //   color: function(params) { 
                //       var colorList = ['#C33531','#EFE42A','#64BD3D','#EE9201','#29AAE3', '#B74AE5','#0AAF9F','#E89589','#16A085','#4A235A','#C39BD3 ','#F9E79F','#BA4A00','#ECF0F1','#616A6B','#EAF2F8','#4A235A','#3498DB' ]; 
                //       return colorList[params.dataIndex] 
                // }
              },
            },
            right: "30%",
            labelLine: {
              show: false,
            },
            // data: picOrVideoNumList,
            data: this.questionClassifyNumList,
          },
        ],
        color: [
          "#ffe433",
          "#ba50ff",
          "#ff6695",
          "#33d2ff",
          "#338cff",
          "#fc7d33",
        ],
      });
    },
    // 巡检曲线折现图
    questionFindChart() {
      this.questionFind = Echarts.init(document.getElementById("questionFind"));
      this.questionFind.setOption({
        grid: {
          top: "3%",
          left: "3%",
          right: "3%",
          bottom: "1%",
          containLabel: true,
        },
        tooltip: {
          trigger: "axis",
          padding: [2, 10],
          textStyle: {
            fontSize: 16,
          },
          axisPointer: {
            lineStyle: {
              width: 0,
            },
          },
        },
        xAxis: {
          type: "category",
          boundaryGap: false,
          data: this.questionFindDataTime,
          axisLine: {
            show: false,
          },
          splitArea: {
            show: true,
            areaStyle: {
              color: this.$store.state.themes == 'blue' ? ["rgba(0, 153, 232, 0.1)"] : ["rgba(17, 255, 241, 0.1)"],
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
                // console.log("value: ", value);
                let time = value.split("-");
                return `                    ${time[0]}${time[1]}${time[2]}`;
              }
              if (index === this.questionFindDataTime.length - 1) {
                let time = value.split("-");
                return `${time[0]}${time[1]}${time[2]}                    `;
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
        series: [
          {
            type: "line",
            smooth: 0.6,
            symbol: "none",
            lineStyle: {
              color: this.$store.state.themes == 'blue' ? "#1CC1FF" : "#10FFF2",
              width: 1.5,
            },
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
                      color: this.$store.state.themes == 'blue' ? "rgba(0, 153, 232, 0.2)" : "rgba(17, 255, 241, 0.4)",
                    },
                    {
                      offset: 1,
                      color: this.$store.state.themes == 'blue' ? "rgba(0, 153, 232, 0)" : "rgba(17, 255, 241, 0)",
                    },
                  ],
                  false
                ),
              },
            },
            data: this.questionFindDataTotal,
          },
        ],
      });
    },
    getdiffdate(stime, etime) {
      this.questionFindDataTotal = [];
      this.questionFindDataTime = [];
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
        this.questionFindDataTotal[i] = 0;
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
      this.questionFindDataTime = diffdate;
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
          setTimeout(() => {
            this.questionClassify && this.questionClassify.resize();
            this.questionFind && this.questionFind.resize();
          }, 100);
          setTimeout(() => {
            this.questionClassify && this.questionClassify.resize();
            this.questionFind && this.questionFind.resize();
          }, 200);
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
    padding: 0.2rem 0;
    box-sizing: border-box;
    @include bgUrl("../images/", "/content_bg.png");
    background-repeat: no-repeat;
    background-size: 100% 100%;
    .title {
      // width: 90%;
      height: 0.24rem;
      display: flex;
      align-items: center;
      padding-left: 0.2rem;
      background: linear-gradient(rgba(0, 153, 232, 0.3) 0%, rgba(0, 153, 232, 0.1) 100%);
    }
    .title-green{
      background: linear-gradient(rgba(0, 224, 232, 0.3) 0%, rgba(0, 224, 232, 0.1) 100%);
    }
    .avgDaily {
      margin: 0.16rem;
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