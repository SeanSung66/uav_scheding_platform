<template>
  <div class="cps-update">
    <div class="cps-update-version_list">
      <CommonHeader
        ref="header"
        headerName="更新包管理"
        :back="isShowCpsCheckbox"
        @handle-input-search="handleInputCpsSearch"
        @handle-cps-header-back="isShowCpsCheckbox = false"
      >
        <div v-if="!isShowCpsCheckbox">
          <i
            class="el-icon-delete"
            style="vertical-align: text-bottom"
            @click="handleShowCpsCheckbox"
          />
          <el-button
            size="mini"
            @click="handleShowCpsUpload"
          >上传</el-button>
        </div>
        <div v-else>
          <el-button @click="handleSelectedAllCpsVersionList">全选</el-button>
          <el-button
            :style="{ background: 'transparent', borderColor: '#f85e5e', color: '#f85e5e !important' }"
            @click="handleDelCpsVersionList"
          >删除</el-button>
        </div>
      </CommonHeader>
      <CpsVersionList
        :checkedFrom="checkedFrom"
        :cpsVersionList="cpsVersionList"
        :isShowCpsCheckbox="isShowCpsCheckbox"
        @handle-checked-cps-version-change="handleCheckedCpsVersionChange"
      />
      <el-pagination
        :hide-on-single-page="true"
        :page-size="cpsVersionListPageSize"
        :current-page="cpsVersionListCurrentPage"
        :total="cpsVersionListTotal"
        @current-change="handleCpsVersionListChange"
      />
    </div>
    <div class="cps-update-unit_list">
      <CommonHeader
        headerName="单位列表"
        @handle-input-search="handleInputUnitSearch"
      />
      <UnitList
        :unitId="unitId"
        :unitList="unitList"
        @handle-unit-list-click="handleUnitListClick"
      />
    </div>
    <div class="cps-update-nest_list">
      <CommonHeader
        headerName="基站列表"
        @handle-input-search="handleInputNestSearch"
      />
      <NestList
        :nestList="nestList"
        @handle-check-cps-update="handleCheckCpsUpdate"
      />
      <el-pagination
        :hide-on-single-page="true"
        :page-size="nestListPageSize"
        :current-page="nestListCurrentPage"
        :total="nestListTotal"
        @current-change="handleNestListChange"
      />
    </div>
    <CpsUploadDialog
      :isUploading="isUploading"
      :isShowUploadDialog="isShowCpsUpload"
      @handle-upload-dialog-cancel="handleUploadDialogCancel"
      @handle-upload-dialog-confirm="handleUploadDialogConfirm"
    />
    <CpsDownloadDialog
      :isShowCpsDownloadDialog="isShowCpsDownloadDialog"
      :cpsVersionList="checkUpdateList"
      :noMore="noMore"
      @handle-cur-cps-download="handleCurCpsDownload"
      @handle-download-dialog-cancel="isShowCpsDownloadDialog = false"
      @handle-cps-download-dialog-load="handelCpsDownloadDialogLoad"
    />
    <CpsDownloadProgress
      v-if="isShowCpsDownloadProgress || cpsVersionDownloadList.length"
      :cpsVersionDownloadList="cpsVersionDownloadList"
      @handle-cps-download-close="handleCpsDownloadClose"
    />
  </div>
</template>

<script>
import axios from "axios";
import CommonHeader from "./components/CommonHeader";
import CpsVersionList from "./components/CpsVersionList";
import UnitList from "./components/UnitList";
import NestList from "./components/NestList";
import CpsUploadDialog from "./components/CpsUploadDialog";
import CpsDownloadDialog from "./components/CpsDownloadDialog";
import CpsDownloadProgress from "./components/CpsDownloadProgress";

const CancelToken = axios.CancelToken;
const source = CancelToken.source();

