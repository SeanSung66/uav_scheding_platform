<template>
  <div class="right-list">
    <template v-if="photoList.length > 0">
      <div class="defecting-header">
        <div>
          <span>照片列表</span>
        </div>
      </div>
      <div class="defecting-chose">
        <div class="photo-more">
          <el-button
            size="small"
            class="ai-check"
            @click="changeAIType"
          >AI识别</el-button>
          <el-button
            v-if="photoCheckedList.length"
            size="small"
            @click="isShowAllChangeDefectStatus = true"
          >修改状态</el-button>
          <el-button
            size="small"
            style="color: #f80000; border-color: #f80000;"
            @click="handleRemovePhotoList"
          >删除</el-button>
          <!-- 全选 -->
          <div class="check-all">
            <el-checkbox
              v-model="allSelected"
              @change="handleAllSelected"
            >当页全选</el-checkbox>
          </div>
          <div class="photo-select" v-if="photoCheckedList.length">
            <div>
              <span>已选择{{ photoCheckedList.length }}项</span>
              <span v-show="photoCheckedList.length" @click="cancelChoose">取消选择</span>
            </div>
          </div>
        </div>
        <div class="photo-scorll" :style="{ height: photoCheckedList.length ? 'calc(100% - 1.3rem)' : 'calc(100% - 0.72rem)' }">
          <div class="photo-list">
            <div
              v-for="(item, i) in photoList"
              class="photo-pic"
			        :style="{ width: typeAction === 'thermometry' ? '4.8rem' : '2.4rem' }"
              :class="[(photoCheckedList.map(pItem => pItem.id).includes(item.id) || hoverModel == item.id)  && 'setBgc']"
              :key="i"
              @mouseover="hoverModel = item.id"
              @mouseleave="hoverModel = -1"
            >
              <ContentViewer
                :typeAction="typeAction"
                :currentPhoto="item"
                :photoList="photoList"
                @handle-command="handleCommand"
                @showBigImg="showBigImg"
              />
              <div
                v-if="hoverModel === item.id"
                class="photo-bottom"
                @click="setMark(item)"
              >
                标记问题
              </div>
              <div
                v-if="photoCheckedList.map(pItem => pItem.id).includes(item.id) || hoverModel == item.id"
                class="photo-check"
                @click="handlePhotoChecked(item)"
              >
                <img :src="photoCheckedList.map(pItem => pItem.id).includes(item.id) ? require(`../../../image/${$store.state.themes}/defect_normal.svg`) : require('../../../image/defect_normal.svg')" />
              </div>
              <span
                class="txt"
                :title="item.name.split('.')[0]"
              >{{item.name.split('.')[0]}}</span>
            </div>
          </div>
          <Page
            class="page-change"
            :totolPage="pagination.totalPage"
            :totalCount="pagination.total"
            @handleChange="handleCurrentChange"
          ></Page>
        </div>
        <!-- 查看图片 -->
        <div id="images" v-viewer="{url: 'data-src'}" v-show="false">
          <img
            v-for="(item, index) in showBigImgList"
            :key="index"
            :src="item.thumbnail"
            :data-src="item.source"
            alt=""
          />
        </div>
      </div>
    </template>

    <div
      class="right-list"
      style="width: 100%"
      v-else
    >
      <img
        :src="require('../../../image/'+$store.state.themes+'/nodata2.png')"
        alt=""
        class="nodata"
      >
    </div>

    <el-dialog
      :visible.sync="isShowAllChangeDefectStatus"
      :modal="false"
      width="30%"
      title="修改状态"
    >
      <div
        class="defecting-status"
        style="justify-content: flex-start; align-item: center; color:#fff;"
      >
        修改状态为：
        <div
          v-for="item in defectStatusMap"
          class="status-text"
          :class="{ active: defectStatusActive === item.index }"
          :key="item.index"
          @click="changeDefectStatus(item.index)"
        >
          {{ item.name }}
        </div>
      </div>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="isShowAllChangeDefectStatus = false">取 消</el-button>
        <el-button
          type="primary"
          @click="setAllMissionDefectStatus"
        >确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import ContentViewer from "./contentViewer";
