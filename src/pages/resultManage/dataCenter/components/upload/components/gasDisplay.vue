<template>
  <div
    class="gas-container"
  >
    <div class="right-header">
      <div class="tab-container">
        <div
          :class="['tab-item', {'active': activeTab == item.key}]"
          v-for="(item, i) in tabList"
          :key="i"
          @click="changeTab(item)"
        >
          <span>{{item.label}}</span>
        </div>
      </div>
      <div class="btn-group" v-if="curMissionName.length">
        <div v-if="haveUpload" class="btn-item" @click="handleUpload">
          <img :src="require(`../images/${$store.state.themes}/upload.svg`)" alt="">
          <span>上传数据</span>
        </div>
        <div class="btn-item" @click="handleHtmlToCanvas">
          <img :src="require(`../images/${$store.state.themes}/screenshot.svg`)" alt="">
          <span>截图</span>
        </div>
        <div class="btn-item" @click="handleExport">
          <img :src="require(`../images/${$store.state.themes}/export.svg`)" alt="">
          <span>导出报告</span>
        </div>
      </div>
    </div>
    <div class="earth-container" v-show="activeTab == 'map'">
      <Earth
        ref="earth"
        id="gas"
        :typeActive="typeActive"
        :haveLayer="true"
        :layerConfig="layerConfig"
        :tempretureData="allEarthDataList"
        @handle-layer-operation="handleLayerOperation"
      >
      </Earth>
    </div>
    <div class="img-container" v-show="activeTab == 'screenshot'">
      <div class="btn-top">
        <div :class="['btn-default', {'active': editable}]" @click="handleChangeEditState">
          <span>{{editable ? '退出操作' : '批量操作'}}</span>
        </div>
        <div class="btn-default" v-if="editable" @click="handleMultiChoose(true)">
          <span>全部选择</span>
        </div>
        <div class="btn-default" v-if="editable"@click="handleMultiChoose(false)">
          <span>全部取消</span>
        </div>
        <div class="btn-delete" v-if="editable" @click="handleMultiDelete">
          <span>删除</span>
        </div>
      </div>
      <div class="img-list" v-if="screenshotList.length">
        <div :class="['img-item', {'editable': editable, 'active': item.selected}]" v-for="(item, i) in screenshotList" :key="i" @click="handleClickImg(item, i)">
          <div class="img-area">
            <img :src="item.url">
          </div>
          <span>{{item.name}}</span>
        </div>
      </div>
    </div>
    <!-- 气体数据上传 -->
    <GasUpload
      :visible="showGasUpload"
      :missionRecordsId="missionRecordsId"
      @handle-close-upload="handleCloseUpload"
      @handle-upload-success="handleUploadSuccess"
    ></GasUpload>

    <ImgViewer
      v-if="showImgViewer"
      ref="imgViewer"
      :haveSwitchList="haveSwitchList"
      :haveBtn="haveBtn"
      :haveDelBtn="haveDelBtn"
      :imgList="imgList"
      @close="handleImageViewerClose"
      @save="handleImageViewerSave"
      @delete="handleImageViewerDelete"
    ></ImgViewer>

    <el-dialog
      :visible.sync="showExportDialog"
      width="30%"
      class="export-model"
      :modal="false"
      >
      <span class="model-title" slot="title">选择导出数据</span>
      <el-form ref="form">
        <div class="select-main">
          <span class="title">请选择需要导出的数据类型</span>
          <!-- <el-checkbox class="check-all" :indeterminate="isIndeterminate" v-model="checkAll" @change="handleCheckAllChange">全选</el-checkbox>
          <el-checkbox-group v-model="checkedCities" @change="handleCheckedTypeChange">
            <el-checkbox v-for="type in typeList" :label="type" :key="type">{{type}}</el-checkbox>
          </el-checkbox-group> -->
          <el-radio-group v-model="currType">
            <div v-for="(item, i) in typeList" :key="i">
              <el-radio :label="item">{{item}}</el-radio>
            </div>
          </el-radio-group>
        </div>
      </el-form>
      <div slot="footer">
        <el-button @click="exitExport">取消</el-button>
        <el-button type="primary" @click="onExport">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import html2canvas from 'html2canvas';

