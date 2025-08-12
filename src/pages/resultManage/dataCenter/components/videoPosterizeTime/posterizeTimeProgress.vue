<template>
  <div
    v-show="isShowPosterizeTimeProgress"
    class="posterizeTimeProgress"
    :class="{two_uploader: isShowGlobalUploader}"
    ref="upload"
    id="PosterizeTimeProgress"
  >
    <div class="posterizeTimeProgress-title">
      <span>视频抽帧({{ uploadedNum }}/{{ posterizeList.length }})</span>
      <div class="posterizeTimeProgress-title-icon">
        <i
          v-if="!isZoomInOrOut"
          class="guti_zoom_in"
          @click="handleZoomInOrOut()"
        />
        <i
          v-else
          class="guti_zoom_out"
          @click="handleZoomInOrOut()"
        />
        <i
          class="el-icon-close"
          @click="handleRemoveAllFile(true)"
        />
      </div>
    </div>
    <div
      class="posterizeTimeProgress-content"
      v-show="!this.isZoomInOrOut"
    >
      <ul class="posterizeTimeProgress-content-info" v-for="(item, index) in posterizeList" :key="index">
        <li
          class="guci-item"
        >
          <div class="guci-item_name">
            <i class="el-icon-video-camera icon"></i>
            <span class="guci-item_name_style" :title="item.videoName">{{item.videoName || '视频名称'}}</span>
          </div>
          <template v-if="item.state == 0">
            <div class="guci-item_progress">
              <el-progress
                :percentage="parseInt(item.count/item.totalCount*100)"
                :color="progressColor"
              ></el-progress>
              <!-- <el-progress
                :percentage="handleGetPercentage(item)"
                :color="progressColor"
              ></el-progress> -->
              <span
                class="guci-item_progress_tips"
              > ({{item.count}}/{{item.totalCount}})</span>
            </div>
            <i v-if="item.state == 0"
              class="el-icon-close"
              @click="handleRemoveAllFile(false, item, index)"
            />
          </template>
          <template v-if="item.state == 1">
            <div class="guci-item_progress">
              <i class="el-icon-circle-check icon"></i>
              <span
                class="guci-item_progress_tips"
              >抽帧完成 ({{item.count}}/{{item.totalCount}})</span>
            </div>
            <!-- <span class="checkLook">
              查看
              <i class="el-icon-arrow-right icon"/>
            </span> -->
          </template>
          <template v-if="item.state == 2">
            <div class="guci-item_progress">
              <i class="el-icon-circle-close icon cancel"></i>
              <span
                class="guci-item_progress_tips"
              >已取消</span>
            </div>
          </template>
        </li>
        <!-- <li
          class="guci-item"
          v-for="(item, i) in posterizeList"
          :key="i"
        >
          <div class="guci-item_name">
            <i class="el-icon-video-camera icon"></i>
            <span class="guci-item_name_style">{{ item.uploaderFile.name }}</span>
          </div>
          <div class="guci-item_size">
            <span v-if="!item.isCheckMd5">
              {{ (item.uploaderFile.size / 1024 / 1024).toFixed(2) }}
              MB
            </span>
            <span v-else>文件校验中</span>
          </div>
          <div class="guci-item_progress">
            <el-progress
              :percentage="handleGetPercentage(item)"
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
          <i
            v-if="!item.isCompleted"
            class="el-icon-close"
            @click="handleRemoveCurFile(item, i)"
          />
        </li> -->
      </ul>
    </div>
  </div>
</template>

