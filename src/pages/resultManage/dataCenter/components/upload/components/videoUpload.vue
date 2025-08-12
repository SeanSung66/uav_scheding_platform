<template>
  <el-dialog
    :visible.sync="dialogVisible"
    width="30%"
    class="model"
    :modal="false"
  >
    <span
      class="model-title"
      slot="title"
    >{{haveVideo ? '上传视频' : '上传轨迹'}}</span>
    <el-form ref="form">
      <el-form-item>
        <div class="upload-container">
          <div
            v-if="haveVideo"
            class="upload-item"
          >
            <span class="title">
              <span class="required">*</span>
              <span>视频文件</span>
            </span>
            <el-upload
              class="upload-main"
              ref="viodeoUpload"
              :multiple="false"
              :accept="'.mp4'"
              :headers="headers"
              :action="videoUploadUrl"
              :on-success="handleVideoSuccess"
              :on-change="handleVideoChange"
              :on-remove="handleVideoRemove"
              :file-list="videoFileList"
              :on-error="handleVideoError"
              :auto-upload="false"
              :on-progress="beforeAvatarUpload"
            >
              <el-button
                class="file-choose"
                slot="trigger"
                size="small"
                type="primary"
              >选择</el-button>
            </el-upload>
          </div>
          <div class="upload-item">
            <span class="title">
              <span
                v-if="!this.haveVideo"
                class="required"
              >*</span>
              <span>轨迹文件</span>
              <el-checkbox
                v-model="isExtractSrt"
                class="isExtractSrt"
                v-if="this.haveVideo"
              >自动提取轨迹</el-checkbox>
            </span>
            <el-upload
              class="upload-main"
              ref="srtUpload"
              name="multipartFile"
              v-if="!isExtractSrt"
              :multiple="false"
              :accept="'.srt'"
              :headers="headers"
              :action="srtUploadUrl"
              :data="srtUploadData"
              :on-change="handleSrtChange"
              :on-remove="handleSrtRemove"
              :file-list="srtFileList"
              :on-error="handleSrtError"
              :auto-upload="false"
            >
              <!-- :on-success="handleSrtSuccess" -->
              <el-button
                class="file-choose"
                slot="trigger"
                size="small"
                type="primary"
              >选择</el-button>
            </el-upload>
          </div>

        </div>

        <!-- <span v-if="haveVideo" class="title">任务分组</span>
        <el-select v-if="haveVideo" v-model="taskId" placeholder="请选择分组">
          <el-option
            v-for="item in taskList"
            :key="item.id"
            :label="item.name"
            :value="item.id">
          </el-option>
        </el-select> -->

        <!-- <div v-if="haveVideo" class="date-container">
          <div class="date-item">
            <span>日期</span>
            <el-date-picker
              v-model="date"
              type="date"
              placeholder="请选择日期">
            </el-date-picker>
          </div>
          <div class="date-item">
            <span>时间</span>
            <el-time-picker
              v-model="time"
              placeholder="请选择时间">
            </el-time-picker>
          </div>
        </div> -->

        <!-- <el-progress
          v-if="loading"
          class="progress"
          :percentage="percentage"
          :color="progressColor"
        ></el-progress> -->
      </el-form-item>
    </el-form>
    <div
      class="btn_container"
      slot="footer"
    >
      <el-button @click="exitUpload">取消</el-button>
      <el-button
        type="primary"
        @click="onSrtSubmit"
      >确定上传</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { mapState, mapMutations } from "vuex";

