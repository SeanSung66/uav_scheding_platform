<template>
  <div
    class="polluteWeb-container"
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
      <div class="btn-group" v-if="JSON.stringify(currentMissionRecord) !== '{}'">
        <div class="btn-item" @click="upload">
          <img :src="require(`../../images/${$store.state.themes}/upload.svg`)" alt="">
          <span>上传数据</span>
        </div>
      </div>
    </div>
    <div class="table-container" v-show="activeTab == 'table'">
      <el-table
        :data="currentDataList"
        border
        v-loading="isLoading"
        element-loading-background="rgba(5, 29, 40, .8)"
        ref="table"
      >
        <el-table-column label="数据名">
          <template slot-scope="scope">
            <span class="pollutionType">{{getPollutionTypeTxt(scope.row)}}</span>
            {{scope.row.name}}
          </template>
        </el-table-column>
        <el-table-column prop="size" label="大小"></el-table-column>
        <el-table-column label="操作">
          <template slot-scope="scope">
            <el-button size="small" @click="download(scope.row)">下载</el-button>
            <el-button size="small" @click="resetName(scope.row)">重命名</el-button>
            <el-button size="small" @click="deleteType(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div class="earth-container" v-show="activeTab == 'map'">
      <div class="legend">
        <span class="title">{{currentPullutionType.txt}} (mg/L)</span>
        <div class="legend-bottom">
          <span class="color_box"></span>
          <div class="legend_scale">
            <span class="max">{{currentPullutionType.max}}</span>
            <span class="min">0</span>
          </div>
        </div>
      </div>
      <div class="pollutionTab">
        <div 
          class="tabItem" 
          v-for="item in this.filterPollutionTypeList" 
          :key="item.key"
          :class="currentPullutionType.key === item.key ? 'active' : ''"
          @click="chooseCurrentPollutionType(item)"
        >
          {{item.txt}}
        </div>
      </div>
      <Earth
        ref="earth"
        :typeActive="typeActive"
      >
      </Earth>
    </div>
    <ResetName
      v-if="isShowResetName"
      :isShowResetName.sync="isShowResetName"
      :currentData="currentHandleData"
      @refresh="refresh"
    >
    </ResetName>
    <el-dialog
      :visible.sync="isShowUpload"
      :modal="false"
      width="30%"
      class="export-model"
    >
      <span class="model-title" slot="title">上传数据</span>
      <el-form ref="form">
        <div class="select-main">
          <span class="title">请选择需要上传的数据类型</span>
          <el-radio-group v-model="uploadPollutionType" size="small">
            <el-radio-button v-for="(item, i) in pollutionTypeList" :key="item.key" :label="item.key">{{item.txt}}</el-radio-button>
          </el-radio-group>
          <el-upload
            class="upload_btn"
            ref="upload"
            action="/"
            accept=".zip"
            :file-list="fileList"
            :auto-upload="true"
            :limit="1"
            :multiple="false"
            :on-remove="handleUploadRemove"
            :http-request="addFileToFormData"
          >
            <el-button slot="trigger" type="primary">选择</el-button>
            <!-- <div slot="tip" class="el-upload__tip">
                只能上传zip文件，文件名不能包含’#‘特殊字符
            </div> -->
            <div style="color: #f56c6c" v-if="showErrorUploadFileMsg">
                {{ showErrorUploadFileMsg }}
            </div>
        </el-upload>
        </div>
      </el-form>
      <div slot="footer">
        <el-button @click="cancelUpload">取消</el-button>
        <el-button type="primary" @click="submitUpload">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>

