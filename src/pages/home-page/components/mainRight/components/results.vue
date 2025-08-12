<template>
  <div class="results">
    <!-- 照片和视频统计 -->
    <div class="resultTotal">
      <div class="pic">
         <img :src="require('./img/'+$store.state.themes+'/pic.svg')" alt />
        <div class="total">
          <div class="text">照片总数</div>
          <div class="num">{{ picOrVideoTotal.total.photoCount || 0 }}</div>
        </div>
      </div>
      <div class="video">
        <img :src="require('./img/'+$store.state.themes+'/video.svg')" alt />
        <div class="total">
          <div class="text">视频总数</div>
          <div class="num">{{ picOrVideoTotal.total.videoCount || 0 }}</div>
        </div>
      </div>
    </div>
    <!-- 切换 -->
    <div class="checkBox">
      <div
        class="picBtn"
        :class="{ activeBtn: activeBtn == 'picTotal' }"
        @click="changeShow('picTotal')"
      >照片</div>
      <div
        class="videoBtn"
        :class="{ activeBtn: activeBtn == 'videoTotal' }"
        @click="changeShow('videoTotal')"
      >视频</div>
    </div>
    <!-- 照片视频统计Echarts -->
    <div id="picOrVideo" style="width: 3.88rem; height: 20%"></div>
    <div class="title">{{ activeBtn == "picTotal" ? "照片" : "视频" }}采集</div>
    <!-- 切换展示的切换条件 -->
    <div class="changeTitle">
      <!-- <select class="selectLevel_result" v-model="industryName" name="industryName">
        <option
          v-for="(item, index) in tagList"
          :key="index"
          :value="item.id"
          :title="item.name"
        >{{ item.name }}</option>
      </select> -->
      <el-select class="selectLevel_result" filterable v-model="industryName">
        <el-option
          v-for="item in tagList"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        >
        </el-option>
      </el-select>
      <div class="clickTime">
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
    </div>
    <!-- 采集Echarts -->
    <div id="collect" style="width: 3.88rem; height: 20%"></div>
    <div v-if="nestName || appName" class="title">{{ nestName || appName }}</div>
    <div v-else class="title">{{ activeBtn == "picTotal" ? "照片" : "视频" }}预览</div>
    <!-- 预览列表 -->
    <div class="previewList" v-show="photoOrVideoList.length">
      <div class="picOrVideo" ref="picOrVideo" v-if="activeBtn == 'picTotal'">
        <div class="item" v-for="(item,index) of photoOrVideoList" :key="index">
          <img :src="pic + item.photoThumbnail" alt @click="showBigImg(item.photoUrl)"/>
        </div>
        <div class="item-empty" :style="{ width: '24%', height: '0px' }"></div>
        <div class="item-empty" :style="{ width: '24%', height: '0px' }"></div>
        <div class="item-empty" :style="{ width: '24%', height: '0px' }"></div>
      </div>
      <div class="picOrVideo" ref="picOrVideo" v-else>
        <div class="item" v-for="(item,index) of photoOrVideoList" :key="index">
          <img @click="showVideo(item)" :src="item.videoThumbnail" v-if="item.videoThumbnail" alt />
          <div @click="showVideo(item)" class="notImg" v-else>
            <!-- <img :src="'../../../img/+'localStorage.getItem('themes')+'/wutu.png'" alt /> -->
            <span>无封面</span>
          </div>
        </div>
        <div class="item-empty" :style="{ width: '24%', height: '0px' }"></div>
        <div class="item-empty" :style="{ width: '24%', height: '0px' }"></div>
        <div class="item-empty" :style="{ width: '24%', height: '0px' }"></div>
      </div>
    </div>
    <div class="previewList" v-show="!photoOrVideoList.length">
      <div class="nodata">
        <span>暂无数据</span>
      </div>
    </div>
    <!-- 查看全部 -->
    <div class="lookAll" @click="lookAll">查看全部</div>
    <!--缺陷识别模态框  -->
    <el-dialog
      custom-class="importModel"
      :visible="videoShow"
      title="视频预览"
      width="1000px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :before-close="cancelConfirm"
    >
      <video-player
        class="video-player vjs-custom-skin home-video"
        ref="videoPlayer"
        :playsinline="true"
        :options="playerOptions"
        @play="totolsplay()"
      ></video-player>
    </el-dialog>
    <!-- 查看图片 -->
    <div id="images" v-viewer v-show="false">
      <img
        v-for="(item, index) in showBigImgList"
        :key="index"
        :src="item"
        alt=""
      />
    </div>
  </div>
