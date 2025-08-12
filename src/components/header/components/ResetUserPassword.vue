<template>
  <div class="change-info">
    <el-form label-position="top" label-width="80px" :model="formLabelAlign">
      <el-form-item label="原密码">
        <el-input
          type="password"
          autocomplete="off"
          :class="isOriginPasswordError ? 'input-password-error' : ''"
          :value="formLabelAlign.originPassword"
          @input="handleOriginPasswordInput"
        ></el-input>
        <span style="color: #fe3737" v-if="isOriginPasswordError">{{
          errorMsg
        }}</span>
      </el-form-item>
      <el-form-item label="新密码">
        <el-input
          type="password"
          autocomplete="off"
          show-password
          :value="formLabelAlign.newPassword"
          @input="handleNewPasswordInput"
        ></el-input>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
export default {
  props: {
    newPassword: String,
    originPassword: String,
    errorMsg: String,
    isOriginPasswordError: Boolean,
  },
  data() {
    return {
      formLabelAlign: {
        originPassword: this.originPassword,
        newPassword: this.newPassword,
      },
    };
  },
  watch: {
    newPassword(nextValue) {
      if (!nextValue) {
        this.formLabelAlign.newPassword = "";
      }
    },
    originPassword(nextValue) {
      if (!nextValue) {
        this.formLabelAlign.originPassword = "";
      }
    },
  },
  methods: {
    handleOriginPasswordInput(value) {
      this.formLabelAlign.originPassword = value;
      this.$emit("handleOriginPasswordInput", value);
    },
    handleNewPasswordInput(value) {
      this.formLabelAlign.newPassword = value;
      this.$emit("handleNewPasswordInput", value);
    },
  },
};
</script>

<style lang="scss">
.input-password-error {
  .el-input__inner {
    border-color: #fe3737 !important;
  }
}
</style>