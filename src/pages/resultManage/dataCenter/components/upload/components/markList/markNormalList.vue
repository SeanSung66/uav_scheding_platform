<template>
  <ul
    class="list"
  >
    <li
      v-for="(item, i) in markList"
      :key="i"
      :data-id="item.id"
      :class="curMarkItemId === item.id ? 'active' : ''"
      :title="item.name"
      @click="handleMarkListClick(item)"
    >
      <i class="el-icon-document icon" title="有数据" v-if="item.isMission"></i>
      <img src="../../../../images/icon_empty.svg" class="icon"  title="无数据" v-else alt="">
      {{ item.name }}
    </li>
  </ul>
</template>

<script>
export default {
  props: {
    markList: {
      type: Array
    },
    curMarkItemId: {
      type: Number
    }
  },
  methods: {
    handleMarkListClick(item) {
      this.$emit("handle-mark-list-click", item);
    }
  }
};
</script>

<style lang="scss" scoped>
@mixin baseListStyle {
  height: 0.4rem;
  line-height: 0.4rem;
  padding: 0 0.16rem;
  margin-top: 0.08rem;
  background: transparent;
  cursor: pointer;
}

::-webkit-scrollbar {
  display: none; /* Chrome Safari */
}


.list {
  width: 2.38rem;
  max-height: 100%;
  overflow: auto;
  li {
    @include baseListStyle;
    background: transparent;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    word-break: break-all;
    box-sizing: border-box;
    &.active {
      @include backgroundColor("op1MainColor");
    }
  }
  .icon {
    margin-right: .1rem;
    width: .15rem;
    height: .15rem;
    vertical-align: middle;
  }
}
</style>