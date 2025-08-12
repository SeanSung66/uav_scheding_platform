<template>
  <div class="analysis-earth">
    <div
      class="analysis-earth-container-left"
      :class="[{'analysis-earth-container-left-hide': !showTwoEarth}]"
      id="container-left"
    >
      <div class="crosshair">
        <div class="cross"></div>
      </div>
      <div class="analysis-earth-title">{{ titleLeft }}</div>
      <div
        v-if="showRightTools"
        class="measure"
      >
        <MeasureTools :viewerStr="'viewerL'" />
      </div>
    </div>
    <div
      class="analysis-earth-container"
      :class="[{'analysis-earth-container-right': showTwoEarth}]"
      id="container-right"
    >
      <div class="crosshair">
        <div class="cross"></div>
      </div>
      <div class="analysis-earth-title">{{ titleRight }}</div>
      <div
        class="cpop"
        v-if="popid"
        v-bind:style="{ left, top }"
      >
        <div class="cpop-content">
          <div class="cpop-title">
            <span>{{popdata.name}}</span>
            <div
              class="cpop-close"
              @click="close"
            >x</div>
          </div>
          <div class="content-item">面积：{{`${popdata.area ? popdata.area.toFixed(2)+"平方米" : "暂无"}`}}</div>
          <div class="content-item">坐标：{{`${popdata.longitude.toFixed(6)},${popdata.latitude.toFixed(6)}`}}</div>
          <div class="content-item">备注：{{`${popdata.note || "暂无"}`}}</div>
          <img
            class="img"
            v-if="popdata.photoUrl"
            :src="`${picPreSrc}/${popdata.photoUrl}`"
            @click="showBigPic(`${picPreSrc}/${popdata.photoUrl}`, 0)"
          />
          <div
            v-else
            class="content-item img-match"
            v-bind:title="'自动匹配飞行照片'"
            @click="matchImg"
          >
            暂无图片,点击匹配
          </div>
          <div class="content-btn">
            <span
              class="btn-item"
              @click="handlePictureOperation({ data: popdata, operation: 'history'})"
            >历史照片</span>
            <span
              class="btn-item"
              @click="handlePictureOperation({ data: popdata, operation: 'change'})"
            >更改照片</span>
            <span
              class="btn-item"
              @click="handlePictureOperation({ data: popdata, operation: 'sign'})"
            >标记</span>
          </div>
        </div>
      </div>
      <div
        :class="{toLeft: showRightTools && !toCenter, toRight: !showRightTools && !toCenter, toCenter: toCenter}"
        class="measureRight"
      >
        <MeasureTools
          :viewerStr="'viewerR'"
          :direction="showRightTools ? 'right' : 'left'"
          :notMeasure="notMeasure"
        />
        <div class="mapping-tool-box">
          <MappingTools :viewerStr="'viewerR'" />
        </div>
      </div>
    </div>
    <!-- 查看大图 -->
    <div
      id="images"
      v-viewer
      v-show="false"
    >
      <img
        v-for="(item, index) in list_pic_url"
        :key="index"
        :src="item.url"
        alt=""
      />
    </div>
  </div>
</template>

<script>
// import Cpop from "./popup";
// import "cesium/Widgets/widgets.css";
import MeasureTools from "@/components/common/measureTools";
import MappingTools from "@/components/common/mappingTools";
import buildIcon from "./assets/build2.png";
import { mapGetters, mapMutations } from "vuex";
// import MappingTools from "../../../../../components/common/mappingTools";

const {
  Viewer,
  UrlTemplateImageryProvider,
  Cesium3DTileset,
  ScreenSpaceEventHandler,
  ScreenSpaceEventType,
  CameraEventType,
  Cartographic,
  Cartesian3,
  VerticalOrigin,
  NearFarScalar,
  Color,
  Cartesian2,
  HeadingPitchRange,
  EllipsoidTerrainProvider,
  CesiumTerrainProvider,
  sampleTerrainMostDetailed,
  WebMercatorProjection,
  CallbackProperty
} = Cesium;
const cMath = Cesium.Math,
  cdefined = Cesium.defined;

