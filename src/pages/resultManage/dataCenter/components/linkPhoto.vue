<template>
  <el-dialog
    title="关联照片"
    :visible="visible"
    @close="handleCancel"
  >
    <div class="right-content">

      <div class="header">
        <div class="header-left">
          <div
            class="header-item"
            v-for="(item) in tabList"
            :key="item.key"
            :class="tabActive === item.key ? 'active' : ''"
            @click="changeTab(item)"
          >{{item.txt}}</div>
        </div>
      </div>
      <div class="main">
        <component
          :typeActive="0"
          :is="tabActive"
          @currentMissionRecordData="handleChangeMission"
        />
      </div>
    </div>
    <span
      slot="footer"
      class="dialog-footer"
    >
      <el-button @click="handleCancel">关 闭</el-button>
      <el-button
        type="primary"
        @click="handleConfirm"
      >确定关联</el-button>
    </span>
  </el-dialog>
</template>

<script>
import Upload from './upload'
import Auto from "./auto";

export default {
  props: {
    visible: {
      type: Boolean,
      default: false
    }
  },
  components: {
    Auto,
    Upload
  },
  data() {
    return { 
      unitValue: 0,
      curMarkItemId: 0,
      tabActive: "Auto",
      listItem: null,
      tabList: [
        {
          key: "Auto",
          txt: "自动巡检"
        },
        {
          key: "Upload",
          txt: "人工上传"
        }
      ]
    };
  },
  methods: {
    changeTab(item) {
      this.tabActive = item.key;
    },
    handleChangeMission(item) {
      this.listItem = item;
    },
    handleCancel() {
      this.$emit("handle-cancel");
    },
    handleConfirm() {
      this.$emit("handle-confirm", this.listItem);
    }
  }
};
</script>

<style lang='scss' scoped>
.right-content {
  width: 100%;
  height: 8.2rem;
  .header {
    font-size: 0.14rem;
    display: flex;
    justify-content: space-between;
    padding: 0 0.16rem;
    height: 0.4rem;
    line-height: 0.4rem;
    @include borderSolidBottom(1px, "op1MainColor");
    box-sizing: border-box;
    @include backgroundColor("op04MainColor");
    @include borderSolidBottom(1px, "op2MainColor");
    .header-left {
      display: flex;
      justify-content: flex-start;
      .header-item {
        padding: 0 0.16rem;
        color: rgba(255, 255, 255, 0.6);
        cursor: pointer;
        margin-right: 0.32rem;
        &.active {
          @include borderSolidBottom(1px, "mainColor");
          @include fontColor("mainColor");
        }
      }
    }
  }
  .main {
    margin: 0.16rem;
    height: calc(100% - 0.68rem);
  }
}

/deep/ .el-dialog {
  width: 70%;
}

/deep/ .el-dialog__body {
  padding: 0;
}
</style>