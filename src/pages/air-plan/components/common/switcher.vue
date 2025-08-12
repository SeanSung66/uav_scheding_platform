<template>
  <div>
    <div class="misstion-name">
      <img
        src='../images/left.png'
        class="switch-btn"
        @click="switchPoint('last')"
      />
      <slot name="title"></slot>
      <img
        src='../images/right.png'
        class="switch-btn"
        @click="switchPoint('next')"
      />
    </div>
    <slot name="content"></slot>
  </div>
</template>

<script>
export default {
  data() {
    return {
      index: 0,
    }
  },
  methods: {
    switchPoint(action) {
      this.$emit('click', action)
    },
  },
}
</script>

<style lang="scss" scoped>
  .misstion-name {
    display: flex;
    height: 0.4rem;
    @include borderSolidTop(1px, "op2MainColor");
    @include borderSolidBottom(1px, "op2MainColor");
    // margin-top: 0.16rem;
    padding: 0 0.16rem;
    font-size: 0.14rem;
    font-family: Microsoft YaHei;
    font-weight: 300;
    line-height: 0.2rem;
    color: #FFFFFF;
    justify-content: space-between;
    align-items: center;
    .switch-btn {
      width: 0.2rem;
      height: 0.2rem;
      cursor: pointer;
    }
  }
</style>