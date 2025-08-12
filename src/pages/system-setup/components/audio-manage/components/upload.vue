<template>
  <el-dialog
    :visible.sync="dialogVisible"
    :before-close="cancelUpload"
    :modal="false"
    :close-on-click-modal="false"
    width="30%"
    custom-class="importModel"
    >
    <span class="model-title" slot="title">
      <i class="el-icon-upload icon"></i>
      <slot name="dialog-title"></slot>
    </span>
    <div class="stopcenter">
      <el-upload
        class="upload-demo"
        ref="upload"
        :headers="headers"
        :action="uploadUrl"
        :before-upload="beforeUpload"
        :on-success="handleSuccess"
        :on-change="handleChange"
        :file-list="fileList"
        :data="uploadInfo"
        :on-error="handleError"
        :auto-upload="false"
        :on-progress="beforeAvatarUpload">
        <el-button slot="trigger" size="small" type="primary">选取文件</el-button>
        <span class="msg" v-if="uploadInfo.nestType === 1 || uploadInfo.nestType === 5">* 因为喊话器有限制，请上传比特率为128kbps的音频</span>
        <div slot="tip" class="el-upload__tip">点击取消终止上传，点击确定完成上传</div>
      </el-upload>
      <el-progress v-if="loading" class="progress" :percentage="percentage" :color="progressColor"></el-progress>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="cancelUpload">取 消</el-button>
      <el-button type="primary" @click="submitUpload" :class="disabled ? 'disabled': ''">确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import {setHis} from "../unit/tool"
export default {
  data() {
    return {
      dialogVisible: false,
      headers: {
        Authorization:sessionStorage.getItem('token')
      },
      fileList: [],
      loading: false, // 是否在上传
      percentage: 0,
      disabled: false,
      progressColor: this.$store.state.themes === 'blue' ? "rgba(28, 193, 255, 0.8)" : "rgba(17, 255, 241, 0.8)"
    }
  },
  props: {
    visible: Boolean,
    uploadUrl: String,
    uploadInfo: Object,
  },
  watch: {
    visible(val, oldval) {
      if (val) {
        this.dialogVisible = val
      }
    },
    dialogVisible(val, oldval) {
      this.$emit('close', val)
      this.percentage = 0
    },
  },
  methods: {
    // 上传
    submitUpload() {
      if(!this.$refs.upload.uploadFiles.length){
        this.$message({
          type: "error",
          message: "请选择文件",
        });
        return false
      }
      this.$refs.upload.submit();
    },
    cancelUpload() {
      if(this.loading){
        this.$message({
          message: "关闭后音频会在后台继续上传",
          type: 'message',
          duration: 2000
        });
      }
      this.fileList = []
      this.dialogVisible = false;
      this.loading = false
    },
    beforeUpload(file, fileList) {
      return true
    },
    beforeAvatarUpload(event, file, fileList){
      let endPro = 99;
      let _this = this
      _this.loading = true
      let timer = setInterval(function () {
        if(!_this.loading){
          _this.percentage = 100
          clearInterval(timer)
        }
        if (_this.percentage < endPro) {
          _this.percentage++;
        }
      },500)
    },
    handleChange(file, fileList) {
      if(fileList.length && fileList[0].raw.type !== "audio/mp3" && fileList[0].raw.type !== "audio/mpeg"){
        this.$message({
          message: "请上传mp3格式的音频文件",
          type: 'error',
          duration: 2000
        });
        this.fileList = []
        return
      }
      // 获取录音时长
      this.disabled = true
      this.fileList = [file];
      let url = URL.createObjectURL(file.raw);
      let audioElement = new Audio(url);
      let duration;
      this.uploadInfo.audioName = file.name
      audioElement.addEventListener("loadedmetadata", (_event) => {
        this.disabled = false
        duration = audioElement.duration;
        this.uploadInfo.audioTime = setHis(duration)
      });
      return false;
    },
    //获取上传成返回参数(任务信息，航线数据)
    handleSuccess(res) {
      this.loading = false
      if (res.code == 20000) {
        this.$message({
          message: "上传成功",
          type: 'success',
          duration: 2000
        });
        this.$emit('response', res);
        this.dialogVisible = false;
        this.fileList = []
      } else {
        this.fileList = []
        this.$message({
          message: res.msg,
          type: 'error',
          duration: 3000
        })
        this.msgError(res.msg);
      }
    },
    // 上传失败
    handleError(err){
      this.loading = false
      this.msgError(err.msg);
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
      &.disabled{
        border-color: rgba(149, 154, 154, 0.6);
        color: rgba(149, 154, 154, 0.6);
        cursor: not-allowed;
      }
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
      margin-left: 0.6rem;
      span {
        color: rgba(255, 255, 255, 0.6);
      }
    }
    .el-upload-list__item:hover {
      @include backgroundColor("op1MainColor")
    }
    .el-upload-list__item-name {
      @include fontColor("op8MainColor");
    }
    .el-progress{
      display: none;
    }
    .progress{
      margin-top: .16rem;
      display: block;
    }
  }
</style>