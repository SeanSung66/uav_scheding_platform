<template>
  <el-dialog
    :visible.sync="dialogVisible"
    :modal="false"
    :close-on-click-modal="false"
    width="30%"
    class="importModel"
  >
    <span
      class="model-title"
      slot="title"
    >
      <i class="el-icon-upload icon"></i>
      <slot name="dialog-title"></slot>
    </span>
    <div class="stopcenter">
      <el-select
        v-if="showSelectTitle"
        v-model="uploadInfo.tagId"
        placeholder="请选择"
        size="small"
        filterable
        @change="handleSelectedTagId"
      >
        <el-option
          class="select-menu"
          v-for="item in list"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        ></el-option>
      </el-select>
      <br />
      <el-select
        v-if="showSelectTask"
        v-model="uploadInfo.taskId"
        :placeholder="showSelectTask"
        size="small"
        filterable
      >
        <el-option
          class="select-menu"
          v-for="item in taskList"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        ></el-option>
      </el-select>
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
        :on-progress="beforeAvatarUpload"
      >
        <el-button
          slot="trigger"
          size="small"
          type="primary"
        >选取文件</el-button>
        <div
          slot="tip"
          class="el-upload__tip"
        >点击取消终止上传，点击确定完成上传</div>
      </el-upload>
      <el-progress
        v-if="loading"
        class="progress"
        :percentage="percentage"
        :color="progressColor"
      ></el-progress>
    </div>
    <span
      slot="footer"
      class="dialog-footer"
    >
      <el-button @click="cancelUpload">取 消</el-button>
      <el-button
        type="primary"
        @click="submitUpload"
        class="submit_btn"
      >确 定</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  data() {
    return {
      dialogVisible: false,
      headers: {
        Authorization: sessionStorage.getItem("token")
      },
      fileList: [],
      loading: false, // 是否在上传
      percentage: 0,
      progressColor:
        this.$store.state.themes === "blue"
          ? "rgba(28, 193, 255, 0.8)"
          : "rgba(17, 255, 241, 0.8)",
    };
  },
  props: {
    visible: Boolean,
    uploadUrl: String,
    uploadInfo: Object,
    list: Array,
    showSelectTitle: String,
    showSelectTask: String,
    taskList: Array
  },
  watch: {
    visible(val, oldval) {
      if (val) {
        this.dialogVisible = val;
      }
    },
    dialogVisible(val, oldval) {
      this.$emit("close", val);
      this.percentage = 0;
    }
  },
  methods: {
    // 上传
    submitUpload() {
      if (this.showSelectTitle && !this.uploadInfo.tagId) {
        this.$message({
          type: "error",
          message: this.showSelectTitle
        });
        return false;
      }
      if (!this.$refs.upload.uploadFiles.length) {
        this.$message({
          type: "error",
          message: "请选择文件"
        });
        return false;
      }
      this.$refs.upload.submit();
    },
    cancelUpload() {
      this.fileList = [];
      this.dialogVisible = false;
      this.loading = false;
    },
    beforeUpload(file, fileList) {
      return true;
    },
    beforeAvatarUpload(event, file, fileList) {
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
    handleSelectedTagId(tagId) {
      this.$emit('handle-selected-tag-id', tagId);  
    },
    handleChange(file, fileList) {
      console.log("file: ", file);
      this.$emit("file", file);
      // console.log(file, fileList);
      // this.fileList = fileList;
      return false;
      // let name = file.name;
      // let stringlength = name.length;
      // let type = file.name.substring(stringlength-4, stringlength);
      // let type1 = file.name.substring(stringlength-3, stringlength);
      // if(type == 'data' || type == 'json') {
      //   return false
      // };
      // if(type1 == 'kml') {
      //   return false
      // };
      // this.msgWarning('航线格式不正确，目前仅支持data、json或kml ！');
      // this.$refs.upload.clearFiles();
      // this.fileList = [];
      // return true
    },
    //获取上传成返回参数(任务信息，航线数据)
    handleSuccess(res) {
      this.loading = false;
      if (res.code == 20000) {
        this.msgSuccess("上传成功");
        this.$emit("response", res);
        this.dialogVisible = false;
        this.fileList = [];
      } else {
        this.fileList = [];
        this.msgError(res.msg);
      }
    },
    // 上传
    handleError(err) {
      this.loading = false;
      this.msgError("上传失败");
    },
    //成功消息
    msgSuccess(msg) {
      this.$message({
        message: msg,
        type: "success",
        duration: 2000
      });
    },
    //警告消息
    msgWarning(msg) {
      this.$message({
        message: msg,
        type: "warning",
        duration: 3000
      });
    },
    //错误消息
    msgError(msg) {
      this.$message({
        message: msg,
        type: "error",
        duration: 3000
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.importModel {
  /deep/ .el-dialog {
    background: rgba(5, 29, 40, 1);
    margin-top: 30vh !important;
  }
  /deep/.el-select {
    margin-bottom: 0.2rem;
  }
  /deep/.el-input__inner {
    @include borderSolid(1px, "op2MainColor");
  }
  .model-title {
    font-size: 0.16rem;
    font-weight: 300;
    line-height: 0.2rem;
    color: rgba(255, 255, 255, 0.8);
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
    padding: 0.3rem 0.2rem;
    color: #606266;
    font-size: 0.14rem;
    word-break: break-all;
  }
  /deep/.el-dialog__footer {
    padding: 0.1rem 0.2rem 0.2rem;
    text-align: right;
    box-sizing: border-box;
  }
  /deep/.el-button {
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
      margin-right: 0.1rem;
      width: 0.2rem;
    }
    .icon {
      @include fontColor("mainColor");
      margin-right: 0.16rem;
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
  /deep/.el-upload-list__item:hover {
    @include backgroundColor("op1MainColor");
  }
  /deep/.el-upload-list__item-name {
    @include fontColor("op8MainColor");
  }
  /deep/.el-progress {
    display: none;
  }
  .progress {
    margin-top: 0.16rem;
    display: block;
  }
  /deep/.el-button {
    font-size: 0.14rem;
    line-height: 0.1rem;
    background: none;
    margin-left: 0.1rem;
    @include fontColor("op6MainColor");
    @include borderSolid(1px, "op2MainColor");
  }
}
.submit_btn {
  @include backgroundColor("mainColor", important);
  &.el-button {
    color: #051a28 !important;
  }
}
</style>