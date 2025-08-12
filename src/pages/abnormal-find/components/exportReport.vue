<template>
  <div class="exportReport">
    <img class="content-left-bg" :src="require('../images/'+$store.state.themes+'/left_out_border.png')" alt="">
    <img class="content-right-bg" :src="require('../images/'+$store.state.themes+'/right_out_border.png')" alt="">
    <div class="main_wrap">
      <div class="date_txt ">
        <i class="el-icon-arrow-left icon" @click="hideExport"></i>
        <span class="date-txt">导出报告</span>
      </div>
      <div class="main">
        <el-button size="small" class="export_btn" @click="exportReport">导出报告</el-button>
        <div v-if="selectTypeName == '水务' && defectList.length" class="total-info">
          <span>发现</span>
          <div v-for="(item, i) in defectList" :key="i">
            <span>{{item.name}}</span>
            <span>{{item.num}}</span>
            <span>处</span>
            <span v-if="i !== defectList.length-1">，</span>
          </div>
        </div>
        <div class="chooseItem" v-if="selectedTableList.length">
          <span class="chooseNum">已选 {{selectedTableList.length}} 张照片</span>
          <span class="cancelChoose" @click="cancelChoose">取消选择</span>
        </div>
        <!-- 水务 -->
        <el-table
          ref="table"
          v-if="selectTypeName == '水务'"
          v-loading="isLoading"
          element-loading-background="rgba(5, 29, 40, .8)"
          border
          :data="exportList"
          :row-key="(row)=>{ return row.id }"
          :row-style="{height: 231 + 'px'}"
          @selection-change="selectionItem"
        >
          <el-table-column
            :reserve-selection='true'
            type="selection"
          >
          </el-table-column>
          <el-table-column prop="picture" label="照片" width="352">
            <template slot-scope="scope">
              <div class="pic-cell">
                <img :src="pic + scope.row.problemUrl" class="img_show" @click="showBigImg({photoUrl: pic + scope.row.problemUrl})"/>
                <span :title="scope.row.photoName">{{scope.row.photoName}}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="picture" label="历史照片" width="352">
            <template slot-scope="scope">
              <div class="pic-cell" v-if="scope.row.clearPhoto">
                <div class="img-container">
                  <img :src="pic + scope.row.clearPhoto.thumbnailUrl" class="img_show" @click="showBigImg({photoUrl: pic + scope.row.clearPhoto.photoUrl})"/>
                  <div class="btn" @click="changePic(scope.row)">
                    <span>更换照片</span>
                  </div>
                </div>
                <span :title="scope.row.clearPhoto.name">{{scope.row.clearPhoto.name}}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="taskName" label="分组" width="110"></el-table-column>
          <el-table-column prop="defectName" label="问题类型" width="120"></el-table-column>
          <el-table-column prop="createTime" label="经纬度">
            <template slot-scope="scope">
              <div class="location">
                <!-- <el-input 
                  v-model="scope.row.lng"
                  :placeholder ="scope.row.lng ? scope.row.lng + ' E' : null "
                  @input="changeLngVal(scope)"
                ></el-input>
                <el-input
                  v-model="scope.row.lat"
                  :placeholder ="scope.row.lat ? scope.row.lat + ' N' : null " 
                  @input="changeLatVal(scope)"
                >
                </el-input> -->
                <span>{{scope.row.lng ? scope.row.lng + ' E' : null}}</span>
                <span>{{scope.row.lat ? scope.row.lat + ' E' : null}}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="位置">
            <template slot-scope="scope">
              <span class="column_txt">{{scope.row.locationInfo}}</span>
              <i class="el-icon-picture-outline icon" v-if="scope.row.locationInfo" @click="showBigImg({photoUrl: pic + scope.row.locationUrl})"></i>
            </template>
          </el-table-column>
          <el-table-column prop="note" label="备注"></el-table-column>
          <el-table-column label="操作" width="200">
            <template slot-scope="scope">
              <el-button size="small" @click="screenshot(scope.row, scope.$index)">位置截图</el-button>
              <el-button size="small" @click="addRemark(scope.row)">{{scope.row.note ? '编辑备注' : '添加备注'}}</el-button>
              <el-button size="small" @click="changePic(scope.row)" v-if="selectTypeName == '水务'">更换历史照片</el-button>
            </template>
          </el-table-column>
        </el-table>
        <!-- 其他 -->
        <el-table
          ref="table"
          v-else
          v-loading="isLoading"
          element-loading-background="rgba(5, 29, 40, .8)"
          border
          :data="exportList"
          :row-key="(row)=>{ return row.id }"
          @selection-change="selectionItem"
        >
          <el-table-column
            :reserve-selection='true'
            type="selection"
          >
          </el-table-column>
          <el-table-column prop="audioName" label="照片">
            <template slot-scope="scope">
              <img :src="pic + scope.row.thumbnailUrl" class="img_show" @click="showBigImg({photoUrl: pic + scope.row.photoUrl})"/>
            </template>
          </el-table-column>
          <el-table-column prop="photoName" label="照片名"></el-table-column>
          <el-table-column prop="createTime" label="时间"></el-table-column>
          <el-table-column prop="createTime" label="位置">
            <template slot-scope="scope">
              <span class="column_txt">{{scope.row.locationInfo}}</span>
              <i class="el-icon-picture-outline icon" v-if="scope.row.locationInfo" @click="showBigImg({photoUrl: pic + scope.row.locationUrl})"></i>
            </template>
          </el-table-column>
          <el-table-column prop="note" label="备注"></el-table-column>
          <el-table-column label="操作">
            <template slot-scope="scope">
              <el-button size="small" @click="screenshot(scope.row, scope.$index)">位置截图</el-button>
              <el-button size="small" @click="addRemark(scope.row)">{{scope.row.note ? '编辑备注' : '添加备注'}}</el-button>
            </template>
          </el-table-column>
        </el-table>
        <!-- <el-pagination
          layout="prev, pager, next"
          :page-size="pagination.limit"
          :total="pagination.totalCount"
          :currPage-page="pagination.currPage"
          @currPage-change="handleCurrentChange"
          @prev-click="handleCurrentChange"
          @next-click="handleCurrentChange"
        ></el-pagination> -->
      </div>
    </div>
    <el-dialog
      :visible.sync="isRemark"
      :title="currentQuestion.note ? '编辑备注' : '添加备注'"
      :modal="false"
      width="30%"
      custom-class="remarkModel"
      v-if="isRemark"
    >
      <slot>
        <el-input v-model="remark" placeholder="请输入备注"></el-input>
      </slot>
      <span slot="footer" class="footer">
        <el-button @click="isRemark = false">取 消</el-button>
        <el-button type="primary" @click="saveRemark"  :class="saving ? 'disabled': ''">保 存</el-button>
      </span>
    </el-dialog>
    <el-dialog
      :visible.sync="isScreenshot"
      :before-close="hideScreenshot"
      :modal="false"
      top="1.5rem"
      title="位置截图"
      width="9.35rem"
      custom-class="importModel"
      v-if="isScreenshot"
    >
      <slot>
        <div class="tips" v-if="isShowTips">
          请调整地图至合适的大小和位置，点击保存会自动截取当前画面
          <i class="el-icon-close icon" @click="isShowTips = false"></i>
        </div>
        <div class="header">
          <div class="title">{{currentQuestion.name}}</div>
          <div class="time">{{currentQuestion.createTime}}</div>
        </div>
        <!-- <div id="map" class="gd_map"></div> -->
        <!-- <iframe id="iearth" class="gd_map" src="/earth.html" /> -->
        <!-- 导入earth-center -->
        <Earth
          ref="earth"
          :industryType="selectTypeName"
        >

        </Earth>
        <el-input v-model="locationInfo" placeholder="可手动输入地址信息"></el-input>
      </slot>
      <span slot="footer" class="footer">
        <el-button @click="hideScreenshot">关 闭</el-button>
        <!-- <el-button @click="saveScreenshot('next')">保存并下一张</el-button> -->
        <el-button type="primary" @click="saveScreenshot" :class="savingScreenshot || saving ? 'disabled': ''">保 存</el-button>
      </span>
    </el-dialog>
    <!-- 查看图片 -->
    <div id="images" v-viewer v-show="false">
      <img
        v-for="(item, index) in showBigImgList"
        :key="'img'+index"
        :src="item"
        alt=""
      />
    </div>
    <!-- 更改历史照片 -->
    <ChangePicture
      v-model="showChangePicture"
      :photoRecordId="photoRecordId"
      :historyPhotoId="historyPhotoId"
      :missionList="missionList"
      :photoList="photoList"
      :totalpage="totalpage"
      :totalpic="totalpic"
      @handleChangeSearch="handleChangeSearch"
      @handleClickPhoto="handleClickPhoto"
    ></ChangePicture>
  </div>
