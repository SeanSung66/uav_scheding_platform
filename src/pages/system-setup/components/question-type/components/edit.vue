<template>
  <el-dialog
    width="30%"
    custom-class="importModel"
    :visible.sync="showHandleQuestion"
    :modal="false"
    :close-on-click-modal="false"
    :before-close="cancel"
    >
    <span class="model-title" slot="title">{{currentQuestion.name ? '编辑' : '添加'}}问题类型</span>
    <div class="stopcenter">
      <el-input v-model="name" placeholder="请输入问题类型名字"></el-input>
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
    currentQuestion: {
      type: Object,
      default: () => {},
    },
    showHandleQuestion: {
      default: false,
      type: Boolean
    },
    unitId: {
      default: -1,
      type: Number
    },
    tabActive: {
      default: 0,
      type: Number
    },
  },
  data() {
    return {
      name: this.currentQuestion.name || ""
    }
  },
  methods: {
    // 提交
    submit() {
      if(!this.name.trim()){
        this.$message({
          type: "error",
          message: "请输入问题类型",
        });
        return false
      }
      this.$post("/defectTypeTraffic/save/or/update/defect/type", {
        id: this.currentQuestion.id,
        name: this.name,
        unitId: this.unitId,
        type: this.tabActive
      }).then((res)=>{
        if(res.code === 20000){
          this.$message({
            type:'success',
            message: "操作成功"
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
      this.$emit("update:showHandleQuestion", false);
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