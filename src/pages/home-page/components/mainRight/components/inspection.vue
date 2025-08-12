<template>
  <div class="inspection">
    <Question>

    </Question>
    <div :class="['title', $store.state.themes == 'blue' ? 'blue' : 'green']" v-show="false">巡检次数</div>
    <div class="clickTime"  v-show="false">
      <!-- <span :class="{ activeTime: clickTime == 1 }" @click="changeTime(1)"
        >最近7天</span
      >
      <span :class="{ activeTime: clickTime == 2 }" @click="changeTime(2)"
        >最近30天</span
      > -->
      <el-date-picker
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
    <!-- <div class="statistics_container" v-show="false">
      <Statistics :statisticsData="inspectionStatisticsData" :vague="true">
        <img slot="img-left" :src="require(`./img/${$store.state.themes}/icon_drone.svg`)" alt="">
        <img slot="img-right" :src="require(`./img/${$store.state.themes}/icon_calendar.svg`)" alt="">
      </Statistics>
    </div> -->
    <div class="inspection_line-container" v-show="false">
      <div id="inspectionChart" class="inspection_line"></div>
      <div class="date_container">
        <span>{{startTime}}</span>
        <span>{{endTime}}</span>
      </div>
    </div>
    <div class="photo_video_title">
      <div class="tip-title">
        <span>小班图块面积统计</span>
      </div>
    </div>
    <div class="nest_chart">
      <div id="nestTopList" class="nest_top_chart"></div>
      <div class="nest_chart-legend" id="nest_chart-legend">
        <!-- <div class="legend-item" v-for="(item, i) in nestTopNameList" :key="i">
          <div class="legend-icon" :style="`background: ${colorList[i]}`"></div>
          <span :title="item">{{item}}</span>
        </div> -->
      </div>
    </div>
    <!-- <div id="inspection" style="width: 3.88rem; height: 22%"></div> -->
    <div :class="['title', $store.state.themes == 'blue' ? 'blue' : 'green']">检查站统计</div>
    <div class="statistics_container">
      <Statistics :statisticsData="photoVideoStatisticsData">
        <img slot="img-left" :src="require(`./img/${$store.state.themes}/icon_photo.svg`)" alt="">
        <img slot="img-right" :src="require(`./img/${$store.state.themes}/icon_video.svg`)" alt="">
      </Statistics>
    </div>
    <div class="photo_video_title">
      <div class="tip-title">
        <span>设施统计</span>
      </div>
      <!-- <div class="tip">
        <div class="round_photo"></div>
        <span>照片</span>
        <div class="round_video"></div>
        <span>视频</span>
      </div> -->
    </div>
    <div 
      class="vector-num-static" id="vector-num-static"
    >
    </div>
    <!-- <div class="photo_video_list">
      <el-tooltip effect="dark" :content="`${item.nestName}   照片：${item.photoCount}   视频：${item.videoCount}`" placement="top" v-for="(item, i) in photoVideoList" :key="i">
        <div class="photo_video_list-item" >
            <div class="item-nest">
              <span>{{item.nestName}}</span>
            </div>
            <div class="progress">
              <el-progress class="progress-photo" :percentage="item.photoProgress" :show-text="false"></el-progress>
              <el-progress class="progress-video" :percentage="item.videoProgress" :show-text="false"></el-progress>
            </div>
        </div>
      </el-tooltip>
    </div> -->
    <!-- 火情 报警-->

    <!-- 切换展示的切换条件 -->
    <!-- <div class="changeTitle">
      <el-select class="selectLevel_inspection" filterable v-model="industryName" @change="changeIndustryName">
        <el-option
          v-for="item in tagList"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        >
        </el-option>
      </el-select>
    </div> -->
    <!-- 巡检次数文字统计 -->
    <!-- <div class="inspectionTotalWrap">
      <div class="inspectionTotal">
        <div class="all">
          总共巡检次数: <span>{{ totalInspectTimes }}</span>
        </div>
        <div class="day">
          日均巡检次数: <span>{{ inspectTimes }}</span>
        </div>
      </div>
      
      <div class="checkBox">
        <div
          class="picBtn"
          :class="{ activeBtn: activeBtn == 'station' }"
          @click="changeShow('station')"
        >
          基站
        </div>
        <div
          class="videoBtn"
          :class="{ activeBtn: activeBtn == 'task' }"
          @click="changeShow('task')"
        >
          任务
        </div>
      </div>
      <div id="stationOrTask" style="width: 3.88rem; height: 45%"></div>

      <div class="nodata" v-show="!nestMissionRecordsEntityList.length">
        暂无数据
      </div>
    </div> -->
  </div>
</template>

<script>
import Echarts from "echarts";
import Moment from "moment";
import Statistics from '@/components/statistics';
import Question from "./question.vue"


