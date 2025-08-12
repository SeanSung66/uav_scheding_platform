<template>
  <div class="operate">
    <el-button
      v-if="isShowUploadBtn"
      size="small"
      class="upload"
      type="text"
      @click="handleUpload"
    >上传数据</el-button>
    <el-button
      size="small"
      class="upload"
      type="text"
      @click="handleCopyAddress"
    >复制地址</el-button>

    <el-button
      v-if="isUploadFolder"
      type="text"
      size="small"
      class="upload"
      @click="handleUploadFolder"
    >
      上传文件夹
    </el-button>
    <el-button
      class="allChoose"
      size="small"
      type="text"
      @click="selectAll"
    >全选</el-button>
    <el-button
      size="small"
      type="text"
      @click="removeAll"
    >弃选</el-button>
    <el-button
      size="small"
      type="text"
      class="download"
      @click="allDownload"
    >打包下载</el-button>
    <el-button
      size="small"
      type="text"
      class="download"
      @click="download"
    >下载</el-button>
    <!-- <el-button
      v-show="isPanorama"
      size="small"
      type="text"
      class="pano-desc"
      @click="panosDesc"
    >全景拼接查看</el-button> -->
    <!-- <el-button
      v-show="isPushAnalyse"
      size="small"
      type="text"
      class="pano-push"
      @click="showPushAnalyse"
    >
      <img :src="require(`../../images/${$store.state.themes}/icon_push.svg`)" class="img">
      <span class="txt">推送分析</span>
    </el-button> -->
    <el-button
      size="small"
      type="text"
      class="del"
      @click="del"
    >删除</el-button>
  </div>
</template>

<script>
export default {
  props: {
    isShowUploadBtn: {
      type: Boolean,
      default: false
    },
    isPanorama: {
      default: false,
      type: Boolean
    },
    isPushAnalyse: {
      default: false,
      type: Boolean
    },
    taskItemData:Array,
    isUploadFolder: {
      default: false,
      type: Boolean
    }
  },
  data() {
    return {
      copyUrl: "",
      isBulkOperation: true
    };
  },
  methods: {
    handleUpload() {
      this.$emit("handle-upload");
    },
    bulkOperation() {
      this.isBulkOperation = !this.isBulkOperation;
      this.$emit("bulk-operation", this.isBulkOperation);
      this.$emit("select-all", false);
    },
    selectAll() {
      this.$emit("select-all", true);
    },
    removeAll() {
      this.$emit("remove-all", true);
    },
    download() {
      this.$emit("download");
    },
    allDownload() {
      this.$emit("allDownload");
    },
    panosDesc() {
      this.$emit("handle-panos-desc");
    },
    showPushAnalyse() {
      this.$emit("showPushAnalyse");
    },
    del() {
      this.$emit("del");
    },
    /**
     * 公共组件 复制地址 ，依靠传输的taskItemData, 若为空，null
     */
    handleCopyAddress(){
      const [taskData] = this.taskItemData;
      this.copyUrl =taskData.keyUrl ? window.location.origin+taskData.keyUrl : window.location.origin+taskData.jsonUrl;
      let aux = document.createElement("input");
      aux.setAttribute("value", this.copyUrl);
      document.body.appendChild(aux);
      aux.select();
      document.execCommand("copy");
      document.body.removeChild(aux);
      this.$message.success("复制地址成功");
    },
    handleUploadFolder() {
      this.$emit('handle-upload-folder')
    },
  }
};
</script>

<style lang="scss">
.operate {
  .el-button {
    @include fontColor("mainColor");
    background-color: transparent;
  }
  .allChoose {
    color: "#051a28" !important;
  }
  .del {
    color: #fe3737 !important;
  }
  .pano-push {
    @include borderColor("mainColor");
    padding: .03rem .08rem;
    .img {
      width: .16rem;
      height: .16rem;
      vertical-align: middle;
    }
    .txt {
      vertical-align: middle;
      margin-left: .02rem;
    }
  }
}
</style>