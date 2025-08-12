<template>
  <div class="defecting-mark">
    <img class="content-left-bg" :src="require('../../../image/'+$store.state.themes+'/left_out_border.png')" alt="">
    <img class="content-right-bg" :src="require('../../../image/'+$store.state.themes+'/right_out_border.png')" alt="">
    <div class="main_wrap">
      <div class="date_txt ">
        <i class="el-icon-arrow-left icon" @click="hideMark"></i>
        <span class="date-txt">{{currentPhoto.createTime}}</span>
        <span @click="startOrEndPolygon">多边形</span>
      </div>
      <div class="main">
        <div class="leftList">
          <div class="leftList_content" v-if="type === 2">
            <div class="title">标记列表</div>
            <div class="content">
              <div 
                v-for="(item, index) in markList" 
                class="content_item" 
                :key="item.key" 
                :class="selectRenderIndex === index ? 'active' : ''"
                @click="selectMark(item, index)"
              >
                <span class="name">{{item.tagName}}</span>
                <i class="el-icon-circle-close icon" @click.stop="delTem(index, item)"></i>
              </div>
              <div 
                v-for="(item, index) in thermometryDotMarkList" 
                class="content_item" 
                :key="item.key" 
                :class="selectRenderIndex === index + markList.length ? 'active' : ''"
                @click="selectMark(item, index)"
              >
                <span class="name">{{item.maxTemperature}}</span>
                <i class="el-icon-circle-close icon" @click.stop="delTem(index, item)"></i>
              </div>
            </div>
          </div>
          <div class="topList" v-else>
            <div class="title">标记列表</div>
            <div class="content">
              <div 
                v-for="(item, index) in markList" 
                class="content_item" 
                :key="index" 
                :class="selectRenderIndex === index ? 'active' : ''"
                @click="selectMark(item, index)"
              >
                <span class="name">{{item.tagName}}</span>
                <i class="el-icon-circle-close icon" @click.stop="delMark(index, item)"></i>
              </div>
            </div>
          </div>
          <div class="bottomList" v-if="type !== 2">
            <div class="bottomHeader">
              <div class="title">标记详情</div>
              <!-- <img
                :src="require(`../../../image/${$store.state.themes}/set.svg`)"
                alt=""
                class="icon"
                @click="openSet"
              /> -->
            </div>
            <div 
              v-if="type === 1"
              class="content"
              >
              <div class="content_item">
                <span class="name">表计类型：</span>
                <el-select v-model="meterName" placeholder="请选择" style="width:76%" @change="changeMeterReadType">
                  <el-option
                    v-for="meterItem in meterReadTypeList"
                    :key="meterItem.meterType"
                    :label="meterItem.meterName"
                    :value="meterItem.meterName"
                    :disabled="!markList.length">
                  </el-option>
                </el-select>
              </div>
              <div class="content_item">
                <span class="name">数值：</span>
                <el-input
                  class="remark"
                  placeholder="请输入数值"
                  resize="none"
                  style="width:80%"
                  v-model="note"
                  :disabled="!markList.length"
                  @input="changeNum">
                </el-input>
              </div>
            </div>
            <div 
              class="content"
              v-else
            >
              <div class="content_item">
                <span class="name">问题类型：</span>
                <el-select v-model="typeId" placeholder="请选择" style="width:76%" @change="changeQuestionType">
                  <el-option
                    v-for="typeItem in questionList"
                    :key="typeItem.id"
                    :label="typeItem.name"
                    :value="typeItem.id"
                    :disabled="!markList.length">
                  </el-option>
                </el-select>
              </div>
              <div class="content_item">
                <span class="name">备注：</span>
                <el-input
                  class="remark"
                  type="textarea"
                  placeholder="请输入备注"
                  resize="none"
                  style="width:80%"
                  v-model="note"
                  :disabled="!markList.length"
                  :rows="5"
                  @input="changeRemark">
                </el-input>
              </div>
            </div>
          </div>
          <el-button type="primary" @click="save" class="save" :class="isSaving ? 'saving': ''">{{isSaving ? "保存中..." : "保  存"}}</el-button>
        </div>       
        <div class="right_wrap">
          <div class="right_top_content">
            <div class="middlePic" :style="!showHiddenHistory ? 'max-width: 100%' : ''">
              <div @contextmenu.prevent="getOriginImgOffset" @click.stop="createPolygon" style="width:100%;height:100%">
                <span
                  class="polygonPoint"
                  v-for="polygonPoint in polygonPointList"
                  :key="polygonPoint.id"
                  :style="{ top:`${polygonPoint.y}%`, left:`${polygonPoint.x}%` }"
                  @click.stop
                >{{polygonPoint.tagName}}</span>
                <div
                  class="polygonLine"
                  v-for="(polygonLine, polygonLineIndex) in polygonLineList"
                  :key="polygonLineIndex.id"
                  :style="{ width: `${polygonLine.lineWidth}px`, top:`${polygonLine.top}%`, left:`${polygonLine.left}%`, transform: `rotate(${polygonLine.angle}deg` }"
                  @click.stop
                ></div>
                <span
                  v-for="rectItem in thermometryRectMarkList"
                  class="dotText"
                  :class="thresholdValue && thresholdValue > rectItem.result.maxTemperature ? 'overText' : ''"
                  :style="{
                    position: 'absolute',
                    top: rectItem.result.maxTemperatureY,
                    left: rectItem.result.maxTemperatureX,
                  }"
                >
                  {{ rectItem.result.maxTemperature }}℃
                </span>
                <span
                  v-for="rectItem in thermometryRectMarkList"
                  class="dotText"
                  :class="thresholdValue && thresholdValue > rectItem.result.minTemperature ? 'overText' : ''"
                  :style="{
                    position: 'absolute',
                    top: rectItem.result.minTemperatureY,
                    left: rectItem.result.minTemperatureX,
                  }"
                >
                  {{ rectItem.result.minTemperature }}℃
                </span>
                <span
                  v-for="dotItem in thermometryDotMarkList"
                  class="dotText"
                  :class="thresholdValue && thresholdValue > dotItem.maxTemperature ? 'overText' : ''"
                  :style="{
                    position: 'absolute',
                    top: dotItem.y,
                    left: dotItem.x,
                  }"
                  >{{ dotItem.maxTemperature }}℃
                </span>
                <ui-marker
                  v-if="refreshMarker"
                  v-show="!funAndHotPicChange"
                  ref="aiPanel-editor"
                  v-bind:readOnly="false"
                  :uniqueKey="uuid"
                  :ratio="16 / 9"
                  :imgUrl="`http://${this.wsBaseUrl}${currentPhoto.thumbnailUrl}`"
                  @vmarker:onUpdated="onUpdated"
                  @vmarker:onImageLoad="onImageLoad"
                  @vmarker:onAnnoAdded="onDrawOne"
                  @vmarker:onAnnoSelected="onSelect"
                  @vmarker:onReady="onReady"
                ></ui-marker>
                <img class="funAndHotPic" v-show="funAndHotPicChange" :src="`http://${this.wsBaseUrl}${currentPhoto.sunUrl}`" alt="">
                <div class="visible_img_close" v-if="type === 2 && !showVisibleImg"  @click="changeShowVisibleImg">
                  <img :src="require(`../../../image/${$store.state.themes}/funPic.svg`)" alt="" v-if="!funAndHotPicChange" class="icon">
                  <p v-if="!funAndHotPicChange">可见光</p>
                  <img :src="require(`../../../image/${$store.state.themes}/hotPic.svg`)" alt="" v-if="funAndHotPicChange" class="icon">
                  <p v-if="funAndHotPicChange">热红外</p>
                </div>
                <div class="visible_img_wrap" v-if="type === 2 && showVisibleImg">
                  <img class="visible_img_hidden" :src="require('../../../image/'+$store.state.themes+'/toSmall.svg')" alt="" @click="changeShowVisibleImg">
                  <img class="visible_img_open" :src="require('../../../image/'+$store.state.themes+'/toBigger.svg')" alt="" @click="funAndHotPicChange = !funAndHotPicChange">
                  <img class="visible_img" v-show="funAndHotPicChange" :src="`http://${this.wsBaseUrl}${currentPhoto.thumbnailUrl}`" alt="">
                  <img class="visible_img" v-show="!funAndHotPicChange" :src="`http://${this.wsBaseUrl}${currentPhoto.sunUrl}`" alt="">
                </div>
              </div>
              <span class="right_btn" :class="{right_btn_status:showHiddenHistory}" @click="changeShowHiddenHistory">历史</span>
              <div class="big_btn">
                点击放大图片
                <viewer :images="[getBigImgUrl]" :visible="true">
                  <img :src="getBigImgUrl" class="img_look" />
                </viewer>
              </div>
            </div>
            <div class="right" v-show="showHiddenHistory">
              <div class="title">历史照片</div>
              <div class="threshold">
                <span>查找半径阈值：</span>
                <el-input
                  v-model="range"
                  size="mini"
                  @input="getHistoryPhotoList"
                ></el-input>
                <span>米</span>
              </div>
              <el-date-picker
                v-model="date"
                type="daterange"
                size="mini"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="yyyy-MM-dd"
                class="date"
                style="width: 92%"
                @change="changeDate">
              </el-date-picker>
              <div class="pic_list" ref="historyPhotoList">
                <template v-if="historyPhotoList.length > 0">
                  <div
                    class="pic_list_item"
                    ref="picItem"
                    :class="currentPhoto.id == item.id ? 'active' : ''"
                    v-for="(item, index) in historyPhotoList"
                    @click="changeCurrentPhoto(index)"
                    :key="item.id"
                  >
                    <span class="hasWorse" v-if="item.status === 2 || item.flag === 2">有问题</span>
                    <img
                      class="img"
                      @load="loadImage(item)"
                      :src="item.photoThumbUrl ? `${pic}${item.photoThumbUrl}` : `${pic}${item.photoThumbUrl}`"
                      alt=""
                    />
                    <div class="bottom">{{item.photoTime}}</div>
                  </div>
                </template>
                <div class="nodata" v-else>暂无图片</div>
              </div>
            </div>
          </div>
          <div class="page">
            <span class="prev_text" @click="changePhotoIndex('prev')">&lt;上一张</span>
            <span class="num">第{{currentPhotoNum}}/{{picList.length}}张</span>
            <span class="next_text"  @click="changePhotoIndex('next')">下一张 ></span>
          </div>
        </div>
      </div>
    </div>
    <QuestionSet
      v-if="showMarkSet"
      :showMarkSet.sync="showMarkSet"
      :unitId="unitId"
      :questionList="questionList"
      :type="type"
      @closed="getQuestionList"
    >
    </QuestionSet>
  </div>
