<template>
  <div class="resultManage">
    <div class="result-list">
      <ResultList
        :typeActive.sync="typeActive"
        @getChooseList="getChooseList"
        @clickProblemPhoto="clickProblemPhoto"
        @changeTime="changeTime"
        @removeEarthShow="removeEarthShow"
        @handle-gas-selected="handleGasSelected"
      >
      </ResultList>
    </div>
    <div class="result">
      <ResultTotal :timeObj="timeObj" @onpackUp="handleResultTotalPackUp"></ResultTotal>
      <ResultTrend :timeObj="timeObj"></ResultTrend>
    </div>
    <div class="control-btn">
      <ControlBtn
        :typeActive="typeActive"
        @changeMap="changeMap"
        @changeSceneMode="changeSceneMode"
      >
      </ControlBtn>
    </div>
    <Earth
      ref="earth"
      :isAbnormal='true'
      :nodeInfo="nodeInfo"
      :clickNum="clickNum"
      :haveLayer="true"
      :layerConfig="layerConfig"
      :typeActive="typeActive"
      :gasDataList="gasDataList"
      @handle-show-pans="handleShowPans"
    >
    </Earth>
    <ManagePanoramaDesc
      v-if="isShowPanoramaDesc"
      :panosDescItems="photoVideoList"
      :paroramaInfo="currentData"
      @panorama-desc-back="isShowPanoramaDesc = false;"
    />
  </div>
</template>

<script>
import ResultList from "./components/result-list";
import ResultTotal from "./components/result-total";
import ResultTrend from "./components/result-trend";
import ControlBtn from "./components/control-btn";
import Earth from "../air-plan/components/earth-center";
import Moment from "moment";
import LayerOperation from "@/components/layer-operation";
import ManagePanoramaDesc from "@/pages/data-manage/components/ManagePanoramaDesc";

