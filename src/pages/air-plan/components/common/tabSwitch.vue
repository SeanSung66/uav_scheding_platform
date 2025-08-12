<template>
  <div class="tab-container">
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane
        v-for="(item, i) in data"
        :key="i"
        :label="item.label"
        :name="item.name"
        :disabled="item.disabled"
        :lazy="true"
      >
        <slot
          :name="item.name"
        ></slot>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
export default {
  data() {
    return {
      activeName: ''
    }
  },
  props: {
    data: Array,
    defaultTab: String,
  },
  watch: {
    defaultTab(value) {
      this.activeName = value
    }
  },
  methods: {
    handleClick(tab, event) {
      // console.log(this.activeName);
      this.$emit('click', this.activeName)
    }
  },
}
</script>

<style lang="scss" scoped>
.tab-container{
  /deep/.el-tabs {
    .el-tabs__header {
      height: 0.4rem;
      @include borderSolidBottom(1px, "op2MainColor");
      margin: 0;
      padding: 0 0.16rem;
      .el-tabs__nav-wrap {
        &::after {
          height: 1px;
          background: none;
        }
        .el-tabs__nav-scroll {
          display: flex;
          justify-content: space-between;
          .el-tabs__nav {
            width: 100%;
            transition: transform .2s;
            .el-tabs__active-bar {
              @include backgroundColor("mainColor");
            }
            .el-tabs__item {
              width: 50%;
              height: 0.4rem;
              line-height: 0.4rem;
              font-size: 0.14rem;
              text-align: center;
              color: rgba(255, 255, 255, 0.6);
            }
            .is-active {
              @include fontColor("mainColor");
            }
            .is-disabled {
              cursor: no-drop;
            }
          }
        }
      }
    }
    .el-tabs__content {
      overflow: visible;
    }
  }
}
</style>