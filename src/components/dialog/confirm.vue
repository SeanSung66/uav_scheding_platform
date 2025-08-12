<template>
  <el-dialog
    :visible.sync="visible"
    width="30%"
    custom-class="conformModel"
    :modal="false"
  >
    <div class="stopTop">
      <img src="./images/warning.png" alt />
      <!-- <span>确定删除任务吗？</span> -->
      <slot name="tip"></slot>
    </div>
    <div class="stopcenter">
      <span></span>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="handleConform(false)">取 消</el-button>
      <el-button type="primary" @click="handleConform(true)">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  props: {
    showConfirmDialog: Boolean,
  },
  watch: {
    showConfirmDialog(val) {
      this.visible = val
    }
  },
  data() {
    return {
      visible: false
    }
  },
  methods: {
    handleConform(val) {
      this.$emit('click', val)
      // visible = false;
    }
  },
}
</script>

<style lang="scss" scoped>
  /deep/.conformModel {
    background: rgba(5, 29, 40, 1);
    margin-top: 30vh !important;
    .el-button {
      background: none;
      margin-right: 0.1rem;
      @include borderSolid(1px, "op2MainColor");
    }
    span {
      @include fontColor("mainColor");
    }
    .stopTop {
      display: flex;
      align-items: center;

      margin-left: 0.3rem;
      margin-bottom: 0.1rem;
      img {
        margin-right: 0.1rem;
      }
      span {
        color: rgba(255, 255, 255, 1);
        letter-spacing: 2px;
      }
    }
    .stopcenter {
      margin-left: 0.6rem;
      span {
        color: rgba(255, 255, 255, 0.6);
      }
    }
  }
</style>