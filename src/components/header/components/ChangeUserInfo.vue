<template>
  <div class="change-info">
    <el-form label-position="top" label-width="80px" :model="formLabelAlign">
      <el-form-item label="账号名">
        <el-input :value="formLabelAlign.accountName" @input="handleAccountNameInput"></el-input>
      </el-form-item>
      <el-form-item label="手机号">
        <el-input :value="formLabelAlign.phoneNumber" @input="handlePhoneNumberInput"></el-input>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
export default {
  props: {
    accountName: String,
    phoneNumber: String,
  },
  data() {
    return {
      formLabelAlign: {
        accountName: this.accountName,
        phoneNumber: this.phoneNumber,
      },
    };
  },
  // mounted() {
  //   console.log(this.formLabelAlign, 'check')
  //   console.log(this.accountName, 'check')
  //   console.log(this.phoneNumber, 'check')
  // },
  methods: {
    handleAccountNameInput(value) {
      this.formLabelAlign.accountName = value;
      this.$emit('handleAccountNameInput', value)
    },
    handlePhoneNumberInput(value) {
      this.formLabelAlign.phoneNumber = value;
      this.$emit('handlePhoneNumberInput', value);
    }
  }
};
</script>

<style lang="scss">
</style>