</template>

<script>
import Echarts from "echarts";
import Moment from "moment";
export default {
  data() {
    return {
      activeBtn: "picTotal", // 当前显示的统计数据
      industryName: "null", // 行业名称
      clickTime: 0, // 查询日期
      queryDate:null,
      startTime:'',
      endTime:'',
      collect: null, // 采集echarts
      collectNameList: [], // 采集基站名称列表
      collectNumList: [], // 采集数量列表
      collectNumBacList: [], // 柱状图背景
      picOrVideo: null, //照片视频统计Echarts
      picOrVideoNameList: [], // 照片视频名称
      picOrVideoNumList: [], // 照片视频数量
      nestList: [], // 机巢列表列表
      photoOrVideoList: [], // 照片视频列表
      videoShow: false, // 视频预览
      tagList: [], // 标签列表
      nestId: null, // 机巢ID
      nestName: null, // 机巢名称
      appId: null, // APP移动终端ID
      appName: null, // APP移动终端名称
      picOrVideoTotal: {
        photoList: [],
        total: {},
        videoList: []
      }, // 视频照片统计
      playerOptions: {
        playbackRates: [0.7, 1.0, 1.5, 2.0], //播放速度
        autoplay: false, //如果true,浏览器准备好时开始回放。
        muted: false, // 默认情况下将会消除任何音频。
        loop: false, // 导致视频一结束就重新开始。
        preload: "auto", // 建议浏览器在<video>加载元素后是否应该开始下载视频数据。auto浏览器选择最佳行为,立即开始加载视频（如果浏览器支持）
        language: "zh-CN",
        aspectRatio: "16:9", // 将播放器置于流畅模式，并在计算播放器的动态大小时使用该值。值应该代表一个比例 - 用冒号分隔的两个数字（例如"16:9"或"4:3"）
        fluid: true, // 当true时，Video.js player将拥有流体大小。换句话说，它将按比例缩放以适应其容器。
        sources: [
          {
            type: "video/mp4", //这里的种类支持很多种：基本视频格式、直播、流媒体等，具体可以参看git网址项目
            // type: "video/ogg",
            // type: "video/webm",
            src: "" //url地址
            // src: require("./img/localStorage.getItem('themes')/homepod_mini.mp4"), //url地址
          }
        ],
        // poster: require("./img/localStorage.getItem('themes')/Mr.peng.png"), //你的封面地址
        poster: "", //你的封面地址
        // width: document.documentElement.clientWidth, //播放器宽度
        notSupportedMessage: "此视频暂无法播放，请稍后再试", //允许覆盖Video.js无法播放媒体源时显示的默认信息。
        controlBar: {
          timeDivider: true,
          durationDisplay: true,
          remainingTimeDisplay: false,
          fullscreenToggle: true //全屏按钮
        }
      },
      pagination: {
        // 照片视频页码
        total: 0,
        current: 1,
        limit: 20
      },
      hasNull: false, // 是否存在未定义
      showBigImgList: [], // 放大的照片列表
      pic: `http://${this.wsBaseUrl}`,
    };
  },
  props: {
    rightShowOrhidden: {
      default: false,
      type: Boolean
    },
    activeName: {
      default: "0",
      type: String
    }
  },
  watch: {
    activeName() {
      if (this.activeName == "0") {
        this.$nextTick(() => {
          this.picOrVideo && this.picOrVideo.resize();
          this.collect && this.collect.resize();
          this.init();
        });
      }
    },
    rightShowOrhidden() {
      if (!this.rightShowOrhidden) {
        this.$nextTick(() => {
          this.picOrVideo && this.picOrVideo.resize();
          this.collect && this.collect.resize();
          this.init();
        });
      } else {
        window.removeEventListener("resize", this.init, 20);
      }
    },
    async industryName(newValue, oldValue) {
      // console.log('newValue,oldValue: ', newValue,oldValue);
      await this.collectEcharts();
      this.getPicOrVideoList();
    },
    async activeBtn() {
      this.photoOrVideoList = [];
      this.getTotalData();
      await this.collectEcharts();
      this.getPicOrVideoList(true);
    }
  },
  async mounted() {
    this.startTime = this.toYYMMDD(new Date(new Date() - 30 * 24 * 3600 * 1000), "-", 1)
    this.endTime = this.toYYMMDD(new Date(), "-", 1)
    this.queryDate = [this.startTime,this.endTime]
    await this.getTotalData();
    let res = await this.$post("/nest/listNestBy");
    if (res.code == 20000) {
      this.tagList = res.param.sysNestEntityIPage;
      this.tagList.unshift({
        id: null,
        name: "所有"
      });
      this.industryName = res.param.sysNestEntityIPage[0].id;
    } else {
      this.tagList = [];
    }
    this.getListScroll();
    this.init();
  },
  methods: {
    // 时间筛选
    async changeDate(dateArr){
      if(dateArr){
        this.startTime = dateArr[0]
        this.endTime = dateArr[1]
      } else {
        this.startTime = "2020-01-01"
        this.endTime = Moment().format('YYYY-MM-DD')
      }
      await this.collectEcharts();
      this.getPicOrVideoList(true);
    },
    // 放大图片
    showBigImg(url){
      this.showBigImgList = [this.pic + url]
      const viewer = this.$el.querySelector("#images").$viewer
      viewer.show()
    },
    // 查看全部
    lookAll() {
      this.$router.push({
        path: "/data-manage",
        query: {
          id: this.nestId || this.appId,
          nestOrAppName: this.nestId ? "station" : "drone"
        }
      });
    },
    // 关闭弹窗
    cancelConfirm() {
      let videoList = document.getElementsByTagName("video");
      videoList.forEach((item, i) => {
        videoList[i].pause();
      });
      this.videoShow = false;
    },
    // 获取照片视频滚动情况
    getListScroll() {
      this.$nextTick(() => {
        this.$refs.picOrVideo.addEventListener("scroll", this.picOrVideoScroll);
      });
    },
    // 照片视频滚动事件
    picOrVideoScroll() {
      let picOrVideoObj = this.$refs.picOrVideo;
      if (
        picOrVideoObj.scrollTop + picOrVideoObj.offsetHeight >=
        picOrVideoObj.scrollHeight
      ) {
        if (
          this.pagination.current * this.pagination.limit <
          this.pagination.total
        ) {
          this.pagination.current++;
          this.getPicOrVideoList();
        } else {
          this.$message.info("已加载全部");
        }
      }
    },
    // 获取照片视频列表
    getPicOrVideoList(value) {
      if (value) {
        this.pagination.current = 1;
        this.$refs.picOrVideo.scrollTop = 0;
      }
      if (this.nestId == null && this.appId == null) {
        this.pagination.current = 1;
        this.$refs.picOrVideo.scrollTop = 0;
        this.photoOrVideoList = [];
        this.pagination.total = 0;
      } else {
        let data = {};
        if (this.nestId != null) {
          data = {
            startTime: this.startTime,
            endTime: this.endTime,
            nestId: this.nestId
          };
        } else {
          data = {
            startTime: this.startTime,
            endTime: this.endTime,
            appId: this.appId
          };
        }
        let url =
          this.activeBtn == "picTotal"
            ? "missionPhoto/total/nest/photo/list/"
            : "missionPhoto/total/nest/video/list/";
        this.$get(
          `${url}${this.pagination.current}/${this.pagination.limit}`,
          data
        ).then(res => {
          if (res.code === 20000) {
            this.pagination.total = res.param.page.totalCount;
            this.photoOrVideoList =
              this.pagination.current === 1
                ? res.param.page.list
                : this.photoOrVideoList.concat(res.param.page.list);
          } else {
            this.photoOrVideoList = [];
            this.pagination.total = 0;
            this.$message.error(res.msg);
          }
        });
      }
    },
    // 播放视频
    totolsplay() {},
    showVideo(item) {
      // console.log(item);
      this.playerOptions.sources[0].src = item.videoUrl;
      // this.playerOptions.poster = require("./img/localStorage.getItem('themes')/Mr.peng.png")
      this.playerOptions.poster = item.videoThumbnail;
      this.videoShow = true;
    },
    // 顶部的切换
    async changeShow(val) {
      this.activeBtn = val;
    },
    // 照片视频采集数据获取
    async collectEcharts() {
      this.collectNameList = [];
      this.collectNumList = [];
      this.collectNumBacList = [];
      let res = {};
      if (this.activeBtn == "picTotal") {
        res = await this.$get("missionPhoto/total/nest/photo/by/tag", {
          nestId: this.industryName,
          startTime: this.startTime,
          endTime: this.endTime
        });
      } else {
        res = await this.$get("missionPhoto/total/nest/video/by/tag", {
          nestId: this.industryName,
          startTime: this.startTime,
          endTime: this.endTime
        });
      }
      if (res.code == 20000) {
        this.nestList =
          this.activeBtn == "picTotal"
            ? res.param.photoList
            : res.param.videoList;
        this.nestList.forEach(item => {
          this.collectNameList.push(item.nestName || item.appName);
          this.collectNumList.push(
            this.activeBtn == "picTotal" ? item.photoCount : item.videoCount
          );
        });
        this.nestId = this.nestList.length ? this.nestList[0].nestId : null;
        this.nestName = this.nestList.length ? this.nestList[0].nestName : null;
        this.appId = this.nestList.length ? this.nestList[0].appId : null;
        this.appName = this.nestList.length ? this.nestList[0].appName : null;
        var max = Math.max.apply(null, this.collectNumList);
        this.collectNumList.forEach(item => {
          this.collectNumBacList.push(max);
        });
      }
      this.collectTotal();
    },
    // 获取照片视频统计数据
    async getTotalData() {
      this.picOrVideoNameList = [];
      this.picOrVideoNumList = [];
      this.hasNull = false;
      let res = await this.$get("missionPhoto/total/photo/and/video", {
        type: 0
      });
      if (res.code == 20000) {
        this.picOrVideoTotal = res.param;
        let arr =
          this.activeBtn == "picTotal"
            ? res.param.photoList
            : res.param.videoList;
        arr.forEach(item => {
          if (item.tagName == null) {
            this.hasNull = true;
          }
          this.picOrVideoNameList.push(item.tagName || "未定义");
          this.picOrVideoNumList.push({
            name: item.tagName || "未定义",
            value:
              this.activeBtn == "picTotal" ? item.photoCount : item.videoCount
          });
        });
        // for(let i =0 ;i<4;i++){
        //   this.picOrVideoNameList.push(`${this.picOrVideoNameList[0]}${i}`)
        //   this.picOrVideoNumList.push({
        //     ...this.picOrVideoNumList[0],
        //     name:`${this.picOrVideoNumList[0].name}${i}`,
            
        //   })
        // }
      } else {
        this.picOrVideoTotal = {
          photoList: [],
          total: {},
          videoList: []
        };
      }
      this.picOrVideoChart();
    },
    // 统计环形图
    picOrVideoChart() {
      // console.log(this.picOrVideoNameList);
      // console.log(this.picOrVideoNumList);
      // this.picOrVideoNameList = [
      //   "变电站规划",
      //   "未定义",
      //   "园区巡视",
      //   "变电站规划1",
      //   "未定义2",
      //   "园区巡视3",
      //   "园区巡视4"
      // ];
      // this.picOrVideoNumList = [
      //   { name: "变电站规划", value: 10 },
      //   { name: "未定义", value: 120 },
      //   { name: "园区巡视", value: 130 },
      //   { name: "变电站规划1", value: 10 },
      //   { name: "未定义2", value: 210 },
      //   { name: "园区巡视3", value: 110 },
      //   { name: "园区巡视4", value: 180 }
      // ];
      this.picOrVideo = Echarts.init(document.getElementById("picOrVideo"));
      this.picOrVideo.setOption({
        legend: {
          type: "scroll",
          orient: "vertical",
          right: 0,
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
      　　　　return name.length>8?name.substr(0,7)+"...":name;
      　　}
        },

        series: [
          {
            name: "访问来源",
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
                  fontWeight: "bold"
                  // color:"#fff"
                }
              }
            },
            right: "30%",
            labelLine: {
              show: false
            },
            // data: picOrVideoNumList,
            data: this.picOrVideoNumList
          }
        ],
        color: [
          "#ffe433",
          "#ba50ff",
          "#ff6695",
          "#33d2ff",
          "#338cff",
          "#fc7d33"
        ]
      });
    },
    //采集汇总
    collectTotal() {
      this.collect = Echarts.init(document.getElementById("collect"));
      let barStartColor = [
        "rgba(252, 125, 51, .6)",
        "rgba(255, 221, 0, .6)",
        "rgba(13, 230, 107, .6)",
        "rgba(28, 193, 255, .6)",
        "rgba(51, 140, 255, .6)",
        "rgba(255, 102, 149, .6)"
      ];
      let barEndColor = [
        "rgba(252, 125, 51, 1)",
        "rgba(255, 221, 0, 1)",
        "rgba(13, 230, 107, 1)",
        "#1CC1FF",
        "rgba(51, 140, 255, 1)",
        "rgba(255, 102, 149, 1)"
      ];
      this.collect.setOption({
        grid: {
          left: "5%",
          right: "5%",
          bottom: "-8%",
          top: "6%",
          containLabel: true
        },
        // tooltip: {
        //     trigger: 'axis',
        //     axisPointer: {
        //         type: 'none'
        //     },
        //     // formatter: function(params) {
        //     //     return params[0].name + '<br/>' +
        //     //         "<span style='display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background-color:rgba(36,207,233,0.9)'></span>" +
        //     //         params[0].seriesName + ' : ' + Number((params[0].value.toFixed(4) / 10000).toFixed(2)).toLocaleString() + ' 万元<br/>'
        //     // }
        // },
        // backgroundColor: 'rgb(20,28,52)',
        xAxis: {
          show: false
          // type: "value",
        },
        yAxis: [
          {
            type: "category",
            inverse: true,
            axisLabel: {
              show: true,
              textStyle: {
                color: "#fff",
                color: (value, index) => {
                  if (value == this.nestName || value == this.appName) {
                    return this.$store.state.themes === 'blue' ? '#1cc1ff' : '#11FFF1'
                  } else {
                    return "#fff";
                  }
                }
              }
            },
            triggerEvent: true,
            splitLine: {
              show: false
            },
            axisTick: {
              show: false
            },
            axisLine: {
              show: false
            },
            data: this.collectNameList
          },
          {
            type: "category",
            inverse: true,
            axisTick: "none",
            axisLine: "none",
            show: true,
            axisLabel: {
              textStyle: {
                color: "#ffffff",
                fontSize: "12"
              },
              formatter: function(value) {
                if (value >= 10000) {
                  return (value / 10000).toLocaleString() + "万";
                } else {
                  return value.toLocaleString();
                }
              }
            },
            data: this.collectNumList
          }
        ],
        series: [
          {
            name: "",
            type: "bar",
            zlevel: 1,
            itemStyle: {
              normal: {
                barBorderRadius: 30,
                color: function(params) {
                  return new Echarts.graphic.LinearGradient(0, 0, 1, 0, [
                    {
                      offset: 0,
                      color: barStartColor[params.dataIndex]
                    },
                    {
                      offset: 1,
                      color: barEndColor[params.dataIndex]
                    }
                  ]);
                }
              }
            },
            barWidth: 4,
            data: this.collectNumList
          },
          {
            name: "背景",
            type: "bar",
            barWidth: 4,
            barGap: "-100%",
            data: this.collectNumBacList,
            itemStyle: {
              normal: {
                color: "rgba(255, 255, 255, 0.1)",
                barBorderRadius: 30
              }
            }
          }
        ]
      });
      this.collect.off("click");
      this.collect.on("click", param => {
        // console.log(param);
        //param参数包含的内容有：
        //param.name：X轴的值
        //param.data：Y轴的值
        //param.value：Y轴的值
        //param.type：点击事件均为click
        //param.seriesName：legend的名称
        //param.seriesIndex：系列序号（series中当前图形是第几个图形第几个）
        //param.dataIndex：数值序列（X轴上当前点是第几个点）
        //alert(param.seriesName);  //legend的名称
        // alert(param.name);  //X轴的值
        // let photoList = this.picOrVideoTotal.photoList
        // let videoList = this.picOrVideoTotal.videoList
        // if(this.activeBtn == 'picTotal'){
        if (param.componentType == "yAxis") {
          this.nestList.some(item => {
            if (item.nestName == param.value || item.appName == param.value) {
              this.nestId = item.nestId;
              this.nestName = item.nestName;
              this.appId = item.appId;
              this.appName = item.appName;
            }
          });
          this.collect && this.collect.resize();
          this.getPicOrVideoList(true);
        } else {
          this.nestList.some(item => {
            if (item.nestName == param.name || item.appName == param.name) {
              this.nestId = item.nestId;
              this.nestName = item.nestName;
              this.appId = item.appId;
              this.appName = item.appName;
            }
          });
          this.collect && this.collect.resize();
          this.getPicOrVideoList(true);
        }
        // }
        // console.log(param);
        // console.log(param.data);
        // alert(option.series[param.seriesIndex].barIds[param.dataIndex]);//获取自定义的值
      });
    },
    // echarts 初始化
    init() {
      setTimeout(() => {
        window.addEventListener("resize", () => {
          this.picOrVideo && this.picOrVideo.resize();
          this.collect && this.collect.resize();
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
    window.removeEventListener("scroll", this.picOrVideoScroll, false);
  }
};
</script>

<style lang="scss" scpoed>
.svg{
  @include fillColor("mainColor");
}
// .selectLevel_result {
//   input{
//     width: 1.34rem;
//     height: 0.24rem!important;
//     line-height: 0.24rem!important;
//     border-radius: 0;
//     background: none;
//     @include borderSolid(1px, "op2MainColor");
//     @include fontColor("mainColor");
//     font-size: 12px;
//     padding: 0 5px;
//   }
//   i {
//     line-height: .24rem!important;
//   }
//   /deep/ .el-input__icon {
//     line-height: .24rem!important;
//   }
// }

// /deep/ .selectLevel_result {
//   .el-input{
//     width: 1.34rem;
//     height: 0.24rem!important;
//     line-height: 0.24rem!important;
//     border-radius: 0;
//     background: none;
//     @include borderSolid(1px, "op2MainColor");
//     @include fontColor("mainColor");
//     font-size: 12px;
//     padding: 0 5px;
//   }
//   i {
//     line-height: .24rem!important;
//   }
//   .el-input__icon {
//     line-height: .24rem!important;
//   }
// } 
.selectLevel_result {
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
    /* 下面设置右侧按钮居中 */
    .el-input__suffix {
        // top: 5px;
    }
    .el-input__icon {
        line-height: inherit;
    }
    .el-input__suffix-inner {
        height: 100%;
        display: inline-block;
    }
}
.results {
  display: flex;
  flex-direction: column;
  .title {
    height: 0.32rem;
    width: 100%;
    line-height: 0.32rem;
    padding-left: 0.16rem;
    // background: url("../../../img/blue/shadow_bg.png") repeat-y 0 0;
    @include bgUrl("../../../img/", "/shadow_bg.png"); // 之前的绿色版里用颜色值
    background-repeat: repeat-y;
    background-position: 0 0;
    background-size: 100% 100%;
  }
  .resultTotal {
    width: 100%;
    height: 0.64rem;
    // background: url("../../../img/blue/shadow_bg.png") repeat-y 0 0;
    @include bgUrl("../../../img/", "/shadow_bg.png");
    background-repeat: repeat-y;
    background-position: 0 0;
    background-size: 100% 100%;
    display: flex;
    .pic,
    .video {
      width: 50%;
      height: 100%;
      display: flex;
      align-items: center;
      box-sizing: border-box;
      img {
        width: 0.24rem;
        height: 0.24rem;
        margin: 0 0.14rem 0 0.22rem;
      }
      .text {
        color: rgba(255, 255, 255, 0.6);
      }
      .num {
        font-size: 0.16rem;
        margin-top: 0.04rem;
      }
    }
  }
  .checkBox {
    display: flex;
    justify-content: center;
    margin-top: 0.12rem;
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
  .changeTitle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 0.1rem;
    padding: 0 0.14rem;
    box-sizing: border-box;
    .selectLevel_result {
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
    .clickTime {
      width: 0;
      flex: 1;
      display: flex;
      justify-content: space-around;
      padding-left: 0.1rem;
      span {
        cursor: pointer;
      }
      .activeTime {
        @include fontColor("mainColor");
      }

    }
  }

  .previewList {
    flex: 1;
    height: 0;
    padding: 0.12rem;
    padding-bottom: 0;
    padding-top: 0.1rem;
    box-sizing: border-box;
    .nodata {
      height: 100%;
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .picOrVideo {
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      align-content: flex-start;
      overflow-y: auto;
      .item {
        width: 24%;
        margin-bottom: 0.05rem;
        height: 0.62rem;
        cursor: pointer;
        img {
          width: 100%;
          height: 100%;
        }
        .notImg {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          border: 1px solid #fff;
          box-sizing: border-box;
          color: rgba(255, 255, 255, 0.6);
          font-size: 12px;
          img {
            width: 0.2rem;
            height: 0.2rem;
          }
        }
      }
    }
  }
  .lookAll {
    @include fontColor("mainColor");
    text-align: center;
    margin-top: 0.08rem;
    margin-bottom: 0.03rem;
    cursor: pointer;
    position: relative;
    z-index: 1;
  }
}
.importModel {
  margin-top: 15vh !important;
  .el-dialog__title {
    color: #fff;
  }
  .el-dialog__headerbtn {
    top: 14px;
  }
  .el-dialog__header {
    padding: 0.1rem 0.2rem 0.1rem;
  }
  .el-dialog__body {
    padding: 0rem 0rem;
    color: #606266;
    font-size: 0.14rem;
    word-break: break-all;
  }
}


// /deep/.vjs-volume-control /deep/.vjs-control /deep/.vjs-volume-horizontal{
//   display: none;
// }
</style>
<style lang="scss">
.home-video {
  .vjs-volume-horizontal {
    display: none;
  }
  .video-js .vjs-tech {
    outline: none;
  }
}
</style>