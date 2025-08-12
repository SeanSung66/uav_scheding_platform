<template>
  <MisstionHeaderWrap>
     <!-- v-if="!isMissionGroupChoose && !isDateChoose" -->
    <el-dropdown trigger="click" @command="changeShowType">
      <span class="el-dropdown-link">
        {{showTypeActive}}<i class="el-icon-caret-bottom"></i>
      </span>
      <el-dropdown-menu slot="dropdown">
        <el-dropdown-item
          v-for="item in showTypeList"
          :key="item.key"
          :command="item.name"
          :class="showTypeActive===item.name ? 'active':''"
        >
          {{item.name}}
        </el-dropdown-item>
      </el-dropdown-menu>
    </el-dropdown>
    <!-- <span v-show="mold" class="btn-upload" @click="handelCreate">新建记录</span> -->
    <div class="btn-img">
      <img :src="require('../images/'+$store.state.themes+'/search.svg')" @click="handleSearch" alt />
      <img :src="require('../images/'+$store.state.themes+'/delete.svg')" alt @click="handleShowDelete" />
      <i class="el-icon-menu icon" @click="handleShowMany"></i>
    </div>
  </MisstionHeaderWrap>
</template>
<script>
import MisstionHeaderWrap from "./common/misstion-header-wrap";
import { showTypeList } from "../../../../config";

export default {
  data() {
    return {
      showTypeList: showTypeList, // 任务展示形式
    };
  },
  props: {
    mold: Number,
    showTypeActive: String,
  },
  components: {
    MisstionHeaderWrap,
  },
  methods: {
    // 改变任务展示形式
    changeShowType(name) {
      this.$emit("update:showTypeActive", name)
    },
    handleSearch() {
      this.$emit("handle-search");
    },
    handleShowDelete() {
      this.$emit("handle-show-del");
    },
    handleShowMany() {
      this.$emit("handle-show-many");
    },
    handelCreate() {
      this.$emit("handel-create")
    },
    handleOpeartion() {
      this.$emit("handleOpeartion");
    }
  },
};
</script>
<style lang="scss" scoped>
  .el-dropdown-link {
    @include fontColor("mainColor");
  }
  /deep/ .el-dropdown{
    cursor: pointer;
  }
  .btn-img{
    .icon{
      font-size: .16rem;
      @include fontColor("mainColor");
      cursor: pointer;
      vertical-align: top;
    }
  }
</style>