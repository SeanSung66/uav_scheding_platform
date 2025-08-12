<template>
  <div class="upload-dialog">
    <el-dialog
      title="上传更新包"
      :visible="isShowUploadDialog"
      :modal="false"
      :close-on-click-modal="false"
      destroy-on-close
      @close="handleUploadDialogCancel"
    >
      <div class="upload">
        <span><span style="color: #f56c6c">*</span>上传文件</span>
        <el-upload
          class="upload-demo"
          ref="upload"
          action="/"
          accept=".apk"
          :file-list="fileList"
          :limit="1"
          :multiple="false"
          :auto-upload="true"
          :on-remove="handleUploadRemove"
          :http-request="addFileToFormData"
        >
          <el-button
            slot="trigger"
            type="primary"
          >选择</el-button>
          <div
            slot="tip"
            class="el-upload__tip"
          >
            只能上传apk文件，文件名不能包含’#‘特殊字符
          </div>
          <div
            style="color: #f56c6c"
            v-if="showErrorUploadFileMsg"
          >
            {{ showErrorUploadFileMsg }}
          </div>
        </el-upload>
        <div v-if="!!uploadPercentage">
          <el-progress
            :percentage="uploadPercentage"
            :color="progressColor"
          ></el-progress>
        </div>
      </div>
      <el-form
        ref="uploadForm"
        label-position="top"
        :model="form"
      >

        <el-form-item
          label="更新日志"
          prop="log"
          :label-width="formLabelWidth"
          :rules="{ required: true, message: '请输入更新日志', trigger: ['blur', 'change']  }"
        >
          <el-input
            v-model="form.log"
            type="textarea"
          ></el-input>
        </el-form-item>
      </el-form>
      <div
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="handleUploadDialogCancel">取 消</el-button>
        <el-button
          type="primary"
          :loading="isUploading"
          :disabled="isUploading"
          @click="handleUploadDialogConfirm"
        >{{ isUploading ? "上传中" : "确 定" }}</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  props: {
    isUpload: Boolean,
    isShowUploadDialog: Boolean,
    updateImageDate: Object
  },
  data() {
    return {
      form: {
        log: ""
      },
      timer: null,
      isUploading: false,
      formLabelWidth: "120px",
      fileList: [],
      uploadPercentage: 0,
      showErrorUploadFileMsg: "",
      progressColor: this.$store.state.themes == "blue" ? "#1CC1FF" : "#10FFF2"
    };
  },
  async created() {
    this.uploadFormData = new FormData();
  },
  watch: {
    isShowUploadDialog(nextValue) {
      if (!nextValue) {
        Object.keys(this.form).forEach(item => {
          this.form[item] = "";
          this.uploadFormData.delete(item);
        });
      }
    }
  },
  methods: {
    nameValidator(rule, value, callback) {
      if (!value) {
        callback(new Error("请输入内容"));
      } else if (value.includes("#")) {
        callback(new Error("请勿输入’#‘特殊字符"));
      } else {
        callback();
      }
    },
    handleUploadDialogCancel() {
      this.fileList = [];
      this.uploadFormData.delete("cpsApk");
      this.isUploading = false;
      this.uploadPercentage = 0;
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
      this.$emit("handle-upload-dialog-cancel");
    },
    handleUploadDialogConfirm() {
      if (!this.fileList.length && !this.isUpload) {
        this.showErrorUploadFileMsg = "请选择上传文件";
        return;
      }

      if (this.fileList.length) {
        const [{ name }] = this.fileList;
        if (name.includes("#")) {
          this.showErrorUploadFileMsg = "上传文件请勿包含’#‘特殊字符";
          return;
        }
      }

      this.$refs.uploadForm.validate(valid => {
        if (valid) {
          const { log } = this.form;
          const payload = {
            log
          };
          Object.keys(payload).forEach(item => {
            if (payload[item]) {
              this.uploadFormData.set(item, payload[item]);
            }
          });
          this.timer = setInterval(() => {
            if (this.uploadPercentage < 99) {
              this.uploadPercentage += 1;
            }
          }, 1000);
          this.uploadDialogConfirm(this.uploadFormData);
        } else {
          console.log("error submit!!");
          return false;
        }
      });
    },
    async uploadDialogConfirm(form) {
      try {
        this.isUploading = true;
        const { code, msg } = await this.$post(
          "/cps/apk/upload/cps/apk",
          form,
          {
            "Content-type": "multipart/form-data"
          }
        );

        if (code === 20000) {
          this.$message.success(msg);
          this.isUploading = false;
          this.uploadPercentage = 0;
          clearInterval(this.timer);
          this.timer = null;
          this.$emit("handle-upload-dialog-confirm", this.uploadFormData);
        } else {
          this.$message.error(msg);
        }
      } catch (e) {
        console.log(e);
        this.isUploading = false;
        this.$message.error("上传失败，请检查网络原因后重试");
      }
    },
    addFileToFormData(file) {
      this.showErrorUploadFileMsg = "";
      this.fileList = [{ name: file.file.name, file: file.file }];
      this.uploadFormData.append("cpsApk", file.file);
    },
    handleUploadRemove(file, fileList) {
      this.fileList = [];
      this.uploadFormData.delete("file");
    }
  }
};
</script>

<style lang='scss'>
.upload-dialog {
  .el-dialog {
    width: 6.4rem;
    .el-dialog__header {
      .el-dialog__title {
        color: #fff;
      }
      .el-dialog__headerbtn {
        top: 0.15rem;
      }
    }
    .el-dialog__body {
      padding-top: 0.24rem;
      color: #fff;
      .upload {
        margin-bottom: 0.15rem;
        .el-button {
          margin-top: 0.05rem;
          padding-top: 0.07rem;
          padding-bottom: 0.07rem;
          @include borderSolid(1px, "op2MainColor");
          background-color: transparent;
          @include fontColor("mainColor");
        }
        .el-upload__tip {
          color: #fff;
        }
      }
      .el-form-item {
        flex: 1;
        margin-right: 0.1rem;
        .el-form-item__label {
          line-height: 0.2rem;
          color: #fff;
        }
        .el-textarea__inner {
          @include borderSolid(1px, "op2MainColor");
          color: #fff;
          background-color: transparent;
        }
        .el-range-input {
          background-color: transparent;
          color: #fff;
        }
      }
    }
  }
}
</style>
