<template>
  <!-- 
    !!!!!
    这里没有用
    暂时环保没有气体监测，
    ！！！！ 
  -->
  <div class="waterAffairs">
    <div class="task-list">
      <div class="task-title">
        <div class="title">任务</div>
        <div class="search-input">
          <el-input
            v-model="searchText"
            placeholder
            v-show="searchShow"
          ></el-input>
          <div v-show="!searchShow"></div>
          <img
            @click="changeSearchShow"
            class="search"
            :src="require(`../../image/${$store.state.themes}/search.svg`)"
            alt=""
          />
          <i class="el-icon-download icon" @click="download"></i>
          <i class="el-icon-delete icon" @click="deletePhoto(0)"></i>
          <i class="el-icon-magic-stick icon" @click="resetAI" title="重置" :class="loading ? 'disabled': ''"></i>
        </div>
      </div>
      <!-- <div class="clickTime">
        <span :class="{ activeTime: clickTime == 1 }" @click="changeTime(1)"
          >最近7天</span
        >
        <span :class="{ activeTime: clickTime == 2 }" @click="changeTime(2)"
          >最近30天</span
        >
      </div> -->
      <el-date-picker
        class="date-picker"
        v-model="selectDate"
        type="daterange"
        size="mini"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="yyyy-MM-dd"
        @change="changeDate"
      >
      </el-date-picker>
      <div class="task-tree">
        <AnalyseTree
          ref="analyseTree"
          :activeName="activeName"
          :typeId="typeId"
          :loading.sync="loading"
          :tagList.sync="tagList"
          :searchText="searchText"
          :treeParamsObj="treeParamsObj"
          @selectedTreeList="getSelectedTreeList"
          @clickNode="clickNode"
        >
        </AnalyseTree>
      </div>
      <!--<div class="Ai-btn" @click="getPhotoAI">AI识别</div>-->
    </div>
    <div class="pic-earth-list">
      <div class="pic-earth-title">
        <div
          class="earth-title"
          :class="picOrEarth == 'earth' ? 'active' : ''"
          @click="checkPicOrEarth('earth')"
        >
          <img
            :src="require('../../image/'+$store.state.themes+'/earth_active.svg')"
            v-if="picOrEarth == 'earth'"
            alt=""
          />
          <img :src="require('../../image/'+$store.state.themes+'/earth_no_active.svg')" v-else alt="" />地图展示
        </div>
      </div>
      <div class="pic-earth-content" v-if="picOrEarth == 'pic'">
        <div class="photo-more" v-if="!chooseModel && picList.length">
          <el-button
            size="small"
            @click="chooseModel = !chooseModel"
            v-if="picList.length > 0"
            >批量操作</el-button
          >
        </div>
        <div class="photo-more" v-if="chooseModel">
          <el-button size="small" @click="cancelChoose">退出批量操作</el-button>
          <el-button
            size="small"
            @click="deletePhoto(1)"
            v-show="chooseList.length > 0"
            >删除</el-button
          >
        </div>
        <div class="photo-select" v-if="chooseModel">
          <div>
            <span>已选择{{ chooseList.length }}项</span>
            <span v-show="chooseList.length > 0" @click="cancelChoose"
              >取消选择</span
            >
          </div>
        </div>
        <div class="pic-list" v-if="picList.length">
          <div class="pic" v-for="(item, index) in picList" :key="index">
            <!-- <div class="pic" v-for="(index) of 30" :key="index"> -->
            <div class="pic-img">
              <div
                class="has-defects"
                v-if="
                  item.defectInfoEntityList && item.defectInfoEntityList.length
                "
              >
                {{ item.defectInfoEntityList.length }}个问题
              </div>
              <img :src="getImgUrl(item)" alt="" v-if="!chooseModel" @click="showBigImg(item)"/>
              <div 
                v-else
                @click="changeChoose(item, index)"
                :class="{ 'div-boder': item.choosed }"
              >
                <img :src="getImgUrl(item)" alt="" />
              </div>
              <div class="to-tag" @click="setMark(item)">标记问题</div>
            </div>
            <div class="pic-name" :title="item.name.split('.')[0]">
              {{ item.name.split(".")[0] }}
            </div>
          </div>
          <div class="pic" :style="{ height: '0px' }"></div>
          <div class="pic" :style="{ height: '0px' }"></div>
          <div class="pic" :style="{ height: '0px' }"></div>
          <div class="pic" :style="{ height: '0px' }"></div>
          <div class="pic" :style="{ height: '0px' }"></div>
          <div class="pic" :style="{ height: '0px' }"></div>
        </div>
        <div class="pic-list" v-else>
          <img :src="require('../../image/'+$store.state.themes+'/nodata2.png')" alt="" class="nodata">
        </div>
      </div>
      <div class="pic-earth-content earth-content" v-if="picOrEarth == 'earth'">
        <div class="gas_item">
            <!--<div class="gas_title">气体参数</div>-->
            <el-select
                v-model="currentBlockKey"
                placeholder="请选择"
                @change="changeBlockItem"
            >
                <el-option
                    v-for="(item, index) in chartInfoLists"
                    :key="index"
                    :label="item.title"
                    :value="item.key"
                >
                </el-option>
            </el-select>
        </div>
        <Earth 
          :haveLayer="true"
          @cesiumLoad="cesiumStatus" 
          from="waterAffairs" 
          :tempretureData="allEarthDataList" 
          :blockItemIndex="currentBlockKey" 
          isTraffic="traffic" 
          ref="earth"
          :layerConfig="layerConfig"
          @handle-layer-operation="handleLayerOperation"
        >
        </Earth>
        <div class="chart_box">
          <!--
          <div class="chart_item" :key="currentBlockKey">
            <div class="chartTitle" >{{chartInfoLists[currentBlockKey].title}}</div>
            <div :id="chartInfoLists[currentBlockKey].id" style="width: 100%; height: 100%"></div>
          </div>
          -->

          <div class="chart_item">
            <!--  {{allWsData.length && allWsData[index][allWsData[index].length-1][1]}}-->
            <div class="chartTitle">{{mapTitle[currentBlockKey]}}</div>
            <!-- <div v-show="item.key == currentBlockKey" :id="item.id" style="width: 100%; height: 100%"></div> -->
            <div id="waterChart" style="width: 100%; height: 100%"></div>
          </div>
        </div>
      </div>
      <!-- 暂时不做分页，等后端一起改 -->
      <!-- <Page
        class="page-change"
        v-show="picOrEarth == 'pic'"
        :totolPage="pagination.totalPage"
        :totalCount="pagination.total"
        @handleChange="handleCurrentChange"
      ></Page> -->
      <!-- <LayerOperation
        v-if="picOrEarth == 'earth'"
        :styleObj="{
          right: isShowLayerManage ? '3.1rem' : '.15rem',
          bottom: '.15rem',
        }"
        layerOperationConfigType="waterAffairs"
        :alpha="true"
        @handle-transform-dimension="handelTransformDimension"
        @handle-preload-modal="handlePreloadModal"
        @handle-flyto-entity="handelFlytoEntity"
        @handle-other-type-flyto-position="handleOtherTypeFlytoPosition"
        @handle-remove-air="handleRemoveAir"
        @handle-del-entity="handleDelEntities"
        @handle-show-layer-manage="handleShowLayerManage"
        @handle-map-change="handleMapChange"
      /> -->
    </div>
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
import AnalyseTree from "../noTSTree";
import Page from "../../../../components/page";
import Earth from "../../../air-plan/components/earth-center";
// import LayerOperation from "@/components/layer-operation";

