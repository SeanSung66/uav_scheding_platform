<template>
  <div class="home" @keyup.enter="callkey">
    <div class="map-container" id="map_container">
      <!-- cesium -->
      <Earth ref="earth" @viewer="isviewer" :nestLists="nestList"></Earth>
      <!-- <MapLayer ref="earth"  :nestLists="nestList" v-else></MapLayer> -->
      <NestList
        :ctrlCenter="true"
        :targetNestList="targetNestList"
       
       
        @showNestLive="showNestLive"
        @handleTabsChange="handleTabsChange"
      />
      <audio id="audioPlay" ref="audioPlay" src="./music/warning.mp3" muted ='muted'>
    &nbsp;</audio>
      <div class="change-layer-box" @click.stop="layer_cg = !layer_cg">
        <img :src="require('./images/'+$store.state.themes+'/map.svg')" alt="" />
      </div>
      <!-- <Warning :warning_list='warning_post'></Warning> -->
      <transition name="fade">
        <div class="change-lays" v-show="layer_cg == true">
          <div
            v-for="(item, i) in MapConfig.mapList"
            :key="i"
            :class="{ active: mapactive == i }"
            @click="mapchange(item, i)"
          >
            {{ item.name }}
          </div>
        </div>
      </transition>
      <div
        class="change-layer-box-b"
        @click="layer_management = !layer_management"
      >
        <img :src="require('./images/'+$store.state.themes+'/tab-layer.svg')" alt="" />
      </div>
      <div class="change-layer-box-c" @click="handleSceneMode">
        <span v-if="is3D == false">2D</span>
        <span v-if="is3D == true">3D</span>
      </div>
      <div
        :class="[
          'change-layer-box-d',
          { default: !showAircraft, active: showAircraft },
        ]"
        @click="handleAircraft"
      >
        <span v-if="!showAircraft">
          <img :src="require('./images/'+$store.state.themes+'/hide-aircraft.svg')" alt="" />
        </span>
        <span v-if="showAircraft">
          <img src="./images/show-aircraft.svg" alt="" />
        </span>
      </div>
      <el-drawer
        title="我是标题"
        :visible.sync="layer_management"
        :direction="direction"
        :modal="false"
        :destroy-on-close="true"
        :before-close="handleClose"
      >
        <div class="change-layers" v-show="layer_management == true">
          <div class="layers-top">
            <span>图层管理</span>
          </div>
          <div class="layer-change">
            <div
              class="layer-tab"
              v-for="(item, i) in layer_change"
              :key="i"
              :class="{ active: isactive == i }"
              @click="changeTab(i)"
            >
              {{ item }}
            </div>
          </div>
          <div class="layers-tree">
            <el-tree
            v-if="isrefrash"
              :data="data"
              show-checkbox
              node-key="id"
              ref="treeForm"
              :props="defaultProps"
              :render-content="renderContent"
              @node-click="clickNode"
              @check-change="ischeck"
            ></el-tree>
          </div>
        </div>
      </el-drawer>
    </div>
  </div>
