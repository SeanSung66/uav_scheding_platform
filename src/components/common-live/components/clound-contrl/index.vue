<template>
  <div class="clound-contrl-room">
    <div class="closed" @click="handleCloundContrl"></div>
    <div class="clound-contrl-room-t">云台控制</div>
    <el-slider
      v-model="cloundNum"
      vertical
      :max="30"
      :show-tooltip="false"
      :min="-90"
      @change="cloundChange"
      height="2.8rem"
    ></el-slider>
    <div class="clound-contrl-room-c">
      <span
        style="position: relative;left: .04rem;"
      >{{ cloundNum > 0 ? `+${cloundNum}` : cloundNum }}°</span>
    </div>
  </div>
</template>
<script>
export default {
  data() {
    return {
      cloundNum: 0,
    };
  },
  methods: {
    handleCloundContrl() {
      this.$emit("handle-clound-contrl", false);
    },
    cloundChange() {
      const nestList = JSON.parse(sessionStorage.getItem("nest"));
      console.log(nestList.data,'这是角度id');
      this.$post(`/nest/set/gimbal/angle`, {
        nestId: nestList.data.id,
        angle: this.cloundNum,
      });
    },
  },
};
</script>
<style lang="scss" scoped>
.clound-contrl-room {
  position: absolute;
  bottom: 0.1rem;
  right: 3.72rem;
  padding: 0.24rem;
  background: rgba(5, 29, 40, 0.6);
  @include borderSolid(1px, "op2MainColor");
  opacity: 1;
  box-sizing: border-box;
  z-index: 99999;
  .closed {
    width: 0.2rem;
    height: 0.2rem;
    border-radius: 50%;
    position: absolute;
    right: 0.05rem;
    top: 0.1rem;
  }
  .closed:before {
    content: "";
    display: block;
    position: absolute;
    width: 90%;
    height: 1px;
    background: white;
    transform: rotate(45deg);
    -webkit-transform: rotate(45deg);
    top: 0.1rem;
    left: 5%;
  }
  .closed:after {
    content: "";
    display: block;
    position: absolute;
    width: 90%;
    height: 1px;
    background: white;
    transform: rotate(-45deg);
    -webkit-transform: rotate(-45deg);
    top: 0.1rem;
    left: 5%;
  }
  .clound-contrl-room-c {
    margin-top: 0.1rem;
    background: rgba(255, 255, 255, 0.1);
    opacity: 1;
    border-radius: 2px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .clound-contrl-room-t {
    margin-bottom: 0.1rem;
    margin-top: 0.1rem;
    display: flex;
    text-align: center;
    align-items: center;
    justify-content: center;
  }
  //云台按钮设置
  /deep/.el-slider__button {
    width: 16px;
    height: 8px;
    @include backgroundColor("mainColor");
    border: 2px solid rgba(5, 29, 40, 1);
    opacity: 1;
    border-radius: 4px;
  }
  /deep/.el-slider__runway {
    background: rgba(255, 255, 255, 0.4);
  }
  /deep/.el-slider__bar {
    background: none;
  }
  /deep/.el-slider.is-vertical {
    right: -20%;
  }
}
</style>