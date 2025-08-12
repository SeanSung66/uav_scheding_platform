<template>
  <div class="air-header" @click.stop="edit = false">
    <i class="el-icon-arrow-left left-go" @click="goback"></i>
    <span><slot></slot></span>
  </div>
</template>
<script>
export default {
  data() {
    return {};
  },
  methods: {
      goback() {
        this.$emit('go-back')
      }
  }
};
</script>

<style lang="scss" scoped>
.air-header {
  height: 0.4rem;
  display: flex;
  position: relative;
  padding: 0 0.16rem;
  align-items: center;
  @include borderSolidBottom(1px, "op2MainColor");
  justify-content: space-between;
  @include backgroundColor("op04MainColor")
  .left-go {
    cursor: pointer;
    position: absolute;
    top: 50%;
    transform: translate(-50%, -50%);
    @include fontColor("mainColor");
  }
  img {
    width: 0.2rem;
    height: 0.2rem;
  }
  span {
    margin-left: 0.3rem;
    height: 0.19rem;
    text-align: center;
    font-size: 0.16rem;
    font-family: Microsoft YaHei;
    font-weight: 400;
    line-height: 0.19rem;
    color: rgba(255, 255, 255, 0.8);
    opacity: 1;
  }
}
</style>