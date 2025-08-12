<template>
  <div class="feidu-main" id="feiduContainer"></div>
</template>

<script>
import acapi from "@/../public/ac.min.js";
import proj4 from "proj4";

function throttle(fn, wait) {
  var timer = null;
  return function() {
    var context = this;
    var args = arguments;
    if (!timer) {
      timer = setTimeout(function() {
        fn.apply(context, args);
        timer = null;
      }, wait)
    }
  }
}

export default {
  name: "Feidu",
  props: {
    nestList: Array,
    centerNestActiveList: Array,
    showAircraft: Boolean,
  },
  data() {
    return {
      api: null, // 接口服务实例
      player: null, // 视频流实例
      isACConnected: "", // Feidu是否连接成功
      serviceIp: '192.168.1.6', // 飞渡服务地址
      signallingPort: null,
      apiPort: null,
      initFinished: false, // 是否初始化完成
      connectTime: 0, // 尝试连接次数
      positionList: {}, // 图标屏幕坐标
      nestDataList: {},
      firstUpdate: true,
      nestStore: [],
      droneStore: [],
    };
  },
  watch: {
    nestList: {
      handler: function (val) {
        if (val.length && this.initFinished) {
          let list = [];
          val.forEach(item => {
            // let id = item.id + '_nest';
            if (this.centerNestActiveList.includes(item.nestStatus)) {
              list.push(item)
            } 
            
            // else {
            //   this.api.tag.get(id).then(data => {
            //     if (data.data) {
            //       this.api.tag.delete(id).then(() => {
            //         console.log('删除机巢', id);
            //       })
            //     }
            //   })
            // }
          });
          this.updateNestData(list);
          if (this.showAircraft) {
            this.updateDroneData(val);
          }
        }
      },
    },
    showAircraft(val) {
      if (!val && this.initFinished) {
        console.log('飞渡：关闭无人机显示');
        // this.nestList.forEach(item => {
        //   let id = item.id + 'drone';
        //   this.api.tag.get(id).then(data => {
        //     if (data.data) {
        //       this.api.tag.delete(id).then(() => {
        //         console.log('删除无人机', id);
        //       })
        //     }
        //   })
        // })
        this.droneStore.forEach(item => {
          this.removeTag(`${item.id}_drone`);
          this.removeScanner(`${item.id}_scanner`);
        })
        this.droneStore = [];
      }
    },
  },
  methods: {
    getServiceConfig() {
      this.$get(`/mapParam/getMapParam?unitId=${localStorage.getItem("unit")}`).then(res => {
        const { code, param: { mapParam } } = res;
        if (code == 20000 && mapParam) {
          const { feiDuServerUrl, feiDuSignallingPort, feiDuApiPort } = mapParam;
          this.serviceIp = feiDuServerUrl || null;
          this.signallingPort = feiDuSignallingPort || null;
          this.apiPort = feiDuApiPort || null;
          this.initFeidu();
        }
      })
    },
    // 飞渡服务连接判断及初始化
    initFeidu() {
      this.connectTime += 1;
      let playerInstanceId = `${this.serviceIp}:${this.signallingPort}`;
      let apiInstanceId = `${this.serviceIp}:${this.apiPort}`;
      let ws = new WebSocket(`${this.wsProtocol}//${apiInstanceId}/`);
      setTimeout(() => {
        this.isACConnected = ws.readyState;
        ws.close();
  
        if (this.isACConnected == 1) {
          console.log("feidu connect success... ");
          
          this.$emit('onconnected');
  
          // 创建接口调用实例
          // this.api = new acapi.AirCityAPI(apiInstanceId, {
          //   'onReady': this.onReady()
          // });
          
          // 创建视频流实例
          this.player = new acapi.AirCityPlayer(
            playerInstanceId,
            {
              domId: "feiduContainer",
              apiOptions: {
                onReady: this.onReady()
              }
            }
          );
          this.api = this.player.getAPI();
        } else if (this.connectTime < 10) {
          // console.log("feidu connect error...", this.isACConnected);
          this.initFeidu();
        } else {
          console.log("stop connect feidu...");
        }
      }, 1000);
    },
    onReady() {
      setTimeout(() => {
        console.log('init feidu map', this.api);
        this.api.settings.setMainUIVisibility(false); // 关闭右侧工具栏
        // 先将地图模式切换为指北针，再关闭指北针，就可关闭右上角小地图
        this.api.settings.setMapMode(0, {}, () => {
          console.log('切换指北针模式');
          this.api.settings.setCampassVisible(false, () => {
            console.log('隐藏指北针');
          });
        });
        
        // 设置初始位置
        this.api.camera.set(
          696625,
          2552003,
          30000,
          -90,
          -90,
          0.5
        );
        this.api.reset(() => {
          console.log('reset feidu state');
          this.initFinished = true;
          document.querySelectorAll("[id^='streamingVideo_']")[0].style.objectFit = "cover";
  
          this.api.weather.setCloudDensity(0.0, (res) => {
            console.log('设置云层', res);
          });
          this.api.weather.setFogParam(0, 0, 0, (res) => {
            console.log('设置雾气', res);
          });
          // this.addModel()
        })
        // 开启相机移动监听
        this.api.settings.setEnableCameraMovingEvent(true, () => {
          console.log('开启相机移动监听');
        })
        // 设置监听事件
        this.api.setEventCallback((e) => {
          this.handleEvent(e)
        })
      }, 1000);
    },
    // 销毁实例
    destroyFeidu() {
      this.api && this.api.destroy();
      // this.api && this.api.quit();
      this.player && this.player.destroy();
      this.initFinished = false;
      this.isACConnected = 0;
      console.log('销毁飞渡');
    },
    // 事件监听
    handleEvent(e) {
      const { Id, eventtype } = e;
      // 处理左键点击事件
      if (eventtype == "LeftMouseButtonClick" && Id) {
        let id = Id.split('_')[0];
        let type = Id.split('_')[1];
        if (type == 'nest' || type == 'drone') {
          let data = {
            name: id,
            type: type,
            position: this.positionList[Id].screenPosition,
            data: this.nestDataList[Id] || null,
          }
          this.$emit('onclick', data)
        }
      } 
      else if (eventtype == "LeftMouseButtonClick") {
        const posi = e.MouseClickPoint
        console.log(posi);
        this.api.coord.world2Screen(posi[0],posi[1],posi[2]).then(res => {
          console.log(res.screenPosition[0], res.screenPosition[1]);
        })
      }
      // 处理相机移动事件
      
      if (eventtype == "CameraMoving") {
        // throttle(this.updatePosition(), 500)
        this.updatePosition();
      }
    },
    updatePosition() {
      // console.log("更新位置", this.positionList);
      for (let key in this.positionList) {
        const { show, coordinate } = this.positionList[key];
        if (show) {
          // console.log('before', key, new Date(), this.positionList[key].screenPosition);
          this.api.coord.world2Screen(coordinate[0], coordinate[1], coordinate[2]).then(res => {
            const { screenPosition } = res;
            // console.log('after',  key, new Date(), screenPosition);
            this.positionList[key].screenPosition = screenPosition;
            this.$emit('onupdatePosition', key, this.positionList)
          })
        }
      }
    },
    // 机巢更新
    updateNestData(nestList) {
      function includeData(a, b, c) {
        for (let i = 0; i < b.length; i++) {
          if (a == b[i][c]) {
            return i;
          }
        }
        return -1;
      }

      let removeIds = [];
      this.nestStore.forEach(item => {
        let index = includeData(item.id, nestList, 'id')
        if (index == -1) {
          removeIds.push(item.id);
          this.removeTag(`${item.id}_nest`);
        }
      })

      this.nestStore = this.nestStore.filter(item => {
        return !removeIds.includes(item.id)
      });

      nestList.forEach(item => {
        const { id, nestStatus } = item;
        let index = includeData(id, this.nestStore, 'id');
        if (index == -1) {
          this.nestStore.push({
            id,
            nestStatus
          })
          this.addNest(item);
        } else if (nestStatus !== this.nestStore[index].nestStatus) {
          this.nestStore[index].nestStatus = nestStatus;
          this.updateNest(item);
        }
      })

      // if (this.firstUpdate) {
      //   console.log('初次定位机巢图标');
      //   this.api.tag.focusAll();
      //   this.firstUpdate = false;
      // }
    },
    addNest(nest) {
      const { lon, lat, alt, nestStatus, nestName } = nest;
      let id = nest.id + '_nest'
      let coord = this.WGS2UTM(lon, lat);
      let coordinate = [coord[0], coord[1], alt || 0];
      let imagePath = "file:///D:/nest/0_" + nestStatus + ".png";
      let imageSize = [50, 60];
      let page = "";
      let popupWeb = new acapi.WebUIData(page, 600, 480);
      let range = [1, 5000000000000];
      let showLine = false;
      let text = nestName;

      let nestTag = new acapi.TagData(
        id,
        coordinate,
        imagePath,
        imageSize,
        popupWeb,
        text,
        range,
        showLine,
        nestStatus,
      );
      nestTag.textRange = 5000000000000;
      this.api.tag.add(nestTag).then(() => {
        console.log('添加机巢', id);
        if (!this.positionList[id]) {
          this.api.coord.world2Screen(coordinate[0], coordinate[1], coordinate[2]).then(res => {
            this.positionList[id] = {
              coordinate: coordinate,
              screenPosition: res.screenPosition,
              show: false,
              text: text,
            }
          })
          this.api.tag.setTextBackgroundColor(id, [0, 0, 0, 0.6]);
          this.api.tag.setTextColor(id, [255, 255, 255, 1]);
        }
      })

    },
    updateNest(nest) {
      const { nestStatus } = nest;
      let id = nest.id + '_nest';
      let imagePath = "file:///D:/nest/0_" + nestStatus + ".png";
      this.api.tag.setImagePath(id, imagePath).then(() => {
        console.log('更新机巢', id);
      })
    },
    removeTag(id) {
      this.api.tag.delete(id).then(() => {
        console.log('删除tag', id);
      })
    },


    // 无人机更新
    updateDroneData(nestList) {
      function includeData(a, b, c) {
        for (let i = 0; i < b.length; i++) {
          if (a == b[i][c]) {
            return i;
          }
        }
        return -1;
      }

      nestList = nestList.filter(item => {
        return item.flying
      })

      let removeIds = [];
      this.droneStore.forEach(item => {
        let index = includeData(item.id, nestList, 'id')
        if (index == -1) {
          removeIds.push(item.id);
          this.removeTag(`${item.id}_drone`);
          this.removeScanner(`${item.id}_scanner`);
        }
      })

      this.droneStore = this.droneStore.filter(item => {
        return !removeIds.includes(item.id)
      });

      nestList.forEach(item => {
        const { id } = item;
        let index = includeData(id, this.droneStore, 'id');
        if (index == -1) {
          this.droneStore.push({
            id,
          })
          this.addDrone(item);
          this.addScanner(item);
        } else {
          const { aircraftLocation: { longitude, latitude, altitude } } = item;
          let droneId = item.id + '_drone';
          let scannerId = item.id + '_scanner';
          let droneCoord = this.WGS2UTM(longitude, latitude);
          let coordinate = [droneCoord[0], droneCoord[1], altitude];

          this.updateDrone(droneId, coordinate);
          this.updateScanner(scannerId, coordinate);
        }
      })
    },
    addDrone(drone) {
      const { nestName, aircraftLocation } = drone;
      let id = drone.id + '_drone';
      this.nestDataList[id] = drone;
      
      const { longitude, latitude, altitude } = aircraftLocation;
      let droneCoord = this.WGS2UTM(longitude, latitude);
      let coordinate = [droneCoord[0], droneCoord[1], altitude];
      let imagePath = "file:///D:/nest/drone.png";
      let imageSize = [60, 60];
      let page = "";
      let popupWeb = new acapi.WebUIData(page, 600, 480);
      // let pivot = [0.5, 0.5];
      let range = [1, 5000000000000];
      let showLine = false;
      let text = `${nestName}无人机`;
      let droneTag = new acapi.TagData(
        id,
        coordinate,
        imagePath,
        imageSize,
        popupWeb,
        // text,
        range,
        showLine
      );
      
      this.api.tag.add(droneTag).then(() => {
        console.log('添加无人机', id);
        if (!this.positionList[id]) {
          this.api.coord.world2Screen(coordinate[0], coordinate[1], coordinate[2]).then(res => {
            this.positionList[id] = {
              coordinate: coordinate,
              screenPosition: res.screenPosition,
              show: false,
            }
          })
        }
      })
    },
    updateDrone(id, coordinate) {
      this.api.tag.setCoordinate(id, coordinate).then(() => {
        // console.log('更新无人机', id);
        // throttle(this.updatePosition(), 500);
        this.positionList[id].coordinate = coordinate;
        this.updatePosition();
      })
    },
    // 扫描图更新
    addScanner(data) {
      const { flying, aircraftLocation } = data;
      let id = data.id + '_scanner';

      if (flying && aircraftLocation) {
        const { longitude, latitude } = aircraftLocation;
        let droneCoord = this.WGS2UTM(longitude, latitude);
        let coordinate = [droneCoord[0], droneCoord[1], 0];
        let radius = 300;
        let rippleNumber = 3;
        let color = [0, 1, 1, 0.2];
        let brightness = 0.8;

        let scanner = new acapi.RadiationPointData(id, coordinate, radius, rippleNumber, color, brightness);
        this.api.radiationPoint.add(scanner).then(() => {
          console.log('添加扫描图', id);
        })
      }
      
    },
    updateScanner(id, coordinate) {
      coordinate[2] = 0;
      this.api.radiationPoint.setCoordinate(id, coordinate).then(() => {
        // console.log('更新扫描图', id);
      })
    },
    removeScanner(id) {
      this.api.radiationPoint.delete(id).then(() => {
        console.log('移除扫描图', id);
      })
    },

    focusTag(data) {
      let id = data.id + '_nest';
      this.api.tag.focus(id, 500, 0.5);
    },


    drawAir(item, pointList) {
      this.drawLine(item, pointList)
    },
    removeAir(id) {
      this.api.polyline.delete(id);
    },
    drawLine(item, pointList) {
      let coordinates = [];
      for (let i = 0; i < pointList.length; i+=3) {
        let pos = this.WGS2UTM(pointList[i], pointList[i+1]);
        coordinates.push([...pos, pointList[i+2]])
      }
      console.log(coordinates);
      this.api.polyline.add({
        id: item.id,
        coordinates: coordinates,
        color: 'RGB(17, 255, 241)',
        style: 4,
        thickness: 2,
        brightness: 0,
        depthTest: false,
      });
    },
    changePopShow(name, type) {
      let id = name + '_' + type;
      this.positionList[id].show = !this.positionList[id].show;
      this.updatePosition();
      if (type == 'nest') {
        this.api.tag.setText(id, this.positionList[id].show ? this.positionList[id].text : "")
      }
    },

    addModel() {
      console.log('add model');
      let id = 'drone1'
      let pakFilePath = 'C:\\Users\\zkyt\\AppData\\Roaming\\AirCityCloud\\Engine\\Binaries\\ThirdParty\\CEF3\\Win64\\Resources\\locales\\ar.pak';
      let assetPath = '';
      // let pakFilePath = 'C:\\Users\\zkyt\\AppData\\Roaming\\AirCityCloud\\SDK/media/custom.pak';
      // let assetPath = '/Game/Common/Asset_Bank/Mesh/Car/BP_Car_JiuHuChe';
      let coord = this.WGS2UTM(112.925511, 23.057477);
      let location = [coord[0], coord[1], 100];
      let rotation = [0,0,0];
      let scale = [1, 1, 1];
      let smoothMotion = 0;   //1: 平滑插值，0: 跳跃
      let drone = new acapi.CustomObjectData(id, pakFilePath, assetPath, location, rotation, scale, smoothMotion);
      this.api.customObject.add(drone);
      console.log(drone);
      this.api.customObject.focus(id)
    },
    
    // 坐标转换
    WGS2UTM(lon, lat) {
      let result =  proj4("EPSG:4326", "EPSG:32649", [lon, lat]);
      return result;
    },
    UTM2WGS(x, y) {
      let result = proj4("EPSG:32649", "EPSG:4326", [x, y]);
      return result;
    },
  },
  created() {
    proj4.defs([
      ["EPSG:4326", "+proj=longlat +datum=WGS84 +no_defs"],
      ["EPSG:32649", "+proj=utm +zone=49 +datum=WGS84 +units=m +no_defs "],
    ]);
  },
  mounted() {
    this.getServiceConfig();
  },
  beforeDestroy() {
    this.destroyFeidu();
  },
};
</script>

<style lang="scss" scoped>
.feidu-main {
  display: flex;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  margin: 0;
}
</style>