<template>
  <div id="mapContainer"></div>
</template>
<script>
import L from "leaflet";
import banFlyData from "../../air-plan/components/json/banFly.json"
export default {
  name: "maplayer",
  data() {
    return {
      layerGroup: L.layerGroup(),
      planList: [],
      editPolygon: null,
      MapConfig: {
        defaultSrc: 1,
        defaultType: "street",
        mapList: [
          {
            name: "谷歌地图",
            street:
              "http://mt{s}.google.cn/maps/vt/lyrs=m&v=w2.114&gl=cn&x={x}&y={y}&z={z}&s=Galil",
            satellite:
              "http://mt{s}.google.cn/maps/vt/lyrs=y&v=w2.114&gl=cn&x={x}&y={y}&z={z}&s=Galil",
            subdomains: ["0", "1", "2", "3"],
          },
          {
            name: "高德地图",
            street:
              "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
            satellite:
              "http://webst0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=6&x={x}&y={y}&z={z}",
            subdomains: ["1", "2", "3", "4"],
          },
        ],
      },
      //无人机信息
      drone: {
        id: 0, //id
        name: "", //型号中文名
        model: "", //型号英文名
        speed: 15, //最大速度
        flightTime: 15,
        focalLength: 3.7, //焦距
        sensorWidth: 6.4, //传感器宽度
        sensorHeight: 4.8, //传感器高度
        pixelSizeWidth: 1.6, //像素点宽度
      },
      //航线参数
      routeOverlap: 70, //航向重叠度
      sideOverlap: 60, //旁向重叠度
      altitude: 115, //航线高度
      routePointNumber: 0, //航线节点数
      startPoint: 1, //航线起点
      direction: 0, //航线方向
      baseLineHeight: 0, //航线基准面高度
      planMode: 0,
      Newposition: null,
      pointList: null,
      tiltAngle: -45,
      count: 0
    };
  },
  props: {
    nestPositon: Array,
    postDatasL: Object,
    drones: Object,
    curPlanMode: Number,
  },
  methods: {
    initMap() {
      // 
      // console.log(document.getElementById("mapContainer"));
      // if (document.querySelector("#mapContainer").children.length > 0) {
        
      //   return;
      // }
      if (!document.getElementById("mapContainer")) {
        if (this.count > 99) {
          return;
        }
        this.count += 1;
        console.log("reinit leaflet...");
        setTimeout(() => {
          this.initMap();
        }, 400);
        return;
      }
      let position = JSON.parse(sessionStorage.getItem("nestPosition"));
      this.Newposition = this.wgs84togcj02(position[1], position[0]);
      let defaultMap = this.MapConfig.mapList[this.MapConfig.defaultSrc];
      let tileLayer = L.tileLayer(defaultMap[this.MapConfig.defaultType], {
        subdomains: defaultMap.subdomains,
      });
      let map = L.map("mapContainer", {
        center: [this.Newposition[0], this.Newposition[1]],
        zoom: 12,
        attributionControl: false,
        zoomControl: false,
        worldCopyJump: true,
        trackResize: false,
        layers: tileLayer,
        maxZoom: 14
      });
      // return;
      this.map = map;
      this.map._onResize();
      this.addpoint(this.Newposition);
      this.tileLayer = tileLayer;
      this.toggleBanFly();
      let that = this;
      setTimeout(() => {
        that.newPolygon();
        that.newRoute();
      }, 100);
      setTimeout(() => {
        that.refreshRoute();
      }, 800);

      setTimeout(() => {
        function zeroFill(num, len, radix) {
            var str = num.toString(radix || 10);
            while (str.length < len) {
                str = "0" + str;
            }
            return str;
        }
        L.TileLayer.Tianjin = L.TileLayer.extend({
            getTileUrl: function(coordinate) {
                // console.log("coords:", coordinate);
                var x = 'C' + zeroFill(coordinate.x, 8, 16);
                var y = 'R' + zeroFill(coordinate.y, 8, 16);
                var z = 'L' + zeroFill(coordinate.z, 2, 10);
                return `http://localhost:8003/tilesets/TjTile/${z}/${y}/${x}.png`; // 对应的地址，zxy参数不变
            }
        });
        L.tileLayer.tianjin = function() {
            return new L.TileLayer.Tianjin();
        }
        L.tileLayer.tianjin().addTo(map);
      }, 5000);
    },
    // 限飞区数据
    toggleBanFly(){
      let Cesium = this.Cesium
      let resData = banFlyData
      const resMap = new Map();
      let res = resData.filter(
        list => !resMap.has(list.name) && resMap.set(list.name, 1)
      );
      if(res.length > 0){
        res.forEach((item, index)=>{
          if(item.sub_areas && item.sub_areas.length){
            item.sub_areas.forEach((subItem, subIndex)=>{
              if(subItem.polygon_points && subItem.polygon_points[0].length){
                // 把数据改成leafLet可以传染的格式
                let points = []
                subItem.polygon_points[0].forEach((point)=>{
                  points.push(point.reverse())
                })
                // 添加线
                L.polyline(points, {
                  id: `${index}_${subIndex}`, //通过id可快速找到layer
                  color: subItem.color,
                  fill: true,
                  fillColor: subItem.color,
                  fillOpacity: 0.3,
                }).addTo(this.map);
              }
            })
          }
          if(item.polygon_points && item.polygon_points[0].length){
            // 把数据改成leafLet可以传染的格式
            let points = []
            item.polygon_points[0].forEach((point)=>{
              points.push(point.reverse())
            })
            // 添加线
            L.polyline(points, {
              color: item.color,
              fill: true,
              fillColor: item.color,
              fillOpacity: 0.3,
            }).addTo(this.map);
          }
        })
      }  
    },
    EiditMap(pointList) {
      if (document.querySelector("#mapContainer").children.length > 0) return;
      let position = JSON.parse(sessionStorage.getItem("nestPosition"));
      this.Newposition = [position[1], position[0]];
      let defaultMap = this.MapConfig.mapList[this.MapConfig.defaultSrc];
      let tileLayer = L.tileLayer(defaultMap[this.MapConfig.defaultType], {
        subdomains: defaultMap.subdomains,
      });
      let map = L.map("mapContainer", {
        center: [this.Newposition[0], this.Newposition[1]],
        zoom: 12,
        attributionControl: false,
        zoomControl: false,
        worldCopyJump: true,
        layers: tileLayer,
      });
      this.map = map;
      // this.map._onResize();
      this.addpoint(this.Newposition);
      this.tileLayer = tileLayer;

      let that = this;
      setTimeout(() => {
        that.newPolygon();
        that.newRoute();
      }, 100);
      // setTimeout(() => {
      //    that.refreshRoute(this.pointList)
      // }, 500);
    },
    newRoute() {
      //航线方向
      let angle = this.direction;
      //旁向距离 航向距离
      let sideGap = this.getTrackSpacing();
      let routeGap = this.getAirPointSpacing();
      let potList = this.getPolygonPointList();
      if (!potList) {
        return;
      }
      // //更新航线节点序列
      this.routePointList = this.calcRoute(
        potList,
        angle,
        sideGap,
        routeGap
      );
      // console.log("-------------------", potList,
      //   angle,
      //   sideGap,
      //   routeGap, this.routePointList);
      // if(this.pointList!=null){
      //   this.routePointList = this.calcRoute(
      //     this.getPolygonPointList(),
      //     angle,
      //     sideGap,
      //     routeGap
      //   );
      // }
      // else{
      //   this.routePointList = this.calcRoute(
      //     this.pointList,
      //     angle,
      //     sideGap,
      //     routeGap
      //   );
      // }
      //绘制航线
      this.route = L.polyline(this.routePointList, {
        color: this.$store.state.themes == 'blue' ? "#1CC1FF" : "#10FFF2",
        weight: 4,
      }).addTo(this.map);
      //绘制航线起点
      let startPointIcon = L.divIcon({ className: "startPoint" });
      this.routeStartPoint = L.marker(this.routePointList[0], {
        icon: startPointIcon,
        draggable: false,
        keyboard: false,
      }).addTo(this.map);
      this.length = this.getLength();
      this.$emit("length", this.length);
    },

    calcRoute(polygonPointList, angle, sideGap, routeGap) {
      let { deltaLat, deltaLng } = this.transMeterToDegree(
        sideGap,
        routeGap,
        polygonPointList
      );
      //倾斜摄影模式
      let planMode = this.planMode,
        latOffset = 0,
        lngOffset = 0;
      if (planMode > 1) {
        if (planMode > 3) {
          angle -= 90;
        }
        let offset = this.getOffset(polygonPointList[0], angle, planMode);
        latOffset = offset.latOffset;
        lngOffset = offset.lngOffset;
      }
      //多边形旋转angle度
      polygonPointList = this.rotatePointList(polygonPointList, angle);

      //查找多边形的纬度的最大最小值
      let maxLat = polygonPointList[0].lat,
        minLat = polygonPointList[0].lat;
      for (let i = 1; i < polygonPointList.length; i++) {
        if (polygonPointList[i].lat > maxLat) maxLat = polygonPointList[i].lat;
        if (polygonPointList[i].lat < minLat) minLat = polygonPointList[i].lat;
      }

      //获取第一条航线的纬度
      // let currentLat = (minLat + deltaLat > maxLat) ? (minLat+maxLat)/2 : minLat+deltaLat;
      let currentLat = minLat + ((maxLat - minLat) % deltaLat) / 2;
      let routePointList = []; //航线结果数组
      let isLeftToRight = false; //平行航线方向

      //遍历以delta密度分布的所有平行航线，求出与多边形的交点
      while (currentLat < maxLat) {
        //
        let minLng = 200,
          maxLng = -200;
        //遍历所有的多边形节点
        for (let i = 0; i < polygonPointList.length; i++) {
          let j = i + 1 === polygonPointList.length ? 0 : i + 1;
          if (
            (polygonPointList[i].lat > currentLat &&
              polygonPointList[j].lat < currentLat) ||
            (polygonPointList[i].lat < currentLat &&
              polygonPointList[j].lat > currentLat)
          ) {
            //i和j的连线与当前平行航线存在交点
            //                            b .
            //                             /|
            //                           /  |
            //                    c    /    |
            //       --------------- .----------------  currentLat
            //                     / |      |
            //                   /   |      |
            //                 /_____|______|
            //              a `
            //
            //              c.lat - a.lat       b.lat - a.lat
            //             ———————————————  =  ———————————————
            //              c.lng - a.lng       b.lng - a.lng
            //
            //              c.lng = a.lng + (c.lat - a.lat) * (b.lng - a.lng) / (b.lat - a.lat)
            //              c.lat = currentLat

            let a = [polygonPointList[i].lat, polygonPointList[i].lng];
            let b = [polygonPointList[j].lat, polygonPointList[j].lng];
            let cLat = currentLat;
            let thisLng = a[1] + ((cLat - a[0]) * (b[1] - a[1])) / (b[0] - a[0]);

            //凹多边形存在多个交点  取最大最小的两个
            if (thisLng > maxLng) maxLng = thisLng;
            if (thisLng < minLng) minLng = thisLng;
          }
        }
        //根据航线方向把两个交点push进结果数组
        //if(minLng+deltaLng <= maxLng-deltaLng) {
        deltaLng = 0;
        if (isLeftToRight) {
          routePointList.push({ lat: currentLat, lng: minLng + deltaLng });
          routePointList.push({ lat: currentLat, lng: maxLng - deltaLng });
        } else {
          routePointList.push({ lat: currentLat, lng: maxLng - deltaLng });
          routePointList.push({ lat: currentLat, lng: minLng + deltaLng });
        }
        // } else {
        //   routePointList.push({lat:currentLat,lng:(minLng+maxLng)/2});
        // }
        isLeftToRight = !isLeftToRight;
        //currentLat = MyRoute.getNextLatLine(currentLat, delta);
        currentLat += deltaLat;
      }

      //把航线旋转-angle度进行还原
      return this.rotatePointList(routePointList, -1 * angle).map((p) => ({
        lat: p.lat + latOffset,
        lng: p.lng + lngOffset,
      }));
    },
    transMeterToDegree(sideGap, routeGap, pointList) {
      let minIndex = 0;
      for (let i = 1, len = pointList.length; i < len; i++) {
        if (pointList[i].lat < pointList[minIndex].lat) {
          minIndex = i;
        }
      }

      let toEPSG3857 = L.CRS.EPSG3857.project(pointList[minIndex]);
      let fromEPSG3857 = L.CRS.EPSG3857.unproject({
        x: toEPSG3857.x + routeGap,
        y: toEPSG3857.y + sideGap,
      });

      return {
        deltaLat: fromEPSG3857.lat - pointList[minIndex].lat,
        deltaLng: fromEPSG3857.lng - pointList[minIndex].lng,
      };
    },
    rotatePointList(pointList, angle) {
      //度数转弧度
      let arc = (angle * Math.PI) / 180;
      //以经纬度[0,0]处作为原点进行旋转
      return pointList.map((item) => ({
        lat: item.lat * Math.cos(arc) + item.lng * Math.sin(arc),
        lng: item.lng * Math.cos(arc) - item.lat * Math.sin(arc),
      }));
    },
    addpoint(Newposition) {
      let latlng = Newposition;

      if (this.locationMarker) {
        this.locationMarker.setLatLng(latlng);
      } else {
        let positionMarkerIcon = L.divIcon({ className: "positionMarker" });
        this.locationMarker = L.marker(latlng, {
          icon: positionMarkerIcon,
          draggable: false,
          keyboard: false,
        }).addTo(this.map);
        this.map.panTo(latlng);
      }
    },
    refreshRoute(pointList) {
      //航线方向
      let angle = this.direction;
      //旁向距离 航向距离
      let sideGap = this.getTrackSpacing();
      let routeGap = this.getAirPointSpacing();
      let potList = this.getPolygonPointList();
      if (!potList) {
        // console.log("-------------------", potList);
        return;
      }
      //更新航线节点序列
      this.routePointList = this.calcRoute(
        potList,
        angle,
        sideGap,
        routeGap
      );
      //更新航线
      this.route.setLatLngs(this.routePointList);

      if (this.routeStartPoint) {
        this.routeStartPoint.setLatLng(this.routePointList[0]);
      } else {
        //绘制航线起点
        let startPointIcon = L.divIcon({ className: "startPoint" });
        this.routeStartPoint = L.marker(this.routePointList[0], {
          icon: startPointIcon,
          draggable: false,
          keyboard: false,
        }).addTo(this.map);
      }

      this.area = this.getArea();
      this.$emit("area", this.area);
      this.length = this.getLength();
      this.$emit("length", this.length);
    },
    newMoveMarker() {
      let centerPoint = this.editPolygon.getCenter();
      console.log(centerPoint);
      let moveMarkerIcon = L.divIcon({ className: "moveMarker" });
      this.moveMarker = L.marker(centerPoint, {
        icon: moveMarkerIcon,
        draggable: true,
        keyboard: false,
      })
        .addTo(this.map)
        .on("dragstart", this.moveEditAreaStart)
        .on("drag", this.moveEditArea)
        .on("dragend", this.handleOnPushPlan);
    },
    newEditPoint(pointList) {
      let editPointList = [];
      let evenPoint = L.divIcon({ className: "editAreaPoint" });
      let oddPoint = L.divIcon({ className: "editAreaPoint oddPoint" });

      for (let i = 0; i < pointList.length; i++) {
        editPointList[i] = L.marker(pointList[i], {
          icon: i % 2 ? oddPoint : evenPoint,
          draggable: true,
          keyboard: false,
        })
          .addTo(this.map)
          .on("drag", this.handleOnDragPoint)
          .on("dragstart", this.handleOnDragStart)
          .on("dragend", this.handleOnDragEnd)
          .on("click", this.transOddEven);
      }
      this.editPointList = editPointList;
    },
    handleOnPushPlan() {
      let newPlanList = this.planList;
    },
    getPlan() {
      let name = this.planInfo.planName || "未命名任务",
        drone = this.getDrone(),
        missionType = this.planMode,
        isBigMission = this.isMultiplyPlan(),
        altitude = this.routeProps.altitude,
        speed = 15,
        flyAngle = this.routeProps.direction,
        resolutionRatio = this.routeProps.getResolutionRateByAltitude(),
        sideOverlap = this.routeProps.sideOverlap,
        routeOverlap = this.routeProps.routeOverlap,
        blockDirection = this.blockProps.blockDirection,
        blockFlightTime = this.blockProps.blockFlightTime,
        fineAdjust = this.blockProps.fineAdjust,
        area = this.flightArea
          .getPolygonPointList()
          .map((lnglat) => {
            let point = L.CRS.EPSG3857.project(lnglat);
            return point.x + " " + point.y;
          })
          .join(",");

      let missionBatchList = [];
      if (isBigMission) {
        for (let i = 0; i < this.flightBlocks.blockList.length; i++) {
          let block = this.flightBlocks.blockList[i];
          if (block.length) {
            let area = block.map((point) => point.x + " " + point.y).join(",");
            missionBatchList.push(area);
          }
        }
      }

      return {
        name,
        drone,
        missionType,
        isBigMission,
        altitude,
        speed,
        flyAngle,
        resolutionRatio,
        sideOverlap,
        routeOverlap,
        blockDirection,
        blockFlightTime,
        fineAdjust,
        area,
        missionBatchList,
      };
    },
    //初始化任务
    newPlan(pointList) {
      this.flightArea = new PlanPolygon(
        this.map,
        this.flightAreaCallback,
        this.handleOnPushPlan
      );
      this.flightRoute = new PlanRoute(
        this.map,
        this.planInfo,
        this.routeProps,
        this.flightArea,
        this.flightRouteCallback
      );

      this.flightArea.newPolygon(pointList);
      this.flightRoute.newRoute();
    },
    wgs84togcj02(lng, lat) {
      var x_PI = (3.14159265358979324 * 3000.0) / 180.0;
      var PI = 3.1415926535897932384626;
      var a = 6378245.0;
      var ee = 0.00669342162296594323;
      var dlat = this.transformlat(lng - 105.0, lat - 35.0, -388.0);
      var dlng = this.transformlng(lng - 105.0, lat - 35.0, 165.0);
      var radlat = (lat / 180.0) * PI;
      var magic = Math.sin(radlat);
      magic = 1 - ee * magic * magic;
      var sqrtmagic = Math.sqrt(magic);
      dlat = (dlat * 180.0) / (((a * (1 - ee)) / (magic * sqrtmagic)) * PI);
      dlng = (dlng * 180.0) / ((a / sqrtmagic) * Math.cos(radlat) * PI);
      var mglat = lat + dlat;
      var mglng = lng + dlng;
      return [mglng, mglat];
    },
    gcj02towgs84(lng, lat) {
      var x_PI = (3.14159265358979324 * 3000.0) / 180.0;
      var PI = 3.1415926535897932384626;
      var a = 6378245.0;
      var ee = 0.00669342162296594323;
      var dlat = this.transformlat(lng - 105.0, lat - 35.0, -100);
      var dlng = this.transformlng(lng - 105.0, lat - 35.0, 300);
      var radlat = (lat / 180.0) * PI;
      var magic = Math.sin(radlat);
      magic = 1 - ee * magic * magic;
      var sqrtmagic = Math.sqrt(magic);
      dlat = (dlat * 180.0) / (((a * (1 - ee)) / (magic * sqrtmagic)) * PI);
      dlng = (dlng * 180.0) / ((a / sqrtmagic) * Math.cos(radlat) * PI);
      let point = {
        lat: lat  - dlat,
        lng: lng  - dlng
      };
      return point;
    },
    transformlat(lng, lat, offset) {
      var x_PI = (3.14159265358979324 * 3000.0) / 180.0;
      var PI = 3.1415926535897932384626;
      var a = 6378245.0;
      var ee = 0.00669342162296594323;
      var ret =
        offset +
        2.0 * lng +
        3.0 * lat +
        0.2 * lat * lat +
        0.1 * lng * lat +
        0.2 * Math.sqrt(Math.abs(lng));
      ret +=
        ((20.0 * Math.sin(6.0 * lng * PI) + 20.0 * Math.sin(2.0 * lng * PI)) *
          2.0) /
        3.0;
      ret +=
        ((20.0 * Math.sin(lat * PI) + 40.0 * Math.sin((lat / 3.0) * PI)) *
          2.0) /
        3.0;
      ret +=
        ((160.0 * Math.sin((lat / 12.0) * PI) +
          320 * Math.sin((lat * PI) / 30.0)) *
          2.0) /
        3.0;
      return ret;
    },
    transformlng(lng, lat, offset) {
      var x_PI = (3.14159265358979324 * 3000.0) / 180.0;
      var PI = 3.1415926535897932384626;
      var a = 6378245.0;
      var ee = 0.00669342162296594323;
      var lat = +lat;
      var lng = +lng;
      var ret =
        offset +
        lng +
        2.0 * lat +
        0.1 * lng * lng +
        0.1 * lng * lat +
        0.1 * Math.sqrt(Math.abs(lng));
      ret +=
        ((20.0 * Math.sin(6.0 * lng * PI) + 20.0 * Math.sin(2.0 * lng * PI)) *
          2.0) /
        3.0;
      ret +=
        ((20.0 * Math.sin(lng * PI) + 40.0 * Math.sin((lng / 3.0) * PI)) *
          2.0) /
        3.0;
      ret +=
        ((150.0 * Math.sin((lng / 12.0) * PI) +
          300.0 * Math.sin((lng / 30.0) * PI)) *
          2.0) /
        3.0;
      return ret;
    },
    newPolygon(pointList) {
      let initEditPointList = [];
      if (this.pointList != null) {
        for (
          let i = 0, len = this.pointList.length, j = len - 1;
          i < len;
          j = i, i++
        ) {
          initEditPointList.push(this.pointList[j]);
          initEditPointList.push({
            lng: (this.pointList[j].lng + this.pointList[i].lng) / 2,
            lat: (this.pointList[j].lat + this.pointList[i].lat) / 2,
          });
        }
      } else {
        let centerPoint = {
          lat: this.Newposition[0],
          lng: this.Newposition[1],
        };
        initEditPointList = [
          [centerPoint.lat - 0.003, centerPoint.lng - 0.003], //real1
          [centerPoint.lat, centerPoint.lng - 0.003], //virtual1
          [centerPoint.lat + 0.003, centerPoint.lng - 0.003], //real2
          [centerPoint.lat + 0.003, centerPoint.lng], //virtual2
          [centerPoint.lat + 0.003, centerPoint.lng + 0.003], //real3
          [centerPoint.lat, centerPoint.lng + 0.003], //virtual3
          [centerPoint.lat - 0.003, centerPoint.lng + 0.003], //real4
          [centerPoint.lat - 0.003, centerPoint.lng],
        ]; //virtual4
        this.map.setView(centerPoint, 15);
      }

      this.editPolygon = L.polygon(initEditPointList, {
        color: "#3498db",
      }).addTo(this.map);
      //新建移动点 编辑点数组
      this.newMoveMarker();
      this.newEditPoint(initEditPointList);
      this.map.fitBounds(this.getBounds());
      this.area = this.getArea();
      this.$emit("area", this.area);
    },

    //移除多边形， 多边形编辑点， 多边形移动点
    remove() {
      this.editPolygon.remove();
      this.editPolygon = null;

      this.editPointList.map((item) => {
        item.remove();
        return 0;
      });
      this.editPointList = [];

      this.moveMarker.remove();
      this.moveMarker = null;
    },
    getLength() {
      let pointList = this.route.getLatLngs();
      // pointList.forEach((item) => {
      //   item = this.gcj02towgs84(item[1], item[0]);
      // });
      // console.log(pointList,'changdudu');
      let length = 0;
      for (let i = 0, len = pointList.length; i < len - 1; i++) {
        length += L.CRS.EPSG3857.distance(pointList[i], pointList[i + 1]);
      }
      return length.toFixed(3);
    },
    //多边形开始移动
    moveEditAreaStart() {
      //开始移动时，记录下原始的编辑点坐标数组 多边形的坐标数组
      this.oldEditPointList = this.editPointList.map((item) =>
        item.getLatLng()
      );
      this.area = this.getArea();
      console.log(this.area);
      this.$emit("area", this.area);
      this.oldPolygonPointList = this.editPolygon.getLatLngs()[0];
    },
    //多边形移动过程中
    moveEditArea(e) {
      //计算当前位置和原始位置的坐标差
      let latOffset = e.latlng.lat - e.oldLatLng.lat;
      let lngOffset = e.latlng.lng - e.oldLatLng.lng;

      //更新多边形位置
      let newPolygonPointList = this.oldPolygonPointList.map((item) => {
        return [item.lat + latOffset, item.lng + lngOffset];
      });
      this.editPolygon.setLatLngs(newPolygonPointList);

      //更新编辑点位置
      this.editPointList.map((item, index) => {
        let oldPosition = this.oldEditPointList[index];
        item.setLatLng([
          oldPosition.lat + latOffset,
          oldPosition.lng + lngOffset,
        ]);
        return 0;
      });
      this.refreshRoute();
    },

    refreshMoveMarker() {
      this.area = this.getArea();
      // console.log(this.area);
      this.$emit("area", this.area);
      this.moveMarker.setLatLng(this.editPolygon.getCenter());
      this.refreshRoute();
    },

    //开始拖动点
    handleOnDragStart(e) {
      this.area = this.getArea();
      // console.log(this.area);
      this.$emit("area", this.area);
      this.oldEditPointLatlng = e.target._latlng;
    },
    //拖动过程中
    handleOnDragPoint(e) {
      let index = this.findPointIndex(e.latlng);
      let newPosition = e.latlng;
      let newPolygon = this.editPolygon.getLatLngs()[0];
      newPolygon[index] = newPosition;
      if (index % 2) {
        //oddPoint
        //奇数点 添加拖动结束动作监听
        //this.editPointList[index].once('dragend', this.transOddToEven);  //转移到dragend时判断触发
      } else {
        //evenPoint
        //更新相邻奇数点的位置
        let prevOddIndex =
          index - 1 < 0 ? this.editPointList.length - 1 : index - 1;
        let nextOddIndex = index + 1; //最大的index必为奇数，偶数index+1必然不会超过最大index
        //更新并获取编辑点坐标
        newPolygon[prevOddIndex] = this.refreshOddPoint(prevOddIndex);
        newPolygon[nextOddIndex] = this.refreshOddPoint(nextOddIndex);
      }
      this.editPolygon.setLatLngs(newPolygon);
      //更新移动点坐标
      this.refreshRoute();
      this.refreshMoveMarker();
    },
    //拖动结束
    handleOnDragEnd(e) {
      let index = this.findPointIndex(e.target._latlng);
      //判断是否自相交 若相交则还原到dragstart时记录下的位置
      if (
        this.isSelfIntersection(
          this.editPolygon
            .getLatLngs()[0]
            .filter((item, i) => !(i % 2) || i === index),
          index
        )
      ) {
        let newPolygon = this.editPolygon.getLatLngs()[0];
        newPolygon[index] = this.oldEditPointLatlng;
        this.editPolygon.setLatLngs(newPolygon);
        this.editPointList[index].setLatLng(this.oldEditPointLatlng);
        //如果是偶数点，还需还原相邻的奇数点
        if (!(index % 2)) {
          //更新相邻奇数点的位置
          let prevOddIndex =
            index - 1 < 0 ? this.editPointList.length - 1 : index - 1;
          let nextOddIndex = index + 1; //最大的index必为奇数，偶数index+1必然不会超过最大index
          //更新并获取编辑点坐标
          newPolygon[prevOddIndex] = this.refreshOddPoint(prevOddIndex);
          newPolygon[nextOddIndex] = this.refreshOddPoint(nextOddIndex);
          this.editPolygon.setLatLngs(newPolygon);
        }
        //更新移动点坐标
        this.refreshMoveMarker();

        this.refreshRoute();
      }
      //多边形没有自相交，若为奇数点，则转换成偶数点
      if (index % 2) this.transOddToEven(index);
      this.handleOnPushPlan();
      this.refreshRoute();
    },

    findPointIndex(latlng) {
      let pointList = this.editPointList;
      for (let i = 0; i < pointList.length; i++) {
        if (pointList[i].getLatLng() === latlng) {
          return i;
        }
      }
      return -1;
    },

    //判断多边形是否自相交
    //通过遍历移动后的编辑点，与相邻两点形成的线段是否与其他线段相交
    //判断线段是否相交的算法来自 http://http://dec3.jlu.edu.cn/webcourse/t000096/graphics/chapter5/01_1.html
    isSelfIntersection(pointList, index) {
      index = Math.round(index / 2);

      let len = pointList.length;
      let prevIndex = index - 1 < 0 ? len - 1 : index - 1;
      let nextIndex = index + 1 === len ? 0 : index + 1;
      let flag = false;
      for (let i = 0; i < len; i++) {
        if (i === prevIndex || i === index) continue;
        let j = (i + 1) % len;

        if (j !== prevIndex) {
          flag =
            flag ||
            this.isIntersection(
              pointList[i],
              pointList[j],
              pointList[prevIndex],
              pointList[index]
            );
        }
        if (i !== nextIndex) {
          flag =
            flag ||
            this.isIntersection(
              pointList[i],
              pointList[j],
              pointList[index],
              pointList[nextIndex]
            );
        }

        if (flag) break;
      }

      return flag;
    },

    determinant(v1, v2, v3, v4) {
      //行列式
      return v1 * v4 - v2 * v3;
    },

    isIntersection(a, b, c, d) {
      // a = L.CRS.EPSG3857.project(a);
      // b = L.CRS.EPSG3857.project(b);
      // c = L.CRS.EPSG3857.project(c);
      // d = L.CRS.EPSG3857.project(d);

      // let delta = this.determinant(b.x-a.x, c.x-d.x, b.y-a.y, c.y-d.y);
      let delta = this.determinant(
        b.lng - a.lng,
        c.lng - d.lng,
        b.lat - a.lat,
        c.lat - d.lat
      );
      //使用经纬度计算，几乎不存在这种情况，暂时屏蔽
      // if(delta<=(1e-6) && delta>=-(1e-6)){  // delta=0，表示两线段重合或平行
      //   return false;
      // }
      // let namenda = Number(this.determinant(c.x-a.x, c.x-d.x, c.y-a.y, c.y-d.y) / delta);
      let namenda = Number(
        this.determinant(
          c.lng - a.lng,
          c.lng - d.lng,
          c.lat - a.lat,
          c.lat - d.lat
        ) / delta
      );
      if (namenda > 1 || namenda < 0) {
        return false;
      }
      // let miu = this.determinant(b.x-a.x, c.x-a.x, b.y-a.y, c.y-a.y) / delta;
      let miu =
        this.determinant(
          b.lng - a.lng,
          c.lng - a.lng,
          b.lat - a.lat,
          c.lat - a.lat
        ) / delta;
      if (miu > 1 || miu < 0) {
        return false;
      }
      return true;
    },

    //奇偶转换
    transOddEven(e) {
      console.log(this);
      let index = this.findPointIndex(e.target._latlng);

      if (index % 2) {
        //oddPoint - trans Odd to Even
        this.transOddToEven(index);
      } else {
        //evenPoint - trans Even to Odd
        this.transEvenToOdd(index);
      }
    },
    //奇数点转换为偶数点
    transOddToEven(index) {
      let editPoint = this.editPointList[index];
      //过滤去掉oddPoint类 使该点变成半透明
      editPoint._icon.className = editPoint._icon.className
        .split(" ")
        .filter((item) => item !== "oddPoint")
        .join(" ");
      //在该点前后增加奇数点
      this.insetOddPointAround(index);
    },

    //偶数点转换为奇数点， 同时去除相邻的两奇数点
    //            0-----O-----0
    //            | \         |
    //            |  \        |
    //            |   \       |
    //    del———— O     0     O
    //            |     ↑ \   |
    //            |     ↑  \  |
    //            |     ↑   \ |
    //    del———— 0-----O-----0
    transEvenToOdd(index) {
      let editPointList = this.editPointList;

      //当前为三角形直接返回
      if (editPointList.length === 6) return;

      //从this.editPointList和this.editPolygon中去除相邻的奇数点
      let newEditPointList = [];
      let polygonPointList = [];
      let originIndex = 0,
        newIndex = 0;

      if (index === 0) {
        //转换的为第一个点
        //移除前两个点
        editPointList[0].remove();
        editPointList[1].remove();

        //从originIndex=2开始，重新构建坐标数组和编辑点数组
        originIndex = 2;
        while (editPointList[originIndex]) {
          polygonPointList[newIndex] = editPointList[originIndex].getLatLng();
          newEditPointList[newIndex++] = editPointList[originIndex++];
        }
        //计算最后一个奇数点的坐标
        let firstEvenPointPosition = newEditPointList[0].getLatLng();
        let lastEvenPointPosition = newEditPointList[newIndex - 2].getLatLng();
        let newPosition = [
          (firstEvenPointPosition.lat + lastEvenPointPosition.lat) / 2,
          (firstEvenPointPosition.lng + lastEvenPointPosition.lng) / 2,
        ];

        newEditPointList[newIndex - 1].setLatLng(newPosition);
        polygonPointList[newIndex - 1] = newPosition;
      } else {
        //转换的为中间的点
        while (editPointList[originIndex]) {
          if (originIndex === index) {
            //找到待转换的点
            //移除该点及下一个点
            editPointList[index].remove();
            editPointList[index + 1].remove();
            //计算并更新上一个点的坐标
            let prevEvenPointPosition = editPointList[index - 2].getLatLng();
            let nextEvenPointPosition = editPointList[
              index + 2 === editPointList.length ? 0 : index + 2
            ].getLatLng();
            let newPosition = [
              (prevEvenPointPosition.lat + nextEvenPointPosition.lat) / 2,
              (prevEvenPointPosition.lng + nextEvenPointPosition.lng) / 2,
            ];

            newEditPointList[newIndex - 1].setLatLng(newPosition);
            polygonPointList[newIndex - 1] = newPosition;
            originIndex += 2;
          } else {
            polygonPointList[newIndex] = editPointList[originIndex].getLatLng();
            newEditPointList[newIndex++] = editPointList[originIndex++];
          }
        }
      }

      this.editPointList = newEditPointList;
      this.editPolygon.setLatLngs(polygonPointList);
      this.refreshMoveMarker();
    },

    //因相邻偶数点的移动，奇数编辑点的坐标进行相应的移动，并返回新坐标
    refreshOddPoint(index) {
      let nextIndex = index + 1 === this.editPointList.length ? 0 : index + 1;
      let prevIndex = index - 1; //最小的奇数index为1

      let nextPointPosition = this.editPointList[nextIndex].getLatLng();
      let prevPointPosition = this.editPointList[prevIndex].getLatLng();

      let newPosition = [
        (nextPointPosition.lat + prevPointPosition.lat) / 2,
        (nextPointPosition.lng + prevPointPosition.lng) / 2,
      ];

      this.editPointList[index].setLatLng(newPosition);
      return newPosition;
    },

    //在指定index的编辑点前后增加奇数点， index点由奇数点转换为偶数点
    insetOddPointAround(index) {
      let editPointList = this.editPointList;
      //index为奇数点，最小为1，不需检测index-1
      let nextIndex = index + 1 === editPointList.length ? 0 : index + 1;
      let prevIndex = index - 1;
      //获取以index为中心，连续三点的坐标
      let nextPointPosition = editPointList[nextIndex].getLatLng();
      let prevPointPosition = editPointList[prevIndex].getLatLng();
      let thisPointPosition = editPointList[index].getLatLng();
      //计算新增两奇数点的坐标
      let newNextOddPointPosition = [
        (nextPointPosition.lat + thisPointPosition.lat) / 2,
        (nextPointPosition.lng + thisPointPosition.lng) / 2,
      ];
      let newPrevOddPointPosstion = [
        (prevPointPosition.lat + thisPointPosition.lat) / 2,
        (prevPointPosition.lng + thisPointPosition.lng) / 2,
      ];
      //绘制新增两奇数点
      let oddPoint = L.divIcon({ className: "editAreaPoint oddPoint" });
      let newNextOddPoint = L.marker(newNextOddPointPosition, {
        icon: oddPoint,
        draggable: true,
        keyboard: false,
      })
        .addTo(this.map)
        .on("drag", this.handleOnDragPoint)
        .on("dragstart", this.handleOnDragStart)
        .on("dragend", this.handleOnDragEnd)
        .on("click", this.transOddEven);
      let newPrevOddPoint = L.marker(newPrevOddPointPosstion, {
        icon: oddPoint,
        draggable: true,
        keyboard: false,
      })
        .addTo(this.map)
        .on("drag", this.handleOnDragPoint)
        .on("dragstart", this.handleOnDragStart)
        .on("dragend", this.handleOnDragEnd)
        .on("click", this.transOddEven);

      //把新增的两个奇数点添加到this.editPointList和this.editPolygon中
      let newEditPointList = [];
      let polygonPointList = [];
      let originIndex = 0,
        newIndex = 0;

      while (editPointList[originIndex]) {
        if (originIndex === index) {
          //找到插入点
          polygonPointList[newIndex] = newPrevOddPointPosstion;
          newEditPointList[newIndex++] = newPrevOddPoint;
          polygonPointList[newIndex] = editPointList[originIndex].getLatLng();
          newEditPointList[newIndex++] = editPointList[originIndex++];
          polygonPointList[newIndex] = newNextOddPointPosition;
          newEditPointList[newIndex++] = newNextOddPoint;
        } else {
          polygonPointList[newIndex] = editPointList[originIndex].getLatLng();
          newEditPointList[newIndex++] = editPointList[originIndex++];
        }
      }
      this.editPointList = newEditPointList;
      this.editPolygon.setLatLngs(polygonPointList);
    },

    //返回多边形节点数组，过滤奇数点(从0开始)
    getPolygonPointList() {
      if (this.editPolygon) {
        // console.log("this.editPolygon.getLatLngs()[0]: ", this.editPolygon.getLatLngs()[0]);
        return this.editPolygon
          .getLatLngs()[0]
          .filter((item, index) => !(index % 2));
      } else {
        let that = this;
        setTimeout(() => {
          that.getPolygonPointList();
        }, 100);
      }
    },
    setPolygonPointList(pointList) {
      let editPointList = [];
      for (
        let i = 0, len = pointList.length, j = len - 1;
        i < len;
        j = i, i++
      ) {
        editPointList.push(pointList[j]);
        editPointList.push({
          lng: (pointList[j].lng + pointList[i].lng) / 2,
          lat: (pointList[j].lat + pointList[i].lat) / 2,
        });
      }

      this.editPolygon.setLatLngs(editPointList);
      this.editPointList.map((item) => {
        item.remove();
        return 0;
      });
      this.editPointList = [];
      this.newEditPoint(editPointList);

      if (this.moveMarker) {
        this.refreshMoveMarker();
      } else {
        this.newMoveMarker();
      }
    },

    //加载kml多边形
    setPolygonFromKml(polygon) {
      let pointList = polygon.map((point) => {
        // let newLatlng = CoordTransform.wgs84togcj02( Number(point.split(',')[0]), Number(point.split(',')[1]) );
        return { lng: newLatlng[0], lat: newLatlng[1] };
      });
      let editPointList = [];
      for (
        let i = 0, len = pointList.length, j = len - 1;
        i < len;
        j = i, i++
      ) {
        editPointList.push(pointList[j]);
        editPointList.push({
          lng: (pointList[j].lng + pointList[i].lng) / 2,
          lat: (pointList[j].lat + pointList[i].lat) / 2,
        });
      }

      this.editPolygon.setLatLngs(editPointList);
      this.editPointList.map((item) => {
        item.remove();
        return 0;
      });
      this.editPointList = [];
      this.newEditPoint(editPointList);

      this.moveMarker && this.refreshMoveMarker();
      this.map.fitBounds(this.getBounds());
    },

    getBounds() {
      return L.latLngBounds(this.getPolygonPointList());
    },

    //计算并返回多边形面积
    getArea() {
      let pointList = this.getPolygonPointList();
      let area = 0;
      //选取第一个点为o点
      let o = L.CRS.EPSG3857.project(pointList[0]);
      for (let i = 1, len = pointList.length; i < len; i++) {
        if (i + 1 === len) continue;
        let a = L.CRS.EPSG3857.project(pointList[i]);
        let b = L.CRS.EPSG3857.project(pointList[i + 1]);
        area += (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
      }
      return ((0.5 * Math.abs(area)) / 1000000).toFixed(4);
    },

    transTo(location) {
      let oldPosition = this.moveMarker.getLatLng();
      let latOffset = location.lat - oldPosition.lat;
      let lngOffset = location.lng - oldPosition.lng;

      //更新多边形位置
      let oldPolygonPointList = this.editPolygon.getLatLngs()[0];
      let newPolygonPointList = oldPolygonPointList.map((item) => {
        return [item.lat + latOffset, item.lng + lngOffset];
      });
      this.editPolygon.setLatLngs(newPolygonPointList);

      //更新编辑点位置
      this.editPointList.map((item) => {
        let oldPosition = item.getLatLng();
        item.setLatLng([
          oldPosition.lat + latOffset,
          oldPosition.lng + lngOffset,
        ]);
        return 0;
      });

      this.moveMarker.setLatLng({ lng: location.lng, lat: location.lat });
    },

    //进入编辑状态
    onEditMode() {
      this.newMoveMarker();
      this.newEditPoint(this.editPolygon.getLatLngs()[0]);
    },

    //退出编辑状态
    offEditMode() {
      this.editPointList.map((item) => {
        item.remove();
        return 0;
      });
      this.editPointList = [];

      this.moveMarker.remove();
      this.moveMarker = null;
    },
    setDrone(drone) {
      //设置无人机信息
      this.drone.speed = drone.speed;
      //设置无人机自有参数
      this.drone.focalLength = drone.focusLength;
      this.drone.sensorWidth = drone.sensorWidth;
      this.drone.sensorHeight = drone.sensorHeight;
      this.drone.pixelSizeWidth = drone.pixelSizeWidth;
    },

    getDrone() {
      let drone = this.drone;
      return {
        speed: drone.speed,
        focusLength: drone.focalLength,
        sensorWidth: drone.sensorWidth,
        sensorHeight: drone.sensorHeight,
        pixelSizeWidth: drone.pixelSizeWidth,
      };
    },

    getPhotoWidth() {
      return (this.altitude * this.drone.sensorWidth) / this.drone.focalLength;
    },

    getPhotoHeight() {
      return (this.altitude * this.drone.sensorHeight) / this.drone.focalLength;
    },

    //计算两个曝光点之间的距离
    getAirPointSpacing() {
      return this.getPhotoHeight() * (1.0 - this.routeOverlap / 100);
    },

    //计算航线间距
    getTrackSpacing() {
      return this.getPhotoWidth() * (1.0 - this.sideOverlap / 100);
    },
    //计算飞行速度
    getSpeed() {
      let time = 2; //相机曝光时间间隔固定为2s
      let speed = this.getAirPointSpacing() / time;
      return speed > this.drone.speed ? 15 : speed;
    },
    //指定飞行时间，根据参数计算可飞行区域的边长
    getFlightEdgeLength(flightTime) {
      let sideLength = this.getTrackSpacing();
      let totalLength = this.getSpeed() * flightTime * 60; // m/s * min * 60 = m
      return (Math.sqrt(8 + (4 * totalLength) / sideLength) / 2) * sideLength;
    },
    //计算倾斜摄影偏移距离
    getOffset(latlngPoint, angle, planMode) {
      // let defaultAngle = (50 / 180) * Math.PI,
      let defaultAngle = (this.tiltAngle / 180) * Math.PI,
        distance = this.altitude * Math.tan(defaultAngle),
        merPoint = L.CRS.EPSG3857.project(latlngPoint),
        // direction = (angle / 180) * Math.PI,
        direction = ((angle + 90) / 180) * Math.PI,
        targetPoint = {
          x: merPoint.x + distance * Math.cos(direction),
          y: merPoint.y + distance * Math.sin(direction),
        },
        targetLatlng = L.CRS.EPSG3857.unproject(targetPoint);

      switch (planMode) {
        case 1: 
          return { latOffset: 0, lngOffset: 0 };
        case 2:
          return {
            latOffset: latlngPoint.lat - targetLatlng.lat,
            lngOffset: latlngPoint.lng - targetLatlng.lng,
          };
        case 3:
          return {
            latOffset: targetLatlng.lat - latlngPoint.lat,
            lngOffset: targetLatlng.lng - latlngPoint.lng,
          };
        case 4:
          return {
            latOffset: latlngPoint.lat - targetLatlng.lat,
            lngOffset: latlngPoint.lng - targetLatlng.lng,
          };
        case 5:
          return {
            latOffset: targetLatlng.lat - latlngPoint.lat,
            lngOffset: targetLatlng.lng - latlngPoint.lng,
          };
        default:
          return { latOffset: 0, lngOffset: 0 };
      }
    },
    getResolutionRateByAltitude() {
      return Number(
        (
          ((this.altitude - this.baseLineHeight) * this.drone.pixelSizeWidth) /
          this.drone.focalLength /
          10
        ).toFixed(4)
      );
    },
    post_point() {
      let pointList = this.route.getLatLngs();
      let list = [];
      pointList.forEach((item) => {
        console.log(item);
        item = this.gcj02towgs84(item.lng, item.lat);
        list.push(item)
      });
      return list;
    },
    getPointList() {
      let area = this.getPolygonPointList()
        .map((lnglat) => {
          let point = L.CRS.EPSG3857.project(lnglat);
          return point.x + " " + point.y;
        })
        .join(",");
      return area;
    },
    getCenters() {
      let center = this.Newposition;
      return center;
    },
  },
  mounted() {
    let that = this;
    if (sessionStorage.getItem("search") != null) {
      console.log("进入编辑模式");
      setTimeout(function () {
        that.pointList = [];
        let area = JSON.parse(sessionStorage.getItem("pointList"));
        let flightAreaPointList = area.split(",").map((pointString) => {
          let xyString = pointString.split(" ");
          return L.CRS.EPSG3857.unproject({
            x: Number(xyString[0]),
            y: Number(xyString[1]),
          });
        });
        that.pointList = flightAreaPointList;
        that.EiditMap(this.pointList);
        that.map._onResize();
      }, 200);
    } else {
      setTimeout(function () {
        console.log("进入新建模式");
        that.initMap();
      }, 200);
    }
    this.routeOverlap = this.postDatasL.routeOverlap;
    this.sideOverlap = this.postDatasL.sideOverlap;
    // console.log(this.drones, 'this.props.drones');
    // this.drone = this.drones;
    // this.refreshRoute();
  },
  watch: {
    drones(i, val) {
      this.drone = i;
      this.refreshRoute();
    },
    postDatasL: {
      handler(newVal, oldVal) {
        this.altitude = newVal.lineAlt;
        this.direction = newVal.direction;
        this.routeOverlap = newVal.routeOverlap;
        this.sideOverlap = newVal.sideOverlap;
        this.tiltAngle = newVal.tiltAngle;
        if (this.editPolygon != undefined) {
          this.refreshRoute();
        }
      },
      immediate: false,
      deep: true,
    },
    curPlanMode(val) {
      this.planMode = val;
      this.refreshRoute();
    },
  },
};
</script>
<style lang="scss">
#mapContainer {
  width: 100%;
  height: 100%;
}
.icon-nest-marker {
  text-align: center;
  vertical-align: middle;
  .text {
    width: 0.9rem;
    text-align: left;
    color: #fff;
    text-shadow: 0 0 0.08rem #051d28;
    font-size: 0.13rem;
    position: relative;
    left: -0.14rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
.leaflet-container {
  height: 100vh;
  width: 100%;
}
.positionMarker {
  height: 16px !important;
  width: 16px !important;
  border-radius: 8px;
  margin: -8px 0 0 -8px !important;
  background: #fff;
  box-shadow: 0 0 5px 0 #555;
}
.positionMarker::before {
  content: "";
  position: absolute;
  left: 2px;
  top: 2px;
  width: 12px;
  height: 12px;
  background-color: #1781cd;
  border-radius: 6px;
}
.editAreaPoint {
  height: 16px !important;
  width: 16px !important;
  margin: -8px 0 0 -8px !important;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.oddPoint {
  background-color: rgba(255, 255, 255, 0.5);
}

.moveMarker {
  height: 36px !important;
  width: 36px !important;
  border-radius: 18px;
  margin: -18px 0 0 -18px !important;
  background-image: url("../images/move_icon.png");
  background-size: 100% 100% !important;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.startPoint {
  height: 20px !important;
  width: 60px !important;
  border-radius: 10px;
  margin: -10px 0 0 -10px !important;
  background-color: rgba(0, 0, 0, 0.7);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}
.startPoint::before {
  content: "";
  position: absolute;
  left: 2px;
  top: 2px;
  width: 12px;
  height: 12px;
  @include backgroundColor("mainColor");
  border: 2px solid #fff;
  border-radius: 10px;
}
.startPoint::after {
  content: "起点";
  position: absolute;
  left: 24px;
  top: 1px;
  width: 36px;
  height: 18px;
  color: #fff;
}

.blockStartPoint {
  height: 16px !important;
  width: 16px !important;
  border-radius: 8px;
  margin: -8px 0 0 -8px !important;
  background-color: rgba(0, 0, 0, 0.7);
}
.blockStartPoint::before {
  content: "";
  position: absolute;
  left: 2px;
  top: 2px;
  width: 8px;
  height: 8px;
  @include backgroundColor("mainColor");
  border: 2px solid #fff;
  border-radius: 6px;
}

.blockIndex {
  font-size: 32px;
  color: #fff;
  margin: -16px 0 0 -16px !important;
  text-shadow: 0 0 5px #333;
}

.positionMarker {
  height: 16px !important;
  width: 16px !important;
  border-radius: 8px;
  margin: -8px 0 0 -8px !important;
  background: #fff;
  box-shadow: 0 0 5px 0 #555;
}
.positionMarker::before {
  content: "";
  position: absolute;
  left: 2px;
  top: 2px;
  width: 12px;
  height: 12px;
  background-color: #1781cd;
  border-radius: 6px;
}
</style>