export default {
  data() {
    return {
      tagList: [], // 行业标签列表
      inspection: null, // 巡检次数Echarts
      inspectionNameList: [], // 巡检次数业务名称列表
      inspectionNumList: [], // 巡检次数数量列表
      inspectionNumBacList: [], // 巡检次数背景
      clickTime: 1,
      queryDate:null,
      startTime:'',
      endTime:'',
      industryName: "",
      inspectionChart: null, // 巡检曲线图
      inspectionDataTotal: [], // 巡检曲线折现图数据
      inspectionDataTime: [], // 巡检曲线折现图时间数据
      activeBtn: "station",
      stationOrTask: null, // 基站和任务的echarts
      stationOrTaskNameList: [], // 基站和任务的名称列表
      stationOrTaskNumList: [], // 基站和任务的数量统计列表
      stationOrTaskNumBacList: [], // 基站和任务的数量统计列表背景
      inspectTimes: null, // 日均巡检次数
      totalInspectTimes: null, // 总巡检次数
      nestMissionRecordsEntityList: [], // 机巢的巡检结果列表
      taskMissionRecordsEntityList: [], // 任务的巡检结果列表
      inspectionStatisticsData: [
        {
          title: '日均巡检次数',
          value: 0,
          change: 0,
        },{
          title: '最大巡检次数',
          value: 0,
          change: 10,
        }
      ],
      photoVideoStatisticsData: [
        {
          title: '检查站数量',
          value: 49,
          change: 15,
        },{
          title: '高山监测点数量',
          value: 73,
          change: 6,
        }
      ],
      photoVideoList: [],
      inspectionNestList: [],
      nestTopList: null,
      nestTopNumList: [],
      nestTopNameList: [],
      heighlightIndex: 0,
      colorList: [
        "#1067FF",
        "#00E5FF",
        '#51EB02',
        "#F1B806",
        "#F76E2E",
      ],
    };
  },
  props: {
    rightShowOrhidden: {
      default: false,
      type: Boolean,
    },
    activeName:{
      default:'0',
      type:String
    }
  },
  watch: {
    activeName(){
      if(this.activeName == '0'){
        this.$nextTick(() => {
          // this.inspection && this.inspection.resize();
          // this.inspectionChart && this.inspectionChart.resize();
          // this.stationOrTask && this.stationOrTask.resize();
          // this.nestTopList && this.nestTopList.resize();
          this.init();
        });
      }
    },
    rightShowOrhidden() {
      if (!this.rightShowOrhidden) {
        this.$nextTick(() => {
          // this.inspection && this.inspection.resize();
          // this.inspectionChart && this.inspectionChart.resize();
          // this.stationOrTask && this.stationOrTask.resize();
          // this.nestTopList && this.nestTopList.resize();
          this.init();
        });
      } else {
        window.removeEventListener("resize", this.init, 20);
      }
    },
  },
  components: {
    Statistics,
    Question,
  },
  methods: {
    /** 
     * 首页右下角 矢量图层数量统计图
    */
    drawVectorNumStatic(){
      let data=[
        {value:49,name: '检查站'},
        {value:121,name: '宣传牌'},
        {value:102,name: '多功能监测站'},
        {value:73,name: '高山监测点'},
        {value:324,name: '消防水箱'},
        {value:150,name: '人脸识别点'},
        {value:118,name: '大唐风机'},
        {value:50,name: '电制氢风机'},
        {value:67,name: '王山坝风机'},
        {value:69,name: '轿车山风机'},
        {value:66,name: '国电风机'},
      ];
      let chartDom = document.getElementById('vector-num-static');
      let myChart = Echarts.init(chartDom);
      this.vectorNumChart= myChart;
      let colorList = ["#3fb1e3","#6be6c1","#626c91","#a0a7e6","#c4ebad", "#008080",
      "#1067FF",
      "#00E5FF",
      '#51EB02',
      "#F1B806",
      "#F76E2E",];
      let option = {
        yAxis:[
          {
            type: 'category',
            // data: ['广州','深圳', '珠海','汕头', '佛山', '惠州', '东莞', '中山', '江门' ],
            data:data.map((item)=>{
              return item.name
            }),
            splitLine:{
              show:false,
            },
            axisLine:{
              show:false,
            },
            axisTick:{
              show:false,
            },
            axisLabel:{
              textStyle: {
                color: '#fff',
              },
              fontSize:10,
              align: 'right',
            }
          },
        ] ,
        xAxis: {
          type: 'value',
          splitLine:{
            show:false,
          },
          min:1.5,
        },
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'none'
            },
            // formatter: function(params) {
            //     return params[0].name + '<br/>' +
            //         "<span style='display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background-color:rgba(36,207,233,0.9)'></span>" +
            //         params[0].seriesName + ' : ' + params[0].value + ' <br/>'
            // }
        },
        dataZoom:[               //Y轴滑动条
          {
            type: 'slider', //滑动条
            show: false,      //开启
            yAxisIndex: [0],
            left: '2%',  //滑动条位置
            start: 100,    //初始化时，滑动条宽度开始标度
            end: 45,  
            width:'0',
            startValue: '0',
            endValue: '5',
          },
          {
            type:'inside',
            yAxisIndex:0,
            show:false,
            zoomOnMouseWheel:false,  //滚轮是否触发缩放
            moveOnMouseMove:true,  //鼠标滚轮触发滚动
            moveOnMouseWheel:true
          }
        ],
        grid:{
          left:'22%',
          top:'2%',
          right:'15%',
          bottom:'2%',
        },
        series: [
          {
            // data:data.sort(function (a, b) { return a.value - b.value; }),
            data:data,
            type: 'bar',
            barWidth:6,
            roundCap: true,
            backgroundStyle: {
              color: 'rgba(180, 180, 180, 0.2)'
            },
            itemStyle:{
              barBorderRadius: [0,30,30,0],
              color:function (params) {
                return colorList[params.dataIndex]
              },
              borderRadius: 5,
            },
            label:{
              show:true,
              formatter:'{c}', 
              color:'rgba(255,255,255,0.8)',
              position:'right',
            }
          }
        ]
      };

      option && myChart.setOption(option);
      // let yLabel = ['检查站','宣传牌','多功能监测站','高山监测点', '消防水箱','人脸识别点','大唐风机','电制氢风机','王山坝风机','轿车山风机','国电风机'] // 村庄
      // let yData = [49,121,102,73,324,150,118,50,67,69,66];  // 786
      // let bgData = []
      // for(let i in yData){
      //     bgData.push(i+10)
      // };
      // let colorList = ["#3fb1e3","#6be6c1","#626c91","#a0a7e6","#c4ebad", "#96dee8","#516b91", "#59c4e6","#edafda", "#93b7e3", "#a5e7f0"];
      // let option = {
      //     grid: {
      //         left: '0%',
      //         right: '10%',
      //         bottom: '0%',
      //         top: '5%',
      //         containLabel: true
      //     },
      //     tooltip: {
      //         trigger: 'axis',
      //         axisPointer: {
      //             type: 'none'
      //         },
      //         formatter: function(params) {
      //             return params[0].name + '<br/>' +
      //                 "<span style='display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background-color:rgba(36,207,233,0.9)'></span>" +
      //                 params[0].seriesName + ' : ' + params[0].value + ' <br/>'
      //         }
      //     },
      //     backgroundColor: 'rgb(20,28,52)',
      //     xAxis: {
      //         show: false,
      //         type: 'value'
      //     },
      //     yAxis: [{
      //         type: 'category',
      //         inverse: true,
      //         axisLabel: {
      //             show: true,
      //             // margin:15,
      //             textStyle: {
      //                 color: '#fff',
      //             },
      //             fontSize:8,
      //             // rotate:15,
      //         },
      //         splitLine: {
      //             show: false
      //         },
      //         axisTick: {
      //             show: false
      //         },
      //         axisLine: {
      //             show: false
      //         },
      //         data: yLabel
      //     }, {
      //         type: 'category',
      //         inverse: true,
      //         axisTick: 'none',
      //         axisLine: 'none',
      //         show: true,
      //         axisLabel: {
      //             textStyle: {
      //                 color: '#9aeced',
      //                 fontSize: '8'
      //             },
      //         },
      //         data: yData
      //     }],
      //     dataZoom:[               //Y轴滑动条
      //       {
      //         type: 'slider', //滑动条
      //         show: false,      //开启
      //         yAxisIndex: [1],
      //         left: '2%',  //滑动条位置
      //         start: 100,    //初始化时，滑动条宽度开始标度
      //         end: 45,  
      //         width:'6',
      //         startValue: '0',
      //         endValue: '100',
      //       },
      //       {
      //         type:'inside',
      //         yAxisIndex:0,
      //         show:false,
      //         zoomOnMouseWheel:false,  //滚轮是否触发缩放
      //         moveOnMouseMove:true,  //鼠标滚轮触发滚动
      //         moveOnMouseWheel:true
      //       }
      //     ],
      //     series: [{
      //             name: '人数',
      //             type: 'bar',
      //             zlevel: 1,
      //             itemStyle: {
      //                 normal: {
      //                     barBorderRadius: [0,30,30,0],
      //                     // color: new Echarts.graphic.LinearGradient(0, 0, 1, 0, [{
      //                     //     offset: 0,
      //                     //     color: '#52d8da'
      //                     // }, {
      //                     //     offset: 1,
      //                     //     color: '#57dcde'
      //                     // }]),
      //                     color:function (params) {
      //                       return colorList[params.dataIndex];
      //                     },
      //                     shadowBlur:0,
      //                     shadowColor:'rgba(87,220,222,0.7)'
      //                 },
      //             },
      //             barWidth: 4,
      //             data: yData
      //         },
      //         // {
      //         //     name: '背景',
      //         //     type: 'bar',
      //         //     barWidth: 4,
      //         //     barGap: '-100%',
      //         //     data: bgData,
      //         //     itemStyle: {
      //         //         normal: {
      //         //             color: 'rgba(24,31,68,1)',
      //         //             barBorderRadius: [0,30,30,0],
      //         //         }
      //         //     },
      //         // },
      //     ]
      // };
      // let chart = Echarts.init(document.getElementById("vector-num-static"));
      // chart.setOption(option);
    },
    // 时间筛选
    changeDate(dateArr){
      console.log('dateArr: ', dateArr);
      if(dateArr){
        this.startTime = dateArr[0]
        this.endTime = dateArr[1]
        this.getdiffdate(
          this.toYYMMDD(new Date(this.startTime), "-", 1),
          this.toYYMMDD(new Date(this.endTime), "-", 1)
        );
      } else {
        this.startTime = "2020-01-01"
        this.endTime = Moment().format('YYYY-MM-DD')        
        console.log('endTime: ', this.endTime);
        this.getdiffdate(
          this.toYYMMDD(new Date(this.startTime), "-", 1),
          this.toYYMMDD(new Date(this.endTime), "-", 1)
        );
      }
      this.inspectionCurveEcharts();
    },
    changeIndustryName(val) {
      this.inspectionDataTotal = this.inspectionDataTotal.map((item) => {
        return 0;
      });
      console.log("this.inspectionDataTime: ", this.inspectionDataTime);
      this.inspectionCurveEcharts();
    },
    // 切换
    changeShow(val) {
      this.activeBtn = val;
      this.stationOrTaskEcharts();
    },
    // 巡检次数
    async inspectionEcharts() {
      this.inspectionNameList = [];
      this.inspectionNumList = [];
      this.inspectionNumBacList = [];
      let res = await this.$get("missionRecords/inspectStatistics");
      if (res.code == 20000) {
        let arr = res.param.result.list;
        this.inspectionNestList = arr.sort((a, b) => { return b.inspectTimes - a.inspectTimes }).slice(0, 5);
        // this.nestTopListChart();
        
        arr.forEach((item) => {
          this.inspectionNameList.push(item.sysTagName);
          this.inspectionNumList.push(item.inspectTimes);
        });
          // console.log('inspectionNumList: ', this.inspectionNumList);
        var max = Math.max.apply(null, this.inspectionNumList);
        this.inspectionNumList.forEach((item) => {
          this.inspectionNumBacList.push(max);
        });
      }
      // this.inspectionTotal();
    },
    // 获取照片视频统计数据
    async getPhotoVideoData() {
      this.picOrVideoNameList = [];
      this.picOrVideoNumList = [];
      this.hasNull = false;
      // 冬奥会 更换首页 数据采集统计的接口
      // const { code, param } = await this.$get("missionPhoto/total/photo/and/video", {
      const { code, param } = await this.$get("missionPhoto/appTotalPhotoAndVideo", {
        type: 0
      });
      if (code == 20000) {
        this.photoVideoData = param;
        // this.photoVideoStatisticsData[0].value = Number(param.total.photoCount);
        // this.photoVideoStatisticsData[1].value = Number(param.total.videoCount);
        const { photoList, videoList } = param;
        let largeList = null, smallList = null;
        if (photoList.length > videoList.length) {
          largeList = photoList;
          smallList = videoList;
        } else {
          largeList = videoList;
          smallList = photoList;
        }
        let list = largeList.map(item => {
          return {
            nestName: item.tagName,
            photoCount: Number(item.photoCount || 0),
            videoCount: Number(item.videoCount || 0),
            total: Number(item.photoCount || item.videoCount || 0),
          }
        });
        smallList.forEach(item => {
          for (let i = 0; i < list.length; i++) {
            if (list[i].nestName == item.tagName) {
              list[i].videoCount = item.videoCount ? Number(item.videoCount) : list[i].videoCount;
              list[i].photoCount = item.photoCount ? Number(item.photoCount) : list[i].photoCount;
              list[i].total = list[i].photoCount + list[i].videoCount;
              return
            }
          }
        })
        list = list.sort((a, b) => { return b.total - a.total });
        if (list.length <= 5) {
          this.photoVideoList = list;
        } else {
          this.photoVideoList = list.slice(0, 5)
        }
        if(list && list.length){
          let max = list[0] && list[0].total;
          this.photoVideoList.forEach(item => {
            item.photoProgress = Number((item.photoCount/max*100).toFixed(0));
            item.videoProgress = Number((item.videoCount/max*100).toFixed(0));
          })
        }   
      }
    },

    // 基站top5环形图
    nestTopListChart() {
      // this.nestTopList = this.nestTopList ? this.nestTopList :  Echarts.init(document.getElementById("nestTopList"));
      // this.inspectionNestList.forEach(item => {
      //   this.nestTopNumList.push({
      //     name: item.sysTagName,
      //     value: item.inspectTimes,
      //   })
      //   this.nestTopNameList.push(item.sysTagName)
      // })
      let chartPie = Echarts.init(document.getElementById("nestTopList"))
      let forestArea=[
        {name:"樟子松", value: 208.89},
        {name:"云杉", value: 225.14},
        {name:"慢生杨", value: 227.13},
        {name:"桦树", value: 271.28},
        {name:"落叶松", value: 281.02},
        {name:"金叶榆", value: 281.34}
      ];
      // forestData.features.forEach(item => {
      //   switch (item.properties["优势树种"]){
      //     case "樟子松":
      //       forestArea["樟子松"]+=item.properties["面积"];
      //     case "云杉":
      //       forestArea["云杉"]+=item.properties["面积"];
      //     case "慢生杨":
      //       forestArea["慢生杨"]+=item.properties["面积"];
      //     case "桦树":
      //       forestArea["桦树"]+=item.properties["面积"];  
      //     case "落叶松":
      //       forestArea["落叶松"]+=item.properties["面积"];
      //     case "金叶榆":
      //       forestArea["金叶榆"]+=item.properties["面积"];
      //   }
      // })
      // console.log(forestArea, "forestArea")
      let option = {
        // legend: {
        //   show: false,
        //   orient: "vertical",
        //   type: "scroll",
        //   right: 10,
        //   top: "center",
        //   width: 0,
        //   // bottom:3,
        //   icon: "circle",
        //   itemHeight: 10,
        //   textStyle: {
        //     fontSize: 12,
        //     color: "#fff",
        //   },
        //   data: this.nestTopNameList,
        //   //     formatter: function(name){
        //   // 　　　　return name.length>3?name.substr(0,3)+"...":name;
        //   // 　　}
        // },
        series: [
          {
            name: "访问来源",
            type: "pie",
            radius: ["60%", "80%"],
            center: ["50%", "50%"], //图的位置，距离左跟上的位置
            avoidLabelOverlap: false,
            legendHoverLink: false,
            itemStyle: {
              borderRadius: 20,
              borderColor: 'rgba(5, 29, 40, 0.8)',
              borderWidth: 5
            },
            label: {
              show: false,
              formatter: "{c}\n{b}",
              // formatter: "{c}\n巡检次数",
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
            // data: this.nestTopNumList,
            data:forestArea,
          },
        ],
        color: [
          "#1067FF",
          "#00E5FF",
          '#51EB02',
          "#F1B806",
          "#F76E2E",
        ],
      }
      chartPie.setOption(option);
      let index;
      chartPie.dispatchAction({type: 'highlight',seriesIndex: 0,dataIndex: 0});
      // 当鼠标移入时，如果不是第一项，则把当前项置为选中，如果是第一项，则设置第一项为当前项
      chartPie.on('mouseover',function(e){
        chartPie.dispatchAction({type: 'downplay',seriesIndex: 0,dataIndex:0}); 
        if(e.dataIndex != index){            
          chartPie.dispatchAction({type: 'downplay', seriesIndex: 0, dataIndex: index  });     
        }
        if(e.dataIndex == 0){
          chartPie.dispatchAction({type: 'highlight',seriesIndex: 0,dataIndex:e.dataIndex});
        }
      });
      //当鼠标离开时，把当前项置为选中 
      chartPie.on('mouseout',function(e){
          index = e.dataIndex;
          chartPie.dispatchAction({type: 'highlight',seriesIndex: 0,dataIndex: e.dataIndex});    
      });
      this.nestTopList = chartPie;
      let chart = Echarts.init(document.getElementById("nest_chart-legend"));
      let colorList = [
        "#1067FF",
        "#00E5FF",
        '#51EB02',
        "#F1B806",
        "#F76E2E",
        "#F76E2E",
      ];
      let options2 = {
        grid: {
            left: '5%',
            right: '0%',
            width: '90%',
            bottom: '0%',
            // height: '90%',
            top: '10%',
            containLabel: true,
        },
        tooltip:{
          show:true,
        },
        xAxis: {
            show: false,
            type: 'value'
        },
        yAxis: [{
            type: 'category',
            inverse: true,
            axisLabel: {
                show: true,
                margin:15,
                textStyle: {
                    color: 'white',
                    ontSize: '10'
                },
            },
            splitLine: {
                show: false
            },
            axisTick: {
                show: false
            },
            axisLine: {
                show: false
            },
            data: forestArea.map(item=>{
              return item.name
            })
        }, 
        ],
        series: [
          {
            data: forestArea,
            type: 'bar',
            barWidth:'5px',
            colorBy: 'data',
            itemStyle: {
                normal: {
                    barBorderRadius: [0,30,30,0],
                    color: (params)=>{
                      return colorList[params.dataIndex];
                    }
                },
            },
          }
        ],
      };
      chart.setOption(options2);

    },
    // 设置图表自动高亮及鼠标悬浮高亮事件
    selectNestTopListChart() {
      this.autoSelect();
      this.selectEvent();
    },
    autoSelect() {
      let chart = this.nestTopList, that = this;
      this.heighlightTimer && clearInterval(this.heighlightTimer);
      this.heighlightTimer = setInterval(() => {
        chart.dispatchAction({
          type: 'downplay',
          dataIndex: that.heighlightIndex
        });
        this.heighlightIndex = this.heighlightIndex == this.nestTopNameList.length-1 ? 0 : this.heighlightIndex+1;
        chart.dispatchAction({
          type: 'highlight',
          dataIndex: that.heighlightIndex,
        });
      }, 3000);
    },
    selectEvent() {
      let chart = this.nestTopList, that = this;
      chart.on('mouseover', function(e) {
        that.heighlightTimer && clearInterval(that.heighlightTimer);
        if (e.dataIndex != that.heighlightIndex) {
          chart.dispatchAction({
            type: 'downplay',
            dataIndex: that.heighlightIndex
          });
        }
      });
      chart.on('mouseout', function(e) {
        that.heighlightIndex = e.dataIndex;
        that.autoSelect();
      });
    },
    // 巡检次数Echarts
    inspectionTotal() {
      this.inspection = this.inspection
        ? this.inspection
        : Echarts.init(document.getElementById("inspection"));
      function getRandomColor() {
        var r = Math.floor(Math.random() * 256);
        var g = Math.floor(Math.random() * 256);
        var b = Math.floor(Math.random() * 256);
        return "rgba(" + r + ',' + g + ',' + b + ','
      }
      let barStartColor = [];
      let barEndColor = [];
      this.inspectionNameList.forEach(item=>{
        let str = getRandomColor()
        barStartColor.push(`${str}.6)`)
        barEndColor.push(`${str}1)`)
      })
      let option = {
        grid: {
          left: "5%",
          right: "5%",
          bottom: "-8%",
          top: "6%",
          containLabel: true,
        },
        xAxis: {
          show: false,
        },
        yAxis: [
          {
            type: "category",
            inverse: true,
            axisLabel: {
              show: true,
              textStyle: {
                color: "#fff",
              },
            },
            splitLine: {
              show: false,
            },
            axisTick: {
              show: false,
            },
            axisLine: {
              show: false,
            },
            data: this.inspectionNameList,
          },
          {
            type: "category",
            inverse: true,
            axisTick: "none",
            axisLine: "none",
            show: true,
            data: this.inspectionNumList,
          },
        ],
        series: [
          {
            name: "",
            type: "bar",
            zlevel: 1,
            itemStyle: {
              normal: {
                barBorderRadius: 30,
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
            barWidth: 4,
            data: this.inspectionNumList,
          },
          {
            name: "背景",
            type: "bar",
            barWidth: 4,
            barGap: "-100%",
            data: this.inspectionNumBacList,
            itemStyle: {
              normal: {
                color: "rgba(255, 255, 255, 0.1)",
                barBorderRadius: 30,
              },
            },
            label: {
              normal: {
                show: true,
                textStyle: {
                  color: "#fff",
                  fontSize: 12,
                },
                formatter: (params)=> {
                  return this.inspectionNumList[params.dataIndex]
                },
                position: 'right',
                offset: [0, 0],
              },
            },
          },
        ],
      }
      let dataZoom = [
        {
          show: true,
          zoomLock: true, //禁止拉伸
          width: 8,
          yAxisIndex: [0],
          bottom: 12,
          top: 12,
          right: 5,
          startValue: 0,
          endValue: 5,
          handleIcon:
            "M-292,322.2c-3.2,0-6.4-0.6-9.3-1.9c-2.9-1.2-5.4-2.9-7.6-5.1s-3.9-4.8-5.1-7.6c-1.3-3-1.9-6.1-1.9-9.3c0-3.2,0.6-6.4,1.9-9.3c1.2-2.9,2.9-5.4,5.1-7.6s4.8-3.9,7.6-5.1c3-1.3,6.1-1.9,9.3-1.9c3.2,0,6.4,0.6,9.3,1.9c2.9,1.2,5.4,2.9,7.6,5.1s3.9,4.8,5.1,7.6c1.3,3,1.9,6.1,1.9,9.3c0,3.2-0.6,6.4-1.9,9.3c-1.2,2.9-2.9,5.4-5.1,7.6s-4.8,3.9-7.6,5.1C-285.6,321.5-288.8,322.2-292,322.2z",
          handleSize: "100%",
          handleStyle: {
            color: "#DBDBDB",
          },
          backgroundColor: "transparent",
          fillerColor: "#DBDBDB",
          textStyle: {
            color: "transparent",
          },
          dataBackground: {
            lineStyle: {
              color: "transparent",
            },
            areaStyle: {
              color: "transparent",
            },
          },
          borderColor: "transparent",
        },
        {
          type:'inside',
          yAxisIndex:0,
          zoomOnMouseWheel:false,  //滚轮是否触发缩放
          moveOnMouseMove:true,  //鼠标滚轮触发滚动
          moveOnMouseWheel:true
        }
      ]
      if(this.inspectionNameList.length > 6){
        option.dataZoom = dataZoom
      }
      this.inspection.setOption(option);
    },
    //  获取两个日期相差多少天
    getDaysBetween(dateString1,dateString2){
      var startDate = Date.parse(dateString1);
      var endDate = Date.parse(dateString2);
      var days=(endDate - startDate)/(1*24*60*60*1000);
      return  days;
    },
    // 巡检曲线
    async inspectionCurveEcharts() {
      let res = await this.$post("missionRecords/getInspectStatisticsBy", {
        nestId: this.industryName,
        startTime: this.startTime,
        endTime: this.endTime
      });
      if (res.code == 20000) {
        this.totalInspectTimes = res.param.result.totalInspectTimes;
        let moonNum = (this.endTime.split('-')[1] - this.startTime.split('-')[1]) + 1;
        let num = this.getDaysBetween(this.startTime,this.endTime)
        // console.log('num: ', num);
        this.inspectTimes = parseInt(res.param.result.totalInspectTimes / num );
        this.inspectionStatisticsData[0].value = Number(this.inspectTimes);
        // this.inspectionStatisticsData[1].value = Number((this.totalInspectTimes/moonNum).toFixed(0));
        let list = res.param.result.dayStatisticsEntityList;
        this.inspectionStatisticsData[1].value = list.sort((a, b) => {
          return b.recordsCount - a.recordsCount
        })[0].recordsCount;

        this.nestMissionRecordsEntityList =
          res.param.result.nestMissionRecordsEntityList || [];
        this.taskMissionRecordsEntityList =
          res.param.result.taskMissionRecordsEntityList || [];
        this.dayStatisticsEntityList = res.param.result.dayStatisticsEntityList;
        // console.log('this.dayStatisticsEntityList: ', this.dayStatisticsEntityList);
        res.param.result.dayStatisticsEntityList.forEach((item) => {
          this.inspectionDataTime.forEach((time, index) => {
            if (item.dateStr == time) {
              this.$set(this.inspectionDataTotal, index, item.recordsCount);
            }
          });
        });
      } else {
        // this.$message.error(res.msg);
        this.totalInspectTimes = 0;
        this.inspectTimes = 0;
        this.inspectionDataTotal = this.inspectionDataTotal.map((item) => {
          return 0;
        });
        this.nestMissionRecordsEntityList = [];
        this.taskMissionRecordsEntityList = [];
      }
      // console.log("this.inspectionDataTotal: ", this.inspectionDataTotal);
      this.stationOrTask && this.stationOrTask.clear()
      this.stationOrTaskEcharts();
      this.drawInspectionChart();
    },
    // 巡检曲线折现图
    drawInspectionChart() {
      this.inspectionChart = this.inspectionChart
        ? this.inspectionChart
        : Echarts.init(document.getElementById("inspectionChart"));
      this.inspectionChart.setOption({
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
        xAxis: {
          show: false,
          type: "category",
          boundaryGap: false,
          data: this.inspectionDataTime,
          axisLine: {
            show: false,
          },
          splitArea: {
            show: true,
            areaStyle: {
              color: [this.$store.state.themes === 'blue' ? "rgba(28, 193, 255, 0.1)" : "rgba(17, 255, 241, 0.1)"],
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
                return `${time[0]}${time[1]}${time[2]}`;
              }
              if (index === this.inspectionDataTime.length - 1) {
                let time = value.split("-");
                return `${time[0]}${time[1]}${time[2]}`;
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
            data: this.inspectionDataTotal,
          },
        ],
      });
    },
    // 基站和任务
    stationOrTaskEcharts() {
      this.stationOrTaskNameList = [];
      this.stationOrTaskNumList = [];
      if (this.activeBtn === "station") {
        this.nestMissionRecordsEntityList.forEach((item) => {
          this.stationOrTaskNameList.push(item.nestName);
          this.stationOrTaskNumList.push(item.nestCount);
        });
      } else {
        this.taskMissionRecordsEntityList.forEach((item) => {
          this.stationOrTaskNameList.push(item.taskName);
          this.stationOrTaskNumList.push(item.taskCount);
        });
      }
      this.stationOrTaskNumBacList = [];
      this.stationOrTaskName = this.stationOrTaskNameList[0];
      var max = Math.max.apply(null, this.stationOrTaskNumList);
      this.stationOrTaskNumList.forEach((item) => {
        this.stationOrTaskNumBacList.push(max);
      });
      // this.stationOrTaskTotal();
    },
    // 基站和任务Echarts
    stationOrTaskTotal() {
      this.stationOrTask = this.stationOrTask
        ? this.stationOrTask
        : Echarts.init(document.getElementById("stationOrTask"));
      this.stationOrTask.setOption(this.stationData());
    },
    stationData(){
      let stion = {
        grid: {
          left: "5%",
          right: "5%",
          bottom: "-5%",
          top: "2%",
          containLabel: true,
        },
        xAxis: {
          show: false,
        },
        yAxis: [
          {
            type: "category",
            inverse: true,
            axisLabel: {
              show: true,
              textStyle: {
                color: "#fff",
                // align: 'left'
              },
            },
            splitLine: {
              show: false,
            },
            axisTick: {
              show: false,
            },
            axisLine: {
              show: false,
            },
            data: this.stationOrTaskNameList,
          },
          {
            type: "category",
            inverse: true,
            axisTick: "none",
            axisLine: "none",
            show: true,
            data: this.stationOrTaskNumList,
          },
        ],
        series: [
          {
            name: "",
            type: "bar",
            zlevel: 1,
            itemStyle: {
              normal: {
                barBorderRadius: 30,
                color: new Echarts.graphic.LinearGradient(0, 0, 1, 0, [
                  {
                    offset: 0,
                    color: this.$store.state.themes === 'blue' ? "rgba(28, 193, 255, 0.6)" : "rgba(17, 255, 241, 0.6)",
                  },
                  {
                    offset: 1,
                    color: this.$store.state.themes == 'blue' ? "#1CC1FF" : "#10FFF2",
                  },
                ]),
              },
            },
            barWidth: 4,
            data: this.stationOrTaskNumList,
          },
          {
            name: "背景",
            type: "bar",
            barWidth: 4,
            barGap: "-100%",
            data: this.stationOrTaskNumBacList,
            itemStyle: {
              normal: {
                color: "rgba(255, 255, 255, 0.1)",
                barBorderRadius: 30,
              },
            },
            label: {
              normal: {
                show: true,
                textStyle: {
                  color: "#fff",
                  fontSize: 12,
                },
                formatter: (params)=> {
                  return this.stationOrTaskNumList[params.dataIndex]
                },
                position: 'right',
                offset: [0, 0],
              },
            },
          },
        ],
      }
      let dataZoom = [
        {
          show: true,
          zoomLock: true, //禁止拉伸
          width: 8,
          yAxisIndex: [0],
          bottom: 12,
          top: 12,
          right: 5,
          startValue: 0,
          endValue: 5,
          handleIcon:
            "M-292,322.2c-3.2,0-6.4-0.6-9.3-1.9c-2.9-1.2-5.4-2.9-7.6-5.1s-3.9-4.8-5.1-7.6c-1.3-3-1.9-6.1-1.9-9.3c0-3.2,0.6-6.4,1.9-9.3c1.2-2.9,2.9-5.4,5.1-7.6s4.8-3.9,7.6-5.1c3-1.3,6.1-1.9,9.3-1.9c3.2,0,6.4,0.6,9.3,1.9c2.9,1.2,5.4,2.9,7.6,5.1s3.9,4.8,5.1,7.6c1.3,3,1.9,6.1,1.9,9.3c0,3.2-0.6,6.4-1.9,9.3c-1.2,2.9-2.9,5.4-5.1,7.6s-4.8,3.9-7.6,5.1C-285.6,321.5-288.8,322.2-292,322.2z",
          handleSize: "100%",
          handleStyle: {
            color: "#DBDBDB",
          },
          backgroundColor: "transparent",
          fillerColor: "#DBDBDB",
          textStyle: {
            color: "transparent",
          },
          dataBackground: {
            lineStyle: {
              color: "transparent",
            },
            areaStyle: {
              color: "transparent",
            },
          },
          borderColor: "transparent",
        },
        {
          type:'inside',
          yAxisIndex:0,
          zoomOnMouseWheel:false,  //滚轮是否触发缩放
          moveOnMouseMove:true,  //鼠标滚轮触发滚动
          moveOnMouseWheel:true
        }
      ]
      if(this.stationOrTaskNumList.length > 6){
        stion.dataZoom = dataZoom
      }
      return stion
    },
    // 两个日期之间的所有日期
    getdiffdate(stime, etime) {
      this.inspectionDataTotal = [];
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
        this.inspectionDataTotal[i] = 0;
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
      window.addEventListener("resize", () => {
        this.resizetimer1 && clearTimeout(this.resizetimer1);
        this.resizetimer2 && clearTimeout(this.resizetimer2);
        // this.stationOrTask && this.stationOrTask.resize();
        // this.inspection && this.inspection.resize();
        this.resizetimer1 = setTimeout(() => {
          this.inspectionChart && this.inspectionChart.resize();
          this.nestTopList && this.nestTopList.resize();
        }, 100);
        this.resizetimer2 = setTimeout(() => {
          this.inspectionChart && this.inspectionChart.resize();
          this.nestTopList && this.nestTopList.resize();
          this.vectorNumChart && this.vectorNumChart.resize();
        }, 200);
      });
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
  async mounted() {
    this.startTime = this.toYYMMDD(new Date(new Date() - 30 * 24 * 3600 * 1000), "-", 1)
    this.endTime = this.toYYMMDD(new Date(), "-", 1)
    this.queryDate = [this.startTime,this.endTime]
    this.getdiffdate(this.startTime,this.endTime);
    this.stationOrTaskEcharts();
    let res = await this.$post("/nest/listNestBy");
    if (res.code == 20000) {
      this.tagList = res.param.sysNestEntityIPage;
      this.tagList.unshift({
        id: null,
        name: "所有",
      });
      this.industryName = res.param.sysNestEntityIPage[0].id;
    } else {
      this.tagList = [];
    }
    this.inspectionEcharts();
    this.inspectionCurveEcharts();
    this.init();
    this.getPhotoVideoData();
    let that = this;
    setTimeout(() => {
      that.nestTopListChart();
      that.drawVectorNumStatic();
    }, 0);
  },
  // 移除监听
  destroyed() {
    window.removeEventListener("resize", this.init, 20);
    this.heighlightTimer && clearInterval(this.heighlightTimer);
  },
};
</script>

<style lang="scss" scpoed>
.selectLevel_inspection {
  // input{
  //   width: 1.34rem;
  //   height: 0.24rem!important;
  //   line-height: 0.24rem!important;
  //   border-radius: 0;
  //   background: none;
  //   @include borderSolid(1px, "op2MainColor");
  //   @include fontColor("mainColor");
  //   font-size: 12px;
  //   padding: 0 5px;
  // }
  // i {
  //   line-height: .24rem!important;
  // }
  // /deep/ .el-input__icon {
  //   line-height: .24rem!important;
  // }
}
.selectLevel_inspection {
  width: 1.34rem;
    /* selecte 框的高度设置，默认是 40px*/
    .el-input__inner{
      height: 0.24rem!important;
      line-height: 0.24rem!important;
      border-radius: 0;
      background: none;
      @include borderSolid(1px, "op2MainColor");
      @include fontColor("mainColor");
      font-size: 12px;
      padding: 0 5px;
    }
  i {
    line-height: .24rem!important;
  }
  .el-input__icon {
    line-height: .24rem!important;
  }
}
.inspection {
  display: flex;
  flex-direction: column;
  .clickTime {
    width: 100%;
    display: flex;
    padding: 0 0.16rem;
    margin-bottom: 0.12rem;
    box-sizing: border-box;
    // justify-content: space-around;
    // padding-left: 0.1rem;
    span {
      cursor: pointer;
    }
    .activeTime {
      @include fontColor("mainColor");
    }
    .date-picker {
      width: 100%;
    }
  }
  .statistics_container {
    width: 100%;
    padding: 0 0.16rem;
    // margin: 0.12rem 0;
    margin-bottom: 0.12rem;
    box-sizing: border-box;
  }
  .inspection_line-container {
    width: 100%;
    height: 1.38rem;
    padding: 0 0.16rem;
    margin-bottom: 0.12rem;
    box-sizing: border-box;
    .inspection_line {
      width: 100%;
      height: 1.2rem;
      @include borderSolid(1px, "op2MainColor");
      @include backgroundColor("op1MainColor");
    }
    .date_container {
      height: 0.18rem;
      margin-top: 0.04rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: rgba(255,255,255,0.6);
      font-size: 12px;
    }
  }
  .nest_chart {
    position: relative;
    width: 100%;
    height: 1.6rem;
    min-height: 1.6rem;
    padding: 0 0.08rem;
    display: flex;
    box-sizing: border-box;
    justify-content: space-between;
    .nest_top_chart {
      width: 1.6rem;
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
    .nest_chart-legend {
      width: 2.0rem;
      height: 1.6rem;
    }
    &-legend {
      max-width: 2rem;
      height: 100%;
      margin: auto;
      display: flex;
      flex-direction: column;
      justify-content: center;
      overflow: auto;
      user-select: none;
      .legend-item {
        height: 0.18rem;
        width: 100%;
        display: flex;
        align-items: center;
        font-size: 0.12rem;
        margin-bottom: 0.08rem;
        .legend-icon {
          min-width: 0.08rem;
          min-height: 0.08rem;
          margin-right: 0.08rem;
          border-radius: 0.04rem;
          background-color: #cccccc;
        }
        span {
          line-height: 0.18rem;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
      }
    }
  }
  .photo_video_title {
    width: 100%;
    height: 0.21rem;
    padding: 0 0.16rem;
    margin-bottom: 0.12rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-sizing: border-box;
    user-select: none;
    width: 100%;
    background: linear-gradient(to right, rgba(28,193,255,0.1) 0%, rgba(28,193,255,0.2) 100%);
    padding: 0.035rem 0 0.28rem 0;
    .tip-title {
      height: 100%;
      width: 100%;
      // @include fontColor("mainColor");
      color: rgba(255, 255, 255, 1);
      font-size: 0.16rem;
      span {
        margin-left: .2rem;
      }
    }
    .tip {
      // width: 2rem;
      flex: none;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      color: rgba(255,255,255,1);
      font-size: 0.12rem;
    }
    .round {
      width: 0.06rem;
      height: 0.06rem;
      margin-right: 0.08rem;
      border-radius: 50%;
    }
    .round_photo {
      @extend .round;
      background: #51EB02;
    }
    .round_video {
      @extend .round;
      @include backgroundColor("mainColor");
      margin-left: 0.16rem;
    }
  }
  .vector-num-static{
    width: 100%;
    height: calc(100% - 5rem);
    padding: 0 0.16rem;
    margin-bottom: 0.12rem;
  }
  .photo_video_list {
    width: 100%;
    padding: 0 0.16rem;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    user-select: none;
    overflow: auto;
    .photo_video_list-item {
      width: 100%;
      min-height: 0.18rem;
      margin-bottom: 0.24rem;
      display: flex;
      justify-content: space-between;
      .item-nest {
        width: 1.2rem;
        line-height: 0.18rem;
        color: rgba(255,255,255,1);
        font-size: 0.12rem;
        overflow-x: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
      .progress {
        width: 2.34rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        .el-progress-bar__outer {
          height: 0.06rem !important;
          background: rgba(255,255,255,0.2);
        }
        .progress-photo {
          .el-progress-bar__inner {
            background: linear-gradient(to right, rgba(81,235,2,0.4) 0%, rgba(81,235,2,1) 100%);
          }
        }
        .progress-video {
          .el-progress-bar__inner {
            background: linear-gradient(to right, rgba(28,193,255,0.4) 0%, rgba(28,193,255,1) 100%);
          }
        }
      }
    }
  }
  .title {
    height: 0.32rem;
    width: 100%;
    line-height: 0.32rem;
    padding-left: 0.16rem;
    margin-bottom: 0.12rem;
    font-size: .16rem;
    // background: url("../../../img/blue/shadow_bg.png") repeat-y 0 0;
    // @include bgUrl("../../../img/", "/shadow_bg.png");
    // background-repeat: repeat-y;
    // background-position: 0 0;
    &.blue {
      background: linear-gradient(to right, rgba(28,193,255,0.1) 0%, rgba(28,193,255,0.2) 100%);
    }
    &.green {
      background: linear-gradient(to right, rgba(17, 255, 241, 0.1) 0%, rgba(17, 255, 241, 0.2) 100%);
    }

    user-select: none;
  }
  .changeTitle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 0.1rem;
    padding: 0 0.14rem;
    box-sizing: border-box;
    .selectLevel_inspection {
      width: 1.34rem;
      height: 0.24rem;
      font-size: 0.14rem;
      @include fontColor("mainColor");
      padding-left: 0.05rem;
      background-color: transparent;
      // @include borderSolid(1px, "op2MainColor");
      &:focus {
        outline: none;
      }
      option {
        color: #000;
      }
    }
  }
  .inspectionTotalWrap {
    flex: 1;
    position: relative;
    .nodata {
      position: absolute;
      top: 0.05rem;
      width: 100%;
      left: 0;
      @include fontColor("mainColor");
      padding-top: 1rem;
      text-align: center;
      // background: #051d28;
      height: 100%;
      z-index: 2;
    }
  }
  .inspectionTotal {
    display: flex;
    padding: 0 0.14rem;
    margin: 0.14rem 0;
    .all,
    .day {
      width: 50%;
    }
  }
  .checkBox {
    display: flex;
    justify-content: center;
    margin: 0 0 .05rem 0;
    z-index: 1;
    position: relative;
    .picBtn,
    .videoBtn {
      padding: 0.01rem 0.2rem;
      border: 1px solid rgba(255, 255, 255, 0.6);
      color: rgba(255, 255, 255, 0.6);
      position: relative;
      cursor: pointer;
    }
    .picBtn {
      margin-right: -1px;
      border-right-color: transparent;
    }
    .videoBtn {
      margin-left: -1px;
      border-left-color: transparent;
    }
    .activeBtn {
      @include borderSolid(1px, "mainColor");
      @include fontColor("mainColor");
      z-index: 1;
    }
  }
}
</style>