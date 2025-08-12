<template>
  <el-dialog
    :visible.sync="isShowResetName"
    width="30%"
    custom-class="importModel"
    :modal="false"
    :close-on-click-modal="false"
    >
    <span class="model-title" slot="title">重命名</span>
    <div class="stopcenter">
      <el-input v-model="name" placeholder="请输入名字"></el-input>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="cancel">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  props: {
    currentData: {
      type: Object,
      default: () => {},
    },
    isShowResetName: {
      default: false,
      type: Boolean
    },
  },
  data() {
    return {
      name: this.currentData.name || ""
    }
  },
  methods: {
    // 提交
    submit() {
      if(!this.name.trim()){
        this.$message({
          type: "error",
          message: "请输入名字",
        });
        return false
      }
      this.$get("/dataCenter/pollutionGridRename", {
        id: this.currentData.id,
        pollutionGridId: this.currentData.id,
        name: this.name
      }).then((res)=>{
        if(res.code === 20000){
          this.$message({
            type:'success',
            message: "重命名成功"
          })
          this.cancel()
          this.$emit("refresh")
        } else {
          this.$message({
            type:'warning',
            message: res.msg
          })
        }
      })
    },
    // 关闭弹窗
    cancel() {
      this.$emit("update:isShowResetName", false);
    },
  },
}
</script>

<style lang="scss" scoped>
  /deep/.importModel {
    margin-top: 30vh !important;
    .el-select{
      margin-bottom: .2rem;
    }
    .el-input__inner{
      @include borderSolid(1px, "op2MainColor");
    }
    .el-dialog__header {
      padding: 0.1rem 0.2rem 0.1rem;
    }
    .el-dialog__body {
      padding: 0.3rem 0.2rem;
      color: #606266;
      font-size: 0.14rem;
      word-break: break-all;
    }
    .el-dialog__footer {
      padding: 0.1rem 0.2rem 0.2rem;
      text-align: right;
      box-sizing: border-box;
    }
    .el-button {
      font-size: 0.14rem;
      line-height: 0.1rem;
      background: none;
      margin-right: 0.1rem;
      @include borderSolid(1px, "op2MainColor");
    }
    span {
      @include fontColor("op8MainColor");
    }
    .model-title {
      display: flex;
      align-items: center;
      font-size: 0.16rem;
      font-weight: 300;
      line-height: 0.2rem;
      // color: rgba(255,255,255,1);
      img {
        width: 0.2rem;
      }
      .icon{
        margin-right: 0.1rem;
        @include fontColor("op8MainColor");
        font-size: 0.16rem;
      }
    }
    .stopTop {
      display: flex;
      align-items: center;
      margin-left: 0.3rem;
      margin-bottom: 0.1rem;
      img {
        margin-right: 0.1rem;
        width: 0.2rem;
      }
      span {
        color: rgba(255, 255, 255, 1);
      }
    }
    .stopcenter {
      span {
        color: rgba(255, 255, 255, 0.6);
      }
    }
  }
</style>