import Page from "../../../../../components/page"
export default {
  props: {
    photoList: {
      type: Array,
      default: () => []
    },
    typeAction: {
      type: String,
      default: "defecting"
    },
    pagination: {
      type: Object,
      default: () => {}
    },
  },
  components: {
    ContentViewer,
    Page
  },
  data() {
    return {
      allSelected: false,
      isShowAllChangeDefectStatus: false,
      defectStatusActive: -1,
      defectStatusMap: [
        {
          name: "未识别",
          index: 0
        },
        {
          name: "无问题",
          index: 1
        },
        {
          name: "已解决",
          index: 3
        }
      ],
      hoverModel: -1,
      pic: `http://${this.wsBaseUrl}`,
      photoCheckedList: [],
      showBigImgList: [], // 放大的照片列表
    };
  },
  watch: {
    photoCheckedList(newList) {
      if(newList.length === this.photoList.length) {
        this.allSelected = true
      } else {
        this.allSelected = false
      }
    }
  },
  methods: {
    // 点击放大原图
    showBigImg(list, index){
      this.showBigImgList = list
      const viewer = this.$el.querySelector("#images").$viewer
      viewer.index = index;
      viewer.show()
    },
    changeAIType() {
      if (!this.photoCheckedList.length) {
        this.$message({
          type: "warning",
          message: "请选择照片"
        });
        return;
      }
      this.$emit("change-ai-type", this.photoCheckedList);
    },
    handleRemovePhotoList() {
      if (!this.photoCheckedList.length) {
        this.$message({
          type: "warning",
          message: "请选择照片"
        });
        return;
      }
      this.$emit("handle-remove-photo-list", this.photoCheckedList);
    },
    handleAllSelected() {
      this.photoCheckedList = this.allSelected ? [...this.photoList] : [];
    },
    handleDefectStatusCommand(command, monthItem, missionItem) {
      if (!this.photoCheckedList.length) {
        this.$message({
          type: "warning",
          message: "请选择照片"
        });
        return;
      }
      this.$emit(
        "handle-defect-status-command",
        command,
        monthItem,
        missionItem
      );
    },
    defectStatusColorMap(status) {
      let color = "#fff";
      switch (status) {
        case 2:
          color = "#f80000";
          break;
        case 3:
          color = "#3ac932";
          break;
        default:
          color = "#fff";
      }
      return color;
    },
    setMark(item) {
      this.$emit("set-mark", item);
    },
    handlePhotoChecked(item) {
      let photoIdCheckedList = this.photoCheckedList.map(pItem => pItem.id);
      let index = photoIdCheckedList.indexOf(item.id);
      if (index === -1) {
        this.photoCheckedList.push(item)
      } else {
        this.photoCheckedList.splice(index, 1)
      }
    },
    changeDefectStatus(index) {
      this.defectStatusActive = index;
    },
    setAllMissionDefectStatus() {
      this.$emit("set-all-mission-defect-status", this.defectStatusActive, this.photoCheckedList);
      this.isShowAllChangeDefectStatus = false;
    },
    // 取消选择
    cancelChoose() {
      this.photoCheckedList = []
    },
    // 修改状态
    handleCommand(command, photoCheckedList) {
      this.$emit('handle-defect-status-command', command, photoCheckedList)
    },
    // 翻页
    handleCurrentChange(page) {
      this.$emit("handleCurrentChange", page)
    }
  }
};
</script>

