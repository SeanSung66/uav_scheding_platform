<template>
  <div class="data-content">
    <ul class="content-list">
      <li
        v-for="(item, i) in imageDataList"
        :class="[
          'list-item',
          {
            'select-item': isSelectAll || selectedItems.map((item) => item.id).includes(item.id),
          },
        ]"
        :key="i"
        @mouseover="hoverItemId = item.id"
        @mouseleave="hoverItemId = -1"
      >
        <div
          v-if="selectedItems.map((item) => item.id).includes(item.id) || hoverItemId == item.id"
          class="photo-check"
          @click="handleSelectItem({ ...item })"
        >
          <img :src="selectedItems.map((item) => item.id).includes(item.id) ? require(`../../images/${$store.state.themes}/icon_checked.svg`) : require('../../images/icon_checked.svg')" />
        </div>
        <div
          class="more-opeartion-mask"
          v-if="activeIndex === i"
          @click="activeIndex = null"
        ></div>
        <div
          class="thumbnail"
          @click="handleDesc(item.id, item, i)"
        >

          <img
            v-if="item.thumbnailUrl"
            :src="item.thumbnailUrl"
          />
          <div
            class="nothumbnail"
            v-else
          >
            <img
              :src="typeList[typeActive].url"
              class="icon"
              alt=""
            />
            <div>{{typeList[typeActive].txt}}数据</div>
          </div>
          <!-- <span class="relation">
            <i class="el-icon-link">已关联: </i>
            <span class="task-name">任务名称很长的任务名称</span>
          </span> -->
        </div>
        <div class="list-info">
          <div class="info-header">
            <div
              class="more-opeartion"
              v-show="activeIndex === i"
            >
              <!-- <span @click.stop="handleDesc(item.id, item)">详情</span>
              <span @click.stop="handleEdit(item.id, item)">编辑</span> -->
              <span @click.stop="handleDel(item.id, item)">删除</span>
              <!-- <span @click.stop="handleChangeCover(item.id, item)">修改封面</span>
              <span @click.stop="handleLinkPhoto(item.id, item)">关联照片</span> -->
              <span
                v-if="!isPanorama"
                @click.stop="handleDownload(item.id, item)"
              >下载</span>
              <span @click.stop="handleShowProperty(item)">属性</span>
            </div>
            <span :title="item.name.split('.zip')[0]">{{ item.name.split('.zip')[0] }}</span>
            <i
              class="el-icon-more"
              @click="handleMoreOpeartion(i)"
            ></i>
          </div>
          <div class="info-content">
            <span>{{ item.regionName }}</span>
            <span>{{ item.timeCreate | formatTime }}</span>
          </div>
        </div>
      </li>
    </ul>
  </div>
</template>