</template>
<script>
import { mapState } from "vuex";
import mp3 from './music/warning.mp3';
import L from "leaflet";
import Earth from "../air-plan/components/earth-center";
import MapLayer from "@/components/mapLayer";
import NestList from "@/components/nest-list";
import Warning from './components/index';
import "leaflet/dist/leaflet.css";
export default {
  name: "control-center",
  data() {
    return {
      isrefrash:true,
      warning_post:[],
      showAircraft: false,
      currEntityId: null,
      data: [
        {
          id: 1,
          label: "广州市",
          children: [
            {
              id: 4,
              label: "二级 1-1",
              children: [],
            },
          ],
        },
        {
          id: 2,
          label: "广州市",
          children: [
            {
              id: 5,
              label: "二级 2-1",
            },
            {
              id: 6,
              label: "二级 2-2",
            },
          ],
        },
        {
          id: 3,
          label: "广州市",
          children: [
            {
              id: 7,
              label: "二级 3-1",
            },
            {
              id: 8,
              label: "二级 3-2",
            },
          ],
        },
      ],
      defaultProps: {
        children: "nestInfo",
        label: "name",
        type: "type",
        id: "id",
      },
      layer_change: ["影像", "地形", "模型", "航线", "矢量"],
      map: null,
      layer_management: false,
      layer_cg: false,
      routeList: [],
      nestAirrouteList: [],
      positonList: [],
      isactive: 0,
      is3D: true,
      nestList: [],
      mapactive: 0,
      checkedType: null,
      checked: [],
      // drawer: true,
      direction: "rtl",
      layer_hide: true,
      targetNestList: [],
      airrouteInfo: [],
      timer: null,
      viewers: false,
      layerMoveProps: {
        center: [],
        scale: null,
      },
      websock: null,
      datas: [],
      MapConfig: {
        defaultSrc: 0,
        defaultType: "satellite", //"street", //
        maximumLevel: 18,
        mapList: [
          {
            name: "天地图",
            url:
              "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
            satellite:
              "http://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
            subdomains: "",
          },
          {
            name: "openStreet地图",
            url:
              "https://c.tile.thunderforest.com/cycle/{z}/{x}/{y}.png?apikey=6170aad10dfd42a38d4d8c709a536f38",
            subdomains: "0123",
          },
          {
            name: "夜间地图",
            url:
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

  computed: {
    ...mapState(["username"]),
  },
  components: {
    MapLayer,
    Earth,
    Warning,
    NestList,
  },
  // updated() {
  //   console.log(this.data, 'update?')
  // },
  methods: {
    callkey() {
      this.$refs.earth.goHome();
    },
    //切换
    handleAircraft() {
      this.showAircraft = !this.showAircraft;
      if (this.showAircraft == true) {
        this.$refs.earth.drawAircraft(this.nestList);
      } else {
        this.$refs.earth.removePlane(this.nestList);
      }
      console.log(this.showAircraft);
    },
    handleSceneMode() {
      this.is3D = !this.is3D;
      this.$refs.earth.changeSceneMode(this.is3D);
     
    },
    changeTab(i) {
      this.isactive = i;
      if (i == 3) {
      }
      // this.getmaps()
    },
    refreshNodeBy(id){
            let node = this.$refs.treeForm.getNode(id); // 通过节点id找到对应树节点对象
            node.expand(); // 主动调用展开节点方法，重新查询该节点下的所有子节点
        },
    // 勾选节点
    ischeck(checkedNodes, ischecked, haveChild) {
      console.log(checkedNodes, ischecked, 'check')
      let tab = this.isactive
      if (checkedNodes.firstCheck) {
        checkedNodes.firstCheck = false;
        return;
      }
      if(checkedNodes.type==1){
        //单选 
        let {id} = checkedNodes
        let index = this.checked.indexOf(id)
        // 当前节点不在this.checked中,且当前节点为选中状态
        if (index < 0 && this.checked.length && ischecked) {
          this.$message.warning('只能选中一个节点')
          this.$refs.treeForm.setChecked(checkedNodes, false) // 取消当前节点的选中状态
          return
        }
        // 当前节点在this.checked中,当前节点为未选中状态(主动去掉当前选中状态)
        if (!ischecked && index >= 0 && this.checked.length) {
          this.checked = []
        }
        // 当前节点不在this.checked(长度为0)中,当前节点为选中状态,this.checked中存储当前节点id
        if (index < 0 && !this.checked.length && ischecked) {
          this.checked.push(id)
        }
      }
      // console.log(checkedNodes,this.data);
      if (ischecked == true) {
        this.handleCheck(checkedNodes);
      } else {
        if (checkedNodes.type == 3) {
          this.$refs.earth.removeAir(checkedNodes.id);
        } else {
          this.currEntityId = null;
          this.$refs.earth.delentities(checkedNodes.id, checkedNodes.type);
        }
      }
    },
    handleCheck(item) {
      if (item.type == 2) {
        this.currEntityId = item.id;
        console.log(item);
        let modelDirPath = item.route;
        this.$refs.earth.addModel(
          {
            modelDirPath: modelDirPath,
            maximumScreenSpaceError: item.geometricError,
            modelExtraParam: 0,
          },
          item.id
        );
      } else if (item.type == 1) {
        console.log(item);
        let url = item.route;
        this.$refs.earth.initTerrain(url);
      } else if (item.type == 0) {
        let modelDirPath = item.route;
        let layerRange =[];
         layerRange = JSON.parse(item.layerRange)
        this.$refs.earth.orthophoto(item.route, item.id, layerRange);

      } else if (item.type == 3) {
        console.log(item);
        if(item.nestInfo!=null){
          item.nestInfo.forEach((items,i) => {
            this.hangxiandetail(items)
          });
        }
        else{
          console.log(item);
          this.hangxiandetail(item)
        }
        
      } else if (item.type == 4) {
        console.log(item);
        this.$refs.earth.toggleTubeJson(item.id, item.name);
      }
    },
    hangxiandetail(item){
      if(item.tasktype==3||item.tasktype==0 || item.taskType == 5){
            this.$get(`/task/find/task/details/${item.id}`).then((res) => {
            console.log(res);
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
                    item.id 
                  );
                }
              }
            });
          }
          else if (item.tasktype == 1 || item.tasktype == 2) {
            this.choosePanoramaTask(item.id)
          }
          else if (item.tasktype == 4) {
            this.chooseDynamicTask(item.id)
          }
    },
    async choosePanoramaTask(id) {
      // this.currentTask = id;
        const { code, param, msg }  = await this.$get(`task/find/unify/task/detail/${id}`);
        if (code === 20000) {
          const { unifyTaskDto } = param;
          this.handlePanoramaTask(id,unifyTaskDto)
        } else {
          this.$message.error(msg)
        }
    },
    chooseDynamicTask(id) {
      this.$get(`task/find/unify/task/detail/${id}`).then(res => {
        console.log(res);
        if (res.code == 20000) {
          const { unifyTaskDto } = res.param;
          console.log(unifyTaskDto);
          let airInfo = {
            pointCount: unifyTaskDto.pointCount,
            predictMiles: unifyTaskDto.predictMiles,
            predictFlyTime: unifyTaskDto.predictFlyTime,
            photoCount: unifyTaskDto.photoCount,
          };
          this.$emit('airInfo', airInfo);
          let unifyAirLineJson = JSON.parse(unifyTaskDto.unifyAirLineJson);
          console.log(unifyAirLineJson);
          let airPointList = [];
          unifyAirLineJson.forEach(item => {
            airPointList.push(
              item.aircraftLocationLongitude,
              item.aircraftLocationLatitude,
              item.aircraftLocationAltitude
            )
          });
          this.$emit('airrouteInfo', airPointList);
        }else {
          this.msgError(res.msg)
        }
      });
    },
    handlePanoramaTask(id,param) {
      console.log(param);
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
        this.$refs.earth.removeAir();
        console.log(info);
        this.$refs.earth.drawAir(id,info);
      }
    },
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
      this.positonList.push(id, airPointList);
      this.$refs.earth.drawAir(id, airPointList);
    },
    renderContent(h, { node, data, store }) {
      // 将默认加载的图层设为勾选状态
      if (data.firstRender && data.isPreload == 1) {
        node.checked = true;
        data.firstRender = false;
        data.firstCheck = true;
      }
      if (data.type == this.isactive) {
        node.visible = true;
        return (
          <span>
            <span>
              <span>{node.label}</span>
            </span>
          </span>
        );
      } else {
        node.visible = false;
      }
    },
    mapchange(item, i) {
      this.mapactive = i;
      this.$refs.earth.handleSwitchMap(this.MapConfig, i, 0);
    },
    async clickNode(data, node, obj) {
      // console.log(data,node);
      if (data.type == 3) {
        if (node.level == 1) {
          // this.getNestAirrouteList(data.nestId);
        } else {
          if (node.checked == true) {
            this.nestList.forEach((item) => {
              if (item.nestId == node.parent.data.nestId) {
                console.log(item, "zheli");
                let position = [item.lon, item.lat, 1000];
                this.$refs.earth.flyToPosition(position, 2);
              }
            });
          } else {
            this.$message({
              type: "warning",
              message: "请勾选需要预览的航线",
            });
          }
        }
      }
      //点击节点触发,不同层级的level事件不同
      //可对应界面变化，比如通过v-if控制模块显隐

      if (!node.checked) {
        return;
      }
      this.currEntityId = data.id;
      if (data.latitude == null&&data.nestInfo==null) {
        this.$refs.earth.flyToEntity(data.id, 2, data.type);
      } else if(data.nestInfo==null) {
        let position = [data.longitude, data.latitude, data.altitude];
        this.$refs.earth.flyToPosition(position, 2);
      }
      // console.log(data, node, obj);
    },
    handleClose(done) {
      done();
    },
    flyto(nest) {
      console.log(nest);
      let position = [nest.lon, nest.lat, 1000];
      this.$refs.earth.flyToPosition(position, 2)
      // this.$refs.earth.flyToed(id);
    },
    handleTabsChange(nestList, dto) {
      this.nestList = nestList;
      console.log(this.nestList);
      if (this.showAircraft == true) {
        this.$refs.earth.refrashPlane(dto);
      }
    },
    // 点击左侧基站面板右边箭头进入监控图传界面
    showNestLive(nest) {
      // console.log(nest, "nest");
      let routeName = "";
      if (nest.deviceId) {
        routeName = "drone-live";
      } else {
        const routeMap = new Map()
                            .set(0, 'dispatch-center-desc')
                            .set(1, 'dispatch-center-desc')
                            .set(3, 'dispatch-center-desc')
        routeName = routeMap.get(nest.nestType);
      }
      var datas = {
        data: nest,
        list: this.targetNestList,
      };
      var nest = JSON.stringify(datas);
      //存储
      // console.log("showNestLive")
      sessionStorage.setItem("nest", nest);
      this.$router.push({
        name: routeName,
        params: {
          data: nest,
          list: this.targetNestList,
        },
      });
    },
    handleNestId(info) {
      let postionList = [];
      console.log(info,'1infi');
      info.forEach((item, i) => {
        let positon = [item.lon, item.lat, item.alt];
        if (this.$refs.earth.drawMoreNest != "undefined") {
          this.$refs.earth.drawMoreNest(positon, item);
        }
      });
    },
    isviewer() {
      this.viewers = true;
    },
    async getNestAirrouteList(nestId) {
      let huida = await this.$get(
        `/task/list/task/of/manage/no/page/${nestId}`
      );
      if (huida.code != 20000) {
        this.nestAirrouteList = [];
        this.$message({
          type: "warning",
          message: `${huida.msg}`,
        });
      } else {
        this.nestAirrouteList = huida.param.list;
        this.nestAirrouteList.forEach((item, i) => {
          item.id = item.id;
          item.name = item.name;
          item.tasktype = item.type;
          item.disabled = false;
          item.type = 3;
        });
        this.data.forEach((item) => {
          if (item.type == 3) {
            console.log(item);
            if (item.nestId == nestId) {
              item.nestInfo = this.nestAirrouteList;
            }
          }
        });
      }
    },
    async getmaps() {
      //获取图层列表
      let res = await this.$post("/gisdataFileRoute/listFileRouteBy",{
        source:0
      });
      if (res.code == 20000) {
        this.data = res.param.gisdataFileRouteEntityList;
        // console.log("getmaps", this.data);
        // 图层默认加载
        this.data.forEach((item) => {
          item.firstRender = true;
          item.firstCheck = false;
          item.isfather= true;
          if (item.type == 3) {
            if(item.taskEntityList){
              item.taskEntityList.forEach((items,i) => {
              items.id = items.id;
              items.name = items.name;
              items.tasktype = items.type;
              items.disabled = false;
              items.type = 3;
              item.nestInfo = null
            });
            }
            item.nestInfo = item.taskEntityList;
          }
          if (item.type != 3 && item.isPreload) {
            this.handleCheck(item);
          }
        });
      }
    },
  },
  async created() {
    let that = this;
    document.onkeydown = function (e) {
      let key = window.event.keyCode;
      if (key == 32) {
        that.callkey();
      }
    };
  },
  async mounted() {
    setTimeout(() => {
      this.handleNestId(this.nestList);
      this.getmaps();
    }, 1000);
  },
  beforeDestroy() {
    this.timer && clearInterval(this.timer);
    this.timeinit && clearInterval(this.timeinit);
    this.timereset && clearInterval(this.timereset);
    this.timeinitTerrain = null;
  },
  destroyed() {
    if (this.websock) {
      this.websock.close();
    }
  },
  watch:{
    nestList(i,val){
      // let i =0;
      this.warning_post = i
      i.forEach((item) => {
        // console.log(item);
        if(item.nestStatus==2){
          // console.log();
          let  music =  this.$refs.audioPlay
          music.play()
          music.muted = false
          music.onended = function() {
            music.play();
          }
        }
      });
    }
  }
};
</script>
<style lang="scss" scoped>
/deep/.el-tree-node__expand-icon {
  display: none;
}
/deep/.el-tree-node__content {
  margin-left: 0.2rem;
}