export default {
  data() {
    return {
      photoVideoList: [],
      legendList: [],
      typeActive: Number(sessionStorage.getItem('typeActive')), // 当前选中分类
      nodeInfo: {},
      clickNum: 0,
      nestList: [],
      layerConfig: {
        styleObj: {
          right: "4rem",
          bottom: "0.5rem"
        },
        layerOperationConfigType: "defaults",
        alpha: true
      },
      timeObj: {
        startTime: Moment()
          .subtract("days", 30)
          .format("YYYY-MM-DD"),
        endTime: Moment().format("YYYY-MM-DD")
      }, // 时间刷选
      btnList: [], // 下方刷选按钮
      isShowPanoramaDesc: false, // 全景展示
      currentData: {}, // 当前点击展示数据
      currMissionIdList: [],
      gasDataList: {},
    };
  },
  watch: {
    typeActive(newVal) {
        sessionStorage.setItem('typeActive', newVal);
    },
  },
  methods: {
    handleShowPans(list) {
      this.currentData = list[0].info;
      this.isShowPanoramaDesc = true;
    },
    // 点击最深层地图聚焦到对应点
    clickProblemPhoto(data) {
      if (this.typeActive === 0 || this.typeActive === 1) {
        this.$refs.earth.clickProblemPhoto(data);
      } else if (this.typeActive === 6) {
        this.currentData = data;
        this.$refs.earth.clickProblemPhoto(data);
      } else if (this.typeActive === 2) {
        let metaUrl = this.baseUrl.slice(0, -10) + data.jsonUrl;
        fetch(metaUrl).then((res) => {
          return res.json();
        }).then(({ bounds }) => {
          this.$refs.earth.flyToReactangle(bounds, 2);
        });
      } else {
        this.handelFlytoEntity(data.id, this.typeActive);
        // this.handelFlytoEntity(data.id, data.type)
      }
    },
    // 移除点云、正射、矢量、倾斜选中的在地图展示的效果
    removeEarthShow(id) {
      let Cesium = this.$refs.earth.Cesium,
        viewer = window.viewer;
      if (this.typeActive === 2) {
        if (this.$refs.earth.store[id]) {
          viewer.imageryLayers.remove(this.$refs.earth.store[id]);
          this.$refs.earth.store[id] = null;
        }
      } else if (this.typeActive === 3 || this.typeActive === 4) {
        if (this.$refs.earth.stores[id]) {
          this.$refs.earth.stores[id] =
            this.$refs.earth.stores[id] &&
            this.$refs.earth.stores[id].destroy();
          this.$refs.earth.stores[id] = null;
        }
      } else if (this.typeActive === 5) {
        this.$refs.earth.removeTubeEntities(id);
      }
    },
    handlePreloadModal(checkedNodes) {
      const { id, geometricError, route, layerRange, hierarchy } = checkedNodes;
      if (window.viewer == undefined) {
        console.log("viewer 未初始化，延后加载默认勾选图层");
        setTimeout(() => {
          this.handlePreloadModal({ id, geometricError, route, layerRange });
        }, 500);
        return;
      }
      // 正射
      if (this.typeActive === 2) {
        this.$refs.earth.orthophoto(checkedNodes.keyUrl, id, undefined);
      }
      // 点云、倾斜
      if (this.typeActive === 3 || this.typeActive === 4) {
        this.$refs.earth.addModel(
          {
            modelDirPath: route,
            maximumScreenSpaceError: geometricError,
            modelExtraParam: 0
          },
          id
        );
      }
      // 矢量
      if (this.typeActive == 5) {
        let vdatas = window.viewer.dataSources;
        if (vdatas.length) {
          for (let i = 0; i < vdatas.length; i++) {
            let data = vdatas.get(i);
            if (data.name !== id && i === vdatas.length - 1) {
              this.$refs.earth.toggleKml(id, route);
            }
          }
        } else {
          this.$refs.earth.toggleKml(id, route);
        }
      }
    },
    handelFlytoEntity(id, type) {
      this.flyToEntity(id, 2, type);
    },
    // 定位至实体
    flyToEntity(id, duration, type) {
      let Cesium = this.$refs.earth.Cesium,
        viewer = window.viewer;
      // if (type == 3) {
      //   console.log('this.stores: ', this.stores);
      //   console.log('this.stores[id]: ', this.stores[id]);
      //   this.flyToItem(this.stores[id].markerList, duration || 2);
      //   viewer.trackedEntity = this.stores[id].aircraft;
      // } else
      if (type == 5) {
        if (this.$refs.earth.tubeList[id]) {
          viewer.flyTo(this.$refs.earth.tubeList[id][0], {
            duration: 0,
            offset: {
              heading: Cesium.Math.toRadians(0.0),
              pitch: Cesium.Math.toRadians(-90.0)
            }
          });
        } else {
          let vdatas = this.$refs.earth.viewer.dataSources;
          for (let i = 0; i < vdatas.length; i++) {
            let data = vdatas.get(i);
            if (data.name === id) {
              this.$refs.earth.viewer.flyTo(data, {
                duration: 1,
                offset: {
                  heading: Cesium.Math.toRadians(0.0),
                  pitch: Cesium.Math.toRadians(-90.0)
                }
              });
            }
          }
        }
      } else if (type == 7) {
        // 气体数据定位
        this.$refs.earth.flyToGasData(id);
      } else {
        this.$refs.earth.flyToItem(this.$refs.earth.stores[id], duration || 2);
        // this.flyToTileset(this.stores[id])
      }
      // this.currEntityId = id;
    },
    // 选中的照片列表
    getChooseList(data) {
      let photoVideoList = []
      for (let key in data) {
        switch (Number(key)) {
          case 0:
          case 1:
          case 6:
            photoVideoList = photoVideoList.concat(data[key])
            break;
          case 2:
          case 3:
          case 4:
          case 5:
            data[key].forEach(async item => {
              let newItem = {
                ...item,
                // 本地调式
                // route: item.route ? item.route : 'http://' + this.wsBaseUrl + item.keyUrl,
                route: item.route ? item.route : item.keyUrl
              };
              await this.$nextTick(() => {
                this.handlePreloadModal(newItem);
              });
            });
            break;
        }
      }
      this.$nextTick(()=>{
        this.photoVideoList = photoVideoList;
        this.$refs.earth.toggleProblemPhoto(photoVideoList);
      })
    },
    handleGasSelected(gasList) {
      let missionIdList = gasList.map(item => {
        return item.id
      })
      let addList = missionIdList.filter(item => {
        return !this.currMissionIdList.includes(item)
      })
      let removeList = this.currMissionIdList.filter(item => {
        return !missionIdList.includes(item)
      })
      this.currMissionIdList = missionIdList;

      addList.forEach(item => {
        this.getAirData(item);
      })
      removeList.forEach(item => {
        this.$set(this.gasDataList, item, null);
      })
    },
    // 获取气体数据
    getAirData(id) {
      this.missionRecordsId = id;
      this.currentBlockKey = 'temperature';
      this.$get(`missionAir/getDataByMissionId?missionRecordsId=${id}`).then(res => {
        let redataList = res.param.dataList || []
        let gasData = {
          'temperature': [],
          'humidity': [],
          'PM1.0': [],
          'PM2.5': [],
          'PM10': [],
          'CO': [],
          'NO2': [],
          'SO2': [],
          'VOCs': [],
          'O3+NO2': [],
        };
        redataList.length && redataList.forEach(airData => {
          gasData['temperature'].push({tempreture: Number(airData.temperature), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
          gasData['humidity'].push({tempreture: Number(airData.humidity), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
          gasData['PM1.0'].push({tempreture: Number(airData.airData['PM1.0(ug/m3)']), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
          gasData['PM2.5'].push({tempreture: Number(airData.airData['PM2.5(ug/m3)']), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
          gasData['PM10'].push({tempreture: Number(airData.airData['PM10(ug/m3)']), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
          gasData['CO'].push({tempreture: Number(airData.airData['CO(ppm)']), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
          gasData['NO2'].push({tempreture: Number(airData.airData['NO2(ppm)']), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
          gasData['SO2'].push({tempreture: Number(airData.airData['SO2(ppm)']), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
          gasData['VOCs'].push({tempreture: Number(airData.airData['VOCs(ppm)'])*2.5, lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
          gasData['O3+NO2'].push({tempreture: Number(airData.airData['O3+NO2(ug/m3)']), lng: Number(airData.longitude), lat: Number(airData.latitude), alt: Number(airData.altitude)})
        })
        this.$set(this.gasDataList, id, gasData);
      })
    },
    // 点击了最深层的照片
    clickDeep(node) {
      if (node.checked) {
        this.nodeInfo = node;
        this.clickNum++;
        this.$refs.earth.clickProblemPhoto(node.data);
      }
    },
    // 左边时间刷选
    changeTime(date) {
      let startTime = date.startTime ? date.startTime : "2020-01-01";
      let endTime = date.endTime ? date.endTime : Moment().format("YYYY-MM-DD");
      this.timeObj = { startTime, endTime };
    },
    // 切换地图
    changeMap(MapConfig, i, type) {
      this.$refs.earth.handleSwitchMap(MapConfig, i, type);
    },
    // 切换2D和3D
    changeSceneMode(is3D) {
      this.$refs.earth.changeSceneMode(is3D);
    },
    // 更改地图工具位置
    handleResultTotalPackUp(isPackUp) {
      this.layerConfig.styleObj.right = isPackUp ? "0.16rem" : "4rem";
    },
  },
  components: {
    ResultList,
    ResultTotal,
    ResultTrend,
    ControlBtn,
    Earth,
    LayerOperation,
    ManagePanoramaDesc
  },
  beforeDestroy() {
    this.$cancel();
  }
};
</script>

<style lang="scss" socped>
.resultManage {
  width: 100%;
  height: calc(100% - 0.64rem);
  position: relative;
  margin-top: 0.64rem;
  // background: #051d28;
  color: #fff;
  .industry-select {
    position: absolute;
    top: 0.08rem;
    left: 0.16rem;
    z-index: 100;
  }
  .result-list,
  .result {
    width: 3.6rem;
    height: calc(100% - 0.4rem);
    position: absolute;
    top: 0.08rem;
    left: 0.16rem;
    z-index: 99;
  }
  .result-list {
    height: calc(100% - 0.4rem);
    top: auto;
    top: 0.08rem;
  }
  .result {
    left: auto;
    right: 0.16rem;
    // background: transparent;
  }
  .control-btn {
    position: absolute;
    left: 50%;
    bottom: 0;
    // width: 100%;
    transform: rotateX(-50%);
    z-index: 999;
  }
  .left_infobox {
    position: absolute;
    left: 3.88rem;
    top: 0.11rem;
    z-index: 1000;
  }
}
</style>