<script>
import {mapGetters, mapMutations, mapState} from "vuex"
export default {
  name: "posterizeTimeProgress",
  data() {
    return {
      // isZoomInOrOut: false,
      progressColor: this.$store.state.themes == "blue" ? "#1CC1FF" : "#10FFF2",
      uploadedNum: 0,
      // state 0为进行中1为完成2为取消
    };
  },
  computed: {
    ...mapState(['isShowGlobalUploader']),
    ...mapGetters(["isShowPosterizeTimeProgress", 'isZoomInOrOut', 'posterizeList', 'wsPosterizeData',]),
  },
  watch: {
    isZoomInOrOut() { // 推送和全部终止时需要监听处理弹框伸缩状态
      this.handleZoomInOrOut(true)
    },
    wsPosterizeData() { // 每次点击推送时间都不一样，会触发新通道建立
      if (!(this.posterizeList && this.posterizeList.some(item => item.extractTime == this.wsPosterizeData.httpTime))) {
        this.initWsPosterizeTimeProgress()
      }
    },
    posterizeList: {
      handler() {
        let count = 0
        this.posterizeList && this.posterizeList.forEach(item => {
          if (item.state == 1) { // 展示已完成抽帧的和总数
            count += 1
          }
        })
        this.uploadedNum = count
      },
      deep: true
    }
  },
  methods: {
    ...mapMutations(['setShowPosterizeTimeProgress', 'setIsZoomInOrOut', 'setPosterizeList', ]),
    // 创建视频抽帧进度的websocket
    initWsPosterizeTimeProgress() {
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      this.wsPosterizeTimeProgress = new WebSocket(`${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/4/${this.wsPosterizeData.id}-${this.wsPosterizeData.wsTime}`);
      this.wsPosterizeTimeProgress.onmessage = this.onmessagePosterizeTimeProgress;
      this.wsPosterizeTimeProgress.onopen = this.onopenPosterizeTimeProgress;
      this.wsPosterizeTimeProgress.onerror = this.onerrorPosterizeTimeProgress;
      this.wsPosterizeTimeProgress.onclose = this.closePosterizeTimeProgress;
    },
    // 视频抽帧成功连接
    onopenPosterizeTimeProgress() {
      let actions = { test: "12345" };
      this.wsPosterizeTimeProgress.send(JSON.stringify(actions));
    },
    // 接受视频抽帧信息
    onmessagePosterizeTimeProgress(e) {
      const redata = JSON.parse(e.data);
      if (redata.topic == "VIDEO_PHOTO") {
        // 已经在抽帧列表里就修改数据
        this.posterizeList && this.posterizeList.forEach(item => {
          if (item.extractTime == redata.param.extractTime) {
            item.count = redata.param.count
            // item.totalCount = redata.param.totalCount
            item.state = redata.param.state
          }
        })
        // 不在抽帧列表里就新增数据
        if (!(this.posterizeList && this.posterizeList.some(item => item.extractTime == redata.param.extractTime))) {
          this.posterizeList.push(redata.param)
        }
        this.setPosterizeList(this.posterizeList)
      }
    },
    // 视频抽帧报错
    onerrorPosterizeTimeProgress() {
      // 连接建立失败重连
      this.initWsPosterizeTimeProgress();
    },
    // 视频抽帧关闭
    closePosterizeTimeProgress(e) {
      // console.log(e)
    },
    handleZoomInOrOut(isWatch) {
      if (!isWatch) { // 监听时值已经给到，不用再更改
        this.setIsZoomInOrOut(!this.isZoomInOrOut)
      }
      if (!this.isZoomInOrOut) {
        document.getElementById("PosterizeTimeProgress").style.width = "6.4rem";
        document.getElementById("PosterizeTimeProgress").style.height = "4.4rem";
      } else {
        document.getElementById("PosterizeTimeProgress").style.width = "4.4rem";
        document.getElementById("PosterizeTimeProgress").style.height = "0.4rem";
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
    cancelFun(curFile) {
      return this.$get('/missionVideoPhoto/cancel', {
        id: curFile.id,
        extractTime: curFile.extractTime,
      })
    },
    async handleRemoveAllFile(isAll, curFile) {
      if (isAll && (!this.posterizeList || !this.posterizeList.some(item => item.state == 0))) { // 关闭弹窗时，如果上传列表里没有正在上传的就直接关闭，不用确认提示和接口调用
        this.setShowPosterizeTimeProgress(false)
        return
      }
      this.$confirm(`此操作将中止${isAll ?'所有' : '该'}视频抽帧, 是否继续?`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
      .then(async () => {
        const allQuery = [], list = isAll ? this.posterizeList : [curFile]
        list && list.forEach(item => {
          const oneQuery = this.cancelFun(item)
          allQuery.push(oneQuery)
        })
        await Promise.all(allQuery).then((res) => {
          if (res.every(resItem => resItem.code == 20000)) {
            this.$message({
              type: "success",
              message: `中止${isAll ?'全部' : '该'}视频抽帧成功`
            });
            if (isAll) {
              this.setShowPosterizeTimeProgress(false)
            }
          } else {
            this.$message({
              type: "error",
              message: `中止${isAll ?'全部' : '该'}视频抽帧失败`
            });
          }
        })
      })
      .catch(() => {
        console.log("取消删除");
      });
    },
  }
};
</script>

<style lang="scss" scoped>
$marginOrPaddingWidth: 0.16rem;
.posterizeTimeProgress {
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
  z-index: 99999999999;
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
    &::-webkit-scrollbar {
      width: 5px;
      height: 5px;
    }
    &::-webkit-scrollbar-thumb {
      border-radius: 5px;
      @include backgroundColor("op2MainColor");
    }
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
          .icon {
            font-size: .16rem;
            color: #fff;
            margin-right: .08rem;
          }
          > img {
            width: $marginOrPaddingWidth;
            height: $marginOrPaddingWidth;
            vertical-align: middle;
          }
          &_style {
            display: inline-block;
            width: 2rem;
            overflow: hidden;
            margin: 0 .44rem 0 0.02rem;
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
          align-items: center;
          .icon {
            @include fontColor("mainColor");
            margin-right: .08rem;
            &.cancel {
              color: #fff;
            }
          }
          /deep/.el-progress {
            width: 1.88rem;
            line-height: 0.54rem;
            .el-progress__text {
              color: #fff;
            }
          }

        }
        .checkLook {
          cursor: pointer;
          @include fontColor("mainColor");
          .icon {
            margin-left: .08rem;
          }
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
.two_uploader {
  right: 7rem;
}
.posterizeTimeProgress-zoom {
  transform: translate(0, calc(100% - 0.4rem));
}
</style>