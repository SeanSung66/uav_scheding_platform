<template>
  <el-dialog
    :visible.sync="dialogVisible"
    width="30%"
    class="model"
    :modal="false"
    >
    <span class="model-title" slot="title">上传矢量</span>
    <el-form ref="form">
      <el-form-item>
        <span class="title">上传文件</span>
        <el-upload
          class="upload-main"
          ref="upload"
          :multiple="false"
          :accept="'.kml'"
          :headers="headers"
          :action="uploadUrl"
          :on-success="handleSuccess"
          :on-change="handleChange"
          :file-list="fileList"
          :data="uploadInfo"
          :on-error="handleError"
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
        <div class="info-container">
          <div class="info-item">
            <span class="title">数据名</span>
            <el-input
              class="name-input"
              placeholder="请输入"
              v-model="uploadInfo.name"
            >
            </el-input>
          </div>
          <div v-if="showUnitList">
            <span class="title">单位</span>
            <el-select v-model="uploadInfo.unitId" placeholder="请选择单位">
              <el-option
                v-for="item in unitList"
                :key="item.id"
                :label="item.name"
                :value="item.id">
              </el-option>
            </el-select>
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
      <el-button type="primary" @click="onSubmit">确定上传</el-button>
    </div>
  </el-dialog>
</template>

<script>

export default {
  props: {
    uploadUrl: String,
    visible: Boolean,
    source: Number,
  },
  watch: {
    visible(val) {
      if (val) {
        this.dialogVisible = val
      }
    },
    dialogVisible(val) {
      if (!val) {
        this.$emit('handle-close-dialog', val)
        this.exitUpload();
      }
    },
  },
  data() {
    return {
      dialogVisible: false,
      headers: {
        Authorization: sessionStorage.getItem("token")
      },
      uploadInfo: {
        name: '',
        unitId: null,
        dataType: -1
      },
      fileList: [],
      loading: false,
      percentage: 0,
      progressColor:
        this.$store.state.themes === "blue"
          ? "rgba(28, 193, 255, 0.8)"
          : "rgba(17, 255, 241, 0.8)",
      showUnitList: false,
      unitList: [
        {
          name: '单位1',
          id: 0,
        },{
          name: '单位2',
          id: 1,
        }
      ]
    }
  },
  methods: {
    // 退出上传
    exitUpload() {
      this.uploadInfo = {
        name: '',
      },
      this.fileList = [];
      this.dialogVisible = false;
      if (this.loading) {
        this.$refs.upload.abort();
        this.loading = false;
      }
    },
    // 上传
    onSubmit() {
      if (!this.uploadInfo.name) {
        this.$message.error('请输入数据名');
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
    // 文件超出一个
    handleChange(file, fileList) {
      this.fileList = [fileList[fileList.length - 1]]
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
    handleSuccess(res) {
      this.loading = false;
      if (res.code == 20000) {
        this.$emit('onSuccess');
        this.$message.success("上传成功", 2000);
        this.exitUpload();
      } else {
        this.fileList = [];
        this.msgError(res.msg);
      }
    },
    // 上传
    handleError(err) {
      this.loading = false;
      this.$message.error("上传失败", 2000);
    },
    async getUnitList() {
      const { code, msg, param } = await this.$post('/sysUnit/listSysUnitBy');
      if (code == 20000) {
        const { records } = param.sysUnitEntityIPage;
        this.unitList = records.map(item => {
          return {
            name: item.name,
            id: item.id,
          }
        });
      }
    }
  },
  mounted() {
    if (localStorage.getItem('unit') == -1) {
      this.showUnitList = true,
      this.getUnitList()
    } else {
      this.showUnitList = false,
      this.uploadInfo.unitId = localStorage.getItem('unit')
    }

    this.uploadInfo.dataType = this.source;
  },
}
</script>

<style lang="scss" scoped>
.title {
  font-size: 0.14rem;
  color: #fff;
}
.upload-main {
  display: flex;
  /deep/.el-upload-list {
    max-width: 100%;
    margin-left: .16rem;
    overflow: hidden;
  }
}
.info-container {
  display: flex;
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
  width: 2.88rem;
  border-radius: 2px;
  height: 0.32rem;
}
</style>