</template>

<script>
import QuestionSet from "../../questionSet"
const uuid = require("node-uuid");
import { AIMarker } from "vue-picture-bd-marker";
import { debounce } from "@/units.js";
import { createPoints, endPoints } from "../unit/createPoints";
export default {
  props:{
    currentMarkPhoto:{
      default: function () {
        return {}
      },
      type: Object
    },
    tagList:{
      default: function () {
        return []
      },
      type: Array
    },
    type: {
      type: Number,
      default: -1,
    },
    activeName: {
      type: String,
      default: "",
    },
    photoList:{
      default: function () {
        return []
      },
      type: Array
    },
  },
  data() {
    return {
      markList: [],  // 缺陷列表
      historyPhotoList: [],  // 历史照片列表
      selectRenderIndex: -1, // 选中的标记的索引
      number: 0,  // 图片默认名数值
      uuid: uuid.v1(),
      value: '',
      pic: `http://${this.wsBaseUrl}`, // 
      isSaving: false,  // 标记是否保存中
      note: undefined,  // 备注
      typeId: undefined,  // 问题类型
      date: undefined,  // 时间段刷选
      startTime: undefined,
      endTime: undefined,
      questionList: [],  //问题列表
      showMarkSet: false,  // 显示问题详情设置
      unitId: -1,  //单位id
      ratioOffsetX: 0, // 温度显示X坐标（红外测温）
      ratioOffsetY: 0,  // 温度显示y坐标（红外测温）
      currentPhoto: {},   // 当前显示图片
      currentPhotoNum: 0,   // 当前显示图片的index
      currentHistoryPhotoNum: 0,   // 当前历史照片显示图片的index
      showHiddenHistory: true,  // 显示隐藏历史对比栏
      showVisibleImg: true,  // 显示可见光图片
      funAndHotPicChange:false, // 可见光和红外照片切换
      refreshMarker:true, // 切换照片重新加载标记
      picList:[],  // 照片列表
      range: 50,  // 半径阈值
      thermometryRectMarkList: [],  // 红外矩形温度列表
      thermometryDotMarkList: [],  // 红外点温度列表
      thresholdValue: undefined,  // 红外温度阈值
      meterReadTypeList: [],  // 表计类型列表
      meterName: null,  // 表计类型选中
      polygonLineList: [],  // 多边形线列表
      polygonPointList: [],  // 多边形线列表
      isCreatePolygon: false,  // 是否在多边形
    }
  },
  mounted(){
    this.resetPhotoList();
    if(this.type === 2) {
      this.getThermometryValue();
    } else if(this.type === 1){
      this.getMeterReadTypeList()
    } else {
      this.getQuestionList()
    }
    this.getHistoryPhotoList()
    this.getPhotoListCurrentIndex()
    this.saved = false  // 是否有保存过，有：退出标记就刷新树状，没有就不刷
    this.savingCurrentPhoto = {}  // 正在保存时的当前照片数据(防止保存过程中点击下一张或者历史照片)
    this.polygonId = undefined
    window.addEventListener("resize", () => {
      this.refreshPolygonMarker(this.polygonPointList)
    });
  },
  computed:{
    getBigImgUrl(){
      return this.funAndHotPicChange ? `http://${this.wsBaseUrl}${this.currentPhoto.sunUrl}` : `http://${this.wsBaseUrl}${this.currentPhoto.photoUrl}`
    }
  },
  watch:{
    selectRenderIndex(newVal){
      if(newVal === -1){
        this.resetQuestionStatus()
      }
      this.markList.forEach((item, index) => {
        if(newVal === index){
          this.note = item.note
          if( this.type === 0 ) {
            this.typeId = item.typeId
          } else if(this.type === 1) {
            this.meterName = item.type
          }
        }
      })
    },
  },
  methods:{
    startOrEndPolygon() {
      this.polygonId = Math.random()
      this.isCreatePolygon = !this.isCreatePolygon
      if(!this.isCreatePolygon) {
        endPoints()
      }
    },
    createPolygon(event) {
      if(!this.isCreatePolygon) {
        return
      }
      console.log('event: ', event);
      let domImg = document.getElementsByClassName("vmr-ai-raw-image")[0]
      let createData = createPoints(event, this.polygonId, domImg)
      console.log('createData: ', createData);
      createData.line && this.polygonLineList.push(createData.line)
      console.log('this.polygonLineList: ', this.polygonLineList);
      let polygonPointList = [...this.polygonPointList]
      if( polygonPointList.length ) {
        for(let i = 0;i < polygonPointList.length; i++) {
          if(polygonPointList[i].id === createData.point.id) {
            let xNum = 0
            for(let key in polygonPointList[i]) {
              if(key.indexOf('x') !== -1) {
                xNum ++
              }
            }
                console.log('xNum: ', xNum);
            polygonPointList[i] = {
              ...polygonPointList[i],
              [`x${xNum}`]: createData.point.x,
              [`y${xNum}`]: createData.point.y,
            }
            break
          } else if(i === polygonPointList.length - 1) {
            this.number++
            polygonPointList.push({
              ...createData.point,
              tagName: "COL_" + this.number,
            })
          }
        }
      } else {
        this.number++
        polygonPointList.push({
          ...createData.point,
          tagName: "COL_" + this.number,
        })
      }
      this.polygonPointList = polygonPointList
      console.log('this.polygonPointList: ', this.polygonPointList);
    },
    // 改造照片列表的数据结构
    resetPhotoList() {
      let markIndex = -1
      this.picList = this.photoList.map((item, index)=>{
        if(item.id === this.currentMarkPhoto.id) {
          markIndex = index
        }
        return {
          ...item
        }
      })
      this.currentPhoto = this.picList[markIndex]
    },
    // 红外点击测温
    async getOriginImgOffset(e) {
      if(this.funAndHotPicChange) {
        return
      }
      // 红外测温才需要点击测温
      if(this.type !== 2){
        return
      }
      let domImg = document.getElementsByClassName("vmr-ai-raw-image")[0]
      const widthRatio = e.offsetX / domImg.width // 当前鼠标位置与拉伸后的图片的相对宽度坐标
      const heightRatio = e.offsetY / domImg.height
      // const naturalWidth = domImg.naturalWidth
      // console.log('naturalWidth: ', naturalWidth);
      // const naturalHeight = domImg.naturalHeight
      // console.log('naturalHeight: ', naturalHeight);
      // const ratioOffsetX = Math.round(naturalWidth * widthRatio) * 100;
      // const ratioOffsetY = Math.round(naturalHeight * heightRatio) * 100;
      // this.ratioOffsetX = (widthRatio * 100)
      // this.ratioOffsetY = (heightRatio * 100)
      // 需要画上标记
      let position = {
        x: widthRatio * 100 + '%',
        x1: widthRatio * 100 + '%',
        y: heightRatio * 100 + '%',
        y1: heightRatio * 100 + '%',
      }
      this.getThermometryTem(2, position)
    },
    // 改变可见光图片显示隐藏
    changeShowVisibleImg(){
      this.showVisibleImg = !this.showVisibleImg
    },
    // 改变显示隐藏历史对比栏
    changeShowHiddenHistory(){
      this.showHiddenHistory = !this.showHiddenHistory
    },
    // 获取问题列表
    getQuestionList(){
      this.tagList.forEach((item) => {
        if(this.currentPhoto.tagId === item.id){
          this.unitId = item.unitId
        }
      })
      if(this.unitId === -1){
        this.questionList = []
        this.$message({
          type:'warning',
          message: "单位获取有误，请重试"
        })
        return
      }
      this.$get("/defectTypeTraffic/all/list",{
        unitId: this.unitId,
        type: this.type
      }).then((res)=>{
        if(res.code === 20000){
          this.questionList = res.param.list || []
        } else {
          this.$message({
            type:'warning',
            message: res.msg
          })
          this.questionList = []
        }
      }).catch((e) => {
        this.questionList = [];
        this.$message.error("获取当前问题列表失败！");
      });
    },
    // 获取照片列表中当前照片对应的index
    getPhotoListCurrentIndex(){
      this.picList.forEach((item, index)=>{
        if(this.currentPhoto.id === item.id){
          this.currentPhotoNum = index + 1
        }
      })
    },
    // 获取历史照片列表
    getHistoryPhotoList: debounce(function() {
      this.historyPhotoList = []
      this.$get("/stationIdentifyRecord/get/history/photo",{
        startTime: this.startTime,
        endTime: this.endTime,
        type: this.type,
        photoId: this.currentPhoto.id,
        range: this.range
      }).then((res)=>{
        if(res.code === 20000){
          this.historyPhotoList = res.param.list.map((item, index) => {
            if(this.currentPhoto.id === item.id){
              this.currentHistoryPhotoNum = index + 1
            }
            return {
              ...item,
              tagId: this.currentPhoto.tagId
            }
          })
        } else {
          this.$message({
            type:'warning',
            message: res.msg
          })
          this.historyPhotoList = []
        }
      }).catch((e) => {
        this.historyPhotoList = [];
        this.$message.error("获取历史列表失败！");
      });
    }, 300),
    // 点击上下一张
    changePhotoIndex(type){
      if(type === 'prev'){
        if(this.currentPhotoNum === 1){
          this.$message({
            type:'warning',
            message: "正显示第一张"
          })
        } else {
          this.saveNoProblem((update)=>{
            update && this.updatePicList()
            this.thermometryRectMarkList = []
            this.thermometryDotMarkList = []
            this.currentPhotoNum = this.currentPhotoNum - 1
            this.currentPhoto = this.picList[this.currentPhotoNum -1];
            !update && this.getHistoryPhotoList()
            this.resetQuestionStatus(1)
          })
        }
      } else {
        if(this.currentPhotoNum === this.picList.length){
          this.$message({
            type:'warning',
            message: "正显示最后一张"
          })
        } else {
          this.saveNoProblem((update)=>{
            update && this.updatePicList()
            this.thermometryRectMarkList = []
            this.thermometryDotMarkList = []
            this.currentPhotoNum = this.currentPhotoNum + 1
            this.currentPhoto = this.picList[this.currentPhotoNum - 1];
            !update && this.getHistoryPhotoList()
            this.resetQuestionStatus(1)
          })
        }
      }
    },
    // 重置问题状态
    resetQuestionStatus(resetMark){
      this.markList = []
      this.$refs['aiPanel-editor'].getMarker().clearData();
      this.note = undefined
      this.typeId = undefined
      this.selectRenderIndex = -1
      resetMark === 1 && this.getOriginalMark()
    },
    // 改变当前显示图片
    changeCurrentPhoto(index) {
      this.currentPhoto = this.historyPhotoList[index];
      this.currentHistoryPhotoNum = index;
      this.resetQuestionStatus(1)
    },
    // 时间刷选
    changeDate(dateArr){
      if(dateArr){
        this.startTime = dateArr[0]
        this.endTime = dateArr[1]
      } else {
        this.startTime = undefined
        this.endTime = undefined
      }
      this.getHistoryPhotoList()
    },
    // 生成多边形标记
    getPolygonMark() {

    },
    // 刷新多边形标记
    refreshPolygonMarker(pointList) {
      this.polygonLineList = []
      let domImg = document.getElementsByClassName("vmr-ai-raw-image")[0]
      pointList.forEach((point, index) => {
        let xNum = 0
        for(let key in point) {
          if(key.indexOf('x') !== -1) {
            xNum ++
          }
        }
        this.polygonId = Math.random()
        for(let i = 0; i < xNum; i++) {
          console.log('point: ', point);
          console.log('`${point.x}${i}`: ', point[`x${i}`]);
          let createData = createPoints({
            offsetX: i === 0 ? point.x / 100 * domImg.width : point[`x${i}`] / 100 * domImg.width,
            offsetY: i === 0 ? point.y / 100 * domImg.height : point[`y${i}`] / 100 * domImg.height
          }, this.polygonId, domImg)
          createData.line && this.polygonLineList.push(createData.line)
        }
      })
        console.log('this.polygonLineList: ', this.polygonLineList);
    },
    // 生成原有标记
    getOriginalMark(){
      if(this.type === 2 && this.currentPhoto.stationInfraredRecordRectangleEntities && this.currentPhoto.stationInfraredRecordRectangleEntities.length) {
        this.currentPhoto.stationInfraredRecordRectangleEntities.filter(item => {
          if(item.type === 1) {   // 矩形
            let x = Number(item.x.replace(/[^\d.]/g,''))
            let y = Number(item.y.replace(/[^\d.]/g,''))
            let x1 = Number(item.x1.replace(/[^\d.]/g,''))
            let y1 = Number(item.y1.replace(/[^\d.]/g,''))
            let position = {
              x: item.x,
              y: item.y,
              x1: Math.abs(x1 - x) < 1 ? `${x1 + 1}%` : item.x1,   // 有些AI识别的坐标差距太小，标记插件显示不出来，所以手动把坐标增加
              y1: Math.abs(y1 - y) < 1 ? `${y1 + 1}%` : item.y1,  // 有些AI识别的坐标差距太小，标记插件显示不出来，所以手动把坐标增加
            }
            this.thermometryRectMarkList.push({
              key: item.id,
              result: {
                ...item,
                position,
                tagName: `max:${item.maxTemperature}°C,avg:${item.avgTemperature}°C, min:${item.minTemperature}°C`,
                tag: item.id,
              },
            })
          } else {  // 点
            this.thermometryDotMarkList.push(item)
          }
        })
        this.thermometryRectMarkList.forEach((item, index)=>{
          let randerList = [
            {
              tag: item.result.id,
              tagName: `max:${item.result.maxTemperature}°C,avg:${item.result.avgTemperature}°C, min:${item.result.minTemperature}°C`,
              type: item.result.type,
              position: item.result.position,
              uuid: item.result.id,  
              rander: 1
            },
          ];
          this.randerMark(randerList);
        })
      }
      if(this.currentPhoto.defectInfoEntityList && this.currentPhoto.defectInfoEntityList.length){
        this.currentPhoto.defectInfoEntityList.forEach((item, index)=>{
          let x = Number(item.x.replace(/[^\d.]/g,''))
          let y = Number(item.y.replace(/[^\d.]/g,''))
          let x1 = Number(item.x1.replace(/[^\d.]/g,''))
          let y1 = Number(item.y1.replace(/[^\d.]/g,''))
          let randerList = [
            {
              tag: item.id,
              tagName: this.type === 1 ? item.note : item.type,
              type: item.type,
              position: {
                x: item.x,
                y: item.y,
                x1: Math.abs(x1 - x) < 1 ? `${x1 + 1}%` : item.x1,   // 有些AI识别的坐标差距太小，标记插件显示不出来，所以手动把坐标增加
                y1: Math.abs(y1 - y) < 1 ? `${y1 + 1}%` : item.y1,  // 有些AI识别的坐标差距太小，标记插件显示不出来，所以手动把坐标增加
              },
              uuid: item.id,  
              typeId: item.typeId,
              note: item.note,
            },
          ];
          this.randerMark(randerList);
        })
      }
    },
    loadImage(item) {
      if (this.currentPhoto.id == item.id) {
        this.waiting = false;
      }
    },
    //渲染生成
    randerMark(list) {
      this.$refs["aiPanel-editor"].getMarker().renderData(list);
      // console.log('document.getElementsByClassName("g-image-op-content"): ', document.getElementsByClassName("g-image-op-content"));
      let select = document.getElementsByClassName("g-image-op-content")[this.selectRenderIndex];
      if(select){
        select.children[1].innerHTML = list[0].tagName;
        this.selectRenderIndex = this.markList.length - 1;
        this.addTitle(this.selectRenderIndex)
      }
    },
    // 图片加载完成后回调，不包含data:image格式。回调参数,data=
    onImageLoad(data) {
      // this.getOriginalMark()
    },
    onReady(data) {
      this.getOriginalMark()
      this.getPolygonMark()
    },
    // 当画完一个标注框时回调，参数为data【标注数据】, uniqueKey
    onDrawOne() {
      this.number++;
      this.$refs["aiPanel-editor"].getMarker().setTag({
        tagName: "COL_" + this.number,
        tag: this.uuid,
        typeId: undefined
      });
      this.markList = this.$refs["aiPanel-editor"].getMarker().getData();
      this.selectRenderIndex = this.markList.length - 1;
      if(this.type === 2 && !this.markList[this.selectRenderIndex].rander) {
        this.getThermometryTem(1, this.markList[this.selectRenderIndex].position)
      }
    },
    // 当选中图片上的标注框时回调，参数为data【标注数据】, uniqueKey
    onSelect() {
      let selectid = document.getElementsByClassName("selected")[0].dataset.uuid;
      this.markList.forEach((item,index)=>{
        if(item.uuid == selectid){
          this.selectRenderIndex = index
        }
      })
    },
    //当标注框位置或者标框属性发生改动时回调，参数为data【标注数据】,uniqueKey
    onUpdated(updatedList) {
      let markDom = document.getElementsByClassName("annotation"); // 标记的dom
      for (let i = 0; i < updatedList.length; i++) {
        let position = {
          x:markDom[i].style.left,
          x1:`${Number(markDom[i].style.left.replace(/%/g, "")) +
            Number(markDom[i].style.width.replace(/%/g, ""))}%`,
          y:markDom[i].style.top,
          y1:`${Number(markDom[i].style.top.replace(/%/g, "")) +
              Number(markDom[i].style.height.replace(/%/g, ""))}%`
        }
        if (markDom[i] && this.markList[i]) {
          if (this.markList[i].uuid == markDom[i].dataset.uuid) {
            let y = Number((position.y).split("%")[0])
            let imgDomHeight = document.getElementsByClassName("vmr-ai-panel")[0].offsetHeight
            if(y < 0.5){  // 如果标记离顶部不到0.5%，则定义为0.5%(强行修复插件bug)
              position.y = "0.5%"
              markDom[i].style.top = position.y
              this.$refs["aiPanel-editor"].getMarker().setTag({
                ...updatedList[i],
                position
              });
            }
            if(y * imgDomHeight / 100 < 32){
              this.$nextTick(()=>{
                markDom[i].getElementsByClassName("g-image-op")[0].style.bottom = "-32px"
                markDom[i].getElementsByClassName("g-image-op")[0].style.top = "auto"
              })
            } else {
              markDom[i].getElementsByClassName("g-image-op")[0].style.bottom = "auto"
              markDom[i].getElementsByClassName("g-image-op")[0].style.top = "-32px"
            }
            this.markList[i].position = position;
            if(this.type === 2 && this.selectRenderIndex === i && !this.markList[this.selectRenderIndex].rander) {
              this.getThermometryTem(1, position)
            }
            this.markList[i].rander = 0;
          }
        }
      }
    },
    // 获取温度
    getThermometryTem: debounce(function(type, position) {
      this.$post('/stationInfraredRecord/getTem', {
        type,
        photoId: this.currentPhoto.id,
        ...position,
      }).then(res => {
        if(type === 1) {
          let tagName = `max:${res.param.result.maxTemperature}℃,avg:${res.param.result.avgTemperature}℃, min:${res.param.result.minTemperature}℃`
          this.$set(this.markList, this.selectRenderIndex, {
            ...this.markList[this.selectRenderIndex],
            tagName,
            type: tagName,
          })
          this.$refs["aiPanel-editor"].getMarker().getData()[this.selectRenderIndex].tagName = tagName
          let select = document.getElementsByClassName("g-image-op-content")[this.selectRenderIndex];
          select.children[1].innerHTML = tagName;
          this.addTitle(this.selectRenderIndex)
          this.$set(this.thermometryRectMarkList, this.selectRenderIndex, {
            key: this.markList[this.selectRenderIndex].uuid,
            result: {
              ...res.param.result,
              tagName
            },
          })
        } else {
          this.thermometryDotMarkList.push({
            ...res.param.result,
            key: Math.random()
          })
        }
      });
    }),
    // 改变当前选中的问题列表
    selectMark(item, index){
      this.selectRenderIndex = index
      let annotation = document.getElementsByClassName("annotation");
      for (let i = 0; i < annotation.length; i++) {
        if (annotation[i].dataset.uuid == item.uuid) {
          for (let a = 0; a < annotation[i].children.length; a++) {
            if ( annotation[i].children[a].classList.contains("resize-dot") ) {
              annotation[i].children[a].classList.remove("hidden");
            }
          }
        } else {
          for (let a = 0; a < annotation[i].children.length; a++) {
            if ( annotation[i].children[a].classList.contains("resize-dot") == true ) {
              annotation[i].children[a].classList.add("hidden");
            }
          }
        }
      }
    },
    addTitle(i){
      let selectid = document.getElementsByClassName("annotation");
      selectid[i].getElementsByClassName('g-image-op')[0].setAttribute('title',this.markList[i].tagName)
    },
    // 红外删除标记
    delTem(index, item) {
      if(item.type === 2) {
        this.thermometryDotMarkList = this.thermometryDotMarkList.filter(tItem => {
          return tItem.key !== item.key
        })
      } else {
        this.delMark(index, item)
        this.thermometryRectMarkList.splice(index, 1)
      }
    },
    //删除标记
    delMark(index, item) {
      let selectid = document.getElementsByClassName("annotation");
      for (let i = 0; i < selectid.length; i++) {
        if (selectid[i].dataset.uuid == item.uuid) {
          selectid[i].remove();
        }
      }
      this.$refs["aiPanel-editor"].getMarker().getData().splice(index, 1);
      if( this.markList.length ){
        this.selectRenderIndex = index === 0 ? 0 : index - 1
      } else {
        this.selectRenderIndex = index - 1
      }
    },
    // 获取表计类型列表
    getMeterReadTypeList() {
      this.$get("/stationInfraredThreshold/getList", {
        name: "表计读数"
      }).then((res) => {
        if (res.code === 20000) {
          this.meterReadTypeList = res.param.list
        } else {
          this.$message({
            type: "error",
            message: res.msg
          });
        }
      })
    },
    // 选择表计类型
    changeMeterReadType() {
      this.$set(this.markList, this.selectRenderIndex, {
        ...this.markList[this.selectRenderIndex],
        type: this.meterName,
        tagName: this.meterName,
        typeId: null,
      })
    },
    // 选择问题类型
    changeQuestionType(){
      let tagName = ""
      this.questionList.forEach((item) => {
        if(item.id === this.typeId){
          tagName = item.name
        }
      })
      this.$set(this.markList, this.selectRenderIndex, {
        ...this.markList[this.selectRenderIndex],
        typeId: this.typeId,
        tagName,
        type: tagName
      })
      this.$refs["aiPanel-editor"].getMarker().getData()[this.selectRenderIndex].tagName = tagName
      let select = document.getElementsByClassName("g-image-op-content")[this.selectRenderIndex];
      select.children[1].innerHTML = tagName;
      this.addTitle(this.selectRenderIndex)
    },
    // 改变备注
    changeRemark(){
      this.$set(this.markList, this.selectRenderIndex, {
        ...this.markList[this.selectRenderIndex],
        note: this.note,
      })
    },
    // 改变数值(表计使用)
    // 表计,备注：数值、type：@表计读数@ 这样传值
    changeNum() {
      this.$set(this.markList, this.selectRenderIndex, {
        ...this.markList[this.selectRenderIndex],
        note: this.note,
      })
      this.$refs["aiPanel-editor"].getMarker().getData()[this.selectRenderIndex].tagName = this.note
      let select = document.getElementsByClassName("g-image-op-content")[this.selectRenderIndex];
      select.children[1].innerHTML = this.note;
      this.addTitle(this.selectRenderIndex)
    },
    // 查看过的原为未识别的图片，都设为无问题
    saveNoProblem(callback){
      // 表计读数、红外用flag判断，其他用status判断
      if((this.type === 1 || this.type === 2) && !this.currentPhoto.flag || (this.type !== 1 && this.type !== 2) && !this.currentPhoto.status && !this.saved){
        if(this.isSaving){
          this.$message.warning("正在保存中，请稍候");
          return false;
        }
        this.isSaving = true
        this.savingCurrentPhoto = {...this.currentPhoto}
        if(this.type === 2) {
          this.$post("/stationInfraredRecord/saveInfrared", {
            photoId: this.currentPhoto.id,
            list: []
          }).then((res)=>{
            this.isSaving = false
            if(res.code === 20000){
              typeof(callback) === "function" && callback(true)
            } else {
              this.$message({
                type:'warning',
                message: res.msg
              })
            }
          })
        } else {
          this.$post(`/stationIdentifyRecord/update/defect/info/${this.currentPhoto.id}/${this.type}`, []).then((res)=>{
            this.isSaving = false
            if(res.code === 20000){
              typeof(callback) === "function" && callback(true)
            } else {
              this.$message({
                type:'warning',
                message: res.msg
              })
            }
          })
        }
      } else {
        typeof(callback) === "function" && callback(false)
      }
    },
    // 保存标记
    save(){
      if(this.isSaving){
        this.$message.warning("正在保存中，请稍候");
        return false;
      }
      if(this.type === 2) {
        let list = this.thermometryRectMarkList.map(item => {
          return item.result
        }).concat(this.thermometryDotMarkList)
        this.savingCurrentPhoto = {...this.currentPhoto}
        this.$post("/stationInfraredRecord/saveInfrared", {
          photoId: this.currentPhoto.id,
          list: this.thermometryDotMarkList.concat(this.thermometryRectMarkList.map(item => item.result))
        }).then((res)=>{
          this.isSaving = false
          if(res.code === 20000){
             this.$message({
              type:'success',
              message: "保存成功"
            })
            this.updatePicList()
            this.currentPhoto = {
              ...this.currentPhoto,
              flag: 2
            }
          } else {
            this.$message({
              type:'warning',
              message: res.msg
            })
          }
        })
      } else {
        let empty = this.markList.some((item)=>{
          return !item.type
        })
        if(empty){
          this.$message.error("有尚未选择属性的标记");
          return false;
        }
        this.isSaving = true
        this.savingCurrentPhoto = {...this.currentPhoto}
        let submitList = []
        submitList = this.markList.map((item)=>{
          return {
            x: item.position.x,
            y: item.position.y,
            x1: item.position.x1,
            y1: item.position.y1,
            typeId: item.typeId,
            type: item.type,
            note: item.note
          }
        })
        this.$post(`/stationIdentifyRecord/update/defect/info/${this.currentPhoto.id}/${this.type}`, submitList).then((res)=>{
          this.isSaving = false
          if(res.code === 20000){
             this.$message({
              type:'success',
              message: "保存成功"
            })
            this.updatePicList()
            if(this.type === 1) {
              this.currentPhoto = {
                ...this.currentPhoto,
                flag: 2
              }
            } else {
              this.currentPhoto = {
                ...this.currentPhoto,
                status: 2
              }
            }
          } else {
            this.$message({
              type:'warning',
              message: res.msg
            })
          }
        })
      }
    },
    // 保存后更新照片列表
    updatePicList(){
      this.saved = true
      if(this.type === 2) {
        let stationInfraredRecordRectangleEntities = this.thermometryRectMarkList.map(item => {
          return item.result
        })
        stationInfraredRecordRectangleEntities = stationInfraredRecordRectangleEntities.concat(this.thermometryDotMarkList)
        for(let i = 0; i < this.picList.length; i++){
          if(this.savingCurrentPhoto.id === this.picList[i].id){
            this.$set(this.picList, i, {
              ...this.picList[i],
              stationInfraredRecordRectangleEntities
            })
            break
          }
        }
      } else {
        let defectInfoEntityList = this.markList.map((item)=>{
          return {
            ...item,
            ...item.position
          }
        })
        for(let i = 0; i < this.picList.length; i++){
          if(this.savingCurrentPhoto.id === this.picList[i].id){
            this.$set(this.picList, i, {
              ...this.picList[i],
              defectInfoEntityList
            })
            break
          }
        }
      }
      this.getHistoryPhotoList()
      this.saved = false
    },
    // 隐藏标记页面
    hideMark(){
      this.saveNoProblem((update)=>{
        this.$emit("hideMark", true)
      })
    },
    // 设置问题
    openSet(){
      this.showMarkSet = true
    },
    // 获取温度阈值
    getThermometryValue() {
      this.$get("/stationInfraredRecord/getThreshold").then(({ code, param }) => {
        if (code === 20000) {
          this.thresholdValue = param.value;
        } else {
          this.$message.error("获取红外测温阈值错误！");
        }
      });
    },
  }, 
  components: {
    "ui-marker": AIMarker,
    QuestionSet    
  }
}
</script>

