<template>
  <el-dialog
    :visible.sync="showRename"
    width="30%"
    custom-class="importModel"
    :modal="false"
    :close-on-click-modal="false"
    >
    <span class="model-title" slot="title">音频重命名</span>
    <div class="stopcenter">
      <el-input v-model="audioName" placeholder="请输入音频名字"></el-input>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="cancel">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import {setHis} from "../unit/tool"
export default {
  props: {
    currentAudio: {
      type: Object,
      default: () => {},
    },
    showRename: {
      default: false,
      type: Boolean
    },
  },
  data() {
    return {
      audioName: this.currentAudio.audioName.split(".mp3")[0] || ""
    }
  },
  // watch:{
  //   audioName(newVal, oldVal) {
  //     this.$emit("resetAudioUrl",newVal, oldVal);
  //   }
  // },
  methods: {
    // 提交
    submit() {
      if(!this.audioName.trim()){
        this.$message({
          type: "error",
          message: "请输入音频名字",
        });
        return false
      }
      // this.$post("/nestSensorAudio/update", {
      //   id: this.currentAudio.id,
      //   audioName: this.audioName + ".mp3"
      this.$get("appSensorAudio/rename/server/audio",{
        id: this.currentAudio.id,
        name:this.audioName + ".mp3"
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
      this.$emit("update:showRename", false);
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