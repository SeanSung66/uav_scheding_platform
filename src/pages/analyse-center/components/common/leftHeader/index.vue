<template>
  <div class="defecting-header">
    <div
      class="dropdown"
      style="width: 1.8rem;"
    >
      <el-dropdown
        trigger="click"
        @command="handleCommand"
      >
        <span class="el-dropdown-link ">
          {{dropMenuMode}}<i class="el-icon-arrow-down el-icon--right"></i>
        </span>
        <el-dropdown-menu slot="dropdown">
          <el-dropdown-item command="设备台账">设备台账</el-dropdown-item>
          <el-dropdown-item command="任务列表">任务列表</el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
      <i
        v-if="isShowAIRecord"
        class="el-icon-files header-icon"
        title="识别记录"
        @click="showAIRecord"
      ></i>
    </div>
    <div class="search">
      <el-input
        v-if="searchShow"
        :value="searchText"
        @input="handleSearchInput"
      ></el-input>
      <img
        title="搜索"
        :src="require(`../../../image/${$store.state.themes}/search.svg`)"
        alt=""
        @click="changeSearchShow"
      />
      <img
        v-if="headerType === 'meterReading' || headerType === 'thermometry'"
        class="icon"
        :src="require(`../../../image/${$store.state.themes}/set.svg`)"
        alt=""
        @click="openSet"
      />
      <!-- <img
        style="margin-left: 5px"
        title="上传"
        :src="require(`../../../image/${$store.state.themes}/upload.svg`)"
        @click="uploadPartsPic"
      /> -->
      <i
        title="下载"
        class="el-icon-download icon"
        @click="download"
      ></i>
      <i
        title="删除"
        class="el-icon-delete icon"
        @click="deletePartsPic"
      ></i>
      <i
        title="重置"
        class="el-icon-refresh-right icon"
        :class="loading ? 'disabled': ''"
        @click="resetAI"
      ></i>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    headerType: {
      type: String,
    },
    searchText: {
      type: String,
      default: ""
    },
    searchShow: {
      type: Boolean,
      default: false
    },
    isShowAIRecord: {
      type: Boolean,
      default: false
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      dropMenuMode: "设备台账"
    };
  },
  methods: {
    handleCommand(command) {
      if(this.dropMenuMode === command) {
        return
      }
      this.dropMenuMode = command;
      this.$emit("handle-command", command);
    },
    handleSearchInput(value) {
      this.$emit("handle-search-input", value);
    },
    showAIRecord() {
      this.$emit("show-ai-record");
    },
    changeSearchShow() {
      this.$emit("change-search-show");
    },
    openSet() {
      this.$emit("open-set");
    },
    uploadPartsPic() {
      this.$emit("upload-parts-pic");
    },
    download() {
      this.$emit("download");
    },
    deletePartsPic() {
      this.$emit("delete-tree-photo");
    },
    resetAI() {
      this.$emit("reset-ai");
    }
  }
};
</script>

<style lang="scss" scoped>
.defecting-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 3.6vh;
  line-height: 3.6vh;
  padding-top: 0.06rem;
  padding-left: 0.16rem;
  box-sizing: border-box;
  font-size: 0.14rem;
  color: rgba(255, 255, 255, 0.8);
  .dropdown {
    /deep/ .el-dropdown {
      color: #fff;
    }
  }
  /deep/ .el-dropdown-link {
    cursor: pointer;
  }
  .search {
    margin-right: 0.2rem;
    display: flex;
    height: 90%;
    align-items: center;
    @include fontColor("mainColor");
    img {
      cursor: pointer;
    }
    .icon {
      margin-left: 0.05rem;
      cursor: pointer;
    }
    /deep/.el-input {
      margin-right: 0.1rem;
    }
    /deep/.el-input__inner {
      height: 100%;
      vertical-align: middle;
    }
  }
}
</style>