import Earth from "../../../../../../air-plan/components/earth-center"
import ResetName from "./resetName"
import { mapMutations } from "vuex";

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
    typeActive: {
      type: Number,
      default: 8
    },
    currentMissionRecord: {
      type: Object,
      default: () => {},
    },
    currentDataList: {
      type: Array,
      default: () => [],
    },
    curMarkItem: {
      type: Object,
      default: () => {},
    },
    unitValue: {
      type: Number,
      default: -1
    },
  },
  data() {
    return {
      tabList: [
        {
          key: "table",
          label: "列表展示"
        },
        {
          key: "map",
          label: "地图展示"
        }
      ],
      activeTab: "table",
      isShowUpload: false, // 上传显示
      pollutionTypeList: [  // 文件类型
        {
          txt: "NH3-N",
          key: 1,
          max: 1.5
        },
        {
          txt: "DO",
          key: 2,
          max: 9.5
        },
        {
          txt: "TN",
          key: 3,
          max: 1.5
        },
        {
          txt: "TP",
          key: 4,
          max: 0.05
        },
        {
          txt: "COD",
          key: 5,
          max: 15
        },
        {
          txt: "BOD5",
          key: 6,
          max: 6
        },
      ],
      filterPollutionTypeList: [], // 刷选后的类型(该架次有对应类型数据才加入这个列表)
      isLoading: false,  // 表格loading
      isShowResetName: false,  // 重命名显示
      currentHandleData: {}, // 当前操作的数据
      uploadPollutionType: 1,  // 上传选择类型
      currentPullutionType: {},  // 当前选择的污染类型
      acceptType: {
        default: '.zip',
        type: String
      },
      fileList: [],  // 上传文件
      uploadFormData: undefined,
      showErrorUploadFileMsg: ""
    } 
  },
  watch: {
    currentDataList(list) {
      let typeKeyList = list.map(item => {
        return item.type
      })
      this.filterPollutionTypeList = this.pollutionTypeList.filter(item => {
        return typeKeyList.indexOf(item.key) !== -1
      })
    }
  },
  computed:{
    // 获取当前文件类型
    getPollutionTypeTxt(item){
      return function(item){
        let type = this.pollutionTypeList.filter(pItem => pItem.key === item.type)
        return type.length ? type[0].txt : null
      }
    },
  },
  methods: {
    // 上传
    upload() {
      this.isShowUpload = true
    },
    handleUploadRemove(file, fileList) {
      this.uploadFormData.delete("file");
      this.fileList = [];
    },
    addFileToFormData(file,fileList) {
      this.showErrorUploadFileMsg = "";
      this.fileList = [{ name: file.file.name, file: file.file }];
      this.uploadFormData.append("file", file.file);
    },
    // 改变tab
    changeTab({ key }) {
      this.activeTab = key;
      if(key === "map" && JSON.stringify(this.currentPullutionType) === "{}") {
        this.currentPullutionType = this.filterPollutionTypeList[0]
      }
    },
    // 下载
    download(type) {
      window.location.href =
          localStorage.getItem('photoPrefix') +
          `/dataCenter/downloadPollutionGrid?pollutionGridId=${type.id}`;
    },
    // 重命名
    resetName(type) {
      this.currentHandleData = type
      this.isShowResetName = true
    },
    // 删除
    deleteType(type) {
      this.$emit("handle-del", [type.id])
    },
    // 上传
    submitUpload() {
      if (!this.fileList.length && !this.isUpload) {
        this.showErrorUploadFileMsg = "请选择上传文件";
        return;
      }
      if (this.fileList.length) {
        const [{ name }] = this.fileList;
        if (name.includes("#")) {
          this.showErrorUploadFileMsg = "上传文件请勿包含’#‘特殊字符";
          return;
        }
      }
      // this.$emit(
      //   "handle-upload-dialog-confirm",
      //   this.uploadFormData,
      //   this.isUpload
      // );
      const file = {};
      for (let [key, value] of this.uploadFormData.entries()) {
        file[key] = value;
      }
      this.isShowUploadDialog = false;
      console.log({
        ...file,
        unitId: this.unitValue,
        type: this.typeActive,
        missionId: this.curTaskItemId,
        missionRecordsId: this.curMissionRecordId,
        fileName: file.file.name,
        totalSize: file.file.size,
        pollutionType: this.uploadPollutionType,
        tagId: this.curMarkItem.id,
        name: uploadFormData.get("name") || file.file.name
      })
      // this.addFiles({
      //   ...file,
      //   unitId: this.unitValue,
      //   type: this.typeActive,
      //   missionId: this.curTaskItemId,
      //   missionRecordsId: this.curMissionRecordId,
      //   fileName: file.file.name,
      //   totalSize: file.file.size,
      //   pollutionType: this.uploadPollutionType,
      //   tagId: this.curMarkItem.id,
      //   name: uploadFormData.get("name") || file.file.name
      // });
    },
    // 取消上传
    cancelUpload() {
      this.isShowUpload = false
    },
    // 重新获取数据
    refresh() {
      this.$emit("refresh")
    },
    // 改变类型
    chooseCurrentPollutionType(type) {
      this.currentPullutionType = type
    },
    ...mapMutations([
      "addFiles",
      "addManyFiles",
      "showGlobalUploader",
      "setUploadNotCompleted",
      "changePhotoUploadMode",
      "changePhotoUploadFolderMode"
    ]),
  },
  components: {
    Earth,
    ResetName
  },
}
</script>

