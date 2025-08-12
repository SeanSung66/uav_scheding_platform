<template>
  <div id="cesiumContainer" @mouseleave="mouseLeave"></div>
</template>
<script>
import { 
  Entity, Viewer, UrlTemplateImageryProvider, Rectangle, CameraEventType, 
  ScreenSpaceEventHandler, ScreenSpaceEventType, Color, Cartographic,  
  Cartesian3, CallbackProperty, VerticalOrigin, NearFarScalar,
  SceneMode, Cartesian2, DistanceDisplayCondition, Math as cMath, CesiumTerrainProvider,
  Cesium3DTileset, EllipsoidTerrainProvider, sampleTerrain, sampleTerrainMostDetailed
  } from "cesium/Cesium";
import "cesium/Widgets/widgets.css";

import nestNormal from "./images/nest-normal.png";
import waterpool from "./images/waterpool.png";
import waterfactory from "./images/waterfactory.png";
import waterpump from "./images/waterpump.png";
import { mapState, mapMutations } from "vuex";

export default {
  data() {
    return {
      haveTerrain: false, //是否已加载地形
      nestPosition: [],
      canEditPoint: false,
      currPosition: [], //鼠标实时位置
      currEntity: [],
      currPointList: [],
      isMovingPoint: false, //是否正在拖动点
      pointNum: 0, //航点数
      pointIndex: 0, //航点序号
      pathIndex: 0, //航线序号
      lineLength: 0, //航线总长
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
          lableSubdomains: "01234567",
        },
      },
    };
  },
  created() {
    // this.initEarth();
  },
  mounted() {
    // 初始化地图配置信息
    this.$get('/mapManage/listAll')
    .then(params => {
      const result = params.param.result;
      let mapConfigList = result.map(item => item);
      let curIndex = result.findIndex(item =>item.checked);
      this.setMapConfig({mapConfigList, curIndex})
      let mapConf={};
      mapConf.mapList=mapConfigList;
      this.handleSwitchMap(mapConf, curIndex, 0);
    })
    .catch(e=>{console.log(e);})
    
    this.airEntitiesList = [];
    this.airEntitiesLists = {};
    this.nestList = [];
    this.circleList = [];
    this.store = {};
    this.stores = {};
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
    this.initEarth();
  },
  methods: {
    ...mapMutations([
      "setMapActive",
      "setMapConfig"
      ]
    ),
    // 初始化
    initEarth() {
      this.viewer = new Viewer('cesiumContainer', {
        fullscreenButton: false,
        geocoder: false,
        homeButton: false,
        infoBox: false, //矢量点选的信息栏
        sceneModePicker: false,
        // sceneMode: true,
        // scene3DOnly:true,
        // sceneMode: SceneMode.SCENE3D,
        selectionIndicator: false,
        timeline: false,
        // shouldAnimate : true,
        navigationHelpButton: false,
        baseLayerPicker: false,
      });
      // 添加底图
      let defaultMap = this.MapConfig.mapList[this.MapConfig.defaultSrc];
      let provider = new UrlTemplateImageryProvider({
        maximumLevel: this.MapConfig.maximumLevel,
        url: defaultMap[this.MapConfig.defaultType],
        subdomains: defaultMap.subdomains,
        hasAlphaChannel: false,
      });
      this.viewer.imageryLayers.removeAll();
      this.backMap = this.viewer.imageryLayers.addImageryProvider(provider, 0);
      console.log('add backMap', this.backMap);

      document.getElementsByClassName("cesium-viewer-bottom")[0].style.display = "none";
      document.getElementsByClassName("cesium-viewer-animationContainer")[0].style.display = "none";
      this.viewer.scene.screenSpaceCameraController.minimumZoomDistance = 10;//相机的高度的最小值
      this.viewer.scene.globe.baseColor = Color.BLACK;
      this.viewer.scene.screenSpaceCameraController.maximumZoomDistance = 20000000; //相机高度的最大值
      this.viewer.scene.screenSpaceCameraController.tiltEventTypes = [CameraEventType.PINCH, CameraEventType.RIGHT_DRAG, CameraEventType.MIDDLE_DRAG];
      this.viewer.scene.screenSpaceCameraController.zoomEventTypes  = [CameraEventType.PINCH, CameraEventType.WHEEL];
      this.viewer.scene.mode = SceneMode.SCENE2D;//默认为2D模式

      console.log("init earth");
      this.goHome(0);
    },
    // 地图切换
    handleSwitchMap(id, type) {
      let Cesium = this.Cesium,
        viewer = this.viewer,
        map = this.MapConfig.mapList[id];
      viewer.imageryLayers.remove(this.backMap);
      let layer = new UrlTemplateImageryProvider({
        maximumLevel: 18,
        url: map[type],
        subdomains: map.subdomains,
      });
      console.log(id, type, map[type]);
      this.backMap = viewer.imageryLayers.addImageryProvider(layer, 0);
    },

    //切换二三维
    changeSceneMode(mode) {
      console.log("changeSceneMode", mode);
      let Cesium = this.Cesium,
        scene = this.viewer.scene;
      if (mode) {
        scene.mode = SceneMode.SCENE3D;
      } else {
        scene.mode = SceneMode.SCENE2D;
      }
      console.log(scene.mode);
      this.flyToAirRoute();
    },
    // 定位
    goHome(duration = 2.5) {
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
        destination: new Rectangle(
          home.west,
          home.north,
          home.east,
          home.south
        ),
        duration: duration,
      });
    },
    flyToEntity(item, duration) {
      let viewer = this.viewer;
      viewer.flyTo(item, {
        duration: duration,
        offset: {
          heading: cMath.toRadians(0.0),
          pitch: cMath.toRadians(-15.0),
          range: 800,
        },
      });
    },
    flyToAirRoute() {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      if (this.pointEditEntity.markerList.length == 0) {
        this.flyToEntity(this.nestList, 2);
        return;
      }
      viewer.flyTo(this.pointEditEntity.markerList, {
        duration: 2,
        offset: {
          heading: cMath.toRadians(0.0),
          pitch: cMath.toRadians(-15.0),
        },
      });
    },
    // 加载航线
    drawAir(pointList, lineColor = 0xff00ddff) {
      // console.log("init Air", pointList);
      console.log('Number.POSITIVE_INFINITY', Number.POSITIVE_INFINITY);
      let Cesium = this.Cesium,
        viewer = this.viewer;
      let aircraft = null;
      this.AirCollection = this.viewer.entities;
      if (pointList.length === 0) {
        return;
      };
      // 计算航点间距离
      let distanceList = this.getTwoPointsDistance(pointList);
      console.log('distanceList', distanceList);

      //添加线
      let path = this.AirCollection.add({
        // id: key,
        polyline: {
          positions: Cartesian3.fromDegreesArrayHeights(pointList),
          // new CallbackProperty(() => {
          //   return new Cartesian3.fromDegreesArrayHeights(pointList);
          // }, false),
          width: 2,
          material: Color.fromRgba(0xfff1ff11),
          // material: Color.fromRgba(lineColor),
          eyeOffset: new Cartesian3(0, 0, 0), //3D偏移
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
            position: new Cartesian3.fromDegrees(
              pointList[i],
              pointList[i + 1],
              pointList[i + 2]
            ),
            point: {
              pixelSize: 20,
              color: Color.fromRgba(0xff58ca1f),
              outlineColor: Color.WHITE,
              outlineWidth: 2,
              // disableDepthTestDistance: Number.POSITIVE_INFINITY,
              disableDepthTestDistance: 0,
              scaleByDistance : new NearFarScalar(100, 1, 800, 0.4),
              distanceDisplayCondition: new DistanceDisplayCondition(0, 1000),
            },
            label: {
              text: '航点' + j,
              font: "15px sans-serif",
              fillColor: Color.WHITE,
              showBackground: true,
              backgroundColor: Color.DARKSLATEGRAY,
              verticalOrigin: VerticalOrigin.BOTTOM,
              pixelOffset: new Cartesian2(0, 40),
              eyeOffset: new Cartesian3(0, 0, -10), //3D偏移
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              scaleByDistance : new NearFarScalar(90, 1, 250, 0.3),
              // disableDepthTestDistance: 0,
              distanceDisplayCondition: new DistanceDisplayCondition(0, 200),
            },
          });
          airEntities.markerList.push(point);
        } else {
          let point = this.AirCollection.add({
            position: new Cartesian3.fromDegrees(
              pointList[i],
              pointList[i + 1],
              pointList[i + 2]
            ),
            point: {
              pixelSize: 20,
              color: Color.fromRgba(0xffffffff),
              // outlineColor : Color.fromRgba(0xD4D3CB),
              outlineColor: Color.WHITE,
              outlineWidth: 2,
              // disableDepthTestDistance: Number.POSITIVE_INFINITY,
              disableDepthTestDistance: 0,
              scaleByDistance : new NearFarScalar(100, 1, 800, 0.4),
              distanceDisplayCondition: new DistanceDisplayCondition(0, 1000),
            },
            label: {
              text: '航点' + j,
              font: "15px sans-serif",
              fillColor: Color.WHITE,
              showBackground: true,
              backgroundColor: Color.DARKSLATEGRAY,
              verticalOrigin: VerticalOrigin.BOTTOM,
              pixelOffset: new Cartesian2(0, 40),
              eyeOffset: new Cartesian3(0, 0, -10), //3D偏移
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              scaleByDistance : new NearFarScalar(90, 1, 250, 0.3),
              // disableDepthTestDistance: 0,
              distanceDisplayCondition: new DistanceDisplayCondition(0, 200),
            },
          });
          airEntities.markerList.push(point);
        }
      };
      //添加航点距离label
      for (let i = 0, j = 0; i < pointList.length - 3; i += 3, j++) {
        let label = this.AirCollection.add({
          position: new Cartesian3.fromDegrees(
            (pointList[i] + pointList[i + 3])/2,
            (pointList[i + 1] + pointList[i + 4])/2,
            (pointList[i + 2] + pointList[i + 5])/2,
          ),
          label: {
            text: distanceList[j] + 'm' || "unknow",
            font: "15px sans-serif",
            fillColor: Color.WHITE,
            showBackground: true,
            // backgroundColor: Color.Black,
            backgroundColor: Color.DARKSLATEGRAY,
            verticalOrigin: VerticalOrigin.BOTTOM,
            // pixelOffset: new Cartesian2(0, 35),
            eyeOffset: new Cartesian3(0, 0, -10), //3D偏移
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            scaleByDistance : new NearFarScalar(100, 1, 250, 0.6),
            // disableDepthTestDistance: 0,
            distanceDisplayCondition: new DistanceDisplayCondition(0, 250),
          },
        });
        airEntities.labelList.push(label);
      }

      this.airEntitiesList.push(airEntities);
      console.log(this.airEntitiesList);
      this.flyToEntity(airEntities.markerList, 2);
    },
    // 多架次航线加载
    drawAirs(pointList, lineColor = 0xff00ddff, key) {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      let aircraft = null;
      this.AirCollection = this.viewer.entities;
      if (pointList.length === 0) {
        return;
      }
      //添加线
      let path = this.AirCollection.add({
        // id: key,
        polyline: {
          positions: new CallbackProperty(() => {
            return new Cartesian3.fromDegreesArrayHeights(pointList);
          }, false),
          width: 2,
          // material: Color.fromRgba(0xff005cfb),
          material: Color.fromRgba(lineColor),
          disableDepthTestDistance: Number.POSITIVE_INFINITY - 1,
        },
        show: true,
      });
      let airEntities = {
        item: path,
        model: aircraft,
        markerList: [],
        pointList,
      };
      //添加点和标记
      for (let i = 0, j = 0; i < pointList.length; i += 3) {
        if (i == 0) {
          let point = this.AirCollection.add({
            position: new Cartesian3.fromDegrees(
              pointList[i],
              pointList[i + 1],
              pointList[i + 2]
            ),
            point: {
              pixelSize: 20,
              color: Color.fromRgba(0xff58ca1f),
              outlineColor: Color.WHITE,
              outlineWidth: 2,
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              distanceDisplayCondition: new DistanceDisplayCondition(
                0,
                500
              ),
            },
            show: true,
          });
          airEntities.markerList.push(point);
        } else {
          let point = this.AirCollection.add({
            position: new Cartesian3.fromDegrees(
              pointList[i],
              pointList[i + 1],
              pointList[i + 2]
            ),
            point: {
              pixelSize: 20,
              color: Color.fromRgba(0xffffffff),
              outlineColor: Color.WHITE,
              outlineWidth: 2,
              disableDepthTestDistance: Number.POSITIVE_INFINITY,
              distanceDisplayCondition: new DistanceDisplayCondition(
                0,
                500
              ),
            },
            show: true,
          });
          airEntities.markerList.push(point);
        }
      }
      this.airEntitiesLists[key] = airEntities;
      this.flyToEntity(airEntities.markerList, 2);
    },
    // 添加无人机模拟飞行
    drawAircraft(pointList) {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      // 飞行模拟
      let start = JulianDate.fromDate(new Date());
      let stop = JulianDate.addSeconds(
        start,
        30,
        new JulianDate()
      );

      viewer.clock.startTime = start.clone();
      viewer.clock.stopTime = stop.clone();
      viewer.clock.currentTime = start.clone();
      viewer.clock.clockRange = ClockRange.LOOP_STOP; //Loop at the end
      // viewer.clock.clockRange = ClockRange.CLAMPED;
      viewer.clock.shouldAnimate = true;
      viewer.clock.multiplier = 1;

      let property = new SampledPositionProperty();
      let pointNum = pointList.length / 3 - 1;
      for (let i = 0, j = 0; i < pointList.length; i += 3, j++) {
        let currTime = j * (30 / pointNum);
        console.log(pointNum, j, currTime);
        let time = JulianDate.addSeconds(
          start,
          currTime,
          new JulianDate()
        );
        let position = new Cartesian3.fromDegrees(
          pointList[i],
          pointList[i + 1],
          pointList[i + 2]
        );
        property.addSample(time, position);
      }
      console.log("property", property);
      // 无人机模型
      let aircraft = viewer.entities.add({
        availability: new TimeIntervalCollection([
          new TimeInterval({
            start: start,
            stop: stop,
          }),
        ]),
        position: property,
        orientation: new VelocityOrientationProperty(property),
        model: {
          uri: "http://123.206.104.110:8086/gisdataDisk/model/drone/drone.glb",
          minimumPixelSize: 64,
        },
        // path: {
        //   resolution: 1,
        //   material: new PolylineGlowMaterialProperty({
        //     glowPower: 0.1,
        //     color: Color.YELLOW,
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
    drawNest(latLon) {
      this.removeNest();
      this.nestPosition = latLon;
      window.nestPosition = latLon;
      console.log("nestPosition", this.nestPosition);
      if (latLon.length == 0) return;
      let Cesium = this.Cesium,
        viewer = this.viewer;
      if (this.viewer) {
        this.NestCollection = this.viewer.entities;
      }
      let point = this.NestCollection.add({
        // 测量点
        position: new Cartesian3.fromDegrees(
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
          image: nestNormal,
          scale: 1,
          pixelOffset: new Cartesian2(0, 0),
          disableDepthTestDistance: Number.POSITIVE_INFINITY
        },
      });
      this.nestList.push(point);
      this.flyToEntity(point, 2);
    },
    // 画圆
    drawCircle(latLon) {
      this.removeCircle();
      console.log("drawCircle");
      let Cesium = this.Cesium,
        viewer = this.viewer;
      let circle = viewer.entities.add({
        position: new Cartesian3.fromDegrees(latLon[0], latLon[1]),
        name: "Red ellipse on surface",
        ellipse: {
          height: 0,
          fill: false,
          outline: true,
          outlineColor: Color.fromRgba(0xfff2decf0),
          outlineWidth: 10,
          semiMinorAxis: 3000.0,
          semiMajorAxis: 3000.0,
          // material: Color.RED.withAlpha(0.5),
        },
      });
      this.circleList.push(circle);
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
    removeAir() {
      console.log("removeAir!");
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
      };
      this.airEntitiesList = [];
      // 多架次的航次清除
      for(let key in this.airEntitiesLists) {
        let { item, model, markerList } = this.airEntitiesLists[key];
        this.viewer.entities.remove(item);
        this.viewer.entities.remove(model);
        markerList.forEach((point) => {
          this.viewer.entities.remove(point);
        });
      };
      this.airEntitiesLists = {};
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
    },
    // 鼠标事件监听
    setMouseEvent() {
      let Cesium = this.Cesium,
        viewer = this.viewer,
        canvas = viewer.canvas,
        scene = viewer.scene;
      var ellipsoid = scene.globe.ellipsoid;
      let longitude = null,
        latitude = null,
        height = null;
      var cartesian = null;
      this.currPosition = [];

      // 定义当前场景的画布元素的事件处理
      const handler = new ScreenSpaceEventHandler(scene.canvas);
      // 去除左键双击事件
      handler.removeInputAction(ScreenSpaceEventType.LEFT_DOUBLE_CLICK);

      // 设置鼠标移动事件的处理函数，这里负责监听x,y坐标值变化
      handler.setInputAction((movement) => {
        if (this.isMovingPoint) {
          viewer.scene.screenSpaceCameraController.enableTranslate = false; //锁定相机
          console.log("move point");
          this.handleMovePoint(this.pointDraged, movement);
          // this.removeLineByKey(this.pointIndex);
          // this.removeLineByKey(this.pointIndex - 1);
        }

        // 通过指定的椭球或者地图对应的坐标系，将鼠标的二维坐标转换为对应椭球体三维坐标
        cartesian = viewer.camera.pickEllipsoid(
          movement.endPosition,
          ellipsoid
        );
        if (cartesian) {
          // 将笛卡尔坐标转换为地理坐标
          var cartographic = ellipsoid.cartesianToCartographic(cartesian);
          // 将弧度转为度的十进制度表示
          longitude = Math.toDegrees(cartographic.longitude);
          latitude = Math.toDegrees(cartographic.latitude);
          // 获取相机高度
          height = Math.ceil(viewer.camera.positionCartographic.height);
          this.currPosition = [longitude, latitude, 1];
        } else {
          return;
        }
      }, ScreenSpaceEventType.MOUSE_MOVE);

      // 设置鼠标滚动事件的处理函数，这里负责监听高度值变化
      handler.setInputAction((wheelment) => {
        height = Math.ceil(viewer.camera.positionCartographic.height);
      }, ScreenSpaceEventType.WHEEL);

      // 监听鼠标点击
      handler.setInputAction((movement) => {
        if (!this.canEditPoint) return;
        if (viewer.selectedEntity) {
          console.log(viewer.selectedEntity.type);
          if (viewer.selectedEntity.type == "path") {
            return;
            // 点击线
            // console.log('click path', viewer.selectedEntity.key);
            this.pathIndex = viewer.selectedEntity.key;
            this.addPointInline(this.currPosition, this.pathIndex);
          } else {
            // 点击点
            this.pointSelected = viewer.selectedEntity;
            this.pointIndex = viewer.selectedEntity._key;
            console.log("pointSelected", this.pointSelected);
            this.handleSelectPoint();
          }
          return;
        }
        this.pointNum += 1;
        this.$emit("pointNum", this.pointNum, this.currPointList);
        this.drawPoint(this.currPosition, this.pointNum);
        let length = this.currPointList.length;
        if (length < 2) return;
        let list = [
          ...this.currPointList[length - 2],
          ...this.currPointList[length - 1],
        ];
        this.drawPath(list, this.pointNum - 1);
      }, ScreenSpaceEventType.LEFT_CLICK);

      // 监听左键按下
      handler.setInputAction((movement) => {
        if (!this.canEditPoint) return;
        console.log("LEFT_DOWN");
        this.pointDraged = viewer.scene.pick(movement.position);
        if (this.pointDraged) {
          if (this.pointDraged.id.type == "path") {
            return;
          }
          this.pointIndex = this.pointDraged.id.key;
          console.log(
            "pointDraged",
            this.pointDraged.id.type,
            this.pointDraged
          );
          this.isMovingPoint = true;
          this.pointEditEntity.markerList.forEach((item) => {
            if (item._key == 1) {
              item.point.color = Color.fromRgba(0xff58ca1f);
            } else {
              item.point.color = Color.WHITE;
            }
          });
          this.pointDraged.id.point.color = Color.fromRgba(0xfff6dd00);
        }
      }, ScreenSpaceEventType.RIGHT_DOWN);

      // 监听左键抬起
      handler.setInputAction((movement) => {
        if (!this.canEditPoint) return;
        console.log("LEFT_UP");
        this.isMovingPoint = false;
        viewer.scene.screenSpaceCameraController.enableTranslate = true; //解锁相机
        this.updatePosition();
      }, ScreenSpaceEventType.RIGHT_UP);
    },
    // 重置鼠标事件
    resetMouseEvent(flag) {
      console.log("resetMouseEvent", flag);
      this.canEditPoint = flag;
    },
    mouseLeave() {
      this.isMovingPoint = false;
    },

    // 添加航点
    drawPoint(pointList, key) {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      this.currPointList.splice(key - 1, 0, pointList);
      this.$emit("edit", true, key - 1, pointList);
      console.log("drawPoint", key, pointList, this.currPointList);
      this.PointEditCollection = this.viewer.entities;

      let point = this.PointEditCollection.add({
        key: key,
        type: "point",
        position: new Cartesian3.fromDegrees(
          pointList[0],
          pointList[1],
          pointList[2]
        ),
        point: {
          pixelSize: 18,
          color: Color.WHITE,
          outlineColor: Color.WHITE,
          outlineWidth: 4,
        },
      });
      if (key == 1) {
        point.point.color = Color.fromRgba(0xff58ca1f);
      }
      this.pointEditEntity.markerList.splice(key - 1, 0, point);

      this.getDistance(this.currPointList);
    },
    // 添加航线
    drawPath(pointList, key) {
      let viewer = this.viewer;
      this.pathEditCollection = this.viewer.entities;
      let path = this.pathEditCollection.add({
        key: key,
        type: "path",
        polyline: {
          positions: new CallbackProperty(() => {
            return new Cartesian3.fromDegreesArrayHeights(pointList);
          }, false),
          width: 2,
          material: Color.fromRgba(0xfff1ff11),
          eyeOffset: new Cartesian3(0, 0, 0), //3D偏移
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
      });
      let distance = this.getTwoPointsDistance(pointList);
      let label = this.pathEditCollection.add({
        position: new Cartesian3.fromDegrees(
          (pointList[0] + pointList[3])/2,
          (pointList[1] + pointList[4])/2,
          (pointList[2] + pointList[5])/2,
        ),
        label: {
          text: distance[0] + 'm',
          font: "15px sans-serif",
          fillColor: Color.WHITE,
          showBackground: true,
          // backgroundColor: Color.Black,
          backgroundColor: Color.DARKSLATEGRAY,
          verticalOrigin: VerticalOrigin.BOTTOM,
          eyeOffset: new Cartesian3(0, 0, -10), //3D偏移
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          // scaleByDistance : new NearFarScalar(100, 1, 250, 0.6),
          // disableDepthTestDistance: 0,
          distanceDisplayCondition: new DistanceDisplayCondition(0, 500),
        },
      });
      this.pointEditEntity.pathList.splice(key - 1, 0, path);
      this.pointEditEntity.labelList.splice(key - 1, 0, label);
      // console.log("drawPath", path._key, path, this.pointEditEntity.pathList);
    },
    // 点拖动
    handleMovePoint(pointDraged, e) {
      console.log("handleMovePoint");
      let Cesium = this.Cesium,
        viewer = this.viewer;
      var ray = viewer.camera.getPickRay(e.endPosition);
      var cartesian = viewer.scene.globe.pick(ray, viewer.scene);
      // console.log('currPosition', this.currPosition);
      this.currPointList.splice(this.pointIndex - 1, 1, this.currPosition);
      this.$emit("edit", true, this.pointIndex - 1, this.currPosition, "move");
      //此处根据具体entity来处理，也可能是pointDraged.id.position=cartesian;
      this.pointDraged.id.position = new CallbackProperty(function () {
        return cartesian;
      }, false);
      this.redrawLine(this.pointIndex);
      this.getDistance(this.currPointList);
      this.$emit("pointIndex", this.pointIndex);
    },
    // 选中点
    handleSelectPoint() {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      this.pointEditEntity.markerList.forEach((item) => {
        if (item._key == 1) {
          console.log(item.point.color);
          item.point.color = Color.fromRgba(0xff58ca1f);
        } else {
          item.point.color = Color.WHITE;
        }
      });
      this.pointIndex = this.pointSelected.key;
      console.log("select point", this.pointSelected, this.pointIndex);
      this.pointSelected.point.color = Color.fromRgba(0xfff6dd00);
      this.$emit("pointIndex", this.pointIndex);
    },
    switchPoint(id) {
      let Cesium = this.Cesium;
      this.pointIndex = id;
      console.log("switchPoint", id, this.pointIndex);
      this.pointEditEntity.markerList.forEach((item) => {
        if (item._key == 1) {
          item.point.color = Color.fromRgba(0xff58ca1f);
        } else {
          item.point.color = Color.WHITE;
        }
        if (item._key == id) {
          item.point.color = Color.fromRgba(0xfff6dd00);
        }
      });
    },
    // 更新坐标
    updatePosition() {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      this.pointEditEntity.markerList.forEach((item) => {
        if (item._key == this.pointIndex) {
          // 获取点的经纬度
          var cartographic = new Cartographic.fromCartesian(
            item.position.getValue()
          );
          console.log(item, cartographic);
          // 转换为数组，0经度，1纬度
          var point = [
            (cartographic.longitude / Math.PI) * 180,
            (cartographic.latitude / Math.PI) * 180,
            1,
          ];
          console.log(point);
          this.currPointList.splice(this.pointIndex - 1, 1, point);
          this.redrawLine(this.pointIndex);
        }
      });
    },
    // 线重绘
    redrawLine(key) {
      console.log("redrawLine");
      // 重绘前一条线
      let list = [];
      if (key != 1) {
        console.log("redraw last", key - 1);
        this.removeLineByKey(key - 1);
        list = [...this.currPointList[key - 2], ...this.currPointList[key - 1]];
        this.drawPath(list, key - 1);
      }
      // 重绘后一条线
      list = [];
      if (key != this.pointNum) {
        console.log("redraw next", key, this.pointNum);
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
          console.log(
            "removeLineByKey",
            key,
            item,
            this.pointEditEntity.pathList
          );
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
          console.log("removePointByKey", key, item, this.pointNum);
          this.pathEditCollection.remove(item);
          this.pointEditEntity.markerList.splice(key - 1, 1);
          this.$emit("pointNum", this.pointNum, this.currPointList);
        }
      });
    },
    // 在线上新增航点
    addPointInline(pointList, key) {
      console.log("addPointInline", key);
      this.removeLineByKey(key);
      for (let i = this.pointNum; i > key; i--) {
        this.pointEditEntity.markerList.forEach((item) => {
          if (item._key == i) {
            item._key += 1;
            console.log("pint", i, item._key);
          }
        });
        this.pointEditEntity.pathList.forEach((item) => {
          if (item._key == i) {
            item._key += 1;
            console.log("path", i, item._key);
          }
        });
      }

      this.drawPoint(pointList, key + 1);
      console.log(
        "---",
        this.pointEditEntity.markerList,
        this.pointEditEntity.pathList
      );
      this.pointNum += 1;

      this.redrawLine(key + 1);
      this.$emit("pointNum", this.pointNum, this.currPointList);
    },
    // 移除单个选中航点(去除航点并重新连线)
    removePoint() {
      let Cesium = this.Cesium,
        viewer = this.viewer;
      if (this.pointNum == 0) return;
      let key = this.pointIndex;
      console.log("remove point", key);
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
      console.log(key, this.pointNum, this.currPointList);

      if (key != 1 && key != this.pointNum + 1) {
        console.log("redraw last", key - 1, this.currPointList);
        list = [...this.currPointList[key - 2], ...this.currPointList[key - 1]];
        this.drawPath(list, key - 1);
      }

      for (let i = this.pointIndex; i <= this.pointNum + 1; i++) {
        this.pointEditEntity.markerList.forEach((item) => {
          if (item._key == i) {
            item._key -= 1;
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
            item.point.color = Color.fromRgba(0xff58ca1f);
          }
        });
      }
      this.getDistance(this.currPointList);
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
      console.log(
        "removeAllPoints",
        this.pointEditEntity.markerList,
        this.pointEditEntity.pathList
      );

      this.$emit("pointNum", this.pointNum, this.currPointList);
      this.$emit("lineLength", 0);
    },

    // 计算航线长度
    getDistance(list) {
      let pointList = [];
      pointList.push(this.nestPosition);
      list.forEach((item) => {
        pointList.push(item);
      });
      pointList.push(this.nestPosition);
      console.log("getDistance", list, pointList);
      if (pointList.length < 2) return;
      let Cesium = this.Cesium;
      let geodesic = new EllipsoidGeodesic();
      this.lineLength = 0;
      for (let i = 0; i < pointList.length - 1; i++) {
        let start = Cartographic.fromDegrees(
          pointList[i][0],
          pointList[i][1],
          pointList[i][2]
        );
        let end = Cartographic.fromDegrees(
          pointList[i + 1][0],
          pointList[i + 1][1],
          pointList[i + 1][2]
        );
        geodesic.setEndPoints(start, end);
        this.lineLength += Math.round(geodesic.surfaceDistance);
      }
      this.$emit("lineLength", this.lineLength);
    },
    // 计算两个航点间距离
    getTwoPointsDistance(pointList) {
      if (pointList.length < 2) return;
      let Cesium = this.Cesium;
      let geodesic = new EllipsoidGeodesic();
      let distanceList = [];
      for (let i = 0; i < pointList.length - 3; i+=3) {
        let start = Cartographic.fromDegrees(
          pointList[i],
          pointList[i + 1],
          pointList[i + 2]
        );
        let end = Cartographic.fromDegrees(
          pointList[i + 3],
          pointList[i + 4],
          pointList[i + 6]
        );
        geodesic.setEndPoints(start, end);
        let distance = Math.round(geodesic.surfaceDistance);
        distanceList.push(distance);
      };
      // console.log('getTwoPointsDistance', this.distanceList);
      return distanceList;
    },

    /**
     * 以下为图层管理相关
     */
    // 加载模型
    addModel(model,name) {
      console.log('addModel', model);
      let Cesium = this.Cesium,
        viewer = this.viewer;
      if(this.stores[name]){
        return 
      }
      let tileset = viewer.scene.primitives.add(
        new Cesium3DTileset({
          
          url: model.modelDirPath,
          // maximumScreenSpaceError: 2,
          immediatelyLoadDesiredLevelOfDetail: true,
        })
      );
      this.stores[name]=tileset;
      tileset.readyPromise.then((tileset) => {
        let heightOffset = model.modelExtraParam;
        let boundingSphere = tileset.boundingSphere;
        let cartographic = Cartographic.fromCartesian(
          boundingSphere.center
        );
        let surface = Cartesian3.fromRadians(
          cartographic.longitude,
          cartographic.latitude,
          0.0
        );
        let offset = Cartesian3.fromRadians(
          cartographic.longitude,
          cartographic.latitude,
          heightOffset
        );
        let translation = Cartesian3.subtract(
          offset,
          surface,
          new Cartesian3()
        );
        tileset.modelMatrix = Matrix4.fromTranslation(translation);

        this.tileset = tileset;

        // viewer.camera.flyToBoundingSphere(tileset.boundingSphere, new HeadingPitchRange(0, 0, 0));
        // viewer.camera.lookAtTransform(Matrix4.IDENTITY);
      });
    },
    //切换地形
    initTerrain(urls) {
      if (this.viewer) {
        console.log('cesium已加载');
        let viewer = this.viewer;
        if(urls) {
          this.haveTerrain = true;
          console.log('start add terrain');
          let terrainProvidere = new CesiumTerrainProvider({
            url: urls,
          });
          viewer.scene.terrainProvider = terrainProvidere;
          this.terrainProvider = terrainProvidere;
          for (let key in this.tubeList) {
            let entitiesList = this.tubeList[key];
            if (entitiesList[0].billboard) {
              this.refreshPoint(entitiesList)
            }
          };
          terrainProvidere.readyPromise.then(res => {
            console.log('set terrainProvider: ', res);
            console.log('finish initTerrain with: ', urls);
          });
        }else {
          this.haveTerrain = false;
          // viewer.scene.terrainProvider = new EllipsoidTerrainProvider({})
          let terrainProvider = new EllipsoidTerrainProvider({});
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
        };
      }else {
        console.log('cesium还未加载');
        setTimeout(() => {
          this.initTerrain(urls)
        }, 200);
      }
    },
    //正射影像
    orthophoto(urls, name) {
      let url = urls + "/{z}/{x}/{y}.png";
      if (this.store[name]) {
        return;
      }
      let domLayer = new UrlTemplateImageryProvider({
        url,
        maximumLevel: 18, // rectangle: this.Rectangle.fromDegrees(112.93940, 112.94332, 23.04546, 23.05264) // 增加限制加载范围，可减少错误请求
        rectangle: {
          west: (112.9394 / 180) * Math.PI,
          east: (112.94332 / 180) * Math.PI,
          south: (23.04546 / 180) * Math.PI,
          north: (23.05264 / 180) * Math.PI,
        },
      });
      let domLayer2 = this.viewer.imageryLayers.addImageryProvider(domLayer);
      this.store[name] = domLayer2;
    },
    // 加载矢量图层
    toggleTubeJson(id, name) {
      let viewer = this.viewer;
      console.log('addTubeJson', id);
      // let Cesium = this.Cesium; 
      this.$post('/gisdataFileRoute/getAirline', {id}).then(res => {
        if (res.code != 20000) {
          return
        };
        let data = JSON.parse(res.param.jsonBody);
        console.log(data);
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
          };
          let pointList = [];
          data.features.forEach(item => {
            pointList.push(item.geometry.coordinates)
          })
          this.addPoint(id, pointList, imgUrl)
        };
        // 矢量类型为线
        if (type == "MultiLineString") {
          console.log('///');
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
      })
    },
    addPoint(id, pointList, imgUrl) {
      let viewer = this.viewer;
      let entitiesList = [];
      for (let i = 0; i < pointList.length; i ++) {
        let point = viewer.entities.add({
          position: new Cartesian3.fromDegrees(
            pointList[i][0],
            pointList[i][1],
            1
          ),
          billboard: {
            image: imgUrl,
            scale: 1,
            pixelOffset: new Cartesian2(0, 0),
            scaleByDistance: new NearFarScalar(1000, 1, 10000, .8)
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
      let viewer = this.viewer;
      let path = viewer.entities.add({
        polyline: {
          positions: Cartesian3.fromDegreesArrayHeights(pointList),
          width: 2,
          material: Color.fromRgba(0xfff1ff11),
          // eyeOffset: new Cartesian3(0, 0, 0), //3D偏移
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
      let viewer = this.viewer, Cartographic = this.Cartographic;
      let cartPoints = [];
      entitiesList.forEach(item => {
        let cart3Point = item.position._value;
        let cartPoint = Cartographic.fromCartesian(cart3Point);
        cartPoints.push(cartPoint);
      });
      // console.log('cartPoint', cartPoints);
      if (this.haveTerrain) {
        // 地形加载，刷新高度
        sampleTerrainMostDetailed( this.terrainProvider, cartPoints).then( (updatedCartographics) => {
          let newPositions = [];
          for (let i = 0; i < updatedCartographics.length; i++) {
            let cartographic = updatedCartographics[i];
            // console.log(cartographic);
            let cart3Point = Cartesian3.fromRadians(
              cartographic.longitude,
              cartographic.latitude,
              cartographic.height);
            newPositions.push(cart3Point);
          };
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
    //删除图层
    delentities(id,type) {
      // console.log(id, type);
      let viewer = this.viewer;
      if(type==0) {
        if(this.store[id]){
          viewer.imageryLayers.remove(this.store[id])
          this.store[id]=null
        }
      }
      else if (type == 1) {
        this.haveTerrain = false;
        let terrainProvider = new EllipsoidTerrainProvider({});
        viewer.scene.terrainProvider = terrainProvider;
        this.terrainProvider = null;
        for (let key in this.tubeList) {
          let entitiesList = this.tubeList[key];
          if (entitiesList[0].billboard) {
            this.refreshPoint(entitiesList)
          }
        };
        terrainProvider.readyPromise.then(res => {
          console.log('init terrainProvider', res);
        })
      }
      else if(type == 2) {
          if(this.stores[id]){
            this.stores[id] = this.stores[id] && this.stores[id].destroy();
            console.log(viewer);
          this.stores[id]=null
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
      console.log('removeTubeEntities', id, this.tubeList);
      this.tubeList[id].forEach(item => {
        this.viewer.entities.remove(item);
      })
      this.tubeList[id] = null;
    },
    // 定位至经纬度坐标
    flyToPosition(position, duration) {
      console.log(position);
      this.viewer.camera.flyTo({
        destination: this.Cartesian3.fromDegrees(position[0], position[1], position[2]), //摄像机的最终位置
        duration: duration,
      })
    },
    // 定位至图层管理相关实体
    flyToLayerEntity(id, duration, type) {
      let viewer = this.viewer;
      if (type == 3) {
        this.flyToEntity(this.stores[id].markerList, duration || 2)
        viewer.trackedEntity = this.stores[id].aircraft;
      }
      else if (type == 4) {
        viewer.flyTo(this.tubeList[id])
      }
      else {
        this.flyToEntity(this.stores[id], duration || 2)
      }
    },
  },
  beforeDestroy() {
    console.log("earth: destroy");
    this.viewer.imageryLayers.remove(this.backMap);
    this.viewer = undefined;
  },
};
</script>
<style lang="scss">
#cesiumContainer {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
}
</style>