export default {
  name: "analysis-earth",
  data() {
    return {
      titleLeft: "",
      titleRight: "",
      handModule: false,
      latestTime: "",
      popdata: null, // 弹窗数据
      popid: null,
      curIdf: "",

      list_pic_url: [],
      isShow: true,
      left: 0,
      top: 0,
      picPreSrc: "",
      showRightTools: false,
      notMeasure: false
    };
  },
  components: {
    // Cpop
    MappingTools,
    MeasureTools
  },
  updated() {
    console.log("toCenter", this.toCenter);
  },
  props: {
    showTwoEarth: {
      type: Boolean,
      default: false
    },
    is2D: {
      type: Boolean,
      default: false
    },
    markName: {
      type: String,
      default: ""
    },
    toCenter: {
      type: Boolean,
      default: false
    }
  },
  watch: {
    // showTwoEarth(val) {
    //     if (val) {
    //         setTimeout(() => {
    //             this.viewerR = this.initEarth("a-earth-container-right");
    //             this.syncViewer();
    //         }, 100);
    //     }
    // }
    handModule(val) {
      const edom = document.getElementById("container-right");
      if (val) {
        edom.style.cursor = "crosshair";
        this.showTips = true;
        this.notMeasure = true;
      } else {
        edom.style.cursor = "default";
        this.showTips = false;
        this.notMeasure = false;
      }
    },
    curIdf(val) {
      if (val === "orthimage") {
        // 正射勾选需要定义鼠标移动事件
        this.handler &&
          this.handler.setInputAction(movement => {
            if (!this.viewerR) {
              return;
            }
            let ellipsoid = this.viewerR.scene.globe.ellipsoid,
              Pradius = this.viewerR.camera.pickEllipsoid(
                movement.endPosition,
                ellipsoid
              ),
              cartographic = ellipsoid.cartesianToCartographic(Pradius),
              lng = cMath.toDegrees(cartographic.longitude),
              lat = cMath.toDegrees(cartographic.latitude);
            this.mousePos = { lng, lat };
            if (this.aid) {
              const enti = this.areaEntity[this.aid];
              const len = enti.posList.length;
              enti.posList[len - 3] = lng;
              enti.posList[len - 2] = lat;
            }
            // if (!enti.posList.length) {
            //     enti.posList.push(lng, lat, 0);
            // } else {
            //     const len = enti.posList.length;
            //     enti.posList[len-3] = lng;
            //     enti.posList[len-2] = lat;
            // }
          }, ScreenSpaceEventType.MOUSE_MOVE);

        this.handler &&
          this.handler.setInputAction(() => {
            if (!this.aid) {
              return;
            }
            const enti = this.areaEntity[this.aid];
            if (enti.posList.length < 12) {
              // 小于三个点的情况
              this.viewerR.entities.remove(enti.item);
              delete this.areaEntity[this.aid];
              this.aid = null;
              return;
            }
            if (enti) {
              for (let i = 0; i < 3; i++) {
                enti.posList.pop();
              }
              // 在最后添加标记点
              const [lng, lat] = this.getPointListCenter(this.aid);
              const area = this.getAreaString(enti.posList);
              this.aid = null;
              if (enti.tips) {
                this.viewerR.entities.remove(enti.tips);
                enti.tips = null;
              }
              this.addEarthBuild(
                { lng, lat, enti: enti.item, area, coordStr: enti.posList },
                true
              );
            }
          }, ScreenSpaceEventType.RIGHT_CLICK);
      }
    },
    popid: function(newVal, oldVal) {
      //
      if (newVal !== oldVal) {
        // console.log("first init", this.popdata);
        this.movePopup();
      }
    },
    buildList(nextValue) {
      const entiInfo = nextValue.filter(item => item.id === this.popid)[0];
      this.popdata = {
        ...this.popdata,
        ...entiInfo
      };
    }
  },
  computed: {
    ...mapGetters(["buildList", "latestDate"])
  },
  mounted() {
    this.picPreSrc = this.baseUrl.split("/nest")[0];
    if (this.baseUrl === "/nest-api/") {
      this.picPreSrc = `http://${location.host}`;
    }
    this.illegalList = {};
    this.pointCloud = [];
    // 正射影像标记面
    this.areaEntity = {};
    this.aid = null;
    // 初始化地球，默认初始化两个地球占据内存中，左侧地球为大屏地球，右侧为辅助地球
    this.$nextTick(() => {
      this.createEarth();
    });
  },
  methods: {
    //
    createEarth() {
      let container = document.getElementById("container-right"),
        containerl1 = document.getElementById("container-left");
      if (!container || !containerl1) {
        return;
      } else {
        try {
          this.viewerR = this.initEarth("container-right");
          window.viewerR = this.viewerR;
          this.viewerL = this.initEarth("container-left");
          window.viewerL = this.viewerL;
          this.syncViewer();
          this.earthMouseEvent();
          this.terrain = 0;
          if (!this.$store.state.innerImgUrl) {
            this.addTerrain(true);
          }
          // console.log("Cearth第一次初始化");
        } catch (err) {
          // debugger;
          // this.$emit("restartEarth");

          console.log(err);
          // setTimeout(() => {
          //     this.createEarth();
          // }, 1000);
        }
      }
    },
    initEarth(container) {
      const M = this.$store.state.mapCfg,
        baseImg = M.mapList[M.defaultSrc]; //"https://www.gzzkyt.cn:8092/img/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c";
      // debugger;
      let viewer = new Viewer(container, {
        baseLayerPicker: false,
        fullscreenButton: false,
        geocoder: false,
        homeButton: false,
        infoBox: false, //矢量点选的信息栏
        sceneModePicker: false,
        selectionIndicator: false,
        timeline: false,
        shouldAnimate: true,
        navigationHelpButton: false
        // imageryProvider: new UrlTemplateImageryProvider({
        //     url: baseImgUrl,
        //     maximumLevel: 17,
        //     hasAlphaChannel: false
        // })
      });
      // 添加底图
      viewer.imageryLayers.removeAll();
      let provider = new UrlTemplateImageryProvider({
        url: baseImg.url,
        maximumLevel: baseImg.maximumLevel,
        hasAlphaChannel: false
      });
      viewer.imageryLayers.addImageryProvider(provider, 0);

      document.getElementsByClassName("cesium-viewer-bottom")[0].style.display =
        "none";
      document.getElementsByClassName(
        "cesium-viewer-animationContainer"
      )[0].style.display = "none";
      viewer.scene.screenSpaceCameraController.minimumZoomDistance = 10; //相机的高度的最小值
      viewer.scene.screenSpaceCameraController.maximumZoomDistance = 20000000; //相机高度的最大值
      viewer.scene.screenSpaceCameraController.tiltEventTypes = [
        CameraEventType.PINCH,
        CameraEventType.RIGHT_DRAG,
        CameraEventType.MIDDLE_DRAG
      ];
      viewer.scene.screenSpaceCameraController.zoomEventTypes = [
        CameraEventType.PINCH,
        CameraEventType.WHEEL
      ];
      // viewer.scene.mode = this.is2D ? Cesium.SceneMode.SCENE2D : Cesium.SceneMode.SCENE3D;
      // 屏幕空间误差
      if (localStorage.getItem("spaceError")) {
        let spaceError = Number(localStorage.getItem("spaceError"));
        if (!isNaN(spaceError)) {
          viewer.scene.globe.maximumScreenSpaceError = spaceError;
        }
      }
      // 加载正射
      // this.orthophoto(viewer, `${gUrl.PIC_URL}/nestdata/orthophoto/丹灶/orthoimage/{z}/{x}/{y}.png`);
      this.flyToPosition(viewer, 112.94606574, 23.04580828, 5000);
      // 添加模型
      // if (container.includes("right")) {
      //     let tileset = viewer.scene.primitives.add(
      //         new Cesium.Cesium3DTileset({
      //             url: "http://localhost:8003/tilesets/water/tileset.json",
      //             immediatelyLoadDesiredLevelOfDetail: true,
      //         })
      //     );
      //     viewer.flyTo(tileset);
      // }
      if (this.$store.state.innerImgUrl) {
        let provider = new Cesium.UrlTemplateImageryProvider({
          maximumLevel: 16,
          url: this.$store.state.innerImgUrl,
          hasAlphaChannel: true
          // rectangle: Cesium.Rectangle(
          //     113.504852056503 / 180 * Math.PI,
          //     22.6351581243109 / 180 * Math.PI,
          //     114.258810281754 / 180 * Math.PI,
          //     23.1517446041107 / 180 * Math.PI
          // )
        });
        viewer.imageryLayers.addImageryProvider(provider, 1);
        let delta = 0.1;
        viewer.camera.flyTo({
          destination: Cesium.Rectangle.fromDegrees(
            113.881831169 - delta,
            22.893451364 - delta,
            113.881831169 + delta,
            22.893451364 + delta
          ),
          duration: 0
        });
      }

      return viewer;
    },
    // 添加地形
    addTerrain(flag) {
      if (!flag && this.terrain !== -1) {
        this.terrain = -1; //flag提前-->保证EventHelper获取到正确值
        this.terrainProvider = new EllipsoidTerrainProvider({});
        this.viewerR.scene.terrainProvider = this.terrainProvider;

        // this.refreshPointData();
        console.log("关闭地形");
        return;
      }
      let terrainProvider = new CesiumTerrainProvider({
        url: "https://www.gzzkyt.cn:8092/dem"
      });

      console.log("initialized");
      terrainProvider.errorEvent.addEventListener(this.loadFailed);

      terrainProvider.readyPromise.then(isLoaded => {
        this.terrain = 0;
        this.viewerR.scene.terrainProvider = terrainProvider;
        this.terrainProvider = terrainProvider;
        console.log("地形加载完成");
        // this.refreshSedPointData();
      });
    },
    loadFailed(error) {
      // console.log('error = ', error);
      if (error.message.indexOf("accessing") !== -1) {
        this.terrain = -1;
        this.terrainProvider = new EllipsoidTerrainProvider({});
        this.viewerR.scene.terrainProvider = this.terrainProvider;
        console.log("地形加载失败,采用EllipsoidTerrainProvider");
        // this.refreshPointData();
        error.provider.errorEvent.removeEventListener(this.loadFailed);
      }
    },
    data2viewer(viewer, url, idf) {
      if (idf === "pointcloud") {
        let pc = new Cesium3DTileset({
          url: url,
          skipLevelOfDetail: false,
          baseScreenSpaceError: 1024,
          skipScreenSpaceErrorFactor: 16,
          skipLevels: 2,
          immediatelyLoadDesiredLevelOfDetail: true,
          cullWithChildrenBounds: true,
          maximumScreenSpaceError: 8
        });
        pc.style = new Cesium.Cesium3DTileStyle({
          pointSize: "4"
        });
        viewer.scene.primitives.add(pc);
        return pc;
      } else if (idf === "orthimage") {
        let orthoImage = new UrlTemplateImageryProvider({
          url
        });
        let img = viewer.imageryLayers.addImageryProvider(orthoImage);
        return img;
      }
    },
    dataRMviewer(viewer, data, idf) {
      if (idf === "pointcloud") {
        viewer.scene.primitives.remove(data);
      } else if (idf === "orthimage") {
        viewer.imageryLayers.remove(data);
      }
    },
    // 操作点云, 最多加两幅
    togglePointCloud(params) {
      let { name, optType, url, time, idf, lng, lat, data } = params;
      if (optType === "removeAll") {
        this.pointCloud.forEach(item => {
          this.dataRMviewer(item.viewer, item.tiles, idf);
        });
        this.pointCloud = [];
        this.titleLeft = "";
        this.titleRight = "";
        return;
      }
      let titleName = `${name.split(",")[1]} ${name.split(",")[2]}`;
      let curPointCloud = this.pointCloud.filter(item => item.name === name)[0];
      if (optType === "add") {
        if (curPointCloud || this.pointCloud.length > 1) {
          return;
        }
        if (idf === "orthimage") {
          this.lng = lng;
          this.lat = lat;
        }
        let viewer = this.viewerR;
        if (this.pointCloud.length > 0) {
          this.showRightTools = true;
          viewer = this.viewerL;
          this.titleLeft = titleName;
          const exist = this.pointCloud[0];
          if (exist.time < time) {
            // 加载更新数据，弹出左侧且左右互换
            // 删除右侧，加载旧数据到左侧
            this.dataRMviewer(this.viewerR, exist.tiles, idf);
            // this.viewerR.scene.primitives.remove(exist.tiles);
            let pc = this.data2viewer(viewer, exist.url, idf);
            exist.tiles = pc;
            exist.viewer = viewer;

            pc = this.data2viewer(this.viewerR, url, idf);

            this.pointCloud.push({
              name,
              url,
              time,
              tiles: pc,
              viewer: this.viewerR
            });
            this.titleLeft = `${exist.name.split(",")[1]} ${
              exist.name.split(",")[2]
            }`;
            this.titleRight = titleName;
            return;
          }
        } else {
          this.titleRight = titleName;
        }
        let pc = this.data2viewer(viewer, url, idf);

        this.pointCloud.push({
          name,
          url,
          viewer,
          time,
          tiles: pc
        });
        // console.log('this.pointcloud:', this.pointCloud);
        return;
      }
      if (optType === "flyTo") {
        if (curPointCloud) {
          const curViewer = curPointCloud.viewer;
          if (curViewer === this.viewerL) {
            // console.log("left viewer select!");
            this.isLeftTrigger = true;
            this.isRightTrigger = false;
          } else {
            this.isLeftTrigger = false;
            this.isRightTrigger = true;
          }
          if (idf === "pointcloud") {
            curViewer.flyTo(curPointCloud.tiles, { duration: 0 });
          } else if (idf === "orthimage") {
            // this.flyToPosition(curViewer, this.lng, this.lat);
            let metaUrl = this.baseUrl.slice(0, -10) + data.jsonUrl;
            if (metaUrl) {
              fetch(metaUrl)
                .then(res => res.json())
                .then(({ bounds }) =>
                  this.flyToReactangle(curViewer, bounds, 2)
                );
            }
          }
        }
        return;
      }
      if (optType === "remove") {
        if (curPointCloud) {
          if (this.pointCloud.length > 1) {
            // 存在两个点云
            this.showRightTools = false;
            const other = this.pointCloud.filter(item => item.name !== name)[0];
            if (other.time < time) {
              let pc = this.data2viewer(this.viewerR, other.url, idf);

              other.viewer = this.viewerR;
              other.tiles = pc;
              this.titleRight = `${other.name.split(",")[1]} ${
                other.name.split(",")[2]
              }`;
            }
            this.closeCpop();
          }
          const curViewer = curPointCloud.viewer;
          const idx = this.pointCloud.indexOf(curPointCloud);
          // curViewer.scene.primitives.remove(curPointCloud.tiles);
          this.dataRMviewer(curViewer, curPointCloud.tiles, idf);
          this.pointCloud.splice(idx, 1);
        }
        if (this.pointCloud.length === 0) {
          this.titleLeft = "";
          this.titleRight = "";
        }
        return;
      }
    },
    // 同步两个viewer
    syncViewer() {
      let that = this;
      let viewerL = this.viewerL;
      let viewerR = this.viewerR;
      let sceneL = viewerL.scene;
      let sceneR = viewerR.scene;
      let handlerL = new ScreenSpaceEventHandler(sceneL.canvas);
      let handlerR = new ScreenSpaceEventHandler(sceneR.canvas);

      handlerL.setInputAction(movement => {
        this.isLeftTrigger = true;
        this.isRightTrigger = false;
      }, ScreenSpaceEventType.MOUSE_MOVE);

      handlerR.setInputAction(movement => {
        this.isLeftTrigger = false;
        this.isRightTrigger = true;
      }, ScreenSpaceEventType.MOUSE_MOVE);

      let syncViewerL = function() {
        if (that.isLeftTrigger) {
          viewerR.camera.flyTo({
            destination: viewerL.camera.position,
            orientation: {
              heading: viewerL.camera.heading,
              pitch: viewerL.camera.pitch,
              roll: viewerL.camera.roll
            },
            duration: 0.0
          });
        }
      };
      viewerR.camera.changed.addEventListener(syncViewerL);
      viewerR.scene.preRender.addEventListener(syncViewerL);

      let syncViewerR = function() {
        if (that.isRightTrigger) {
          viewerL.camera.flyTo({
            destination: viewerR.camera.position,
            orientation: {
              heading: viewerR.camera.heading,
              pitch: viewerR.camera.pitch,
              roll: viewerR.camera.roll
            },
            duration: 0.0
          });
        }
      };
      viewerR.camera.changed.addEventListener(syncViewerR);
      viewerR.scene.preRender.addEventListener(syncViewerR);
    },
    // 统一的地球鼠标事件
    earthMouseEvent(flag = true) {
      //监听用户的输入
      let viewer = this.viewerR,
        canvas = viewer.canvas,
        handler = new ScreenSpaceEventHandler(canvas);
      if (!this.handler) {
        this.handler = handler;
      }
      // 去除左键双击功能
      viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(
        ScreenSpaceEventType.LEFT_DOUBLE_CLICK
      );
      if (flag) {
        //当鼠标左键单击时执行
        handler.setInputAction(movement => {
          // let pick = viewer.scene.pick(movement.position);
          // if (cdefined(pick)) {
          if (this.curIdf === "pointcloud") {
            this.addEarthBuild(movement.position);
          } else if (this.curIdf === "orthimage") {
            this.addEarthBuildRect();
          }

          // } else {
          //     console.log("not cesium defined");
          // }
          if (!this.handModule) {
            // 非手动模式下，可以点击违建点
            if (viewer.selectedEntity) {
              let enti = viewer.selectedEntity;
              if (enti.extraProps) {
                const entiInfo = this.buildList.filter(
                  item => item.id === enti.extraProps.id
                )[0];
                if (entiInfo) {
                  // console.log("entiInfo:", entiInfo);
                  if (enti.extraProps.id === this.popid) {
                    this.popid = null;
                    return;
                  }
                  this.popid = enti.extraProps.id;
                  if (!entiInfo.height) {
                    entiInfo.height = entiInfo.coordinates
                      ? Number(entiInfo.coordinates.split(",")[2])
                      : 0;
                  }
                  this.popdata = entiInfo;
                  this.$emit("clickPot", enti.extraProps.id);
                } else {
                  // console.log("entiInfo:", this.buildList, enti.extraProps.id);
                  this.$message.warning("无效违建点id");
                }
              }
            }
          }
        }, ScreenSpaceEventType.LEFT_CLICK);
      } else {
        this.handler.removeInputAction(ScreenSpaceEventType.LEFT_CLICK);
      }
    },
    // 点击地图点，弹出照片信息
    // 手动添加违建点
    addEarthBuild(position, isCartographic = false) {
      if (!this.handModule) {
        return;
      }
      let viewer = this.viewerR,
        id = Date.now(),
        ld = this.latestDate,
        ellipsoid = viewer.scene.globe.ellipsoid,
        lng = 0,
        lat = 0,
        area = position.area || 0;
      if (!isCartographic) {
        let Pradius = viewer.camera.pickEllipsoid(position, ellipsoid);
        if (!Pradius) {
          this.$message.warning("拾取点失败，请重试");
          return;
        }
        // 将笛卡尔坐标转换为地理坐标
        let cartographic = ellipsoid.cartesianToCartographic(Pradius);
        // 将弧度转为度的十进制度表示
        lng = cMath.toDegrees(cartographic.longitude);
        lat = cMath.toDegrees(cartographic.latitude);
      } else {
        lng = position.lng;
        lat = position.lat;
      }
      sampleTerrainMostDetailed(this.terrainProvider, [
        Cartographic.fromDegrees(lng, lat)
      ]).then(updatedCartographics => {
        //
        const info = updatedCartographics[0],
          high = info.height;
        // console.log("high:", high);
        // let name = `${ld[0].split(",")[2]}vs${ld[1].split(",")[2]}_违建点${id % 100000}`;
        // name = name.replace(/-/g, ".");
        let name = this.markName;
        // if (this.buildList.filter(item=>item.name===name).length > 0) {
        //     name += '1';
        // }
        const positionC3 = Cartesian3.fromDegrees(lng, lat, high),
          billboard = {
            image: buildIcon,
            verticalOrigin: VerticalOrigin.BOTTOM,
            scaleByDistance: new NearFarScalar(30000, 1, 100000, 0),
            width: 24,
            height: 24,
            disableDepthTestDistance: Number.POSITIVE_INFINITY
          },
          label = {
            text: name,
            font: "10pt Source Han Sans CN",
            fillColor: Color.fromCssColorString("#fefefe"),
            outlineColor: Color.fromCssColorString("#000"),
            outlineWidth: 2,
            verticalOrigin: VerticalOrigin.BOTTOM,
            pixelOffset: new Cartesian2(0, 20),
            scaleByDistance: new NearFarScalar(100, 1, 800, 0),
            disableDepthTestDistance: Number.POSITIVE_INFINITY
          };
        let point = null,
          build = {
            id,
            name,
            area,
            photoUrl: false,
            note: "",
            longitude: lng,
            latitude: lat,
            height: high,
            isHand: true // 手动标记的点
          };
        // 点云模式下点的标记
        if (!isCartographic) {
          point = viewer.entities.add({
            position: positionC3,
            billboard,
            label
          });
        } else {
          // 正射模式下的点标记及面框
          point = position.enti;
          point.position = positionC3;
          point.billboard = billboard;
          point.label = label;
          // 用中心点的高度去更新多边形的高度
          // let pli = position.coordStr, len = pli.length;
          // for(let i = 0; i < len; i++) {
          //     if ((i + 1) % 3 === 0) {
          //         pli[i] = high;
          //     }
          // }
          build.pointInfo = position.coordStr.join(",");
        }
        point.extraProps = { id };
        this.illegalList[id] = point;

        this.buildList.push(build);

        const param = {
          name,
          area,
          note: "",
          longitude: lng,
          latitude: lat
        };
        if (isCartographic) {
          param.pointInfo = build.pointInfo;
        }
        this.$emit("saveOneAddPoint", param, id);
        // this.active = this.buildList.length-1;
      });
    },
    // 手动添加正射违建面
    addEarthBuildRect() {
      if (!this.handModule) {
        return;
      }
      // 非第一次点击，只要加坐标就行了;
      if (this.aid) {
        let rec = this.areaEntity[this.aid],
          pos = rec.posList;
        pos.push(pos[pos.length - 3], pos[pos.length - 2], pos[pos.length - 1]);
        return;
      }
      // 第一次点击
      const id = new Date().getTime();
      const aim = {
        id,
        area: 0,
        posList: [
          this.mousePos.lng,
          this.mousePos.lat,
          0,
          this.mousePos.lng,
          this.mousePos.lat,
          0
        ]
      };
      this.areaEntity[id] = aim;
      this.aid = id;
      let area = this.viewerR.entities.add({
        polygon: {
          hierarchy: new CallbackProperty(() => {
            let pointList = this.getPositionById(id);
            return new PolygonHierarchy(
              Cartesian3.fromDegreesArrayHeights(pointList)
            );
          }, false),
          fill: false
          // material: Color.fromRgba(0x332c44f8),
          // disableDepthTestDistance: (Number.POSITIVE_INFINITY - 1)
        },
        polyline: {
          positions: new CallbackProperty(() => {
            let pointList = this.getPositionById(id);
            return Cartesian3.fromDegreesArrayHeights([
              ...pointList,
              pointList[0],
              pointList[1],
              pointList[2]
            ]);
          }, false),
          width: 2,
          material: Color.fromRgba(0xff2c44f8)
          // disableDepthTestDistance: (Number.POSITIVE_INFINITY - 1)
        }
      });
      this.areaEntity[id].tips = this.viewerR.entities.add({
        position: new CallbackProperty(() => {
          let pointList = [this.mousePos.lng, this.mousePos.lat];
          return Cartesian3.fromDegrees(...pointList);
        }, false),
        label: {
          text: "单击右键停止",
          font: "10pt Source Han Sans CN",
          // backgroundColor: Color.WHITE, // fromBytes(255, 255, 255, 255),
          // showBackground: true,
          verticalOrigin: VerticalOrigin.TOP,
          pixelOffset: new Cartesian2(0, -20),
          scaleByDistance: new NearFarScalar(1000, 1, 8000, 0)
        }
      });
      this.areaEntity[id].item = area;
    },
    getPointListCenter(id) {
      let pointList = this.areaEntity[id].posList;
      if (!pointList.length) return null;

      let maxLat = -90,
        minLat = 90,
        maxLng = -180,
        minLng = 180;
      pointList.map((p, i) => {
        if (i % 3 === 0) {
          //lng
          if (p > maxLng) maxLng = p;
          if (p < minLng) minLng = p;
        } else if (i % 3 === 1) {
          //lat
          if (p > maxLat) maxLat = p;
          if (p < minLat) minLat = p;
        }
        return null;
      });
      return [(maxLng + minLng) / 2, (maxLat + minLat) / 2];
    },
    getAreaString(pointList) {
      let area = 0,
        projector = new WebMercatorProjection();

      let list = pointList
        .map((p, i) => {
          if (i % 3 === 0) {
            let point = Cartographic.fromDegrees(p, pointList[i + 1]);
            return projector.project(point);
          }
          return p;
        })
        .filter((p, i) => i % 3 === 0);

      let o = list[0];
      for (let i = 1; i < list.length - 1; i++) {
        let a = list[i];
        let b = list[i + 1];
        area += (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
      }
      area = (0.5 * Math.abs(area)).toFixed(2);
      return area;
    },
    getPositionById(id) {
      const enti = this.areaEntity[id];
      if (enti) {
        return enti.posList;
      } else {
        return [];
      }
    },
    flyToReactangle(viewer, { west, south, east, north }, duration) {
      viewer.camera.flyTo({
        destination: new Cesium.Rectangle(
          (west / 180) * Math.PI,
          (south / 180) * Math.PI,
          (east / 180) * Math.PI,
          (north / 180) * Math.PI
        ), //摄像机的最终位置
        duration: duration
      });
    },
    // 定位至经纬度坐标
    flyToPosition(viewer, lng, lat, height = 8000, duration = 0) {
      // console.log("lng.lat:", lng, lat);
      viewer.camera.flyTo({
        duration,
        destination: Cartesian3.fromDegrees(lng, lat, height)
      });
    },
    // 手动标记模式
    markByHand(idf) {
      this.curIdf = idf;
      if (!this.handModule) {
        this.handModule = true;
      } else {
        this.handModule = false;
      }
    },
    // 智能分析返回结果地图绘制
    toggleAIrect(rectlist, optType) {
      /**
       * params: [{ id, name, strlist }], add/remove/flyto
       */
      if (optType === "add") {
        const entiList = [];
        // console.log(rectlist);
        rectlist.forEach(item => {
          //
          const {
            name,
            coordinates,
            id,
            longitude,
            latitude,
            height,
            pointInfo
          } = item;
          if (longitude === null || latitude === null) {
            console.log("无效的违建点");
            return;
          }
          if (!this.illegalList[id]) {
            const coords = coordinates
              ? coordinates.split(",").map(co => Number(co))
              : null;
            let entiBox = this.viewerR.entities.add({
              position: coords
                ? Cesium.Cartesian3.fromDegrees(coords[0], coords[1], coords[2])
                : Cesium.Cartesian3.fromDegrees(
                    longitude,
                    latitude,
                    height || 0
                  ),
              box: coords
                ? {
                    dimensions: new Cesium.Cartesian3(
                      coords[3],
                      coords[4],
                      coords[5]
                    ),
                    // material: Color.RED.withAlpha(0.5),
                    fill: false,
                    outline: true,
                    outlineColor: Color.RED
                  }
                : undefined,
              polygon: pointInfo
                ? {
                    hierarchy: Cesium.Cartesian3.fromDegreesArrayHeights(
                      pointInfo.split(",").map(item => Number(item))
                    ),
                    outlineColor: Color.RED,
                    fill: false,
                    outline: true,
                    perPositionHeight: true
                  }
                : undefined,
              billboard: {
                width: 24,
                height: 24,
                image: buildIcon,
                verticalOrigin: VerticalOrigin.BOTTOM,
                scaleByDistance: new NearFarScalar(30000, 1, 100000, 0),
                disableDepthTestDistance: Number.POSITIVE_INFINITY
              },
              label: {
                text: name,
                font: "10pt Source Han Sans CN",
                fillColor: Color.fromCssColorString("#fefefe"),
                outlineColor: Color.fromCssColorString("#000"),
                outlineWidth: 2,
                verticalOrigin: VerticalOrigin.BOTTOM,
                pixelOffset: new Cartesian2(0, 20),
                scaleByDistance: new NearFarScalar(100, 1, 800, 0),
                disableDepthTestDistance: Number.POSITIVE_INFINITY
              }
            });
            entiBox.extraProps = {
              id: item.id
            };
            this.illegalList[id] = entiBox;
            entiList.push(entiBox);
          }
        });
        this.flyDirect(entiList, 0);
      } else if (optType === "flyTo") {
        if (this.illegalList[rectlist]) {
          this.flyDirect(this.illegalList[rectlist]);
        }
      } else if (optType === "remove") {
        if (this.illegalList[rectlist]) {
          this.viewerR.entities.remove(this.illegalList[rectlist]);
          this.illegalList[rectlist] = undefined;
        }
      } else if (optType === "removeAll") {
        Object.keys(this.illegalList).forEach(key => {
          const enti = this.illegalList[key];
          this.viewerR.entities.remove(enti);
        });
        this.illegalList = {};
      }
      // console.log("标注结果到地图...");
    },
    // 统一的定位方法
    flyDirect(content, duration = 1.0) {
      // console.log("flyto content:", content);
      let offset = new HeadingPitchRange(0.0, cMath.toRadians(-90), 30);
      if (Array.isArray(content)) {
        offset = new HeadingPitchRange(0.0, cMath.toRadians(-90));
      }
      this.viewerR.flyTo(content, {
        duration,
        offset
      });
    },
    closeCpop() {
      this.popid = null;
    },
    reOpenCpop() {
      let id = this.popid;
      this.popid = null;
      setTimeout(() => {
        this.popid = id;
      }, 100);
    },
    updatePotId(oldId, newId) {
      //
      const enti = this.illegalList[oldId];
      if (enti) {
        enti.extraProps.id = newId;
        this.illegalList[newId] = enti;
        delete this.illegalList[oldId];
      }
    },

    //正射影像
    orthophoto(viewer, url) {
      if (!url) return;
      let domLayer = new Cesium.UrlTemplateImageryProvider({
        url: url,
        maximumLevel: 18
      });
      viewer.imageryLayers.addImageryProvider(domLayer);
    },

    showBigPic(url, i) {
      // console.log("showbigpic");
      this.list_pic_url = [{ url }];
      const viewer = this.$el.querySelector("#images").$viewer;
      viewer.index = i;
      viewer.show();
      // document.querySelector(".viewer-container").style = "z-index:999999";
    },

    movePopup() {
      if (!window.viewerR) {
        console.log("earth has not init!");
        return;
      }
      const { scene } = window.viewerR,
        { longitude, latitude, height } = this.popdata;
      const postRenderCall = scene.postRender.addEventListener(() => {
        //
        let scratch = new Cartesian2(),
          p = Cartesian3.fromDegrees(longitude, latitude, height);
        if (longitude < latitude) {
          p = Cartesian3.fromDegrees(latitude, longitude, height);
        }
        const canvasPosition = scene.cartesianToCanvasCoordinates(p, scratch);
        if (cdefined(canvasPosition)) {
          // console.log("canvasPosition", canvasPosition);
          this.left = parseFloat(canvasPosition.x) + "px";
          this.top = parseFloat(canvasPosition.y) + "px";
          // if(that.isBackHide){
          //   let j = camera.position, n = scene.globe.ellipsoid.cartesianToCartographic(j).height;
          //   if (!(n += 1 * scene.globe.ellipsoid.maximumRadius, Cartesian3.distance(j, p) > n)) {
          //     container[i].showPop = true;
          //   } else {
          //     container[i].showPop = false;
          //   }
          // }
        }
      });
    },
    close() {
      this.popid = null;
    },

    matchImg() {
      this.$emit("imgMatch");
    },

    // 照片操作（历史照片、更改照片、标记）
    handlePictureOperation(pictureData) {
      this.$emit("handlePictureOperation", pictureData);
    },

    // kml矢量
    toggleKml({ id, url, opt }) {
      // let viewer = this.viewer;
      if (opt == "add") {
        this.addKml({ viewer: this.viewerL, id, url });
        this.addKml({ viewer: this.viewerR, id, url });
      } else if (opt == "remove") {
        this.removeKml({ viewer: this.viewerL, id });
        this.removeKml({ viewer: this.viewerR, id });
      } else if (opt == "flyTo") {
        this.flyToKml({ viewer: this.viewerL, id });
        this.flyToKml({ viewer: this.viewerR, id });
      }
    },
    addKml({ viewer, id, url }) {
      //console.log('addKml', id);
      let options = {
        camera: viewer.scene.camera,
        canvas: viewer.scene.canvas,
        clampToGround: true //开启贴地
      };
      let kml = Cesium.KmlDataSource.load(url, options);
      viewer.dataSources.add(kml);
      kml.then(dataSource => {
        //console.log("dataSource:",dataSource);

        dataSource.name = id;
        // dataSource.entities.values.forEach(item => {
        //   item.billboard.disableDepthTestDistance = Number.POSITIVE_INFINITY; //去掉地形遮挡
        //   // item.kml.disableDepthTestDistance = Number.POSITIVE_INFINITY
        // })
        // console.log(dataSource);
        let entities = dataSource.entities.values;
        //console.log("entities.length",entities.length);
        for (let i = 0; i < entities.length; i++) {
          let entity = entities[i];

          if (Cesium.defined(entity.polygon)) {
            //console.log("entity",i,entity);

            if (
              !Cesium.defined(entity.polygon.fill) ||
              entity.polygon.fill == 0
            ) {
              entity.polygon.fill = 1;
              entity.polygon.material = new Cesium.Color(0.0, 0.0, 0.0, 0.0);
            }

            let lineWidth, lineColor;
            if (Cesium.defined(entity.polygon.outlineWidth)) {
              lineWidth = entity.polygon.outlineWidth.getValue(
                Cesium.JulianDate.now()
              );
            } else {
              lineWidth = 2;
            }
            //console.log(entity.polygon.outlineColor)
            if (Cesium.defined(entity.polygon.outlineColor)) {
              lineColor = entity.polygon.outlineColor.getValue(
                Cesium.JulianDate.now()
              );
            } else {
              lineColor = Cesium.Color.RED;
            }
            // console.log(lineWidth);
            // console.log(lineColor);
            entity.polyline = {
              // 轮廓线
              positions: entity.polygon.hierarchy._value.positions,
              width: 2,
              material: lineColor,
              clampToGround: true //开启贴地
            };
            //console.log("entity.billboard",i,entity.billboard.disableDepthTestDistance);
          }
        }
      });
      // viewer.flyTo(kml)
    },
    removeKml({ viewer, id }) {
      let vdatas = viewer.dataSources;
      for (let i = 0; i < vdatas.length; i++) {
        let data = vdatas.get(i);
        if (data.name === id) {
          viewer.dataSources.remove(data);
        }
      }
    },
    flyToKml({ viewer, id }) {
      let vdatas = viewer.dataSources;
      for (let i = 0; i < vdatas.length; i++) {
        let data = vdatas.get(i);
        if (data.name === id) {
          viewer.flyTo(data, {
            duration: 0.5
          });
        }
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.analysis-earth {
  display: flex;
  justify-content: space-between;
  /deep/ .cesium-viewer-bottom {
    display: none !important;
  }
  /deep/ .cesium-viewer-animationContainer {
    display: none !important;
  }
  &-title {
    position: absolute;
    top: 0.1rem;
    left: 50%;
    transform: translateX(-50%);
    font-size: 0.16rem;
    color: #fff;
    z-index: 100;
  }
  &-container {
    position: relative;
    width: 100vw;
    height: calc(100vh - 1.62rem);
  }
  &-container-right {
    position: relative;
    width: 50vw;
    border: 1px solid #02415a;
    overflow: hidden;
  }
  &-container-left {
    position: relative;
    width: 50vw;
    height: calc(100vh - 1.62rem);
    border: 1px solid #02415a;
    &-hide {
      width: 50vw;
      margin-left: -50vw;
      padding-right: 0.28rem;
    }
  }
  .crosshair {
    position: absolute;
    top: 50%;
    left: 50%;
    z-index: 1;
    .cross {
      position: absolute;
      top: -10px;
      height: 21px;
      width: 2px;
      background: yellow;
    }
    .cross::after {
      position: absolute;
      content: "";
      width: 21px;
      height: 2px;
      left: -10px;
      top: 10px;
      background: yellow;
    }
  }
  .cpop {
    width: 3rem;
    z-index: 1;
    position: absolute;
    background: rgba(0, 0, 0, 0.8);
    transform: translate3d(-50%, calc(-100% - 0.4rem), 15px);
    // transform: translate3d(-50%, -115%, 15px);
    .cpop-content {
      padding: 0.1rem;
      color: #fff;
      .img {
        cursor: pointer;
        width: 100%;
      }
      .img-match {
        width: 100%;
        height: 1.5rem;
        color: rgba(0, 0, 0, 0.8);
        background: rgba(255, 255, 255, 0.8);
        font-size: 0.18rem;
        text-align: center;
        border-radius: 3px;
        line-height: 1.5rem;
        cursor: pointer;
        margin-bottom: 0;
      }
    }
    .cpop-title {
      height: 0.3rem;
      line-height: 0.3rem;
      width: 100%;
      font-size: 0.16rem;
      text-align: left;
      // margin-top: .1rem;
      .cpop-close {
        // background: #ff0;
        width: 0.3rem;
        height: 0.3rem;
        color: #fff;
        position: absolute;
        right: 0;
        top: 0.03rem;
        cursor: pointer;
        text-align: center;
        &:hover {
          @include fontColor("mainColor");
        }
      }
    }
    .content-item {
      text-align: left;
      font-size: 0.13rem;
      margin: 0.1rem 0;
      // overflow: hidden;
    }
    .content-btn {
      margin-top: 0.1rem;
      display: flex;
      justify-content: space-around;
      font-size: 0.14rem;
      @include fontColor("mainColor");
      .btn-item {
        position: relative;
        width: 100%;
        line-height: 0.2rem;
        text-align: center;
        cursor: pointer;
        user-select: none;
      }
      .btn-item:nth-last-child(n + 2)::after {
        position: absolute;
        right: 0;
        top: calc(50% - 0.06rem);
        content: "";
        width: 1px;
        height: 0.12rem;
        background: rgba(255, 255, 255, 0.4);
      }
    }
  }
  .measure {
    position: absolute;
    right: 0.1rem;
    bottom: 0.1rem;
    z-index: 100;
  }
  .toRight {
    right: 0.1rem;
  }
  .toLeft {
    left: 0.63rem;
  }
  .toCenter {
    left: 50%;
  }
  .measureRight {
    position: absolute;
    // right: .1rem;
    // bottom: 0.1rem;
    // z-index: 20;
    bottom: 0.1rem;
    height: 1.1rem;
    width: 0.515rem;
    z-index: 20;
  }
}
</style>
