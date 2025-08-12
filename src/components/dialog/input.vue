<template>
  <el-dialog
    :visible.sync="dialogVisible"
    :modal="false"
    width="30%"
    class="inputModel"
    >
    <span class="model-title" slot="title"><slot name="dialog-title"></slot></span>
    <el-form ref="form">
      <el-form-item>
        <el-input type="text" v-model="inputInfo" @keyup.enter.native="onSubmit" ref="nameInput" @input="keyDown()" :placeholder="placeholder"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="onSubmit" class="submit_btn">立即创建</el-button>
        <el-button @click="dialogVisible = false">取消</el-button>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>

<script>
export default {
  data() {
    return {
      dialogVisible: false,
      inputInfo: '',
    }
  },
  props: ['visible', 'defaultInfo', 'placeholder'],
  watch: {
    visible(val, oldval) {
      console.log(val, oldval);
      if (val) {
        this.dialogVisible = val
      }
    },
    dialogVisible(val, oldval) {
      this.$emit('close', val)
    },
  },
  mounted() {
    this.inputInfo = this.defaultInfo;
  },
  methods: {
    onSubmit() {
      this.$emit('submit', this.inputInfo);
      this.dialogVisible = false;
    },
    // 输入限制
    keyDown() {
      this.inputInfo = this.inputInfo.replace(/[^\a-\z\A-\Z0-9\u4E00-\u9FA5]/g,"");
      this.inputInfo = this.inputInfo.replace(/[`~!@#$%^&*()_\-+=<>?:"{}|,.\/;'\\[\]·~！@#￥%……&*（）——\-+={}|《》？：“”【】、；‘’，。、]/g,"");
      this.$emit('change', this.inputInfo);
    },
  },
}
</script>

<style lang="scss" scoped>
  .inputModel {
    /deep/ .el-dialog{
      background: rgba(5, 29, 40, 1);
      @include borderSolid(1px, "op2MainColor");
      margin-top: 30vh !important;
    }
    .model-title {
      font-size: 0.16rem;
      font-weight: 300;
      line-height: 0.2rem;
      color:rgba(255, 255, 255, 0.8);
    }
    /deep/.el-dialog__headerbtn {
      font-size: 0.16rem;
      height: 0.4rem;
      top: 50%;
      transform: translateY(-50%);
    }
    /deep/.el-dialog__header {
      padding: 0.1rem 0.16rem;
      @include borderSolidBottom(1px, "op2MainColor");
      position: relative;
    }
    /deep/.el-dialog__body {
      padding: 0.3rem 0.6rem 0.1rem;
    }
    /deep/.el-form-item {
      margin-bottom: 0.25rem;
      .el-button {
        float: right;
        font-size: 0.14rem;
        line-height: 0.1rem;
        background: none;
        margin-left: 0.1rem;
        @include fontColor("op6MainColor");
        @include borderSolid(1px, "op2MainColor");
      }
      .el-input {
        font-size: 0.14rem;
      }
      .el-input__inner {
        background: none;
        border-radius: 0;
        color: rgba(255, 255, 255, 0.8);
        @include borderSolid(1px, "op2MainColor");
      }
      .el-input__inner:focus {
        color: rgba(255, 255, 255, 0.9);
        @include borderSolid(1px, "op2MainColor");
      }
    }
  }
  .submit_btn{
    @include backgroundColor("mainColor", important);
    &.el-button {
      color:#051a28 !important;
    }
  }
</style>