<style lang="scss" scoped>
.right-list {
  position: relative;
  width: calc(100% - 3.28rem);
  height: 100%;
  @include bgUrl("../../../image/", "/right_border.png");
  background-repeat: no-repeat;
  background-size: 100% 100%;
  .nodata {
    position: absolute;
    left: 50%;
    top: 52.2%;
    transform: translate(-50%, -50%);
  }
  .defecting-status {
    padding: 0.16rem;
    display: flex;
    justify-content: center;
    .txt {
      height: 0.26rem;
      line-height: 0.26rem;
      margin-right: 0.1rem;
    }
    div {
      font-size: 0.13rem;
      font-weight: 400;
      color: #ffffff;
      word-break: keep-all;
    }
    .status-text {
      display: inline-block;
      margin-left: 0.1rem;
      cursor: pointer;
      padding: 0.05rem;
      background: none;
      &.active {
        @include backgroundColor("mainColor");
        color: black;
        border-radius: 0.02rem;
      }
    }
  }

  .defecting-header {
    height: 3.6vh;
    line-height: 3.6vh;
    padding-top: 0.06rem;
    display: flex;
    align-items: center;
    color: rgba(255, 255, 255, 0.8);
    font-size: 0.14rem;
    padding-left: 0.16rem;
    box-sizing: border-box;

    .search {
      margin-right: 0.2rem;
      display: flex;
      height: 90%;
      align-items: center;
      img {
        cursor: pointer;
      }
      /deep/.el-input {
        height: 90%;
        margin-right: 0.1rem;
      }
      /deep/.el-input__inner {
        height: 90%;
      }
    }
  }
  .defecting-chose {
    padding: 0.12rem;
    height: calc(100% - 0.56rem);
    .photo-scorll {
      height: calc(100% - 0.72rem);
      overflow-y: auto;
      &::-webkit-scrollbar {
        display: none;
      }
    }
    .photo-more {
      // margin-bottom: 0.2rem;
      /deep/ .el-button {
        @include fontColor("mainColor");
      }

      .ai-check {
        @include backgroundColor("mainColor");
        color: #051a28 !important;
      }

      .check-all {
        padding: 0.1rem 0;
        /deep/ .el-checkbox__label {
          @include fontColor("mainColor");
        }
      }
    }
    .photo-select {
      height: 0.38rem;
      color: white;
      @include backgroundColor("op1MainColor");
      line-height: 0.38rem;
      padding: 0.02rem 0 0.02rem 0.08rem;
      margin: .1rem 0;
      div {
        display: flex;
        font-family: Microsoft YaHei;
        font-weight: 300;
        align-items: center;
        span:nth-child(1) {
          cursor: pointer;
          margin-right: 0.3rem;
        }
        span:nth-child(2) {
          cursor: pointer;
          @include fontColor("mainColor");
        }
      }
    }
    .photo-date {
      font-size: 0.18rem;
      font-family: Microsoft YaHei;
      font-weight: 400;
      margin-bottom: 0.08rem;
      color: rgba(255, 255, 255, 0.6);
    }

    .photo-list {
      display: flex;
      flex-wrap: wrap;
      padding-top: 0.08rem;
      .photo-pic {
        position: relative;
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        width: 2.48rem;
        padding: 0.04rem;
        margin-right: 0.08rem;
        .photo-bottom {
          position: absolute;
          bottom: 0.4rem;
          left: 0.04rem;
          width: calc(100% - 0.09rem);
          height: 0.32rem;
          line-height: 0.32rem; 
          background: rgba(0, 0, 0, 0.6);
          @include fontColor("mainColor");
          cursor: pointer;
          font-size: 0.14rem;
          text-align: center;
        }
        .img {
          width: 2.4rem;
          height: 1.8rem;
        }
        .txt {
          padding: 0.04rem 0 0.06rem 0;
          font-size: 0.16rem;
          color: #fff;
          display: inline-block;
          width: 100%;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .photo-check {
          position: absolute;
          top: 0.04rem;
          left: 0.04rem;
          z-index: 10;
          cursor: pointer;
        }
      }
      .setBgc {
        @include backgroundColor("op1MainColor");
      }
      .photo-text {
        margin-top: 0.1rem;
        color: #fff;
        word-break: break-word;
        margin-bottom: 0.1rem;
        text-overflow: -o-ellipsis-lastline;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        -webkit-box-orient: vertical;
        text-align: center;
      }
    }
    .photo-list:last-child {
      // margin-bottom: 0.2rem;
    }
  }
}
</style>