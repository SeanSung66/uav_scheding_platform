<template>
  <div id='newCesiumContainer'></div>
</template>

<script>
import {UrlTemplateImageryProvider,Rectangle} from 'cesium'
export default {
  name:"OrthoImage",
  props:['jsonUrl','layerRange'],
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
        imageryProvider: new UrlTemplateImageryProvider({
            url: "https://www.gzzkyt.cn:8092/img/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
            maximumLevel: 18,
            subdomains: "0123",
            credit : '© Analytical Graphics, Inc.',
            hasAlphaChannel: false,
            tilingScheme: new Cesium.WebMercatorTilingScheme(),
        }),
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
        }
      });

      // debugger
      console.log("this.layerRange",this.layerRange);
    
      let range = this.layerRange;
      if(range && range.east){
        let rectangle = new Cesium.Rectangle(
            (range.west / 180) * Math.PI,
            (range.south / 180) * Math.PI,
            (range.east / 180) * Math.PI,
            (range.north / 180) * Math.PI,
        );
        let center = Cesium.Rectangle.center(rectangle);//获取视角范围中心点(得到的结果为弧度Cartographic)
        let adre = Cesium.Cartographic.toCartesian(center);//把弧度转换为x,y,z（世界坐标也就是Cartographic3）
        //世界坐标转换成经纬度
        let ellipsoid = viewer.scene.globe.ellipsoid;
        let cartographic = ellipsoid.cartesianToCartographic(adre);
        let lat = Cesium.Math.toDegrees(cartographic.latitude);//纬度
        let lng = Cesium.Math.toDegrees(cartographic.longitude);//经度
        let orthoImage = new Cesium.UrlTemplateImageryProvider({
        url : "http://" + `${this.wsBaseUrl}` + this.jsonUrl,
        maximumLevel: 24,
        rectangle: rectangle,
        // url:"http://123.206.104.110:8086/gisdataDisk/image/zhengshe/dinggong/{z}/{x}/{y}.png",
        });
        let orthoImageLayer = viewer.imageryLayers.addImageryProvider(orthoImage)
        viewer.camera.flyTo({//定位到范围中心点
          destination: Cesium.Cartesian3.fromDegrees(lng,lat),
          destination: rectangle,
          orientation: {
            // heading: Cesium.Math.toRadians(180),//1
            pitch: Cesium.Math.toRadians(-90),
            roll: 0
          }
        });
      }
      else{
        let orthoImage = new Cesium.UrlTemplateImageryProvider({
          url: "http://" + `${this.wsBaseUrl}` + this.jsonUrl,
        })
        let orthoImageLayer = viewer.imageryLayers.addImageryProvider(orthoImage)
        let home = {
                west: 109.208071 / 180 * Math.PI,
                north: 24.799853546303467 / 180 * Math.PI,
                east: 117.40207923 / 180 * Math.PI,
                south: 21.166586613818687 / 180 * Math.PI
            };
        viewer.camera.flyTo({
            destination: new Rectangle(home.west, home.north, home.east, home.south),
            duration: 2.5
        });
      } 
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