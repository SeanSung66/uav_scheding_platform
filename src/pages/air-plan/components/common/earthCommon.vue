<template>
  <div class="earthComponent" id="earthComponent" @mouseleave="mouseLeave">
    <iframe id="iearth" src="/earth.html" />
  </div>
</template>
<script>
export default {
  data() {
    return {
      
    }
  },
  created() {
    this.initEarth();
  },
  mounted() {
    
  },
  methods: {
    // 初始化viewer
    initEarth() {
      setTimeout(() => {
        let iwindow = document.getElementById("iearth").contentWindow;
        let defaultMap = this.MapConfig.mapList[this.MapConfig.defaultSrc];
        this.viewer = iwindow.viewer;
        this.Cesium = iwindow.Cesium;
        window.viewer = iwindow.viewer;
        window.Cesium = iwindow.Cesium;
        var that = this;
        if (this.viewer) {
          // 添加底图
          let provider = new that.Cesium.UrlTemplateImageryProvider({
            maximumLevel: that.MapConfig.maximumLevel,
            url: "http://10.151.210.13:8585/gisdata/image/earth/{z}/{x}/{y}.png",
            subdomains: defaultMap.subdomains,
            hasAlphaChannel: false,
          });
          that.viewer.imageryLayers.removeAll();
          that.backMap = that.viewer.imageryLayers.addImageryProvider(
            provider,
            0
          );
          // console.log('add backMap', that.backMap);
          console.log("init earth");
          this.goHome(2);
          return;
        }
        this.initEarth();
      }, 100);
    },
    // 初始定位
    goHome(duration) {
      let Cesium = this.Cesium,
        viewer = this.viewer,
        home = {
          west: (112.65 / 180) * Math.PI,
          north: (23.3 / 180) * Math.PI,
          east: (113.58 / 180) * Math.PI,
          south: (22.88 / 180) * Math.PI,
        };
      if (!this.viewer) {
        console.log("this.viewer is null:", this.viewer, this.Cesium);
        setTimeout(() => {
          console.log("this.viewer after null:", this.viewer);
        }, 10000);
        return;
      }
      viewer.camera.flyTo({
        destination: new Cesium.Rectangle(
          home.west,
          home.north,
          home.east,
          home.south
        ),
        duration: duration,
      });
    },
    
  },
}
</script>
<style lang="scss">
.earthComponent {
  width: 100%;
  height: 100%;
  #earthContainer {
    width: 100%;
    height: 100%;
  }
  iframe {
    width: 100%;
    height: 100%;
    background-clip: content-box;
    border: 0;
  }
}
</style>