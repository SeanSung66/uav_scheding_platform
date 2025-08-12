<template>
  <div class="misstion-header-wrap">
    <slot></slot>
  </div>
</template>
<script>
export default {
  props: {
    index: Number,
    activeIndex: Number,
  },
  data() {
    return {};
  },
};
</script>
<style lang="scss" scoped>
.misstion-header-wrap {
  min-height: 0.4rem;
  display: flex;
  padding: 0 0.16rem;
  align-items: center;
  @include borderSolidBottom(1px, "op2MainColor");
  justify-content: space-between;
  flex-wrap: wrap;
  @include backgroundColor("op04MainColor");
  span {
    height: 0.19rem;
    text-align: center;
    font-size: .14rem;
    font-family: Microsoft YaHei;
    font-weight: 400;
    line-height: 0.19rem;
    color: rgba(255, 255, 255, 0.8);
    display: inline-block;
    word-break: keep-all;
  }
  img {
    width: 0.16rem;
    height: 0.16rem;
    cursor: pointer;
    margin-right: 0.16rem;
  }
  .btn-upload {
    height: 0.24rem;
    padding: 0 0.1rem;
    margin-left: 1.48rem;
    line-height: 0.24rem;
    border-radius: 4px;
    color: #000;
    @include borderSolid(1px, "mainColor");
    @include backgroundColor("mainColor");
    cursor: pointer;
  }
  .btn-img {
    // width: 0.48rem;
  }
  // .btn-container {
  //   display: flex;
  //   width: 1.5rem;
  //   align-items: center;
  //   justify-content: space-between;
  //   .btn-upload {
  //     height: 0.24rem;
  //     padding: 0 0.1rem;
  //     margin-right: 0.16rem;
  //     line-height: 0.24rem;
  //     border-radius: 4px;
  //     color: #000;
  //     @include borderSolid(1px, "mainColor");
  //     @include backgroundColor("mainColor");
  //     cursor: pointer;
  //   }
  //   .btn-img {
  //     width: 0.48rem;
  //   }
    
  // }
}
</style>