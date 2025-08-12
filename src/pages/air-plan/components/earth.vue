<template>
  <div class="earthComponent" id="earthComponent" @mouseleave="mouseLeave">
    <!-- 人工上传矢量预览处图像高度较小，手动设置最小高度 -->
    <!-- <iframe id="earth" src="/earth-task.html" :style="{height:height || '100%'}" /> -->
    <div id="earth" :style="{height:height || '100%'}"></div>
    <div class="vue_cesium_popup">
       <!-- 标题弹框 -->
      <TitlePop :data="titleList"></TitlePop>
    </div>
    <LayerOperation
      v-if="haveLayer"
      :styleObj="layerConfig.styleObj"
      :layerOperationConfigType="layerConfig.layerOperationConfigType"
      :alpha="layerConfig.alpha"
      @handle-transform-dimension="changeSceneMode"
      @handle-preload-modal="handlePreloadModal"
      @handle-flyto-entity="handelFlytoEntity"
      @handle-other-type-flyto-position="flyToPositionOrId"
      @handle-remove-air="handleRemoveAir"
      @handle-del-entity="handleDelEntities"
      @handle-show-layer-manage="handleShowLayerManage"
      @handle-map-change="handleMapChange"
    ></LayerOperation>
  </div>
</template>
<script>
import LayerOperation from "@/components/layer-operation";
import * as turf from '@turf/turf'; // 地理坐标计算库
import { Notification } from 'element-ui';