export default {
  props: {
    visible: Boolean,
    haveVideo: Boolean,
    currentMissionRecord: {
      type: Object,
      default: function() {
        return {};
      }
    },
    videoData: {
      type: Object,
      default: function() {
        return {};
      }
    }
  },
  computed: {
    ...mapState(["srtId"])
  },
  watch: {
    visible(val) {
      if (val) {
        this.dialogVisible = val;
      } else {
        this.isExtractSrt = false;
      }
    },
    dialogVisible(val) {
      if (!val) {
        this.$emit("handle-close-videoUpload", val);
        this.exitUpload();
      }
    },
    videoSrtData(val) {
      if (JSON.stringify(val) !== "{}") {
        // console.log(val);
        this.srtUploadData = {
          vedioId: val.id
        };
      } else {
        this.srtUploadData = null;
      }
    },
    srtId(val) {
      if (val) {
        this.$emit("handle-srt-success");
        if (this.haveVideo) {
          this.onVideoSubmit();
        } else {
          this.exitUpload();
        }
      }
    }
  },
  data() {
    return {
      dialogVisible: false,
      headers: {
        Authorization: sessionStorage.getItem("token")
      },
      videoUploadUrl: "",
      srtUploadUrl: `${this.baseUrl}part/upload/file/uploadSrt`,
      videoFileList: [],
      srtFileList: [],
      loading: false,
      percentage: 0,
      progressColor:
        this.$store.state.themes === "blue"
          ? "rgba(28, 193, 255, 0.8)"
          : "rgba(17, 255, 241, 0.8)",
      taskId: null,
      date: null,
      time: null,
      isUpload: false,
      // srtId: null,
      srtUploadData: null,
      isExtractSrt: !this.haveVideo ? true : false // 是否自动提取轨迹
    };
  },
  methods: {
    ...mapMutations(["setSrtUploadCompleted"]),
    reset() {
      this.dialogVisible = false;
      this.videoFileList = [];
      this.srtFileList = [];
      this.srtUploadData = null;
      // this.srtId = null;
      this.setSrtUploadCompleted(null);
    },
    // 退出上传
    exitUpload() {
      this.reset();
      if (this.loading) {
        this.$refs.srtUpload.abort();
        this.loading = false;
      }
    },
    // 上传
    onVideoSubmit() {
      let uploadFormData = new FormData();
      // let name = this.currentMissionRecord.name + ' ' + moment(this.videoFileList[0].raw.lastModifiedDate).format("YYYY-MM-DD HH:mm:ss");
      let name =
        this.currentMissionRecord.name +
        " " +
        this.currentMissionRecord.createTime;

      uploadFormData.append("file", this.videoFileList[0].raw);
      uploadFormData.set("isExtractSrt", this.isExtractSrt);
      uploadFormData.set("srtId", this.srtId);
      uploadFormData.set("name", name);

      this.$emit("handle-upload-dialog-confirm", uploadFormData);
      this.reset();
    },
    onSrtSubmit() {
      if (this.haveVideo && !this.videoFileList.length) {
        this.$message({
          type: "error",
          message: "请选择视频文件"
        });
        return false;
      }
      if (!this.srtFileList.length && !this.haveVideo) {
        this.$message({
          type: "error",
          message: "请选择轨迹文件"
        });
        return false;
      }
      // if (!this.taskId) {
      //   this.$message.error('请选择分组');
      //   return false;
      // }
      if (this.srtFileList.length) {
        let srtFile = this.srtFileList[0].raw;
        this.$emit("handle-upload-srt", srtFile);
        // 更改成globalUpload上传
        // this.$refs.srtUpload.submit();
      } else if (!this.srtFileList.length) {
        this.onVideoSubmit();
      }
    },
    // 文件超出一个
    handleVideoChange(file, videoFileList) {
      this.videoFileList = [videoFileList[videoFileList.length - 1]];
    },
    handleSrtChange(file, srtFileList) {
      this.srtFileList = [srtFileList[srtFileList.length - 1]];
    },
    // 文件移除
    handleVideoRemove() {
      this.videoFileList = [];
    },
    handleSrtRemove() {
      this.srtFileList = [];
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
    handleVideoSuccess(res) {
      this.loading = false;
      if (res.code == 20000) {
        this.$message.success("上传成功", 2000);
        this.exitUpload();
      } else {
        this.videoFileList = [];
        this.srtFileList = [];
        // this.msgError(res.msg);
      }
    },
    // handleSrtSuccess(res) {
    //   if (res.code == 20000) {
    //     this.$emit("handle-srt-success");
    //     this.$notify.success({
    //       title: "文件上传成功",
    //       message: `${this.srtFileList[0].raw.name}`
    //     });
    //     if (this.haveVideo) {
    //       this.srtId = res.param.id;
    //       this.onVideoSubmit();
    //     } else {
    //       // this.reset();
    //       this.exitUpload();
    //     }
    //   } else {
    //     // this.msgError(res.msg);
    //   }
    // },
    // 上传
    handleVideoError() {
      this.loading = false;
      this.$message.error("上传失败", 2000);
    },
    handleSrtError() {
      // this.$message.error("上传失败", 2000);
      this.$notify.error({
        title: "文件上传失败",
        message: `${this.srtFileList[0].raw.fileName}`
      });
    }
  }
};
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
    .isExtractSrt {
      margin-left: 0.5rem;
      /deep/ .el-checkbox__label {
        @include fontColor("mainColor");
      }
      /deep/ .el-checkbox__input .el-checkbox__inner {
        @include borderColor("mainColor");
        background: none;
        &::after {
          @include borderColor("mainColor");
        }
      }
    }
    .upload-main {
      display: flex;
      .file-choose {
        // width: 0.6rem;
        // height: 0.32rem;
        border-radius: 4px;
        background: transparent;
        @include borderSolid(1px, "op6MainColor");
        @include fontColor("mainColor");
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
.date-container {
  width: 100%;
  display: flex;
  justify-content: space-between;
  .date-item {
    display: flex;
    flex-direction: column;
    // width: 50%;
    width: calc(50% - 0.08rem);
    color: #fff;
    /deep/.el-date-editor.el-input,
    .el-date-editor.el-input__inner {
      width: 100%;
      .el-input__prefix,
      .el-input__suffix {
        color: #1cc1ff;
      }
      .el-input__inner {
        font-weight: 300;
        color: #fff;
      }
    }
  }
}
/deep/.el-dialog {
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