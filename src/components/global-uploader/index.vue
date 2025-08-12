<template>
  <div
    v-show="isShowGlobalUploader"
    class="global-uploader"
    ref="upload"
    id="GlobalUploader"
  >
    <div class="global-uploader-title">
      <span>正在上传({{ uploadedNum }}/{{ uploaderList.length }})</span>
      <div class="global-uploader-title-icon">
        <i
          v-if="!isZoomInOrOut"
          class="guti_zoom_in"
          @click="handleZoomInOrOut"
        />
        <i
          v-else
          class="guti_zoom_out"
          @click="handleZoomInOrOut"
        />
        <i
          class="el-icon-close"
          @click="handleUploaderFileCancel"
        />
      </div>
    </div>
    <div
      class="global-uploader-content"
      v-show="!this.isZoomInOrOut"
    >
      <ul class="global-uploader-content-info">
        <li
          class="guci-item"
          v-for="(item, i) in uploaderList"
          :key="i"
          :style="{
            color: item.isError && '#f80000'
          }"
        >
          <div class="guci-item_name">
            <img
              src="./imgs/doc.png"
              alt=""
            />
            <span
              class="guci-item_name_sytle"
              :title="item.uploaderFile.name"
            >{{
                            item.uploaderFile.name
                        }}</span>
          </div>
          <div class="guci-item_size">
            <span v-if="!item.isCheckMd5">
              {{
                                (item.uploaderFile.size / 1024 / 1024).toFixed(
                                    2
                                )
                            }}
              MB
            </span>
            <span v-else>文件校验中</span>
          </div>
          <div
            v-if="!item.isError"
            class="guci-item_progress"
          >
            <el-progress
              v-if="!item.isCheckMd5"
              :percentage="handleGetPercentage(item)"
              :color="progressColor"
            ></el-progress>
            <el-progress
              v-else
              :percentage="item.hashProgress"
              :color="progressColor"
            ></el-progress>
            <span
              v-if="!item.isPass && !item.isCheckMd5"
              class="guci-item_progress_tips"
            >({{
                                (
                                    item.uploaderFile.currentSpeed /
                                    1024 /
                                    1024
                                ).toFixed(1)
                            }}
              MB/s)</span>
          </div>
          <div
            v-else
            class="guci-item_progress"
          >
            <span style="display: inline-block; width: 1.28rem; text-align: center">上传失败</span>
          </div>
          <i
            v-if="!item.isCompleted"
            class="el-icon-close"
            @click="handleRemoveCurFile(item, i)"
          />
        </li>
      </ul>
    </div>

    <label
      ref="uploadNode"
      class="visibility:hidden;"
    ></label>
    <label
      ref="uploadFolderNode"
      class="visibility:hidden;"
    ></label>
  </div>
</template>

