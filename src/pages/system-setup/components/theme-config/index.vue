<template>
  <div class="main-container">
    <List :title="'单位列表'" :data="listData" @click="handleClick" />
    <div class="right-container">
      <div class="title">主题信息</div>
      <div class="themeContent">
        <div class="content">
          <div class="edit-container">
            <div class="input-container">
              <span>系统名称</span>
              <el-input
                v-model="systemTitle"
                placeholder="暂未设置标题"
              ></el-input>
            </div>
            <div class="upload-container">
              <span>系统logo</span>
              <el-upload
                ref="upload"
                drag
                name="multipartFile"
                list-type="picture"
                :headers="headers"
                :action="action"
                :file-list="fileList"
                :data="uploadInfo"
                :auto-upload="false"
                :multiple="false"
                :on-preview="handlePictureCardPreview"
                :on-change="handleChange"
                :on-success="handleSuccess"
              >
                <i class="el-icon-upload"></i>
                <div class="el-upload__text">
                  将图片拖到此处，或<em>点击上传</em>
                </div>
                <div class="el-upload__tip" slot="tip">
                  只能上传jpg/png文件，且不超过500kb
                </div>
              </el-upload>
              <div
                v-show="dialogVisible"
                class="img-wrapper"
                @click="dialogVisible = false"
              >
                <img :src="dialogImageUrl" alt="" />
              </div>
            </div>
            <div class="upload-container">
              <span>网页图标</span>
              <el-upload
                ref="faviconUpload"
                drag
                name="faviconFile"
                list-type="picture"
                :headers="headers"
                :action="action"
                :file-list="faviconFileList"
                :data="uploadInfo"
                :auto-upload="false"
                :multiple="false"
                :on-preview="handlePictureCardPreview"
                :on-change="handleChangeFaviconFile"
                :on-success="handleSuccess"
              >
                <i class="el-icon-upload"></i>
                <div class="el-upload__text">
                  将图片拖到此处，或<em>点击上传</em>
                </div>
                <div class="el-upload__tip" slot="tip">
                  只能上传ico/jpg/png文件，且不超过500kb
                </div>
              </el-upload>
              <div
                v-show="dialogVisible"
                class="img-wrapper"
                @click="dialogVisible = false"
              >
                <img :src="dialogImageUrl" alt="" />
              </div>
            </div>
          </div>
          <el-button size="small" @click="handleSave">保存</el-button>
        </div>
        <div class="selectImg">
          <span>主题设置</span>
          <div class="green">
            <el-radio v-model="theme" style="margin-bottom:.1rem" :label="0">电网绿</el-radio>
            <el-image
              style="width: 40%; height: auto;"
              :src="Green"
              :preview-src-list="GreenList"
            >
            </el-image>
          </div>
          <div class="blue">
            <el-radio v-model="theme" style="margin-bottom:.1rem" :label="1">科技蓝</el-radio>
            <el-image
              style="width: 40%; height: auto"
              :src="Blue"
              :preview-src-list="BlueList"
            >
            </el-image>
          </div>

        </div>
      </div>
    </div>
  </div>
</template>

