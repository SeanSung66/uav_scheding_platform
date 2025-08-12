<template>
  <div class="cps-download-dialog">
    <el-dialog
      title="cps下载列表"
      destroy-on-close
      :visible="isShowCpsDownloadDialog"
      @close="handleDownloadDialogCancel"
    >
      <div style="overflow: auto">
        <ul
          v-infinite-scroll="load"
          class="cps-download-dialog-list"
          :infinite-scroll-disabled="noMore"
        >
          <li
            v-for="(item, i) in cpsVersionList"
            :key="i"
          >
            <span>{{i + 1}}. {{item.name}}</span>
            <el-button @click="handleCurCpsDownload(item.id)">下载并安装</el-button>
          </li>
        </ul>
        <!-- <p v-if="loading">加载中...</p>
        <p v-if="noMore">没有更多了</p> -->
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  props: {
    noMore: {
      type: Boolean
    },
    cpsVersionList: {
      type: Array,
      default: () => []
    },
    isShowCpsDownloadDialog: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      loading: false
    };
  },
  methods: {
    handleCurCpsDownload(cpsApkId) {
      this.$emit("handle-cur-cps-download", cpsApkId);
    },
    handleDownloadDialogCancel(cpsApkId) {
      this.$emit("handle-download-dialog-cancel", cpsApkId);
    },
    load() {
      this.$emit("handle-cps-download-dialog-load");
    }
  }
};
</script>

<style lang="scss" scoped>
.cps-download-dialog {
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
        max-height: 4.8rem;
        overflow: auto;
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
}
</style>