</template>

<script>
import ChangePicture from './changePicture.vue'
import html2canvas  from "html2canvas"
import { iconUrlMap } from "../config"
import remoteLoad from '../remoteLoad.js'
import { getCurrentTab } from '../../analyse-center/permissions.js'
import Earth from '../../air-plan/components/earth-center'
import problemIconHighLight from '../../air-plan/components/images/popup/checked2.png'
export default {
  props:{
    chooseList:{
      default: function () {
        return []
      },
      type: Array
    },
    type: {
      type: Number,
      default: -1,
    },
    selectTypeName: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      exportList: [], // 报告列表
      isRemark: false,  // 是否添加或者编辑备注
      isScreenshot: false,   // 是否位置截图
      remark: undefined, // 备注
      saving: false, // 是否在保存中
      pic: `http://${this.wsBaseUrl}`, // 图片前缀
      layerConfig: {
        styleObj: {
          right: '4rem',
          bottom: '0.5rem',
        },
        layerOperationConfigType: 'live',
        alpha: true
      },
      isLoading: false, // 是否在请求列表中
      currentQuestionNum: -1,  // 当前截图的问题索引
      currentQuestion: {},  // 当前截图的问题
      isShowTips: true, // 是否显示提示
      locationInfo: undefined, // 手动输入地址信息
      pagination: { // 分页器
        limit: 999, // 每页查询条数
        totalCount: 0,
        currPage: 1,
        totalPage: 0,
      },
      showBigImgList: [], // 放大的照片列表
      savingScreenshot: false,
      noneNonConformingList: [],  // 去除违建识别和违章识别(违建点)的选中
      selectedTableList:[],  // 选中的音频列表
      showChangePicture: false, // 更改历史照片弹框显示
      photoRecordId: null,
      historyPhotoId: null, // 历史照片id
      missionList: [], // 任务架次列表
      photoList: [], // 任务照片数据
      totalpage: 0, // 总页数
      totalpic: 0, // 照片总数
      picProblemSource: null,
      defectList: [],
      markList:[],
      clickNum:0,
      leftDownFlag:false,
    }
  },
  components: {
    ChangePicture,
    Earth,
  },
  created() {
    this.AMap = null  // 高德地图实例
  },
  mounted(){
    this.getExportList()
  },
  methods:{
    /**
     * 初始化地球
     */
    async initEarth(){
      // // 定位
      // this.$refs.earth.flyToPosition([105.40916166609138, 36.75031448584436], 0);
      let Ceisum=window.Cesium;
      let viewer=window.viewer;
      this.Cesium=Cesium;
      this.viewer=viewer;
      let domLayer = new Cesium.UrlTemplateImageryProvider({
        url:"http://t0.tianditu.gov.cn/cia_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cia&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
        // maximumLevel: 10,
      });
      let domLayer2 = new Cesium.ImageryLayerCollection().addImageryProvider(domLayer, 1);
      this.viewer.imageryLayers.add(domLayer2);
      // this.viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({   //调用影响中文注记服务
      //     url: "http://t0.tianditu.gov.cn/cia_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cia&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
      // }));

      await this.addMarker();
      // let viewer = window.viewer;
      const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
      let that=this;
      handler.setInputAction(function (movement) {
        // 左键按下，获取entity
        let pickedObject = that.viewer.scene.pick(movement.position);
        if (Cesium.defined(pickedObject) === true && pickedObject.id) {
          // 将选中的billboard 图标更改
          that.entity = pickedObject.id;

          that.leftDownFlag = true;
          // 锁定相加
          that.viewer.scene.screenSpaceCameraController.enableRotate = false;//锁定相机
          //TODO: 修改图标样式--> 鼠标移动 移动Entity          
        }
      },Cesium.ScreenSpaceEventType.LEFT_DOWN)
      handler.setInputAction(function (movement) {
        that.leftDownFlag = false;
        that.entity = null;
        that.viewer.scene.screenSpaceCameraController.enableRotate = true;
      }, Cesium.ScreenSpaceEventType.LEFT_UP)
      handler.setInputAction(function (movement) {
        if(that.leftDownFlag && that.entity){
          let pickedObject = that.viewer.camera.getPickRay(movement.endPosition);
          let cartestain = that.viewer.scene.globe.pick(pickedObject,that.viewer.scene);
          that.entity.position=cartestain;
        } else{
          // let pickedObject = that.viewer.scene.pick(movement.endPosition);
          // if (Cesium.defined(pickedObject) === true && pickedObject.id) {
          //   // 将选中的billboard 图标更改
          //   that.curProblemEntity = pickedObject.id;
          //   if(!that.curProblemIcon){
          //     that.curProblemIcon = that.curProblemEntity.billboard.image
          //   }
          //   that.curProblemEntity.billboard.image=problemIconHighLight;
          // } else{          
          //   if(that.curProblemEntity){
          //     that.curProblemEntity.billboard.image = that.curProblemIcon;
          //   }
          
            // that.markList.forEach(item=>{
            //   if(item!==entity){
            //     switch (item.type) {
            //       case 'river-2':
            //         item.billboard.image=require("../images/popup/icon_河道巡查.png");
            //         break;
            //       case 'river-3':
            //         item.billboard.image=require("../images/popup/icon_河道巡查_消除.png");
            //         break;
            //       default:
            //         break;
            //     }
            //   } 
            // })
          // }
        }
     
      }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);
    
    },

    async addMarker(){
      // 添加图表和图层
      let layersList = []
      let icon_no = require("../images/popup/icon_no.png") 
      let icon_notyet = require("../images/popup/icon_notyet.png") 
      this.exportList.forEach((item, index) => {
        let id = Math.random()*100
        let icon = null
        if(item.typeName){
          // 表计读数、红外、违章、国土用flag判断
          if(item.problemSource === 32 || item.problemSource === 34 || item.problemSource === 1 || item.problemSource === 2 || item.problemSource === 8 || item.problemSource === 17){
            if(item.flag === 1){
              icon = iconUrlMap.get(getCurrentTab(item.typeName).url)
            } else if(item.flag === 0){
              icon = icon_no
            }
          } else {
            switch(item.status){
              case 0:  // 未识别
                icon = icon_notyet
                break
              case 1:  // 无缺陷
                icon = icon_no
                break
              case 2:  // 有缺陷
                icon = iconUrlMap.get(getCurrentTab(item.typeName).url)
                break
              case 3:  // 已解决
                icon = iconUrlMap.get(`${getCurrentTab(item.typeName).url}_remove`)
                break
              default:  // null
                icon = icon_notyet
                break 
            }
          }
        } else {
          icon = iconUrlMap.get('defecting')
        }
        // 添加 标记
        let Cesium = window.Cesium;
        let entities = this.viewer.entities
        let mark = entities.add({
          // index: this.markList.length,
          type: item.typeName +'-'+item.status,
          name: 'mark'+index,
          position: new Cesium.Cartesian3.fromDegrees(
            item.longitude,
            item.latitude,
            item.altitude || 0, 
          ),
          point: {
            pixelSize: 40,
            disableDepthTestDistance: 0,  //Number.POSITIVE_INFINITY,
            color: Cesium.Color.BLUE.withAlpha(0),
            outlineWidth: 2,
            outlineColor: Cesium.Color.GREEN.withAlpha(0),
          },
          billboard: {
            //图标
            image:icon,
            scale: 1.5,
            pixelOffset: new Cesium.Cartesian2(0, -2),
            scaleByDistance: new Cesium.NearFarScalar(100, 1, 5000, 0.5),
            disableDepthTestDistance: 0 //Number.POSITIVE_INFINITY

          },
          label: {
            text: 'mark'+index,
            show:false,
            font: "500 30px Helvetica", // 15pt monospace
            scale: 0.8,
            showBackground:true,
            backgroundColor:Cesium.Color.BLACK,    //背景颜色
            style: Cesium.LabelStyle.FILL,
            fillColor: Cesium.Color.WHITE,
            outlineWidth : 2,      
            pixelOffset: new Cesium.Cartesian2(0, 30), //偏移量
            scaleByDistance: new Cesium.NearFarScalar(1000, 1, 8000, 0),
          },
        });
        this.markList.push(mark);
      });
  
    },

    // 勾选导出
    selectionItem(val){
      this.selectedTableList = val;
    },
    // 清空选中音频
    cancelChoose(){
      this.selectedTableList = []
      this.$refs.table.clearSelection()
    },
    // 加载高德js
    leadMap(){
      let mapPromise = remoteLoad('https://webapi.amap.com/maps?v=1.4.15&key=36a28f1f768458409f75cabb0676dfb1')
      mapPromise.then(()=>{
        // this.initMap()
        this.initEarth();
      })
    },
    // 初始化高德地图
    initMap(){
      this.AMap = new AMap.Map('map', {
        zoom: 15,//级别
        center: [105.40916166609138, 36.75031448584436],//中心点坐标
        viewMode:'3D'//使用3D视图
      });
      // this.AMap.on('click', this.addMarker);
      this.AMap.on('complete', this.completeMap);
    },
    // 地图加载完成
    // completeMap(){
    //   this.addMarker()
    // },
    // 点击放大原图
    showBigImg(item){
      this.showBigImgList = [item.photoUrl]
      const viewer = this.$el.querySelector("#images").$viewer
      viewer.show()
    },
    // 截图前关闭
    screenshotBeforeClose(){
      this.isScreenshot = false
      this.getExportList()
    },
    // 位置截图
    screenshot(data, index){
      // 修改当前位置的图标
     
      this.currentQuestionNum = index 
      this.currentQuestion = data 
      this.isShowTips = true
      this.isScreenshot = true
      this.leadMap();
      // 定位
      let that = this;
      setTimeout(() => {
        if(!data.lng){
          data.lng=data.longitude;
        }
        if(!data.lat){
          data.lat=data.latitude;
        }
       
        that.$refs.earth.flyToPosition([data.lng, data.lat, 0], 0);
        if(that.markList){
          that.curProblemImage = that.markList[index].billboard.image;
          that.curProblemEntity = that.markList[index];
          that.markList[index].billboard.image=problemIconHighLight;
        }
      }, 1000);    
    },

    // 添加编辑备注
    addRemark(data){
      this.isRemark = true
      this.currentQuestion = data
      this.remark = data.note
    },
    // 更换历史照片
    changePic(data) {
      // console.log('-----------', data);
      this.photoRecordId = null;
      this.historyPhotoId = null;
      this.missionList = [];
      this.photoList = [];
      this.totalpage = 0;
      this.totalpic = 0;


      this.showChangePicture = !this.showChangePicture;
      // this.getPicList(data);
      this.photoRecordId = data.photoId;
      this.historyPhotoId = data.clearPhoto && data.clearPhoto.id || null;
      this.picProblemSource = data.problemSource;

      this.getMissionRecordList(data);
    },
    // 历史照片列表
    getPicList({ missionRecordsId, page = 1 }) {
      // console.log(missionRecordsId, page);
      let data = {
        page: page,
        limit: 3,
        id: this.photoRecordId,
        missionRecordsId: missionRecordsId,
        // problemSource: this.picProblemSource,
      }
      this.$get('/photoLocation/get/photo/water', data).then(res => {
        // console.log('getPicList', res);
        const { code, msg, param } = res;
        if (code == 20000) {
          const { records, pages, total } = param.photos;
          this.photoList = records;
          this.totalpage = pages;
          this.totalpic = total;
        } else {
          this.$message.error(msg, 2000)
        }
      })
    },
    // 架次列表
    getMissionRecordList({ photoId, problemSource }) {
      this.$get('/photoLocation/get/records/water', {
        id: photoId,
        // problemSource: problemSource,
      }).then(res => {
        // console.log('getMissionRecordList', res);
        const { code, msg, param } = res;
        if (code == 20000) {
          this.missionList = param.records;
        } else {
          this.$message.error(msg, 2000)
        }
      })
    },
    // 切换架次或页码
    handleChangeSearch(data) {
      this.getPicList(data)
    },
    // 点击照片，更改历史照片
    handleClickPhoto({ id }) {
      this.$get('/photoLocation/update/photo/water', {
        id: this.photoRecordId,
        clearId: id,
      }).then(res => {
        // console.log('handleClickPhoto', res);
        const { code, msg } = res;
        if (code == 20000) {
          this.getExportList()
        } else {
          this.$message.error(msg, 2000)
        }
      })
    },
    // 获取导出列表
    getExportList() {
      this.noneNonConformingList = this.chooseList.filter((item) => {
        return item.problemSource !== 8 && item.problemSource !== 17
      })
      if( this.noneNonConformingList.length < this.chooseList.length){
        this.$message({
          type:'warning',
          message: "违建识别和违章识别的违建点无法导出"
        })
        if( !this.noneNonConformingList.length ){
          return
        }
      }
      let idsList = this.noneNonConformingList.map((item)=>{
        return item.id
      })
      this.isLoading = true;
      this.$get(`/photoLocation/list/${this.pagination.currPage}/${this.pagination.limit}`, {
        ids: idsList.join(",")
      }).then((res)=>{
        this.isLoading = false;
        let defectList = [];
        function haveDefect(defectName) {
          let index = -1;
          for (let i = 0; i < defectList.length; i++) {
            if (defectList[i].name == defectName) {
              index = i;
              break;
            }
          }
          return index
        }
        if(res.code === 20000){
          this.exportList = res.param.page.list.map((item, idx) => {
            // console.log('item: ', item);
            let latitude = null
            let longitude = null
            let lat = null
            let lng = null
            let problemSource = null
            let typeName = null
            let status = null
            let name = null
            let flag = null
            let id=idx
            this.noneNonConformingList.forEach((cItem) => {
              if(cItem.dataId === item.photoId){
                latitude = cItem.lat || 23.148258
                longitude = cItem.lng || 113.302885
                lat = cItem.lat
                lng = cItem.lng
                problemSource = cItem.problemSource
                typeName = cItem.typeName
                status = cItem.status
                name = cItem.name
                flag = cItem.flag
              }
            })
            return {
              ...item,
              id,
              latitude,
              longitude,
              lat,
              lng,
              problemSource,
              typeName,
              status,
              name,
              flag,
            }
          })
          this.pagination.totalPage = res.param.page.totalPage
          this.pagination.totalCount = res.param.page.totalCount

          // this.exportList.forEach((item, index) => {
          //   for (let i = 0; i < this.selectedTableList.length; i++) {
          //     if (item.photoId == this.selectedTableList[i].photoId) {
          //       console.log('--------------', item.photoId);
          //       this.$refs.table.toggleRowSelection(this.exportList[index], true);
          //       break
          //     }
          //   }
          // })

          res.param.page.list.forEach(item => {
            let index = haveDefect(item.defectName);
            if (index == -1) {
              defectList.push({
                name: item.defectName,
                num: 1,
              })
            } else {
              defectList[index].num += 1
            }
          })
          this.defectList = defectList;
        } else {
          this.$message({
            type:'warning',
            message: res.msg
          })
          this.exportList = []
          this.pagination.totalCount = 0
          this.pagination.totalPage = 0
        }
      }).catch((e) => {
        this.isLoading = false;
        this.exportList = [];
        this.pagination.totalCount = 0
        this.pagination.totalPage = 0
        this.$message.error("获取列表失败！");
      });
    },
    // 分页
    handleCurrentChange(currPage) {
      this.pagination.currPage = currPage;
      this.getExportList()
    },
    // 隐藏导出页面
    hideExport(){
      this.$emit("showExport", false)
    },
    // 隐藏截图页面
    hideScreenshot(){
      this.markList=[];
      this.curProblemEntity.billboard.image=this.curProblemImage;
      this.isScreenshot = false
    },
    // changeLngVal(scope, value){
    //   this.scope.row.lng = value;
    // },
    // changeLatVal(scope, value){
    //   this.scope.row.lat = value;
    // },
    // 导出报告
    exportReport() {
      if( !this.selectedTableList.length ) {
        this.$message({
          type:'warning',
          message: "请选择需要导出的项"
        })
        return
      }
      let photoIdList = this.selectedTableList.map((item)=>{
        return item.photoId
      })
      if (this.selectTypeName == '水务') {
        window.location.href = `${this.baseUrl}photoLocation/export/photo/water?photoIdList=${photoIdList}`;
      } else {
        window.location.href = `${this.baseUrl}photoLocation/export/photo/location?photoIdList=${photoIdList}`;
      }
    },
    // 保存截图
    saveScreenshot(type){
      if(this.savingScreenshot || this.saving){
        this.$message({
          type:'warning',
          message: "正在保存中，请稍后"
        })
        return
      }
      this.savingScreenshot = true
      // 用html2canvas
      // console.log(document.getElementsByClassName("cesium-widget")[0]);
      html2canvas(document.getElementsByClassName("cesium-widget")[0].children[0]).then(canvas => {
        this.savingScreenshot = true
        this.saving = true
        let file = this.base64toFile(canvas.toDataURL("image/png"))
        let formData = new FormData();
        this.currentQuestion.id ? formData.append('id', this.currentQuestion.id) : "";
        this.locationInfo ? formData.append('locationInfo', this.locationInfo) : '';
        this.currentQuestion.note ? formData.append('note', this.currentQuestion.note) : ""
        formData.append('file', file);
        formData.append('photoId', this.currentQuestion.photoId);
        formData.append('lng', this.currentQuestion.longitude)
        formData.append('lat', this.currentQuestion.latitude)
        this.$post("/photoLocation/upload/photo/location", formData).then((res)=>{
          this.savingScreenshot = false
          this.saving = false
          if(res.code === 20000){
            this.$message.success('保存成功');
            this.hideScreenshot()
            this.getExportList()
            if(type === 'next'){
              if(this.currentQuestionNum === this.exportList.length){
                this.$message({
                  type:'warning',
                  message: "已到最后一个问题"
                })
              } else {
                this.currentQuestionNum ++
                this.AMap.setCenter([this.exportList[this.currentQuestionNum].longitude, this.exportList[this.currentQuestionNum].latitude])
              }
            }
          } else {
            this.saving = false
            this.$message({
              type:'warning',
              message: res.msg
            })
          }
        }).catch((e) => {
          this.$message.error("保存截图失败");
          this.saving = false
        });
      }).catch((err)=>{
        // console.log("截图失败",err)
        this.savingScreenshot = false
      })
    },
    // 保存备注
    saveRemark(type){
      if(this.saving){
        this.$message({
          type:'warning',
          message: "正在保存中，请稍后"
        })
      }
      this.saving = true
      let formData = new FormData();
      this.remark ? formData.append('note', this.remark) : formData.append('note', "");
      this.currentQuestion.id ? formData.append('id', this.currentQuestion.id) : ""
      formData.append('photoId', this.currentQuestion.photoId);
      this.$post("/photoLocation/upload/photo/location", formData).then((res)=>{
        if(res.code === 20000){
          this.saving = false
          this.$message({
            type:'success',
            message: "保存成功"
          })
          this.isRemark = false
          this.getExportList()
        } else {
          this.saving = false
          this.$message({
            type:'warning',
            message: res.msg
          })
        }
      }).catch((e) => {
        this.saving = false
        this.$message.error("保存备注失败");
      });
    },
    // 图片转文件流
    base64toFile (dataurl, filename = 'file') {
      let arr = dataurl.split(',')
      let mime = arr[0].match(/:(.*?);/)[1]
      let suffix = mime.split('/')[1]
      let bstr = atob(arr[1])
      let n = bstr.length
      let u8arr = new Uint8Array(n)
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n)
      }
      return new File([u8arr], `${filename}.${suffix}`, {
        type: mime
      })
    },
  },
}
</script>