// 上传去取消需要清空cpsApk包同时取消上传
export default {
  components: {
    CommonHeader,
    CpsVersionList,
    UnitList,
    NestList,
    CpsUploadDialog,
    CpsDownloadDialog,
    CpsDownloadProgress
  },
  created() {
    // 链接socket
    if (localStorage.getItem("cpsVersionDownloadList")) {
      this.cpsVersionDownloadList = JSON.parse(
        localStorage.getItem("cpsVersionDownloadList")
      );
    }
    this.initCpsDownloadSocket();
    window.addEventListener("beforeunload", this.beforeunloadFn);
  },
  async mounted() {
    await Promise.all([this.getCpsList(), this.getUnitList()]);
    this.getNestList();
  },
  beforeDestroy() {
    if (
      this.cpsVersionDownloadList.length &&
      this.cpsVersionDownloadList.every(item => item.updateState === "安装完成")
    ) {
      localStorage.removeItem("cpsVersionDownloadList");
    }

    this.beforeunloadFn();
    window.removeEventListener("beforeunload", this.beforeunloadFn);
  },
  data() {
    return {
      isShowCpsCheckbox: false,
      isShowCpsUpload: false,
      isShowCpsDownloadDialog: false,
      isShowCpsDownloadProgress: false,
      isUploading: false,
      unitList: [],
      unitId: -1,
      checkedFrom: {
        checkedCpsVersionList: []
      },
      cpsVersionList: [],
      cpsVersionListKeyword: "",
      cpsVersionListPageSize: 8,
      cpsVersionListTotal: 0,
      cpsVersionListCurrentPage: 1,
      nestId: "",
      nestList: [],
      nestListKeyword: "",
      nestListTotal: 0,
      nestListPageSize: 7,
      nestListCurrentPage: 1,
      cpsVersionDownloadList: [],
      curCpsVersionDownLoadList: [],
      checkUpdateList: [],
      checkUpdateListPage: 0,
      noMore: false
    };
  },
  methods: {
    beforeunloadFn() {
      this.cpsDownloadSocket.close();
      // source.cancel();
    },
    initCpsDownloadSocket() {
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      let cpsDownloadSocket = new WebSocket(
        `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/12/12345`
      );
      cpsDownloadSocket.onopen = function() {
        cpsDownloadSocket.send(JSON.stringify({ test: "12345" }));
      };
      cpsDownloadSocket.onmessage = ({ data: socketData }) => {
        const { topic, param, uuid, code } = JSON.parse(socketData);
        if (
          topic === "NEST_CPS_UPDATE_PROCESS" &&
          code === 20000 &&
          this.cpsVersionList.length
        ) {
          this.cpsVersionDownloadList = this.cpsVersionDownloadList.map(
            item => {
              if (item.nestUuid === uuid) {
                return {
                  ...item,
                  ...param.dto
                };
              }
              return item;
            }
          );

          if (
            this.cpsVersionDownloadList.length &&
            this.cpsVersionDownloadList.every(
              item => item.updateState === "安装完成"
            )
          ) {
            this.getNestList();
            localStorage.removeItem("cpsVersionDownloadList");
          }
        }
      };
      cpsDownloadSocket.onerror = () => {
        this.initNestExecutingStateSocket();
      };

      // cpsDownloadSocket.onclose = () => {
      //   localStorage.removeItem("cpsVersionDownloadList");
      // };

      this.cpsDownloadSocket = cpsDownloadSocket;
    },
    async getCpsList() {
      const { code, param, msg } = await this.$get(
        `/cps/apk/list/cps/apks?currentPage=${this.cpsVersionListCurrentPage}&pageSize=${this.cpsVersionListPageSize}&keyword=${this.cpsVersionListKeyword}`
      );

      if (code === 20000) {
        this.cpsVersionList = param.records;
        this.cpsVersionListTotal = param.total;
      } else {
        this.$message.error(msg);
      }
    },
    async getUnitList() {
      const { code, param, msg } = await this.$post("/sysUnit/listSysUnitBy", {
        pageSize: 999,
        pageNo: 1
      });
      if (code === 20000) {
        this.unitList = param.sysUnitEntityIPage.records;
        this.unitId = this.unitList[0].id;
      } else {
        this.$message.error(msg);
      }
    },
    async getNestList() {
      const { code, param, msg } = await this.$get(
        `/cps/apk/list/nest?unitId=${this.unitId}&currentPage=${this.nestListCurrentPage}&pageSize=${this.nestListPageSize}&keyword=${this.nestListKeyword}`
      );

      if (code === 20000) {
        this.nestList = param.records;
        this.nestListTotal = param.total;
      } else {
        this.$message.error(msg);
      }
    },
    handleInputCpsSearch(value) {
      this.cpsVersionListKeyword = value;
      this.cpsVersionListCurrentPage = 1;
      this.getCpsList();
    },
    handleCpsVersionListChange(curPage) {
      this.cpsVersionListCurrentPage = curPage;
      this.getCpsList();
    },
    handleInputUnitSearch(value) {
      if (!value) {
        this.getUnitList();
      } else {
        this.unitList = this.unitList.filter(item => item.name.includes(value));
      }
    },
    handleInputNestSearch(value) {
      this.nestListKeyword = value;
      this.nestListCurrentPage = 1;
      this.getNestList();
    },
    handleNestListChange(curPage) {
      this.nestListCurrentPage = curPage;
      this.getNestList();
    },
    handleCheckedCpsVersionChange(val) {
      this.checkedFrom.checkedCpsVersionList = val;
    },
    handleShowCpsCheckbox() {
      this.isShowCpsCheckbox = !this.isShowCpsCheckbox;
      this.$refs.header.isShowInputSearch = false;
    },
    handleShowCpsUpload() {
      this.isShowCpsUpload = !this.isShowCpsUpload;
      this.$refs.header.isShowInputSearch = false;
    },
    handleUnitListClick(unitId) {
      this.unitId = unitId;
      this.nestListCurrentPage = 1;
      this.getNestList();
    },
    handleSelectedAllCpsVersionList() {
      this.checkedFrom.checkedCpsVersionList = this.cpsVersionList.map(
        item => item.id
      );
    },
    async handleDelCpsVersionList() {
      const { code, msg } = await this.axios.delete(
        "cps/apk/batch/delete/cps/apk",
        {
          data: this.checkedFrom.checkedCpsVersionList
        }
      );
      if (code === 20000) {
        this.isShowCpsCheckbox = false;
        this.$message.success(msg);
        this.cpsVersionListCurrentPage = 1;
        this.getCpsList();
      } else {
        this.$message.error(msg);
      }
    },
    handleCheckCpsUpdate(nestId) {
      this.nestId = nestId;
      this.isShowCpsDownloadDialog = !this.isShowCpsDownloadDialog;
    },
    async handleCurCpsDownload(cpsId) {
      let downloadFormData = new FormData();
      downloadFormData.append("cpsApkId", cpsId);
      downloadFormData.append("nestId", this.nestId);
      const { code, msg } = await this.$post(
        "/cps/apk/download/and/install/cps",
        downloadFormData,
        {
          "Content-type": "multipart/form-data"
        }
      );

      if (code === 20000) {
        this.$message.success(msg);
        this.isShowCpsDownloadDialog = false;
        this.isShowCpsDownloadProgress = true;
        // 存储当前下载的cps列表
        this.cpsVersionDownloadList =  !this.cpsVersionDownloadList.find(item => item.nestId === this.nestId) ? this.cpsVersionDownloadList.concat(
          this.nestList.filter(item => item.nestId === this.nestId)
        ) : this.cpsVersionDownloadList;
        localStorage.setItem(
          "cpsVersionDownloadList",
          JSON.stringify(this.cpsVersionDownloadList)
        );
      } else {
        this.$message.error(msg);
      }
    },
    handleUploadDialogCancel() {
      this.isShowCpsUpload = false;
      // source.cancel();
    },
    async handelCpsDownloadDialogLoad() {
      this.checkUpdateListPage += 1;
      const { code, param, msg } = await this.$get(
        `/cps/apk/list/cps/apks?currentPage=${this.checkUpdateListPage}&pageSize=10&keyword=${this.cpsVersionListKeyword}`
      );

      if (code === 20000) {
        if (param.records.length) {
          this.checkUpdateList = this.checkUpdateList.concat(param.records);
        } else {
          this.noMore = true;
        }
      } else {
        this.$message.error(msg);
      }
    },
    async handleCpsDownloadClose() {
      // const { code, msg } = await this.$post(
      //   `/cps/apk/clear/cps/update/state/${this.nestId}`
      // );
      // if (code !== 20000) {
      //   return this.$message.error(msg);
      // }
      this.isShowCpsDownloadProgress = false;
      this.cpsVersionDownloadList = [];
    },
    async handleUploadDialogConfirm(form) {
      this.isShowCpsUpload = false;
      this.cpsVersionListCurrentPage = 1;
      this.getCpsList();
      // try {
      //   this.isUploading = true;
      //   const { code, msg } = await this.$post(
      //     "/cps/apk/upload/cps/apk",
      //     form,
      //     {
      //       "Content-type": "multipart/form-data",
      //       cancelToken: source.token
      //     }
      //   );

      //   if (code === 20000) {
      //     this.$message.success(msg);
      //     this.isUploading = false;
      //   } else {
      //     this.$message.error(msg);
      //   }
      // } catch (e) {
      //   this.isUploading = false;
      //   this.$message.error("上传失败，请检查网络原因后重试");
      // }
    }
  }
};
</script>