<script>
import { typeList } from "@/pages/resultManage/config";
export default {
  props: {
    isSelectAll: Boolean,
    isRemoveAll: Boolean,
    // isBulkOperation: Boolean,
    imageDataList: Array,
    isPanorama: {
      default: false,
      type: Boolean
    },
    typeActive: Number,
    currentMissionRecord: {
      type: Object,
      default: function() {
        return {};
      }
    },
  },
  data() {
    return {
      typeList, // 分类列表
      manageOptions: [],
      isShowMoreOpeartion: false,
      activeIndex: null,
      selectedItems: [],
      hoverItemId: -1,  // hover状态的图片
    };
  },
  watch: {
    isSelectAll(nextValue, prevValue) {
      if (nextValue) {
        if(this.typeActive === 0) {
          this.$get('/missionPhoto/getAllPhotoByRecordsId', {
            missionRecordsId: this.currentMissionRecord.missionRecordsId
          }).then(res => {
            if (res.code == 20000) {
              this.selectedItems = res.param.list
              this.$emit("handle-select-item", this.selectedItems);
            } else {
              this.$message.error(res.msg, 2000);
            }
          })
        } else {
          this.selectedItems = this.imageDataList.map(item => ({
            ...item
          }));
          this.$emit("handle-select-item", this.selectedItems);
        }
      }
    },
    isRemoveAll(val) {
      if (val) {
        this.selectedItems = [];
        this.$emit("handle-select-item", this.selectedItems);
      }
    },
    // isBulkOperation(nextValue) {
    //   if (!nextValue) {
    //     this.activeIndex = null;
    //     this.selectedItems = [];
    //     this.$emit("handle-select-item", this.selectedItems);
    //   }
    // }
  },
  methods: {
    handleChangeCover(id, item) {
      this.$emit('handle-change-cover', id, item);
    },
    handleLinkPhoto(id, item) {
      this.$emit('handle-link-photo', id, item);
    },
    handleDesc(id, item, index) {
      this.$emit("handle-desc", id, item, index);
      this.activeIndex = null;
    },
    handleEdit(id, item) {
      this.$emit("handle-edit", id, item);
      this.activeIndex = null;
    },
    handleDel(id, item) {
      this.$emit("handle-del", [id], item);
      this.activeIndex = null;
    },
    handleDownload(id, item) {
      this.$emit("handle-download", id, item);
      this.activeIndex = null;
    },
    handleShowProperty(item) {
      this.$emit("handle-show-property", item);
    },
    handleMoreOpeartion(activeIndex) {
      this.activeIndex = activeIndex;
      this.isShowMoreOpeartion = !this.isShowMoreOpeartion;
    },
    handleSelectItem(selectedItem) {
      this.hoverItemId = selectedItem.id
      this.selectedItems =
        this.selectedItems.length &&
        this.selectedItems.map(item => item.id).includes(selectedItem.id)
          ? this.selectedItems.filter(item => item.id !== selectedItem.id)
          : this.selectedItems.concat({ ...selectedItem });
      this.$emit("handle-select-item", this.selectedItems);
    }
  },
  filters: {
    formatTime(value) {
      if (value != null) {
        return value
          .split(" ")[0]
          .toString()
          .replace(/-/g, "/");
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.data-content {
  .content-list {
    display: flex;
    flex-wrap: wrap;
    .list-item {
      position: relative;
      width: 2.7rem;
      // height: 2.64rem;
      padding: .06rem;
      margin: 0 0.04rem 0.16rem 0;
      // &:nth-child(6n) {
      //   margin: 0;
      // }
      .thumbnail {
        position: relative;
        display: inline-block;
        width: 100%;
        height: 1.5rem;
        cursor: pointer;
        > img {
          display: block;
          width: 100%;
          height: 1.5rem;
          cursor: pointer;
        }
        .relation {
          position: absolute;
          bottom: 0.05rem;
          left: 0.1rem;
          font-size: 0.1rem;
          .task-name {
            margin-left: 0.1rem;
            @include fontColor("mainColor");
          }
        }
      }
      .nothumbnail {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 1.5rem;
        cursor: pointer;
        @include backgroundColor("op2MainColor");
        @include borderSolid(2px, "op2MainColor");
        box-sizing: border-box;
        .icon {
          width: 0.3rem;
        }
        div {
          margin-top: 8px;
          color: rgba(255, 255, 255, 0.6);
        }
      }

      .list-info {
        height: 0.48rem;
        padding: 0.1rem;
        @include backgroundColor("op1MainColor");
        .info-header {
          position: relative;
          display: flex;
          justify-content: space-between;
          color: #fff;
          font-size: 0.14rem;
          span {
            width: 2rem;
            text-overflow: ellipsis;
            white-space: nowrap;
            overflow: hidden;
          }
          .more-opeartion {
            position: absolute;
            top: -1.28rem;
            right: 0;
            display: flex;
            flex-wrap: wrap;
            width: 0.8rem;
            height: 1.12rem;
            padding-top: 0.08rem;
            background-color: rgba(0, 0, 0, 0.6);
            z-index: 88;
            > span {
              display: block;
              width: 100%;
              height: 0.24rem;
              line-height: 0.24rem;
              text-align: center;
              cursor: pointer;
              &:hover {
                @include fontColor("mainColor");
              }
            }
          }

          .el-icon-more {
            cursor: pointer;
            @include fontColor("mainColor");
          }
        }
        .info-content {
          display: flex;
          justify-content: space-between;
          margin-top: 0.07rem;
          color: rgba(255, 255, 255, 0.6);
        }
      }
    }
    .photo-check {
      position: absolute;
      top: 0.1rem;
      left: 0.1rem;
      z-index: 8;
      cursor: pointer;
    }
    .select-item {
      position: relative;
      // width: 2.7rem;
      // height: 2.6rem;
      @include backgroundColor("op1MainColor");
      // @include borderSolid(0.02rem, "mainColor");
      &::after,
      &::before {
        position: absolute;
        top: 0;
        left: 0;
        width: 0.24rem;
        height: 0.24rem;
      }
      .list-info {
        background: none !important;
      }
      // &::after {
      //   content: "\2714";
      //   color: #000;
      //   text-align: center;
      //   font-size: 0.16rem;
      // }
      // &::before {
      //   content: " ";
      //   @include backgroundColor("mainColor");
      // }
    }

    .more-opeartion-mask {
      position: absolute;
      top: 0;
      left: 0;
      width: 2.72rem;
      height: 2.64rem;
      background-color: transparent;
    }
  }
}
</style>