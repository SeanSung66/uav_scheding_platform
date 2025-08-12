<template>
  <div class="mark-list">
    <div class="title">
      <UnitSelect
        v-model="unitValue"
        :unitOptions="unitOptions"
        @change="handleUnitValueChange"
      />
      <span class="title-icon">
        <i
          v-if="!isUpdateOrAddTags"
          class="el-icon-search icon"
          @click="isShowSearch = !isShowSearch"
        ></i>
        <i
          v-if="isShowMarkListSetting"
          class="el-icon-setting"
          @click="isUpdateOrAddTags = !isUpdateOrAddTags"
        ></i>
      </span>
    </div>
    <div
      v-if="isShowSearch"
      class="search"
    >
      <el-input
        v-model="markName"
        placeholder="请输入标签名称"
        suffix-icon="el-icon-search"
        size="mini"
        clearable
        @input="handleMarkNameInput"
      />
    </div>
    <div class="list-wrap" :style="{ height: isShowSearch ? 'calc(100% - 1rem)' : 'calc(100% - .4rem)'  }">
      <MarkCheckedList
        v-if="isShowCheckedList"
        :markList="showMarkList"
        :checkedCopyMarkList="checkedCopyMarkList"
        :curMarkItemId="curMarkItemId"
        @handle-mark-list-click="handleMarkListClick"
      />
      <MarkNormalList
        v-else-if="!isUpdateOrAddTags"
        :markList="showMarkList"
        :curMarkItemId="curMarkItemId"
        @handle-mark-list-click="handleMarkListClick"
      />
      <MarkEditList
        v-else
        :markList="markList"
        @handle-add-mark-item="handleAddMarkItem"
        @handle-delete-mark-item="handleDeleteMarkItem"
        @input-limit="inputLimit"
        @handle-cancel-mark-list="handleCancelMarkList"
        @handle-save-mark-list="handleSaveMarkList"
      />
    </div>
  </div>
</template>

<script>
import MarkNormalList from "./markNormalList.vue";
import MarkCheckedList from "./markCheckedList.vue";
import MarkEditList from "./markEditList.vue";
import UnitSelect from "../unitSelect.vue";
import { debounce } from "@/units.js";

export default {
  components: {
    MarkNormalList,
    MarkCheckedList,
    MarkEditList,
    UnitSelect
  },
  props: {
    markList: {
      type: Array
    },
    checkedCopyMarkList: {
      type: Array
    },
    curMarkItemId: {
      type: Number,
    },
    isShowMarkListSetting: {
      type: Boolean
    },
    isShowCheckedList: {
      type: Boolean
    },
  },
  data() {
    return {
      isUpdateOrAddTags: false,
      isShowSearch: false,
      markName: undefined,  // 标签搜索
      showMarkList: this.markList || [],  // 展示标签的列表
      unitOptions: [],  // 单位列表
      unitValue: 0,  // 当前单位值
    };
  },
  watch: {
    markList(newList, oldList) {
      this.showMarkList = this.markList
    }
  },
  async mounted() {
    await this.getUnitList();
  },
  methods: {
    handleMarkListClick(item) {
      this.$emit("handle-mark-list-click", item);
    },
    handleAddMarkItem() {
      this.$emit("handle-add-mark-item");
    },
    handleDeleteMarkItem(index) {
      this.$emit("handle-delete-mark-item", index);
    },
    inputLimit(item, index, list) {
      this.$emit("input-limit", item, index, list);
    },
    handleCancelMarkList() {
      this.isUpdateOrAddTags = !this.isUpdateOrAddTags
      this.$emit("handle-cancel-mark-list");
    },
    handleSaveMarkList(localMarkList) {
      // this.isUpdateOrAddTags = !this.isUpdateOrAddTags
      this.$emit("handle-save-mark-list", localMarkList);
    },
    handleUnitValueChange(val) {
      this.$emit("handle-unit-value-change", val)
    },
    // 刷选标签列表
    handleMarkNameInput: debounce(function(queryString) {
      this.showMarkList = this.markList.filter((item) => {
        return item.name.toLowerCase().indexOf(queryString.toLowerCase()) !== -1
      })
    }, 300),
    async getUnitList() {
      const { code, param, msg } = await this.$post("/sysUnit/listSysUnitBy", {
        pageSize: 999,
        pageNo: 1
      });
      if (code === 20000) {
        this.unitOptions = param.sysUnitEntityIPage.records.map(item => ({
          label: item.name,
          value: item.id
        }));
        this.unitValue = this.unitOptions[0].value;
        this.handleUnitValueChange(this.unitValue)
      } else {
        this.$message.error(msg);
      }
    },
  }
};
</script>

<style lang='scss' scoped>
@mixin baseTitle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 0.38rem;
  padding: 0 0.16rem 0 0;
  @include backgroundColor("op04MainColor");
  @include borderSolidBottom(1px, "op2MainColor");
}

@mixin baseIconStyle {
  font-size: 0.16rem;
  @include fontColor("mainColor");
  cursor: pointer;
}

.mark-list {
  width: 2.38rem;
  height: 100%;
  @include borderSolidRight(1px, "op2MainColor");
  // overflow: auto;
  .title {
    @include baseTitle;
    .title-icon {
      [class*="el-icon"] {
        @include baseIconStyle;
        margin-left: .05rem;
      }
    }
  }
  .search {
    display: flex;
    padding: 0.16rem;
    /deep/ .el-icon-search {
      @include fontColor("mainColor");
    }
  }
}
</style>