<template>
  <div class="ac-name">
    <div v-if="showDroneName">无人机型号: {{droneName || "未知"}}</div>
    <div v-if="showCameraName">相机型号: {{drones.cameraName || "未知"}}</div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      droneName: "",
    }
  },
  props: {
    drones: Object,
    nestId: Number,
    showDroneName: {
      type: Boolean,
      default: true
    },
    showCameraName: {
      type: Boolean,
      default: false
    },
    mold: {
      type: Number,
      default: 1
    }
  },
  mounted() {
    // 移动终端有其他的请求接口
    let url = this.mold === 0 ? `/nest/get/nest/details/${this.nestId}` : `/sysApp/getSysApp/${this.nestId}`;
    this.$get(url)
      .then(res => {
        if (res.code === 20000) {
          const data =
            res.param && res.param.nestDetailsDto
              ? res.param.nestDetailsDto
              : res.param.sysAppEntity || {};
          this.droneName = data.aircraftCode;
        } else {
          this.$message.error(res.msg);
        }
    }).catch(err=>{
      this.$message.error(err);
    });
  }
}
</script>

<style lang="scss" scoped>
  .ac-name {
    margin-bottom: 0.16rem;
    font-size: 0.15rem;
    font-family: Microsoft YaHei;
    font-weight: 300;
    div {
      margin-bottom: 0.16rem;
    }
    // @include fontColor("mainColor");
    // span {
    //   font-size: 0.15rem;
    //   font-family: Microsoft YaHei;
    //   font-weight: 300;
    //   line-height: 20px;
    //   color: rgba(255, 255, 255, 1);
    // }
    // .plane-name {
    //   margin-top: 0.05rem;
    //   height: 0.32rem;
    //   display: flex;
    //   background: rgba(0, 198, 255, 0.1);
    //   @include borderSolid(1px, "op2MainColor");
    //   align-items: center;
    //   padding-left: 0.1rem;
    //   border-radius: 2px;
    //   span {
    //     font-size: 0.15rem;
    //     font-family: Microsoft YaHei;
    //     font-weight: 300;
    //     @include fontColor("mainColor");
    //   }
    // }
  }
</style>