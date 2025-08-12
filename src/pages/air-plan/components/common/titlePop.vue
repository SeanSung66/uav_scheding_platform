<template>
  <div>
    <div
      class="pop-container"
      v-for="(item, i) in data"
      :key="i"
      :style="{ left: item.left, top: item.top }"
    >
      <div class="pop-item" v-show="item.alwaysShow ? true : item.showPop">
        <div class="pop-box" :style="`border-bottom-color: ${color}`">
          <span>{{item.label}}</span>
        </div>
        <div class="pop-arrow" :style="`border-top-color: ${color}`"></div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    data: {
      type: Array,
    },
    color: {
      default: '#FFDD00',
      type: String,
    }
  },
}
</script>

<style lang="scss" scoped>
.pop-container {
  position: absolute;
  display: flex;
  pointer-events: none;
  .pop-item {
    margin-top: -34px;
    margin-left: -50%;
    .pop-box {
      height: 22px;
      padding: 0 8px;
      margin-bottom: 12px;
      background: rgba(5, 29, 40, 0.8);
      border-bottom: 2px solid;
    }
    .pop-arrow {
      width: 0;
      height: 0;
      margin-left: calc(50% - 5px);
      border-left: 5px solid transparent;
      border-right: 5px solid transparent;
      border-top: 8px solid;
    }
  }
}
</style>