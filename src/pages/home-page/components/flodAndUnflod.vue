<template>
  <div class="interesting">
    <div class="flodAndUnflod" @click="showOrHiddenFnc" v-if="showOrHidden">
      <div class="triangleRight"></div>
    </div>
    <div class="UnflodAndFlod" @click="showOrHiddenFnc" v-else>
      <div class="triangleLeft"></div>
    </div>
  </div>
</template>

<script>
export default {
  props:{
    showOrHidden:{
      default:false,
      type:Boolean
    }
  },
  methods:{
    showOrHiddenFnc(){
      this.$emit('showOrHidden','enen')
    }
  }
}
</script>

<style lang="scss" scpoed>
.flodAndUnflod,.UnflodAndFlod{
  width: .1rem;
  height: .34rem;
  @include borderSolid(1px, "op2MainColor");
  // border-top-right-radius: .03rem;
  // border-bottom-right-radius: .03rem;
  display: flex;
  justify-content: center;
  align-items: center;
  background:#074a50;
  box-sizing: border-box;
  cursor: pointer;
  .triangleLeft{
    width: 0;
    height: 0;
    border-top: .04rem solid transparent;
    border-right: .04rem solid #10FFF0;
    border-bottom: .04rem solid transparent;
  }
  .triangleRight{
    width: 0;
    height: 0;
    border-top: .04rem solid transparent;
    border-left: .04rem solid #10FFF0;
    border-bottom: .04rem solid transparent;
  }
}
// .right{
//   border-top-right-radius: 0rem;
//   border-bottom-right-radius: 0rem;
//   border-top-left-radius: .03rem;
//   border-bottom-left-radius: .03rem;
// }
</style>