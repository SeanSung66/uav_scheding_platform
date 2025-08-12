<template>
  <div>
    <div :class="['modal', {'show': visible}]">
      <div class="modal-title">
        <span>更换照片</span>
        <span class="close-icon" @click="changeModalShow"></span>
      </div>
      <div class="modal-input">
        <div class="modal-input-name">
          <span>任务架次：</span>
        </div>
        <el-select
          class="input-main"
          v-model="missionId"
          placeholder="请选择"
          :popper-append-to-body="false"
        >
          <el-option
            v-for="item in missionList"
            :key="item.id"
            :label="item.createTime"
            :value="item.id"
          >
          </el-option>
        </el-select>
      </div>
      <!-- <div class="modal-input">
        <div class="modal-input-name">
          <span>半径范围：</span>
          <el-popover
            placement="bottom"
            trigger="hover"
            content="以问题点位置为圆心此值为半径范围内查找往期照片"
          >
            <img slot="reference" src="../images/common/icon-tip@1x.png" alt="">
          </el-popover>
        </div>
        <el-input class="input-main" type="number" placeholder="请输入内容" v-model="radiusRange">
          <template slot="append">米</template>
        </el-input>
      </div> -->
      <div class="modal-pic--list">
        <div
          :class="['modal-pic--list-item', {'active': activeIndex == item.id}]"
          v-for="(item, i) in photoList"
          :key="i"
          @click="handleClickPic(item, i)"
        >
          <img :src="baseUrl + item.thumbnailUrl">
          <span :title="item.name">{{item.name}}</span>
        </div>
      </div>
      <div class="modal-page">
        <span class="total">共{{totalpic}}张照片</span>
        <div class="pagination">
          <div class="left_arrow" @click="changePage('decrease')"></div>
          <el-input class="page_input" type="number" v-model="currPage" min="1" :max="totalpage"></el-input>
          <span>/</span>
          <span>{{totalpage}}</span>
          <div class="right_arrow" @click="changePage('increse')"></div>
        </div>
      </div>
    </div>
    <div v-if="modal" :class="['modal-background', {'hide': !visible}]" @click="changeModalShow"></div>
  </div>
</template>

<script>
export default {
  model: {
    prop: 'visible',
    event: 'change',
  },
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    modal: {
      type: Boolean,
      default: true,
    },
    photoRecordId: {
      type: Number
    },
    historyPhotoId: {
      type: Number
    },
    missionList: {
      type: Array,
    },
    photoList: {
      type: Array,
    },
    totalpage: {
      type: Number,
    },
    totalpic: {
      type: Number,
    },
  },
  watch: {
    historyPhotoId(val) {
      if (!val) {
        setTimeout(() => {          
          this.photoList.lentgh && this.handleClickPic(this.photoList[0])
        }, 100);
      } else {
        this.activeIndex = val
      }
    },
    missionList(val) {
      this.missionId = val.length && val[0].id || null;
    },
    missionId(val) {
      this.$emit('handleChangeSearch', {
        missionRecordsId: val,
        page: this.currPage,
      })
    },
    currPage(val) {
      this.$emit('handleChangeSearch', {
        missionRecordsId: this.missionId,
        page: val,
      })
    },
  },
  data() {
    return {
      baseUrl: `http://${this.wsBaseUrl}`, // 图片前缀
      missionId: null, // 任务架次id
      radiusRange: null, // 半径范围
      activeIndex: null, // 当前选中照片
      currPage: 1, // 当前页码
      // missionList: [
      //   {
      //     id: 0,
      //     label: '2021-5-1',
      //   },{
      //     id: 1,
      //     label: '2021-5-2',
      //   },{
      //     id: 2,
      //     label: '2021-5-3',
      //   },
      // ], // 任务架次列表
      // photoList: [
      //   {},
      //   {},
      //   {}
      // ], // 图片列表
    }
  },
  methods: {
    // 切换显示状态
    changeModalShow() {
      this.$emit('change', false);
    },
    // 点击图片
    handleClickPic(item) {
      this.activeIndex = item.id;
      this.$emit("handleClickPhoto", item)
      
    },
    // 切换页码
    changePage(type) {
      if (type == 'decrease') {
        this.currPage == 1 ? this.currPage = this.totalpage : this.currPage--;
      } else {
        this.currPage == this.totalpage ? this.currPage = 1 : this.currPage++;
      }
    },
  },
}
</script> 