import Earth from "../../../../../air-plan/components/earth-center"
import GasUpload from './gasUpload.vue'
import ImgViewer from './imgViewer'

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
  props: {
    typeActive: Number,
    zipName: String,
    haveUpload: {
      type: Boolean,
      default:  false,
    },
    curMissionName: String,
  },
  data() {
    return {
      tabList: [
        {
          key: "map",
          label: "地图展示"
        },
        {
          key: "screenshot",
          label: "监测截图"
        }
      ],
      activeTab: "map",
      isShowLayerManage: false,
      showGasUpload: false,
      missionRecordsId: null,
      allEarthDataList: {},
      editable: false,
      picBase: `http://${this.wsBaseUrl}`,
      screenshotList: [],
      imgList: [],
      selectList: [],
      showImgViewer: false,
      haveSwitchList: true,
      haveBtn: true,
      haveDelBtn: false,
      showExportDialog: false,
      currType: '2D图斑',
      typeList: ['2D图斑', '2D等值线', '3D柱形', '3D点云'],
      checkAll: false,
      checkedCities: [],
      isIndeterminate: true,
    }
  },
  components: {
    Earth,
    GasUpload,
    ImgViewer,
  },
  computed:{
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
  methods: {
    changeTab({ key }) {
      this.activeTab = key;
      // if (key == 'screenshot' && !this.screenshotList.length) {
      //   this.getScreenshotList();
      // }
    },
    handleChangeEditState() {
      this.editable = !this.editable;
      if (!this.editable) {
        this.imgList.forEach(item => {
          item.selected = false;
        })
      }
    },
    handleCloseUpload() {
      this.showGasUpload = false;
    },
    handleUploadSuccess() {
      this.$emit('handle-upload-success');
    },
    handleLayerOperation(params) {
      const { type, data } = params;
      if (type == 'showLayerManage') {
        this.isShowLayerManage = data.isShowLayerManage;
      }
    },
    handleUpload() {
      this.showGasUpload = true;
    },
    handleExport() {
      this.showExportDialog = true;
    },
    exitExport() {
      this.showExportDialog = false;
      this.currType = '2D图斑';
    },
    // 导出报告
    onExport() {
      let data = this.$refs.earth.getGasBlockData();
      data.styleName = this.currType;
      data.missionRecordsId = this.missionRecordsId;
      data.zipName = this.zipName;
      let exportData = encodeURIComponent(JSON.stringify(data));
      window.location.href = localStorage.getItem('photoPrefix') + `dataCenter/exportDataAir?dataStr=${exportData}`;
      this.exitExport();
    },
    // 获取气体数据
    getAirData(id) {
      this.missionRecordsId = id;
      this.$get(`missionAir/getDataByMissionId?missionRecordsId=${id}`).then(res => {
        let redataList = res.param.dataList || []
        this.handleAirData(redataList)
      })
      this.getScreenshotList();
    },
    handleAirData(redataList) {
      let dataRaw = {
        'temperature': [],
        'humidity': [],
        'PM1.0': [],
        'PM2.5': [],
        'PM10': [],
        'CO': [],
        'NO2': [],
        'SO2': [],
        'VOCs': [],
        'O3+NO2': [],
      },
      allEarthDataList = deepCopy(dataRaw);
      redataList.length && redataList.forEach(airData => {
        allEarthDataList['temperature'].push({tempreture: Number(airData.temperature), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
        allEarthDataList['humidity'].push({tempreture: Number(airData.humidity), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
        allEarthDataList['PM1.0'].push({tempreture: Number(airData.airData['PM1.0(ug/m3)']), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
        allEarthDataList['PM2.5'].push({tempreture: Number(airData.airData['PM2.5(ug/m3)']), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
        allEarthDataList['PM10'].push({tempreture: Number(airData.airData['PM10(ug/m3)']), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
        allEarthDataList['CO'].push({tempreture: Number(airData.airData['CO(ppm)']), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
        allEarthDataList['NO2'].push({tempreture: Number(airData.airData['NO2(ppm)']), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
        allEarthDataList['SO2'].push({tempreture: Number(airData.airData['SO2(ppm)']), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
        allEarthDataList['VOCs'].push({tempreture: Number(airData.airData['VOCs(ppm)'])*2.5, lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
        allEarthDataList['O3+NO2'].push({tempreture: Number(airData.airData['O3+NO2(ug/m3)']), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
      })
      this.allEarthDataList = deepCopy(allEarthDataList);
    },

    // 获取气体截图列表
    getScreenshotList() {
      this.$get(`/dataCenter/getDataAir?missionRecordsId=${this.missionRecordsId}`).then(res => {
        this.screenshotList = [];
        const { code, param: { list } } = res;
        if (code == 20000) {
          this.screenshotList = list.map(item => {
            item.url = this.picBase + item.realPath + '?timeStamp=' + new Date().getTime(); // 图片仅替换文件，不更新路径，需加时间戳更新页面
            item.selected = false;
            return item
          });
        }
        console.log('screenshotList', this.screenshotList);
        this.imgList = this.screenshotList;
      })
    },
    // cesium截图
    async handleHtmlToCanvas() {
      this.haveSwitchList = false;
      this.haveBtn = true;
      this.haveDelBtn = false;
      this.showImgViewer = true;
      html2canvas(document.querySelector("#gas")).then(canvas => {
        let pic = canvas.toDataURL("image/png");
        this.imgList = [{
          url: pic,
          name: this.$refs.earth.getCurrGasName(),
        }]
      });
    },
    handleImageViewerClose() {
      this.showImgViewer = false;
      this.imgList = [];
    },
    // 保存截图
    handleImageViewerSave() {
      let data = {
        base64Code: this.imgList[0].url,
        missionRecordsId: this.missionRecordsId,
        name: this.imgList[0].name,
      }
      this.$post('/dataCenter/saveDataAir', data).then(res => {
        const { code, msg } = res;
        if (code == 20000) {
          this.showImgViewer = false;
          this.$message.success('截图保存成功', 2000);
          this.getScreenshotList();
        } else {
          this.$message.error(msg, 2000);
        }
      })
    },
    // 删除截图
    handleImageViewerDelete({ id }) {
      let ids = [id];
      this.handleDelete(ids)
    },
    handleDelete(ids) {
      console.log('删除截图', ids);
      this.$post('/dataCenter/deletedDataAir', ids).then(res => {
        console.log(res);
        const { code, msg } = res;
        if (code == 20000) {
          this.getScreenshotList()
        } else {
          this.$message.error(msg, 2000)
        }
      })
    },
    // 批量选择/取消选择
    handleMultiChoose(flag) {
      this.screenshotList.forEach(item => {
        item.selected = flag
      })
    },
    // 批量删除截图
    handleMultiDelete() {
      let ids = this.screenshotList.filter(item => {
        return item.selected
      }).map(item => {
        return item.id
      });
      this.handleDelete(ids)
    },
    // 图片点击
    handleClickImg(item, i) {
      this.imgList = this.screenshotList;
      if (this.editable) {
        item.selected = !item.selected;
      } else {
        this.showImgViewer = true;
        this.haveSwitchList = true;
        this.haveBtn = false;
        this.haveDelBtn = true;
        setTimeout(() => {
          this.$refs.imgViewer.handleClickImg(item, i);
        }, 10);
      }
    },

    handleCheckAllChange(val) {
      this.checkedCities = val ? this.typeList : [];
      this.isIndeterminate = false;
    },
    handleCheckedTypeChange(value) {
      let checkedCount = value.length;
      this.checkAll = checkedCount === this.typeList.length;
      this.isIndeterminate = checkedCount > 0 && checkedCount < this.typeList.length;
    }
  },
}
</script>

<style lang="scss" scoped>
::-webkit-scrollbar {
  display: none;
}
.gas-container {
  width: 100%;
  height: 100%;
  .right-header {
    height: 0.4rem;
    padding: 0 0.16rem;
    @include backgroundColor("op04MainColor");
    @include borderSolidBottom(1px, "op2MainColor");
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: .14rem;
    .tab-container {
      height: 100%;
      display: flex;
      .tab-item {
        width: 0.88rem;
        height: 100%;
        margin-right: 0.32rem;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        &.active {
          @include borderSolidBottom(1px, "mainColor");
        }
      }
    }
    .btn-group {
      display: flex;
      .btn-item {
        height: 0.24rem;
        display: flex;
        padding: 0 0.08rem;
        margin-left: 0.08rem;
        box-sizing: border-box;
        align-items: center;
        justify-content: space-between;
        border-radius: 2px;
        background: transparent;
        @include borderSolid(1px, "op6MainColor");
        cursor: pointer;
        transition: linear .1s;
        img {
          width: 0.16rem;
          height: 0.16rem;
        }
        span {
          font-size: 0.14rem;
          line-height: 0.24rem;
          @include fontColor("mainColor");
        }
      }
      .btn-item:hover {
        @include borderSolid(1px, "op8MainColor");
      }
    }
  }
  .earth-container {
    position: relative;
    width: 100%;
    height: calc(100% - 0.42rem);
    overflow: hidden;
    /deep/ .earthComponent {
      height: 100% !important;
    }
    .gas_item {
      display: flex;
      align-items: center;
      position: absolute;
      top: 0.15rem;
      right: 0.15rem;
      z-index: 999;
      .gas_title {
        color: white;
        background: rgba(5, 29, 40, 0.6);
        border-radius: 2px 0px 0px 2px;
        padding: 4px 8px;
      }
      /deep/.el-input__inner {
        width: 2.4rem;
        height: 0.34rem;
        background: rgba(5, 29, 40, 0.6);
        @include borderSolid(1px, "op2MainColor");
        border-radius: 0;
        color: white;
        font-size: 12px;
      }
      /deep/.el-input__suffix {
        display: flex;
        align-items: center;
        input {
          color: white;
        }
      }
      .el-select-dropdown__item{
        overflow: visible !important;
      }
    }
  }
  .img-container {
    position: relative;
    width: 100%;
    height: calc(100% - 0.42rem);
    display: flex;
    flex-direction: column;
    padding: 0.12rem;
    box-sizing: border-box;
    .btn-top {
      width: 100%;
      height: 0.32rem;
      display: flex;
      user-select: none;
      .btn {
        width: 0.88rem;
        height: 0.32rem;
        border-radius: 0.04rem;
        font-size: 0.14rem;
        line-height: 0.32rem;
        margin-right: 0.08rem;
        text-align: center;
        align-items: center;
        background: transparent;
        box-sizing: border-box;
        cursor: pointer;
        transition: linear .1s;
      }
      .btn-default {
        @extend .btn;
        @include fontColor("mainColor");
        @include borderSolid(1px, "op6MainColor");
        &.active {
          @include borderSolid(1px, "op8MainColor");
          @include backgroundColor("op1MainColor");
        }
      }
      .btn-delete {
        @extend .btn;
        color: #fe3737;
        border: 1px solid #fe3737;
        // background: rgba(254, 55, 55, 0.1);
      }
    }
    .img-list {
      width: 100%;
      height: 100%;
      margin-top: 0.16rem;
      display: flex;
      flex-wrap: wrap;
      overflow: auto;
      .img-item {
        width: 2.16rem;
        height: 2.07rem;
        margin-right: 0.19rem;
        margin-bottom: 0.2rem;
        box-sizing: border-box;
        line-height: 0.36rem;
        text-align: center;
        align-items: center;
        border: 1px solid transparent;
        cursor: pointer;
        transition: cubic-bezier(0, 0, 0.2, 1) .1s;
        .img-area {
          position: relative;
          width: 100%;
          height: 1.62rem;
          display: flex;
          img {
            width: 100%;
            object-fit: cover;
          }
        }
        &.editable {
          border: 1px solid rgba(206, 200, 200, 0.8);
        }
        &.active {
          @include borderSolid(2px, "op8MainColor", "important");
          @include backgroundColor("op1MainColor");
          .img-area::after {
            content: '';
            position: absolute;
            top: 0;
            right: 0;
            width: 0;
            height: 0;
            @include borderSolidTop(10px, "op8MainColor");
            border-left: 10px solid transparent;
          }
        }
      }
      .img-item:nth-child(5n+0) {
        margin-right: 0;
      }
    }
  }
  /deep/.export-model {
    .el-dialog{
      width: 6.4rem !important;
      margin-top: 30vh !important;
    }
    .el-dialog__body {
      padding: 0.24rem;
    }
    .select-main {
      display: flex;
      flex-direction: column;
      .title {
        margin-bottom: 0.16rem;
        font-weight: 300;
        font-size: 0.14rem;
        color: #fff;
      }
      .check-all {
        margin-bottom: 0.16rem;
      }
      .el-checkbox {
        color: #fff;
        .el-checkbox__inner {
          @include borderColor("op6MainColor");
          background: transparent;
        }
        .el-checkbox__input.is-focus .el-checkbox__inner {
          @include borderColor("op6MainColor");
        }
        .el-checkbox__input.is-checked .el-checkbox__inner, .el-checkbox__input.is-indeterminate .el-checkbox__inner {
          @include borderColor("mainColor");
          @include backgroundColor("mainColor");
        }
        .el-checkbox__input.is-checked + .el-checkbox__label {
          color: #fff;
        }
      }
      .el-radio-group {
        display: flex;
        .el-radio {
          margin-right: 0.16rem;
          color: rgba(255, 255, 255, 0.8);
          .el-radio__input.is-checked {
            .el-radio__inner {
              @include borderColor("op6MainColor");
              @include backgroundColor("op6MainColor");
            }
            +.el-radio__label {
              @include fontColor("op6MainColor");
            }
          }
        }
      }
    }
  }
}
</style>