<style lang="scss" scoped>
.cps-update {
  position: relative;
  display: flex;
  height: 100%;
  color: #fff;
  &-version_list {
    width: 4.79rem;
    @include borderSolidRight(1px, "op2MainColor");
    .el-icon-delete {
      margin-left: 0.12rem;
    }
    .el-button {
      width: 0.44rem;
      height: 0.24rem;
      color: #051d28;
      padding: 0;
      margin-left: 0.14rem;
      @include backgroundColor("mainColor");
    }
    .el-button--default {
      color: #051d28 !important;
    }
  }
  &-unit_list {
    width: 4.79rem;
    @include borderSolidRight(1px, "op2MainColor");
    @include borderSolidLeft(1px, "op2MainColor");
  }
  &-nest_list {
    width: 9.47rem;
    @include borderSolidRight(1px, "op2MainColor");
  }

  /deep/ .el-dialog {
    width: 6.4rem;
    border: 1px solid rgba(0, 198, 255, 0.2);
    background-color: #051d28;
    .el-dialog__header {
      padding-top: 0.1rem;
      padding-bottom: 0.1rem;
      border-bottom: 1px solid rgba(0, 198, 255, 0.2);
      .el-dialog__title {
        color: #fff;
      }
      .el-dialog__headerbtn {
        top: 0.15rem;
      }
    }
    .el-dialog__body {
      padding-top: 0.24rem;
      @include borderSolidBottom(1px, "op2MainColor");
      color: #fff;
      .cps-download-dialog-list {
        li {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.1rem 0;
          @include borderSolidBottom(1px, "op2MainColor");
          &:last-child {
            border-bottom: none;
          }
        }
      }
      .upload {
        margin-bottom: 0.15rem;
        .el-button {
          margin-top: 0.05rem;
          padding-top: 0.07rem;
          padding-bottom: 0.07rem;
          @include borderSolid(1px, "op2MainColor");
          background-color: transparent;
          @include fontColor("mainColor");
        }
        .el-upload__tip {
          color: #fff;
        }
      }
      .el-form-item {
        flex: 1;
        margin-right: 0.1rem;
        .el-form-item__label {
          line-height: 0.2rem;
          color: #fff;
        }
        .el-textarea__inner {
          @include borderSolid(1px, "op2MainColor");
          color: #fff;
          background-color: transparent;
        }
        .el-range-input {
          background-color: transparent;
          color: #fff;
        }
      }
      .el-button {
        margin-top: 0.05rem;
        padding-top: 0.07rem;
        padding-bottom: 0.07rem;
        @include borderSolid(1px, "op2MainColor");
        background-color: transparent;
        @include fontColor("mainColor");
      }
    }
  }

  /deep/.el-pagination__jump {
    color: #fff;
  }

  /deep/.el-pagination__total {
    color: #fff;
  }
}
</style>