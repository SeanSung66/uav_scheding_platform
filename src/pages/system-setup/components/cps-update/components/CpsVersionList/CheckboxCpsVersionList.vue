<template>
  <el-checkbox-group
    v-model="checkedFrom.checkedCpsVersionList"
    @change="handleCheckedCpsVersionChange"
  >
    <el-checkbox
      v-for="(item, i) in cpsVersionList"
      :key="i"
      :label="item.id"
    >
      <CpsVersionItem v-bind="item" />
    </el-checkbox>
  </el-checkbox-group>
</template>

<script>
import CpsVersionItem from "./common/CpsVersionItem";
export default {
  props: {
    checkedFrom: {
      type: Object,
      default: () => {}
    },
    cpsVersionList: {
      type: Array,
      default: () => []
    }
  },
  components: {
    CpsVersionItem
  },
  methods: {
    handleCheckedCpsVersionChange(val) {
      this.$emit("handle-checked-cps-version-change", val);
    }
  }
};
</script>

<style lang="scss" scoped>
.el-checkbox-group {
  /deep/ .el-checkbox {
    display: flex;
    align-items: center;
    width: 100%;
    padding: 0.16rem;
    @include borderSolidBottom(1px, "op2MainColor");
  }
  /deep/ .el-checkbox__label {
    width: calc(100% - 0.24rem);
  }
}
</style>