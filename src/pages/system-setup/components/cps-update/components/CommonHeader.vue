<template>
  <header class="cps-update-header">
    <el-input
      v-if="isShowInputSearch"
      v-model="searchName"
      placeholder="请输入搜索名称"
      size="mini"
      clearable
      suffix-icon="el-icon-search"
      @input="handleInputSearch"
    />
    <div
      v-else
      class="cps-update-header_title"
      :style="{ cursor: back && 'pointer' }"
      @click="handleCpsHeaderBack"
    >
      <i
        v-if="back"
        class="el-icon-arrow-left"
      />
      <span>{{ headerName }}</span>
    </div>
    <div class="cps-update-header_operation">
      <i
        class="el-icon-search"
        @click="handleSearchClick"
      />
      <slot></slot>
    </div>
  </header>
</template>

<script>
import { debounce } from "@/units.js";

export default {
  props: {
    back: {
      type: Boolean,
      default: false
    },
    headerName: {
      type: String,
      default: "标题"
    }
  },
  data() {
    return {
      searchName: "",
      isShowInputSearch: false
    };
  },
  methods: {
    handleSearchClick() {
      this.isShowInputSearch = !this.isShowInputSearch;
    },
    handleCpsHeaderBack() {
      this.$emit('handle-cps-header-back');
    },
    handleInputSearch: debounce(function() {
      this.$emit("handle-input-search", this.searchName);
    }, 300)
  }
};
</script>

<style lang="scss" scoped>
.cps-update-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: calc(100% - 0.32rem);
  height: 0.39rem;
  padding: 0 0.16rem;
  @include borderSolidBottom(1px, "op2MainColor");
  @include backgroundColor("op04MainColor")
  .el-input {
    width: 2.88rem;
  }
  &_title {
    font-size: 0.14rem;
    color: rgba(255, 255, 255, 0.8);
  }
  &_operation {
    display: flex;
    align-items: center;
    font-size: 0.16rem;
    @include fontColor("mainColor");
    cursor: pointer;
  }
}
</style>