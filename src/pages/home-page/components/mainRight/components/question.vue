<template>
  <div class="question">
    <div class="date_picker" v-show="false">
      <el-date-picker
        style="width: 100%"
        class="date-picker"
        v-model="queryDate"
        type="daterange"
        size="mini"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="yyyy-MM-dd"
        @change="changeDate">
      </el-date-picker>
    </div>
    <div class="summary" v-if="false">
      <div
        :class="['summary_item', {'active': summarySelected == item.name}, `summary_item_bg_${i}`]"
        v-for="(item, i) in summaryData"
        :key="i"
        @click="handleClickSummary(item, i)"
      >
        <div class="triangle-right" v-if="summarySelectedIndex == i"></div>
        <div class="item-title">{{item.name}}</div>
        <div class="progress">
          <el-progress
            :percentage="item.progress"
            :show-text="false"
          ></el-progress>
        </div>
        <div class="value">{{item.num}}</div>
      </div>
    </div>
    <div class="listing">
      <!-- 切换展示的切换条件 -->
      <!-- <div class="changeTitle">
        <select class="selectLevel" v-model="summaryName" name="selectLevel">
          <option
            v-for="(item, index) in summaryNameList"
            :key="index"
            :value="item"
          >
            {{ item }}
          </option>
        </select>
        <div class="clickTime">
          <span
            :class="{ activeTime: clickTime == '7' }"
            @click="changeTime('7')"
            >最近7天</span
          >
          <span
            :class="{ activeTime: clickTime == '30' }"
            @click="changeTime('30')"
            >最近30天</span
          >
        </div>
      </div> -->
      <!-- 问题清单Echarts -->
      <div class="problem_chart_container" v-show="false">
        <div id="questionListing" class="problem-charts"></div>
        <div class="legend-container">
          <div class="legend-main">
            <div class="legend-item" v-for="(item, i) in questionNameList" :key="i">
              <div class="legend-icon" :style="`background: ${colorList[i%5]}`"></div>
              <span :title="item">{{item}}</span>
            </div>
          </div>
        </div>
      </div>
      <!-- 问题数量统计 -->
      <div class="todayStatistics">
        <div class="item_left">
          <div class="data_item blue">
            <div class="left">
              <img :src="require('./img/common/error.png')" alt=""/>
            </div>
            <div class="right">
              <div class="title1">发现着火点</div>
              <span class="num">{{fireFindNum}}</span>
            </div>
          </div>
          <div class="data_item green">
            <div class="left">
              <img :src="require('./img/common/finish.png')" alt=""/>
            </div>
            <div class="right">
              <div class="title1">发现烟雾</div>
              <span class="num">{{smokeFindNum}}</span>
            </div>
          </div>
        </div>
        <div class="item_right">
          <div id="solveRate" style="width: 90%;height:90%"></div>
        </div>
      </div>
      <!-- 问题列表 -->
      <div class="questionList">
        <div class="list-container" @mouseenter="mouseEnter" @mouseleave="mouseLeave">
          <div ref="scrollList" :class="['listBox', {'animate': scrollAnimate}]">
            <div :class="['list-item', {'active': questionSelected == item.problemId}]" v-for="(item, index) in problemList" :key="index" @click="handleClickQuestion(item)">
              <div class="top">
                <div class="problem-type">
                  <span>{{item.sourceName}}</span>
                </div>
                <div class="info">{{item.problemName}}</div>
                <div class="solve">
                  <div :class="`round round-${item.problemStatus}`"></div>
                  <div class="solveText">
                    {{solveList[item.problemStatus]}}
                  </div>
                </div>
              </div>
              <div class="bottom">
                <span>{{item.tagName}}</span>
                <span>{{item.createTime}}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Moment from "moment";
import Echarts from "echarts";
import "echarts-liquidfill";

