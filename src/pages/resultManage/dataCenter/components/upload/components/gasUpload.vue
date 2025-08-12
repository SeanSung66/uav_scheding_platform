<template>
  <el-dialog
    :visible.sync="dialogVisible"
    width="30%"
    class="model"
    :modal="false"
    >
    <span class="model-title" slot="title">上传气体数据</span>
    <el-form ref="form">
      <el-form-item>
        <div class="upload-container">
          <div class="upload-item">
            <span class="title">
              <span class="required">*</span>
              <span>气体文件</span>
            </span>
            <el-upload
              class="upload-main"
              ref="upload"
              name="multipartFile"
              :multiple="false"
              :accept="'.csv'"
              :headers="headers"
              :action="uploadUrl"
              :data="uploadData"
              :on-success="handleUploadSuccess"
              :on-change="handleFileChange"
              :on-remove="handleFileRemove"
              :file-list="fileList"
              :on-error="handleUploadError"
              :auto-upload="false"
            >
              <el-button
                class="file-choose"
                slot="trigger"
                size="small"
                type="primary"
              >选择</el-button>
            </el-upload>
          </div>
        </div>
        <el-progress
          v-if="loading"
          class="progress"
          :percentage="percentage"
          :color="progressColor"
        ></el-progress>
      </el-form-item>
    </el-form>
    <div class="btn_container" slot="footer">
      <el-button @click="exitUpload">取消</el-button>
      <el-button type="primary" @click="onFileSubmit">确定上传</el-button>
    </div>
  </el-dialog>
</template>

<script>
export default {
  props: {
    visible: Boolean,
    missionRecordsId: Number,
  },
  watch: {
    visible(val) {
      if (val) {
        this.dialogVisible = val
      }
    },
    dialogVisible(val) {
      if (!val) {
        this.$emit('handle-close-upload', val)
        this.exitUpload();
      }
    },
    missionRecordsId(val) {
      this.uploadData = {
        missionRecordsId: val,
      }
    },
  },
  data() {
    return {
      dialogVisible: false,
      headers: {
        Authorization: sessionStorage.getItem("token")
      },
      uploadUrl: `${this.baseUrl}dataCenter/importAirExcel`,
      fileList: [],
      loading: false,
      percentage: 0,
      progressColor:
        this.$store.state.themes === "blue"
          ? "rgba(28, 193, 255, 0.8)"
          : "rgba(17, 255, 241, 0.8)",
      uploadData: null,
    }
  },
  methods: {
    reset() {
      this.dialogVisible = false;
      this.fileList  = [];
      this.uploadData = null;
    },
    // 退出上传
    exitUpload() {
      this.reset();
      if (this.loading) {
        this.$refs.upload.abort();
        this.loading = false;
      }
    },
    // 上传
    onFileSubmit() {
      if (!this.fileList.length) {
        this.$message({
          type: "error",
          message: "请选择文件"
        });
        return false;
      }
      if (this.fileList.length) {
        this.$refs.upload.submit();
      }
    },
    // 文件超出一个
    handleFileChange(file, fileList) {
      this.fileList = [fileList[fileList.length - 1]]
    },
    // 文件移除
    handleFileRemove() {
      this.fileList = [];
    },
    // 上传进度
    beforeAvatarUpload() {
      let endPro = 99;
      let _this = this;
      _this.loading = true;
      let timer = setInterval(function() {
        if (!_this.loading) {
          _this.percentage = 100;
          clearInterval(timer);
        }
        if (_this.percentage < endPro) {
          _this.percentage++;
        }
      }, 500);
    },
    //获取上传成返回参数(任务信息，航线数据)
    handleUploadSuccess(res) {
      if (res.code == 20000) {
        this.$emit("handle-upload-success");
        this.$notify.success({
          title: "文件上传成功",
          message: `${this.fileList[0].raw.name}`
        });
        this.exitUpload();
      } else {
        this.msgError(res.msg);
      }
    },
    // 上传
    handleUploadError() {
      this.$notify.error({
        title: "文件上传失败",
        message: `${this.fileList[0].raw.fileName}`
      });
    },
  },
}
</script>

<style lang="scss" scoped>
.title {
  font-size: 0.14rem;
  color: #fff;
  user-select: none;
}
.required {
  color: red;
  margin-right: 0.02rem;
  font-size: 0.16rem;
  user-select: none;
}
.upload-container {
  width: 100%;
  display: flex;
  justify-content: space-between;
  .upload-item {
    width: calc(50% - 0.08rem);
    .upload-main {
      display: flex;
      .file-choose {
        // width: 0.6rem;
        // height: 0.32rem;
        border-radius: 4px;
        background: transparent;
        @include borderSolid(1px, 'op6MainColor');
        @include fontColor('mainColor');
        text-align: center;
      }
        /deep/.el-upload-list {
          width: calc(100% - 0.76rem);
          margin-left: 0.16rem;
          .el-upload-list__item {
            transition: none;
          }
          .el-upload-list__item:hover {
            // text-overflow: clip;
            @include backgroundColor("op4MainColor");
            .el-upload-list__item-name {
              white-space: normal !important;
              // @include fontColor('op6MainColor');
              color: #fff;
            }
            .el-icon-document {
              color: #fff;
            }
            .el-icon-close {
              color: #fff;
            }
            // background: #09d5e4;
          }
          // .el-upload-list__item:hover:before{
          //   // content:attr(el-upload-list__item-name);
          //   content: "hehehh";
          //   background:#d9444a;
          //   color:#fff;
          //   padding:.8em 1em;
          //   position:absolute;
          //   // left:100%;
          //   // top:-70%;
          //   margin-left:14px;
          // }
          
        }
    }
  }
}
/deep/.el-dialog{
  width: 6.4rem !important;
  margin-top: 30vh !important;
  z-index: 999;
}
/deep/.el-form-item {
  margin-bottom: 0;
  .el-form-item__content {
    display: flex;
    flex-direction: column;
  }
}
/deep/.file-choose {
  .el-button {
    width: 0.88rem;
    height: 0.32rem;
    border-radius: 4px;
  }
}
/deep/.el-input__inner {
  width: 100%;
  border-radius: 2px;
  height: 0.32rem;
}
</style>