<style lang="scss" scoped>
::-webkit-scrollbar {
  display: none;
}
.polluteWeb-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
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
  .table-container {
    padding: .16rem;
    width: 100%;
    box-sizing: border-box;
    max-height: calc(100% - 0.4rem);
    overflow-y: auto;
    /deep/ .el-table {
      height: 100%;
      color: rgba(255, 255, 255, 0.8);
      background-color: transparent;
      &::-webkit-scrollbar {
        width: 0.05rem;
        height: 0.4rem;
      }
      &::-webkit-scrollbar-thumb {
        border-radius: 0.1rem;
        @include backgroundColor("op2MainColor");
      }
      &::-webkit-scrollbar-track {
        opacity: 0;
      }
      thead {
        color: rgba(255, 255, 255, 0.8);
        @include backgroundColor("op1MainColor");
        th,
        tr {
          @include backgroundColor("op04MainColor")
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
              @include backgroundColor("op04MainColor")
            }
          }
        }
      }
    }
    .pollutionType {
      background: rgba(255,255,255,0.2);
      color: #fff;
      padding: .02rem .05rem;
      display: inline-block;
      border-radius: .02rem;
      margin-right: .06rem;
    }
    /deep/ .el-button {
      background: none;
      border: 1px solid #FFFFFF;
      color: #FFFFFF;
    }
    /deep/.el-table--border,
    /deep/.el-table--group {
      @include borderSolid(1px, "op1MainColor");
      border-bottom: none;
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

    /deep/.el-table__empty-block {
      @include borderSolidBottom(1px, "op1MainColor");
    }
  }
  .earth-container {
    position: relative;
    width: 100%;
    height: calc(100% - 0.4rem);
    overflow: hidden;
    .pollutionTab {
      background: rgba(5,29,40,0.6);
      position: absolute;
      top: .16rem;
      left: 50%;
      transform: translateX(-50%);
      font-size: .14rem;
      display: flex;
      justify-content: flex-start;
      z-index: 1;
      .tabItem {
        color: rgba(255,255,255,0.6);
        min-width: .72rem;
        padding: .05rem 0;
        text-align: center;
        cursor: pointer;
        &.active {
          @include borderColor("mainColor");
          @include fontColor("mainColor");
        }
      }
    }
    .legend {
      position: absolute;
      left: 0.16rem;
      height: 2.76rem;
      bottom: .16rem;
      // width: 0.8rem;
      padding: .16rem;
      box-sizing: border-box;
      background: rgba(5, 29, 40, 0.6);
      color: rgba(255, 255, 255, 0.8);
      z-index: 1;
      .title {
        margin-bottom: .25rem;
        display: inline-block;
      }
      .legend-bottom {
        display: flex;
        height: calc(100% - 0.5rem);
      }
      .color_box {
        height: 100%;
        width: .24rem;
        background: linear-gradient(180.25deg, rgba(235,171,45,1) 0%, rgba(255,252,1,1) 38%, rgba(89,254,1,1) 68%, rgba(8,88,225,1) 91%, rgba(190.2,222.6,255,1) 100%);
        // z-index:1451;
      }
      .legend_scale {
        height: 100%;
        margin-left: .22rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        color: #fff;
        position: relative;
        .min {
          position: absolute;
          bottom: -0.09rem;
        }
        .max {
          position: absolute;
          top: -0.09rem;
        }
      }
    }
  }
  /deep/.export-model {
    .el-dialog{
      width: 6.4rem !important;
      margin-top: 30vh !important;
    }
    .el-radio-button__inner {
      background: none;
      border: 1px solid rgba(255, 255, 255, 0.4);
      color: #fff;
    }
    .el-radio-button.is-active .el-radio-button__inner{
      @include borderColor("mainColor");
      @include fontColor("mainColor");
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
    .upload_btn {
      /deep/ .el-button {
        margin-top: 0.1rem;
        padding-top: 0.07rem;
        padding-bottom: 0.07rem;
        @include borderSolid(1px, "op2MainColor");
        background-color: transparent;
        @include fontColor("mainColor");
      }
    }
  }
}
</style>