<style lang="scss" scoped>
  .defecting-mark{
    position: absolute;
    top: 0.64rem;
    left: 0;
    bottom: 0;
    right: 0;
    padding: .24rem;
    z-index: 99;
    @include bgUrl("/img/", "/center_bgc.png");
    background-size: cover;
    // display: flex;
    // justify-content: flex-start;
    height: calc( 100% - 1.2rem);
    /deep/ .el-range-input{
      color: #fff;
      background-color: transparent;
    }
    /deep/ .el-input__inner {
      color: #fff;
      @include borderColor("op6MainColor");
      background-color: transparent;
    }
    /deep/ .el-range-separator{
      color: #fff;
    }
    .content-left-bg,.content-right-bg{
      width: 5.06rem;
      height: calc(100% - .16rem);
      position: absolute;
      left: .08rem;
      top: .08rem;
    }
    .content-right-bg{
      left: auto;
      right: .08rem;
    }
    .main_wrap{
      width: 100%;
      font-size: .16rem;
      @include bgUrl("../../../image/", "/right_border.png");
      background-repeat: no-repeat;
      background-size: 100% 100%;
      height: 100%;
      position: relative;
      z-index: 1;
      .date_txt{
        font-size: .14rem;
        padding: 0.14rem .2rem .06rem .2rem;
        margin-bottom: .16rem;
        .icon{
          @include fontColor("mainColor");
          cursor: pointer;
          font-size: .1rem;
        }
        .date-txt{
          color: rgba(255, 255, 255, 0.8);
          margin-left: .12rem;
        }
      }
    }
    .main{
      margin-right: .08rem;
      position: relative;
      display: flex;
      justify-content: flex-start;
      height: calc(100% - 0.53rem);
      padding: 0 .16rem;
      .content{
        .icon{
          font-size: .16rem;
          @include fontColor("mainColor");
          margin-left: .16rem;
          cursor: pointer;
        }
      }
      .leftList{
        height: calc(100% - 0.65rem);
        flex: 1;
        .leftList_content {
          height: calc(100% - 0.2rem)
        }
      }
      .topList,.bottomList,.leftList_content{
        border: 1px solid rgba(119, 187, 182, 0.2);
        height: 49%;
      }
      .topList,.leftList_content{
        margin-bottom: .08rem;
        overflow: hidden;
        .title{
          padding: .11rem .16rem;
          color: rgba(255, 255, 255, 0.8);
          @include borderSolidBottom(1px, "op2MainColor");
          .icon{
            font-size: .14rem;
            @include fontColor("mainColor");
            margin-left: .16rem;
          }
        }
        .content{
          margin-top: .16rem;
          height: calc(100% - 0.6rem);
          overflow-y: auto;
        }
        .content_item{
          display: flex;
          justify-content: space-between;
          cursor: pointer;
          margin-bottom: .08rem;
          padding: .12rem .16rem .1rem .16rem;
          &.active{
            .name{
              @include fontColor("mainColor");
            }
            @include backgroundColor("op1MainColor");
          }
          .name{
            color: #FFFFFF;
            font-size: 14px;
          }

        }
      }
      .bottomList{
        @include borderSolid(1px, "op2MainColor");
        flex: 1;
        .bottomHeader{
          display: flex;
          justify-content: space-between;
          padding: .11rem .16rem;
          @include borderSolidBottom(1px, "op2MainColor");
          .title{
            color: rgba(255, 255, 255, 0.8);
          }
          .icon{
            width: .18rem;
            height: .18rem;
            cursor: pointer;
          }
        }
        .content{
          padding: .16rem;
          .content_item{
            display: flex;
            justify-content: space-between;
            margin-bottom: .08rem;
            .name{
              text-align: right;
              font-size: .14rem;
              color: #fff;
              display: inline-block;
              line-height: .4rem;
            }
          }
        }
      }
      .save{
        width: 100%;
        margin-top: .08rem;
        height: .4rem;
        line-height: .4rem;
        padding: 0;
        @include backgroundColor("mainColor");
        color: #051D28 !important;
        &.saving{
          background: #525151;
          cursor: not-allowed;
        }
      }
      .right_wrap{
        flex: 4;
        height: calc(100% - 0.5rem);
        border: 1px solid rgba(119, 187, 182, 0.2);
        margin-left: .08rem;
        .right_top_content{
          display: flex;
          justify-content: flex-start;
          background: rgba(5, 29, 40, 0.8);
          height: 100%;
        }
        .page{
          margin-top: .15rem;
          width: 100%;
          display: flex;
          justify-content: space-around;
          font-size: .14rem;
          .prev_text, .next_text{
            @include fontColor("mainColor");
            cursor: pointer;
          }
          .num{
            color: #fff;
          }
        }
      }
      .middlePic{
        flex: 3;
        max-width: 75%;
        position: relative;
        .polygonLine {
          position:absolute;
          border-top: 2px solid #ef2100;
          transform-origin: 0 50%;
          z-index: 1;
        }
        .polygonPoint {
          position:absolute;
          z-index: 2;
          transform: translateY(-100%);
          font-size: 13px;
          background-color: hsla(0,0%,100%,.6);
          color: #333;
          line-height: 30px;
          height: 30px;
          padding: 0px 5px;
          &::before {
            content: "";
            display: inline-block;
            width: .01rem;
            height: .01rem;
            border-radius: 50%;
            background: #ef2100;
            position: absolute;
            top: .01rem;
          }
        }
        .big_btn{
          background: rgba(0,0,0,.6);
          border-radius: .02rem;
          @include borderSolid(1px, "mainColor");
          position: absolute;
          right: .16rem;
          bottom: .1rem;
          @include fontColor("mainColor");
          text-align: center;
          padding: .1rem .15rem;
          cursor: pointer;
          z-index: 3;
        }
        .img_look {
          position: absolute;
          left: 0;
          top: 0;
          height: 100%;
          width: 100%;
          opacity: 0;
        }
        .right_btn{
          display: flex;
          width: .2rem;
          height: .72rem;
          @include bgUrl("../../../image/", "/unfold.svg");
          background-repeat: no-repeat;
          background-size: 100% 100%;
          position: absolute;
          top: 50%;
          transform: translate(-50%);
          right: -.36rem;
          @include fontColor("mainColor");
          font-size: .12rem;
          text-align: center;
          align-items: center;
          cursor: pointer;
        }
        .right_btn_status{
          @include bgUrl("../../../image/", "/fold.svg");
          background-repeat: no-repeat;
          background-size: 100% 100%;
        }
        .funAndHotPic{
          width: 100%;
          height: 100%;
          position: relative;
          z-index: 2;
        }
        .maxText {

        }
        .minText {
          
        }
        .overText {
          background: red;
        }
        .dotText{
          font-size: 0.14rem;
          z-index: 1;
          padding: 0 .1rem;
          background: #051D28;
          color: #fff;
          &::before {
            content: "";
            display: inline-block;
            width: .16rem;
            height: .16rem;
            border-radius: 50%;
            position: absolute;
            top: -.08rem;
            left: -.08rem;
            background: #fff;
          }
          &.overText {
            background: #FE3737;
          }
        }
        .visible_img_close{
          font-size: .14rem;
          position: absolute;
          bottom: .06rem;
          left: .06rem;
          width: 1rem;
          height: .32rem;
          @include borderSolid(1px, "op2MainColor");
          background: rgba(5, 29, 40, 0.8);
          @include fontColor("mainColor");
          display: flex;
          justify-content: center;
          align-items: center;
          cursor: pointer;
          .icon{
            margin-right: .1rem;
            width: .18rem;
            height: .18rem;
          }
        }
        .visible_img_wrap{
          position: absolute;
          bottom: .06rem;
          left: .06rem;
          border-radius: .02rem;
          z-index: 3;
          @include borderSolid(1px, "op2MainColor");
          font-size: 0;
          .visible_img{
            height: 2.7rem;
          }
          .visible_img_hidden,.visible_img_open{
            position: absolute;
            top: .06rem;
            right: .36rem;
            cursor: pointer;
            width: .16rem;
            height: .16rem;
          }
          .visible_img_open{
            right: auto;
            right: .06rem;
          }
        }
      }
      .right{
        flex: 1;
        font-size: .16rem;
        // overflow: hidden;
        border-left: 1px solid rgba(119, 187, 182, 0.2);       
        position: relative; 
        margin-left: .26rem;
        .title{
          padding: .11rem .16rem;
          color: rgba(255, 255, 255, 0.8);
          border-bottom: 1px solid rgba(119, 187, 182, 0.2);
          .icon{
            font-size: .14rem;
            @include fontColor("mainColor");
            margin-left: .16rem;
          }
        }
        .threshold {
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: #fff;
          font-size: .14rem;
          padding: .16rem .16rem 0;
          /deep/ .el-input {
            width: 60%;
          }
          /deep/.el-input__inner {
            width: 100%;
            background: rgba(5, 29, 40, 0.6);
            @include borderColor("op6MainColor");
            border-radius: .05rem;
            color: white;
          }
        }
        .date{
          display: flex;
          margin: .16rem auto;
        }
        .nodata {
          color: #ccc;
          text-align: center;
          margin-top: .2rem;
        }
        .pic_list {
          padding: 0 .12rem;
          margin: .08rem auto;
          overflow-y: auto;
          height: calc(100% - 1.7rem);
          .pic_list_item {
            position: relative;
            margin-bottom: .12rem;
            cursor: pointer;
            &:last-child{
              margin-bottom: 0;
            }
            // .pic_icon {
            //   position: absolute;
            //   top: 6px;
            //   left: 6px;
            //   // color: @primary-color;
            // }
            .img {
              width: 100%;
            }
            .hasWorse {
              padding: .02rem;
              background: rgba(0, 0, 0, 0.8);
              color: #F80000;
              position: absolute;
              top: .06rem;
              right: .06rem;
              font-size: .12rem;
            }
            .noMark{
              color: #ffeb00;
              position: absolute;
              top: .06rem;
              right: .06rem;
              font-size: .12rem;
            }
            .bottom {
              // position: absolute;
              // bottom: 6px;
              // left: 0;
              
              color: #fff;
              font-size: .15rem;
              font-weight: 300;
              width: 100%;
              text-align: center;
              margin: .08rem auto .04rem;
            }
            &.active {
              @include borderSolid(1px, "op2MainColor");
              @include backgroundColor("op1MainColor");
              padding: .02rem;
              .bottom{
              @include fontColor("mainColor");

              }
            }
          }
        }
      }
    }
    /deep/ .g-image-op-del {
      display: none;
    }
    /deep/ .annotation {
      background: transparent;
      border: 2px solid rgba(239, 33, 0, 1);
      // border-radius: 50%;
    }
    // /deep/.draft{
    //   border-radius: 50%;
    // }
    /deep/.g-image-op {
      // bottom: -32px;
      top: -32px;
      left: 50%;
      transform:translate(-50%,0%);
      font-size: 13px;
      height: 32px;
      max-width: 100%;
      /deep/.g-image-op-content{
        padding:0px 5px;
      }
      /deep/.g-image-op-name{
        display: inline-block;
        max-width: 100%;
        overflow: hidden;
        white-space: nowrap;
        // text-overflow: ellipsis;
      }
      i {
        font-size: 14px;
      }
    }
    /deep/ .vmr-ai-panel{
      height: 100% !important;
    }
    /deep/.vmr-ai-raw-image {
      height: 100% !important;
      width: 100% !important;
    }
    /deep/.vmr-g-image {
      height: 100% !important;
      background: rgba(5, 29, 40, 0.8);
      // display: flex;
      // justify-content: flex-end;
    }
    /deep/ .vmr-ai-raw-image-mask {
      height: 100% !important;
    }
    /deep/ .el-pagination{
      background: transparent !important;
      margin-top: 0 !important;
    }
  }
</style>