<script>
import List from "../common/list.vue";
import Blue from "./img/blue.jpg";
import Green from "./img/green.jpg";
import { mapMutations } from "vuex";
export default {
  data() {
    return {
      Blue,
      Green,
      BlueList: [Blue],
      GreenList: [Green],
      dialogVisible: false,
      dialogImageUrl: "",
      unitId: null, //单位id
      listData: [], //单位列表
      baseUrl: `http://${this.wsBaseUrl}`,
      headers: {
        Authorization: sessionStorage.getItem("token"),
      },
      action: `${this.baseUrl}sysUnit/updateSysUnitTopic`,
      systemTitle: "无人机遥感网运营系统",
      uploadInfo: {},
      fileList: [],
      faviconFileList: [], // 图标文件列表
      currUrl: "",
      currFaviconUrl: "",
      theme: 0,
    };
  },
  components: {
    List,
  },
  created() {
    this.getUnit();
  },
  methods: {
    ...mapMutations(['setSystemTitle']),
    // 获取单位列表
    getUnit() {
      this.$post("/sysUnit/listSysUnitBy", {
        pageSize: 999,
        pageNo: 1,
      }).then((res) => {
        if (res.code == 20000) {
          let unitList = res.param.sysUnitEntityIPage.records;
          unitList.forEach((item) => {
            this.listData.push({
              id: item.id,
              name: item.name,
            });
          });
          this.unitId = this.listData[0].id;
          this.getTheme(this.unitId);
        } else {
          this.msgError(res.msg);
        }
      });
    },
    // 点击单位
    handleClick(id) {
      this.unitId = id;
      this.getTheme(id);
    },
    // 获取单位信息
    getTheme(id) {
      this.fileList = [];
      this.faviconFileList = [];
      this.$post("/sysUnit/getSysUnit", {
        id: id,
      }).then((res) => {
        const { title, iconUrl, theme, faviconUrl } = res.param.sysUnitEntity;
        this.theme = theme || 0
        this.currUrl = iconUrl ? this.baseUrl + iconUrl : "";
        this.currFaviconUrl = faviconUrl ? this.baseUrl + faviconUrl : "";
        this.fileList.push({
          name: iconUrl ? "点击预览logo" : "暂未上传logo",
          url: iconUrl ? this.baseUrl + iconUrl : "",
        });
        this.faviconFileList.push({
          name: faviconUrl ? "点击网页图标" : "暂未上传网页图标",
          url: faviconUrl ? this.baseUrl + faviconUrl : "",
        });
        this.systemTitle = title;
        if(id === Number(localStorage.getItem('id'))) {
          let saveTitle = (!title || title == "") ? '无人机遥感网运营系统' : title
          this.setSystemTitle(saveTitle)
          document.title = saveTitle
          localStorage.setItem("title", saveTitle);
          this.changeFavicon(this.currFaviconUrl)
          localStorage.setItem("iconUrl", this.currFaviconUrl);
        }
      });
    },
    // 设置html图标
    changeFavicon(iconUrl) {
      let $favicon = document.querySelector('link[rel="icon"]');
      if ($favicon !== null) {
        $favicon.href = iconUrl;
      } else {
        $favicon = document.createElement("link");
        $favicon.rel = "icon";
        $favicon.href = iconUrl;
        document.head.appendChild($favicon);
      }
    },
    // 图片预览
    handlePictureCardPreview(file) {
      if (!file.url) return;
      this.dialogImageUrl = file.url;
      this.dialogVisible = true;
    },
    // 文件列表改变
    handleChange(file, fileList) {
      fileList.splice(0, 1);
      this.fileList = fileList;
    },
    handleChangeFaviconFile(file, fileList) {
      fileList.splice(0, 1);
      this.faviconFileList = fileList;
    },
    // 保存图片修改
    handleSave() {
      let data =  new FormData()
      data.append('id', this.unitId);
      data.append('title', this.systemTitle);
      data.append('theme', this.theme)
      if(this.currFaviconUrl !== this.faviconFileList[0].url) {
        data.append('faviconFile', this.faviconFileList[0].raw)
      }
      if(this.currUrl !== this.fileList[0].url) {
        data.append('multipartFile', this.fileList[0].raw)
      }
      this.saveInfo(data);
    },
    // 未修改图片，只保存其他信息
    saveInfo(data) {
      this.$post("/sysUnit/updateSysUnitTopic", data, {
        "Content-Type": "multipart/form-data",
      }).then((res) => {
        res.code === 20000
          ? this.msgSuccess("修改成功！")
          : this.msgError(res.msg);
        this.getTheme(this.unitId);
      });
    },
    // 上传成功返回参数
    handleSuccess(res, file, fileList) {
      res.code === 20000
        ? this.msgSuccess("修改成功！")
        : this.msgError(res.msg);
      this.getTheme(this.unitId);
    },

    // 成功消息
    msgSuccess(msg) {
      this.$message({
        message: msg,
        type: "success",
        duration: 1000,
      });
    },
    // 警告消息
    msgWarning(msg) {
      this.$message({
        message: msg,
        type: "warning",
        duration: 1000,
      });
    },
    // 错误消息
    msgError(msg) {
      this.$message({
        message: msg,
        type: "error",
        duration: 1000,
      });
    },
  },
};
</script>

