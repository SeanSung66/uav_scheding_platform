<template>
  <div class="operate">
    <div v-if="!isBulkOperation">
      <el-button size="small" class="upload" @click="handleUpload"
        >上传</el-button
      >
      <el-button size="small" @click="bulkOperation">批量操作</el-button>
    </div>

    <div v-else>
      <el-button size="small" @click="bulkOperation">退出批量操作</el-button>
      <el-button size="small" v-show="gridOrlist == true" class="select-all" @click="selectAll">全选</el-button>
      <el-button v-if="haveDownloadBtn" size="small" class="download" @click="download">下载</el-button>
      <!--<el-button v-if="panopram" size="small" class="pano-desc" @click="panosDesc">全景拼接查看</el-button>-->
      <el-button size="small" class="delete" @click="del" style="color:#fe3737;border-color:#fe3737;">删除</el-button>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      isBulkOperation: false,
      my_isSelectAll: true,
    }
  },
  props: {
    panopram: {
      default: false,
      type: Boolean 
    },
    haveDownloadBtn: {
      default: true,
      type: Boolean,
    },
    gridOrlist: {
      type: Boolean,
    }
  },
  methods:{
    handleUpload() {
      this.$emit("handle-upload");
    },
    bulkOperation() {
      this.isBulkOperation = !this.isBulkOperation;
      this.$emit('bulk-operation', this.isBulkOperation);
      if (!this.isBulkOperation) {
        this.$emit('select-all', false);
      }
    },
    selectAll() {
      this.$emit('select-all', this.my_isSelectAll);
      this.my_isSelectAll = !this.my_isSelectAll;
    },
    download() {
      this.$emit('download');
    },
    // panosDesc() {
    //   this.$emit('handle-panos-desc')
    // },
    del() {
      this.$emit('del')
    }
  }
}
</script>

<style lang="scss" scoped>
  .operate {
    padding-bottom: 0.16rem;
    /deep/ .el-button {
      @include fontColor("mainColor");
      @include borderColor("mainColor");
      background-color: transparent;
    }
  }
</style>