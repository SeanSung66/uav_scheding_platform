<template>
  <div
    class="tableList"
    :class="{'showTableList':tableIsFold}"
  >
    <div
      class="foldOrUnfold"
      :class="{'unfold':tableIsFold}"
      @click="tableIsFold = !tableIsFold"
    >
      <span v-if="!tableIsFold">收</span>
      <span v-if="!tableIsFold">起</span>
      <span v-if="tableIsFold">展</span>
      <span v-if="tableIsFold">开</span>
    </div>
    <div class="tableTitle">列表</div>
    <div class="btn_wrap">
      <div
        class="btn AI"
        @click="openAIType"
      >AI识别</div>
      <div
        class="btn reset"
        @click="resetStatus"
      >修改状态</div>
      <div
        class="btn del"
        @click="deleteTablePhoto"
      >批量删除</div>
    </div>
    <div
      v-if="photoCheckedList.length"
      class="chooseItem"
    >
      <span class="chooseNum">已选 {{photoCheckedList.length}} 张照片</span>
      <span
        class="cancelChoose"
        @click="cancelChoose"
      >取消选择</span>
    </div>
    <div class="checkbox_wrap">
      <el-checkbox
        :value="checkedPhotoList"
        @change="handleCheckBoxChange"
      >当页全选</el-checkbox>
    </div>
    <div
      class="table_wrap"
      :style="photoCheckedList.length ? 'height: calc(100% - 2.5rem);' : 'height: calc(100% - 2rem);'"
    >
      <div class="photo-list">
        <div
          v-for="(item, i) in photoList"
          class="photo-pic"
          :class="[currentShowPhoto.id === item.id  && 'setBgc']"
          :key="i"
          @mouseover="hoverModel = item.id"
          @mouseleave="hoverModel = -1"
          @click="changeCurrentShowPhoto(item)"
        >
          <div
            v-if="photoCheckedList.map(pItem => pItem.id).includes(item.id) || hoverModel == item.id"
            class="photo-check"
            @click.stop="handleCheckedList(item)"
          >
            <img :src="photoCheckedList.map(pItem => pItem.id).includes(item.id) ? require(`../../../image/${$store.state.themes}/defect_normal.svg`) : require('../../../image/defect_normal.svg')" />
          </div>
          <ContentViewer
            :listShowStyle="true"
            :typeAction="typeAction"
            :currentPhoto="item"
            @handle-command="handleCommand"
          />
          <span
            class="txt"
            :title="item.name.split('.')[0]"
          >{{item.name.split('.')[0]}}</span>
        </div>
      </div>
    </div>
    <div class="pagination">
      <Page
        :totolPage="pagination.totalPage"
        :totalCount="pagination.totalCount"
        @handleChange="handleCurrentChange"
      ></Page>
    </div>
  </div>
</template>

<script>
import ContentViewer from "../centerContent/contentViewer";
import Page from "../../../../../components/page";

export default {
  components: {
    Page,
    ContentViewer
  },
  props: {
    typeAction: {
      type: String,
      default: "defecting"
    },
    photoList: {
      type: Array,
      default: () => []
    },
    currentShowPhoto: {
      type: Object,
      default: () => {}
    },
    pagination: {
      type: Object,
      default: () => {
        return {
          totalPage: 0,
          totalCount: 0
        };
      }
    }
  },
  data() {
    return {
      hoverModel: -1,
      tableIsFold: false,  // 表格收起展开
      // selectedRightList: [],
      photoCheckedList: [],  // 选中照片列表
      checkedPhotoList: false,  // 全选勾勾
      pic: `http://${this.wsBaseUrl}`
    };
  },
  watch: {
    photoCheckedList(newList) {
      if(newList.length === this.photoList.length) {
        this.checkedPhotoList = true
      } else {
        this.checkedPhotoList = false
      }
    }
  },
  methods: {
    handleCheckBoxChange(value) {
      this.photoCheckedList = value ? this.photoList : [];
    },
    // 选中照片
    handleCheckedList(clickItem) {
      this.photoCheckedList = this.photoCheckedList
        .map(item => item.id)
        .includes(clickItem.id)
        ? this.photoCheckedList.filter(item => item.id !== clickItem.id)
        : [...this.photoCheckedList, clickItem];
    },
    // 修改当前显示大图的照片
    changeCurrentShowPhoto(clickItem) {
      this.$emit("clickTablePhoto", clickItem)
    },
    // AI识别
    openAIType() {
      if (!this.photoCheckedList.length) {
        this.$message({
          type: "warning",
          message: "请选择照片"
        });
        return;
      }
      this.$emit("open-ai-type", this.photoCheckedList);
    },
    // 修改状态
    resetStatus() {
      if (!this.photoCheckedList.length) {
        this.$message({
          type: "warning",
          message: "请选择照片"
        });
        return;
      }
      this.$emit("reset-status", this.photoCheckedList);
    },
    // 删除照片
    deleteTablePhoto() {
      if (!this.photoCheckedList.length) {
        this.$message({
          type: "warning",
          message: "请选择照片"
        });
        return;
      }
      this.$emit("deletePhoto", this.photoCheckedList)
    },
    // 取消选中
    cancelChoose() {
      this.photoCheckedList = [];
    },
    handleCurrentChange(page) {
      this.$emit("handle-current-change", page);
    },
    // 批量修改状态
    handleCommand(command, photoCheckedList) {
      this.$emit('handle-defect-status-command', command, photoCheckedList)
    }
  }
};
</script>

