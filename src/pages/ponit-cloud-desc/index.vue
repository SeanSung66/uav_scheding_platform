<template>
  <div class="point-cloud-desc" id="earthComponent">
    <iframe id="earth" src="/earth.html" />
  </div>
</template>

<script>
export default {
  data() {
    return {
      MapConfig: {
        defaultSrc: 0,
        defaultType: "satellite", //"street"
        maximumLevel: 18,
       mapList: [
          {
            name: "天地图",
            street:
              "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
            satellite:
              "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
            label:
              "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
            subdomains: "01234567",
          },
          {
            name: "高德地图",
            street:
              "http://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
            satellite:
              "http://webst0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=6&x={x}&y={y}&z={z}",
            subdomains: "1234",
          },
          {
            name: "mapbox",
            street:
              "http://api.mapbox.com/v4/mapbox.streets-basic/{z}/{x}/{y}.png?access_token=pk.eyJ1IjoiZWx2aXNsY29kZSIsImEiOiJjamZya3RvdmUyMmF0MzNtZGp5ejlqMTN4In0.p3fWkV591iMyammqDjYaMQ",
            satellite:
              "http://api.mapbox.com/v4/mapbox.streets-satellite/{z}/{x}/{y}.png?access_token=pk.eyJ1IjoiZWx2aXNsY29kZSIsImEiOiJjamZya3RvdmUyMmF0MzNtZGp5ejlqMTN4In0.p3fWkV591iMyammqDjYaMQ",
            subdomains: "",
          },
          {
            name: "deepcolor",
            street:
              "http://map.geoq.cn/ArcGIS/rest/services/ChinaOnlineStreetPurplishBlue/MapServer/tile/{z}/{y}/{x}",
            subdomains: "1234",
          },
        ],
        orginMap: {
          mapUrl: "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
          mapSubdomains: "0123",
          lableUrl:
            "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
          lableSubdomains: "01234567"
        }
      }
    };
  },
  mounted() {
    this.initEarth();
  },
  methods: {
    initEarth() {
      setTimeout(() => {
        let iwindow = document.getElementById("earth").contentWindow;
        let defaultMap = this.MapConfig.mapList[this.MapConfig.defaultSrc];
        this.viewer = iwindow.viewer;
        this.Cesium = iwindow.Cesium;
        if (this.viewer) {
          // 添加底图
          this.viewer.imageryLayers.removeAll();

          let provider = new this.Cesium.UrlTemplateImageryProvider({
            maximumLevel: this.MapConfig.maximumLevel,
            url: defaultMap[this.MapConfig.defaultType],
            subdomains: defaultMap.subdomains,
            hasAlphaChannel: false
          });
          this.backMap = this.viewer.imageryLayers.addImageryProvider(
            provider,
            0
          );
          this.viewer.scene.mode = this.Cesium.SceneMode.SCENE3D; //默认为2D模式
          this.viewer.scene.globe.show = false;
          this.addModel();
          return;
        }
        this.initEarth();
      }, 100);
    },
    addModel() {
      console.log(window.location.origin+this.$route.query.modalUrl);
      let Cesium = this.Cesium,
        viewer = this.viewer;
      let tileset = viewer.scene.primitives.add(
        new Cesium.Cesium3DTileset({
          url: `http://42.194.134.148:8285${this.$route.query.modalUrl}`,
          // url: `${window.location.origin}${this.$route.query.modalUrl}`,
          immediatelyLoadDesiredLevelOfDetail: true
        })
      );
      tileset.readyPromise.then(tileset => {
        let heightOffset = 1;
        let boundingSphere = tileset.boundingSphere;
        let cartographic = Cesium.Cartographic.fromCartesian(
          boundingSphere.center
        );
        let surface = Cesium.Cartesian3.fromRadians(
          cartographic.longitude,
          cartographic.latitude,
          0.0
        );
        let offset = Cesium.Cartesian3.fromRadians(
          cartographic.longitude,
          cartographic.latitude,
          heightOffset
        );
        let translation = Cesium.Cartesian3.subtract(
          offset,
          surface,
          new Cesium.Cartesian3()
        );
        tileset.modelMatrix = Cesium.Matrix4.fromTranslation(translation);
        viewer.flyTo(tileset, {
          duration: 2,
          offset: {
            heading: Cesium.Math.toRadians(0.0),
            pitch: Cesium.Math.toRadians(-15.0),
            range: 800
          }
        });
      });
    }
  }
};
</script>

<style lang="scss">
.point-cloud-desc {
  width: 100%;
  height: 100%;
  //   #earthContainer {
  //     width: 100%;
  //     height: 100%;
  //   }
  iframe {
    width: 100%;
    height: 100%;
    background-clip: content-box;
    border: 0;
  }
}
</style>