// import nestNormal from "./new-images/guding0.png";
import nestNormal from "./images/nest/0_-1.png"
import appNormal from "./images/nest/drone.png"
import waterpool from "./images/waterpool.png";
import waterfactory from "./images/waterfactory.png";
import waterpump from "./images/waterpump.png";
import suricon from "./images/suricon.png";
import markerBtn from "./images/marker2.png"
import orthMixin from "./js/orthMixin";
import TitlePop from './common/titlePop.vue';
// 从大僵获取的禁飞区数据
import banFlyData from "./json/banFly.json"
import { mapState, mapMutations } from "vuex";
import { Cartesian3 } from 'cesium';
export default {
  data() {
    return {
        titleList: [],
        kmlCount: 0,
        pathRed: false,
        pointer: false,
        overTwoKM: false,
        fenceColor: {
          disable: {
            areaColor: {
              r: 255, g: 107, b: 0
            },
            lineColor: {
              r1: 238, g1: 52, b1: 17
            },
          },
          enable: {
            areaColor: {
              r: 255, g: 221, b: 0
            },
            lineColor: {
              r1: 64, g1: 200, b1: 49
            },
          }
        },
        isEditCircle: false,
        baseHeight: 0,
        safeHeightTerrain: 5,
        // pointHeight: 75
    };
  },
  props: {
    height: String,
    defaultAlt: Number,
    mold:Number,
    takeOffLandAlt:Number,
    isDefault3D: {
      type: Boolean,
      default: false,
    },
    layerConfig: {
      type: Object,
      
    },
    haveLayer: {
      type: Boolean,
      default: false,
    },
    drone:{
      type: Object,
    },
    banfly: {
      type: Boolean,
      default: true
    }
  },
  mixins: [orthMixin],
  components: {
    TitlePop,
    LayerOperation,
  },
  created() {
    this.timer = null;
    this.airEntitiesList = [];
    this.airEntitiesLists = {};
    this.nestList = [];
    this.circleList = [];
    this.store = {};
    this.stores = {};
    this.storesModel = {};
    this.airLayerStore = {};
    this.airLayerStoreFine = {}; // 精细巡检特定航线
    this.tubeList = [];
    this.pathList = [];
    this.terrainProvider = null;
    //保存编辑中的航线
    this.pointEditEntity = {
      markerList: [],
      pathList: [],
      labelList: [],
    };
    this.pathEditCollection = null;
    this.pointEditCollection = null;
    this.pointDraged = null; //当前拖拽的点
    this.pointSelected = null; //当前选中的点

    this.haveTerrain = false; //是否已加载地形
    this.nestPosition = [];
    this.canEditPoint = false;
    this.currPosition = []; //鼠标实时位置
    this.currEntity = [];
    this.currPointList = [];
    this.isMovingPoint = false; //是否正在拖动点
    this.isMovingCirClePoint = false;
    this.pointNum = 0; //航点数
    this.pointIndex = 0; //航点序号
    this.pathIndex = 0; //航线序号
    this.lineLength = 0; //航线总长(没有起降高度)
    this.lineTakeOffLandAltLength = 0; //航线总长(有起降高度，不算返航，暂时线状巡视有用)
    this.taskLength=0; // 任务长度, 现状巡视 有用
    this.MapConfig = {
      defaultSrc: 0,
      defaultType: "satellite", //"street"
      maximumLevel: 18,
      mapList: [
        {
          name: "天地图",
          street: "http://t0.tianditu.gov.cn/vec_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=vec&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
          satellite: "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
          // satellite: "https://services.arcgisonline.com/ArcGIS/rest/services/world_Imagery/MapServer/tile/{z}/{y}/{x}",
          label:
            "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
          zhuji:
            "http://t0.tianditu.gov.cn/cia_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=cia&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
          subdomains: "01234567",
        },
        {
          name: "天地图2",
          street:
            "http://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
          satellite:
            "http://webst0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=6&x={x}&y={y}&z={z}",
          subdomains: "1234",
        },
        {
          name: "openlayers",
          street:
            "https://c.tile.thunderforest.com/cycle/{z}/{x}/{y}.png?apikey=6170aad10dfd42a38d4d8c709a536f38",
          satellite:
            "http://api.mapbox.com/v4/mapbox.streets-satellite/{z}/{x}/{y}.png?access_token=pk.eyJ1IjoiZWx2aXNsY29kZSIsImEiOiJjamZya3RvdmUyMmF0MzNtZGp5ejlqMTN4In0.p3fWkV591iMyammqDjYaMQ",
          subdomains: "",
        },
        {
          name: "deepcolor",
          street:
            "http://map.geoq.cn/ArcGIS/rest/services/ChinaOnlineStreetPurplishBlue/MapServer/tile/{z}/{y}/{x}",
          subdomains: "1234",
        }
      ],
      orginMap: {
        mapUrl: "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
        mapSubdomains: "0123",
        lableUrl:
          "http://t{s}.tianditu.cn/DataServer?T=cva_w&X={x}&Y={y}&L={z}",
        lableSubdomains: "01234567",
      },
    },
    this.measureStore = {};
    this.measureList = [];
    this.showRemove = false;
    this.isMovingCircle = false;
    this.isRotateCirClePoint = false;
    this.isMoveingCirClePointKey = 0;
    this.isRotateCirClePointKey = 0;
    this.rotatePrevPoint = [];
    this.coordinatePoint = [];
    this.angle = null;
    this.surroundCircle = {
        dis: 100,
        circle: [],
        orthogon: [],
        vertextPoints: [],
        lineCenterPoints: [],
        cornerRadiusInMeters: 0,
        entryPoint: [],
        centerPoint:[],
    };
    this.picturePoint = null;
    this.TxtPC = {}; // 保存文本点云
    this.banFlyStore = [],
    this.fenceStore = {}; // 电子围栏
    this.banFlyAreaList = []; // 禁飞区geometry
  },
  mounted() {
    // 初始化地图配置信息
    // this.$get('/mapManage/listAll')
    // .then(params => {
    //   const result = params.param.result;
    //   let mapConfigList = result.map(item => item);
    //   let curIndex = result.findIndex(item =>item.checked);
    //   this.setMapConfig({mapConfigList, curIndex})
    //   let mapConf={};
    //   mapConf.mapList=mapConfigList;
    //   this.handleSwitchMap(mapConf, curIndex, 0);
    // })
    // .catch(e=>{console.log(e);})
   
    this.initEarthNew();
    // this.startTimer();
    // document.onmousemove = () => {
    //   this.startTimer();
    // };
    // this.drawNest([120.10252130435045, 30.12978209968473, 20], "test");
    // setTimeout(() => {
    //   this.addImg();
    // }, 5000);
  },
  methods: {
    ...mapMutations([
      "setMapConfig"
      ]
    ),
    addImg() {
      function zeroFill(num, len, radix) {
          var str = num.toString(radix || 10);
          while (str.length < len) {
              str = "0" + str;
          }
          return str;
      }
      let provider = new Cesium.UrlTemplateImageryProvider({
        maximumLevel: 14,
        url: "http://localhost:8003/tilesets/TjTile/{nz}/{ny}/{nx}.png",
        customTags : {
            nz: function(imageryProvider, x, y, level) {
              // console.log(x, y, level);
                return 'L' + zeroFill(level, 2, 10);
            },
            nx: function(imageryProvider, x, y, level) {
                return 'C' + zeroFill(x, 8, 16);
            },
            ny: function(imageryProvider, x, y, level) {
                return 'R' + zeroFill(y, 8, 16);
            },
        },
        hasAlphaChannel: false,
      });
      this.viewer.imageryLayers.addImageryProvider(provider);
    },
    // 限飞区数据
    toggleBanFly(){
      let Cesium = this.Cesium
      let resData = banFlyData
      const resMap = new Map();
      let res = resData.filter(
        list => !resMap.has(list.name) && resMap.set(list.name, 1)
      );
      // 修改：禁飞区和限高区分别加载，区分层级
      if(res.length > 0){
        res.forEach((item, index)=>{
          if(item.sub_areas && item.sub_areas.length){
            // let banFly0 = item.sub_areas.filter(item=>item.height===0);
            // let banFly120 = item.sub_areas.filter(item=>item.height>0);

            // if (banFly120.length > 1) {
            //   console.log("over 111", banFly120, banFly0);
            // }
            // let holesCartesian = banFly0.map(item=>{
            //   let hole = item.polygon_points[0].reduce((prev, cur)=>{return prev.concat(cur)},[]);
            //   return {positions: Cesium.Cartesian3.fromDegreesArray(hole)}
            // });

            // banFly120.forEach((subItem, subIndex)=>{
            //   if(subItem.polygon_points) {
            //     const hiera = subItem.polygon_points[0].reduce((prev, cur)=>{return prev.concat(cur)},[]);
            //     // let holes = banFly0[subIndex] ? banFly0[subIndex].polygon_points[0].reduce((prev, cur)=>{return prev.concat(cur)},[]) : [];
            //     let enti = this.viewer.entities.add({
            //       type: 'banFlyHeight',
            //       banHeight: subItem.height,
            //       polygon: {
            //         hierarchy: {
            //           positions: Cesium.Cartesian3.fromDegreesArray(hiera),
            //           holes: holesCartesian.length > 0 ? holesCartesian : undefined,
            //         },
            //         fill: true,
            //         material: Cesium.Color.fromCssColorString(subItem.color).withAlpha(0.5),
            //       }
            //     });
            //     this.banFlyStore.push(enti);
            //   }
            // });

            // banFly0.forEach((subItem, subIndex)=>{
            //   if(subItem.polygon_points) {
            //     const hiera = subItem.polygon_points[0].reduce((prev, cur)=>{return prev.concat(cur)},[]);
            //     let enti = this.viewer.entities.add({
            //       type: 'banFly',
            //       polygon: {
            //         hierarchy: Cesium.Cartesian3.fromDegreesArray(hiera),
            //         fill: true,
            //         material: Cesium.Color.fromCssColorString(subItem.color).withAlpha(0.5),
            //       }
            //     });
            //     this.banFlyStore.push(enti);
            //   }
            // });
            // console.log("over 111", item);
            item.sub_areas.forEach((subItem, subIndex)=>{
              if(subItem.polygon_points) {
                const hiera = subItem.polygon_points[0].reduce((prev, cur)=>{return prev.concat(cur)},[]);
                let enti = this.viewer.entities.add({
                  type: subItem.height === 0 ? 'banFly' : 'banFlyHeight',
                  banflyHeight: subItem.height,
                  polygon: {
                    hierarchy: Cesium.Cartesian3.fromDegreesArray(hiera),
                    fill: true,
                    material: Cesium.Color.fromCssColorString(subItem.color).withAlpha(0.5),
                  },
                  polyline: {
                    positions: Cesium.Cartesian3.fromDegreesArray(hiera),
                    material: Cesium.Color.fromCssColorString(subItem.color),
                    width: 2.0
                  },
                  show: true,
                });
                this.banFlyStore.push(enti);
              }
            })
          }
        })
      }
    },
    // 禁飞区显示隐藏
    showBanFly(show) {
      if (show) {
        this.toggleBanFly()
      } else {
        this.banFlyStore.forEach(item => {
          this.viewer.entities.remove(item)
        });
        this.banFlyStore = []
      }
    },
    startTimer() {
      clearInterval(this.timer);
      this.timer = setInterval(() => {
        window.location.reload();
      }, 600000);
    },
    // 初始化
    initEarthNew() {
      console.log('initEarthNew');
      Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIyMzZiYjczOS0wZTEwLTQ2NjUtYWUwZS0xYTY3NTZiNzdlYWIiLCJpZCI6MzQzMDYsImlhdCI6MTYwMDE0MTU2Mn0.wsGeEZTK4Ois0WN_XyLvislgSJCquZwmTm7wMHRbbQg'
      let viewer = new Cesium.Viewer("earth", {
        fullscreenButton: false,
        geocoder: false,
        homeButton: false,
        infoBox: false, //矢量点选的信息栏
        sceneModePicker: false,
        selectionIndicator: false,
        timeline: false,
        shouldAnimate : false,
        navigationHelpButton: false,
        baseLayerPicker: false,
      });
      document.getElementsByClassName("cesium-viewer-bottom")[0].style.display = "none";
      document.getElementsByClassName("cesium-viewer-animationContainer")[0].style.display = "none";

      viewer.scene.screenSpaceCameraController.minimumZoomDistance = 10;//相机的高度的最小值
      viewer.scene.screenSpaceCameraController.maximumZoomDistance = 20000000; //相机高度的最大值
      viewer.scene.globe.baseColor = Cesium.Color.BLACK;

      viewer.scene.screenSpaceCameraController.tiltEventTypes = [Cesium.CameraEventType.PINCH, Cesium.CameraEventType.RIGHT_DRAG, Cesium.CameraEventType.MIDDLE_DRAG];
      viewer.scene.screenSpaceCameraController.zoomEventTypes  = [Cesium.CameraEventType.PINCH, Cesium.CameraEventType.WHEEL];
      // viewer.scene.mode = Cesium.SceneMode.SCENE2D;//默认为3D模式
      // viewer.sceneModePicker.viewModel.duration = 0.0;//关闭二三维切换动画效果
      // viewer.extend(Cesium.viewerCesiumInspectorMixin); // cesium调试工具

      // 指挥调度页的批量任务和周期任务会用到此组件，会造成首页地图无法正常使用，原因是window对象中的viewer、Cesium被修改
      window.viewerLine = viewer;
      // window.Cesium = Cesium;
      this.viewer = viewer;
      this.Cesium = Cesium;

      //初始化指北针
      let options = {}
      // 用于在使用重置导航重置地图视图时设置默认视图控制。接受的值是Cesium.Cartographic 和 Cesium.Rectangle.
      options.defaultResetView = Cesium.Rectangle.fromDegrees(112.6923215, 37.926471, 20500)
      // 用于启用或禁用罗盘。true是启用罗盘，false是禁用罗盘。默认值为true。如果将选项设置为false，则罗盘将不会添加到地图中。
      options.enableCompass = true
      // 用于启用或禁用缩放控件。true是启用，false是禁用。默认值为true。如果将选项设置为false，则缩放控件将不会添加到地图中。
      options.enableZoomControls = true
      // 用于启用或禁用距离图例。true是启用，false是禁用。默认值为true。如果将选项设置为false，距离图例将不会添加到地图中。
      options.enableDistanceLegend = true
      // 用于启用或禁用指南针外环。true是启用，false是禁用。默认值为true。如果将选项设置为false，则该环将可见但无效。
      options.enableCompassOuterRing = false
      CesiumNavigation.umd(viewer, options)
      let nav = document.getElementsByClassName('navigation-controls')[0]
      nav.style.display = 'none'
      let compass = document.getElementsByClassName('compass')[0]
      compass.style.top = '0.55rem';

      // 添加底图
      this.viewer.imageryLayers.removeAll();
      const M = this.$store.state.mapCfg,
        baseImg = M.mapList[M.defaultSrc];
      let provider = new Cesium.UrlTemplateImageryProvider({
        maximumLevel: baseImg.maximumLevel,
        url: baseImg.url,
        hasAlphaChannel: false,
      });
      this.backMap = this.viewer.imageryLayers.addImageryProvider(
        provider,
        0
      );

      if (this.$store.state.innerImgUrl) {
        let provider = new Cesium.UrlTemplateImageryProvider({
          maximumLevel: 16,
          url: this.$store.state.innerImgUrl,
          hasAlphaChannel: true,
          // rectangle: Cesium.Rectangle(
          //     113.504852056503 / 180 * Math.PI,
          //     22.6351581243109 / 180 * Math.PI,
          //     114.258810281754 / 180 * Math.PI,
          //     23.1517446041107 / 180 * Math.PI
          // )
        });
        viewer.imageryLayers.addImageryProvider(
          provider,1
        );
        let delta = 0.1;
        viewer.camera.flyTo(
        {
          destination: Cesium.Rectangle.fromDegrees(
            113.881831169 - delta,
            22.893451364 - delta,
            113.881831169 + delta,
            22.893451364 + delta
          ),  
          duration: 0 
        });
      }

      this.viewer.scene.mode = this.isDefault3D ? this.Cesium.SceneMode.SCENE3D : this.Cesium.SceneMode.SCENE2D;//默认为2D模式
      // 屏幕空间误差
      if (localStorage.getItem("spaceError")) {
          let spaceError = Number(localStorage.getItem("spaceError"));
          if (!isNaN(spaceError)) {
              viewer.scene.globe.maximumScreenSpaceError = spaceError;
          }
      }
      // this.viewer.scene.globe.show = false;//隐藏地球
      // console.log('add backMap', this.backMap);
      // if(this.Cesium.FeatureDetection.supportsImageRenderingPixelated()){//判断是否支持图像渲染像素化处理
      //   console.log('supportsImageRenderingPixelated');
      //   this.viewer.resolutionScale = window.devicePixelRatio;
      //   //是否开启抗锯齿
      //   this.viewer.scene.fxaa = true;
      //   this.viewer.scene.postProcessStages.fxaa.enabled = true;
      // };
      // console.log("init earth");
      // console.log("init earth", this.viewer.scene.context._gl);
      // 帧数显示工具
      this.viewer.scene.debugShowFramesPerSecond = false;

      this.goHome(0);
      this.setMouseEvent();
      this.resetMouseEvent(false);
      this.toggleRefreshVueCesiumPopup(true);
      // 航线规划显示禁飞区
      // if(this.$route.name === "air-plan") {
      //   this.toggleBanFly()
      // }

      this.orthophotoCollection = new Cesium.ImageryLayerCollection(); // 影像图层 Collection
    },

    toggleRefreshVueCesiumPopup(flag) {
      clearTimeout(this.popTimer);
      if (!this.viewer) {
        this.popupTimer = setTimeout(() => {
          this.toggleRefreshVueCesiumPopup(flag)
        }, 100);
        return
      }
      this.isBackHide = false;
      const scene = this.viewer.scene,
        camera = this.viewer.camera,
        viewer = this.viewer,
        Cesium = this.Cesium,
        titleContainer = this.titleList,
        scratch = new Cesium.Cartesian2(),
        that = this;
        if (flag) {
        this.poplistener = scene.preRender.addEventListener(function () {
            for (let i = 0; i < titleContainer.length; i++) {
            const canvasPosition = scene.cartesianToCanvasCoordinates(titleContainer[i].position, scratch);
            if (Cesium.defined(canvasPosition)) {
              titleContainer[i].left = parseFloat(canvasPosition.x) + "px";
              titleContainer[i].top = parseFloat(canvasPosition.y) + "px";
            }
          }
        });
        }
     },
    // 地图切换
    // handleSwitchMap(id, type) {
    //   let Cesium = this.Cesium,
    //     viewer = this.viewer,
    //     map = this.MapConfig.mapList[id];
    //   viewer.imageryLayers.remove(this.backMap);
    //   let layer = new Cesium.UrlTemplateImageryProvider({
    //     maximumLevel: 18,
    //     url: map[type],
    //     subdomains: map.subdomains,
    //   });
    //   this.backMap = viewer.imageryLayers.addImageryProvider(layer, 0);
    // },
    handleSwitchMap(MapConfigIn, idx, type) {
      let Cesium = this.Cesium,
        viewer = this.viewer,
        map = MapConfigIn.mapList[idx],
        layer;
      // console.log("switch map:", idx);
      viewer.imageryLayers.remove(this.backMap);
      layer = new Cesium.UrlTemplateImageryProvider({
        maximumLevel: map.maximumLevel,
        url: map.url,
        // subdomains: map.subdomains,
      });
      this.backMap = viewer.imageryLayers.addImageryProvider(layer, 0);
    },
    //切换二三维
    changeSceneMode(mode) {
      // console.log("changeSceneMode", mode);
      let Cesium = this.Cesium,
        scene = this.viewer.scene;
      if (mode) {
        scene.mode = Cesium.SceneMode.SCENE3D;
        // this.pointEditEntity.pathList && this.pointEditEntity.pathList.forEach(item => {
        //   item.polyline.clampToGround._value = false
        // });
        // this.airEntitiesList && this.airEntitiesList.forEach(item => {
        //   item.item.polyline.clampToGround._value = false
        // });
        // console.log(this.airEntitiesList);
      } else {
        scene.mode = Cesium.SceneMode.SCENE2D;
        // this.pointEditEntity.pathList && this.pointEditEntity.pathList.forEach(item => {
        //   item.polyline.clampToGround._value = true
        // });
        // this.airEntitiesList && this.airEntitiesList.forEach(item => {
        //   item.item.polyline.clampToGround._value = true
        // });
        // console.log(this.airEntitiesList);
      }
      this.flyToAirRoute();
    },
    // 定位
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
    flyToEntity(item, duration, isMoreTask = false) {
      let Cesium = this.Cesium, viewer = this.viewer;
      viewer.flyTo(item, {
        duration: duration,
        offset: {
          heading: Cesium.Math.toRadians(0.0),
          pitch: Cesium.Math.toRadians(-45.0),
          range: isMoreTask ? 500 : 1000,
        },
      });
    },
    flyToAirRoute() {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      if (this.pointEditEntity.markerList.length == 0) {
        // this.flyToEntity(this.nestList, 2);
        return;
      }
      viewer.flyTo(this.pointEditEntity.markerList, {
        duration: 2,
        offset: { 
          heading: Cesium.Math.toRadians(0.0),
          pitch: Cesium.Math.toRadians(-15.0),
        },
      });
    },
    flyToPosition(position, duration) {
      let viewer = this.viewer;
      viewer.camera.flyTo({
        destination: this.Cesium.Cartesian3.fromDegrees(
          position[0],
          position[1],
          position[2] || 800
        ), //摄像机的最终位置
        duration: duration,
      });
    },
    flyToPositionOrId(positionOrId) {
      // return
      if (typeof positionOrId === "object") {
        this.flyToPosition(positionOrId, 2);
      } else {
        this.nestList.forEach(item => {
          if (item.nestId === positionOrId) {
            let position = [item.lon, item.lat, 1000];
            this.flyToPosition(position, 2);
          }
        });
      }
    },
    // ********************************************************************
    // 处理图层 航线 部分开始， 从 eatrh-center 迁移而来
    handlePreloadModal(checkedNodes) {
      console.log("handlePreloadModal in earth")
      const { id, type, geometricError, route, layerRange, hierarchy, viewAltitude} = checkedNodes;
      if (this.viewer == undefined) {
        console.log('viewer 未初始化，延后加载默认勾选图层');
        setTimeout(() => {
          this.handlePreloadModal({ id, type, geometricError, route, layerRange });
        }, 500);
        return
      }
        if (type === 0) {
            const range = layerRange ? JSON.parse(layerRange) : null;
            this.orthophoto(route, id, range, hierarchy, viewAltitude);
        }
        if (type === 1) {
            this.initTerrain(route);
        }
        if (type === 2) {
            this.addModel(
                {
                    modelDirPath: route,
                    maximumScreenSpaceError: geometricError,
                    modelExtraParam: 0
                },
                id
            );
        }
        if (type == 3) {
          // if (checkedNodes.nestInfo == null) {
          if (checkedNodes.nestInfo == null || !checkedNodes.nestInfo) { // 增加checkedNodes.nestInfo==undefined条件
            this.hangxiandetail(checkedNodes);
          }
        }
        if (type == 4) {
          if (route.substr(route.length - 4, 4) == 'json') {
            this.toggleTubeJson(id, name);
          } else {
            this.toggleKml(id, route);
          }
        }
    },
    // 
    hangxiandetail(item) {
      if (item.taskType == 3 || item.taskType == 0 || item.taskType == 5) {
        this.choosePointTask(item)
      } else if (item.taskType == 1 || item.taskType == 2) {
        this.choosePanoramaTask(item.id);
      } else if (item.taskType == 4) {
        this.chooseDynamicTask(item.id);
      } else if (item.taskType == 6 || item.taskType == 7) {
        // 正射、倾斜
        this.chooseUnifyTask(item.id)
      } else if (item.taskType == 10) {
        // 变电站
        this.chooseSubstationTask(item)
      }
    },
    choosePointTask({id}) {
      this.$get(`/task/find/task/details/${id}`).then((res) => {
        if (res.code != 20000) {
          // this.msgWarning(res.msg);
        } else {
          let taskDetails = res.param.taskDetailsDto;
          this.airrouteInfo = taskDetails.airLineMap;
          if (this.airrouteInfo.length == 0) {
            console.log("no airroute");
            return;
          }
          for (let key in this.airrouteInfo) {
            this.handleAirroute(
              this.airrouteInfo[key],
              taskDetails.airLineType,
              id
            );
          }
        }
      });
    },
    async chooseUnifyTask(id) {
      const { code, param, msg }  = await this.$get(`task/find/unify/task/detail/${id}`);
      if (code === 20000) {
        const { unifyTaskDto } = param;
        // this.$emit('handleUnifyTask', unifyTaskDto);
        this.handleUnitfyTask(id, unifyTaskDto)
      } else {
        this.msgError(msg)
      }
    },
    handleUnitfyTask(id, param) {
      if (param.taskType == 7) {
        this.showModeChange = true;
        this.planMode = 1;
        this.airInfo = param.multiMissionExtraList[0];
        const {
          mapConfigs: { points },
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points[0].forEach((item) => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.drawAir(info, false, id);

        this.airInfoList = param.multiMissionExtraList;
        this.pointsList = points;
      }else {
        this.showModeChange = false;
        // this.airInfo = {
        //   pointCount: param.pointCount,
        //   predictMiles: param.predictMiles || 0,
        //   predictFlyTime: param.predictFlyTime,
        //   photoCount: param.photoCount,
        // };
        const {
          mapConfigs: { points },
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        if (Array.isArray(points[0])) {
          for (let i = 0; i < points.length; i++) {
            points[i].forEach((item) => {
              info.push(item.location.lng, item.location.lat, item.location.alt);
            });
          }
        } else {
          points[0].forEach((item) => {
            info.push(item.location.lng, item.location.lat, item.location.alt);
          });
        }
        
        this.drawAir(info, false, id);
      }
    },
    chooseSubstationTask(item) {
      const SUB_LOCAL = 0, SUB_DYNAMIC = 1;
      if (item.subType === SUB_LOCAL) {
        this.choosePointTask(item);
      }else if (item.subType === SUB_DYNAMIC) {
        this.chooseDynamicTask(item.id);
      }
    },
    async choosePanoramaTask(id) {
      // this.currentTask = id;
      const { code, param, msg } = await this.$get(
        `task/find/unify/task/detail/${id}`
      );
      if (code === 20000) {
        const { unifyTaskDto } = param;
        this.handlePanoramaTask(id, unifyTaskDto);
      } else {
        this.$message.error(msg);
      }
    },
    chooseDynamicTask(id) {
      this.$get(`task/find/unify/task/detail/${id}`).then((res) => {
        if (res.code == 20000) {
          const { unifyTaskDto } = res.param;
          let airInfo = {
            pointCount: unifyTaskDto.pointCount,
            predictMiles: unifyTaskDto.predictMiles,
            predictFlyTime: unifyTaskDto.predictFlyTime,
            photoCount: unifyTaskDto.photoCount,
          };
          this.$emit("airInfo", airInfo);
          let unifyAirLineJson = JSON.parse(unifyTaskDto.unifyAirLineJson);
          let airPointList = [];
          unifyAirLineJson.forEach((item) => {
            airPointList.push(
              item.aircraftLocationLongitude,
              item.aircraftLocationLatitude,
              item.aircraftLocationAltitude
            );
          });
          this.$emit("airrouteInfo", airPointList);
        } else {
          this.msgError(res.msg);
        }
      });
    },
    // 处理航线路由
    handleAirroute(airrouteInfo, airLineType, id) {
      let fromatData = [],
        airPointList = [];
      let airData =
        typeof airrouteInfo === "string"
          ? eval("(" + airrouteInfo + ")")
          : airrouteInfo;
      if (airLineType == 3) {
        airData.forEach((item) => {
          airPointList.push(
            item.wayPointLongitude,
            item.wayPointLatitude,
            item.wayPointAltitude
          );
        });
      } else {
        airData.forEach((item) => {
          airPointList.push(
            item.aircraftLocationLongitude,
            item.aircraftLocationLatitude,
            item.aircraftLocationAltitude
          );
        });
      }
      // this.positonList.push(id, airPointList);
      this.drawAir(airPointList, id);
    },
    handlePanoramaTask(id, param) {
      if (param) {
        this.airInfo = {
          pointCount: param.pointCount,
          predictMiles: param.predictMiles || 0,
          predictFlyTime: param.predictFlyTime,
          photoCount: param.photoCount,
        };
        const {
          mapConfigs: { points },
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points.forEach((item) => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.removeAir();
        this.drawAir(info, true, id); // 更改参数， 防止参数解构错误
      }
    },
    handleRemoveAir(id) {
        this.removeAir(id);
    },
    handelFlytoEntity(id, type) {
      this.flyToLayerEntity(id, 2, type);
    },
    handleDelEntities(id, type) {
        this.delentities(id, type);
    },
    handleShowLayerManage(value) {
      this.$emit(
        'handle-layer-operation',
        {
          type: 'showLayerManage',
          data: {
            isShowLayerManage: value
          }
        }
      )
    },
    handleMapChange(item, index) {
      const mpcfg = this.$store.state.mapCfg;
      this.handleSwitchMap(mpcfg, index);
    },
    // 处理图层 航线 部分结束， 从 eatrh-center 迁移结束
    // **********************************************************************************************
    
    // 加载变电站规划上传航线
    drawUploadAirLine(pointList) {
      if (!pointList.length) return;
      this.getDistance(this.currPointList)
      this.getDistanceTakeOffLandAlt(this.currPointList)
      let Cesium = this.Cesium;
      let distanceList = this.getTwoPointsDistance3D(pointList);
      let path = this.viewer.entities.add({
        polyline: {
          positions: new Cesium.CallbackProperty(() => {
            return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
          }, false),
          width: 2,
          material: Cesium.Color.fromRgba(0xffffc11c),
          clampToGround: this.viewer.scene.mode == 2 ? true : false,
          eyeOffset: new Cesium.Cartesian3(0, 0, 0), //3D偏移
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
      });

      let airEntities = {
        item: path,
        model: null,
        markerList: [],
        labelList: [],
        pointList,
      };

      //添加点和标记
      for (let i = 0, j = 0; i < pointList.length; i += 3, j++) {
          let point =  this.viewer.entities.add({
            position: new Cesium.Cartesian3.fromDegrees(
              pointList[i],
              pointList[i + 1],
              pointList[i + 2]
            ),
            point: {
              pixelSize: 5,
              color: i === 0 ?  Cesium.Color.fromRgba(0xff58ca1f) : Cesium.Color.fromRgba(0xffffffff),
              outlineColor: Cesium.Color.WHITE,
              outlineWidth: 2,
              disableDepthTestDistance: 0,
              scaleByDistance : new Cesium.NearFarScalar(50, 0.8, 300, 0.3),
              distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 1000),
            },
            billboard: {
              //图标
              rotation: 190,
              alignedAxis: Cesium.Cartesian3.UNIT_Z,
              image: require('../../air-plan/components/images/icon_shoot.png'),
              scale: 2,
              pixelOffset: new Cesium.Cartesian2(0, 0),
              // disableDepthTestDistance: Number.POSITIVE_INFINITY-1,
              scaleByDistance: new Cesium.NearFarScalar(100, 1, 5000, 0.5),
            },
            label: {
              text: '航点' + (j+1),
              font: "15px sans-serif",
              fillColor: Cesium.Color.WHITE,
              showBackground: true,
              backgroundColor: Cesium.Color.DARKSLATEGRAY,
              verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
              pixelOffset: new Cesium.Cartesian2(0, 40),
              eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              scaleByDistance : new Cesium.NearFarScalar(50, 0.8, 100, 0.4),
              distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 100),
            },
          });
          airEntities.markerList.push(point);
      }

      for (let i = 0, j = 0; i < pointList.length - 3; i += 3, j++) {
        let label = this.viewer.entities.add({
          position: new Cesium.Cartesian3.fromDegrees(
            (pointList[i] + pointList[i + 3])/2,
            (pointList[i + 1] + pointList[i + 4])/2,
            (pointList[i + 2] + pointList[i + 5])/2,
          ),
          label: {
            text: distanceList[j] + 'm' || "unknow",
            font: "15px sans-serif",
            fillColor: Cesium.Color.WHITE,
            showBackground: true,
            backgroundColor: Cesium.Color.DARKSLATEGRAY,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            scaleByDistance : new Cesium.NearFarScalar(50, 0.8, 100, 0.4),
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 100),
          },
        });
        airEntities.labelList.push(label);
      }
      

      this.airEntitiesList.push(airEntities);
      this.flyToEntity(airEntities.markerList, 2);
    },

    // 精细巡检特定的航线方法
    toggleFineInspectAir(waypoints, oid, optType, npos) {
      // console.log("toggleFineInspectAir: ", waypoints, id);
      const { Cesium, viewer } = this, id = `${oid}`;
      const labelNearFar = new Cesium.NearFarScalar(79, 0.6, 80, 0);
      this.AirCollection = viewer.entities;
      if (optType === "add") {
        // 添加航线航点，需要航线列表，杆塔id
        //画线
        if (this.airLayerStoreFine[id]) {
          let { item, markerList, labelList } = this.airLayerStoreFine[id];
          item.forEach(enti=>{
            enti.show = true;
          });
          markerList.forEach(item=>{
            item.forEach(enti=>{
              enti.show = true;
            });
          });
          labelList.forEach(enti=>{
            enti.show = true;
          });
          return;
        }
        const airLinePos = waypoints.map(item=>{
          return [ item.aircraftLocationLongitude, item.aircraftLocationLatitude, item.aircraftLocationAltitude ];
        });
        
        let path = this.AirCollection.add({
          // id: key,
          polyline: {
            positions: Cesium.Cartesian3.fromDegreesArrayHeights(airLinePos.flat()),
            width: 2,
            material: Cesium.Color.fromRgba(0xffffc11c),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
        });
        // if (flyTo) {
        //   viewer.flyTo(path, {
        //     duration: 0
        //   });
        // }
        let airEntities = {
          item: [path],
          markerList: [],
          labelList: [],
          pointList: airLinePos.flat(),
        };
        this.airLayerStoreFine[id] = airEntities;
        // 添加航点和设备拍照点
        waypoints.forEach((item, index)=>{
          let color = item.waypointType===0 ? Cesium.Color.fromBytes(255,255,255,255) : Cesium.Color.fromBytes(178,178,178,255);
          if (index === 0) {
            color = Cesium.Color.GREEN;
          }
          const point = this.AirCollection.add({
            position: new Cesium.Cartesian3.fromDegrees(...airLinePos[index]),
            point: {
              color,
              pixelSize: 20,
              outlineColor: Cesium.Color.WHITE,
              outlineWidth: 2,
              disableDepthTestDistance: 0,
              scaleByDistance : new Cesium.NearFarScalar(50, 0.8, 300, 0.3),
              // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 1000),
            },
            // label: {
            //   text: `${index+1}${item.waypointType===0 ? ":拍照点" : ":辅助点"}`,
            //   font: "14px sans-serif",
            //   fillColor: Cesium.Color.WHITE,
            //   showBackground: true,
            //   backgroundColor: Cesium.Color.DARKSLATEGRAY,
            //   verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            //   pixelOffset: new Cesium.Cartesian2(0, 30),
            //   eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
            //   disableDepthTestDistance: Number.POSITIVE_INFINITY,
            //   // disableDepthTestDistance: 0,
            //   scaleByDistance : labelNearFar,
            //   // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 100),
            // },
          });
          point.normalColor = point.point.color;
          let devicePot = [];
          // 设备点
          if (item.waypointType === 0) {
            item.photoPositionList.forEach(photo=>{
              let dPot = this.AirCollection.add({
                position: new Cesium.Cartesian3.fromDegrees(photo.longitude, photo.latitude, photo.altitude),
                point: {
                  color: Cesium.Color.fromBytes(178,178,178,255),
                  pixelSize: 15,
                  outlineColor: Cesium.Color.YELLOW,
                  outlineWidth: 1,
                  disableDepthTestDistance: 0,
                  scaleByDistance : new Cesium.NearFarScalar(50, 0.8, 300, 0.3),
                  // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 1000),
                },
                // label: {
                //   text: photo.name,
                //   font: "13px sans-serif",
                //   fillColor: Cesium.Color.WHITE,
                //   showBackground: true,
                //   backgroundColor: Cesium.Color.DARKSLATEGRAY,
                //   verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
                //   pixelOffset: new Cesium.Cartesian2(0, 30),
                //   eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
                //   disableDepthTestDistance: Number.POSITIVE_INFINITY,
                //   // disableDepthTestDistance: 0,
                //   scaleByDistance : labelNearFar,
                //   // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 100),
                // },
              });
              dPot.normalColor = dPot.point.color;
              devicePot.push(dPot);
            });
          }
          airEntities.markerList.push([point, ...devicePot]);
        });

        // 添加线段间的距离标记
        let pointList = airEntities.pointList;
        if (npos) {
          // 完整的航线，需要画往返路径
          let ypos = [npos[0], npos[1], npos[2], npos[0], npos[1], npos[3]];
          // ypos.reverse().forEach(item=>{
          //   pointList.unshift(item);
          // });
          
          let backpos = [
            pointList[pointList.length-3], 
            pointList[pointList.length-2], 
            pointList[pointList.length-1], 
            pointList[pointList.length-3], 
            pointList[pointList.length-2],
            npos[3], 
            npos[0], npos[1], npos[3], npos[0], npos[1], npos[2]
          ];
          let topos = [pointList[0], pointList[1], npos[3], pointList[0], pointList[1], pointList[2]];
          // 画线
          // console.log("npos:", ypos, topos);
          let yellowpath1 = this.AirCollection.add({
            // id: key,
            polyline: {
              positions: Cesium.Cartesian3.fromDegreesArrayHeights([...ypos, ...topos]),
              width: 6,
              material: new Cesium.PolylineArrowMaterialProperty(
                Cesium.Color.fromCssColorString("#ff0")
              ),
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
            },
          });
          let yellowpath2 = this.AirCollection.add({
            // id: key,
            polyline: {
              positions: Cesium.Cartesian3.fromDegreesArrayHeights(backpos),
              width: 6,
              material: new Cesium.PolylineArrowMaterialProperty(
                Cesium.Color.fromCssColorString("#ff0")
              ),
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
            },
          });
          airEntities.item.push(yellowpath1, yellowpath2);
          pointList = [...ypos, ...pointList];
          pointList.push(npos[0], npos[1], npos[3], npos[0], npos[1], npos[2]);
        }
        let distanceList = this.getTwoPointsDistance3D(pointList, 1), 
          sumDistance = distanceList.reduce((prev, cur)=>(cur + prev), 0);
        sumDistance = sumDistance.toFixed(1);
        for (let i = 0, j = 0; i < pointList.length - 3; i += 3, j++) {
          let label = this.AirCollection.add({
            position: new Cesium.Cartesian3.fromDegrees(
              (pointList[i] + pointList[i + 3])/2,
              (pointList[i + 1] + pointList[i + 4])/2,
              (pointList[i + 2] + pointList[i + 5])/2,
            ),
            label: {
              text: `${distanceList[j]}/${sumDistance}`,
              font: "14px sans-serif",
              fillColor: Cesium.Color.WHITE,
              showBackground: true,
              // backgroundColor: Cesium.Color.Black,
              backgroundColor: Cesium.Color.DARKSLATEGRAY,
              verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
              // pixelOffset: new Cesium.Cartesian2(0, 35),
              eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              // disableDepthTestDistance: 0,
              scaleByDistance : labelNearFar,
              // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 100),
            },
          });
          airEntities.labelList.push(label);
        }
      } else if (optType === "remove" || optType === "destroy") {
        // let airEntities = {
        //   item: path,
        //   markerList: [],
        //   labelList: [],
        //   pointList: airLinePos.flat(),
        // };
        const cur = this.airLayerStoreFine[id];
        if (cur) {
          let { item, markerList, labelList } = this.airLayerStoreFine[id];
          item.forEach(enti=>{
            optType === "destroy" ? this.AirCollection.remove(enti) : enti.show = false;
          });
          markerList.forEach(item=>{
            item.forEach(enti=>{
              optType === "destroy" ? this.AirCollection.remove(enti) : enti.show = false;
            });
          });
          labelList.forEach(enti=>{
            optType === "destroy" ? this.AirCollection.remove(enti) : enti.show = false;
          });
          if (optType === "destroy") {
            delete this.airLayerStoreFine[id];
          }
        }
      } else if (optType === "highlight" || optType === "clearHighlight") {
        // 高亮显示逻辑
        if (this.curHighlight) {
          this.curHighlight.forEach(enti=>{
            enti.point.color = enti.point.normalColor;
          });
          if (optType === "clearHighlight") {
            this.curHighlight = null;
            return;
          }
        }
        const [tid, pid] = id.split("+"), hcolor = Cesium.Color.fromCssColorString("#11FFF1");
        // console.log("clearhighlight: ", tid, this.airLayerStoreFine);
        let now = this.airLayerStoreFine[tid];
        // console.log("无航点信息", tid, id, this.airLayerStoreFine);
        if (!now) {
          console.log("无航点信息", tid, id);
          return;
        }
        now.markerList[pid].forEach(enti=>{
          enti.point.color = hcolor;
        });
        this.curHighlight = now.markerList[pid];
        viewer.flyTo(this.curHighlight, { duration: 0 });
      } else if (optType === "flyTo") {
        const curAirObj = [];
        Object.keys(this.airLayerStoreFine).forEach(key=>{
          curAirObj.push(this.airLayerStoreFine[key].item || []);
        });
        if (!curAirObj.length) {
          return;
        }
        viewer.flyTo(curAirObj.flat(), {
          duration: 0
        });
      }
    },

    // 加载航线
    drawAir(pointList, flyto = true, id = null) { 
      // console.log(pointList, 'pointList, earth');
      if (id && this.airLayerStore[id]) {
        return
      }
      // console.log("init Air", flyto);
      let Cesium = this.Cesium,
        viewer = this.viewer;
      let aircraft = null;
      this.AirCollection = this.viewer.entities;
      if (pointList.length === 0) {
        return;
      }
      // 计算航点间距离
      let distanceList = this.getTwoPointsDistance3D(pointList);
      // this.getDistance(this.currPointList)
      // this.getDistanceTakeOffLandAlt(this.currPointList)
      if(this.currPointList && this.currPointList.length){ // 添加图层时，this.currPointList.length===0，跳过这一步
        this.getDistanceTakeOffLandAlt(this.currPointList);
      }
      // console.log('distanceList', distanceList);

      //添加线
      let path = this.AirCollection.add({
        // id: key,
        polyline: {
          positions: Cesium.Cartesian3.fromDegreesArrayHeights(pointList),
          width: 2,
          material: Cesium.Color.fromRgba(0xffffc11c),
          // clampToGround: this.viewer.scene.mode == 2 && id == null ? true : false,
          eyeOffset: new Cesium.Cartesian3(0, 0, 0), //3D偏移
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
      });

      // let aircraft = this.drawAircraft(pointList);
      // viewer.trackedEntity = aircraft;

      let airEntities = {
        item: path,
        model: aircraft,
        markerList: [],
        labelList: [],
        pointList,
      };

      //添加点和标记
      for (let i = 0, j = 0; i < pointList.length; i += 3, j++) {
        if (i == 0) {
          let point = this.AirCollection.add({
            key: j+1,
            position: new Cesium.Cartesian3.fromDegrees(
              pointList[i],
              pointList[i + 1],
              pointList[i + 2]
            ),
            point: {
              pixelSize: 20,
              color: Cesium.Color.fromRgba(0xff58ca1f),
              outlineColor: Cesium.Color.WHITE,
              outlineWidth: 2,
              // disableDepthTestDistance: Number.POSITIVE_INFINITY,
              disableDepthTestDistance: 0,
              scaleByDistance : new Cesium.NearFarScalar(50, 0.8, 300, 0.3),
              distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 1000),
            },
            label: {
              text: '航点' + (j+1),
              font: "15px sans-serif",
              fillColor: Cesium.Color.WHITE,
              showBackground: true,
              backgroundColor: Cesium.Color.DARKSLATEGRAY,
              verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
              pixelOffset: new Cesium.Cartesian2(0, 40),
              eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              // disableDepthTestDistance: 0,
              scaleByDistance : new Cesium.NearFarScalar(199, 0.8, 200, 0),
              // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 100),
            },
          });
          point.idf = {type: "airPoint", idx: j+1};
          airEntities.markerList.push(point);
        } else {
          let samePoint = [], distanceList = [];
          for (let index = 0; index < i; index += 3) {
            let deviation = this.getTwoPointsDistance3D([
              pointList[index],
              pointList[index + 1],
              pointList[index + 2],
              pointList[i],
              pointList[i + 1],
              pointList[i + 2],
            ]);
            distanceList.push(deviation[0])
            if (deviation[0] < 1) {
              samePoint.push(index/3)
            }
          }
          // this.getDistance(this.currPointList)
          // 添加本地航线时,this.curPointList =[]; 空 
          if(!this.curPointList){
            let pointCorrdList=[];
            for(let i=0; i<pointList.length;i+=3){
              pointCorrdList.push([pointList[i],pointList[i+1], pointList[i+2]])
            }
            this.getDistance(pointCorrdList)
          } else {
            this.getDistance(this.currPointList)
          }
          // this.getDistanceTakeOffLandAlt(this.currPointList)
          if(this.currPointList && this.currPointList.length){ // 添加图层时，this.currPointList.length===0，跳过这一步
            this.getDistanceTakeOffLandAlt(this.currPointList);
          }
          // console.log(j, samePoint, distanceList);
          if (samePoint.length !== 0) {
            // console.log('find point:', samePoint, samePoint[0]+1, j+1, airEntities.markerList[samePoint[0]]);
            airEntities.markerList[samePoint[0]]._label._text._value = airEntities.markerList[samePoint[0]]._label._text._value + '、' + (j+1);
            let point = this.AirCollection.add({
              position: new Cesium.Cartesian3.fromDegrees(
                pointList[i],
                pointList[i + 1],
                pointList[i + 2]
              ),
              point: {
                pixelSize: 20,
                color: Cesium.Color.fromRgba(0xffffffff),
                // outlineColor : Cesium.Color.fromRgba(0xD4D3CB),
                outlineColor: Cesium.Color.WHITE,
                outlineWidth: 2,
                // disableDepthTestDistance: Number.POSITIVE_INFINITY,
                disableDepthTestDistance: 0,
                scaleByDistance : new Cesium.NearFarScalar(50, 0.8, 300, 0.3),
                distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 1000),
              },
            });
            point.idf = {type: "airPoint", idx: j+1};
            airEntities.markerList.push(point);
          }else {
            let point = this.AirCollection.add({
              key: j+1,
              position: new Cesium.Cartesian3.fromDegrees(
                pointList[i],
                pointList[i + 1],
                pointList[i + 2]
              ),
              point: {
                pixelSize: 20,
                color: Cesium.Color.fromRgba(0xffffffff),
                // outlineColor : Cesium.Color.fromRgba(0xD4D3CB),
                outlineColor: Cesium.Color.WHITE,
                outlineWidth: 2,
                // disableDepthTestDistance: Number.POSITIVE_INFINITY,
                disableDepthTestDistance: 0,
                scaleByDistance : new Cesium.NearFarScalar(50, 0.8, 300, 0.3),
                distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 1000),
              },
              label: {
                text: '航点' + (j+1),
                font: "15px sans-serif",
                fillColor: Cesium.Color.WHITE,
                showBackground: true,
                backgroundColor: Cesium.Color.DARKSLATEGRAY,
                verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
                pixelOffset: new Cesium.Cartesian2(0, 30),
                eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
                disableDepthTestDistance: Number.POSITIVE_INFINITY,
                // disableDepthTestDistance: 0,
                // scaleByDistance : new Cesium.NearFarScalar(199, 0.8, 200, 0),
                // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 100),
                scaleByDistance :distanceList[j-1]>10 ? new Cesium.NearFarScalar(50, 0.8, 1000, 0.5) : new Cesium.NearFarScalar(199, 0.8, 200, 0),
                distanceDisplayCondition: distanceList[j-1]>10 ? new Cesium.DistanceDisplayCondition(0, 1000) : new Cesium.DistanceDisplayCondition(0, 100),
              },
            });
            point.idf = {type: "airPoint", idx: j+1};
            airEntities.markerList.push(point);
          }
        }
      }
      //添加航点距离label
      for (let i = 0, j = 0; i < pointList.length - 3; i += 3, j++) {
        // console.log("distance J:", distanceList[j], pointList[i], pointList[i+1], pointList[i+2]);
        let label = this.AirCollection.add({
          position: new Cesium.Cartesian3.fromDegrees(
            (pointList[i] + pointList[i + 3])/2,
            (pointList[i + 1] + pointList[i + 4])/2,
            (pointList[i + 2] + pointList[i + 5])/2,
          ),
          label: {
            text: distanceList[j] + 'm' || "unknow",
            font: "15px sans-serif",
            fillColor: Cesium.Color.WHITE,
            showBackground: true,
            // backgroundColor: Cesium.Color.Black,
            backgroundColor: Cesium.Color.DARKSLATEGRAY,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            // pixelOffset: new Cesium.Cartesian2(0, 35),
            eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            // disableDepthTestDistance: 0,
            // scaleByDistance : new Cesium.NearFarScalar(199, 0.8, 200, 0),
            // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 100),
            scaleByDistance : distanceList[j]>10 ? new Cesium.NearFarScalar(50, 0.8, 1000, 0.5) : new Cesium.NearFarScalar(199, 0.8, 200, 0),
            distanceDisplayCondition:  distanceList[j]>10 ? new Cesium.DistanceDisplayCondition(0, 1000) : new Cesium.DistanceDisplayCondition(0, 200),
          },
        });
        airEntities.labelList.push(label);
      }

      if (id) {
        this.airLayerStore[id] = airEntities;
      } else {
        this.airEntitiesList.push(airEntities);
      }
      if (flyto) {
        // this.flyToEntity(airEntities.markerList, 2);
        viewer.flyTo(airEntities.markerList, {
          duration: 0
        })
      }
    },

    // 加载航线
    moreTaskDrawAir(id, pointList, taskName) {
      if(id && this.stores[id]){
        return
      }
      let Cesium = this.Cesium
        viewer = this.viewer;
      let aircraft = null;
      let distanceList = this.getTwoPointsDistance(pointList), lnear = 29, lfar = 30;
      this.AirCollection = this.viewer.entities;
      // console.log(pointList, 'pointList');
      if (pointList.length === 0) {
        return;
      }
      //添加线
      let path = this.AirCollection.add({
        // id: key,
        polyline: {
          positions: new Cesium.CallbackProperty(() => {
            return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
          }, false),
          width: 2,
          // material: Color.fromRgba(0xff005cfb),
          material: Cesium.Color.fromRgba(0xfff1ff11),
          disableDepthTestDistance: Number.POSITIVE_INFINITY - 1,
        },
      });
      let airEntities = {
        item: path,
        model: aircraft,
        markerList: [],
        pointList,
        labelList: [],
        taskLabelList: []
      };
      //添加点和标记
      for (let i = 0, j = 0; i < pointList.length; i += 3, j++) {
        if (i == 0) {
          let point = this.AirCollection.add({
            position: new Cesium.Cartesian3.fromDegrees(
              pointList[i],
              pointList[i + 1],
              pointList[i + 2]
            ),
            point: {
              pixelSize: 15,
              color: Cesium.Color.fromRgba(0xff58ca1f),
              outlineColor: Cesium.Color.WHITE,
              outlineWidth: 2,
              // scaleByDistance: new Cesium.NearFarScalar(100, 1, 800, 0.4),
              scaleByDistance: new Cesium.NearFarScalar(10, 0.8, 400, 0.4),
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
              //   0,
              //   1000
              // ),
            },
            label: {
              text: "航点" + (j + 1),
              font: "15px sans-serif",
              fillColor: Cesium.Color.WHITE,
              showBackground: true,
              backgroundColor: Cesium.Color.DARKSLATEGRAY,
              verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
              pixelOffset: new Cesium.Cartesian2(0, 30),
              eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              // disableDepthTestDistance: 0,
              scaleByDistance: new Cesium.NearFarScalar(lnear, 0.7, lfar, 0),
              // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
              //   0,
              //   100
              // ),
            },
          });
          airEntities.markerList.push(point);
        } 
        else {
          // console.log(j);
          let point = this.AirCollection.add({
            position: new Cesium.Cartesian3.fromDegrees(
              pointList[i],
              pointList[i + 1],
              pointList[i + 2]
            ),
            point: {
              pixelSize: 15,
              color: Cesium.Color.fromRgba(0xffffffff),
              // outlineColor : Cesium.Color.fromRgba(0xD4D3CB),
              outlineColor: Cesium.Color.WHITE,
              outlineWidth: 2,
              // scaleByDistance: new Cesium.NearFarScalar(100, 1, 800, 0.4),
              scaleByDistance: new Cesium.NearFarScalar(10, 0.8, 400, 0.4),
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
              //   0,
              //   1000
              // ),
            },
            label: {
              text: "航点" + (j + 1),
              font: "15px sans-serif",
              fillColor: Cesium.Color.WHITE,
              showBackground: true,
              backgroundColor: Cesium.Color.DARKSLATEGRAY,
              verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
              pixelOffset: new Cesium.Cartesian2(0, 30),
              eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              // disableDepthTestDistance: 0,
              scaleByDistance: new Cesium.NearFarScalar(lnear, 0.7, lfar, 0),
              // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
              //   0,
              //   100
              // ),
            },
          });
          airEntities.markerList.push(point);
        }
      }
      //添加航点距离label
      for (let i = 0, j = 0; i < pointList.length - 3; i += 3, j++) {
        let label = this.AirCollection.add({
          position: new Cesium.Cartesian3.fromDegrees(
            (pointList[i] + pointList[i + 3]) / 2,
            (pointList[i + 1] + pointList[i + 4]) / 2,
            (pointList[i + 2] + pointList[i + 5]) / 2
          ),
          label: {
            text: distanceList[j] + "m" || "unknow",
            font: "15px sans-serif",
            fillColor: Cesium.Color.WHITE,
            showBackground: true,
            // backgroundColor: Cesium.Color.Black,
            backgroundColor: Cesium.Color.DARKSLATEGRAY,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            // pixelOffset: new Cesium.Cartesian2(0, 35),
            eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            // disableDepthTestDistance: 0,
            scaleByDistance: new Cesium.NearFarScalar(lnear, 0.7, lfar, 0),
            // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
            //   0,
            //   100
            // ),
          },
          show: true,
        });
        airEntities.labelList.push(label);
      }


      let taskLabel = this.AirCollection.add({
        position: new Cesium.Cartesian3.fromDegrees(
          pointList[0],
          pointList[1],
          pointList[2]
        ),
        label: {
            text: taskName,
            font: "15px sans-serif",
            fillColor: Cesium.Color.WHITE,
            showBackground: true,
            // backgroundColor: Cesium.Color.Black,
            backgroundColor: Cesium.Color.DARKSLATEGRAY,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            // pixelOffset: new Cesium.Cartesian2(0, 35),
            eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            // disableDepthTestDistance: 0,
            scaleByDistance: new Cesium.NearFarScalar(100, 0.8, 1000, 1),
            // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
            //   0,
            //   1000
            // ),
          },
          show: true,
      });

      airEntities.taskLabelList.push(taskLabel);
      this.stores[id] = airEntities;   
      // this.flyToEntity(airEntities.markerList,1,true)
      viewer.flyTo(path, {
        duration: 1
      })
      
    },
    // 移除航线
    moreTaskRemoveAir(key) {
      if (!this.stores[key]) return;
      let { item, model, markerList, labelList, taskLabelList } = this.stores[key];

      this.viewer.entities.remove(item);
      this.viewer.entities.remove(model);
      markerList.forEach((point) => {
        this.viewer.entities.remove(point);
      });
      labelList.forEach((point) => {
        this.viewer.entities.remove(point);
      });
      taskLabelList.forEach((label) => {
        this.viewer.entities.remove(label)
      })
      delete this.stores[key]
    },
    moreTaskFly(id){
      if (!this.stores[id]) return;
      let { item} = this.stores[id];
      // this.flyToEntity(markerList, 1, true);
      viewer.flyTo(item, {
        duration: 1
      })
    },
    // 多架次航线加载
    drawAirs(pointList, lineColor = 0xff00ddff, key, calcTime=true) {
      // debugger;
      let Cesium = this.Cesium,
        viewer = this.viewer;
      let aircraft = null;
      this.AirCollection = this.viewer.entities;
      if (pointList.length === 0) {
        return;
      }
      let distanceList = this.getTwoPointsDistance3D(pointList);
      if (calcTime) {
        this.getDistance(this.currPointList)
        this.getDistanceTakeOffLandAlt(this.currPointList)
      }
      //添加线
      let path = this.AirCollection.add({
        // id: key,
        polyline: {
          positions: new Cesium.CallbackProperty(() => {
            return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
          }, false),
          width: 2,
          // material: Color.fromRgba(0xff005cfb),
          material: Cesium.Color.fromRgba(lineColor),
          disableDepthTestDistance: Number.POSITIVE_INFINITY - 1,
        },
        show: true,
      });
      let airEntities = {
        item: path,
        model: aircraft,
        markerList: [],
        labelList: [],
        pointList,
      };

      //添加点和标记
      for (let i = 0, j = 1; i < pointList.length; i += 3, j++) {
        
        if (i == 0) {
          let point = this.AirCollection.add({
            position: new Cesium.Cartesian3.fromDegrees(
              pointList[i],
              pointList[i + 1],
              pointList[i + 2]
            ),
            point: {
              pixelSize: 20,
              color: Cesium.Color.fromRgba(0xff58ca1f),
              outlineColor: Cesium.Color.WHITE,
              outlineWidth: 2,
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
                0,
                500
              ),
              scaleByDistance : new Cesium.NearFarScalar(90, 1, 250, 0.3),
            },
            label: {
              text: '航点' + j,
              font: "15px sans-serif",
              fillColor: Cesium.Color.WHITE,
              showBackground: true,
              backgroundColor: Cesium.Color.DARKSLATEGRAY,
              verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
              pixelOffset: new Cesium.Cartesian2(0, 40),
              eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              // disableDepthTestDistance: 0, 
              scaleByDistance : new Cesium.NearFarScalar(50, 0.8, 100, 0.4),
              distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 100),
            },
            show: true,
          });
          airEntities.markerList.push(point);
        } else {
          let point = this.AirCollection.add({
            position: new Cesium.Cartesian3.fromDegrees(
              pointList[i],
              pointList[i + 1],
              pointList[i + 2]
            ),
            point: {
              pixelSize: 20,
              color: Cesium.Color.fromRgba(0xffffffff),
              outlineColor: Cesium.Color.WHITE,
              outlineWidth: 2,
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              distanceDisplayCondition: new Cesium.DistanceDisplayCondition(
                0,
                500
              ),
              scaleByDistance : new Cesium.NearFarScalar(90, 1, 250, 0.3),
            },
            label: {
              text: '航点' + j,
              font: "15px sans-serif",
              fillColor: Cesium.Color.WHITE,
              showBackground: true,
              backgroundColor: Cesium.Color.DARKSLATEGRAY,
              verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
              pixelOffset: new Cesium.Cartesian2(0, 40),
              eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              // disableDepthTestDistance: 0,
              scaleByDistance : new Cesium.NearFarScalar(50, 0.8, 100, 0.4),
              distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 100),
            },
            show: true,
          });
          airEntities.markerList.push(point);
        }
      }
      //添加航点距离label
      for (let i = 0, j = 0; i < pointList.length - 3; i += 3) {
        let label = this.AirCollection.add({
          position: new Cesium.Cartesian3.fromDegrees(
            (pointList[i] + pointList[i + 3])/2,
            (pointList[i + 1] + pointList[i + 4])/2,
            (pointList[i + 2] + pointList[i + 5])/2,
          ),
          label: {
            text: distanceList[j] + 'm' || "unknow",
            font: "15px sans-serif",
            fillColor: Cesium.Color.WHITE,
            showBackground: true,
            // backgroundColor: Cesium.Color.Black,
            backgroundColor: Cesium.Color.DARKSLATEGRAY,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            // pixelOffset: new Cesium.Cartesian2(0, 35),
            eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            // disableDepthTestDistance: 0,
            scaleByDistance : new Cesium.NearFarScalar(50, 0.8, 100, 0.4),
            distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 100),
          },
          show: true
        });
        airEntities.labelList.push(label);
      }
      this.airEntitiesLists[key] = airEntities;
      this.flyToEntity(airEntities.markerList, 1.0, true);
    },
    // 添加无人机模拟飞行
    drawAircraft(pointList) {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      // 飞行模拟
      let start = Cesium.JulianDate.fromDate(new Date());
      let stop = Cesium.JulianDate.addSeconds(
        start,
        30,
        new Cesium.JulianDate()
      );

      viewer.clock.startTime = start.clone();
      viewer.clock.stopTime = stop.clone();
      viewer.clock.currentTime = start.clone();
      viewer.clock.clockRange = Cesium.ClockRange.LOOP_STOP; //Loop at the end
      // viewer.clock.clockRange = Cesium.ClockRange.CLAMPED;
      viewer.clock.shouldAnimate = true;
      viewer.clock.multiplier = 1;

      let property = new Cesium.SampledPositionProperty();
      let pointNum = pointList.length / 3 - 1;
      for (let i = 0, j = 0; i < pointList.length; i += 3, j++) {
        let currTime = j * (30 / pointNum);
        let time = Cesium.JulianDate.addSeconds(
          start,
          currTime,
          new Cesium.JulianDate()
        );
        let position = new Cesium.Cartesian3.fromDegrees(
          pointList[i],
          pointList[i + 1],
          pointList[i + 2]
        );
        property.addSample(time, position);
      }
      // 无人机模型
      let aircraft = viewer.entities.add({
        availability: new Cesium.TimeIntervalCollection([
          new Cesium.TimeInterval({
            start: start,
            stop: stop,
          }),
        ]),
        position: property,
        orientation: new Cesium.VelocityOrientationProperty(property),
        model: {
          uri: "http://123.206.104.110:8086/gisdataDisk/model/drone/drone.glb",
          minimumPixelSize: 64,
        },
        // path: {
        //   resolution: 1,
        //   material: new Cesium.PolylineGlowMaterialProperty({
        //     glowPower: 0.1,
        //     color: Cesium.Color.YELLOW,
        //   }),
        //   width: 10,
        // },
        show: true,
      });
      // console.log("aircraft", aircraft);
      // console.log('trackedEntity', viewer.trackedEntity);

      return aircraft;
    },
    // 添加基站
    drawNest(latLon, nest, mold) {
      this.removeNest();
      if (latLon[0] == undefined) {
        return;
      }
      this.nestPosition = latLon;
      window.nestPosition = latLon;
      if (latLon.length == 0) return;
      let nestIcon = mold == 1 ? appNormal : nestNormal
      let point = this.addIcon(latLon, nestIcon);
      this.nestList.push(point);
      this.flyToEntity(point, 0);
      this.getNestHeight();
    },
    // 现场取证照片点
    addPictureIcon(position) {
      if (this.viewer && this.nestPosition.length) {
        console.log('--------------------', position);
        // this.picturePoint = this.addIcon(position, pictureIcon);
        // this.flyToEntity(this.picturePoint, 2);
        this.currPosition = position;
        this.pointNum += 1;
        this.$emit("pointNum", this.pointNum, this.currPointList);
        this.drawPoint(this.currPosition, this.pointNum, true);
        return
      }
      setTimeout(() => {
        this.addPictureIcon(position);
      }, 200);
    },
    // 添加图标
    addIcon(latLon, icon) {
      let Cesium = this.Cesium;
      if (this.viewer) {
        let point = this.viewer.entities.add({
          type: "nest",
          // 测量点
          position: new Cesium.Cartesian3.fromDegrees(
            latLon[0],
            latLon[1],
            latLon[2]
          ),
          point: {
            pixelSize: 0,
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
          },
          billboard: {
            //图标
            image: icon,
            scale: 0.5,
            pixelOffset: new Cesium.Cartesian2(0, 0),
            scaleByDistance: new Cesium.NearFarScalar(100, 1, 5000, 0.4),
          },
        });
        return point;
      }
      setTimeout(() => {
        this.addIcon(latLon, icon)
      }, 100);
    },
    // 画圆
    drawCircle(latLon, mold) {
      this.removeCircle();
      if(mold == 1) return
      if (latLon[0] == undefined) {
        return;
      }
      console.log("drawCircle");
      let Cesium = this.Cesium,
        viewer = this.viewer;
      let circle = viewer.entities.add({
        position: new Cesium.Cartesian3.fromDegrees(latLon[0], latLon[1]),
        name: "Red ellipse on surface",
        ellipse: {
          height: 0,
          fill: false,
          outline: true,
          outlineColor: Cesium.Color.fromRgba(0xfff2decf0),
          outlineWidth: 10,
          semiMinorAxis: 3000.0,
          semiMajorAxis: 3000.0,
          // material: Cesium.Color.RED.withAlpha(0.5),
        },
      });

      let scopeCircle = viewer.entities.add({
        position: new Cesium.Cartesian3.fromDegrees(latLon[0], latLon[1]),
        name: "Red ellipse on surface",
        ellipse: {
          height: 0,
          fill: true,
          outline: true,
          outlineColor: Cesium.Color.RED,
          outlineWidth: 10,
          semiMinorAxis: 20.0,
          semiMajorAxis: 20.0,
          material: Cesium.Color.RED.withAlpha(0.2),
        },
         label: {
          text: '基站20米范围不建议规划航线',
          font: "500 30px Helvetica", // 15pt monospace
          scale: 0.5,
          style: Cesium.LabelStyle.FILL,
          fillColor: Cesium.Color.WHITE,
          pixelOffset: new Cesium.Cartesian2(0, 30), //偏移量
          showBackground: false,
          scaleByDistance: new Cesium.NearFarScalar(1000, 1, 8000, 0),
        }
      });
      this.circleList.push(circle, scopeCircle);
    },
    removeCircle() {
      console.log("removeCircle");
      for (let i = 0; i < this.circleList.length; i++) {
        let item = this.circleList[i];
        this.circleList.forEach((item) => {
          this.viewer.entities.remove(item);
        });
      }
      this.circleList = [];
    },

    // 移除航线
    removeAir(id = null) {
      // console.log("removeAir!", id, this.airLayerStore);
      if (id !== null) {
        if (!this.airLayerStore[id]) return;
        let { item, model, markerList, labelList } = this.airLayerStore[id];
        this.viewer.entities.remove(item);
        this.viewer.entities.remove(model);
        markerList.forEach((point) => {
          this.viewer.entities.remove(point);
        });
        if (labelList.length != 0) {
          labelList.forEach((label) => {
            this.viewer.entities.remove(label);
          });
        }
        this.airLayerStore[id] = null;
      } else {
        for (let i = 0; i < this.airEntitiesList.length; i++) {
          let { item, model, markerList, labelList } = this.airEntitiesList[i];
          this.viewer.entities.remove(item);
          this.viewer.entities.remove(model);
          markerList.forEach((point) => {
            this.viewer.entities.remove(point);
          });
          if (labelList.length != 0) {
            labelList.forEach((label) => {
              this.viewer.entities.remove(label);
            });
          }
        }
        this.airEntitiesList = [];
        // 多架次的航次清除
        for(let key in this.airEntitiesLists) {
          let { item, model, markerList, labelList } = this.airEntitiesLists[key];
          this.viewer.entities.remove(item);
          this.viewer.entities.remove(model);
          markerList.forEach((point) => {
            this.viewer.entities.remove(point);
          });
          if (labelList.length != 0) {
            labelList.forEach((label) => {
              this.viewer.entities.remove(label);
            });
          }
        }
        this.airEntitiesLists = {};
      }
    },
    // 隐藏航线
    showHideAir(id, flag) {
      if (!this.airEntitiesLists) return;
      this.airEntitiesLists[id].item.show = flag;
      if (this.airEntitiesLists[id].model != null) {
        this.airEntitiesLists[id].model.show = flag;
      }
      this.airEntitiesLists[id].markerList.forEach((point) => {
        point.show = flag;
      });
      this.airEntitiesLists[id].labelList.forEach((label) => {
        label.show = flag;
      });
    },
    // 移除基站
    removeNest() {
      console.log("removeNest!");
      for (let i = 0; i < this.nestList.length; i++) {
        let item = this.nestList[i];
        this.nestList.forEach((item) => {
          this.viewer.entities.remove(item);
        });
      }
      this.nestList = [];
      if (this.picturePoint) {
        this.viewer.entities.remove(this.picturePoint);
        this.picturePoint = null;
      }
    },
    
    /**点云测量开始 */
    pointcloudMeasure(flag) {
      let Cesium = this.Cesium,
        viewer = this.viewer,
        scene = viewer.scene;

      let handler = new Cesium.ScreenSpaceEventHandler(scene.canvas);
      // 保存或恢复当前handler
      if(this.handlerPCMeasure) {
        handler = this.handlerPCMeasure;
      } else {
        this.handlerPCMeasure = handler;
      }
      // 是否开启点云测量功能
      if(!flag) {
        this.$message.success("点云测量已关闭");
        handler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_CLICK);
        handler.removeInputAction(Cesium.ScreenSpaceEventType.RIGHT_CLICK);
        this.clearPCMeasure();
        // this.updateModelScale(0.5);
        return;
      }
      this.$message.success("点云测量已开启");
      // this.updateModelScale(2.0);
      // 监听左键鼠标点击
      handler.setInputAction((movement) => {
        // 在航点编辑模式，不测量
        if (this.canEditPoint) {
          return;
        }
        let feature = scene.pick(movement.position);
        if (!Cesium.defined(feature)) {
          console.log("no point picked");
          return;
        }
        // console.log("point picked:", feature);
        // 点击的是移除按钮,或者其他entity
        if (feature.id) {
          if (feature.id.type === "pcMeasureRemove") {
            this.clearPCMeasure(feature.id.idf);
          }
          return;
        }
        if (!this.measureStore.removeIcon) {
          this.handleMeasurePoint(movement); // .content._pickId.key
        }
      }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

      // 监听右键鼠标点击
      handler.setInputAction(() => {
        if (this.canEditPoint) {
          return;
        }
        if (this.measureStore.id) {
          const len = this.measureStore.coordList.length;
          if(len > 0) {
            let removeIcon = this.viewer.entities.add({
              position: new this.Cesium.Cartesian3.fromDegrees(
                this.measureStore.coordList[len-3],
                this.measureStore.coordList[len-2],
                this.measureStore.coordList[len-1]
              ),
              label: {
                text: "X",
                font: '14px sans-serif',
                fillColor: Cesium.Color.RED,
                showBackground: true,
                backgroundColor: Cesium.Color.WHITE,
                verticalOrigin: Cesium.VerticalOrigin.top,
                pixelOffset: new Cesium.Cartesian2(0, -45),
                scaleByDistance : new Cesium.NearFarScalar(100, 1, 1000, 0),
                disableDepthTestDistance: Number.POSITIVE_INFINITY
              }
            });
            removeIcon.type = "pcMeasureRemove";
            removeIcon.idf = this.measureStore.id;
            this.measureStore.removeIcon = removeIcon;
            // 总长标记
            let lenLabel = this.viewer.entities.add({
              position: removeIcon.position._value,
              label: {
                text: `总长: ${this.measureStore.totalLength.toFixed(2)}m`,
                font: '12px sans-serif',
                fillColor: Cesium.Color.BLUE,
                showBackground: true,
                backgroundColor: Cesium.Color.WHITE,
                verticalOrigin: Cesium.VerticalOrigin.top,
                pixelOffset: new Cesium.Cartesian2(0, -20),
                scaleByDistance : new Cesium.NearFarScalar(100, 1, 250, 0),
                disableDepthTestDistance: Number.POSITIVE_INFINITY
              }
            });
            this.measureStore.pointList.push(lenLabel);
          }
          this.measureList.push(this.measureStore);
          this.measureStore = {};
        }
      }, Cesium.ScreenSpaceEventType.RIGHT_CLICK);
    },
    handleMeasurePoint(movement) {
      const scene = this.viewer.scene, Cesium = this.Cesium;
      if (!this.measureStore.id) {
        this.measureStore = {
          id: new Date().getTime(),
          pointList: [],
          // labelList: [],
          coordList: [],
          pathList: [], // path包含label
          totalLength: 0,
          isRemove: false,
        }
      }
      if (scene.pickPositionSupported) {
        let cartesian = scene.pickPosition(movement.position);
        if (Cesium.defined(cartesian)) {
          if (!this.showRemove) {
            this.$emit("toggleRemoveBtn", true);
            this.showRemove = true;
          }
          let cartographic = Cesium.Cartographic.fromCartesian(cartesian);
          let height = cartographic.height;
          let longitude = Cesium.Math.toDegrees(cartographic.longitude);
          let latitude = Cesium.Math.toDegrees(cartographic.latitude);
          // console.log("cartographic", longitude, latitude, height);
          let point = this.viewer.entities.add({
            position: cartesian,
            point: {
              pixelSize: 8,
              color: Cesium.Color.fromRgba(0xffffc11c),
              // outlineColor: Cesium.Color.WHITE,
              // outlineWidth: 2,
              // scaleByDistance : new Cesium.NearFarScalar(100, 1, 800, 0.4),
            },
            label: {
              text: `经度:${longitude.toFixed(5)}\n纬度:${latitude.toFixed(5)}\n高度:${height.toFixed(5)}`,
              font: '9px sans-serif',
              fillColor: Cesium.Color.BLACK,
              showBackground: true,
              backgroundColor: Cesium.Color.WHITE,
              verticalOrigin: Cesium.VerticalOrigin.top,
              pixelOffset: new Cesium.Cartesian2(0, 32),
              scaleByDistance : new Cesium.NearFarScalar(20, 1, 250, 0),
              disableDepthTestDistance: Number.POSITIVE_INFINITY
            }
          });
          this.measureStore.pointList.push(point);
          const len = this.measureStore.coordList.length;
          if(len > 0) {
            let points = [ ...this.measureStore.coordList.slice(len-3, len), longitude, latitude, height ];
            let [ path, dist ] = this.addLinePCMeasure(points);
            this.measureStore.pathList.push(path);
            this.measureStore.totalLength += dist;
            // 
          }
          this.measureStore.coordList.push(longitude, latitude, height);
          // let annotations = scene.primitives.add(new Cesium.LabelCollection());
          // annotations.add({
          //   position: cartesian,
          //   text: height,
          //   showBackground: true,
          //   font: "14px monospace",
          //   horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
          //   verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          //   disableDepthTestDistance: Number.POSITIVE_INFINITY,
          // });
        }
      }
    },
    addLinePCMeasure(points) {
      const Cesium = this.Cesium;
      const coords = [ 
        (points[0] + points[3]) / 2,
        (points[1] + points[4]) / 2,
        (points[2] + points[5]) / 2
      ];
      this.getDistance(this.currPointList)
      this.getDistanceTakeOffLandAlt(this.currPointList)
      let dist = this.getTwoPointsDistance3D(points)[0];
      // console.log("getTwoPointsDistance:", dist);
      let path = this.viewer.entities.add({
        position: new Cesium.Cartesian3.fromDegrees(...coords),
        label: {
          text: dist.toFixed(2) + " m",
          font: "15px sans-serif",
          fillColor: Cesium.Color.WHITE,
          showBackground: true,
          backgroundColor: Cesium.Color.DARKSLATEGRAY,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          pixelOffset: new Cesium.Cartesian2(0, -15),
          scaleByDistance : new Cesium.NearFarScalar(100, 1, 250, 0),
          // eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
          // disableDepthTestDistance: Number.POSITIVE_INFINITY,
          // scaleByDistance : new Cesium.NearFarScalar(90, 1, 250, 0.3),
          // disableDepthTestDistance: 0,
          // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 200),
          // show: false,
        },
        polyline: {
          positions: new Cesium.Cartesian3.fromDegreesArrayHeights(points),
          // positions: new Cesium.CallbackProperty(() => {
          //   return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
          // }, false),
          width: 1.5,
          material: Cesium.Color.fromRgba(0xffffc11c),
          // eyeOffset: new Cesium.Cartesian3(0, 0, 0), //3D偏移
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
      });
      return [ path, dist ];
    },
    clearPCMeasure(id) {
      if (id) {
        const measureStore = this.measureList.filter(item => item.id === id)[0];
        // console.log(id, this.measureList, measureStore);
        if (measureStore) {
          measureStore.pointList.forEach(point=>{
            this.viewer.entities.remove(point);
          });
          measureStore.pathList.forEach(point=>{
            this.viewer.entities.remove(point);
          });
          if (measureStore.removeIcon) {
            this.viewer.entities.remove(measureStore.removeIcon);
          }
          measureStore.isRemove = true;
          // 可能要取消删除所有
          let show = false;
          this.measureList.forEach(measure=>{
            if (!measure.isRemove) {
              show = true;
            }
          });
          if (!show) {
            console.log("hide remove all");
            this.$emit("toggleRemoveBtn", false);
            this.showRemove = false;
          }
        }
      } else {
        this.measureList.forEach(measureStore=>{
          measureStore.pointList.forEach(point=>{
            this.viewer.entities.remove(point);
          });
          measureStore.pathList.forEach(point=>{
            this.viewer.entities.remove(point);
          });
          if (measureStore.removeIcon) {
            this.viewer.entities.remove(measureStore.removeIcon);
          }
        });
        this.measureList = [];
        if(this.measureStore.id) {
          this.measureStore.pointList.forEach(point=>{
            this.viewer.entities.remove(point);
          });
          this.measureStore.pathList.forEach(point=>{
            this.viewer.entities.remove(point);
          });
          if (this.measureStore.removeIcon) {
            this.viewer.entities.remove(this.measureStore.removeIcon);
          }
          this.measureStore = {};
        }
        this.$emit("toggleRemoveBtn", false);
        this.showRemove = false;
      }
    },
    updateModelScale(scale) {
      const models = this.storesModel;
      Object.keys(models).forEach(key=>{
        let tileset = models[key], 
          trans = tileset._root.transform;

        Object.keys(trans).forEach(tran=>{
          trans[tran] *= scale;
        });
        // let res = this.Cesium.Matrix4.multiply(trans, scale, trans);
        // tileset._root.transform = res;
      });
    },
    /**点云测量结束 */

    // 鼠标事件监听
    setMouseEvent() {
      let Cesium = this.Cesium,
        viewer = this.viewer,
        scene = viewer.scene;
      let ellipsoid = scene.globe.ellipsoid;
      let longitude = null,
        latitude = null,
        height = null;
      this.currPosition = [];

      // 定义当前场景的画布元素的事件处理
      const handler = new Cesium.ScreenSpaceEventHandler(scene.canvas);
      // 去除左键双击事件
      // handler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK);
      viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK);

      // 设置鼠标移动事件的处理函数，这里负责监听x,y坐标值变化
      handler.setInputAction((movement) => {
        if (!this.canEditPoint) { 
          return; 
        }
        let cursor = viewer.scene.pick(movement.endPosition);
        if (cursor && cursor.id) {
          if (cursor.id.type === "draggablePoint" || cursor.id.type === "vertextPoint" || cursor.id.type === "circle") {
            if (!this.pointer) {
              cursor.id.type === "circle" ? this.changeCursor("move") : this.changeCursor("pointer");
              this.pointer = true;
            }
          } else if (this.pointer) {
              this.changeCursor();
              this.pointer = false;
          }
        } else if (this.pointer) {
            this.changeCursor();
            this.pointer = false;
        }

        // 通过指定的椭球或者地图对应的坐标系，将鼠标的二维坐标转换为对应椭球体三维坐标
        let cartesian = viewer.camera.pickEllipsoid(movement.endPosition, ellipsoid);
        if (cartesian) {
          // 将笛卡尔坐标转换为地理坐标
          let cartographic = ellipsoid.cartesianToCartographic(cartesian);
          // 将弧度转为度的十进制度表示
          longitude = Cesium.Math.toDegrees(cartographic.longitude);
          latitude = Cesium.Math.toDegrees(cartographic.latitude);

          // height = Cesium.Math.toDegrees(cartographic.height);
          // 获取相机高度
          // height = Math.ceil(viewer.camera.positionCartographic.height);
          this.currPosition = [longitude, latitude, this.defaultAlt];

        }

        // function getPick([lon, lat, alt]) {
        //   let cartesian = Cesium.Cartesian3.fromDegrees(lon, lat, alt, ellipsoid);
        //   return Cesium.SceneTransforms.wgs84ToWindowCoordinates(scene, cartesian);
        // }

        if (this.isMovingPoint || this.isMovingCirClePoint || this.isMovingCircle) {
          viewer.scene.screenSpaceCameraController.enableTranslate = false; //锁定相机
        }
      
        if (this.isMovingPoint) {
          this.handleMovePoint(this.pointDraged, movement);
        }

          // 计算初始点和移动的终点的距离，取最长距离
        if (this.isMovingCirClePoint) {
          // const ray = this.viewer.camera.getPickRay(movement.endPosition);
          // this.pointDraged.id.position = new Cesium.CallbackProperty(() => {
          //   return this.viewer.scene.globe.pick(ray, this.viewer.scene);
          // }, false);
          this.surroundCircle.vertextPoints[this.isMoveingCirClePointKey].point = this.currPosition;
          this.redrawSurroundingCircle();
        }

        if (this.isMovingCircle) {
          if (!this.surroundCircle.movePos) {
            this.surroundCircle.movePos = [...this.currPosition];
            return;
          }
          this.removeSurroundingCircle();
          let dlon = this.currPosition[0] - this.surroundCircle.movePos[0];
          let dlat = this.currPosition[1] - this.surroundCircle.movePos[1];
          let newCenter = [
            this.surroundCircle.centerPoint[0] + dlon, 
            this.surroundCircle.centerPoint[1] + dlat, 
            this.currPosition[2]
          ];
          this.surroundCircle.movePos = [...this.currPosition];
          this.drawCircleForSurroundingFlight(newCenter);
        }


        if (this.isRotateCirClePoint) {
          this.computedRotateAngle(movement);
        }


      }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

      handler.setInputAction((movement) => {
        this.pointDraged = this.viewer.scene.pick(movement.position);
        this.cancelSelectPoint();
        if (this.pointDraged && this.pointDraged.id) {
          if (this.pointDraged.id.type === 'vertextPoint') {
            this.isMovingCirClePoint = true;
            this.isMoveingCirClePointKey = this.pointDraged.id.key;
          }


          if (this.pointDraged.id.type === 'circle') {
            this.isMovingCircle = true;
          }
          // 左键按下拖动，可移动点，也选中点
          if (this.pointDraged.id.type === "draggablePoint") {
            // this.changeCursor("move");
            this.handleSelectPoint(this.pointDraged);
          }
        }
      }, Cesium.ScreenSpaceEventType.LEFT_DOWN);

      // 包装数据，emit
      handler.setInputAction(() => {
        if (this.isMovingCircle) {
          this.isMovingCircle= false;
          this.isMovingCirClePoint = false;
          this.viewer.scene.screenSpaceCameraController.enableTranslate = true;
          this.surroundCircle.movePos = null;
          this.$emit('handle-surrounding-flight', this.surroundCircle);
          // return;
        }
        if (this.isMovingCirClePoint) {
          this.isMovingCirClePoint = false;
          this.isMoveingCirClePointKey = null;
          return;
        }

        // 左键抬起，停止移动点，但还是高亮选中状态
        if (this.isMovingPoint) {
          this.changeCursor();
          this.isMovingPoint = false;
          viewer.scene.screenSpaceCameraController.enableTranslate = true; //解锁相机
          this.updatePosition();
        }
      }, Cesium.ScreenSpaceEventType.LEFT_UP);


      // 设置鼠标滚动事件的处理函数，这里负责监听高度值变化
      handler.setInputAction((wheelment) => {
        // this.startTimer();
        height = Math.ceil(viewer.camera.positionCartographic.height);
      }, Cesium.ScreenSpaceEventType.WHEEL);

      // 监听鼠标点击
      handler.setInputAction((movement) => {
        // // 获取当前相机高度
        // let height = Math.ceil(viewer.camera.positionCartographic.height);
        // console.log("当前相机高度:", height)
        if (!this.canEditPoint) return;
        if (this.isEditCircle) return;

        let feature = viewer.scene.pick(movement.position);

        // 禁飞区限高区检测
        // console.log([...this.currPointList, this.currPosition]);
        let curList = this.currPointList.length > 0 ? [this.currPointList[this.currPointList.length - 1], this.currPosition] 
          : [this.currPosition];
        let [flag, name] = this.settleBanFly(curList);
        // console.log(flag, name);
        if (flag === "banFly") {
          this.$emit("showBanFlyWarning", `航线经过 ${name} 禁飞区！`);
          if (this.banfly) {
            return;
          }
        } else if (flag === "banFlyHeight") {
          this.$emit("showBanFlyWarning", name);
        } else if (flag === "pass") {
          this.$emit("showBanFlyWarning", "close");
        }

        if (Cesium.defined(feature)) {
          let selectedEnti = feature.id;
          if (selectedEnti) {
            let type = selectedEnti.type;
            // console.log(type);
            if (["path", "draggablePoint"].includes(type)) {
              return;
            }
            if (type === "pcMeasureRemove") {
              this.$parent.$refs.measureTools.clearPCMeasure(selectedEnti.idf);
              return;
            }
            // if (type === "banFly") {
            //   this.$emit("showTolongWarning", "该区域为禁飞区！");
            //   return;
            //   // const h = this.$createElement;
            //   // this.showBanFlyWarning(h('div', {style: "width: 2rem;"}, "航点在禁飞区内！"));
            // }
            // if (type === "banFlyHeight") {
            //   if (this.pointHeight > selectedEnti.banFlyHeight) {
            //     this.$emit("showTolongWarning", "该区域限高"+selectedEnti.banFlyHeight+"米");
            //   }
            // }
          }
        }

        if (this.currPointList.length >= 1) {
          let nextPath = [...this.currPointList[this.currPointList.length - 1], ...this.currPosition];
          // 航点间距超过2km
          if (this.getTwoPointsDistance3D(nextPath)[0] > 2000) {
            this.$emit("showTolongWarning", "航点距离超过2km！");
            return;
          } else {
            // this.$emit("showTolongWarning", "close");
          }

          // 地形模型碰撞检测
          // let test = this.crossTest(nextPath);
          // if (test) {
          //   this.$message.warning("有交点");
          // } else {
          //   console.log("无交点");
          // }

          // // 地形取高度点
          // let positions = [
          //     Cesium.Cartographic.fromDegrees(nextPath[0], nextPath[1]),
          //     Cesium.Cartographic.fromDegrees(nextPath[3], nextPath[4])
          // ];
          // var promise = Cesium.sampleTerrainMostDetailed(this.terrainProvider, positions);
          // Cesium.when(promise, function(updatedPositions) {
          //   console.log("sampleTerrainMostDetailed: ", updatedPositions);
          //     // 只有positions的坐标的点能返回拾取高度，线上的其他点不返回
          // });
        }
        else {
          
        }
        // setTimeout(() => {
        //   this.explosionAnalysis(this.currPointList[0], 15, -3, 0);
        // }, 3000);

        if (this.currPosition.length === 0) {
          let cartesian = viewer.camera.pickEllipsoid(movement.position, ellipsoid);
          if (cartesian) {
            let cartographic = ellipsoid.cartesianToCartographic(cartesian);
            longitude = Cesium.Math.toDegrees(cartographic.longitude);
            latitude = Cesium.Math.toDegrees(cartographic.latitude);
            this.currPosition = [longitude, latitude, this.defaultAlt];
          }
        }
        this.pointNum += 1;
        this.$emit("pointNum", this.pointNum, this.currPointList);
        this.drawPoint(this.currPosition, this.pointNum, true);
        let length = this.currPointList.length;
        if (length < 2) return;
        let list = [
          ...this.currPointList[length - 2],
          ...this.currPointList[length - 1],
        ];
        
        this.drawPath(list, this.pointNum - 1);

      }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

      // 监听右键按下
      handler.setInputAction((movement) => {
        this.pointDraged = viewer.scene.pick(movement.position);
        
        // if (this.isEditCircle) {
        //   if (this.pointDraged && this.pointDraged.id && this.pointDraged.id.type === 'vertextPoint') {
        //       let coordinateIndex = this.isRotateCirClePointKey === 0 || this.isRotateCirClePointKey === 3 ? 3 : 1;
        //       this.isRotateCirClePoint = true;
        //       this.isRotateCirClePointKey = this.pointDraged.id.key;
        //       this.rotatePrevPoint = this.surroundCircle.vertextPoints[this.isRotateCirClePointKey];
        //       this.coordinatePoint = this.surroundCircle.lineCenterPoints[coordinateIndex];
        //       return;
        //   }
        // }

        // this.startTimer();
        if (!this.canEditPoint) return;  //  || this.viewer.scene.mode == 3

        // 右键选中，删除
        let toDelete = viewer.scene.pick(movement.position);
        // console.log("RIGHT_DOWN");
        if (toDelete && toDelete.id) {
          if (toDelete.id.type === "draggablePoint") {
            this.cancelSelectPoint();
            // 删除当前点，如果是选中状态，取消选中
            this.handleSelectPoint(toDelete, false);
            setTimeout(() => {
              // 删点前先判断删除后的航线是否经过禁飞区
              // let nextList = this.deepCopyOrth(this.currPointList);
              // nextList.splice(this.pointIndex - 1, 1);
              if (this.currPointList.length > 2 && (this.pointIndex-1 > 0 && this.pointIndex-1 < this.currPointList.length - 1)) {
                let [flag, name] = this.settleBanFly([this.currPointList[this.pointIndex-2], this.currPointList[this.pointIndex]]);
                if (flag === "banFly") {    
                  if (this.banfly) {
                    this.$confirm(`删除航点后航线经过 ${name} 禁飞区，请调整航点后再删除`, "提示", {
                      confirmButtonText: "确定",
                      cancelButtonText: "取消",
                      type: "warning",
                    });
                  } else {
                    this.$emit("showBanFlyWarning", name);
                    this.removePoint();
                  }
                } else if (flag === "banFlyHeight") {
                  this.$emit("showBanFlyWarning", name);
                  this.removePoint();
                } else if (flag === "pass") {
                  this.removePoint();
                }
              } else {
                this.removePoint();
              }
            }, 100);
          }
        }

        // 原本的右键选中，拖动
        //   this.pointDraged = viewer.scene.pick(movement.position);
        //   this.changeCursor("move");

        //   this.pointIndex = this.pointDraged.id.key;
        //   this.isMovingPoint = true;
        //   this.pointEditEntity.markerList.forEach((item) => {
        //     if (item._key == 1) {
        //       item.point.color = Cesium.Color.fromRgba(0xff58ca1f);
        //       item.point.pixelSize._value=18;
        //     } else {
        //       item.point.color = Cesium.Color.WHITE;
        //       item.point.pixelSize._value=18;
        //     }
        //   });
        //   // this.pointDraged.id.point.color = Cesium.Color.fromRgba(0xfff6dd00);
        //   this.pointDraged.id.point.color = Cesium.Color.RED;
        //   this.pointDraged.id.point.pixelSize._value=20;
        // } else {
        //   this.pointEditEntity.markerList.forEach((item) => {
        //     if (item._key == 1) {
        //       item.point.color = Cesium.Color.fromRgba(0xff58ca1f);
        //       item.point.pixelSize._value=18;
        //     } else {
        //       item.point.color = Cesium.Color.WHITE;
        //       item.point.pixelSize._value=18;
        //     }
        //   });
        // }
      }, Cesium.ScreenSpaceEventType.RIGHT_DOWN);

      // 监听右键抬起
      handler.setInputAction((movement) => {
        if (this.isEditCircle) {
          this.isRotateCirClePoint = false;
          viewer.scene.screenSpaceCameraController.enableTranslate = true; //解锁相机
          return; 
        }

        if (!this.canEditPoint) return; //  || this.viewer.scene.mode == 3
        // console.log("RIGHT_UP");
        this.changeCursor();
        this.isMovingPoint = false;
        viewer.scene.screenSpaceCameraController.enableTranslate = true; //解锁相机
        this.updatePosition();
      }, Cesium.ScreenSpaceEventType.RIGHT_UP);

      // 调整视角结束事件监听
      viewer.scene.camera.moveEnd.addEventListener(() => {
        // 获取当前相机高度，修改正射影像显示状态
        const height = Math.ceil(viewer.camera.positionCartographic.height);
        this.orthophotoCollection._layers.forEach(item => {
          item.show = item.height && (height > item.height) ? false : true;
        })
      });

      // 中键点击调出/隐藏帧数显示
      handler.setInputAction(() => {
        this.viewer.scene.debugShowFramesPerSecond = !this.viewer.scene.debugShowFramesPerSecond;
        // this.viewer.scene.globe.depthTestAgainstTerrain = !this.viewer.scene.globe.depthTestAgainstTerrain;
      }, Cesium.ScreenSpaceEventType.MIDDLE_CLICK);
    },
    // 本地航线点选
    localMissionChoose(flag) {
      if (flag) {
        if (!this.localHandler) {
          this.localHandler = new Cesium.ScreenSpaceEventHandler(this.viewer.scene.canvas);
        }
        this.localHandler.setInputAction((movement)=>{
          let feature = this.viewer.scene.pick(movement.position);
          // console.log("select:", feature);
          if (Cesium.defined(feature)) {
            let selectedEnti = feature.id;
            if (selectedEnti) {
              let { type, idx } = selectedEnti.idf;
              if (type === "airPoint") {
                this.$emit("handleSelectLocalPoint", idx);
              }
            }
          }
        }, Cesium.ScreenSpaceEventType.LEFT_CLICK);
        
      } else {
        if (this.localHandler) {
          // console.log("取消本地航线点击");
          this.localHandler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_CLICK);
          this.localHandler = null;
        }
      }
    },
    // 截取地形高度判断航线安全
    async crossTestByExtractHeight(list) {
      /**list包含起止两个点，中间进行点采样 */
      let cartPoints = [], lineHeight = [];
      let num = Math.ceil(this.getTwoPointsDistance3D(list)[0] / 5), dlng = list[3] - list[0], dlat = list[4] - list[1], dh = list[5] - list[2];
      for(let i=0; i<num; i++) {
        let lng = list[0] + dlng * (i / num);
        let lat = list[1] + dlat * (i / num);
        let height = list[2] + dh * (i / num);
        lineHeight.push(height);
        cartPoints.push({longitude: lng * Math.PI / 180, latitude: lat * Math.PI / 180, height: 0});
      }
      cartPoints.push({longitude: list[3] * Math.PI / 180, latitude: list[4] * Math.PI / 180, height: 0});
      if (this.terrainProvider) {
        // let promise = Cesium.sampleTerrainMostDetailed(this.terrainProvider, cartPoints);
        // promise.then((updatedCartographics) => {
        //   // console.log("updatedCartographics: ", updatedCartographics);
        //   updatedCartographics.forEach((item, index)=>{
        //     console.log("超出安全高度：", (lineHeight[index] + this.baseHeight - item.height));
        //     if ((lineHeight[index] + this.baseHeight - item.height) < this.safeHeightTerrain) {
        //       return [true, ...cartPoints[index]]
        //     }
        //   });
        // });
        let data = await this.getTerrainHeightByList(cartPoints), res = false;
        for(let index=0; index<data.length; index++) {
          let item = data[index];
          // console.log("超出安全高度：", (lineHeight[index] + this.baseHeight - item.height));
          if ((lineHeight[index] + this.baseHeight - item.height) < this.safeHeightTerrain) {
            res = true;
            break;
          }
        }
        return res;
      } else {
        return false;
      }
    },
    getTerrainHeightByList(cartPoints) {
      return new Promise((resolve, reject) => {
        let promise = Cesium.sampleTerrainMostDetailed(this.terrainProvider, cartPoints);
        promise.then((updatedCartographics) => {
          resolve(updatedCartographics);
          // console.log("updatedCartographics: ", updatedCartographics);
          // updatedCartographics.forEach((item, index)=>{
          //   console.log("超出安全高度：", (lineHeight[index] + this.baseHeight - item.height));
          //   if ((lineHeight[index] + this.baseHeight - item.height) < this.safeHeightTerrain) {
          //     return [true, ...cartPoints[index]]
          //   }
          // });
        });
      });
    },
    // 碰撞检测
    crossTest(list, addPot = false) {
      this.viewer.scene.globe.depthTestAgainstTerrain = true;
      // debugger;
      let start = Cesium.Cartesian3.fromDegrees(list[0], list[1], list[2]);
      let end = Cesium.Cartesian3.fromDegrees(list[3], list[4], list[5]);
      let direction = Cesium.Cartesian3.normalize(Cesium.Cartesian3.subtract(end, start, new Cesium.Cartesian3()), new Cesium.Cartesian3());
      let ray = new Cesium.Ray(start, direction);
      
      let excludeObjects = [];
      if (this.terrainProvider) {
        excludeObjects.push(this.terrainProvider);
      }
      Object.keys(this.storesModel).forEach(name=>{
        excludeObjects.push(this.storesModel[name]);
      });
      let res = this.viewer.scene.pickFromRay(ray, excludeObjects); // this.stores[this.name]); // drillPickFromRay
      // Object.keys(this.storesModel).forEach(name=>{
      //   let tileRes = this.viewer.scene.drillPickFromRay(ray, this.storesModel[name]);
      //   res.push(...tileRes);
      // });
      console.log("求交信息", res, this.baseHeigth);
      if (Cesium.defined(res)) {
        // debugger;
        if (!res[0]) {
          this.viewer.scene.globe.depthTestAgainstTerrain = false;
          return false;
        }
        let potPos = null;
        res.forEach(item=>{
          if (item.position) {
            potPos = item.position;
          }
        });
        if (!potPos) {
          this.viewer.scene.globe.depthTestAgainstTerrain = false;
          return false;
        }
        // 判断交点是否在线上
        let cartographic = this.viewer.scene.globe.ellipsoid.cartesianToCartographic(potPos);
        let lat = Cesium.Math.toDegrees(cartographic.latitude);
        let lng = Cesium.Math.toDegrees(cartographic.longitude);
        if ((lng - list[0])*(lng - list[3]) < 0 && (lat - list[1])*(lat - list[4]) < 0) {
          addPot && this.viewer.entities.add({
            position: potPos,
            point: {
              pixelSize: 8,
              color: Cesium.Color.RED,
            }
          });
          // console.log("求交信息点", potPos);
          this.viewer.scene.globe.depthTestAgainstTerrain = false;
          return [true, lng, lat, cartographic.height];
        } else {
          console.log("有交点，但交点不在线上");
        }
      }
      this.viewer.scene.globe.depthTestAgainstTerrain = false;
      return false;
    },
    // 炸机区域分析
    explosionAnalysis(pos, horizontalSpeed, verticalSpeed=0, angle) {
      /**argument
       * pos: 最后一个点的坐标：[lng, lat, alt]
       * horizontalSpeed: 水平方向的速度
       * verticalSpeed: 水平方向的速度，上为负，下为正
       * angle: 方位角
       */
      const dt = 0.5, G = 9.6, vminus = 0.5, _this = this;
      function getNextPos(curPos, times, vv0) {
        let horizDis = (horizontalSpeed - times * vminus) * dt;
        // let vertiDis = times * dt * G * dt + 0.5 * G * dt * dt;
        let vertiDis = vv0 * dt + 0.5 * G * dt * dt;
        let dLng = horizDis * Math.cos(angle);
        let dLat = horizDis * Math.sin(angle);
        // console.log(_this.distToAngle(dLng, curPos[1] * Math.PI / 180), _this.distToAngle(dLat));
        return [
          _this.distToAngle(dLng, curPos[1] * Math.PI / 180) + curPos[0],
          _this.distToAngle(dLat) + curPos[1],
          curPos[2] - vertiDis
        ];
      }
      let pos0 = pos, time = 0, v0 = verticalSpeed, pos1 = getNextPos(pos0, time, v0), zeroMinPot = pos0;
      let flag = this.crossTest([...pos0, ...pos1]);
      while(flag === false && pos1[2] > -50) {
        // if (time < 4) console.log("flag: ", flag, pos0, pos1);
        this.drawPolyline(pos0, pos1);
        time += 1;
        pos0 = pos1;
        v0 = v0 + G * dt;
        pos1 = getNextPos(pos0, time, v0);
        if (pos0[2] > 0) {
          zeroMinPot = pos0;
        }
        flag = this.crossTest([...pos0, ...pos1]);
      }
      let targetPot = [flag[1], flag[2], flag[3]];
      if (flag === false) {
        this.$message.warning("无交点！");
        targetPot = zeroMinPot;
      }
      let pot = this.viewer.entities.add({
        position: Cesium.Cartesian3.fromDegrees(...targetPot),
        // point: {
        //   pixelSize: 50,
        //   color: Cesium.Color.YELLOW,
        // }
        ellipse: {
          semiMinorAxis: 100.0,
          semiMajorAxis: 100.0,
          material: Cesium.Color.RED.withAlpha(0.3)
          
        }
      });
    },
    drawPolyline(pos1, pos2) {
      this.viewer.entities.add({
        position: Cesium.Cartesian3.fromDegrees(...pos1),
        point: {
          pixelSize: 8,
          color: Cesium.Color.RED,
        },
        polyline: {
          positions: Cesium.Cartesian3.fromDegreesArrayHeights([...pos1, ...pos2]),
          width: 4,
          material: Cesium.Color.GREEN
        },
      });
      
    },
    showBanFlyWarning(text, duration=5000) {
      if (this.warnTimer) {
        // clearTimeout(this.warnTimer);
        // this.notfy && this.notfy.close();
        return;
      }
      this.notfy = Notification({
        title: '警告',
        message: text,
        type: 'warning',
        duration: 0,
        offset: 330,
        dangerouslyUseHTMLString: true,
        // customClass: "banfly-note"
      });
      this.warnTimer = setTimeout(() => {
        clearTimeout(this.warnTimer);
        this.warnTimer = null;
        this.notfy.close();
      }, duration);
    },
    // 重置鼠标事件
    resetMouseEvent(flag) {
      this.canEditPoint = flag;
    },

    handleEditCircle(flag) {
      this.isEditCircle = flag;
    },

    drawCircleForSurroundingFlight([ lon, lat ], angle) {
      // if (this.surroundCircle.firstRender) {
      //   this.moveSurEntity(lon, lat);
      //   return;
      // }
      let Cesium = this.Cesium;
      let viewer = this.viewer;
      let { dis } = this.surroundCircle;
      let { vertextPoint, lineCenterPoint, cornerRadiusInMeters } = !angle ? this.getOrthogonCoords(lon, lat, dis) : this.rotateSurroundingCircle(angle);

      let circleRect = [], num = 32;
      for (let i = 0; i < num; i++) {
        let angle = (i + 1) * 2 * Math.PI / num + Math.PI / 4;
        // if (num === 16) {
        //   angle += Math.random() * 0.0001;
        // }
        const distPerDegree = 111194.926644558737;
        circleRect.push([
          lon + (dis * Math.cos( angle ) / (distPerDegree * Math.cos(lat * Math.PI / 180))), 
          lat + (dis * Math.sin( angle ) / distPerDegree),
          this.defaultAlt
        ]);
      }
      this.circleRect = circleRect;
      let circle = viewer.entities.add({
        type: 'circle',
        position:  new Cesium.Cartesian3.fromDegrees(lon, lat, this.defaultAlt),
        billboard: {
          image: suricon,
          scale: .7,
          scaleByDistance: new Cesium.NearFarScalar(8000, 1, 18000, 0)
        },
        label: {
          text: "半径: " + dis.toFixed(0) + "m",
          font: "13px sans-serif",
          fillColor: Cesium.Color.WHITE,
          showBackground: true,
          backgroundColor: Cesium.Color.DARKSLATEGRAY,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          pixelOffset: new Cesium.Cartesian2(0, 35),
          backgroundPadding: new Cesium.Cartesian2(5, 3),
          scaleByDistance : new Cesium.NearFarScalar(8000, 1, 8001, 0)
        },
        // point: {
        //   pixelSize: 18,
        //   color: Cesium.Color.RED
        // },
        name: 'circleForSurroundingFlight',
        polygon: {
          hierarchy: 
          Cesium.Cartesian3.fromDegreesArrayHeights([...circleRect.flat()]),
          // new Cesium.CallbackProperty(() => {
          //     let pointList = this.getSurroundCoordsByType();
          //     // console.log("pointList: ", pointList);
          //     return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
          // }, false),
          fill: true,
          material: Cesium.Color.SKYBLUE.withAlpha(0.2),
          // outline: true,
          // heightReference: Cesium.HeightReference.RELATIVE_TO_GROUND
        },
        polyline: {
          positions: Cesium.Cartesian3.fromDegreesArrayHeights([...circleRect.flat(), ...circleRect[0]]),
          // positions: new Cesium.CallbackProperty(() => {
          //     let pointList = this.getSurroundCoordsByType("polyline");
          //     // console.log("pointList: ", pointList);
          //     return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
          // }, false),
          width: 2,
          material: Cesium.Color.SKYBLUE,
        }
        // ellipse: {
        //   height: 0,
        //   fill: true,
        //   outline: true,
        //   outlineColor: Cesium.Color.RED,
        //   outlineWidth: 10,
        //   semiMinorAxis: new Cesium.CallbackProperty(() => dis),
        //   semiMajorAxis: new Cesium.CallbackProperty(() => dis),
        //   material: Cesium.Color.SKYBLUE.withAlpha(0.2),
        //   rotation: new Cesium.CallbackProperty(() => angle),
        //   stRotation:  new Cesium.CallbackProperty(() => angle)
        // }
      });
      let positions = vertextPoint.flat();
      let orthogon = viewer.entities.add({
        type: 'orthogon',
        name: "orthogonForSurroundingFlight",
        position: Cesium.Cartesian3.fromDegrees(lon, lat),
        polyline: {
          positions: new Cesium.CallbackProperty(() => Cesium.Cartesian3.fromDegreesArrayHeights([...positions, ...vertextPoint[0]])),
          width: 3,
          material: Cesium.Color.AQUAMARINE,
          // disableDepthTestDistance: Number.POSITIVE_INFINITY,
          // clampToGround: true
        },
        modalTest:  Cesium.Matrix4.IDENTITY
      });


      let vertextPoints = vertextPoint.map((item, i) => ({
          point: item, 
          entity: drawCirClePonit(i, 'vertextPoint', item,  Cesium.Color.WHITE),
        }));


      let lineCenterPoints = lineCenterPoint.map((item, i) => ({
          point: item, 
          entity: drawCirClePonit(i, 'centerPoint', item,  Cesium.Color.WHITE.withAlpha(0)),
      }))

      function drawCirClePonit(i, type,  [ lon, lat, alt ], color, billb=false) {
          return viewer.entities.add({
            key: i,
            type: type,
            position: new Cesium.Cartesian3.fromDegrees(
              lon,
              lat,
              alt
            ),
            point: billb ? undefined : {
              pixelSize: 28,
              color: color,
              outlineColor: color,
              scaleByDistance : new Cesium.NearFarScalar(100, 1, 800, 0.4),
            },
            billboard: billb ? {
                color, 
                scale: 0.8,
                image: markerBtn,
                verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
                scaleByDistance: new Cesium.NearFarScalar(1000, 0.8, 50000, 0)                
            } : undefined
          })
      }

      let entryPoint = lineCenterPoint.map(item => {
        return {
          point: item,
          disToCenter: this.getTwoPointsDistance([...item, ...this.nestPosition])[0]
        }
      }).reduce((prev, cur) => prev.disToCenter > cur.disToCenter ? cur : prev);
      // debugger;
      // 绘制入口点
      let entryEntity = drawCirClePonit(10, "entrypoint", entryPoint.point, Cesium.Color.GREEN, true);

      this.surroundCircle.dis = dis;
      this.surroundCircle.circle = circle;
      this.surroundCircle.orthogon = orthogon;
      this.surroundCircle.vertextPoints = vertextPoints;
      this.surroundCircle.lineCenterPoints = lineCenterPoints;
      this.surroundCircle.cornerRadiusInMeters = cornerRadiusInMeters;
      this.surroundCircle.entryPoint = entryPoint;
      this.surroundCircle.centerPoint = [lon, lat, this.defaultAlt];
      this.surroundCircle.entryEntity = entryEntity;
      // this.surroundCircle.firstRender = true;
    },

    getSurroundCoordsByType(type = "polygon") {
      if (type === "polyline") {
        return [...this.circleRect, this.circleRect[0], this.circleRect[1], this.circleRect[2]];
      }
      return [...this.circleRect];
    },

    moveSurEntity(lon, lat) {
      //
    },

    getOrthogonCoords(lon, lat, dis) {
      let dlon = 2 * (Math.asin(Math.sin(dis / ( 2 * 6378137)) / Math.cos(lat / 180 * Math.PI)))
      dlon = dlon * 180 / Math.PI;
      let dlat = dis / 6378137;
      dlat = dlat * 180 / Math.PI;

      // let dlat = (dis / 30.887479623488) / 3600;
      // let dlon = (dis / 30.887 * Math.cos(lat * Math.PI / 180)) / 3600;
      
      let leftTopPoint = [lon - dlon, lat + dlat, this.defaultAlt];
      let rightTopPoint = [lon + dlon, lat + dlat, this.defaultAlt];
      let leftBottomPoint = [ lon - dlon, lat - dlat, this.defaultAlt];
      let rightBottomPoint = [lon + dlon, lat - dlat, this.defaultAlt]
      let topCenterPonit = [lon, lat + dlat, this.defaultAlt];
      let rightCenterPonit = [lon + dlon, lat, this.defaultAlt];
      let bottomCenterPonit = [lon, lat - dlat, this.defaultAlt];
      let leftCenterPonit = [lon - dlon, lat, this.defaultAlt];

      return {
        vertextPoint: [leftTopPoint, rightTopPoint, rightBottomPoint, leftBottomPoint],
        lineCenterPoint: [topCenterPonit, rightCenterPonit, bottomCenterPonit, leftCenterPonit],
        cornerRadiusInMeters: this.getTwoPointsDistance([...leftTopPoint, ...rightTopPoint])[0] / 2 
      } 
    },

    redrawSurroundingCircle() {
      // 获取对角线坐标计算中心点
      let key = this.isMoveingCirClePointKey;
      let oppositeKey = (this.isMoveingCirClePointKey + 2) % 4;
      let [pointLon, pointLat] = this.surroundCircle.vertextPoints[key].point;
      let [oppositePointLon, oppositePointLat] = this.surroundCircle.lineCenterPoints[oppositeKey].point;
      // let centerPoint = [(pointLon + oppositePointLon) / 2, (pointLat + oppositePointLat) / 2];
      // 计算对角线相邻点的坐标
      // let consecutivePoint = [pointLon, oppositePointLat] || [oppositePointLon, pointLat]
      // 通过对角坐标和相邻计算距离公式计算圆的短半轴，长半轴
      let semiAxis1 = this.getTwoPointsDistance([pointLon, pointLat, 0, pointLon, oppositePointLat, 0])[0]
      let semiAxis2 = this.getTwoPointsDistance([oppositePointLon, oppositePointLat, 0, pointLon, oppositePointLat, 0])[0];
      let dis = semiAxis1 >= semiAxis2 ? semiAxis1 : semiAxis2;

      this.surroundCircle.dis = dis / 2;
      // this.surroundCircle.centerPoint = centerPoint;
      
      this.removeSurroundingCircle()
      this.drawCircleForSurroundingFlight(this.surroundCircle.centerPoint)
    },

    rotateSurroundingCircle(angle) {
        let Cesium = this.Cesium;
        let viewer = this.viewer;
        let scene = viewer.scene;
        let ellipsoid = scene.globe.ellipsoid;

        const { centerPoint } = this.surroundCircle;

        //  获取当前局部坐标系
        let cartesian = Cesium.Cartesian3.fromDegrees(centerPoint[0], centerPoint[1], centerPoint[2], ellipsoid);
        let inverseMatrix4 = Cesium.Transforms.eastNorthUpToFixedFrame(cartesian, ellipsoid);
        let transformCenterPoint = Cesium.Matrix4.inverse(inverseMatrix4, new Cesium.Matrix4());

        let vertextPoint = this.surroundCircle.vertextPoints.map(item => rotatePoint(item.point))
        let lineCenterPoint = this.surroundCircle.lineCenterPoints.map(item => rotatePoint(item.point));

        function rotatePoint(point) {
          let cartesian = Cesium.Cartesian3.fromDegrees(point[0], point[1], point[2], ellipsoid);
          let localPoint = Cesium.Matrix4.multiplyByPoint(transformCenterPoint, cartesian, new Cesium.Cartesian3());
          let matrix3Angle = Cesium.Matrix3.fromRotationZ(Cesium.Math.toRadians(angle));
          let rotatedPoint = Cesium.Matrix3.multiplyByVector(matrix3Angle, localPoint, new Cesium.Cartesian3());
          let result = Cesium.Matrix4.multiplyByPoint(inverseMatrix4, rotatedPoint, new Cesium.Cartesian3());
          return getLonLat(result);
        }

        
        function getLonLat({ x, y, z }) {
          let cartesian3 = new Cesium.Cartesian3(x,y,z);
          let cartographic = ellipsoid.cartesianToCartographic(cartesian3);
          let lat = Cesium.Math.toDegrees(cartographic.latitude);
          let lng = Cesium.Math.toDegrees(cartographic.longitude);
          return [lng, lat, 0]
        }

        return {
            vertextPoint,
            lineCenterPoint,
            cornerRadiusInMeters: this.getTwoPointsDistance([...vertextPoint[0], ...vertextPoint[1]])[0] / 2 
        }
    },

    computedRotateAngle() {
      let prevAngle = this.getAngle(this.surroundCircle.centerPoint, this.rotatePrevPoint.point);
      let nextAngle = this.getAngle(this.surroundCircle.centerPoint, this.currPosition);
      let angle = nextAngle - prevAngle;

      this.angle = angle;
      this.removeSurroundingCircle()
      this.drawCircleForSurroundingFlight(this.surroundCircle.centerPoint, angle)
    },

    getAngle(centerPoint, point) {
      let Cesium = this.Cesium;
      let localToWorld_Matrix = Cesium.Transforms.eastNorthUpToFixedFrame(new Cesium.Cartesian3.fromDegrees(...centerPoint));
      //求世界坐标到局部坐标的变换矩阵
      let worldToLocal_Matrix = Cesium.Matrix4.inverse(localToWorld_Matrix, new Cesium.Matrix4());
      //a点在局部坐标的位置，其实就是局部坐标原点
      let localPosition_A = Cesium.Matrix4.multiplyByPoint(worldToLocal_Matrix, new Cesium.Cartesian3.fromDegrees(...centerPoint), new Cesium.Cartesian3());
      //B点在以A点为原点的局部的坐标位置
      let localPosition_B = Cesium.Matrix4.multiplyByPoint(worldToLocal_Matrix, new Cesium.Cartesian3.fromDegrees(...point), new Cesium.Cartesian3());
      //弧度
      let angle = Math.atan2((localPosition_B.y - localPosition_A.y), (localPosition_B.x - localPosition_A.x))
      //角度
      let theta = angle*(180/Math.PI);
      if (theta < 0) {
       theta = theta + 360;
      }
      return theta;
    },

    getPick([lon, lat, alt]) {
        let Cesium = this.Cesium;
        let viewer = this.viewer;
        let scene = viewer.scene;
        let ellipsoid = scene.globe.ellipsoid;
        let cartesian = Cesium.Cartesian3.fromDegrees(lon, lat, alt, ellipsoid);
        return Cesium.SceneTransforms.wgs84ToWindowCoordinates(scene, cartesian);
    },

    removeSurroundingCircle() {
      this.viewer.entities.remove(this.surroundCircle.circle);
      this.viewer.entities.remove(this.surroundCircle.orthogon);

      this.surroundCircle.vertextPoints.forEach(item => {
        this.viewer.entities.remove(item.entity)
      })

       this.surroundCircle.lineCenterPoints.forEach(item => {
        this.viewer.entities.remove(item.entity)
      })

      if (this.surroundCircle.entryEntity) {
        this.viewer.entities.remove(this.surroundCircle.entryEntity);
      }
    },

    mouseLeave() {
      this.isMovingPoint = false;
    },
    drawEditAir(pointList, flyTo=false) {
      // this.currPointList = pointList;
      for (let i = 0; i < pointList.length; i++) {
        this.pointNum += 1;
        this.drawPoint(pointList[i], i+1, false);
        if (i >= 1) {
          let list = [
            ...pointList[i - 1],
            ...pointList[i],
          ];
          this.drawPath(list, i);
        }
      }
      if (flyTo) {
        // console.log("drawEditAir flyto");
        setTimeout(() => {
          this.viewer.flyTo(this.pointEditEntity.pathList, {
            duration: 1.0
          });
        }, 100);
      }
    },

    // 添加航点
    drawPoint(pointList, key, flag, mark=false) {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      this.currPointList.splice(key - 1, 0, pointList);
      // return;
      if (flag) {
        this.$emit("edit", true, key - 1, pointList);
      }
      // console.log("drawPoint", key, pointList, this.currPointList);
      this.PointEditCollection = this.viewer.entities;
      let point = this.PointEditCollection.add({
        key: key,
        type: "draggablePoint",
        position: new Cesium.Cartesian3.fromDegrees(
          pointList[0],
          pointList[1],
          pointList[2]
        ),
        point: {
          pixelSize: 18,
          color: Cesium.Color.WHITE,
          outlineColor: Cesium.Color.WHITE,
          outlineWidth: 2,
          scaleByDistance : new Cesium.NearFarScalar(2000, 0.7, 8000, 0.5),
        },
        label: {
          text: '航点' + key,
          // text: '航点',
          font: "13px sans-serif",
          fillColor: Cesium.Color.WHITE,
          showBackground: true,
          backgroundColor: Cesium.Color.DARKSLATEGRAY,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          pixelOffset: new Cesium.Cartesian2(0, 30),
          // eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          scaleByDistance : new Cesium.NearFarScalar(700, 1, 701, 0),
          backgroundPadding: new Cesium.Cartesian2(2, 2),
          // disableDepthTestDistance: 0,
          // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 200),
          show: true,
        },
      });
      if (mark) {
        point.mark = "mark point:" + key;
      }
      if (key == 1) {
        point.point.color = Cesium.Color.fromRgba(0xff58ca1f);
      }
      this.pointEditEntity.markerList.splice(key - 1, 0, point);
      this.getDistance(this.currPointList);
      this.getDistanceTakeOffLandAlt(this.currPointList);
    },
    // 添加航线
    drawPath(pointList, key) {
      let Cesium = this.Cesium, viewer = this.viewer, material = this.pathRed ? Cesium.Color.GOLD : Cesium.Color.fromRgba(0xffffc11c);
      this.pathEditCollection = this.viewer.entities;
      let path = this.pathEditCollection.add({
        key: key,
        type: "path",
        polyline: {
          // positions: new Cesium.Cartesian3.fromDegreesArrayHeights(pointList),
          positions: new Cesium.CallbackProperty(() => {
            return new Cesium.Cartesian3.fromDegreesArrayHeights(pointList);
          }, false),
          width: 2,
          material, //: Cesium.Color.fromRgba(0xffffc11c),
          // clampToGround: this.viewer.scene.mode == 2 ? true : false,
          eyeOffset: new Cesium.Cartesian3(0, 0, 0), //3D偏移
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
      });
      // path.polyline.clampToGround = this.viewer.scene.mode == 2 ? true : false;
      let distance = this.getTwoPointsDistance3D(pointList);

      let label = this.pathEditCollection.add({
        type: "label",
        position: new Cesium.Cartesian3.fromDegrees(
          (pointList[0] + pointList[3])/2,
          (pointList[1] + pointList[4])/2,
          (pointList[2] + pointList[5])/2,
        ),
        label: {
          text: distance[0] + 'm',
          // text: '1000m',
          font: "12px sans-serif",
          fillColor: Cesium.Color.WHITE,
          showBackground: true,
          // backgroundColor: Cesium.Color.Black,
          backgroundColor: Cesium.Color.DARKSLATEGRAY,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          scaleByDistance : new Cesium.NearFarScalar(400, 1, 401, 0),
          backgroundPadding: new Cesium.Cartesian2(2, 2),
          // disableDepthTestDistance: 0,
          // distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 500),
          show: true
        },
        show: true,
      });
      this.pointEditEntity.labelList.splice(key - 1, 0, label);
      this.pointEditEntity.pathList.splice(key - 1, 0, path);
      this.getDistance(this.currPointList)
      this.getDistanceTakeOffLandAlt(this.currPointList)
      // console.log("drawPath", key);
    },
    pathToRedOrRecovery(toRed = true) {
      if (toRed) {
        this.pathRed = true;
        let pathLi = this.pointEditEntity.pathList;
        if (pathLi && pathLi.length > 0) {
          // pathLi[pathLi.length - 1].polyline.material = Cesium.Color.GOLD;
          pathLi.forEach(item=>{
            item.polyline.material = Cesium.Color.GOLD;
          });
        }
      } else {
        this.pathRed = false;
        this.pointEditEntity.pathList && this.pointEditEntity.pathList.forEach(item=>{
          item.polyline.material = Cesium.Color.fromRgba(0xffffc11c);
        });
      }
    },
    // 点拖动
    handleMovePoint(pointDraged, e) {
      if (this.viewer.scene.mode == 3) {
        return
      }
      let Cesium = this.Cesium, viewer = this.viewer;

      let position = new Cesium.Cartographic.fromCartesian(
        this.pointDraged.id.position.getValue()
      );
      
      let ray = viewer.camera.getPickRay(e.endPosition);
      let cartesian = viewer.scene.globe.pick(ray, viewer.scene);
      // this.currPosition[2] = position.height;
      let cartographic = new Cesium.Cartographic.fromCartesian(cartesian);
      let point = new Cesium.Cartesian3.fromDegrees(
        (cartographic.longitude / Math.PI) * 180,
        (cartographic.latitude / Math.PI) * 180,
        // this.currPosition[2]
        position.height
      );

      // 判断移动过程是否经过禁飞区
      let nextList = [this.currPosition];
      this.currPointList[this.pointIndex - 2] && nextList.unshift(this.currPointList[this.pointIndex - 2]);
      this.currPointList[this.pointIndex] && nextList.push(this.currPointList[this.pointIndex]);
      let [flag, name] = this.settleBanFly(nextList);
      if (flag === "banFly") {
        this.$emit("showBanFlyWarning", `航线经过 ${name} 禁飞区！`);
        if (this.banfly) {
          return;
        }
      } else if (flag === "banFlyHeight") {
        this.$emit("showBanFlyWarning", name);
      } else if (flag === "pass") {
        this.$emit("showBanFlyWarning", "close");
      }

      // 判断拖动过程中是否超过2km
      if (this.currPointList.length >= 1) {
        // 航点间距超过2km
        let preDsit = this.pointIndex > 1 ? this.getTwoPointsDistance3D([...this.currPointList[this.pointIndex - 2], ...this.currPosition])[0] : 0;
        let nextDsit = this.pointIndex < this.currPointList.length ? this.getTwoPointsDistance3D([...this.currPointList[this.pointIndex], ...this.currPosition])[0] : 0;
        if (preDsit >= 2000 || nextDsit >= 2000) {
          this.$emit("showTolongWarning", "航点距离超过2km！");
          return;
        } else {
          this.$emit("showTolongWarning", "close");
        }
      }

      this.currPointList.splice(this.pointIndex - 1, 1, this.currPosition);
      this.$emit("edit", true, this.pointIndex - 1, this.currPosition, "move");
      //此处根据具体entity来处理，也可能是pointDraged.id.position=cartesian;
      this.pointDraged.id.position = new Cesium.CallbackProperty(() => {
        return point
      }, false);
      this.redrawLine(this.pointIndex);
      this.getDistance(this.currPointList);
      this.getDistanceTakeOffLandAlt(this.currPointList);
      // this.$emit("pointIndex", this.pointIndex);
    },
    // 选中点
    // handleSelectPoint() {
    //   let Cesium = this.Cesium,
    //     viewer = this.viewer;
    //   this.pointEditEntity.markerList.forEach((item) => {
    //     if (item._key == 1) {
    //       item.point.color = Cesium.Color.fromRgba(0xff58ca1f);
    //     } else {
    //       item.point.color = Cesium.Color.WHITE;
    //     }
    //   });
    //   this.pointIndex = this.pointSelected.key;
    //   this.pointSelected.point.color = Cesium.Color.fromRgba(0xfff6dd00);
    //   this.$emit("pointIndex", this.pointIndex);
    // },
    handleSelectPoint(collection, move = true) {
      this.pointIndex = collection.id.key;
      this.pointSelected = collection.id;
      if (move) {
        this.isMovingPoint = true;
      }
      this.$emit("pointIndex", this.pointIndex);
      this.pointSelected.point.color = Cesium.Color.RED;
      this.pointSelected.point.pixelSize._value = 20;
    },
    // 取消选中点
    cancelSelectPoint() {
      this.pointEditEntity.markerList.forEach((item) => {
        if (item._key == 1) {
          item.point.color = Cesium.Color.fromRgba(0xff58ca1f);
          item.point.pixelSize._value = 18;
        } else {
          item.point.color = Cesium.Color.WHITE;
          item.point.pixelSize._value = 18;
        }
      });
      if (this.pointSelected) {
        this.pointSelected = null;
        this.pointIndex = 0;
        this.$emit("pointIndex", 1);
      }
    },
    switchPoint(id) {
      let Cesium = this.Cesium;
      this.pointIndex = id;
      this.pointEditEntity.markerList.forEach((item) => {
        if (item._key == 1) {
          item.point.color = Cesium.Color.fromRgba(0xff58ca1f);
          item.point.pixelSize._value=18;
        } else {
          item.point.color = Cesium.Color.WHITE;
          item.point.pixelSize._value=18;
        }
        if (item._key == id) {
          // item.point.color = Cesium.Color.fromRgba(0xfff6dd00);
          item.point.color = Cesium.Color.RED;
          item.point.pixelSize._value=20;
        }
      });
      // console.log(id, this.pointEditEntity.markerList);
    },
    switchPointAir(id, flyTo=true) {
      let Cesium = this.Cesium;
      // this.pointIndex = id;
      let list = this.airEntitiesList, target = null;
      // debugger;
      list[0].markerList.forEach((item) => {
        if (item._key == 1) {
          item.point.color = Cesium.Color.fromRgba(0xff58ca1f);
          item.point.pixelSize._value=18;
        } else {
          item.point.color = Cesium.Color.WHITE;
          item.point.pixelSize._value=18;
        }
        if (item._key == id) {
          // item.point.color = Cesium.Color.fromRgba(0xfff6dd00);
          item.point.color = Cesium.Color.RED;
          item.point.pixelSize._value=20;
          target = item;
        }
      });
      // let flyToList = [target];
      // list[0].markerList[id] && flyToList.push(list[0].markerList[id]);
      // list[0].markerList[id-2] && flyToList.push(list[0].markerList[id-2]);
      // if (target) {
      //   this.flyToCartesian(target.position, 0);
      // }
      if (flyTo) {
        this.viewer.flyTo(target, {
          duration: 1,
          // offset: { 
          //   heading: Cesium.Math.toRadians(0.0),
          //   pitch: Cesium.Math.toRadians(-45.0),
          //   range: 20
          // }
        });
      }
      
      // console.log(id, target);
    },
    // 更新坐标
    updatePosition() {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      this.pointEditEntity.markerList.forEach((item) => {
        if (item._key == this.pointIndex) {
          // 获取点的经纬度
          let cartographic = new Cesium.Cartographic.fromCartesian(
            item.position.getValue()
          );
          let point = [
            (cartographic.longitude / Math.PI) * 180,
            (cartographic.latitude / Math.PI) * 180,
            this.currPointList[this.pointIndex - 1][2]
          ];
          this.currPointList.splice(this.pointIndex - 1, 1, point);
          this.redrawLine(this.pointIndex);
        }
      });
    },
    // 更新航点高度
    updatePointAlt(key, pointAlt) {
      // if (key === null) {
      //   // 更新全部
      //   for (let i=0; i<this.currPointList.length; i++) {
      //     this.currPointList[i][2] = pointAlt;
      //     this.pointEditEntity.markerList[i].position = new Cesium.Cartesian3.fromDegrees(this.currPointList[i][0], this.currPointList[i][1], pointAlt);
      //     this.redrawLine(i+1);
      //   }
      //   this.getDistanceTakeOffLandAlt(this.currPointList);
      //   // 改变高度，在此告警
      //   let [flag, name] = this.settleBanFly(this.curPointList);
      //   // console.log(flag, name);
      //   if (flag === "banFlyHeight") {
      //     this.$emit("showBanFlyWarning", name);
      //   } else if (flag === "pass") {
      //     this.$emit("showBanFlyWarning", "close");
      //   }
      //   return;
      // }
      this.currPointList[key-1][2] = pointAlt;
      let pointPosition = new Cesium.Cartesian3.fromDegrees(
        this.currPointList[key-1][0],
        this.currPointList[key-1][1],
        pointAlt
      );
      this.pointEditEntity.markerList[key-1].position = pointPosition;
      // this.pointEditEntity.markerList[key-1].position = new Cesium.CallbackProperty(() => {
      //   return pointPosition;
      // }, false);

      // 改变高度，在此告警
      let [flag, name] = this.settleBanFly([[this.currPointList[key-1][0], this.currPointList[key-1][1], pointAlt]]);
      // console.log(flag, name);
      if (flag === "banFlyHeight") {
        this.$emit("showBanFlyWarning", name);
      } else if (flag === "banFly") {
        this.$emit("showBanFlyWarning", `航线经过 ${name} 禁飞区！`);
      } else if (flag === "pass") {
        this.$emit("showBanFlyWarning", "close");
      }

      // 改变高度，碰撞检测
      // if (this.currPointList[key]) {
      //   let list = [this.currPointList[key-1][0], this.currPointList[key-1][1], pointAlt, this.currPointList[key][0], this.currPointList[key][1], pointAlt];
      //   if (this.crossTest(list)) {
      //     console.log("有碰撞点");
      //   }
      // }

      this.redrawLine(key);
      this.getDistanceTakeOffLandAlt(this.currPointList);
    },
    // 线重绘
    redrawLine(key) {
      // console.log("redrawLine", key);
      // 重绘前一条线
      let list = [];
      if (key != 1) {
        // console.log("redraw last", key - 1);
        this.removeLineByKey(key - 1);
        list = [...this.currPointList[key - 2], ...this.currPointList[key - 1]];
        this.drawPath(list, key - 1);
      }
      // 重绘后一条线
      list = [];
      if (key != this.pointNum) {
        // console.log("redraw next", key);
        this.removeLineByKey(key);
        list = [...this.currPointList[key - 1], ...this.currPointList[key]];
        this.drawPath(list, key);
      }
    },
    // 根据id删除线
    removeLineByKey(key) {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      this.pointEditEntity.pathList.forEach((item, index) => {
        if (item._key == key) {
          this.pathEditCollection.remove(item);
          this.pathEditCollection.remove(this.pointEditEntity.labelList[index]);
          this.pointEditEntity.pathList.splice(index, 1);
          this.pointEditEntity.labelList.splice(index, 1);
          // for (let i = 0; i < this.pointEditEntity.pathList.length; i++) {
          //   if (this.pointEditEntity.pathList[i]._key == key) {
          //     this.pointEditEntity.pathList.splice(i, 1);
          //     this.pointEditEntity.labelList.splice(i, 1);
          //   }
          // }
          // console.log("removeLineByKey", key);
        }
      });
    },
    // 根据id删除点
    removePointByKey(key) {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      this.pointEditEntity.markerList.forEach((item) => {
        if (item._key == key) {
          this.pointNum -= 1;
          viewer.entities.remove(item);
          this.pointEditEntity.markerList.splice(key - 1, 1);
          this.$emit("pointNum", this.pointNum, this.currPointList);
        }
      });
    },
    // 在线上新增航点
    addPointInline(pointList, key) {
      // 删除当前线
      this.removeLineByKey(key);
      // 更新后面点的坐标，因为是删除点再插入，无需更新点的索引
      // for (let i = this.pointNum; i > key; i--) {
      //   this.pointEditEntity.markerList.forEach((item) => {
      //     if (item._key == i) {
      //       item.key += 1;
      //       item.label.text = `航点${i + 1}`
      //     }
      //   });
      //   this.pointEditEntity.pathList.forEach((item) => {
      //     if (item._key == i) {
      //       item.key += 1;
      //     }
      //   });
      // }
      // 画插入的点
      this.drawPoint(pointList, key + 1, true, true);
      this.pointNum += 1;
      // 画新的两条线
      this.redrawLine(key + 1);
      this.$emit("pointNum", this.pointNum, this.currPointList);
      // console.log(this.pointEditEntity, key, this.pointNum);
    },
    // 移除单个选中航点(去除航点并重新连线)
    removePoint() {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      if (this.pointNum == 0) return;
      let key = this.pointIndex;
      if (key == 0) return;
      let list = [];
      // 移除该点
      this.removePointByKey(key);

      // 移除前一条线
      if (key != 1) {
        this.removeLineByKey(key - 1);
      }
      // 移除后一条线
      if (key != this.pointNum + 1) {
        this.removeLineByKey(key);
      }

      this.currPointList.splice(this.pointIndex - 1, 1);
      this.$emit("edit", false, this.pointIndex - 1, []);

      let updatePotIdx = true;
      if (key != 1 && key != this.pointNum + 1) {
        list = [...this.currPointList[key - 2], ...this.currPointList[key - 1]];
        if (this.getTwoPointsDistance3D(list) >= 2000) {
          // 删除点时检查是否超过2km
          // this.overTwoKM = true; // 可以移动
          // this.$emit("showTolongWarning", "航点距离超过2km！");
          this.$message.warning("航线超过2km，已自动加入航点");
          this.drawPath(list, key - 1);
          this.addPointInline([
            (list[0] + list[3]) / 2,
            (list[1] + list[4]) / 2,
            (list[2] + list[5]) / 2
          ], key - 1);
          updatePotIdx = false;
        } else {
          this.drawPath(list, key - 1);
        }
      }

      // 更新航点编号label
      if (updatePotIdx) {
        for (let i = this.pointIndex; i <= this.pointNum + 1; i++) {
          this.pointEditEntity.markerList.forEach((item) => {
            if (item._key == i) {
              item._key -= 1;
              item.label.text = '航点' + (i - 1)
            }
          });
          this.pointEditEntity.pathList.forEach((item) => {
            if (item._key == i) {
              item._key -= 1;
            }
          });
        }
        if (key == 1) {
          this.pointEditEntity.markerList.forEach((item) => {
            if (item._key == 1) {
              item.point.color = Cesium.Color.fromRgba(0xff58ca1f);
            }
          });
        }
      }
      
      this.getDistance(this.currPointList);
      this.getDistanceTakeOffLandAlt(this.currPointList);
      this.pointIndex = 0;
      this.$emit("pointIndex", 1);
    },
    // 移除全部航点
    removeAllPoints() {
      if (this.pointNum == 0) return;
      this.pointEditEntity.markerList.forEach((item) => {
        this.viewer.entities.remove(item);
      });
      this.pointEditEntity.pathList.forEach((item) => {
        this.viewer.entities.remove(item);
      });
      this.pointEditEntity.labelList.forEach((item) => {
        this.viewer.entities.remove(item);
      });
      this.pointEditEntity.markerList = [];
      this.pointEditEntity.pathList = [];
      this.pointEditEntity.labelList = [];
      this.currEntity = [];
      this.currPointList = [];
      this.pointNum = 0;
      this.pointIndex = 0;
      this.$emit("pointNum", this.pointNum, this.currPointList);
      // 航点飞行 航线数据重置
      this.$emit("lineLength", 0);
      this.$emit("sumAutoMiles", [0,0]);
      // 航线数据重置 现状巡视 ，，
      this.$emit("taskLength", 0);
      this.$emit("lineTakeOffLandAltLength",0);
      this.$emit("taskLength",0);
    },

    // 计算航线长度
    getDistance(list) {
      // console.log('------------------', list);
      let Cesium = this.Cesium, pointList = [];
      pointList.push(this.nestPosition);
      list.forEach((item) => {
        pointList.push(item);
      });
      pointList.push(this.nestPosition);
      if (pointList.length < 2) return;
      let geodesic = new Cesium.EllipsoidGeodesic();
      this.lineLength = 0; // 航点飞行 本地航线 等mold==0，mold==1时为移动终端?
      let sumAutoMiles;
      // 取消是不是移动终端的判断
      // LineLength --> taskLength
      // if(this.mold==0){
      for (let i = 1; i < pointList.length - 2; i++) {
      let start = Cesium.Cartographic.fromDegrees(
        pointList[i][0],
        pointList[i][1],
        pointList[i][2]
      );
      let end = Cesium.Cartographic.fromDegrees(
        pointList[i + 1][0],
        pointList[i + 1][1],
        pointList[i + 1][2]
      );
      geodesic.setEndPoints(start, end);
      let distance = Math.round(geodesic.surfaceDistance);
      let height = Math.abs(pointList[i][2] - pointList[i + 1][2]);
      this.lineLength += Math.round(Math.sqrt(distance * distance + height * height));
      // this.lineLength += Math.round(geodesic.surfaceDistance);
      }
      // 航点飞行 往返长度
      // let start = pointList[0];
      // let wangLength = this.getTwoPointsDistance3D([...list[0], ...start.slice(0, 2), list[0][2]])[0];
      sumAutoMiles = this.getAutoFlyLength(pointList);      
      // }
      // else{ 
      //   for (let i = 1; i < pointList.length - 2; i++) { 
      //     let start = Cesium.Cartographic.fromDegrees(
      //       pointList[i][0],
      //       pointList[i][1],
      //       pointList[i][2]
      //     );
      //     let end = Cesium.Cartographic.fromDegrees(
      //       pointList[i + 1][0],
      //       pointList[i + 1][1],
      //       pointList[i + 1][2]
      //     );
      //     geodesic.setEndPoints(start, end);
      //     let distance = Math.round(geodesic.surfaceDistance);
      //     let height = Math.abs(pointList[i][2] - pointList[i + 1][2]);
      //     this.lineLength += Math.round(Math.sqrt(distance * distance + height * height));
      //   }
      //   sumAutoMiles = this.getAutoFlyLength(pointList);
      // }
      this.$emit("lineLength", this.lineLength);
      this.$emit("sumAutoMiles", sumAutoMiles);
    },
    // 计算分段的任务长度，只在航点飞行中使用
    handleDividedTaskLength(pointList){
      let distanceList=[];
      let geodesic = new Cesium.EllipsoidGeodesic();
      for (let i = 0; i < pointList.length - 1; i++) {
        let start = Cesium.Cartographic.fromDegrees(
          pointList[i].wayPointLongitude,
          pointList[i].wayPointLatitude,
          pointList[i].wayPointAltitude
        );
        let end = Cesium.Cartographic.fromDegrees(
          pointList[i + 1].wayPointLongitude,
          pointList[i + 1].wayPointLatitude,
          pointList[i + 1].wayPointAltitude
        );
        geodesic.setEndPoints(start, end);
        let distance = Math.round(geodesic.surfaceDistance);
        let height = Math.abs(pointList[i].wayPointAltitude - pointList[i + 1].wayPointAltitude);
        distanceList.push(Math.round(Math.sqrt(distance * distance + height * height)));
      }
      return distanceList
    },
    // 有起降高度的航线长度（不算返航）
    getDistanceTakeOffLandAlt(list) {
      if(this.takeOffLandAlt === 0){
        return
      }
      let Cesium = this.Cesium, pointList = [];
      pointList.push(this.nestPosition);
      // 飞机需要先从机巢直线飞到起降高度的位置再开始执行航线
      pointList.push([this.nestPosition[0], this.nestPosition[1], this.takeOffLandAlt]);
      // 在起降高度的位置平移飞到第一个航线点
      pointList.push([list[0][0], list[0][1], this.takeOffLandAlt]);
      list.forEach((item) => {
        pointList.push(item);
      });
      if (pointList.length < 1) return;
      let geodesic = new Cesium.EllipsoidGeodesic();
      this.lineTakeOffLandAltLength = 0;
      let index = this.mold == 0 ? 1 : 2
      for (let i = 0; i < pointList.length - index; i++) {
        let start = Cesium.Cartographic.fromDegrees(
          pointList[i][0],
          pointList[i][1],
          pointList[i][2]
        );
        let end = Cesium.Cartographic.fromDegrees(
          pointList[i + 1][0],
          pointList[i + 1][1],
          pointList[i + 1][2]
        );
        geodesic.setEndPoints(start, end);
        let distance = Math.round(geodesic.surfaceDistance);
        let height = Math.abs(pointList[i][2] - pointList[i + 1][2]);
        this.lineTakeOffLandAltLength += Math.round(Math.sqrt(distance * distance + height * height));
      }
      this.$emit("lineTakeOffLandAltLength", this.lineTakeOffLandAltLength);
      // 获取任务长度(纯航线的长度)
      this.taskLength=0
      for (let j = 0; j < list.length - 1; j++) {
        let start = Cesium.Cartographic.fromDegrees(
          list[j][0],
          list[j][1],
          list[j][2]
        );
        let end = Cesium.Cartographic.fromDegrees(
          list[j + 1][0],
          list[j + 1][1],
          list[j + 1][2]
        );
        geodesic.setEndPoints(start, end);
        let distance = Math.round(geodesic.surfaceDistance);
        let height = Math.abs(list[j][2] -list[j + 1][2]);
        this.taskLength += Math.round(Math.sqrt(distance * distance + height * height));
      }
      this.$emit("taskLength", this.taskLength);
    },
    // 计算两个航点间距离
    getTwoPointsDistance(pointList) {
      if (pointList.length < 6) return;
      let Cesium = this.Cesium;
      let geodesic = new Cesium.EllipsoidGeodesic();
      let distanceList = [];
      for (let i = 0; i < pointList.length - 3; i+=3) {
        let start = Cesium.Cartographic.fromDegrees(
          pointList[i],
          pointList[i + 1],
          pointList[i + 2]
        );
        let end = Cesium.Cartographic.fromDegrees(
          pointList[i + 3],
          pointList[i + 4],
          pointList[i + 5]
        );
        geodesic.setEndPoints(start, end);
        let distance = Math.round(geodesic.surfaceDistance);
        distanceList.push(distance);
      }
      return distanceList;
    },
    // 计算两个点间三维距离
    getTwoPointsDistance3D(pointList, p=0) {
      if (pointList.length < 6) return;
      let Cesium = this.Cesium;
      let geodesic = new Cesium.EllipsoidGeodesic();
      let distanceList = [];
      for (let i = 0; i < pointList.length - 3; i+=3) {
        let start = Cesium.Cartographic.fromDegrees(
          pointList[i],
          pointList[i + 1]
        );
        let end = Cesium.Cartographic.fromDegrees(
          pointList[i + 3],
          pointList[i + 4]
        );
        geodesic.setEndPoints(start, end);
        let dis = geodesic.surfaceDistance, h = pointList[i + 2] - pointList[i + 5];
        let dis1 = Math.sqrt( dis*dis + h*h );
        if (p > 0) {
          dis1 = Number(dis1.toFixed(p));
        } else {
          dis1 = Math.round(dis1);
        }
        distanceList.push(dis1);
      }
      return distanceList;
    },

    /**
     * 以下为图层管理相关
     */
    // 加载模型
    addModel(model,name) {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      if(this.storesModel[name]){
        return 
      }
      // console.log("model", model);
      let tileset = viewer.scene.primitives.add(
        new Cesium.Cesium3DTileset({
          
          url: model.modelDirPath,
          // maximumScreenSpaceError: 2,
          // dynamicScreenSpaceError: true,
          // dynamicScreenSpaceErrorDensity: 1,
          // dynamicScreenSpaceErrorFactor: 64,
          // immediatelyLoadDesiredLevelOfDetail: true,
        })
      );
      this.name = name;
      this.storesModel[name]=tileset;
      tileset.readyPromise.then((tileset) => {
        let heightOffset = model.modelExtraParam || 0;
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

        this.tileset = tileset;

        if (model.fly) { // 人工上传的点云需要这里的跳转代码才能跳转
          viewer.camera.flyToBoundingSphere(tileset.boundingSphere, new Cesium.HeadingPitchRange(0, 0, 0));
          viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);
        }
      });
    },
    //切换地形
    initTerrain(urls) {
      if (this.Cesium) {
        console.log('cesium已加载');
        let Cesium = this.Cesium, viewer = this.viewer;
        if(urls) {
          this.haveTerrain = true;
          console.log('start add terrain');
          let terrainProvidere = new Cesium.CesiumTerrainProvider({
            url: urls,
          });
          viewer.scene.terrainProvider = terrainProvidere;
          this.terrainProvider = terrainProvidere;
          for (let key in this.tubeList) {
            let entitiesList = this.tubeList[key];
            if (entitiesList[0] && entitiesList[0].billboard) {
              this.refreshPoint(entitiesList)
            }
          }
          terrainProvidere.readyPromise.then(res => {
            console.log('set terrainProvider: ', res);
            console.log('finish initTerrain with: ', urls);
          });
          this.getNestHeight();
        }else {
          this.haveTerrain = false;
          // viewer.scene.terrainProvider = new Cesium.EllipsoidTerrainProvider({})
          let terrainProvider = new Cesium.EllipsoidTerrainProvider({});
          viewer.scene.terrainProvider = terrainProvider;
          for (let key in this.tubeList) {
            let entitiesList = this.tubeList[key];
            if (entitiesList[0].billboard) {
              this.refreshPoint(entitiesList)
            }
          }
          terrainProvider.readyPromise.then(res => {
            this.terrainProvider = null;
            console.log('init terrainProvider', res);
          })
        }
      }else {
        console.log('cesium还未加载');
        setTimeout(() => {
          this.initTerrain(urls)
        }, 200);
      }
    },
    //正射影像
    orthophoto(url, name, range, hierarchy, viewAltitude) {
      let Cesium = this.Cesium, viewer = this.viewer;
      // let url = urls + "/{z}/{x}/{y}.png";
      if (this.store[name]) {
        return
      }
      if (Cesium) {
        let domLayer = null;
        if (range && range.west && range.east && range.south && range.north) {
          domLayer = new Cesium.UrlTemplateImageryProvider({
            url,
            // maximumLevel: 18,
            rectangle: new this.Cesium.Rectangle(
              (range.west / 180) * Math.PI,
              (range.south / 180) * Math.PI,
              (range.east / 180) * Math.PI,
              (range.north / 180) * Math.PI,
            ),
          });
        }else {
          domLayer = new Cesium.UrlTemplateImageryProvider({
            url,
            // maximumLevel: 18,
          });
        }
        // let domLayer2 = viewer.imageryLayers.addImageryProvider(domLayer, hierarchy);
        let domLayer2 = this.orthophotoCollection.addImageryProvider(domLayer, hierarchy);
        domLayer2.height = viewAltitude;
        viewer.imageryLayers.add(domLayer2, hierarchy);
        this.store[name] = domLayer2;
      }
    },

     // 添加kml弹框
    addKmlTitlePop(id, entities) {
      for (let i = 0; i < entities.length; i++) {
        let entity = entities[i];

        if (Cesium.defined(entity.polygon) && Cesium.defined(entity.name)) {
          //console.log('name', entity.name);
          let polyPositions = entity.polygon.hierarchy.getValue(
            Cesium.JulianDate.now()
          ).positions;

          let sumX = 0, sumY = 0, sumZ = 0;
          for(let i = 0; i < polyPositions.length; i++){
            sumX += polyPositions[i].x;
            sumY += polyPositions[i].y;
            sumZ += polyPositions[i].z;
          }
          let polyCenter = new Cesium.Cartesian3(
            sumX / polyPositions.length,
            sumY / polyPositions.length,
            sumZ / polyPositions.length
          );
          this.titleList.push({
            id: entity.id,
            key: id,
            label: entity.name,
            position: polyCenter,
            left: 0,
            top: 0,
            showPop: false,
            alwaysShow: false,
          })
        }
      }
      //console.log(this.titleList);
      this.toggleRefreshVueCesiumPopup(true)
    },
    
    changeKmlPopShow(id, show) {
      for (let i = 0; i < this.titleList.length; i++) {
        if (this.titleList[i].id == id) {
          this.titleList[i].showPop = show
        } else {
          this.titleList[i].showPop = false
        }
      }
    },
    handleClickKml(pickedEntity) {
      for (let i = 0; i < this.titleList.length; i++) {
        if (this.titleList[i].id == pickedEntity.id) {
          this.titleList[i].alwaysShow = !this.titleList[i].alwaysShow
        }
      }
    },

    // 展示kml标签
    kmlShowLabel(entity, property = entity.name) {
      if(Cesium.defined(property)){
         let polyPositions = entity.polygon.hierarchy.getValue(
        Cesium.JulianDate.now()
      ).positions;
       //console.log(polyPositions);
      let sumX = 0, sumY = 0, sumZ = 0;
      for(let i = 0; i < polyPositions.length; i++){
        sumX += polyPositions[i].x;
        sumY += polyPositions[i].y;
        sumZ += polyPositions[i].z;
      }
      let polyCenter = new Cesium.Cartesian3(
        sumX / polyPositions.length,
        sumY / polyPositions.length,
        sumZ / polyPositions.length
        );
      entity.position = polyCenter;
      entity.label = {
        text: property,
        font: "30px sans-serif",
        //showBackground: true, // 文字后是否显示背景
        fillColor: Cesium.Color.WHITE,      // 字体颜色
        outlineWidth: 2,
        outlineColor: Cesium.Color.DARKORANGE,        
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        // backgroundColor:Cesium.Color.AQUA, // 背景颜色
        //scale: 0.4,
        eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
        verticalOrigin: Cesium.VerticalOrigin.CENTER,
        scaleByDistance: new Cesium.NearFarScalar(1.5e2, 0.6, 8.0e6, 0),
      };
      //entity.label.scaleByDistance = new Cesium.NearFarScalar(1.5e2, 0.6, 8.0e6, 0);

      return true;
      } else {
        console.log("Label error!");
        return false;
      }     
    },

    // 添加kml中多边形标签以及鼠标移入多边形高亮事件
    kmlLabelAndMouse(dataSource){
      let viewer = this.viewer, Cesium = this.Cesium;
      let entities = dataSource.entities.values;
      let _this = this;
      this.kmlCount += 1;
        for (let i = 0; i < entities.length; i++) {
          let entity = entities[i];
          entity.kmlEntity = true;
          entity.type = 'kml';

          if (Cesium.defined(entity.polygon)) {
                      
            //console.log(entity.name);
            if(!Cesium.defined(entity.polygon.fill) || entity.polygon.fill == 0){
              entity.polygon.fill = 1;
              entity.polygon.material = new Cesium.Color(0.0, 0.0, 0.0, 0.0);
            }
            //设置轮廓线
            let lineWidth, lineColor;
            if(Cesium.defined(entity.polygon.outlineWidth)){
              lineWidth = entity.polygon.outlineWidth.getValue(
                Cesium.JulianDate.now());
            } else {
              lineWidth = 1;
            }           
            //console.log(entity.polygon.outlineColor)
             if(Cesium.defined(entity.polygon.outlineColor)){
              lineColor = entity.polygon.outlineColor.getValue(
                Cesium.JulianDate.now());                
            } else {
              lineColor = Cesium.Color.WHITE;
            }
            // console.log(lineWidth);
            // console.log(lineColor);
            entity.polyline = {              
              positions: entity.polygon.hierarchy._value.positions,
              width: lineWidth,
              material: lineColor, 
              clampToGround: true, //开启贴地
            };
             //显示指定字段的标签 kmlShowLabel(entity, property = entity.name)
            // this.kmlShowLabel(entity, entity.name); 
          }
        }

        //鼠标移动事件
        let pickedEntity, oldEntity, oldEntityMaterial;
        viewer.screenSpaceEventHandler.setInputAction(function onMouseMove(
          movement
        ) {
          // console.log("kml mousemove");
          let newPicked;
          //选中后的颜色属性
          let pickedColor = new Cesium.Color(1.0, 1.0, 0.0, 0.2); 
          //鼠标位置
          newPicked = viewer.scene.pick(movement.endPosition);
                    
          if (!Cesium.defined(newPicked)) {
            //未选中
            //console.log("2")
          if (Cesium.defined(oldEntity)) {
            //从实体移出
            pickedEntity.polygon.material = oldEntityMaterial;
            //console.log("just move out")
            _this.changeKmlPopShow(pickedEntity.id, false);
          }
            oldEntity = undefined;
            pickedEntity = undefined;
            return;
          } else {
            //选中
            if(Cesium.defined(newPicked.id.polygon) && Cesium.defined(newPicked.id.kmlEntity)){
              //如果选中为多边形Entity
              if (!Cesium.defined(oldEntity)) {
              //第一次选中
              pickedEntity = newPicked.id;
              oldEntity = newPicked.id;
              oldEntityMaterial = oldEntity.polygon.material;
              pickedEntity.polygon.material = pickedColor;
              //console.log("new picked")
              _this.changeKmlPopShow(pickedEntity.id, true);
              } else if (newPicked.id == oldEntity) {
              //在同一实体中移动
              //console.log("same");
              return;
              } else {
              //移入其他kml实体
              pickedEntity.polygon.material = oldEntityMaterial;
              pickedEntity = newPicked.id;
              oldEntity = newPicked.id;
              oldEntityMaterial = oldEntity.polygon.material;
              pickedEntity.polygon.material = pickedColor;
              //console.log("change picked")
              _this.changeKmlPopShow(pickedEntity.id, true);
              }             
            } else if(Cesium.defined(pickedEntity)){
              // 移出kml实体
              _this.changeKmlPopShow(pickedEntity.id, false);
              pickedEntity.polygon.material = oldEntityMaterial;
              oldEntity = undefined;
              pickedEntity = undefined;
              return;
            } else {
              return;
            }
          }          
        },Cesium.ScreenSpaceEventType.MOUSE_MOVE);
    },


    // 加载矢量图层
    toggleKml(id, url) {
      let viewer = this.viewer, Cesium = this.Cesium;
      let options = {
        camera : viewer.scene.camera,
        canvas : viewer.scene.canvas,
        clampToGround: true,
      };
      let kml = Cesium.KmlDataSource.load(url, options);

      viewer.dataSources.add(kml);
      kml.then(dataSource => {
        dataSource.name = id;
        this.kmlLabelAndMouse(dataSource);     
        
        // 添加kml弹框
        this.addKmlTitlePop(id, dataSource.entities.values);
      });
    },
    toggleTubeJson(id, name) {
      let viewer = this.viewer;
      // let Cesium = this.Cesium; 
      // debugger;
      if (viewer) {
        this.$post('/gisdataFileRoute/getAirline', {id}).then(res => {
          if (res.code != 20000) {
            return
          }
          let data = JSON.parse(res.param.jsonBody);
          // console.log(data);
          let type = data.features[0].geometry.type, featureName = data.name;
          // 矢量类型为点
          if (type == "Point") {
            let imgUrl = "";
            switch (featureName) {
              case "水厂矢量":
                imgUrl = waterfactory
                break;
              case "水池矢量":
                imgUrl = waterpool
                break;
              case "汞站矢量":
                imgUrl = waterpump
                break;

              default:
                break;
            }
            let pointList = [];
            data.features.forEach(item => {
              pointList.push(item.geometry.coordinates)
            })
            this.addPoint(id, pointList, imgUrl)
          }
          // 矢量类型为线
          if (type == "MultiLineString") {
            this.pathList = [];
            data.features.forEach(item => {
              let pointList = [];
              let list = item.geometry.coordinates[0];
              for (let i = 0; i < list.length; i++) {
                pointList.push(list[i][0], list[i][1], list[i][2])
              }
              
              this.addLine(id, pointList)
            })
          }

          if (type === 'LineString') {
            const [{ geometry: { coordinates } }] = data.features
            this.addLine(id, coordinates.flat()) // [[1, 2], [3,4]] => [1, 2, 3, 4];
          }

          // 矢量类型为面
          if (type === 'MultiPolygon' || type === 'Polygon') {
            // console.log("polygon:", data.features);
            if (data.features.length === 1) {
              const [{ geometry: { coordinates } }] = data.features;
              // viewer.scene.globe.depthTestAgainstTerrain = true;
              this.addPolygon(id, coordinates.flat(Infinity)); // [[1, 2], [3,4]] => [1, 2, 3, 4];
            } else {
              // 多个面的，直接绘制线框
              this.addLinesPolygon(id, data.features);
            }
          }
        })
      } else {
        setTimeout(() => {
          this.toggleTubeJson(id, name);
        }, 100);
      }
    },
    addPoint(id, pointList, imgUrl) {
      let Cesium = this.Cesium, viewer = this.viewer;
      let entitiesList = [];
      for (let i = 0; i < pointList.length; i ++) {
        let point = viewer.entities.add({
          position: new Cesium.Cartesian3.fromDegrees(
            pointList[i][0],
            pointList[i][1],
            1
          ),
          billboard: {
            image: imgUrl,
            scale: 1,
            pixelOffset: new Cesium.Cartesian2(0, 0),
            scaleByDistance: new Cesium.NearFarScalar(1000, 1, 10000, .8)
          },
        });
        entitiesList.push(point);
      }
      this.tubeList[id] = entitiesList;
      this.refreshPoint(entitiesList);
      // viewer.flyTo(entitiesList)
      // console.log('addPoint', this.tubeList);
    },
    addLine(id, pointList) {
      // console.log('addLine', pointList);
      let Cesium = this.Cesium, viewer = this.viewer;
      let path = viewer.entities.add({
        polyline: {
          positions: Cesium.Cartesian3.fromDegreesArrayHeights(pointList),
          width: 2,
          material: Cesium.Color.fromRgba(0xffffc11c),
          // eyeOffset: new Cesium.Cartesian3(0, 0, 0), //3D偏移
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          clampToGround: true //开启贴地
        },
      });
      this.pathList.push(path);
      this.tubeList[id] = this.pathList;
      // viewer.flyTo(path);
    },
    //根据地形刷新点高度使其贴地
    refreshPoint(entitiesList) {
      // console.log('refreshPoint', this.haveTerrain, entitiesList);
      let Cesium = this.Cesium, viewer = this.viewer, Cartographic = this.Cesium.Cartographic;
      let cartPoints = [];
      entitiesList.forEach(item => {
        let cart3Point = item.position._value;
        let cartPoint = Cartographic.fromCartesian(cart3Point);
        cartPoints.push(cartPoint);
      });
      // console.log('cartPoint', cartPoints);
      if (this.haveTerrain) {
        // 地形加载，刷新高度
        Cesium.sampleTerrainMostDetailed( this.terrainProvider, cartPoints).then( (updatedCartographics) => {
          let newPositions = [];
          for (let i = 0; i < updatedCartographics.length; i++) {
            let cartographic = updatedCartographics[i];
            // console.log(cartographic);
            let cart3Point = Cesium.Cartesian3.fromRadians(
              cartographic.longitude,
              cartographic.latitude,
              cartographic.height);
            newPositions.push(cart3Point);
          }
          // console.log('newPositions', newPositions);
          newPositions.forEach((position, index) => {
            entitiesList[index].position._value = position;
            // console.log('newPositions  ', index);
          });
        });
      }else {
        // 地形未加载，高度重置为0
        let promise = new Promise(resolve => {
          let newPositions = [];
          cartPoints.forEach(cartPoint => {
            cartPoint.height = 0;
            newPositions.push(Cartographic.toCartesian(cartPoint));
          });
          newPositions.forEach((position, index) => {
            entitiesList[index].position._value = position;
            // console.log('newPositions  ', index);
          });
        });
      }
    },
    // 计算格网条数
    caculateGridNum(rect, deltaGridX, deltaGridY){
      let minX = rect[0], minY = rect[1], maxX = rect[4], maxY = rect[5];
      //console.log(rect);
      let X = (maxX - minX)/deltaGridX;
      let Y = (maxY - minY)/deltaGridY;
      let gridNum = [X, Y];
      //console.log("gridNum:",gridNum);
      return gridNum;
    },
    // addPolygon
    addPolygon(id, pointList) {
      // console.log("addploygon:", id, pointList+"");
      let Cesium = this.Cesium, viewer = this.viewer;
      // this.addAllEarthWithHoles();
      // return;
      // 画发光线范围
      let innerPolygon = viewer.entities.add({
        name: "RedSurface",
        polyline: {
          positions: Cesium.Cartesian3.fromDegreesArray(pointList),
          width: 2,
          material : Cesium.Color.BLUE.withAlpha(0),
          clampToGround: true,
        }
      });
      // 画发光线小部分外围
      let minLng = 180, maxLng = -180, minLat = 90, maxLat = -90;
      for(let i=0; i<pointList.length; i+=2) {
        if(pointList[i] > maxLng) {
          maxLng = pointList[i];
        } else {
          minLng = pointList[i];
        }
        if(pointList[i+1] > maxLat) {
          maxLat = pointList[i+1];
        } else {
          minLat = pointList[i+1];
        }
      }
      minLng = (minLng - .9);
      minLat = (minLat - .7);
      maxLng = (maxLng + .9);
      maxLat = (maxLat + .7);
      const outerRect = [minLng, minLat, maxLng, minLat, maxLng, maxLat, minLng, maxLat];
      //console.log(maxLat, maxLng, minLng, minLat);
      // [24, 114, 110, 22]
      let outerPolygon4 = this.addEarthHalf(outerRect, pointList); // [0, -89, 150, -89, 150, 89, 0, 89]
      
      // 画格网
      let delta = ((maxLat-minLat)*2) / (maxLng-minLng)
      let x = Math.floor((maxLng-minLng)/4 * (50*delta)), y = Math.floor((maxLat-minLat)/4 * (50*delta));
      //console.log("deltaLng:", maxLng-minLng, maxLat-minLat);
      let deltaGridX = (maxLng-minLng)/x;
      let deltaGridY = (maxLat-minLat)/y;
      
      viewer.flyTo(innerPolygon, {
        duration: 0,
        offset: {
          heading: Cesium.Math.toRadians(0.0),
          pitch: Cesium.Math.toRadians(-90.0)
        }
      }).then(() => {
        innerPolygon.polyline.material = new Cesium.Color.fromBytes(17, 255, 241, 255);
      });
      setTimeout(() => {
        // let rect1 = [minLng, -89, maxLng, -89, maxLng, 89, minLng, 89];
        // let enti1 = this.addEarthHalf(rect1, pointList);// 黑色背景
        // let gridNum1 = this.caculateGridNum(rect1, deltaGridX, deltaGridY);
        // let outerPolygon1 = this.addEarthHalf(rect1, pointList, gridNum1[0], gridNum1[1]);// 粗格网
        // // let outerPolygon11 = this.addEarthHalf(rect1, pointList, gridNum[0]*10, gridNum[1]*10);// 细格网
        
        // let rect2 = [maxLng, -89, 204, -89, 204, 89, maxLng, 89];
        // let enti2 = this.addEarthHalf(rect2);// 黑色背景
        // let gridNum2 = this.caculateGridNum(rect2, deltaGridX, deltaGridY);
        // let outerPolygon2 = this.addEarthHalf(rect2, null, gridNum2[0], gridNum2[1]);// 粗格网
        // // let outerPolygon22 = this.addEarthHalf(rect2, null, gridNum[0]*10, gridNum[1]*10);// 细格网

        // let rect3 = [24, -89, minLng, -89, minLng, 89, 24, 89];
        // let enti3 = this.addEarthHalf(rect3);// 黑色背景
        // let gridNum3 = this.caculateGridNum(rect3, deltaGridX, deltaGridY);
        // let outerPolygon3 = this.addEarthHalf(rect3, null, gridNum3[0], gridNum3[1]);// 粗格网
        // // let outerPolygon33 = this.addEarthHalf(rect3, null, gridNum[0]*10, gridNum[1]*10);// 细格网

        // let rect4 = [204, -89, 294, -89, 294, 89, 204, 89];
        // let enti4 = this.addEarthHalf(rect4);// 黑色背景
        // let gridNum4 = this.caculateGridNum(rect4, deltaGridX, deltaGridY);
        // let outerPolygon4 = this.addEarthHalf(rect4, null, gridNum4[0], gridNum4[1]);// 粗格网
        // // let outerPolygon44 = this.addEarthHalf(rect4, null, gridNum[0]*10, gridNum[1]*10);// 细格网

        // let rect5 = [294, -89, 24, -89, 24, 89, 294, 89];
        // let enti5 = this.addEarthHalf(rect5);// 黑色背景
        // let gridNum5 = this.caculateGridNum(rect5, deltaGridX, deltaGridY);
        // let outerPolygon5 = this.addEarthHalf(rect5, null, gridNum5[0], gridNum5[1]);// 粗格网
        // let outerPolygon55 = this.addEarthHalf(rect5, null, gridNum[0]*10, gridNum[1]*10);// 细格网

        this.tubeList[id] = [
          innerPolygon, 
          //黑色背景
          // enti1,
          // enti2,
          // enti3,
          // enti4,
          // enti5,
          // 粗格网
          // outerPolygon1,
          // outerPolygon2,
          // outerPolygon3,
          outerPolygon4,
          // outerPolygon5,
          // 细格网
          // outerPolygon11,
          // outerPolygon22,
          // outerPolygon33,
          // outerPolygon44,
          // outerPolygon55,
        ];
        // setTimeout(() => {
        //   let outerPolygon11 = this.addEarthHalf(rect1, pointList, gridNum1[0]*10, gridNum1[1]*10);
        //   let outerPolygon22 = this.addEarthHalf(rect2, null, gridNum2[0]*10, gridNum2[1]*10);
        //   let outerPolygon33 = this.addEarthHalf(rect3, null, gridNum3[0]*10, gridNum3[1]*10);
        //   let outerPolygon44 = this.addEarthHalf(rect4, null, gridNum4[0]*10, gridNum4[1]*10);
        //   let outerPolygon55 = this.addEarthHalf(rect5, null, gridNum5[0]*10, gridNum5[1]*10);

        //   this.tubeList[id].push(
        //     outerPolygon11,
        //     outerPolygon22,
        //     outerPolygon33,
        //     outerPolygon44,
        //     outerPolygon55,
        //   )
        // }, 300);
      }, 300);
    },
    addLinesPolygon(id, features) {
      // 保存到 this.tubeList[id]
      this.tubeList[id] = [];
      features.forEach(item=>{
        let { properties, geometry: { coordinates } } = item;
        // if(coordinates.length > 1) { // 处理多个多边形
          coordinates.forEach(coordinate=>{
            // console.log("coordinate: ", coordinate);
            let hasHeight = false;
            if (coordinate[0].length===3) {
              hasHeight = true;
            }
            coordinate = coordinate.flat(Infinity);
            let lon = coordinate.filter(item=>item>100);
            let lat = coordinate.filter(item=>item>10 && item<90);

            lon = (Math.max.apply(null, lon) + Math.min.apply(null, lon)) / 2;
            lat = (Math.max.apply(null, lat) + Math.min.apply(null, lat)) / 2;
            // let coordinates = [112, 23, 112, 24];
            
            const enti = this.addOnePolLine(lon, lat, coordinate, properties["name"] || properties["Name"] || "", hasHeight);
            
            this.tubeList[id].push(enti);
          });
        // } else {
          // console.log("coordinate: ", coordinates);
          // coordinates = coordinates.flat(Infinity);
          // let lon = coordinates.filter(item=>item>100);
          // let lat = coordinates.filter(item=>item>10 && item<90);
          // lon = (Math.max.apply(null, lon) + Math.min.apply(null, lon)) / 2;
          // lat = (Math.max.apply(null, lat) + Math.min.apply(null, lat)) / 2;
          // // let coordinates = [112, 23, 112, 24];
          
          // const enti = this.addOnePolLine(lon, lat, coordinates, properties["name"] || properties["Name"] || "");
          // // console.log("coordinates: ", enti);
          // this.tubeList[id].push(enti);
        // }
      });
    },
    addOnePolLine(lon, lat, coordinates, text, hasHeight) {
      //
      // console.log("coordinates: ", coordinates, hasHeight);
      const viewer = this.viewer, Cesium = this.Cesium;
      const positions = hasHeight ? Cesium.Cartesian3.fromDegreesArrayHeights(coordinates) : Cesium.Cartesian3.fromDegreesArray(coordinates);
      // this.primitiveInstance(positions, text);
      // return;
      const enti = viewer.entities.add({
        position: Cesium.Cartesian3.fromDegrees(lon, lat),
        polyline: {
          positions,
          width: 1,
          material: Cesium.Color.fromBytes(17, 255, 241, 255),
          // clampToGround: true
        },
        // polygon: {
        //   hierarchy: {
        //     positions
        //   },
        //   outline: false,
        //   fill: true,
        //   material: Cesium.Color.YELLOW.withAlpha(0.2),
        //   arcType: Cesium.ArcType.RHUMB
        // },
        label: {
          text,
          font: "14px sans-serif",
          fillColor: Cesium.Color.fromBytes(17, 255, 241, 255),
          verticalOrigin: Cesium.VerticalOrigin.TOP,
          pixelOffset: new Cesium.Cartesian2(0, -25),
          scaleByDistance : new Cesium.NearFarScalar(40000, 1, 58000, 0),
        }
      });
      return enti;
    },
    primitiveInstance(positions, id) {
      let polygonInstance = new Cesium.GeometryInstance({
        geometry: Cesium.PolygonGeometry.fromPositions({
          positions,
          vertexFormat: Cesium.EllipsoidSurfaceAppearance.VERTEX_FORMAT
        }),
        // id,
        attributes: {
          color: new Cesium.ColorGeometryInstanceAttribute(0.0, 1.0, 1.0, 0.5)
        }
      });
      let prim = this.viewer.scene.primitives.add(new Cesium.Primitive({
        geometryInstances: polygonInstance,
        appearance: new Cesium.PerInstanceColorAppearance()
      }));
      return prim;
    },
    addEarthHalf(list, holesList=null, x=null, y=null) {
      const viewer = this.viewer, Cesium = this.Cesium;
      let mater = Cesium.Color.fromBytes(0, 0, 0, 0.4*255);
      if (x && y) {
        mater = new Cesium.GridMaterialProperty({
          color : Cesium.Color.fromBytes(17, 255, 241, 0.1*255),
          cellAlpha : 0.2,
          lineCount : new Cesium.Cartesian2(x, y),
          lineThickness : new Cesium.Cartesian2(1, 1)
        });
      }
      // console.log("mater: ", mater);
      let blackPolygon = viewer.entities.add({
        // name: "blackSurface",
        polygon: {
          hierarchy: {
            positions: Cesium.Cartesian3.fromDegreesArray(list),
            holes: holesList ? [{ positions: Cesium.Cartesian3.fromDegreesArray(holesList) }] : undefined
          },
          outline: true,
          outlineColor: Cesium.Color.BLACK.withAlpha(0.7),
          // material: Cesium.Color.BLACK.withAlpha(0.7),
          material: mater,
          arcType: Cesium.ArcType.RHUMB
        }
      });
      if (x && y) {
        blackPolygon.polygon.scaleByDistance = new Cesium.NearFarScalar(10000, 1, 10001, 0)
      }
      return blackPolygon;
    },
    //删除图层
    delentities(id,type) {
      let Cesium = this.Cesium, viewer = this.viewer;
      if(type==0) {
        if(this.store[id]){
          viewer.imageryLayers.remove(this.store[id])
          this.store[id]=null
        }
      }
      else if (type == 1) {
        console.log('remove terrain');
        this.haveTerrain = false;
        let terrainProvider = new Cesium.EllipsoidTerrainProvider({});
        viewer.scene.terrainProvider = terrainProvider;
        this.terrainProvider = null;
        for (let key in this.tubeList) {
          let entitiesList = this.tubeList[key];
          if (entitiesList[0].billboard) {
            this.refreshPoint(entitiesList)
          }
        }
        terrainProvider.readyPromise.then(res => {
          console.log('init terrainProvider', res);
        })
      }
      else if(type == 2) {
          if(this.storesModel[id]){
            this.storesModel[id] = this.storesModel[id] && this.storesModel[id].destroy();
          this.storesModel[id]=null
        }
      }
      else if (type == 3) {
        this.removeAir(id)
      }
      else if (type == 4) {
        this.removeTubeEntities(id)
      }
    },
    removeTubeEntities(id) {
      if (this.tubeList[id]) {
        this.tubeList[id].forEach(item => {
          this.viewer.entities.remove(item);
        })
        this.tubeList[id] = null;
      } else {
        let vdatas = this.viewer.dataSources;
        for(let i = 0; i < vdatas.length; i++) {
          let data = vdatas.get(i);
          if(data.name === id) {
            this.viewer.dataSources.remove(data);
            this.kmlCount -= 1;
            if (this.kmlCount === 0) {
              this.viewer.screenSpaceEventHandler.removeInputAction(Cesium.ScreenSpaceEventType.MOUSE_MOVE);
            }
          }
        }
      }
    },
    flyToReactangle({ west, south, east, north }, duration) {
      this.viewer.camera.flyTo({
        destination: new this.Cesium.Rectangle(
          (west / 180) * Math.PI,
          (south / 180) * Math.PI,
          (east / 180) * Math.PI,
          (north / 180) * Math.PI
        ), //摄像机的最终位置
        duration: duration,
      });
    },
    // 定位至经纬度坐标
    flyToPosition(position, duration) {
      this.viewer.camera.flyTo({
        destination: this.Cesium.Cartesian3.fromDegrees(position[0], position[1], position[2]), //摄像机的最终位置
        duration: duration,
      })
    },
    // 定位至笛卡尔坐标
    flyToCartesian(cartesian, duration) {
      this.viewer.camera.flyTo({
        destination: cartesian, //摄像机的最终位置
        duration: duration
      })
    },
    // 定位至图层管理相关实体
    flyToLayerEntity(id, duration, type) {
      this.currentFlyToEntity
      let Cesium = this.Cesium, viewer = this.viewer;
      if (type == 3) {
        this.flyToEntity(this.airLayerStore[id].markerList, duration || 2)
      }
      else if (type == 4) {
        if (this.tubeList[id]) {
          viewer.flyTo(this.tubeList[id])
        } else {
          let vdatas = this.viewer.dataSources;
          for(let i = 0; i < vdatas.length; i++) {
            let data = vdatas.get(i);
            if(data.name === id) {
              this.viewer.flyTo(data, {
                duration: 1,
                offset: {
                  heading: Cesium.Math.toRadians(0.0),
                  pitch: Cesium.Math.toRadians(-90.0),
                },
              })
            }
          }
        }
      }
      else {
        this.flyToEntity(this.stores[id] || this.storesModel[id], duration || 2)
      }
    },
    // 加载文本点云
    toggleTxtPointCloud(id, optType, pointList, labelInfo) {
      //
      // console.log("id, optType, pointList:", id, optType, pointList);
      const { Cesium, viewer } = this;
      if (optType === "add") {
        if (this.TxtPC[id]) {
          this.TxtPC[id].forEach((element, index) => {
            element.show = true;
          });
          return;
        }
        this.TxtPC[id] = [];
        // pointList.forEach(item=>{ // 2万个点
        //   let pot = viewer.entities.add({
        //     position: Cesium.Cartesian3.fromDegrees(...item),
        //     point: {
        //       color: Cesium.Color.BLUE,
        //       pixelSize: 4,
        //     },
        //   });
        //   this.TxtPC[id].push(pot);
        // });
        if (!this.primPoints) {
          this.primPoints = this.viewer.scene.primitives.add(new Cesium.PointPrimitiveCollection());
        }
        pointList.forEach(item=>{
          const primpot = this.primPoints.add({  // 点的primitive对象
            pixelSize : 6,
            position: Cesium.Cartesian3.fromDegrees(...item),
            scaleByDistance: new Cesium.NearFarScalar(10000, 1, 500000, 0),
            color: Cesium.Color.BLUE
          });
          this.TxtPC[id].push(primpot);
        });
        if (labelInfo) {
          const [lng, lat, height] = labelInfo.position;
          let label = viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(lng||0, lat||0, height-3),
            label: {
              text: labelInfo.towerName,
              // text: '1000m',
              font: "20px sans-serif",
              fillColor: Cesium.Color.WHITE,
              showBackground: true,
              backgroundColor: Cesium.Color.DARKSLATEGRAY,
              verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
              eyeOffset: new Cesium.Cartesian3(0, 0, -10), //3D偏移
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              scaleByDistance : new Cesium.NearFarScalar(500, 1, 10000, 0)
            },
          });
          label.isEntity = true;
          this.TxtPC[id].push(label);
        }
        viewer.flyTo(this.TxtPC[id], {duration: 1.0});
      }
      if (optType === "remove") {
        if (this.TxtPC[id]) {
          this.TxtPC[id].forEach((element, index) => {
            // if (index < 20) {
            //   console.log("remove", element);
            // }
            element.show = false;
            // viewer.entities.remove(element);
          });
          // delete this.TxtPC[id];
        }
      }
      if (optType === "removeAll") {
        Object.keys(this.TxtPC).forEach(key=>{
          let entis = this.TxtPC[key];
          entis.forEach(enti=>{
            if (enti.isEntity) {
              viewer.entities.remove(enti);
            } else {
              this.primPoints.remove(enti);
            }
          });
        });
        this.TxtPC = {};
      }
      // console.log("draw txt pointcloud!", id, optType, pointList);
    },

    // 添加围栏
    addFence({ key, type, pointList, show, banRange = this.banRange, suitRange = this.suitRange, name = "" }) {
      switch (type) {
        case 1:
          this.drawEnableArea({
            key,
            pointList,
            bufferWidth: suitRange,
            show,
          })
          break;
        case 2:
          this.drawDisableArea({
            key,
            pointList,
            bufferWidth: banRange,
            show,
            name
          })
          break;
      }
    },
    // 电子围栏拐点
    drawFencePoints(pointList, show = true) {
      let entityList = [];
      for (let i = 0; i < pointList.length; i+=3) {
        let point = this.viewer.entities.add({
          position: new Cesium.Cartesian3.fromDegrees(pointList[i], pointList[i+1], pointList[i+2]),
          point: {
            pixelSize: 6,
            color: Cesium.Color.WHITE,
          },
          show: show,
        });
        entityList.push(point);
      }
      return entityList
    },
    // 禁飞区
    drawDisableArea({ key, pointList, fencePoints = null, bufferWidth = this.banRange, show = true, name }) {
      let viewer = this.viewer;
      const {
        areaColor: { r, g, b },
        lineColor: { r1, g1, b1}
      } = this.fenceColor.disable;
      pointList = [...pointList, pointList[0], pointList[1], pointList[2]];
      let fence = viewer.entities.add({
        type: "banFly",
        polyline: {
          positions: new Cesium.Cartesian3.fromDegreesArrayHeights(pointList),
          width: 1.5,
          material: Cesium.Color.fromBytes(r1, g1, b1, 255),
          // disableDepthTestDistance: Number.POSITIVE_INFINITY,
          clampToGround: true,
        },
        polygon: new Cesium.PolygonGraphics({
          hierarchy: new Cesium.PolygonHierarchy(Cesium.Cartesian3.fromDegreesArrayHeights(pointList)),
          // extrudedHeight: new Cesium.CallbackProperty(() => {
          //   return viewer.scene.mode == 3 ? undefined : 0
          // }),
          fill: true,
          material: Cesium.Color.fromBytes(r, g, b, 255*0.2),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        }),
        show: show,
      });

      let list = [], holeList = [];
      for (let i = 0; i < pointList.length; i+=3) {
        list.push([pointList[i], pointList[i+1], pointList[i+2]]);
        holeList.push(pointList[i], pointList[i+1])
      }
      var polygon = turf.polygon([list], { name });
      var buffered = turf.buffer(polygon, bufferWidth/1000, {units: 'kilometers'});
      let bufferCoordList = [];
      // buffered.geometry.coordinates[0].forEach(item => {
      //   bufferCoordList = [...bufferCoordList, ...item];
      // })
      if (buffered.geometry.coordinates.length > 1) {
        buffered.geometry.coordinates.forEach(item => {
          item[0].forEach(children => {
            bufferCoordList = [...bufferCoordList, ...children];
          })
        })
      } else {
        buffered.geometry.coordinates[0].forEach(item => {
          bufferCoordList = [...bufferCoordList, ...item];
        })
      }

      let buffer = viewer.entities.add({
        polygon: {
          hierarchy: {
            positions: Cesium.Cartesian3.fromDegreesArray(bufferCoordList),
            holes: [
              {
                positions: Cesium.Cartesian3.fromDegreesArray(holeList)
              }
            ],
          },
          fill: true,
          material: Cesium.Color.fromBytes(r, g, b, 255*0.5),
        },
        show: show,
      });

      pointList.splice(-3, pointList.length);
      this.fenceStore[key] = {
        type: 'disable',
        points: fencePoints || this.drawFencePoints(pointList, show),
        fence: fence,
        buffer: buffer,
        bufferPositions: bufferCoordList,
        buffered
      }
    },
    setAllFence() {
      this.$emit("setFence", this.fenceStore);
    },
    // 适航区
    drawEnableArea({ key, pointList, fencePoints = null, bufferWidth = this.suitRange, show = true }) {
      const {
        areaColor: { r, g, b },
        lineColor: { r1, g1, b1}
      } = this.fenceColor.enable;
      pointList = [...pointList, pointList[0], pointList[1], pointList[2]];

      let list = [], holeList = [];
      for (let i = 0; i < pointList.length; i+=3) {
        list.push([pointList[i], pointList[i+1], pointList[i+2]]);
        holeList.push(pointList[i], pointList[i+1])
      }
      var polygon = turf.polygon([list]);
      var buffered = turf.buffer(polygon, -bufferWidth/1000, {units: 'kilometers'});
      let bufferCoordList = [];
      buffered.geometry.coordinates[0].forEach(item => {
        bufferCoordList = [...bufferCoordList, ...item];
      })

      let fence = this.viewer.entities.add({
        polyline: {
          positions: new Cesium.Cartesian3.fromDegreesArrayHeights(pointList),
          width: 1.5,
          material: Cesium.Color.fromBytes(r1, g1, b1, 255),
          // disableDepthTestDistance: Number.POSITIVE_INFINITY,
          clampToGround: true,
        },
        polygon: new Cesium.PolygonGraphics({
          hierarchy: new Cesium.PolygonHierarchy(Cesium.Cartesian3.fromDegreesArray(bufferCoordList)),
          fill: true,
          material: Cesium.Color.fromBytes(r, g, b, 255*0.2),
          // extrudedHeight: new Cesium.CallbackProperty(() => {
          //   return viewer.scene.mode == 2 ? 0 : undefined
          // }),
        }),
        show: show,
      });

      let buffer = this.viewer.entities.add({
        polygon: {
          hierarchy: {
            positions: Cesium.Cartesian3.fromDegreesArray(holeList),
            holes: [
              {
                positions: Cesium.Cartesian3.fromDegreesArray(bufferCoordList)
              }
            ],
          },
          fill: true,
          material: Cesium.Color.fromBytes(r, g, b, 255*0.5),
        },
        show: show,
      });

      pointList.splice(-3, pointList.length);
      this.fenceStore[key] = {
        type: 'enable',
        points: fencePoints || this.drawFencePoints(pointList, show),
        fence: fence,
        buffer: buffer,
        bufferPositions: holeList,
      }
    },
    // 切换围栏显示状态
    changeFenceShow() {
      for (let key in this.fenceStore) {
        const { buffer, fence } = this.fenceStore[key];
        let entities = {
          buffer,
          fence,
        }
        
        for (let key1 in entities) {
          if (entities[key1] instanceof Array) {
            entities[key1].forEach(item => {
              item.show = !item.show
            })
          } else {
            entities[key1].show = !entities[key1].show
          }
        }
      }
    },

    // 禁飞区限制航线统一处理
    settleBanFly(airLineList) {
      if (this.banFlyAreaList.length === 0) {
        Object.keys(this.fenceStore).forEach(key=>{
          if (this.fenceStore[key].type === "disable") {
            this.banFlyAreaList.push(this.fenceStore[key].buffered);
          }
        });
        // TODO 加入大疆的禁飞区
        const resMap = new Map();
        let res = banFlyData.filter(
          list => !resMap.has(list.name) && resMap.set(list.name, 1)
        );
        //
        if (res.length > 0) {
          for (let i=0; i<res.length; i++) {
            let item = res[i];
            if (this.isAroundNest(item.lng, item.lat)) {
              item.sub_areas && item.sub_areas.forEach(area => {
                if (area.polygon_points) {
                  if (area.height === 0) {
                    //禁飞区
                    // console.log("area.polygon_points:", JSON.stringify(area.polygon_points), turf.polygon(area.polygon_points));
                    this.banFlyAreaList.push(turf.buffer(turf.polygon(area.polygon_points, { name: item.name }), 5/1000, {units: 'kilometers'}));
                  } else {
                    // 限高区
                    this.banFlyAreaList.push(turf.buffer(turf.polygon(area.polygon_points, { name: item.name, limitHeight: area.height }), 5/1000, {units: 'kilometers'}));
                  }
                }
              });
            }
          }
        }
      }
      // let polyline = null;
      // if ()
      // console.log("airLineList", airLineList);
      let polyline = airLineList.length > 1 ? turf.lineString(airLineList) : turf.point(airLineList[0]);
      let maxHeight = airLineList.reduce((prv, cur) => cur[2] > prv ? cur[2] : prv, 0), limHigh = null;
      // console.log("maxheight:", maxHeight);
      for (let i = 0; i < this.banFlyAreaList.length; i++) {
        let ban = this.banFlyAreaList[i];
        if (!turf.booleanDisjoint(polyline, ban)) {
          if (ban.properties.limitHeight) {
            if (maxHeight > ban.properties.limitHeight) {
              limHigh = `当前为限高区，限高${ban.properties.limitHeight}`;
            }
          } else {
            return ["banFly", ban.properties.name];
          }
        }
      }
      if (limHigh) {
        return ["banFlyHeight", limHigh];
      }
      return ["pass"];
    },
    clearBanflyData() {
      this.banFlyAreaList = [];
    },
    isAroundNest(lng, lat) {
      let nest = window.nestPosition, delta = 1;
      if (lng > nest[0] - delta && lng < nest[0] + delta && lat > nest[1] - delta && lat < nest[1] + delta) {
        return true;
      }
      return false;
    },
    setUniformHeight(val) {
      this.defaultAlt = val;
    },
    distToAngle(dist, lat=0) {
      // 地球最大周长为40030173m
      return (360 / (40030173 * Math.cos(lat))) * dist;
    },
    // 获取机巢地面高度
    getNestHeight() {
      let cartPoints = Cesium.Cartographic.fromCartesian(Cesium.Cartesian3.fromDegrees(this.nestPosition[0], this.nestPosition[1]));
      if (this.terrainProvider) {
        // debugger;
        let promise = Cesium.sampleTerrainMostDetailed(this.terrainProvider, [cartPoints]);
        promise.then((updatedCartographics) => {
          this.nestPosition[2] = updatedCartographics[0].height;
          this.baseHeight = updatedCartographics[0].height;
          console.log("this.baseHeight:", this.baseHeight, cartPoints);
        });
      } else {
        this.baseHeight = this.nestPosition[2] || 0;
      }
    }
  },
  beforeDestroy() {
    console.log("earth: destroy");
    clearTimeout(this.timer);
    this.toggleRefreshVueCesiumPopup(false);
    if (this.viewer) {
      this.viewer.imageryLayers.remove(this.backMap);
      this.viewer.dataSources.removeAll(true);
      this.viewer.destroy();
      // console.log('beforeDestroy', this.viewer);
      this.viewer = null;
    }
  },
};
</script>
<style lang="scss">
.earthComponent {
  width: 100%;
  height: 100%;
  #earthContainer {
    width: 100%;
    height: 100%;
  }
  #earth {
    height: 100%;
  }
  iframe {
    width: 100%;
    height: 100%;
    background-clip: content-box;
    border: 0;
  }
  .cesium-performanceDisplay-defaultContainer {
    top: .1rem;
    right: 2.2rem;
    .cesium-performanceDisplay {
      padding: 4px;
    }
  }
}

.banfly-note {
  width: 2rem;
}
.distance-legend {
  right: 1rem;
  bottom: 1.2rem;
  cursor: default;
}
</style>
