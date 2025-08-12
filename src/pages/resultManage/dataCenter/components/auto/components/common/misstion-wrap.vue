<template>
  <div :class="['misstion-wrap', { active: activeIndex === index }]">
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
.misstion-wrap {
  width: 100%;
  box-sizing: border-box;
  background: none;
  display: flex;
  flex-direction: column;
  @include borderSolidBottom(1px, "op2MainColor");
  &.active {
    @include backgroundColor("op1MainColor");
    @include borderSolidRight(2px, "mainColor");
  }
  /deep/ .el-checkbox__input.is-checked{
    background: none;
    .el-checkbox__inner {
      @include borderSolid(1px, "mainColor");
      &::after {
        border-color: #051b34;
      }
    }
  }
}
</style>