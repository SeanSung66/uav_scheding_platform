<template>
  <div id='newCesiumContainer'></div>
</template>

<script>
import { UrlTemplateImageryProvider } from 'cesium'
export default {
  name:"CommonDialogCesium",
  props:['jsonUrl'],
  data(){
    return{
  
    }
  },
  mounted(){
    setTimeout(()=>{
      this.addNewViewer()
    },200)
  },
  methods:{
    handleClose(){
      this.$emit('handle-close')
    },
    addNewViewer() {
      console.log(this.layerRange)
      // debugger
      let viewer = new Cesium.Viewer("newCesiumContainer", {
        animation:false,
        baseLayerPicker: false,
        fullscreenButton: false,
        geocoder: false,
        homeButton: false,
        infoBox: false, //矢量点选的信息栏
        sceneModePicker: false,
        selectionIndicator: false,
        timeline: false,
        shouldAnimate : true,
        navigationHelpButton: false,
        CreditsDisplay:false,
        contextOptions: {
            webgl: {
                alpha: true,
                depth: true,
                stencil: true,
                antialias: true,
                premultipliedAlpha: true,
                //通过canvas.toDataURL()实现截图需要将该项设置为true
                preserveDrawingBuffer: true,
                failIfMajorPerformanceCaveat: true
            }
        },
        imageryProvider: new UrlTemplateImageryProvider({
            url: "https://www.gzzkyt.cn:8092/img/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
            maximumLevel: 18,
            subdomains: "0123",
            credit : '© Analytical Graphics, Inc.',
            hasAlphaChannel: false,
            tilingScheme: new Cesium.WebMercatorTilingScheme(),
        })
      });

      var tileset_url = "http://" + `${this.wsBaseUrl}` + this.jsonUrl;
      console.log("tileset_url",tileset_url);

      let tileset = new Cesium.Cesium3DTileset({ url: tileset_url });
      tileset.style = new Cesium.Cesium3DTileStyle({
          pointSize: '3',
          skipLevelOfDetail: false,
          baseScreenSpaceError: 1024,
          skipScreenSpaceErrorFactor: 16,
          skipLevels: 2,
          immediatelyLoadDesiredLevelOfDetail: true,
          cullWithChildrenBounds: true,
          maximumScreenSpaceError: 0.1
      });

      viewer.scene.primitives.add(tileset);
      viewer.flyTo(tileset, {duration:1.0});
    }
  }
}
</script>

<style lang="scss">
 #newCesiumContainer {
    width: 100%;
    height: 100%;
  }
  div.cesium-viewer,
  div.cesium-viewer-cesiumWidgetContainer,
  div.cesium-widget,
  div.cesium-widget canvas{
      width: 100%;
      height: 100%;
  }
  // .cesium-viewer-bottom {
  //   display: none;
  // }
  div.cesium-viewer-bottom,
  div.cesium-viewer-selectionIndicatorContainer,
  div.cesium-viewer-toolbar {
      display: none;
  }
</style>