<style lang="scss" scoped>
.main-container {
  display: flex;
  font-size: 0.14rem;
  color: rgba(255, 255, 255, 0.8);
  height: 100%;
  .right-container {
    width: 100%;
    height: 100%;
    .title {
      height: 0.4rem;
      line-height: 0.4rem;
      padding-left: 0.16rem;
      @include borderSolidBottom(1px, "op2MainColor");
    }
    .themeContent{
      display: flex;
      width: 100%;
      height: calc(100% - 0.5rem);
      overflow-y: auto;
      .selectImg {
        width: 50%;
        margin-top: 0.1rem;
        display: flex;
        flex-direction: column;
        justify-content: space-around;
        padding: 0.2rem 0 0 10%;
        .green,.blue{
          display: flex;
          flex-direction: column;
        }
      }
    }
    .content {
      padding: 0.2rem 0 0 0.16rem;
      .el-button {
        margin: 0 0.16rem;
        font-size: 0.15rem;
        @include fontColor("mainColor");
        background-color: transparent;
      }
    }
    .default {
      height: 0.4rem;
    }
    .edit-container {
      margin-bottom: 0.16rem;
      span {
        line-height: 0.24rem;
      }
      .input-container {
        width: 4.8rem;
        padding: 0.16rem;
      }
      .upload-container {
        padding: 0.16rem;
      }
      .theme-container {
        padding: 0.16rem;
        .select {
          margin-top: 0.1rem;
        }
      }
      .img-wrapper {
        display: flex;
        position: fixed;
        top: 0;
        right: 0;
        bottom: 0;
        left: 0;
        overflow: auto;
        margin: 0;
        z-index: 10;
        background-color: rgba(0, 0, 0, 0.4);
        align-items: center;
        img {
          margin-left: auto;
          margin-right: auto;
        }
      }
    }
  }
}
/deep/.el-upload {
  .el-upload-dragger {
    width: 4.8rem;
    background: none;
    @include borderDashed(1px, "op6MainColor");
    .el-upload__text {
      color: rgba(255, 255, 255, 0.6);
    }
  }
}
/deep/ .el-upload__tip {
  margin-bottom: 0.1rem;
}
/deep/.el-upload-list {
  width: 4.8rem;
  height: 0.92rem;
  .el-upload-list__item {
    margin-top: 0;
    padding: 0.1rem 0.1rem 0.1rem 0.9rem;
    height: 0.92rem;
    background: none;
    @include borderSolid(1px, "op2MainColor");
    transition: none !important;
    .el-upload-list__item-thumbnail {
      width: 0.7rem;
      height: 0.7rem;
      margin-left: -0.8rem;
    }
    .el-upload-list__item-name {
      line-height: 0.7rem;
    }
    .el-upload-list__item-status-label {
      background: rgb(14, 207, 194);
      box-shadow: none;
    }
  }
}
/deep/.img-dialog {
  width: 4rem;
  height: 4rem;
  .el-dialog__header {
    border-bottom: none;
    background: none !important;
  }
  .el-dialog__body {
    background: none;
    img {
      margin: auto;
    }
  }
}
</style>
<style lang="scss">
.el-image-viewer__wrapper {
  z-index: 99999 !important;
}
</style>