const deepCopy = (target) => {
  // 拷贝的目标类型是object
  if (typeof target === "object") {
    // 目标是null时直接返回null
    if (target === null) {
      return null;
    } else if (target.constructor === RegExp) {
      // 目标是正则表达式时直接返回正则表达式
      return target;
    } else {
      // 目标是数组、对象、函数时递归调用
      let newObj = Array.isArray(target) ? [] : {};
      for (let key in target) {
        if (target.hasOwnProperty(key)) {
          newObj[key] = deepCopy(target[key]);
        }
      }
      return newObj;
    }
  } else {
    // 其他类型，直接返回undefined string number boolean
    return target;
  }
};
export default {
  props:{
    activeName:{
      default: "",
      type: String
    },
    typeId: {
      type: Number,
      default: -1,
    },
  },
  watch:{
    currentTaskId() {
      if (this.currentTaskId == this.currentNode.taskId) {

      }
    }
  },
  data() {
    return {
      currentNodeRaw: {},
      currentNode: {},
      mapTitle: {
        'temperature': '温度（℃）',
        'humidity': '湿度（%）',
        'PM1.0': 'PM1.0（μg/m³）',
        'PM2.5': 'PM2.5（μg/m³）',
        'PM10': 'PM10（μg/m³）',
        'CO': 'CO（mg/m³）',
        'NO2': 'NO2（μg/m³）',
        'SO2': 'SO2（μg/m³）',
        'VOCs': 'VOCs（ppm）',
      },
      chartInfoLists: [
        {
          title: '温度（℃）',
          id: 'waterChart0',
          key: 'temperature'
        },
        {
          title: '湿度（%）',
          id: 'waterChart1',
          key: 'humidity'
        },
        {
          title: 'PM1.0（μg/m³）',
          id: 'waterChart2',
          key: 'PM1.0'
        },
        {
          title: 'PM2.5（μg/m³）',
          id: 'waterChart3',
          key: 'PM2.5'
        },
        {
          title: 'PM10（μg/m³）',
          id: 'waterChart4',
          key: 'PM10'
        },
        {
          title: 'CO（mg/m³）',
          id: 'waterChart5',
          key: 'CO'
        },
        {
          title: 'NO2（μg/m³）',
          id: 'waterChart6',
          key: 'NO2'
        },
        {
          title: 'SO2（μg/m³）',
          id: 'waterChart2',
          key: 'SO2'
        },
        {
          title: 'VOCs（ppm）',
          id: 'waterChart3',
          key: 'VOCs'
        },
      ],
      clickTime: 1,
      pic: `http://${this.wsBaseUrl}`,
      searchText: "", // 过滤tree
      searchShow: false, // 显示过滤tree的input
      selectDate: [
        Moment().subtract('days', 30).format('YYYY-MM-DD'),
        Moment().format('YYYY-MM-DD'),
      ], // 选择时间
      treeParamsObj: {
        startTime: Moment().subtract('days', 30).format('YYYY-MM-DD'),
        endTime: Moment().format('YYYY-MM-DD'),
      },
      loading: false, // 树状loading效果
      tagList: [], // 标签列表
      picList: [], // 照片列表
      // picOrEarth: "pic", // 显示pic列表或者是地图
      picOrEarth: "earth", // 显示pic列表或者是地图
      isShowLayerManage: false, // 是否显示地图配置
      pagination: {
        // 分页器
        pageSize: 24, // 每页查询条数
        total: 24,
        current: 1,
        totalPage: 1,
      },
      treeSelectList:[], // 树状选中列表
      loadData:null,
      currentTaskId: null,
      currentBlockKey: 'temperature',
      waterChart: null,
      // waterChart0: null,
      // waterChart1: null,
      // waterChart2: null,
      // waterChart3: null,
      // waterChart4: null,
      waterChartTime: [],
      // temperatureList: [],
      // humidityList: [],
      // pmOneList: [],
      // pmTwoList: [],
      // pmTenList: [],
      // tempwaterChartTime: [],
      // temptemperatureList: [],
      // temphumidityList: [],
      // temppmOneList: [],
      // temppmTwoList: [],
      // temppmTenList: [],
      option: {},
      allEarthDataList: {},
      allLineData: {},
      hasRequestedMissionId: [],
      chooseModel: false,  // 是否批量操作
      chooseList: [],  // 批量已选的列表
      choosePhotoList:[], // 选中需要操作的图片（下载，树状删除，AI识别，重置）
      showBigImgList: [], // 放大的照片列表
    };
  },
  computed:{
    // 获取图片地址
    getImgUrl(item, ori){
      return function(item, ori){
        return item.defectPhotoPath ? this.pic + item.defectPhotoPath : ori ? this.pic + item.photoUrl : this.pic + item.thumbnailUrl
      }
    },
    layerConfig() {
      return {
        styleObj: {
          right: this.isShowLayerManage ? '3.1rem' : '.15rem',
          bottom: '.15rem',
        },
        layerOperationConfigType: 'live',
        alpha: true
      }
    }
  },
  mounted() {
    this.init()
  },
  destroyed() {
    window.removeEventListener("resize", this.init, 20);
  },
  watch: {
    picOrEarth(val) {
      if (val == 'earth') {
        this.$nextTick(() => {
          // this.drawWaterChart()
          this.getMissionData()
        })
      } else {
        this.picList = [];
        this.getPicList([this.currentNodeRaw], (res)=>{
          res.param.list &&
            res.param.list.forEach((item, index) => {
              this.picList = this.picList.concat(item.missionPhotoEntities);
            });
        },(res)=>{
          this.picList = []
        })
      }
    },
  },
  methods: {
    // 点击放大原图
    showBigImg(item){
      this.showBigImgList = [this.getImgUrl(item, true)]
      const viewer = this.$el.querySelector("#images").$viewer
      viewer.show()
    },
    changeBlockItem(key) {
      this.currentBlockKey = key
      this.drawWaterChart()
    },
    handleMapChange(item) {
      this.$refs.earth.handleSwitchMapByUrl(item);
    },
    init() {
      setTimeout(() => {
        window.addEventListener("resize", () => {
          this.waterChart && this.waterChart.resize();
          // this.waterChart0 && this.waterChart0.resize();
          // this.waterChart1 && this.waterChart1.resize();
          // this.waterChart2 && this.waterChart2.resize();
          // this.waterChart3 && this.waterChart3.resize();
          // this.waterChart4 && this.waterChart4.resize();
        });
      }, 20);
    },
    getMissionData() {
      this.$get(`missionAir/getDataByMissionId?missionRecordsId=${this.currentTaskId}`).then(res => {
        // console.log(res);
        this.hasRequestedMissionId.push(this.currentTaskId)
        let redataList = res.param.dataList || []
        this.handleResData(redataList)
      })
    },
    handleResData(redataList) {
      let waterChartTime = [], dataRaw = {
        'temperature': [],
        'humidity': [],
        'PM1.0': [],
        'PM2.5': [],
        'PM10': [],
        'CO': [],
        'NO2': [],
        'SO2': [],
        'VOCs': [],
      },
      allEarthDataList = deepCopy(dataRaw),
      allLineData = deepCopy(dataRaw);
      redataList.length&&redataList.forEach(airData => {
        // let airData = redata.param.airData;
        // airData.utcTime = airData.utcTime.substr(0,10).replaceAll('-', '/') + ' ' + airData.utcTime.replaceAll('-', ':').substr(11,);
        waterChartTime.push(airData.utcTime)
        allLineData['temperature'].push(airData.temperature)
        allLineData['humidity'].push(airData.humidity)
        allLineData['PM1.0'].push(airData.airData['PM1.0(ug/m3)'])
        allLineData['PM2.5'].push(airData.airData['PM2.5(ug/m3)'])
        allLineData['PM10'].push(airData.airData['PM10(ug/m3)'])
        allLineData['CO'].push(airData.airData['CO(ppm)'])
        allLineData['NO2'].push(airData.airData['NO2(ppm)'])
        allLineData['SO2'].push(airData.airData['SO2(ppm)'])
        allLineData['VOCs'].push(airData.airData['VOCs(ppm)'])
        // temperatureList.push([airData.utcTime, airData.temperature])
        // humidityList.push([airData.utcTime, airData.humidity])
        // pmOneList.push([airData.utcTime, airData.airData['PM1.0(ug/m3)']])
        // pmTwoList.push([airData.utcTime, airData.airData['PM2.5(ug/m3)']])
        // pmTenList.push([airData.utcTime, airData.airData['PM10(ug/m3)']])

        allEarthDataList['temperature'].push({tempreture: airData.temperature, lng: airData.longitude, lat: airData.latitude})
        allEarthDataList['humidity'].push({tempreture: airData.humidity, lng: airData.longitude, lat: airData.latitude})
        allEarthDataList['PM1.0'].push({tempreture: airData.airData['PM1.0(ug/m3)'], lng: airData.longitude, lat: airData.latitude})
        allEarthDataList['PM2.5'].push({tempreture: airData.airData['PM2.5(ug/m3)'], lng: airData.longitude, lat: airData.latitude})
        allEarthDataList['PM10'].push({tempreture: airData.airData['PM10(ug/m3)'], lng: airData.longitude, lat: airData.latitude})
        allEarthDataList['CO'].push({tempreture: airData.airData['CO(ppm)'], lng: airData.longitude, lat: airData.latitude})
        allEarthDataList['NO2'].push({tempreture: airData.airData['NO2(ppm)'], lng: airData.longitude, lat: airData.latitude})
        allEarthDataList['SO2'].push({tempreture: airData.airData['SO2(ppm)'], lng: airData.longitude, lat: airData.latitude})
        allEarthDataList['VOCs'].push({tempreture: airData.airData['VOCs(ppm)'], lng: airData.longitude, lat: airData.latitude})
      })
      this.waterChartTime = deepCopy(waterChartTime)
      this.allEarthDataList = deepCopy(allEarthDataList)
      this.allLineData = deepCopy(allLineData)
      this.drawWaterChart()
    },
    // 巡检曲线折现图
    drawWaterChart() {
      this.option = {
        grid: {
          top: "20%",
          left: "1%",
          right: "1%",
          bottom: "15%",
          containLabel: true,
        },
        tooltip: {
          show: true,
          trigger: "axis",
        },
        xAxis: {
          show: true,
          type: "category",
          boundaryGap: false,
          data: this.waterChartTime,
          axisLine: {
            show: false,
          },
          axisLabel: {
            show: false,
          },
          axisTick: {
            show: false,
          },
          splitLine: {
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
              color: "#1CC1FF",
              width: 1.5,
            },
            markLine: {
              symbol: ["none", "none"],
              label: { show: false },
            },
            data: this.allLineData[this.currentBlockKey],
            smooth: true
          },
        ],
      };
      this[`waterChart`] = Echarts.init(document.getElementById(`waterChart`));
      this[`waterChart`].setOption(this.option);
    },
    // 标记问题
    setMark(item){
      this.$emit("setMark", item, this.tagList)
    },
    // 获取选中树状对应的照片列表
    async getDeepId(){
      let checkChildList = await this.getCheckedData();
      let havchooseList = [];
      this.getDeepestLevel(checkChildList, havchooseList);
      // 去重
      const res = new Map();
      havchooseList = havchooseList.filter((list) => !res.has(list.missionRecordId) && res.set(list.missionRecordId, 1))
      if(!havchooseList.length){
        this.$message({
          type: "warning",
          message: `请先选择识别照片`,
        });
        return false  
      }
      let nodeList = havchooseList.map((item) => {
        return {
          data: {...item}
        }
      })
      await this.getPicList(nodeList, (res)=>{
        this.choosePhotoList = res.param.list
      })
    },
    // 取消选择
    cancelChoose() {
      this.chooseList = [];
      this.chooseModel = false
      this.picList.forEach((item) => {
        item.choosed = false
      });
    },
    // 批量操作选择
    changeChoose(item, index) {
      this.$set(this.picList, index, {
        ...item,
        choosed: !item.choosed
      })
      this.chooseList = this.picList.filter((picItem) => {
        return picItem.choosed
      })
    },
    // 批量删除图片
    async deletePhoto(type){
      if(this.loading){
        this.$message({
          type: "warning",
          message: "正在操作，请稍后",
        });
        return false  
      }
      let _this = this;
      let idList = []
      if(type === 0){
        await this.getDeepId()
        idList = this.choosePhotoList
      } else {
        idList = this.chooseList
      }
      idList = idList.map((item)=>{
        return item.photoId
      })
      if(!idList || !idList.length){
        this.$message({
          type: "warning",
          message: "选择的任务下没有照片可操作",
        });
        return false
      }
      this.$confirm("确定要删除这些照片吗", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$post("/dataProblem/delete", {
          problemSource: this.typeId,
          photoIdList: idList
        }).then((res)=>{
          if(res.code === 20000){
              _this.$message({
              type:'success',
              message: "删除成功"
            })
            _this.refreshList()
            _this.cancelChoose()
          } else {
            this.$message({
              type:'warning',
              message: res.msg
            })
          }
        })
      })
    },
    // 下载
    async download(){
      if(this.loading){
        this.$message({
          type: "warning",
          message: "正在操作，请稍后",
        });
        return false  
      }
      await this.getDeepId()
      if(!this.choosePhotoList.length){
        this.$message({
          type: "warning",
          message: "选择的任务下没有照片可操作",
        });
        return false
      }
      let idList = this.choosePhotoList.map((item)=>{
        return item.photoId
      })
      let idString = idList.join(",")
      window.location.href = this.baseUrl + `/dataProblem/download?photoIds=${idString}&problemSource=${this.typeId}`;
    },
    // 重置AI
    async resetAI(){
      if(this.loading){
        this.$message({
          type: "warning",
          message: "正在操作，请稍后",
        });
        return false  
      }
      await this.getDeepId()
      if(!this.choosePhotoList.length){
        this.$message({
          type: "warning",
          message: "选择的任务下没有照片可操作",
        });
        return false
      }
      let idList = this.choosePhotoList.map((item)=>{
        return item.photoId
      })
      let _this = this
      this.$confirm(("确定要重置吗?", "重置后已识别的结果将会消失"), {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        customClass:"aiConfirm"
      }).then(() => {
        _this.$post("/dataProblem/reset",{
          problemSource: this.typeId,
          photoIdList: idList
        }).then((res)=>{
          if(res.code === 20000){
            _this.$message({
              type:'success',
              message: "重置成功"
            })
            this.refreshList()
          } else {
            _this.$message({
              type:'error',
              message: res.msg
            })
          }
        })
      });
    },
    changeTime(val) {
      this.clickTime = val;
      if (val === 2) {
        this.getdiffdate(
          this.toYYMMDD(new Date(new Date() - 30 * 24 * 3600 * 1000), "-", 1),
          this.toYYMMDD(new Date(), "-", 1)
        );
      } else {
        this.getdiffdate(
          this.toYYMMDD(new Date(new Date() - 7 * 24 * 3600 * 1000), "-", 1),
          this.toYYMMDD(new Date(), "-", 1)
        );
      }
      // this.inspectionCurveEcharts();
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
    // cesium加载状态
    cesiumStatus(value){ 
      if(value){
        this.loadData = setTimeout(()=>{
          if(this.treeSelectList.length){
            this.getSelectTreeInfo()
          }
        })
      }else{
        clearTimeout(this.loadData)
      }
    },
    // 获取树状选中值
    async getSelectedTreeList(selectedList) {
      let checkChildList = await this.getCheckedData();
      this.$refs.analyseTree.expandedKeys = this.$refs.analyseTree.defaultExpandedKeys
      let havchooseList = [];
      this.getDeepestLevel(checkChildList, havchooseList);
      // 去重
      const res = new Map();
      havchooseList = havchooseList.filter(
        (list) => !res.has(list.missionRecordId) && res.set(list.missionRecordId, 1)
      );
      this.treeSelectList = havchooseList
      if(havchooseList.length){
        this.$refs.earth && this.getSelectTreeInfo()
      } else {
        this.$refs.earth && this.$refs.earth.toggleProblemPhoto([])
      }
    },
    // 获取勾选之后的子节点的照片信息
    getSelectTreeInfo(){
      this.$refs.earth.toggleProblemPhoto([])
      let all = []
      this.treeSelectList.forEach(async (item,index)=>{
        await this.getPicList([{
          data: item
        }], (res)=>{
          let newList = res.param.list.map((item) => {
            return {
              ...item,
              id: item.photoId,
              status: item.problemStatus,
              typeName: this.activeName
            }
          })
          all = all.concat(newList);
        },(res)=>{
          this.$message({
            type: "error",
            message: `${res.msg}`,
          });
        })
        // await this.$post("missionPhoto/defect/month/list", {
        //   tagIds: [item.id.split("_")[0]],
        //   taskIds: [item.photoInfo.id],
        //   missionRecordsIds:[item.photoInfo.missionRecordsId],
        //   startTime: this.treeParamsObj.startTime,
        //   endTime: this.treeParamsObj.endTime,
        //   type: this.typeId
        // }).then((res) => {
        //   if (res.code == 20000) {
        //     res.param.list &&
        //       res.param.list.forEach((item, index) => {
        //         all = all.concat(item.missionPhotoEntities);
        //       });
        //   } else {
        //     this.$message({
        //       type: "error",
        //       message: `${res.msg}`,
        //     });
        //   }
        // });
        if(index == this.treeSelectList.length - 1){
          this.$nextTick(()=>{
            this.$refs.earth.toggleProblemPhoto(all)
          })
        }
      })
    },
    // 在没有获取子级之前勾选第一层的情况下，先获取子级的数据
    async getCheckedData() {      
      let checkList = [...this.$refs.analyseTree.selectedTreeList];
      let tagList = [...this.tagList];
      const allQuery = [];
      this.$refs.analyseTree.$refs.patrolDotTree
        .getCheckedNodes()
        .forEach((item, index) => {
          if (item.firstLevel && !item.getMore) {
            this.loading = true;
            const oneQuery = this.$refs.analyseTree.getTagChildrenList(item.photoId);
            allQuery.push(oneQuery);
          }
        });
      // 等待所有接口返回
      await Promise.all(allQuery).then((res) => {
        res.forEach((resItem) => {
          if (resItem.length) {
            resItem.forEach((item) => {
              // if (item.children && item.children.length) {
              checkList = checkList.concat(item);
              // }
            });
          }
          tagList.forEach((tagItem) => {
            if (tagItem.id === Number(resItem[0].id.split("_")[0])) {
              tagItem.children = resItem;
              tagItem.getMore = true; // 是否已经请求过
            }
          });
        });
        this.tagList = tagList;
        this.$refs.analyseTree.checkedKeys = this.$refs.analyseTree.$refs.patrolDotTree
          .getCheckedNodes()
          .map((item) => {
            return item.id;
          });
        this.loading = false;
      });
      return checkList;
    },
    // 获取最底层的数据
    getDeepestLevel(list, deepArr, every){
      list.forEach((item) => {
        every === 1 && deepArr.push(item)
        if(item.firstLevel || item.secondLevel){
          item.children && this.getDeepestLevel(item.children, deepArr, every)
        } else {
          every !== 1 && deepArr.push(item)
        }
      })
    },
    // 照片列表和地图切换
    checkPicOrEarth(value) {
      this.picOrEarth = value;
    },
    handleCurrentChange() {},
    // 切换过滤tree的显示与不显示
    changeSearchShow() {
      this.searchText = "";
      this.searchShow = !this.searchShow;
    },
    // 切换时间
    changeDate(dateArr) {
      if (dateArr) {
        this.treeParamsObj.startTime = dateArr[0];
        this.treeParamsObj.endTime = dateArr[1];
      } else {
        this.treeParamsObj.startTime = undefined;
        this.treeParamsObj.endTime = undefined;
      }
      this.refreshList();
    },
    // 刷新树状
    async refreshList() {
      await this.$refs.analyseTree.getTagList();
      let list = [...this.tagList];
      if (JSON.stringify(this.currentNode) != "{}") {
        if (!list.length) {
          this.picList = [];
          return;
        }
        let num = 0;
        setTimeout(() => {
          list.forEach((item, index) => {
            if (item.children && item.children.length) {
              item.children.some((i) => {
                if (i.id == this.currentNode.id) {
                  num++;
                  let node = {
                    data: this.currentNode,
                  };
                  this.clickNode("deepest", node);
                  return true;
                }
              });
            }
            if (index == list.length - 1 && num == 0) {
              this.picList = [];
            }
          });
        }, 200);
      }
      if (this.$refs.analyseTree.expandedItemList.length) {
        list.forEach((item) => {
          this.$refs.analyseTree.expandedItemList.forEach(async (exItem) => {
            if (exItem.firstLevel && exItem.id === item.id) {
              this.loading = true; // 是否正在请求
              item.children = await this.$refs.analyseTree.getTagChildrenList(
                item.id
              );
              item.getMore = true; // 是否已经请求过
              this.tagList = list;
              this.loading = false; // 是否正在请求
              this.$refs.analyseTree.expandedKeys = this.$refs.analyseTree.defaultExpandedKeys;
            }
          });
        });
      }
    },
    // 获取
    async getPicList(nodeList, callback, errCallBack){
      let tagIds = []
      let missionRecordIds = []
      nodeList.forEach((item) => {
        tagIds.push(item.data.id.split("_")[0])
        tagIds = [...new Set(tagIds)]
        missionRecordIds.push(item.data.missionRecordId)
      })
      let res = await this.$get("/dataProblem/photo/problem/list", {
        tagIds: tagIds.join(","),
        missionRecordIds: missionRecordIds.join(","),
        startTime: this.treeParamsObj.startTime,
        endTime: this.treeParamsObj.endTime,
        problemSource: this.typeId,
      })
      if (res.code == 20000) {
        typeof(callback) === "function" && callback(res)
        return res
      } else {
        typeof(errCallBack) === "function" && errCallBack(res)
        this.$message({
          type: "error",
          message: res.msg,
        });
        return res
      }
    },
    async getPhotoAI(){
      this.$message({
        type: "warning",
        message: "该模块尚未开启AI识别功能",
      });
      return
      // if(this.loading){
      //   this.$message({
      //     type: "warning",
      //     message: "正在操作，请稍后",
      //   });
      //   return false  
      // }
      // await this.getDeepId()
      // if(!this.choosePhotoList.length){
      //   this.$message({
      //     type: "warning",
      //     message: "选择的任务下没有照片可操作",
      //   });
      //   return false
      // }
      // let timeStamp = new Date().getTime() // 当前识别的时间戳
      // this.currentTimeStamp = timeStamp
      // let AINum = 0
      // // let list = this.AIRecordList
      // // list.unshift({
      // //   createdTime: timeStamp,  // 创建识别时间
      // //   totalNum: this.choosePhotoList.length,  // 识别个数
      // //   type: 1, // 类型
      // //   progress: 0,  // 进度
      // //   finishNum: 0,  // 已完成的个数
      // // })
      // // sessionStorage.setItem('meterReadingAIList',JSON.stringify(list))
      // for(let i = 0;i < this.choosePhotoList.length; i++){
      //   let curP = this.choosePhotoList[i]
      //   this.$post("stationIdentifyRecord/defectAiRecognition", {
      //     photoId: curP.id,
      //     key: timeStamp,   // 只用来作为中断请求时的key值作用，后端不需要该值
      //     defectModelType: this.typeId,
      //     tagId: curP.tagId
      //   }).then((res)=>{
      //     if(res.code === 20000){
      //       // 收到识别完成就更新列表
      //       // this.updatedAIList(timeStamp)
      //       curP.timeStamp = timeStamp
      //       setTimeout(()=>{
      //         this.$emit('changePhoto',curP, true)
      //         AINum++
      //         if(AINum == this.choosePhotoList.length && this.currentTimeStamp == timeStamp){  // 如果识别完就重新刷新
      //           this.refreshList()
      //         }
      //       },500)
      //     } else {
      //       setTimeout(()=>{
      //         curP.fail = true
      //         curP.timeStamp = timeStamp
      //         this.$emit('changePhoto',curP, true)
      //         AINum++
      //         if(AINum == this.choosePhotoList.length && this.currentTimeStamp == timeStamp){  // 如果识别完就重新刷新
      //           this.refreshList()
      //         }
      //       },500)
      //     }
      //   }).catch((err)=>{
      //     this.$message({
      //       type:'warning',
      //       message: "识别出错"
      //     })
      //     return
      //   })
      // }
      // this.$emit('changePhoto', this.choosePhotoList)
      // this.$emit("showAIIdentifier","meterReading",timeStamp) 
    },
    clickNode(level, node) {
      if (level === "deepest") {
        // debugger
        this.currentNodeRaw = node;
        this.currentNode = node.data;
        this.currentTaskId = node.data && node.data.missionRecordId;
        if (this.picOrEarth == 'earth') {
          this.$refs.earth.maxlegend = 0;
          this.$refs.earth.already_block = [];
          this.$refs.earth.already_weathers = [];
          this.$refs.earth.deleteLabel();
          this.getMissionData();
        }
        this.pagination.current = 1;
        this.picList = [];
        this.getPicList([node], (res)=>{
          this.picList = res.param.list
        },(res)=>{
          this.picList = []
        })
        // else {
        //   this.pagination.current = 1;
        //   this.picList = [];
        //   this.getPicList([node], (res)=>{
        //     this.picList = res.param.list
        //   },(res)=>{
        //     this.picList = []
        //   })
        // }
      }
    },
    handelTransformDimension(is3D) {
      this.$refs.earth.changeSceneMode(is3D);
      this.$refs.earth.removeDynamicLineEntities();
      // if (is3D) {
      //   this.$refs.earth.drawDynamicLineAlt();
      // } else {
      //   this.$refs.earth.drawDynamicLine();
      // }
    },
    handlePreloadModal(checkedNodes) {
      const { photoId, type, route, layerRange } = checkedNodes;
      if (type === 0) {
        const range = layerRange ? JSON.parse(layerRange) : null;
        this.$refs.earth.orthophoto(route, photoId, range);
      }

      if (type === 1) {
        this.$refs.earth.initTerrain(route);
      }

      if (type === 2) {
        this.$refs.earth.addModel(
          {
            modelDirPath: route,
            modelExtraParam: 1,
          },
          id
        );
      }

      if (type == 3) {
        if (checkedNodes.nestInfo == null) {
          this.hangxiandetail(checkedNodes);
        }
      }

      if (type == 4) {
        this.$refs.earth.toggleTubeJson(photoId, name);
      }
    },
    hangxiandetail(item) {
      if (item.taskType == 3 || item.taskType == 0 || item.taskType == 5) {
        this.$get(`/task/find/task/details/${item.photoId}`).then((res) => {
          if (res.code != 20000) {
            // this.msgWarning(res.msg);
          } else {
            let taskDetails = res.param.taskDetailsDto;
            this.airrouteInfo = taskDetails.airLineMap;
            if (this.airrouteInfo.length == 0) {
              console.log("no airroute");
              return;
            }
            for (let key in this.airrouteInfo) {
              this.handleAirroute(
                this.airrouteInfo[key],
                taskDetails.airLineType,
                item.id
              );
            }
          }
        });
      } else if (item.taskType == 1 || item.taskType == 2) {
        this.choosePanoramaTask(item.photoId);
      } else if (item.taskType == 4) {
        this.chooseDynamicTask(item.photoId);
      } else if (item.taskType == 6 || item.taskType == 7) {
        // 正射、倾斜
        this.chooseUnifyTask(item.photoId)
      } else if (item.taskType == 10) {
        // 变电站
        this.chooseSubstationTask(item)
      }
    },
    async chooseUnifyTask(id) {
      const { code, param, msg }  = await this.$get(`task/find/unify/task/detail/${id}`);
      if (code === 20000) {
        const { unifyTaskDto } = param;
        // this.$emit('handleUnifyTask', unifyTaskDto);
        this.handleUnitfyTask(id, unifyTaskDto)
      } else {
        this.msgError(msg)
      }
    },
    handleUnitfyTask(id, param) {
      if (param.taskType == 7) {
        this.showModeChange = true;
        this.planMode = 1;
        this.airInfo = param.multiMissionExtraList[0];
        const {
          mapConfigs: { points },
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points[0].forEach((item) => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.$refs.earth.drawAir(id, info);

        this.airInfoList = param.multiMissionExtraList;
        this.pointsList = points;
      }else {
        this.showModeChange = false;
        this.airInfo = {
          pointCount: param.pointCount,
          predictMiles: param.predictMiles || 0,
          predictFlyTime: param.predictFlyTime,
          photoCount: param.photoCount,
        };
        const {
          mapConfigs: { points },
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points[0].forEach((item) => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.$refs.earth.drawAir(id, info);
      }
    },
    chooseSubstationTask(item) {
      const SUB_LOCAL = 0, SUB_DYNAMIC = 1;
      if (item.subType === SUB_LOCAL) {
        this.choosePointTask(item.id);
      }else if (item.subType === SUB_DYNAMIC) {
        this.chooseDynamicTask(item.id);
      }
    },
    async choosePanoramaTask(id) {
      // this.currentTask = id;
      const { code, param, msg } = await this.$get(
        `task/find/unify/task/detail/${id}`
      );
      if (code === 20000) {
        const { unifyTaskDto } = param;
        this.handlePanoramaTask(id, unifyTaskDto);
      } else {
        this.$message.error(msg);
      }
    },
    chooseDynamicTask(id) {
      this.$get(`task/find/unify/task/detail/${id}`).then((res) => {
        if (res.code == 20000) {
          const { unifyTaskDto } = res.param;
          let airInfo = {
            pointCount: unifyTaskDto.pointCount,
            predictMiles: unifyTaskDto.predictMiles,
            predictFlyTime: unifyTaskDto.predictFlyTime,
            photoCount: unifyTaskDto.photoCount,
          };
          this.$emit("airInfo", airInfo);
          let unifyAirLineJson = JSON.parse(unifyTaskDto.unifyAirLineJson);
          let airPointList = [];
          unifyAirLineJson.forEach((item) => {
            airPointList.push(
              item.aircraftLocationLongitude,
              item.aircraftLocationLatitude,
              item.aircraftLocationAltitude
            );
          });
          this.$emit("airrouteInfo", airPointList);
        } else {
          this.msgError(res.msg);
        }
      });
    },
    handlePanoramaTask(id, param) {
      if (param) {
        this.airInfo = {
          pointCount: param.pointCount,
          predictMiles: param.predictMiles || 0,
          predictFlyTime: param.predictFlyTime,
          photoCount: param.photoCount,
        };
        const {
          mapConfigs: { points },
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points.forEach((item) => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.$refs.earth.removeAir();
        this.$refs.earth.drawAir(id, info);
      }
    },
    handleAirroute(airrouteInfo, airLineType, id) {
      let fromatData = [],
        airPointList = [];
      let airData =
        typeof airrouteInfo === "string"
          ? eval("(" + airrouteInfo + ")")
          : airrouteInfo;
      if (airLineType == 3) {
        airData.forEach((item) => {
          airPointList.push(
            item.wayPointLongitude,
            item.wayPointLatitude,
            item.wayPointAltitude
          );
        });
      } else {
        airData.forEach((item) => {
          airPointList.push(
            item.aircraftLocationLongitude,
            item.aircraftLocationLatitude,
            item.aircraftLocationAltitude
          );
        });
      }
      // this.positonList.push(id, airPointList);
      this.$refs.earth.drawAir(id, airPointList);
    },
    handelFlytoEntity(id, type) {
      this.$refs.earth.flyToEntity(id, 2, type);
    },
    handleOtherTypeFlytoPosition(positionOrId) {
      if (typeof positionOrId === "object") {
        this.$refs.earth.flyToPosition(positionOrId, 2);
      } else {
        // this.nestList.forEach(item => {
        //     if (item.nestId === positionOrId) {
        //         let position = [item.lon, item.lat, 1000];
        //     }
        // });
        // this.$refs.earth.flyToPosition(position, 2);
      }
    },
    handleRemoveAir(id) {
      this.$refs.earth.removeAir(id);
    },
    handleDelEntities(id, type) {
      this.$refs.earth.delentities(id, type);
    },
    handleShowLayerManage(value) {
      this.isShowLayerManage = value;
    },
    handleLayerOperation(params) {
      const { type, data } = params;
      if (type == 'showLayerManage') {
        this.isShowLayerManage = data.isShowLayerManage;
      }
    },
  },
  components: {
    AnalyseTree,
    Page,
    Earth,
    // LayerOperation
  },
};
</script>

<style lang="scss" scoped>
.waterAffairs {
  display: flex;
  font-size: 0.14rem;
  color: #fff;
  .task-list {
    position: relative;
    width: 3.2rem;
    height: 100%;
    @include bgUrl("../../image/", "/left_border.png");
    background-repeat: no-repeat;
    background-size: 100% 100%;
    .task-title {
      height: 3.6vh;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 0.16rem;
      padding-top: 0.03rem;
      .search-input {
        width: 70%;
        height: 100%;
        display: flex;
        justify-content: flex-end;
        align-items: center;
        .search {
          width: 0.16rem;
          height: 0.16rem;
          margin-left: 0.05rem;
          cursor: pointer;
        }
        .icon{
          font-size: .16rem;
          @include fontColor("mainColor");
          margin-left: .05rem;
          cursor: pointer;
          &.disabled{
            color: #a1a7a6;
            cursor:not-allowed;
          }
        }
      }
    }
    .date-picker {
      margin: 0.1rem 0.16rem 0.1rem 0.16rem;
      width: 90%;
    }
    .clickTime {
      flex: 1;
      display: flex;
      justify-content: space-around;
      margin-top: .1rem;
      span {
        cursor: pointer;
      }
      .activeTime {
        @include fontColor("mainColor");
      }
    }

    .task-tree {
      height: 80%;
      // padding-right: .16rem;
    }
    .Ai-btn {
      width: 2.88rem;
      height: 0.4rem;
      @include bgUrl("../../image/", "/Ai_btn.svg");
      background-repeat: no-repeat;
      background-size: 100% 100%;
      font-size: 0.16rem;
      @include fontColor("mainColor");
      display: flex;
      justify-content: center;
      align-items: center;
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      bottom: 0.16rem;
      cursor: pointer;
    }
  }
  .pic-earth-list {
    flex: 1;
    width: 0;
    height: 100%;
    margin-left: 0.08rem;
    @include bgUrl("../../image/", "/right_border.png");
    background-repeat: no-repeat;
    background-size: 100% 100%;
    position: relative;
    .pic-earth-title {
      height: 3.4vh;
      display: flex;
      justify-content: flex-start;
      align-items: center;
      padding: 0 0.16rem;
      padding-top: 0.03rem;
      img {
        width: 0.16rem;
        height: 0.16rem;
        margin-right: 0.08rem;
      }
      .pic-title,
      .earth-title {
        display: flex;
        align-items: center;
        margin-right: 0.32rem;
        cursor: pointer;
        &.active {
          @include fontColor("mainColor", important);
        }
      }
    }
    .pic-earth-content {
      height: calc(100% - 3.8vh);
      position: relative;
      .gas_item {
          display: flex;
          align-items: center;
          position: absolute;
          top: 0.2rem;
          right: 2.7rem;
          z-index: 999;
          .gas_title {
              color: white;
              background: rgba(5, 29, 40, 0.6);
              border-radius: 2px 0px 0px 2px;
              padding: 4px 8px;
          }
          /deep/.el-input__inner {
              width: 120px;
              height: 24px;
              background: rgba(5, 29, 40, 0.6);
              @include borderSolid(1px, "op2MainColor");
              border-radius: 0;
              color: white;
              font-size: 12px;
          }
          /deep/.el-input__suffix {
              display: flex;
              align-items: center;
              right: -0.4rem;
              input {
                  color: white;
              }
          }
          .el-select-dropdown__item{
            overflow: visible !important;
          }
      }
      .info-box{
        position: absolute;
        top: .1rem;
        left: .1rem;
      }
      .div-boder {
        @include borderSolid(2px, "mainColor");
      }
      .div-boder::after {
        content: " ";
        position: absolute;
        bottom: 0;
        right: 0;
        display: block;
        height: 0.24rem;
        width: 0.24rem;
        @include bgUrl("../../image/", "/gougou.png");
        background-repeat: no-repeat;
        background-size: 100% 100%;
      }
      .photo-more {
        margin: 0.1rem 0.22rem;
        /deep/ .el-button {
          @include fontColor("mainColor");
        }
      }
      .photo-select {
        height: 0.38rem;
        color: white;
        @include backgroundColor("op1MainColor");
        line-height: 0.38rem;
        padding: 0.02rem 0 0.02rem 0.08rem;
        margin: 0rem 0.22rem .1rem .22rem;
        div {
          display: flex;
          font-family: Microsoft YaHei;
          font-weight: 300;
          align-items: center;
          span:nth-child(1) {
            cursor: pointer;
            margin-right: 0.3rem;
          }
          span:nth-child(2) {
            cursor: pointer;
            @include fontColor("mainColor");
          }
        }
      }
      .pic-list {
        // height: calc(100% - 0.4rem);
        margin-top: 1%;
        height: 96%;
        overflow: auto;
        padding: 0rem 0.22rem 0 0.22rem;
        box-sizing: border-box;
        display: flex;
        justify-content: space-between;
        align-content: flex-start;
        flex-wrap: wrap;
        .pic {
          width: 2.4rem;
          height: 1.65rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
          .pic-img {
            position: relative;
            width: 100%;
            height: 1.35rem;
            margin-bottom: 0.08rem;
            overflow: hidden;
            .has-defects {
              position: absolute;
              top: 0.05rem;
              right: 0.05rem;
              font-size: 0.14rem;
              color: #f80000;
              padding: 0.02rem 0.04rem;
              background: rgba(0, 0, 0, 0.8);
            }
            .to-tag {
              position: absolute;
              bottom: 0;
              left: 0;
              width: 100%;
              height: 0.32rem;
              line-height: 0.32rem;
              margin-bottom: -0.32rem;
              text-align: center;
              @include fontColor("mainColor");
              background: rgba(0, 0, 0, 0.6);
              transition: all 0.2s;
            }
            &:hover {
              .to-tag {
                margin-bottom: 0;
              }
            }
            img {
              width: 100%;
              height: 100%;
            }
          }
          .pic-name {
            width: 100%;
            text-align: center;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }
      }
      .chart_box {
        position: absolute;
        display: flex;
        flex-direction: column;
        // flex-shrink: 1;
        justify-content: space-between;
        top: .2rem;
        right: .1rem;
        width: 13vw;
        height: 54vh;
        .chart_item {
          height: 15%;
          background: rgba(5, 29, 40, 0.6);
          padding: .1rem;
          .chartTitle {
            //cursor: pointer;
          }
          .activeTitle {
            @include fontColor("mainColor");
          }
        }
      }
    }
    // .earth-content{
    //   padding: .05rem;
    //   box-sizing: border-box;
    // }
    .page-change {
      position: absolute;
      bottom: 0.1rem;
      right: 0;
    }
  }
  /deep/.el-input__inner {
    background: none;
    @include borderSolid(1px, "op2MainColor");
  }
}
/deep/.el-input {
  width: 70%;
}
/deep/.el-input__inner {
  height: 3vh;
}
/deep/ .el-range-input {
  color: #fff;
  background-color: transparent;
}
/deep/ .el-range-separator {
  color: #606266;
}
/deep/.el-tree-node__content {
  padding-right: 0.06rem !important;
}
.nodata{
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%,-50%);
}
</style>