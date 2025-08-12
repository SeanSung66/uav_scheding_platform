<template>
  <div class="img-viewer">
    <div class="close-btn" @click="handleClose">
      <i class="el-icon-close"></i>
    </div>
    <div class="img-display">
      <div class="switch-left" @click="handleSwitchPic('left')">
        <div class="btn" v-show="haveSwitchList">
          <div class="left_arrow"></div>
          <span>上一张</span>
        </div>
      </div>
      <div class="viewer-main">
        
        <img :src="imgList[currImgIndex].url" alt="">
      </div>
      <div class="switch-right" @click="handleSwitchPic('right')">
        <div class="btn" v-show="haveSwitchList">
          <span>下一张</span>
          <div class="right_arrow"></div>
        </div>
      </div>
    </div>
    <div class="title-container">
      <div class="title-main">
        <div class="title">
          <span class="name">{{imgList[currImgIndex].name}}</span>
          <span class="index">{{currImgIndex + 1}}/{{imgList.length}}</span>
        </div>
        <div class="delete-btn" v-if="haveDelBtn" @click="handleDlete">
          <i class="el-icon-delete"></i>
          <span>删除</span>
        </div>
      </div>
    </div>
    <div class="img-list" v-if="haveSwitchList">
      <div class="switch-btn" @click="handleSwitchPicList('left')">
        <div class="triangle-left"></div>
      </div>
      <div class="list-container">
        <div id="picList" class="list-main">
          <div class="list-item" v-for="(item, i) in imgList" :key="i" @click="handleClickImg(item, i)">
            <div :class="['img-container', {'active': currImgIndex == i}]">
              <img :src="item.url" alt="">
            </div>
            <span>{{item.name}}</span>
          </div>
        </div>
      </div>
      <div class="switch-btn" @click="handleSwitchPicList('right')">
        <div class="triangle-right"></div>
      </div>
    </div>
    <div class="btn-container" v-if="haveBtn">
      <div class="btn-cancel" @click="handleClose">
        <span>取消</span>
      </div>
      <div class="btn-save" @click="handleSave">
        <span>保存</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    haveSwitchList: {
      default: true,
      type: Boolean,
    },
    haveBtn: {
      default: true,
      type: Boolean
    },
    haveDelBtn: {
      default: false,
      type: Boolean
    },
    imgList: Array,
  },
  data() {
    return {
      currImgIndex: 0,
      picListIndex: 0,
    }
  },
  watch: {
    picListIndex(val) {
      let picList = document.getElementById('picList');
      picList.style.left = -6.8*val + "rem";
    },
    imgList(val) {
      if (this.currImgIndex >= val.lengrh) {
        this.currImgIndex = val.length - 1
      }
      let maxPicListIndex = val.length / 5 - 1;
      if (this.picListIndex >= maxPicListIndex) {
        this.picListIndex = maxPicListIndex
      }
    }
  },
  methods: {
    handleClose() {
      this.$emit("close")
    },
    handleSave() {
      this.$emit("save")
    },
    handleDlete() {
      this.$emit("delete", this.imgList[this.currImgIndex])
    },
    handleSwitchPic(type) {
      if (type == 'left') {
        this.currImgIndex = this.currImgIndex == 0 ? 0 : this.currImgIndex-1;
        // if (this.currImgIndex % 5 == 4) {
        //   this.handleSwitchPicList(type)
        // }
      } else {
        this.currImgIndex = this.currImgIndex == this.imgList.length - 1 ? this.currImgIndex : this.currImgIndex+1;
        // if (this.currImgIndex % 5 == 0) {
        //   this.handleSwitchPicList(type)
        // }
      }
      this.picListIndex = Math.floor(this.currImgIndex / 5);
    },
    handleSwitchPicList(type) {
      if (type == 'left') {
        this.picListIndex = this.picListIndex <= 0 ? 0 : this.picListIndex-1;
      } else {
        let maxPicListIndex = this.imgList.length / 5 - 1;
        this.picListIndex = this.picListIndex >= maxPicListIndex ? this.picListIndex : this.picListIndex+1;
      }
    },
    handleClickImg(item, i) {
      this.currImgIndex = i;
      this.picListIndex = Math.floor(i / 5);
    },
  },
}
</script>

