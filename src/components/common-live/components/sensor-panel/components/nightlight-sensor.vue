<template>
  <div class="nightlight-sensor">
    <div class="nightlight-switch">
      开关
      <el-switch
        v-model="switchValue"
        active-color="rgba(0, 236, 222, 1)"
        inactive-color="rgba(153, 153, 153, 1)"
        @change="handleLightSwitchChange"
      ></el-switch>
    </div>
  </div>
</template>
<script>
export default {
  props: {
    nestId: {
      type: String,
      require: true,
    }
  },
  data() {
    return {
      switchValue: false,
    };
  },
  methods: {
    async handleLightSwitchChange(flag) {
      if (flag) {
        try {
          const res = await this.$post(
            `/accessory/open/beacon/${this.nestId}`
          );
          if (res.code === 20000) {
            this.switchValue = flag;
            this.$message.success("打开夜航灯成功！");
          } else {
            this.switchValue = false;
            this.$message.error(res.msg);
          }
        } catch (e) {
          this.switchValue = false;
          this.$message.error("打开夜航灯失败！请重试！");
        }
      } else {
        try {
          const res = await this.$post(
            `/accessory/close/beacon/${this.nestId}`
          );
          if (res.code === 20000) {
            this.switchValue = flag;
            this.$message.success("关闭夜航灯成功！");
          } else {
            this.switchValue = true;
            this.$message.error(res.msg);
          }
        } catch (e) {
          this.switchValue = true;
          this.$message.error("关闭夜航灯失败！请重试！");
        }
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.nightlight-sensor {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 0.57rem;
  .nightlight-switch {
    .el-switch {
      margin-left: 0.2rem;
    }
  }
}
</style>