<script>
import Uploader from "simple-uploader.js";
import SparkMD5 from "spark-md5";
import { mapState, mapMutations, mapGetters } from "vuex";
export default {
  name: "globale-uploader",
  data() {
    return {
      globalFileIndex: 0,
      filetype: 0,
      isZoomInOrOut: false,
      uploadSpeed: 0,
      uploadPercentage: 0,
      uploader: null,
      uploaderList: [],
      uploadIdentifyList: [],
      MyfileName: "",
      isShowGlobalUploader: false,
      progressColor: this.$store.state.themes == "blue" ? "#1CC1FF" : "#10FFF2"
    };
  },
  computed: {
    ...mapState([
      // "isShowGlobalUploader",
      "hasPhotoUploadMode",
      "hasPhotoUploadFolderMode",
      "globalFile",
      "globalFiles",
      "fileInfo"
    ]),
    uploadedNum: function() {
      const uploadedLength =
        this.uploaderList.length &&
        this.uploaderList.filter(item => item.isPass).length;
      return uploadedLength || 0;
    },
    fileInfoComputed() {
      return this.globalFile || this.fileInfo;
    }
  },
  watch: {
    globalFile(nextValue) {
      if (nextValue) {
        this.set_overall_isuploading(true);
        const { file, type } = nextValue;
        this.filetype = type;
        this.uploader.addFile(file);
      }
    },
    hasPhotoUploadMode() {
      this.uploader.assignBrowse(this.$refs.uploadNode, false, false, {
        accept: "image/*"
      });
      this.$refs.uploadNode.click();
    },
    hasPhotoUploadFolderMode() {
      this.uploader.assignBrowse(this.$refs.uploadFolderNode, true, false);
      this.$refs.uploadFolderNode.click();
    }
  },
  created() {
    this.uploader = new Uploader({
      target: `${this.baseUrl}part/upload/file/upload`,
      chunkSize: 2 * 1024 * 1024,
      fileParameterName: "chunkFile",
      testChunks: false,
      testMethod: "POST",
      uploadMethod: "POST",
      simultaneousUploads: 4,
      maxChunkRetries: 3,
      allowDuplicateUploads: true,
      headers: {
        token: sessionStorage.getItem("token")
      }
    });

    this.uploader.on("fileAdded", this.handleFileAdded);
    this.uploader.on("fileSuccess", this.handleFileSuccess);
    this.uploader.on("fileComplete", this.handleFileComplete);
  },
  methods: {
    ...mapMutations([
      "removeFile",
      "removeAllFile",
      "hideGlobalUploader",
      "setPcDataUploadComplete",
      "setOrhDataUploadComplete",
      "setTiltDataUploadComplete",
      "setVideoUploadComplate",
      "setnow_upload_fileid",
      "set_overall_isuploading",
      "setUploadCompleted",
      "changePhotoUploadMode",
      "changePhotoUploadFolderMode"
    ]),
    handleZoomInOrOut() {
      this.isZoomInOrOut = !this.isZoomInOrOut;
      if (!this.isZoomInOrOut) {
        document.getElementById("GlobalUploader").style.width = "6.4rem";
        document.getElementById("GlobalUploader").style.height = "4.4rem";
      } else {
        document.getElementById("GlobalUploader").style.width = "4.4rem";
        document.getElementById("GlobalUploader").style.height = "0.4rem";
      }
    },
    handleGetPercentage(fileItem) {
      if (fileItem.isPass) {
        return 100;
      } else {
        return fileItem.uploaderFile.progress()
          ? Number((fileItem.uploaderFile.progress() * 100).toFixed(1))
          : 0;
      }
    },
    handleUploaderFileCancel() {
      const checkUploadListIsPass = this.uploaderList.filter(
        item => !item.isPass
      ).length;
      if (checkUploadListIsPass) {
        this.$confirm("此操作将中止所有文件上传, 是否继续?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
          .then(() => {
            this.cancelUploader();
            this.$message({
              type: "success",
              message: "中止所有任务成功!"
            });
          })
          .catch(() => {
            console.log("取消删除");
          });
      } else {
        this.cancelUploader();
      }
    },
    cancelUploader() {
      this.uploader.cancel();
      this.uploaderList = [];
      this.uploader.off("fileAdded", () => {
        console.log("解除");
      });
      // this.uploader.off("fileSuccess");
      // this.uploader = null;
      // this.hideGlobalUploader();
      this.isShowGlobalUploader = false;
      this.isZoomInOrOut = false;
      this.set_overall_isuploading(false);
      document.getElementById("GlobalUploader").style.width = "6.4rem";
      document.getElementById("GlobalUploader").style.height = "4.4rem";
    },
    handleRemoveCurFile(curFile, i) {
      this.$confirm("此操作将中止该文件上传, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          curFile.uploaderFile.cancel();

          this.uploaderList = this.uploaderList.filter(
            (item, index) => index !== i
          );
          this.$message({
            type: "success",
            message: "中止该任务成功!"
          });
          this.set_overall_isuploading(false);
        })
        .catch(() => {
          console.log("取消删除");
        });
    },
    handleUploadList(file) {
      this.uploaderList.push({
        ...this.fileInfoComputed,
        totalSize: file.size,
        uploaderFile: file,
        isCompleted: false,
        isCheckMd5: true,
        fileName: file.name,
        name:
          this.fileInfoComputed.type == 1
            ? this.fileInfoComputed.name
            : file.name,
        file: file
      });
    },
    handleFileAdded(file) {
      this.isShowGlobalUploader = true;
      if (this.fileInfoComputed.type === 0) {
        if (file.fileType.includes("image")) {
          this.handleUploadList(file);
          this.computeMD5(file);
        }
      } else {
        this.handleUploadList(file);
        this.computeMD5(file);
      }
    },
    async handleFileSuccess(rootFile, file) {
      console.log('file: ', file);
        console.log('this.uploaderList: ', this.uploaderList);
      // console.log(rootFile, file, "SUCCESS");
      const uploadFile = this.uploaderList.find(
        item => (item.identifier === file.uniqueIdentifier && item.fileName === file.name)
      );

      console.log('uploadFile: ', uploadFile);
      await this.mergeFile(uploadFile);
      this.passUploadListFile(uploadFile.file.uniqueIdentifier);
    },
    async handleFileComplete(file) {
      // if (file.isFolder) {
      //   const fileList = file.fileList;
      //   const sameIdentifierFile = this.uploaderList.filter(item =>
      //     fileList
      //       .map(originFile => originFile.uniqueIdentifier)
      //       .includes(item.identifier)
      //   );
      //   sameIdentifierFile.forEach(async item => {
      //     await this.mergeFile(item);
      //     this.passUploadListFile(item.file.uniqueIdentifier);
      //   });
      // } else {
      //   const uploadFile = this.uploaderList.find(
      //     item => item.identifier === file.uniqueIdentifier
      //   );

      //   await this.mergeFile(uploadFile);
      //   this.passUploadListFile(uploadFile.file.uniqueIdentifier);
      // }
    },
    async checkIdentifier(md5, file) {
      const { code, param, msg } = await this.$get(
        `/part/upload/file/check?identifier=${md5}`
      );
      if (code === 20000) {
        const PASS = 1; // 秒传
        const MULTI = 2; // 断点续传
        const UPLOAD = 3; // 全部上传
        const { result, list } = param;

        if (result === PASS) {
          console.log('sdssd,: ', this.fileInfoComputed.type == 1
            ? this.fileInfoComputed.name
            : file.name,);
          await this.mergeFile({
            ...this.fileInfoComputed,
            name:
              this.fileInfoComputed.type == 1
                ? this.fileInfoComputed.name
                : file.name,
            fileName: file.name,
            totalSize: file.size,
            identifier: md5
          });
          this.passUploadListFile(md5);
          return;
        }

        if (result === MULTI && list.length) {
          file.chunks = file.chunks.filter(
            item => !list.includes(item.offset + 1)
          );
          if (!file.chunks.length) {
            console.log('ssss,: ', this.fileInfoComputed.type == 1
                  ? this.fileInfoComputed.name
                  : file.name);
            await this.mergeFile({
              ...this.fileInfoComputed,
              name:
                this.fileInfoComputed.type == 1
                  ? this.fileInfoComputed.name
                  : file.name,
              fileName: file.name,
              totalSize: file.size,
              identifier: md5
            });
            this.passUploadListFile(md5);
          } else {
            file.pause();
            this.computeMD5Success(md5, file);
          }
        }
        if (result === UPLOAD) {
          this.computeMD5Success(md5, file);
        }
      } else {
        this.$message.error(msg);
      }
    },
    async mergeFile({
      name,
      lng,
      lat,
      unitId,
      region,
      fileName,
      recordTime,
      tagId,
      identifier,
      type,
      uuid,
      taskId,
      missionId,
      missionRecordsId,
      srtId,
      pollutionType
    }) {
      try {
        const { code, param, msg } = await this.$post(
          "/part/upload/file/merge/file",
          {
            taskId,
            log: lng,
            lat: lat,
            name,
            unitId,
            // regionId: Number(region),
            regionId: region,
            tagId,
            fileName, //: this.globalFile.file.name,
            recordTime,
            identifier,
            type: type, //2为正射，3为点云，4为倾斜
            uuid,
            missionId,
            missionRecordsId,
            srtId,
            pollutionType,  // 8污染网络需要用
          },
          { "content-type": "application/json" }
        );

        if (code === 20000) {
          this.setnow_upload_fileid(param.id);

          this.$notify.success({
            title: "文件上传成功",
            message: `${fileName}`
          });

          for (let i = 0; i < this.uploaderList.length; i++) {
            if (this.uploaderList[i].identifier === identifier) {
              this.uploaderList[i].isCompleted = true;
              this.uploaderList[i].isUploaded = true;
            }
          }

          if (this.uploaderList.every(item => item.isUploaded)) {
            this.setUploadCompleted();
          }

          // if (type !== 6) {
          //   this.hideGlobalUploader();
          // }
          if (type == 2) {
            this.setOrhDataUploadComplete(true);
          } else if (type == 3) {
            this.setPcDataUploadComplete(true);
          } else if (type == 4) {
            this.setTiltDataUploadComplete(true);
          }
          //  else if (type == 5 || type == 6) {
          //   this.setVideoUploadComplate(true);
          // }
        } else {
          for (let i = 0; i < this.uploaderList.length; i++) {
            if (this.uploaderList[i].identifier === identifier) {
              this.uploaderList[i].isError = true;
            }
          }
          this.set_overall_isuploading(false);
          this.$notify.error({
            title: "文件上传失败",
            message: `${fileName} ${msg}`
          });
        }
      } catch (err) {
        for (let i = 0; i < this.uploaderList.length; i++) {
          if (this.uploaderList[i].identifier === identifier) {
            this.uploaderList[i].isError = true;
          }
        }
        this.$notify.error({
          title: "文件上传失败",
          message: `${fileName} ${err}`
        });
      }
    },
    passUploadListFile(md5) {
      this.uploaderList = this.uploaderList.map(item => {
        return {
          ...item,
          isPass: item.isPass || md5 === item.identifier
        };
      });
    },
    async computeMD5(file) {
      file.pause();
      const fileChunks = this.createFileChunks(file.file);
      const md5 = await this.calculateHashIdle(fileChunks, file);
      this.uploaderList = this.uploaderList.map(item => {
        let identifier =
          item.identifier ||
          (item.uploaderFile.uniqueIdentifier === file.uniqueIdentifier
            ? md5
            : null);
        return {
          ...item,
          identifier
        };
      });
      this.checkIdentifier(md5, file);
    },
    computeMD5Success(md5, file) {
      this.uploader.opts.headers.token = sessionStorage.getItem("token");
      // 将自定义参数直接加载uploader实例的opts上
      Object.assign(this.uploader.opts, {
        query: {
          tagId: this.fileInfoComputed.tagId,
          unitId: this.fileInfoComputed.unitId,
          type: this.fileInfoComputed.type
        }
      });
      file.uniqueIdentifier = md5;
      file.resume();
    },
    createFileChunks(file) {
      const chunkSize = 2 * 1024 * 1024;
      const fileChunkList = [];
      let cur = 0;
      while (cur < file.size) {
        fileChunkList.push({ file: file.slice(cur, cur + chunkSize) });
        cur += chunkSize;
      }
      return fileChunkList;
    },
    async calculateHashIdle(chunks, file) {
      return new Promise(resolve => {
        const spark = new SparkMD5.ArrayBuffer();
        let count = 0;
        const appendToSpark = async file => {
          return new Promise(resolve => {
            const reader = new FileReader();
            reader.readAsArrayBuffer(file);
            reader.onload = e => {
              spark.append(e.target.result);
              resolve();
            };
          });
        };
        const workLoop = async deadline => {
          while (count < chunks.length && deadline.timeRemaining() > 1) {
            await appendToSpark(chunks[count].file);
            count++;
            if (count < chunks.length) {
              let hashProgress = Number(
                ((100 * count) / chunks.length).toFixed(1)
              );
              this.uploaderList = this.uploaderList.map(item => ({
                ...item,
                hashProgress:
                  item.uploaderFile.uniqueIdentifier === file.uniqueIdentifier
                    ? hashProgress
                    : item.hashProgress
              }));
            } else {
              this.uploaderList = this.uploaderList.map(item => ({
                ...item,
                isCheckMd5:
                  item.uploaderFile.uniqueIdentifier === file.uniqueIdentifier
                    ? false
                    : item.isCheckMd5
              }));
              resolve(spark.end());
            }
          }
          window.requestIdleCallback(workLoop);
        };
        window.requestIdleCallback(workLoop);
      });
    }
  }
};
</script>

