<template>
  <ul
    class="list"
  >
    <li
      v-for="(item, i) in markList"
      :key="i"
      :data-id="item.id"
      :class="getListClass(item)"
      :title="item.name"
      @click="handleMarkListClick(item)"
    >
      <span class="txt" :title="item.name">{{ item.name }}</span>
      <i class="el-icon-check icon" v-if="checkedCopyMarkList.some((checkedItem) => checkedItem.id === item.id)"></i>
    </li>
  </ul>
</template>

<script>
export default {
  props: {
    markList: {
      type: Array
    },
    checkedCopyMarkList: {
      type: Array
    },
    curMarkItemId: {
      type: Number
    }
  },
  computed: {
    getListClass() {
      return function(mark){
        if(this.curMarkItemId === mark.id) {
          return 'noWork'
        } else if(this.checkedCopyMarkList.some((checkedItem) => checkedItem.id === mark.id)) {
          return 'active'
        } else {
          return ""
        }
      }
    }
  },
  methods: {
    handleMarkListClick(item) {
      if(item.id === this.curMarkItemId) {
        this.$message.error("无法复制到当前任务");
        return
      }
      this.$emit("handle-mark-list-click", item);
    }
  }
};
</script>

<style lang="scss" scoped>
  ::-webkit-scrollbar {
    display: none; /* Chrome Safari */
  }


  .list {
    width: 2.38rem;
    max-height: 100%;
    overflow: auto;
    li {
      padding: 0 0.16rem;
      margin-top: 0.08rem;
      background: transparent;
      cursor: pointer;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: transparent;
      &.active {
        @include fontColor("mainColor");
      }
      &.noWork {
        color: #6d6a6a !important;
        cursor: not-allowed;
      }
      .txt {
        height: 0.4rem;
        line-height: 0.4rem;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        width: 75%;
        display: inline-block;
      }
      .icon {
        @include fontColor("mainColor");
      }
    }
  }
</style>