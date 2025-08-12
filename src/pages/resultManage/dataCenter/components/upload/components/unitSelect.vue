<template>
  <div class="upload-unit">
    <el-select
      :value="unitValue"
      placeholder="请选择单位"
      size="small"
      @change="handleChange"
    >
      <el-option
        v-for="item in unitOptions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      >
      </el-option>
    </el-select>
  </div>
</template>

<script>
export default {
  model: {
    prop: "unitValue",
    event: "change"
  },
  props: {
    unitValue: {
      type: Number
    },
    unitOptions: {
      type: Array
    }
  },
  data() {
    return {};
  },
  methods: {
    handleChange(value) {
      this.$emit("change", value);
    }
  }
};
</script>

<style lang="scss" scoped>
.upload-unit {
  // margin-bottom: 0.08rem;
  /deep/ .el-select__caret {
    @include fontColor("mainColor");
  }
  /deep/ .el-input__inner {
    border: none !important;
  }
  /deep/ .el-select {
    max-width: 1.8rem;
  }
}
</style>