<style lang="scss" scoped>
$marginOrPaddingWidth: 0.16rem;
.global-uploader {
  position: absolute;
  bottom: 0.15rem;
  right: 0.3rem;
  width: 6.4rem;
  height: 4rem;
  @include borderSolid(1px, "op2MainColor");
  border-radius: 4px;
  background-color: #051a28;
  transition: width 0.6s, height 0.6s;
  color: #fff;
  z-index: 999999999999;
  &-title {
    transition: transform 0.2s;
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 0.4rem;
    padding: 0 $marginOrPaddingWidth;
    @include borderSolidBottom(1px, "op2MainColor");
    &-icon {
      display: flex;
      align-items: center;
      .guti_zoom_in,
      .guti_zoom_out,
      .el-icon-close {
        transition: transform 0.2s;
        font-size: 0.18rem;
        @include fontColor("op8MainColor");
        cursor: pointer;
        &:hover {
          transform: translate(0, 2px);
          @include fontColor("mainColor");
        }
      }
      .guti_zoom_in,
      .guti_zoom_out {
        display: inline-block;
        margin-right: $marginOrPaddingWidth;
      }
      .guti_zoom_in {
        width: 12px;
        &::before {
          content: " ";
          display: inline-block;
          width: 12px;
          height: 2px;
          vertical-align: middle;
          @include backgroundColor("op8MainColor");
        }
      }
      .guti_zoom_out {
        width: 12px;
        height: 12px;
        @include borderSolid(1px, "op8MainColor");
        border-radius: 1px;
      }
    }
  }
  &-content {
    height: 3.6rem;
    overflow: auto;
    &-info {
      line-height: 0.56rem;
      .guci-item {
        display: flex;
        // justify-content: space-between;
        align-items: center;
        padding: 0 $marginOrPaddingWidth;
        @include borderSolidBottom(1px, "op2MainColor");
        &_name {
          // flex: 1;
          display: flex;
          align-items: center;
          > img {
            width: $marginOrPaddingWidth;
            height: $marginOrPaddingWidth;
            vertical-align: middle;
          }
          &_sytle {
            display: inline-block;
            width: 1.2rem;
            overflow: hidden;
            margin: 0 0 0 0.02rem;
            white-space: nowrap;
            text-overflow: ellipsis;
          }
        }
        &_size {
          // flex: 0.8;
          display: inline-block;
          width: 1.2rem;
          margin-left: 0.05rem;
        }
        &_progress {
          flex: 1.2;
          width: 2rem;
          display: flex;
          align-self: center;
          /deep/.el-progress {
            width: 1.88rem;
            line-height: 0.54rem;
            .el-progress__text {
              color: #fff;
            }
          }

          //   &_tips {
          //   }
        }
        .el-icon-close {
          transition: transform 0.2s;
          font-size: 0.18rem;
          @include fontColor("op8MainColor");
          cursor: pointer;
          &:hover {
            transform: translate(0, 2px);
            @include fontColor("mainColor");
          }
        }
      }
    }
  }
}
.global-uploader-zoom {
  transform: translate(0, calc(100% - 0.4rem));
}
</style>