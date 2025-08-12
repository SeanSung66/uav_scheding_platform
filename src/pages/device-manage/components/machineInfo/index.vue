<template>
  <div class="container">
    <div v-if="!hasStationData" class="choose-item" @click="dialogVisible = true">
      <span>上传台账</span>
    </div>

    <div
      class="empty-tips"
      v-else
    >已存在台账</div>

    <!-- 上传台账弹框 -->
    <el-dialog
      :visible.sync="dialogVisible"
      :modal="false"
      v-loading="isuploading"
      width="30%"
      class="importModel"
      >
      <span class="model-title" slot="title">
        <i class="el-icon-upload icon"></i>
        <span>上传台账</span>
      </span>
      <div class="stopcenter">
        <el-upload
          class="upload-demo"
          ref="upload"
          :headers='headers'
          :action ='actions' 
          :on-change="handleChange"
          :file-list="fileList"
          :auto-upload="false"
        >
          <el-button slot="trigger" size="small" type="primary">选取文件</el-button>
          <div slot="tip" class="el-upload__tip">请先添加设备台账json，再添加设备点json</div>
        </el-upload>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancleUpload">取 消</el-button>
        <el-button type="primary" @click="submitUpload">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>

export default {
  props: {
    nestId: {
      type: Number
    },
    deviceName: {
      type: String,
      require: true
    },
    deviceInfo: {
      type: Array,
      require: true,
      default: function() {
        return [];
      }
    }
  },
  data() {
    return {
      role: localStorage.getItem("role"),
      isLink: true,
      hasStationData: false,
      dialogVisible: false,
      headers: {
        Authorization:sessionStorage.getItem('token')
      },
      fileList: [],
      actions: "/",
      isuploading: false
    };
  },
  mounted() {
    this.getDeviceList();
  },
  methods: {
    getDeviceList(){
        // console.log("this.nestDesc", this.nestDesc);
        this.$post(`/device/list/${this.nestId}`).then((res)=>{
            if(res.code == 20000) {
                if (res.param.list && res.param.list.length > 0) {
                  this.hasStationData = true;
                  return;
                }
            } else {
                this.$message.error(res.msg);
            }
        })
    },
    upload() {
      this.dialogVisible = true;
    },
    cancleUpload() {
      this.dialogVisible = false;
    },
    handleChange(file, fileList) {
      // console.log(file, fileList);
      this.fileList = fileList;
      let name = file.name;
      let stringlength = name.length;
      let type = file.name.substring(stringlength-4, stringlength);
      // let type1 = file.name.substring(stringlength-3, stringlength);
      if(type == 'json') {
        return false;
      }
      this.$message.error('台账格式不正确，目前仅支持json！');
      this.$refs.upload.clearFiles();
      this.fileList = [];
      return true;
    },
    async submitUpload() {
      // this.filelist,请求接口
      console.log("this.filelist", this.fileList);
      return;
      if (this.fileList.length >= 2) {
        try {
          let fd = new FormData();
          fd.append("nestId", this.nestId);
          fd.append("deviceJson", this.fileList[0].raw);
          fd.append("pointJson", this.fileList[1].raw);
          this.isuploading = true;
          const { code, msg } = await this.$post("/device/init/device", fd, {
            "Content-type": "multipart/form-data"
          });
          if (code === 20000) {
            this.$message.success("上传成功");
            this.getDeviceList();
            this.cancleUpload();
          } else {
            this.$message.error(msg);
          }
          this.isuploading = false;
        } catch(err) {
          this.isuploading = false;
          this.$message.error(err);
        }
      } else {
        this.$message.error("json台账文件少于2个");
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.boxStyle {
  margin-bottom: 0.2rem;
}
.container {
  color: white;
  // margin: 0.16rem;
  overflow: auto;
  &-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.16rem 0.16rem 0;
    &-left {
      display: flex;
      align-items: center;
      .name {
        font-size: 0.18rem;
      }
      .status {
        margin-left: 0.11rem;
        font-size: 0.14rem;
        color: rgba(255, 255, 255, 0.6);
      }
    }
    &-right {
      display: flex;
      align-items: center;
      // margin-left: 0.16rem;
      .el-button {
        width: 0.88rem;
        height: 0.32rem;
        line-height: 0.32rem;
        background: none;
        padding: 0;
        margin-left: 0.16rem;
        font-size: 0.14rem;
        @include fontColor("mainColor");
        @include borderSolid(1px, "op2MainColor");
      }
    }
  }
  &-content {
    margin-top: 0.16rem;
  }

  .empty-tips {
    text-align: center;
    font-size: 0.2rem;
    @include fontColor("mainColor");
  }

  .choose-item {
    cursor: pointer;
    width: 1.40rem;
    height: 0.32rem;
    margin: .2rem;
    @include borderSolid(1px, "op2MainColor");
    opacity: 1;
    border-radius: 4px;
    align-items: center;
    display: flex;
    span {
      margin: 0 auto;
      height: 0.19rem;
      font-size: 0.14rem;
      font-weight: 400;
      line-height: 0.19rem;
      @include fontColor("mainColor");
    }
  }
  .choose-item:hover {
    @include borderSolid(1px, "mainColor");
    @include backgroundColor("op1MainColor")
  }

  //航线上传弹框
  .importModel {
    margin-top: 20vh !important;
    /deep/.el-dialog__header {
      padding: 0.1rem 0.2rem 0.1rem;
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
      .el-button:last-child {
        @include backgroundColor("op8MainColor");
      }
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
      @include backgroundColor("op1MainColor")
    }
    /deep/.el-upload-list__item-name {
      @include fontColor("op8MainColor");
    }
  }
}
</style>