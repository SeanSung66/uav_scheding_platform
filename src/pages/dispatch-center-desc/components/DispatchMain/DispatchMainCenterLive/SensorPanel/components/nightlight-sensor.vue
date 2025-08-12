<template>
  <div class="nightlight-sensor">
    <div class="switch_open" @click="handleLightSwitchChange(true)">开启</div>
    <div class="switch_close" @click="handleLightSwitchChange(false)">关闭</div>
  </div>
</template>
<script>
export default {
  props: {
    nest: {
      type: Object,
      default: () => {},
    },
  },
  methods: {
    async handleLightSwitchChange(flag) {
      if (flag) {
        try {
          const res = await this.$post(
            `/accessory/open/beacon/${this.nest.id}`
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
            `/accessory/close/beacon/${this.nest.id}`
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
  width: 100%;
  height: 100%;
  // height: 0.57rem;
  .switch_open,.switch_close{
    display: flex;
    justify-content: center;
    align-items: center;
    width: .6rem;
    height: .32rem;
    margin: 0 .05rem;
    border-radius: .04rem;
    border: 1px solid rgba(255, 255, 255, 0.60);
    color: #fff;
    cursor: pointer;
    &:hover{
      border: 1px solid rgba(255, 255, 255, 1);
    }
    &:active{
      border: 1px solid rgba(255, 255, 255, 0.60);
    }
  }
}
</style>