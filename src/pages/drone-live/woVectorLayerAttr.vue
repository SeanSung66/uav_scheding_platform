<template>
<!-- 冬奥会图层属性框 -->
<div class="OSM-layer-attr" v-if="OSMLayerAttrBoxShow">
  <div class="close-icon" @click="closeOSMLayerAttrBoxShow">
    <span>×</span>  
  </div>
  <div class="OSM-layer-attr-box">
    <div class="layer-title">

      <div class="layer-cart"></div> 
      {{layerPropertyInfo.name}}
    </div>
    <div class="layer-content">
      <div class="attr-info-item" v-for=" item in layerPropertyInfo.children">
        <span>{{item.name}} : </span>
        <span>{{item.value}}</span>
      </div>
    </div>
  </div>
</div>
</template>

<script>
export default {
  props: {
    
  },
  components: {

  },
  data(){
    return {
      OSMLayerAttrBoxShow:false,
      layerPropertyInfo:{},
    }
  },
  methods: {
    closeOSMLayerAttrBoxShow(){
      this.OSMLayerAttrBoxShow=false;
    },
    switchOSMLayerAttrBoxShow(){
      this.OSMLayerAttrBoxShow = !this.OSMLayerAttrBoxShow;
    },
    openOSMLayerAttrBoxShow(){
      this.OSMLayerAttrBoxShow=true;
    },
    setData(data){
      this.layerPropertyInfo = data;
    }
  }
}
</script>

<style lang="scss" scoped>
.OSM-layer-attr {
  position: relative;
  border: 2px solid rgba(28,193,255,0.6);;
  color: white;
  // left:23%;
  // top:1%;
  width:3.5rem;
  .close-icon {
    position: absolute;
    width:0.16rem;
    height: 0.16rem;
    right:5%;
    top:5%;
    font-size:16px;
    display: flex;
    justify-content: center;
    align-items: center;
    @include borderSolid(1px, "op3MainColor")
  }
  .OSM-layer-attr-box{
    margin:3px;
    border: 1px solid 	rgba(28,193,255,0.4);
    background: rgba(5,29,40,0.6);
    .layer-title{
      color:#FAFF01;
      font-size:16px;
      padding:5px 0 10px 5px;
      height:10px;
      text-align:left;
      .layer-cart{
        width: 2px;
        height: 16px; 
        background:#FAFF01;
        float:left;
        margin-top:3px;
        margin-right:10px;

      }
    }
    .layer-content{
      height:2rem;
      overflow: auto;
      margin-top:5px;
      display:grid;
      grid-template-columns: 50% 50%;
      .attr-info-item{
        padding:5px 0 5px 0;
        margin-left:8px;
        font-size:14px;
      }
    }
  }
}
</style>