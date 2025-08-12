<template>
  <div class="layer">
    <img class="layrtTop" :src="require('../../img/'+$store.state.themes+'/layer_top.png')" alt="">
    <img class="layrtBottom" :src="require('../../img/'+$store.state.themes+'/layer_bottom.png')" alt="">
  </div>
</template>

<script>
export default {
  
}
</script>

<style lang="scss" scoped>
  .layer{
    height: 100%;
    width: 100%;
    position: relative;
    @include bgUrl("../../img/", "/layer_center.png");
    background-repeat:repeat-y;
    .layrtTop,.layrtBottom{
      position: absolute;
      top: 0;
      left: 0;
    }
    .layrtBottom{
      top: auto;
      bottom: 0;
    }
  }
</style>