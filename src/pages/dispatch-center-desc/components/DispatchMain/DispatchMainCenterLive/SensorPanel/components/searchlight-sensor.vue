<template>
  <div class="searchlight-sensor">
    <!-- <div class="searchlight-switch">
      开关
      <el-switch
        v-model="switchValue"
        active-color="rgba(0, 236, 222, 1)"
        inactive-color="rgba(153, 153, 153, 1)"
        @change="handleLightSwitchChange"
      ></el-switch>
    </div> -->
    <div class="switch">
      <div class="switch_open" @click="handleLightSwitchChange(true)">开启</div>
      <div class="switch_close" @click="handleLightSwitchChange(false)">关闭</div>
    </div>
    <div class="searchlight-brightness">
      <span>亮度</span>
      <el-slider v-model="brightness" @change="handleBrightnessChange"></el-slider>
      <span>{{brightness}}%</span>
    </div>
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
            `/accessory/open/spotlight/${this.nest.id}`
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
            `/accessory/close/spotlight/${this.nest.id}`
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
            nestId: this.nest.id,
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
  flex-wrap: wrap;
  align-content: center;
  width: 100%;
  height: 100%;
  color: #fff;
  .switch{
    display: flex;
    justify-content: center;
    width: 100%;
    margin-bottom: .1rem;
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

  .searchlight-switch {
    display: flex;
    align-items: center;
    .el-switch {
      margin-left: 0.2rem;
    }
  }
  .searchlight-brightness {
    width: 100%;
    display: flex;
    justify-content: space-around;
    align-items: center;
    padding: 0 .4rem;
    box-sizing: border-box;
    .el-slider {
      width: 1.44rem;
    }
  }
}
</style>