export default {
  data() {
    return {
      summaryNameList: [], // 汇总名称
      summaryNumList: [], // 汇总数量
      summaryNumBacList: [], // 汇总背景条
      // summaryName: "", // 清单筛选名称
      questionListing: null, // 问题清单环形图
      questionNameList: [], // 问题清单名称
      questionNumList: [], // 问题清单数量
      solveRate:null, // 解决率Echarts
      clickTime: "7",
      questionSelected: null, // 当前选中问题
      summarySelected: null,
      summarySelectedIndex: 0,
      summaryData: [
        {
          name: '国土',
          num: 0,
        },{
          name: '城管',
          num: 0,
        },{
          name: '环保',
          num: 0,
        },{
          name: '水务',
          num: 0,
        },{
          name: '交通',
          num: 0,
        },{
          name: '公安',
          num: 0,
        },{
          name: '应急',
          num: 0,
        }
      ],
      problemList: [],
      scrollAnimate: true,
      queryDate: null,
      startTime: '',
      endTime: '',

      issueTotalNum: 0, // 发现预警
      resolvedIssueTotalNum: 0, // 解决预警
      resolvedIssueRate: 0, // 完成率
      heighlightIndex: 0,
      solveList: ['未识别', '没问题', '有问题', '已解决'],
      haveSelectEvent: false,
      canChangeSummary: true,
      colorList: [
        "#1067FF",
        "#00E5FF",
        '#51EB02',
        "#F1B806",
        "#F76E2E",
      ],
      fireFindNum:0,
      smokeFindNum:0,
      fireRate:19,
    };
  },
  props:{
    rightShowOrhidden:{
      default:false,
      type:Boolean
    },
    activeName:{
      default:'0',
      type:String
    }
  },
  watch: {
    activeName(){
      if(this.activeName == '0'){
        this.$nextTick(()=>{
          this.questionListing && this.questionListing.resize()
          this.solveRate && this.solveRate.resize()
          this.init()
        })
      }
    },
    // summaryName() {
    //   this.$nextTick(() => {
    //     this.freshEchart();
    //     this.init();
    //   });
    // },
    rightShowOrhidden(){
      if(!this.rightShowOrhidden){
        this.$nextTick(()=>{
          this.questionListing && this.questionListing.resize()
          this.solveRate && this.solveRate.resize()
          this.init()
        })
      }else{
        window.removeEventListener("resize", this.init, 20);
      }
    },
    startTime() {
      this.getStationIdentifyList();
    },
    endTime() {
      this.getStationIdentifyList();
    },
    summarySelected() {
      this.getStationIdentifyItem();
    },
  },
  methods: {
    //  环形图
    changeTime(val) {
      this.clickTime = val;
      this.freshEchart();
    },
    // 模拟echarts数据
    freshEchart() {
      let num = [13, 34, 12, 45, 37, 50, 20];
      this.questionNumList = [];
      let index = 0;
      for (let i = 0; i < this.questionNameList.length; i++) {
        index = parseInt(6 * Math.random());
        this.questionNumList.push({
          name: this.questionNameList[i],
          value: num[index],
        });
      }
      // console.log(this.questionNumList);
      this.questionListingChart();
    },
    // 问题清单环形图
    questionListingChart() {
      this.questionListing = this.questionListing ? this.questionListing :  Echarts.init(document.getElementById("questionListing"));
      this.questionListing.setOption({ 
        // legend: {
        //   orient: "vertical",
        //   type: "scroll",
        //   right: 10,
        //   top: "center",
        //   // bottom:3,
        //   padding: 10,
        //   icon: "circle",
        //   itemHeight: 10,
        //   textStyle: {
        //     // width: 5,
        //     fontSize: 12,
        //     color: "#fff",
        //     // overflow: 'truncate'
        //   },
        //   data: this.questionNameList,
        //   // formatter: function(name){
        //   //   return name.length>3?name.substr(0,3)+"...":name;
        //   // }
        //   formatter: function (params) {
        //     // 字数过多换行展示
        //     var newParamsName = "";// 最终拼接成的字符串
        //     var paramsNameNumber = params.length;// 实际标签的个数
        //     var provideNumber = 10;// 每行能显示的字的个数
        //     var rowNumber = Math.ceil(paramsNameNumber / provideNumber);// 换行的话，需要显示几行，向上取整
            
        //     // 条件等同于rowNumber>1
        //     if (paramsNameNumber > provideNumber) {
        //       for (var p = 0; p < rowNumber; p++) {
        //         var tempStr = "";// 表示每一次截取的字符串
        //         var start = p * provideNumber;// 开始截取的位置
        //         var end = start + provideNumber;// 结束截取的位置
        //         // 此处特殊处理最后一行的索引值
        //         if (p == rowNumber - 1) {
        //           // 最后一次不换行
        //           tempStr = params.substring(start, paramsNameNumber);
        //         } else {
        //           // 每一次拼接字符串并换行
        //           tempStr = params.substring(start, end) + "\n";
        //         }
        //         newParamsName += tempStr;// 最终拼成的字符串
        //       }
        //     } else {
        //       // 将旧标签的值赋给新标签
        //       newParamsName = params;
        //     }
        //     //将最终的字符串返回
        //     return newParamsName
        //   }

        // },
        series: [
          {
            name: "访问来源",
            type: "pie",
            radius: ["60%", "80%"],
            center: ["50%", "50%"], //图的位置，距离左跟上的位置
            // avoidLabelOverlap: false,
            legendHoverLink: false,
            itemStyle: {
              borderRadius: 20,
              borderColor: 'rgba(5, 29, 40, 0.8)',
              borderWidth: 5
            },
            label: {
              show: false,
              // formatter: "{c}\n{b}",
              formatter: "{c}\n问题数量",
              position: "center",
              lineHeight: 14,
              emphasis: {
                show: true,
                textStyle: {
                  fontSize: "14",
                  fontWeight: "bold",
                  color:"#fff"
                },
              },
            },
            // right: "30%",
            labelLine: {
              show: false,
            },
            data: this.questionNumList,
          },
        ],
        color: [
          "#1067FF",
          "#00E5FF",
          '#51EB02',
          "#F1B806",
          "#F76E2E",
        ],
      });
      this.selectQuestionChart();
    },
    // 设置图表自动高亮及鼠标悬浮高亮事件
    selectQuestionChart() {
      this.heighlightIndex = 0;
      this.changeChartTimer && clearTimeout(this.changeChartTimer);
      if (this.haveSelectEvent) return;
      this.autoSelect();
      this.selectEvent();
      this.haveSelectEvent = true;
    },
    autoSelect() {
      let chart = this.questionListing, that = this;
      this.heighlightTimer && clearInterval(this.heighlightTimer);
      this.heighlightTimer = setInterval(() => {
        
        chart.dispatchAction({
          type: 'highlight',
          dataIndex: that.heighlightIndex,
        });
        chart.dispatchAction({
          type: 'downplay',
          dataIndex: that.heighlightIndex == 0 ? that.questionNameList.length-1 : that.heighlightIndex-1
        });
        this.heighlightIndex = this.heighlightIndex == this.questionNameList.length-1 ? 0 : this.heighlightIndex+1;
        
        if (this.heighlightIndex == 0 && this.canChangeSummary) {
          this.changeChartTimer = setTimeout(() => {
            this.summarySelectedIndex = this.summarySelectedIndex == this.summaryData.length-1 ? 0 : this.summarySelectedIndex+1;
            this.handleClickSummary(this.summaryData[this.summarySelectedIndex], this.summarySelectedIndex)
          }, 3000);
        }
      }, 3000);
    },
    // selectEvent() {
    //   let chart = this.questionListing, that = this;
    //   chart.on('mouseover', function(e) {
    //     console.log('mouseover', e.dataIndex, that.heighlightIndex);

    //     if (e.dataIndex != that.heighlightIndex) {
    //       chart.dispatchAction({
    //         type: 'downplay',
    //         dataIndex: that.heighlightIndex
    //       });
    //       that.heighlightTimer && clearInterval(that.heighlightTimer);
    //     }
    //   });
    //   chart.on('mouseout', function(e) {
    //     that.heighlightIndex = e.dataIndex;
    //     that.autoSelect();
    //   });
    // },
    selectEvent() {
      let chart = this.questionListing, that = this;
      chart.on('mouseover', function(e) {
        that.heighlightTimer && clearInterval(that.heighlightTimer);
        let index = that.heighlightIndex == 0 ? that.questionNameList.length-1 : that.heighlightIndex-1;
        if (e.dataIndex != index) {
          chart.dispatchAction({
            type: 'downplay',
            seriesIndex: 0,
            dataIndex: index
          });
        }
      });
      chart.on('mouseout', function(e) {
        that.heighlightIndex = e.dataIndex == that.questionNameList.length-1 ? 0 : e.dataIndex+1;
        that.autoSelect();
      });
    },
    async solveRateChart(){
      // 冬奥会
      // 请求获取着发现的火点与烟雾的数量
      await this.$get('/aiStreamInfo/totalAiNumber').then(res=>{
        if(res.code == 20000){
          this.fireFindNum = res.param.fireNum
          this.smokeFindNum = res.param.smokeNum
          this.fireRate = parseInt(this.fireFindNum/(this.smokeFindNum+this.fireFindNum) * 100);
        }else{
          console.log("首页获取着火点与烟雾的统计信息失败")
        }
      })
      this.solveRate = Echarts.init(document.getElementById("solveRate"));
      let fireRate = this.fireRate || 0 ;
      this.solveRate.setOption({
        title: {
          text: "{a|着火点占比}\n" + "{b|" + fireRate +"%"+ "}",
          left: "center",
          top: "center",
          textStyle: {
            fontWeight: "normal",
            color: "#BECBE3",
            rich: {
              a: {
                color: "rgba(255, 255, 255, 0.6)",
                align: "center",
                padding: [10, 0, 0, 0],
                fontSize:14,
              },
              b: {
                color: "#FFDC00",
                align: "center",
                fontSize:24,
              },
            },
          },
        },
        series: [
          {
            type: "liquidFill",
            radius: "90%",
            center: ["50%", "50%"],
            data: [0.5,0.5], // data个数代表波浪数
            backgroundStyle: {
              borderWidth: 0,
              color: "transparent",
            },
            color: [
              new Echarts.graphic.LinearGradient(0, 0, 0, 1, [
                {
                  offset: 0,
                  color: "rgba(255, 220, 0, 0.2)",
                },
                {
                  offset: 1,
                  color: "rgba(255, 220, 0, 0.2)",
                },
              ]),
            ],
            textStyle: {
              fontSize: 34,
              fontWeight: "normal",
              color: "#BECBE3",
            },
            outline: {
              show: false,
            },
            label: {
              normal: {
                formatter: "",
                textStyle: {
                  fontSize: 12,
                },
              },
            },
          },
          {
            type: "pie",
            center: ["50%", "50%"],
            radius: ["98%", "100%"],
            hoverAnimation: false,
            data: [
              {
                name: "",
                value: 1,
                labelLine: {
                  show: false,
                },
                itemStyle: {
                  color: "rgba(255, 220, 0, 0.6)",
                },
                emphasis: {
                  labelLine: {
                    show: false,
                  },
                  itemStyle: {
                    color: "rgba(255, 220, 0, 0.6)",
                  },
                },
              },
            ],
          },
        ],
      })
    },
    // echarts 初始化
    init() {
      window.addEventListener("resize", () => {
        this.resizetimer1 && clearTimeout(this.resizetimer1);
        this.resizetimer2 && clearTimeout(this.resizetimer2);
        this.resizetimer1 = setTimeout(() => {
          this.questionListing && this.questionListing.resize();
          this.solveRate && this.solveRate.resize();
        }, 100);
        this.resizetimer2 = setTimeout(() => {
          this.questionListing && this.questionListing.resize();
          this.solveRate && this.solveRate.resize();
        }, 200);
      });
    },


    async getStationIdentifyList() {
      const res = await this.$get(`stationIdentifyRecord/get/totalNums?startTime=${this.startTime}&endTime=${this.endTime}`)
      const { code, param: { total } } = res;
      if (code == 20000) {
        this.summaryData = total;
        if (total.length) {
          let max = 100;
          total.forEach(item => {
            max = item.num > max ? item.num : max;
          })
          total.forEach(item => {
            item.progress = Number((item.num/max*100).toFixed(0))
          })
          this.summarySelected = this.summaryData[0].name;
          this.summarySelectedIndex = 0;
        }
      }
      this.getStationIdentifyItem();
    },
    async getStationIdentifyItem() {
      // 冬奥会舍弃这个函数直接返回
      return
      const res = await this.$get(`/stationIdentifyRecord/get/total/by/type?name=${encodeURIComponent(this.summarySelected)}&startTime=${this.startTime}&endTime=${this.endTime}`)
      // console.log('getStationIdentifyItem', res);
      if(res.code!==20000){
        return 
      }
      const { code, param: { dataProblemDtos, eachMap, issueTotalNum, resolvedIssueRate, resolvedIssueTotalNum } } = res;
      if (code == 20000) {
        this.problemList = dataProblemDtos;
        this.issueTotalNum = issueTotalNum;
        this.resolvedIssueRate = resolvedIssueRate;
        this.resolvedIssueTotalNum = resolvedIssueTotalNum;

        let nameList = [], numList = [];
        for (let key in eachMap) {
          if (eachMap[key]) {
            nameList.push(key);
            numList.push({
              name: key,
              value: eachMap[key],
            });
          }
        }
        this.questionNameList = nameList;
        this.questionNumList = numList;
        this.questionListingChart();
        this.solveRateChart();
      }
    },
    handleClickSummary(item, index) {
      this.summarySelected = item.name;
      this.summarySelectedIndex = index;
    },
    handleClickQuestion(item) {
      console.log(item);
      const { problemId } = item;
      item.id = problemId;
      this.questionSelected = this.questionSelected == problemId ? null : problemId;
      this.$emit('selectQestion', this.questionSelected == null ? null : item);
    },

    // 列表循环滚动
    scroll() {
      this.scrollAnimate = false;
      this.problemList.push(this.problemList[0]);
      this.problemList.shift();
      this.$refs.scrollList.style.marginTop = "0rem";
      setTimeout(() => {
        this.scrollAnimate = true;
        this.$refs.scrollList.style.marginTop = "-0.72rem";
      }, 10);
    },
    mouseEnter() {
      if (this.questionSelected) return;
      this.scrollAnimate = false;
      this.canChangeSummary = !this.canChangeSummary;
      this.scrollTimer && clearInterval(this.scrollTimer);
      this.$refs.scrollList.style.height = "calc(100% + 0.72rem)";
    },
    mouseLeave() {
      if (this.questionSelected) return;
      this.scrollAnimate = true;
      this.canChangeSummary = !this.canChangeSummary;
      this.scrollTimer = setInterval(this.scroll, 3000);
      this.$refs.scrollList.style.height = "";
    },

    // 日期选择
    changeDate(dateArr) {
      if(dateArr){
        this.startTime = dateArr[0]
        this.endTime = dateArr[1]
      } else {
        this.startTime = "2020-01-01"
        this.endTime = Moment().format('YYYY-MM-DD')
      }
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
  mounted() {
    this.startTime = this.toYYMMDD(new Date(new Date() - 30 * 24 * 3600 * 1000), "-", 1)
    this.endTime = this.toYYMMDD(new Date(), "-", 1)
    this.queryDate = [this.startTime, this.endTime]

    let name = ["国土", "城管", "环保", "水务", "交通", "公安", "能源"];
    let num = [13, 34, 12, 45, 37, 50, 20];
    this.summaryNameList = [];
    this.summaryNumList = [];
    // let indexNum = parseInt(6 * Math.random());
    let indexNum = 4;
    let index = 0;
    for (let i = 0; i <= indexNum; i++) {
      index = parseInt(6 * Math.random());
      this.summaryNameList.push(name[index]);
      this.summaryNumList.push(num[index]);
    }
    // this.summaryName = this.summaryNameList[0];
    var max = Math.max.apply(null, this.summaryNumList);
    this.summaryNumList.forEach((item) => {
      this.summaryNumBacList.push(max);
    });
    this.$nextTick(() => {
      this.solveRateChart()
      // this.freshEchart();
      this.init();
    });
    
    // this.scrollTimer = setInterval(this.scroll, 3000);
  },
  // 移除监听
  destroyed() {
    window.removeEventListener("resize", this.init, 20);
    this.scrollTimer && clearInterval(this.scrollTimer);
    this.heighlightTimer && clearInterval(this.heighlightTimer);
  },
};
</script>

<style lang="scss" scoped>
$color-list: (
  0:#51EB02,
  1:#1067FF,
  2:#00E5FF,
  3:#F1B806,
  4:#F76E2E,
  5:#F96EFC,
  6:#fc6e9d,
);

.question {
  display: flex;
  flex-direction: column;
  /deep/.date_picker {
    width: 100%;
    padding: 0 0.16rem;
    margin-bottom: 0.12rem;
    box-sizing: border-box;
    .el-date-editor .el-range-input{
      color: #fff;
    }
    .el-range-input{
      background-color: transparent ;
    }
    .el-range-separator{
      color: #606266 ;
    }
    .el-input__inner{
      background: none;
      @include borderSolid(1px, "op2MainColor");
    }
    .el-input__inner:hover{
      @include borderSolid(1px, "op2MainColor");
    }
  }
  .summary {
    width: 100%;
    display: flex;
    flex-direction: column;
    .summary_item {
      width: 100%;
      height: 0.32rem;
      padding: 0 0.24rem;
      margin-bottom: 0.06rem;
      display: flex;
      box-sizing: border-box;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      transition: linear .2s;
      .triangle-right {
        position: absolute;
        left: 0.1rem;
        width: 0;
        height: 0;
        border-top: 0.05rem solid transparent;
        // border-left: 10px solid;
        @include borderSolidLeft(0.08rem, "mainColor");
        border-bottom: 0.05rem solid transparent;
      }
      .item-title {
        width: 0.5rem;
        height: 0.24rem;
        color: rgba(255,255,255,1);
        font-size: 0.16rem;
        font-weight: 400;
      }
      /deep/.progress {
        width: 2.2rem;
        .el-progress-bar__outer {
          height: 0.06rem !important;
          background: rgba(255,255,255,0.2);
        }
        // .el-progress-bar__inner {
        //   background: linear-gradient(to right, rgba(0,229,255,0.4) 0%, rgba(0,229,255,1) 100%);
        // }
      }
      .value {
        width: 0.3rem;
      }
      &.active {
        @include backgroundColor("op1MainColor");
        .item-title {
          @include fontColor("mainColor");
        }
      }
    }
    @for $i from 0 through 6 {
      /deep/.summary_item_bg_#{$i} {
        .el-progress-bar__inner {
          $color: map-get($color-list, $i);
          background: linear-gradient(to right, rgba($color, 0.4) 0%, $color 100%);
        }
      }
    }
  }
  .title {
    height: 0.32rem;
    width: 100%;
    line-height: 0.32rem;
    padding-left: 0.16rem;
    @include backgroundColor("op1MainColor");
  }
  .listing {
    flex: 1;
    height: 0;
    // padding: 0.1rem 0.1rem 0 0.1rem;
    padding: 0 0.1rem;
    display: flex;
    flex-direction: column;
    .changeTitle {
      display: flex;
      align-items: center;
      justify-content: space-between;
      .selectLevel {
        width: 1.34rem;
        height: 0.24rem;
        font-size: 0.14rem;
        @include fontColor("mainColor");
        padding-left: 0.05rem;
        background-color: transparent;
        @include borderSolid(1px, "op2MainColor");
        &:focus {
          outline: none;
        }
        option {
          color: #000;
        }
      }
      .clickTime {
        flex: 1;
        display: flex;
        justify-content: space-around;
        padding-left: .8rem;
        span {
          cursor: pointer;
        }
        .activeTime {
          @include fontColor("mainColor");
        }
      }
    }
    .todayStatistics {
      height: 1.37rem;
      display: flex;
      // margin-bottom: .12rem;
      .data_item {
        position: relative;
        border: 1px solid rgba(0, 255, 182, 0.2);
        box-sizing: border-box;
      }
      .item_left {
        width: 2.31rem;
        margin-right: 0.08rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        .data_item {
          height: 0.65rem;
          display: flex;
          align-items: center;
          .left {
            height: 100%;
            display: flex;
            justify-content: center;
            align-items: center;
            margin-right: 0.1rem;
            margin-left: 0.08rem;
            img {
              width: 0.49rem;
              height: 0.49rem;
            }
          }
          .right {
            .title1 {
              font-size: 0.14rem;
              color: rgba(255, 255, 255, 0.6);
              margin-bottom: .03rem;
            }
            .num {
              font-size: 0.22rem;
              @include fontColor("mainColor");
            }
          }
          &:first-child {
            margin-bottom: 0.04rem;
          }
          &.blue {
            background: rgba(28,193,255,0.1)
          }
          &.green {
            background: rgba(58,201,50,0.1)
          }
        }
      }
      .item_right {
        width: 1.44rem;
        // height: 1.44rem;
        height: 100%;
        // background: url("../../../img/localStorage.getItem('themes')/bg_finish.png") no-repeat 0 0;
        // @include bgUrl("../../../img/", "/bg_finish.png");
        background-image: url('./img/common/bg.png');
        background-repeat: no-repeat;
        background-position: 0 0;
        background-size: 100% 100%;
        position: relative;
        #solveRate {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        }
      }
    }
    .dot {
      display: inline-block;
      width: 2px;
      height: 2px;
      @include backgroundColor("mainColor");
      position: absolute;
      &.leftTop {
        top: 0;
        left: 0;
      }
      &.rightTop {
        top: 0;
        right: 0;
      }
      &.leftBottom {
        bottom: 0;
        left: 0;
      }
      &.rightBottom {
        bottom: 0;
        right: 0;
      }
    }
    .questionList{
      padding-top: .12rem;
      padding-bottom: .08rem;
      height: 0;
      flex: 1;
      box-sizing: border-box;
      .list-container {
        height: 100%;
        overflow: hidden;
      }
      .listBox{
        width: 100%;
        // height: 100%;
        overflow-y: auto;
        margin-top: -0.72rem;
        &.animate {
          // transition: cubic-bezier(0, 0, 0.2, 1) .2s;
          transition: linear 3s;
        }
      }
      .list-item {
        width: 100%;
        height: .6rem;
        // @include backgroundColor("op1MainColor");
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
        padding: 0.08rem .16rem;
        box-sizing: border-box;
        margin-bottom: .12rem;
        cursor: pointer;
        user-select: none;
        @include bgUrl("./img/", "/problem_bg_default.svg");
        background-repeat: no-repeat;
        background-size: 100%;
        .top {
          position: relative;
          width: 100%;
          height: 0.22rem;
          display: flex;
          .info{
            white-space:nowrap;
            overflow:hidden;
            text-overflow:ellipsis;
            margin-bottom: .04rem;
          }
          .problem-type {
            height: 0.22rem;
            margin-right: 0.1rem;
            display: flex;
            font-size: 0.12rem;
            color: rgba(255,255,255,1);
            border-radius: 1px;
            border: 1px solid rgba(255,255,255,0.2);
            background: rgba(255,255,255,0.1);
            span {
              margin: auto;
            }
          }
          .solve {
            position: absolute;
            right: 0;
            display: flex;
            align-items: center;
            .round {
              width: .06rem;
              height: .06rem;
              border-radius: 50%;
              margin-right: .06rem;
            }
            .round-0 {
              background: #7e7b7b;
            }
            .round-1 {
              background: #05a4ee;
            }
            .round-2 {
              background: #FF2803;
            }
            .round-3 {
              background: #1DFF7F;
            }
  
          }
        }
        .bottom {
          width: 100%;
          height: 0.18rem;
          display: flex;
          justify-content: space-between;
          span {
            font-size: .12rem;
            color: rgba(255, 255, 255, 0.4);
          }
        }
        &:last-child{
          margin-bottom: 0;
        }
        &.active {
          @include bgUrl("./img/", "/problem_bg_active.svg");
          .top .info {
            @include fontColor("mainColor");
          }
        }
      }
    }
    .problem_chart_container {
      position: relative;
      width: 100%;
      height: 1.6rem;
      min-height: 1.6rem;
      padding: 0 0.08rem;
      display: flex;
      box-sizing: border-box;
      justify-content: space-between;
      .problem-charts {
        min-width: 1.6rem;
        height: 1.6rem;
        display: flex;
        justify-content: center;
        .pie-background {
          width: 1.6rem;
          height: 1.6rem;
          opacity: 1;
          background: rgba(28,193,255,0.1)
        }
      }
      .legend-container {
        width: 100%;
        padding: 0.08rem 0;
        display: flex;
        .legend-main {
          max-width: 2rem;
          max-height: 100%;
          margin: auto;
          display: flex;
          flex-direction: column;
          overflow: auto;
          user-select: none;
          .legend-item {
            height: 0.18rem;
            width: 100%;
            display: flex;
            align-items: center;
            margin-bottom: 0.08rem;
            .legend-icon {
              min-width: 0.08rem;
              min-height: 0.08rem;
              margin-right: 0.08rem;
              border-radius: 0.04rem;
              background-color: #cccccc;
            }
            span {
              font-size: 0.12rem;
              line-height: 0.18rem;
              overflow: hidden;
              white-space: nowrap;
              text-overflow: ellipsis;
            }
          }
        }
      }
    }
  }
}
/deep/ ::-webkit-scrollbar {
  display: none;
}
</style>