<style lang="scss" scoped>
::-webkit-scrollbar {
  display: none;
}
.modal {
  position: absolute;
  right: 0;
  top: 0;
  width: 4.8rem;
  height: 100%;
  margin-right: -4.8rem;
  padding: 0 0.16rem;
  box-sizing: border-box;
  @include borderSolidLeft(1px, "op2MainColor");
  background: rgba(5, 26, 40, 0.8);
  transition: cubic-bezier(0, 0, 0.2, 1), .2s;
  z-index: 999;
  &.show {
    margin-right: 0;
  }
  /deep/.input__default {
    .el-input__inner {
      height: 0.32rem;
      line-height: 0.32rem;
      color: #fff;
      border-radius: 2px;
      @include borderColor("op4MainColor");
    }
    .el-input__inner:focus {
      @include borderColor("op8MainColor");
      .el-input-group__append {
        @include borderColor("op4MainColor");
      }
    }
    .el-input-group__append {
      padding: 0;
      width: 0.32rem;
      text-align: center;
      font-family: "Microsoft YaHei Light";
      font-weight: 300;
      font-size: 0.14;
      color: #fff;
      @include borderColor("op4MainColor");
      @include backgroundColor("op1MainColor");
    }
    input::-webkit-outer-spin-button,
    input::-webkit-inner-spin-button {
      -webkit-appearance: none !important;
      appearance: none !important;
      margin: 0 !important;
    }
  }
  &-title {
    width: 100%;
    height: 0.4rem;
    margin-bottom: 0.16rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: transparent;
    user-select: none;
    span {
      font-weight: 300;
      font-size: 0.14rem;
      line-height: 0.22rem;
      color: #fff;
    }
    .close-icon {
      font-size: 0.14rem;
      @include fontColor("op8MainColor");
      cursor: pointer;
    }
    .close-icon::after {
      content: '\2716';
    }
    .close-icon:hover {
      @include fontColor("mainColor");
    }
  }
  &-input {
    width: 100%;
    height: 0.32rem;
    display: flex;
    margin-bottom: 0.16rem;
    justify-content: space-between;
    user-select: none;
    &-name {
      width: 0.86rem;
      min-width: 86px;
      margin-right: 0.08rem;
      display: flex;
      align-items: center;
      span {
        height: 0.16rem;
        line-height: 0.16rem;
        font-weight: 300;
        font-size: 0.14rem;
        color: #fff;
      }
      img {
        width: 0.16rem;
        height: 0.16rem;
        cursor: pointer;
      }
    }
    .input-main {
      @extend .input__default;
      width: 3.54rem;
    }
  }
  &-pic--list {
    height: calc(100% - 1.6rem);
    overflow-y: auto;
    user-select: none;
    &-item {
      width: 100%;
      height: 2.86rem;
      padding: 0.02rem;
      margin-bottom: 0.12rem;
      box-sizing: border-box;
      text-align: center;
      cursor: pointer;
      border: 2px solid transparent;
      transition: linear .1s;
      img {
        width: 100%;
        height: 2.52rem;
      }
      span {
        width: 100%;
        font-weight: 300;
        font-size: 0.14rem;
        line-height: 0.32rem;
        text-align: center;
        color: #fff;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      &.active {
        @include borderSolid(2px, "op6MainColor");
        @include backgroundColor("op2MainColor");
      }
    }
  }
  &-page {
    display: flex;
    margin: 0.16rem 0;
    float: right;
    align-items: center;
    font-weight: 300;
    text-align: center;
    color: #fff;
    .total {
      font-size: 0.12rem;
      margin-right: 0.16rem;
    }
    .pagination {
      width: 0.9rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.16rem;
      .arrow {
        width: 0.08rem;
        height: 0.08rem;
        border-top: 1px solid;
        border-right: 1px solid;
        @include borderColor('op8MainColor');
        cursor: pointer;
      }
      .arrow:hover {
        @include borderColor('mainColor');
      }
      .left_arrow {
        @extend .arrow;
        transform: rotate(-135deg);
      }
      .right_arrow {
        @extend .arrow;
        transform: rotate(45deg);
      }
      .page_input {
        @extend .input__default;
        width: 0.38rem;
        /deep/.el-input__inner {
          height: 0.24rem !important;
          padding: 0;
          text-align: center;
        }
      }
    }
  }
  /deep/.el-select-dropdown {
    position: absolute;
    border-radius: 2px;
    background: rgba(5, 29, 40, 0.9);
    @include borderSolid(1px, "op8MainColor");
    box-shadow: 0 2px 12px 0 rgba(0,0,0,.1);
    box-sizing: border-box;
    // margin-top: 0.1rem;
    // .el-scrollbar__wrap {
    //   margin-bottom: -17px !important;
    // }
    .el-select-dropdown__item {
      color: rgba(255, 255, 255, 0.8);
      &.hover {
        background: none;
      }
      &.selected {
        @include fontColor("op6MainColor");
        @include backgroundColor("op1MainColor");
      }
    }
    .el-select-dropdown__item:hover {
      color: #fff;
      @include backgroundColor("op2MainColor");
    }
    .popper__arrow {
      display: none;
    }
  }
}
.modal-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 998;
  &.hide {
    display: none;
  }
}
</style>
<style lang="scss">
.el-popover {
  color: #fff;
  @include borderColor("op8MainColor");
  border-radius: 2px;
  background: rgba(5, 26, 40, 0.9);
  user-select: none;
  .popper__arrow {
    display: none;
  }
  // .popper__arrow {
  //   @include borderSolidBottom(6px, "op2MainColor");
  // }
  // .popper__arrow::after {
  //   @include borderSolidBottom(6px, "op2MainColor");
  // }
}
</style>