<style lang="scss" scoped>
.img-viewer {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: rgba(5, 26, 40, 0.8);
  backdrop-filter: blur(20px);
  z-index: 99999;
  .close-btn {
    position: absolute;
    top: 0.15rem;
    right: 0.3rem;
    width: 0.4rem;
    height: 0.4rem;
    display: flex;
    line-height: 0.4rem;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    font-size: 0.2rem;
    @include backgroundColor("op2MainColor");
    cursor: pointer;
    /deep/.el-icon-close {
      margin-left: 0;
    }
  }
  .close-btn:hover {
    @include fontColor("op8MainColor");
    // @include backgroundColor("op4MainColor");
  }
  .img-display {
    width: 100%;
    height: 5.76rem;
    // height: 7.2rem;
    display: flex;
    .switch {
      height: 100%;
      width: 100%;
      display: flex;
      align-items: center;
      cursor: pointer;
      transition: linear .2s;
      user-select: none;
      .btn {
        display: flex;
        align-items: center;
        // font-weight: 300;
        font-size: 0.14rem;
        @include fontColor("op8MainColor");
        .arrow {
          width: 0.34rem;
          height: 0.34rem;
          border-top: 2px solid;
          border-right: 2px solid;
          @include borderColor('op8MainColor');
        }
        .left_arrow {
          @extend .arrow;
          transform: rotate(-135deg);
        }
        .right_arrow {
          @extend .arrow;
          transform: rotate(45deg);
        }
      }
    }
    .switch:hover {
      .btn {
        @include fontColor("mainColor");
        .arrow {
          @include borderColor('mainColor');
        }
      }
    }
    .switch-left {
      @extend .switch;
      justify-content: flex-end;
      margin-right: 0.8rem;
    }
    .switch-right {
      @extend .switch;
      margin-left: 0.8rem;
    }
    .viewer-main {
      height: 100%;
      min-width: 7.68rem;
      // min-width: 9.6rem;
      display: flex;
      align-items: center;
      // @include borderSolid(1px, "mainColor");
      img {
        width: 100%;
      }
    }
  }
  .title-container {
    width: 100%;
    margin-top: 0.16rem;
    margin-bottom: 0.32rem;
    display: flex;
    justify-content: center;
    user-select: none;
    .title-main {
      position: relative;
      width: 7.68rem;
      // width: 9.6rem;
      text-align: center;
      .title {
        font-size: 0.14rem;
        .name {
          margin-right: 0.16rem;
          color: #fff;
        }
        .index {
          color: rgba(255, 255, 255, 0.6);
        }
      }
      .delete-btn {
        position: absolute;
        top: 0;
        right: 0;
        font-size: 0.14rem;
        color: rgba(254, 55, 55, 0.9);
        cursor: pointer;
        i {
          margin-right: 0.08rem;
        }
      }
      .delete-btn:hover {
        color: rgba(254, 55, 55, 1);
      }
    }
  }
  .img-list {
    width: 100%;
    height: 1.18rem;
    margin-bottom: 0.24rem;
    display: flex;
    align-items: center;
    justify-content: center;
    user-select: none;
    .switch-btn {
      width: 0.48rem;
      height: 0.48rem;
      margin-bottom: 0.28rem;
      display: flex;
      align-items: center;
      justify-content: center;
      @include backgroundColor("op1MainColor");
      border-radius: 50%;
      cursor: pointer;
      transition: cubic-bezier(0, 0, 0.2, 1), .2s;
      .triangle {
        width: 0;
        height: 0;
        border-top: 0.08rem solid transparent;
        border-bottom: 0.08rem solid transparent;
      }
      .triangle-left {
        @extend .triangle;
        @include borderSolidRight(0.08rem, "op8MainColor");
        margin-right: 0.04rem;
      }
      .triangle-right {
        @extend .triangle;
        @include borderSolidLeft(0.08rem, "op8MainColor");
        margin-left: 0.04rem;
      }
    }
    .switch-btn:hover {
      @include backgroundColor("op2MainColor");
      .triangle-left {
        @include borderSolidRight(0.08rem, "mainColor");
      }
      .triangle-right {
        @include borderSolidLeft(0.08rem, "mainColor");
      }
    }
    .list-container {
      position: relative;
      width: 6.64rem;
      height: 100%;
      margin: 0 0.48rem;
      overflow: hidden;
      .list-main {
        position: absolute;
        left: 0;
        // width: 6.64rem;
        height: 100%;
        display: flex;
        justify-content: space-between;
        transition: cubic-bezier(0, 0, 0.2, 1), .2s;
        .list-item {
          height: 100%;
          margin-right: 0.16rem;
          display: flex;
          flex-direction: column;
          text-align: center;
          justify-content: space-between;
          cursor: pointer;
          .img-container {
            width: 1.2rem;
            height: 0.9rem;
            box-sizing: border-box;
            border: 1px transparent;
            // @include borderSolid(1px, "mainColor");
            img {
              width: 100%;
              height: 100%;
              object-fit: cover;
            }
            &.active {
              // @include borderColor("mainColor");
              @include borderSolid(1px, "mainColor");
            }
          }
        }
      }
    }
  }
  .btn-container {
    width: 100%;
    display: flex;
    justify-content: center;
    .btn {
      width: 0.6rem;
      height: 0.32rem;
      margin: 0 0.08rem;
      border-radius: 0.04rem;
      @include borderSolid(1px, "op6MainColor");
      font-size: 0.14rem;
      line-height: 0.32rem;
      text-align: center;
      align-items: center;
      cursor: pointer;
      transition: cubic-bezier(0, 0, 0.2, 1), .2s;
    }
    .btn-cancel {
      @extend .btn;
      @include fontColor("op8MainColor");
      background: transparent;
    }
    .btn-save {
      @extend .btn;
      color: #051a28;
      @include backgroundColor("mainColor");
    }
    .btn-cancel:hover {
      @include fontColor("mainColor");
      @include borderSolid(1px, "op8MainColor");
    }
    .btn-save:hover {
      @include backgroundColor("op8MainColor");
    }
  }
}
</style>