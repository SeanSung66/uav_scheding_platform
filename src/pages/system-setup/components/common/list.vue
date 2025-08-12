<template>
  <div class="container">
    <div class="title">{{title}}</div>
    <ul class="list">
      <li
        class="list-item"
        v-for="(item, i) of data"
        :key="i"
        :class="{ active: isActive === i }"
        @click="handleClick(item, i)"
        :title="item.name"
      >
        {{ item.name }}
      </li>
    </ul>
  </div>
</template>

<script>
export default {
  data() {
    return {
      isActive: 0
    }
  },
  props: {
    title: String,
    data: Array
  },
  methods: {
    handleClick(item, i) {
      this.isActive = i;
      this.$emit('click', item.id)
    }
  },
}
</script>

<style lang="scss" scoped>
  .container {
    width: 2.4rem;
    height: 100vh;
    @include borderSolidRight(1px, "op2MainColor");
    .title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 0.4rem;
      color: rgba(255, 255, 255, 0.8);
      line-height: 0.4rem;
      @include borderSolidBottom(1px, "op2MainColor");
      padding: 0 0.12rem 0 0.16rem;
      .authority-add-role-icon {
        position: relative;
        width: 0.16rem;
        height: 0.16rem;
        @include borderSolid(1px, "mainColor");
        border-radius: 2px;
        cursor: pointer;
        &::after,
        &::before {
          content: " ";
          @include backgroundColor("mainColor");
          display: block;
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          margin: auto;
        }
        &::after {
          height: 8px;
          width: 2px;
        }
        &::before {
          height: 2px;
          width: 8px;
        }
      }
    }
    .list {
      height: 80%;
      width: 100%;
      overflow: scroll;
      .list-item {
        height: 0.4rem;
        width: 100%;
        line-height: 0.4rem;
        padding: 0 0.16rem;
        font-size: 0.15rem;
        color: rgba(255, 255, 255, 0.8);
        @include borderSolidBottom(1px, "op2MainColor");
        box-sizing: border-box;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        user-select: none;
      }
      .list-item:hover {
        @include backgroundColor("op2MainColor");
      }
      .active {
        @include backgroundColor("op2MainColor");
        @include fontColor("mainColor");
      }
    }
  }
</style>