// /deep/.el-tree-node{
//   overflow: scroll;
// }
.fade-enter-active {
  animation: bounce-in 0.25s;
}
.fade-leave-active {
  animation: bounce-out 0.25s;
}
@keyframes bounce-in {
  0% {
    opacity: 0;
  }
  50% {
    opacity: 0.5;
  }
  100% {
    opacity: 1;
  }
}
@keyframes bounce-out {
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
  100% {
    opacity: 0;
  }
}
.change-layer-box {
  position: fixed;
  right: 0.3rem;
  bottom: 0.2rem;
  cursor: pointer;
  width: 0.4rem;
  display: flex;
  align-items: center;
  @include borderSolid(1px, "op5MainColor");
  z-index: 9999;

  justify-content: center;
  height: 0.4rem;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.6);
}
.change-lays {
  position: fixed;
  right: 0.8rem;
  bottom: 0.2rem;
  padding-top: 0.08rem;
  width: 1.4rem;
  background: #051d28;
  z-index: 9999;

  @include borderSolid(1px, "op2MainColor");
  opacity: 1;
  div {
    width: 1.4rem;
    height: 0.32rem;
    display: flex;
    justify-content: center;
    color: white;
    align-items: center;
    margin-bottom: 0.08rem;
    background: rgba(5, 29, 40, 1);
    &.active {
      @include fontColor("mainColor");
    }
  }
}
.change-layer-box-b {
  position: fixed;
  right: 0.3rem;
  bottom: 0.76rem;
  width: 0.4rem;
  display: flex;
  border-radius: 4px;
  align-items: center;
  z-index: 9999;
  cursor: pointer;
  @include borderSolid(1px, "op5MainColor");
  color: rgba(255, 255, 255, 0.8);

  justify-content: center;
  height: 0.4rem;
  background: rgba(0, 0, 0, 0.6);
}
.change-layer-box-c {
  position: fixed;
  right: 0.3rem;
  bottom: 1.32rem;
  width: 0.4rem;
  color: rgba(255, 255, 255, 0.8);
  display: flex;
  border-radius: 4px;
  align-items: center;
  z-index: 9999;

  justify-content: center;
  @include borderSolid(1px, "op5MainColor");
  cursor: pointer;
  height: 0.4rem;
  background: rgba(5, 29, 40, 0.8);
}
.change-layer-box-d {
  position: fixed;
  right: 0.3rem;
  bottom: 1.88rem;
  width: 0.4rem;
  display: flex;
  border-radius: 4px;
  align-items: center;
  z-index: 9999;
  cursor: pointer;
  @include borderSolid(1px, "op5MainColor");
  color: rgba(255, 255, 255, 0.8);

  justify-content: center;
  height: 0.4rem;
  &.default {
    background: rgba(0, 0, 0, 0.6);
  }
  &.active {
    @include backgroundColor("mainColor");
  }
}
/deep/.el-drawer__wrapper {
  position: fixed;
  right: 0rem;
  top: 0rem;
  left: initial;
  z-index: 401;
  user-select: none;
  width: 3.2rem;
  background: rgba(5, 29, 40, 0.6);
  height: 100%;
  box-sizing: border-box;
}
/deep/.el-drawer {
  width: 3.2rem !important;
}
/deep/.el-drawer {
  background: none;
}
.component-fade-enter-active,
.component-fade-leave-active {
  transition: opacity 0.3s ease;
}
.component-fade-enter, .component-fade-leave-to
/* .component-fade-leave-active for below version 2.1.8 */ {
  opacity: 0;
}
/deep/.el-tree {
  background: none;
  color: hsla(0, 0%, 80%, 1);
  height: 100vh;
  overflow: scroll;
}
/deep/.el-tree-node__content:hover {
  background: hsla(199, 78%, 9%, 0.6);
}
/deep/.el-tree-node:focus > .el-tree-node__content {
  background: hsla(199, 78%, 9%, 0.6);
}
/deep/.el-checkbox__inner {
  @include borderColor("mainColor");
  background: none;
}
/deep/.el-checkbox__inner:hover {
  @include borderColor("mainColor");
}
/deep/.el-checkbox__input.is-checked .el-checkbox__inner {
  @include backgroundColor("mainColor");
  @include borderColor("mainColor");
}
/deep/.el-checkbox__input.is-focus .el-checkbox__inner {
  @include borderColor("mainColor");
}
/deep/.el-checkbox__input.is-indeterminate .el-checkbox__inner {
  @include backgroundColor("mainColor");
}
/deep/.el-checkbox__inner::after {
  @include borderColor("mainColor");
}
/deep/.el-checkbox__input.is-indeterminate .el-checkbox__inner::before {
  @include backgroundColor("mainColor");
}
::-webkit-scrollbar {
  display: none;
}
.cesium-widget-credits {
  display: none !important;
  visibility: hide !important;
}
.home {
  height: 100%;
  color: #000;
  position: relative;
  .space {
    position: absolute;
    top: 0;
    left: 0;
    visibility: hidden;
    width: 100%;
    height: 100%;
  }
  .map-container {
    height: 100%;
  }
  .nest-list-box {
    width: 3.68rem;
  }

  .change-layers {
    position: fixed;
    right: 0rem;
    top: 0.64rem;
    z-index: 401;
    left: initial;
    user-select: none;
    width: 3.2rem;
    background: rgba(5, 29, 40, 0.6);
    height: 100%;
    box-sizing: border-box;
    .layers-top {
      height: 0.4rem;
      padding: 0 0.2rem;
      @include backgroundColor("op04MainColor")
      display: flex;
      color: white;
      align-items: center;
      border-bottom: 1px solid hsla(176, 100%, 53%, 0.2);
      justify-content: space-between;
      :nth-child(2) {
        @include fontColor("mainColor");
      }
    }
    .layer-change {
      display: flex;
      height: 0.4rem;
      justify-content: space-around;
      align-items: center;
      margin-bottom: 0.16rem;
      @include borderSolidBottom(1px, "op3MainColor");
      color: hsla(0, 0%, 100%, 0.8);
      .layer-tab {
        width: 20%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        &.active {
          @include borderSolidBottom(2px, "mainColor");
        }
      }
    }
  }
}
</style>