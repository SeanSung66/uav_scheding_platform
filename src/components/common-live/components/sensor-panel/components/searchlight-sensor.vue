<template>
  <div class="searchlight-sensor">
    <div class="searchlight-switch">
      开关
      <el-switch
        v-model="switchValue"
        active-color="rgba(0, 236, 222, 1)"
        inactive-color="rgba(153, 153, 153, 1)"
        @change="handleLightSwitchChange"
      ></el-switch>
    </div>
    <div class="searchlight-brightness">
      亮度
      <el-slider v-model="brightness" @change="handleBrightnessChange"></el-slider>
      {{brightness}}%
    </div>
  </div>
</template>
<script>
export default {
  props: {
    nestId: Number,
  },
  data() {
    return {
      switchValue: false,
      brightness: 0,
    };
  },
  methods: {
    async handleLightSwitchChange(flag) {
      if (flag) {
        try {
          const res = await this.$post(
            `/accessory/open/spotlight/${this.nestId}`
          );
          if (res.code === 20000) {
            this.switchValue = flag;
            this.$message.success("打开探照灯成功！");
          } else {
            this.switchValue = false;
            this.$message.error(res.msg);
          }
        } catch (e) {
          this.switchValue = false;
          this.$message.error("打开探照灯失败！请重试！");
        }
      } else {
        try {
          const res = await this.$post(
            `/accessory/close/spotlight/${this.nestId}`
          );
          if (res.code === 20000) {
            this.switchValue = flag;
            this.$message.success("关闭探照灯成功！");
          } else {
            this.switchValue = true;
            this.$message.error(res.msg);
          }
        } catch (e) {
          this.switchValue = true;
          this.$message.error("关闭探照灯失败！请重试！");
        }
      }
    },
    async handleBrightnessChange(value) {
      try {
        const res = await this.$post(
          "/accessory/set/spotlight/brightness",
          {
            brightness: value,
            nestId: this.nestId,
          },
          {
            "Content-type": "application/json",
          }
        );
        if (res.code === 20000) {
          this.brightness = value;
          this.$message.success("设置探照灯成功！");
        } else {
          this.$message.error(res.msg);
        }
      } catch (e) {
        this.$message.error("设置探照灯失败！请重试！");
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.searchlight-sensor {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.56rem;
  height: 0.57rem;
  .searchlight-switch {
    display: flex;
    align-items: center;
    .el-switch {
      margin-left: 0.2rem;
    }
  }
  .searchlight-brightness {
    width: 2.4rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .el-slider {
      width: 1.44rem;
    }
  }
}
</style>