<style lang="scss" scoped>
  .exportReport{
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    right: 0;
    padding: .24rem;
    z-index: 1002;
    @include bgUrl("/img/", "/center_bgc.png");
    background-repeat: no-repeat;
    background-size: cover;
    // display: flex;
    // justify-content: flex-start;
    height: calc(100% - 0.48rem);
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
      @include bgUrl("../images/", "/right_border.png");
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
      height: calc(100% - 0.53rem);
      padding: 0 .16rem;
      display: flex;
      flex-direction: column;
      .export_btn{
        width: 0.88rem;
        margin-bottom: .16rem;
        @include backgroundColor("mainColor");
        color: #051D28 !important; 
      }
      .icon{
        font-size: .16rem;
        @include fontColor("mainColor");
        margin-left: .16rem;
        cursor: pointer;
      }
      .column_txt{
        color: .14rem;
      }
      .img_big{
        display: inline-block;
      }
      .img_show{
        width: 1.6rem;
      }
      .chooseItem{
        @include backgroundColor("op1MainColor");
        padding: .07rem .08rem;
        margin-bottom: .12rem;
        display: flex;
        justify-content: flex-start;
        color: #fff;
        .cancelChoose{
          @include fontColor("mainColor");
          cursor: pointer;
          margin-left: .16rem;

        }
      }
      .total-info {
        @include backgroundColor("op1MainColor");
        padding: .07rem .08rem;
        margin-bottom: .12rem;
        display: flex;
        justify-content: center;
        font-size: 0.16rem;
        color: rgba(255, 255, 255, 0.8);
      }
    }
    /deep/ .el-table {
      height: 100%;
      max-height: calc(100% - 0.6rem);
      color: rgba(255, 255, 255, 0.8);
      background-color: transparent;
      @include borderSolidBottom(1px, "op1MainColor");
      &::-webkit-scrollbar {
        width: 6px;
        height: 6px;
      }
      // &::-webkit-scrollbar-thumb {
      //   border-radius: 0.1rem;
      //   @include backgroundColor("op6MainColor");
      // }
      // &::-webkit-scrollbar-track {
      //   opacity: 0;
      // }
      .el-table__body-wrapper {
        height: calc(100% - 0.48rem);
        overflow-y: auto;
      }
      thead {
        color: rgba(255, 255, 255, 0.8);
        @include backgroundColor("op1MainColor");
        th,
        tr {
          @include backgroundColor("op1MainColor");
        }
      }
      tbody {
        th{
          @include backgroundColor("op1MainColor");
        }
        tr {
          background-color: transparent !important;
        }
        .el-table__row {
          &:hover {
            > td {
              @include backgroundColor("op1MainColor");
            }
          }
        }
      }
      .pic-cell {
        display: flex;
        flex-direction: column;
        align-items: center;
        img {
          // width: 3.2rem;
          width: 320px;
          height: 180px;
          cursor: pointer;
        }
        .img-container {
          position: relative;
          width: 320px;
          height: 180px;
          overflow: hidden;
          .btn {
            position: absolute;
            bottom: 0;
            margin-bottom: -32px;
            width: 100%;
            height: 32px;
            background: rgba(0, 0, 0, 0.6);
            align-items: center;
            text-align: center;
            cursor: pointer;
            transition: cubic-bezier(0, 0, 0.2, 1), .2s;
            span {
              font-size: 14px;
              line-height: 32px;
              @include fontColor("op8MainColor");
            }
          }
          .btn:hover {
            span {
              @include fontColor("mainColor");
            }
          }
        }
        .img-container:hover {
          .btn {
            margin-bottom: 0;
          }
        }
        span {
          width: 100%;
          text-align: center;
          font-size: 0.14rem;
          line-height: 0.32rem;
          color: rgba(255, 255, 255, 0.8);
          text-overflow: ellipsis;
          white-space: nowrap;
          overflow: hidden;
        }
      }
      .location {
        display: flex;
        flex-direction: column;
        .el-input {
          input {
            font-size:1px;

          }
        }
      }
    }

    /deep/.el-table--border,
    /deep/.el-table--group {
      @include borderSolid(1px, "op1MainColor");
    }
    /deep/.el-table--border {
      td,
      th {
        @include borderSolidRight(1px, "op1MainColor");
        @include borderSolidBottom(1px, "op1MainColor");
      }
      &::after,
      &::before {
        background-color: transparent;
      }
    }
    /deep/ .el-checkbox__inner, .system-setup-container .el-checkbox__input.is-disabled .el-checkbox__inner{
      @include borderColor("op6MainColor");
      background-color: transparent;
    }
    /deep/ .el-button {
      font-size: 0.14rem;
      line-height: 0.1rem;
      background: none;
      margin-right: 0.1rem;
      margin-left: 0;
      margin-bottom: 0.1rem;
      @include borderSolid(1px, "op6MainColor");
      @include fontColor("mainColor");
      &.disabled{
        border-color: rgba(149, 154, 154, 0.6);
        color: rgba(149, 154, 154, 0.6);
        cursor: not-allowed;
      }
    }
    /deep/.importModel, /deep/ .remarkModel {
      background: rgba(5, 29, 40, 1);
      .el-select{
        margin-bottom: .2rem;
      }
      .el-input__inner{
        @include borderSolid(1px, "op6MainColor");
        @include fontColor("mainColor");
      }
      .el-dialog__header {
        padding: 0.1rem 0.2rem 0.1rem;
        @include borderSolidBottom(1px, "op2MainColor");
      }
      .el-dialog__body {
        padding: .16rem;
        color: #606266;
        font-size: 0.14rem;
        word-break: break-all;
        height: 4.8rem;
        box-sizing: border-box;
        @include borderSolidTop(1px, "op2MainColor");
        position: relative;
        .el-input{

        }
      }
      .el-dialog__footer {
        padding: 0.6rem 0.2rem 0.2rem;
        // height:4rem;
        text-align: right;
        box-sizing: border-box;
      }
      .tips{
        border-radius: 10px;
        font-size: .12rem;
        color: #FFFFFF;
        background: rgba(0, 0, 0, 0.6);
        padding: .04rem .3rem .05rem;
        text-align: center;
        position: absolute;
        top: .6rem;
        width: 4rem;
        left: 50%;
        transform: translateX(-50%);
        .icon{
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          right: .08rem;
          font-size: .14rem;
          cursor: pointer;
        }
      }
      .header {
        display: flex;
        justify-content: space-between;
        font-size: .14rem;
        margin-bottom: .08rem;
        .title {
          color: #fff;
        }
        .time {
          color: rgba(255, 255, 255, 0.6);
        }
      }
      // span {
      //   @include fontColor("op8MainColor");
      // }
    }
    /deep/ .remarkModel {
      .el-dialog__body {
        height: auto;
      }
    }
    .gd_map{
      height: calc(100% - .82rem);
      margin-bottom: .16rem;
      width:100%;
    }
    /deep/ .el-pagination {
      float: right;
      margin-top: .2rem;
      .el-pager {
        li {
          color: rgba(255, 255, 255, 0.8);
          background-color: transparent;
          &:hover {
            @include fontColor("mainColor");
          }
        }
        .active {
          @include fontColor("mainColor");
        }
      }
      .btn-prev,
      .btn-next {
        background-color: transparent;
        color: rgba(255, 255, 255, 0.8);
        &:hover {
          @include fontColor("mainColor");
        }
      }
    }
  }
</style>