<style lang="scss" scoped>
.tableList {
  position: absolute;
  right: 0;
  top: 0;
  width: 3.2rem;
  height: 100%;
  background: rgba(5, 29, 40, 0.8);
  transition: all 0.5s;
  .foldOrUnfold {
    position: absolute;
    left: -0.2rem;
    top: 50%;
    transform: translateY(-50%);
    width: 0.2rem;
    height: 0.72rem;
    @include bgUrl("../../../image/", "/fold.svg");
    background-repeat: no-repeat;
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    @include fontColor("mainColor");
    font-size: 0.12rem;
    cursor: pointer;
  }
  .unfold {
    @include bgUrl("../../../image/", "/unfold.svg");
    background-repeat: no-repeat;
    background-size: 100% 100%;
  }
  .checkbox_wrap {
    padding: 0 .16rem .08rem .16rem;
    /deep/ .el-checkbox__label {
      @include fontColor("mainColor");
    }
  }
  // margin-right: -5rem;
  .tableTitle {
    height: 0.4rem;
    line-height: 0.4rem;
    padding-left: 0.2rem;
    font-size: 0.14rem;
    color: #fff;
    border-bottom: 1px solid rgba(0, 225, 251, 0.2);
  }
  .btn_wrap {
    display: flex;
    // justify-content: flex-start;
    margin: 0.16rem;
    .btn {
      width: 0.89rem;
      height: 0.32rem;
      border-radius: 0.04rem;
      font-size: 0.14rem;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
      margin-right: 0.08rem;
      &.AI {
        @include backgroundColor("mainColor");
        color: #051d28;
      }
      &.reset {
        border: 1px solid red;
        @include borderColor("mainColor");
        @include fontColor("mainColor");
      }
      &.del {
        background: red;
        color: #fff;
      }
    }
    .txt {
      height: 0.32rem;
      line-height: 0.32rem;
      @include fontColor("mainColor");
    }
  }
  .table_wrap {
    overflow: auto;
    padding: 0 0.1rem;
    &::-webkit-scrollbar {
      display: none;
    }
    .imgLook {
      width: 1.2rem;
      height: 0.9rem;
    }
    .red {
      color: #f80000;
    }
    /deep/ .el-table__body tr {
      cursor: pointer;
    }
    /deep/ .el-table__body tr .current-row > td {
      @include backgroundColor("op1MainColor");
    }
  }
  .chooseItem {
    @include backgroundColor("op1MainColor");
    padding: 0.07rem 0.08rem;
    margin-bottom: 0.12rem;
    display: flex;
    justify-content: space-between;
    color: #fff;
    .cancelChoose {
      @include fontColor("mainColor");
      cursor: pointer;
    }
  }
  .pagination {
    width: 100%;
    height: 0.36rem;
    padding-bottom: 0.64rem;
    // align-items: center;
  }
}
.showTableList {
  margin-right: -3.2rem;
}

.photo-list {
  display: flex;
  flex-wrap: wrap;
  .photo-pic {
    position: relative;
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    // width: 2.48rem;
    padding-top: 0.04rem;
    margin-top: 0.04rem;
    cursor: pointer;
    .photo-bottom {
      position: absolute;
      bottom: 0.34rem;
      width: 2.4rem;
      height: 0.32rem;
      display: flex;
      justify-content: center;
      background: rgba(0, 0, 0, 0.6);
      div:nth-child(2n) {
        border-right: 1px solid #707070;
        border-left: 1px solid #707070;
      }
      div {
        width: 100%;
        line-height: 0.32rem;
        font-size: 0.14rem;
        text-align: center;
        font-family: Microsoft YaHei;
        font-weight: 400;
        @include fontColor("mainColor");
        cursor: pointer;
      }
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
      width: 2.88rem;
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .photo-check {
      position: absolute;
      top: 0.08rem;
      left: 0.2rem;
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
</style>