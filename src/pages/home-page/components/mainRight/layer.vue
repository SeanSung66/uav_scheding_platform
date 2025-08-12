<template>
  <div class="mainRightTotal">
    <div class="change-layers">
      <div class="layers-top">
        <span
        >
        图层管理
        </span>
      </div>
      <div
          class="auto-resarch-box"
      >
          <el-autocomplete
            class="inline-input"
            v-model="layerState"
            :fetch-suggestions="querySearch"
            placeholder="请输入图层名称"
            :trigger-on-focus="false"
            @select="handleSelect"
            clearable
          >
          </el-autocomplete>
      </div>
      <div class="layers-tree">
        <el-tree
          v-if="isrefrash"
          show-checkbox
          node-key="id"
          ref="treeForm"
          :data="dataInfo"
          :props="defaultProps"
          :render-content="renderContent"
          @node-click="clickNode"
          @check-change="ischeck"
        ></el-tree>
      </div>
    </div>
    <div class="layer-right">
      <div class="closeLayer" @click="closeLayer">
        <i class="el-icon-circle-close icon"></i>
      </div>
      <div class="boder">
        <div
          class="layer-tab"
          v-for="(item, i) in layer_change"
          :key="i"
          :class="{ active: isactive == i }"
          @click="changeTab(i)"
          v-show =" item!=='航线' "
        >
          <div class="layer-img">
            <img :src="require('./components/img/'+$store.state.themes+'/layer0.svg')" alt="" />
          </div>

          <div>
            {{ item }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      layer_change: ["矢量", "影像", "地形", "模型", "航线"],
      data: [],
      defaultProps: {
        children: "nestInfo",
        label: "name",
        type: "type",
        id: "id",
      },
      isactive: 0,
      checked: [],
      nestAirrouteList: [],
      positonList: [],
      isrefrash: true,
      airrouteInfo: [],
      checkedType: null,
      checked: [],
      // drawer: true,
      direction: "rtl",
      timer: null,
      viewers: false,
      dataInfo: [],
      layerState:"",
      aotoResearchInfo:[],
      tapAcitiveMapDataType: {0:4,1:0,2:1,3:2,},
    };
  },
  props: {
    Layerdata: {
      type: Array,
      require: true,
    },
  },
  watch: {
    Layerdata(val) {
      this.dataInfo = val
      // 搜索框的数据
      this.aotoResearchInfo=[];
      this.dataInfo.forEach(item => {
          this.aotoResearchInfo.push({
              "value":item.name,
              "createTime":item.createTime,
              "id":item.id,
              "type":item.type, 
              "altitude":item.altitude,
              "uuidId":item.uuitId,
              "position":[item.latitude,item.longitude],
              "range":item.layerRange,
          })
      })
    }
  },
  mounted(){
    this.dataInfo = this.Layerdata;
    let earthComponent;
    this.$parent.$parent.$refs.earth ? earthComponent=this.$parent.$parent.$refs.earth : earthComponent=this.$parent.$parent.$parent.$parent;
    this.earthComponent = earthComponent;
  },
  methods: {
    changeTab(i) {
      this.isactive = i;
      if (i == 3) {

      }
    },
    closeLayer(){
        this.$parent.$parent.changeLayer()
    },
    refreshNodeBy(id) {
      let node = this.$refs.treeForm.getNode(id); // 通过节点id找到对应树节点对象
      node.expand(); // 主动调用展开节点方法，重新查询该节点下的所有子节点
    },
    // 勾选节点
    ischeck(checkedNodes, ischecked, haveChild) {
      let tab = this.isactive;
      if (checkedNodes.firstCheck) {
        checkedNodes.firstCheck = false;
        return;
      }
      if (checkedNodes.type == 1) {
        //单选
        let { id } = checkedNodes;
        let index = this.checked.indexOf(id);
        // 当前节点不在this.checked中,且当前节点为选中状态
        if (index < 0 && this.checked.length && ischecked) {
          this.$message.warning("只能选中一个节点");
          this.$refs.treeForm.setChecked(checkedNodes, false); // 取消当前节点的选中状态
          return;
        }
        // 当前节点在this.checked中,当前节点为未选中状态(主动去掉当前选中状态)
        if (!ischecked && index >= 0 && this.checked.length) {
          this.checked = [];
        }
        // 当前节点不在this.checked(长度为0)中,当前节点为选中状态,this.checked中存储当前节点id
        if (index < 0 && !this.checked.length && ischecked) {
          this.checked.push(id);
        }
      }
      // console.log(checkedNodes,this.data);
      if (ischecked == true) {
        if(checkedNodes.name==="林分生物量" || checkedNodes.name==="林分蓄积量"){
          let data = this.dataInfo.find(item=>{
            return (item.name=="林分生物量" || item.name==="林分蓄积量") && (item.name!==checkedNodes.name)
          })
          this.$refs.treeForm.setChecked(data, false)
          this.earthComponent.removePrimitive();
        }
        if (checkedNodes.type == 3 && checkedNodes.level == 1) {
          if (checkedNodes.nestInfo == null) {
            console.log("get airline");
            this.getNestAirrouteList(checkedNodes.nestId, true);
            this.$refs.treeForm.store.nodesMap[checkedNodes.id].expanded = true;
          }
        }else {
          this.handleCheck(checkedNodes);
        }
      } else {
        if (checkedNodes.type == 3) {
          if (checkedNodes.nestInfo == null) {
            this.earthComponent.removeAir(checkedNodes.id);
          }
        } else {
          this.currEntityId = null;
          if(checkedNodes.name==="小班（大范围）" || checkedNodes.id===158 || checkedNodes.id===172){
            this.earthComponent.delentities(
              checkedNodes.id,
              2
            );
            return 
          }
          this.earthComponent.delentities(
            checkedNodes.id,
            checkedNodes.type
          );
          this.earthComponent.removePrimitive();
        }
      }
    },
    handleCheck(item) {
      // 单独处理小班（大范围）瓦片数据
      if(item.name==="小班（大范围）" || item.id===158 || item.id===172){
        this.earthComponent.addModel(
          {
            modelDirPath: item.route,
            maximumScreenSpaceError: item.geometricError,
            modelExtraParam: 0,
          },
          item.id,
          item.name
        );
        return 
      }
      // console.log('handleCheck', item);
      if (item.type == 2) {
        this.currEntityId = item.id;
        // console.log(item);
        let modelDirPath = item.route;
        this.earthComponent.addModel(
          {
            modelDirPath: modelDirPath,
            maximumScreenSpaceError: item.geometricError,
            modelExtraParam: 0,
          },
          item.id
        );
      } else if (item.type == 1) {
        // console.log(item);
        let url = item.route;
        this.earthComponent.initTerrain(url);
      } else if (item.type == 0) {
        // console.log(item);
        let modelDirPath = item.route;
        let layerRange = [];
        layerRange = JSON.parse(item.layerRange);
        this.earthComponent.orthophoto(
          item.route,
          item.id,
          layerRange,
          item.hierarchy
        );
      } else if (item.type == 3) {
        // if (item.nestInfo != null) {
        //   item.nestInfo.forEach((items, i) => {
        //     this.hangxiandetail(items);
        //   });
        // } else {
        //   this.hangxiandetail(item);
        // }
        if (item.nestInfo == null) {
          this.hangxiandetail(item);
        }
      } else if (item.type == 4) {
        // console.log(item);
        if (item.route.substr(item.route.length - 4, 4) == 'json') {
          this.earthComponent.toggleTubeJson(item.id, item.name);
          // this.earthComponent.toggleVectorJson(item.route);
        } else {
          this.earthComponent.toggleKml(item.id, item.route);
        }
      }
    },
    hangxiandetail(item) {
      // console.log(item, 'checkItem');
      if (item.taskType == 3 || item.taskType == 0 || item.taskType == 5) {
        this.choosePointTask(item)
      } else if (item.taskType == 1 || item.taskType == 2) {
        this.choosePanoramaTask(item.id, item.name);
      } else if (item.taskType == 4) {
        this.chooseDynamicTask(item.id, item.name);
      } else if (item.taskType == 6 || item.taskType == 7) {
        // 正射、倾斜
        this.chooseUnifyTask(item.id, item.name)
      } else if (item.taskType == 10) {
        // 变电站
        this.chooseSubstationTask(item, item.name)
      }
    },
    choosePointTask({id,name}) {
      this.$get(`/task/find/task/details/${id}`).then((res) => {
        // console.log(res);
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
              id,
              name
            );
          }
        }
      });
    },
    async chooseUnifyTask(id, name) {
      // console.log('chooseUnifyTask', id);
      const { code, param, msg }  = await this.$get(`task/find/unify/task/detail/${id}`);
      if (code === 20000) {
        const { unifyTaskDto } = param;
        // this.$emit('handleUnifyTask', unifyTaskDto);
        this.handleUnitfyTask(id, unifyTaskDto, name)
      } else {
        this.msgError(msg)
      }
    },
    handleUnitfyTask(id, param, name) {
      // console.log(id, param);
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
        this.earthComponent.drawAir(id, info, name);

        this.airInfoList = param.multiMissionExtraList;
        this.pointsList = points;
      }else {
        this.showModeChange = false;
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
        if (Array.isArray(points[0])) {
          points.forEach(point=>{
            point.forEach(item=>{
              info.push(item.location.lng, item.location.lat, item.location.alt);
            });
          });
        } else {
          points.forEach((item) => {
            info.push(item.location.lng, item.location.lat, item.location.alt);
          });
        }
        // points[0].forEach((item) => {
        //   info.push(item.location.lng, item.location.lat, item.location.alt);
        // });
        this.earthComponent.drawAir(id, info, name);
      }
    },
    chooseSubstationTask(item, name) {
      const SUB_LOCAL = 0, SUB_DYNAMIC = 1;
      if (item.subType === SUB_LOCAL) {
        this.choosePointTask(item);
      }else if (item.subType === SUB_DYNAMIC) {
        this.chooseDynamicTask(item.id, name);
      }
    },
    async choosePanoramaTask(id, name) {
      // this.currentTask = id;
      const { code, param, msg } = await this.$get(
        `task/find/unify/task/detail/${id}`
      );
      if (code === 20000) {
        const { unifyTaskDto } = param;
        this.handlePanoramaTask(id, unifyTaskDto, name);
      } else {
        this.$message.error(msg);
      }
    },
    chooseDynamicTask(id, name) {
      this.$get(`task/find/unify/task/detail/${id}`).then((res) => {
        // console.log(res);
        if (res.code == 20000) {
          const { unifyTaskDto } = res.param;
          // console.log(unifyTaskDto);
          let airInfo = {
            pointCount: unifyTaskDto.pointCount,
            predictMiles: unifyTaskDto.predictMiles,
            predictFlyTime: unifyTaskDto.predictFlyTime,
            photoCount: unifyTaskDto.photoCount,
          };
          this.$emit("airInfo", airInfo);
          let unifyAirLineJson = JSON.parse(unifyTaskDto.unifyAirLineJson);
          // console.log(unifyAirLineJson);
          let airPointList = [];
          unifyAirLineJson.forEach((item) => {
            airPointList.push(
              item.aircraftLocationLongitude,
              item.aircraftLocationLatitude,
              item.aircraftLocationAltitude
            );
          });
          this.earthComponent.removeAir();
          this.earthComponent.drawAir(id, airPointList, name);
        } else {
          this.msgError(res.msg);
        }
      });
    },
    handlePanoramaTask(id, param, name) {
      // console.log(param);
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
        this.earthComponent.removeAir();
        // console.log(info);
        this.earthComponent.drawAir(id, info, name);
      }
    },
    handleAirroute(airrouteInfo, airLineType, id, name) {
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
      this.earthComponent.drawAir(id, airPointList, name);
    },
    renderContent(h, { node, data, store }) {
      // 将默认加载的图层设为勾选状态
      if (data.firstRender && data.isPreload == 1) {
        node.checked = true;
        data.firstRender = false;
        data.firstCheck = true;
      }
      // 将原来的按照顺序渲染（影像固定渲染在第一栏）改为按照对应类型渲染
      // data.type[0->影像,1->地形,2->模型,3->航线,4->矢量]
      //将 this.isactive 映射到对应数据类型
      if (data.type == this.tapAcitiveMapDataType[this.isactive]) {
      // if (data.type == this.isactive) {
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
      this.earthComponent.handleSwitchMap(this.MapConfig, i, 0);
    },
    async getNestAirrouteList(nestId, defaultChecked = false) {
        let huida = await this.$get(
            `/task/list/task/of/manage/no/page/${nestId}`
        );
        if (huida.code != 20000) {
            this.$message({
                type: "warning",
                message: `${huida.msg}`
            });
        } else {
            let nestAirrouteList = huida.param.list;
            nestAirrouteList.forEach((item, i) => {
                item.id = item.id;
                item.taskType = item.type;
                item.name = item.name;
                item.type = 3;
            });
            this.dataInfo.forEach(item => {
                if (item.type == 3) {
                    if (item.nestId == nestId) {
                        item.nestInfo = nestAirrouteList;
                        if (defaultChecked) {
                          setTimeout(() => {
                            this.$refs.treeForm.setChecked(item, true, true)
                          }, 100);
                        }
                    }
                }; 
            });
        }
    },
    async clickNode(data, node, obj) {
      // 单独处理小班（大范围）图层
      if(data.name==="小班（大范围）" || data.id===158 || data.id===172){
        this.earthComponent.flyToEntity(data.id, 2, 2);
      }
      if (data.type == 3) {
        if (node.level == 1) {
          if (data.nestInfo == null) {
            this.getNestAirrouteList(data.nestId);
            this.$refs.treeForm.store.nodesMap[data.id].expanded = true;
          }
        } else {
          if (node.checked == true) {
            this.dataInfo.forEach((item) => {
              if (item.nestId == node.parent.data.nestId) {
                // console.log(item, "zheli");
                let position = [item.lon, item.lat, 1000];
                this.earthComponent.flyToPosition(position, 2);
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
      if (data.latitude == null && data.nestInfo == null) {
        this.earthComponent.flyToEntity(data.id, 2, data.type);
      } else if (data.nestInfo == null) {
        let position = [data.longitude, data.latitude, data.altitude];
        this.earthComponent.flyToPosition(position, 2);
      }
      // console.log(data, node, obj);
    },
    querySearch(queryString, cb) {
      var restaurants = this.aotoResearchInfo;
      var results = queryString ? restaurants.filter(this.createFilter(queryString)) : restaurants;
      // 调用 callback 返回建议列表的数据
      cb(results);
    },
    createFilter(queryString) {
      return (restaurant) => {
        return (restaurant.value.toLowerCase().indexOf(queryString.toLowerCase()) !== -1);
      };
    },
    // 自动补全搜索框的选中
    handleSelect(item) {
        // console.log("handleSelect");
        // console.log(item);
        // console.log(item.id);
        // 将item 映射到dataInfo中的item
        let checkItem = this.dataInfo.find((data)=>{
            return data.id === item.id
        })
        switch(item.type){
            case 0:
                this.isactive = 1;
                break;
            case 1:
                this.isactive = 2;
                break;
            case 2:
                this.isactive = 3;
                break;
            // case 3:
            //     this.isactive = 0;
            //     break;
            case 4:    
                this.isactive = 0;
                break;
        }
        // console.log("checkItem", checkItem);
        this.$refs.treeForm.setChecked(checkItem, true)
    },
  },
};
</script>

<style lang="scss" scoped>
.mainRightTotal {
  width: 100%;
  height: 100%;
  display: flex;
  .change-layers {
    width: 80%;
    z-index: 401;
    left: initial;
    user-select: none;
    background: rgba(5, 29, 40, 0.6);
    height: 100%;
    box-sizing: border-box;
    .layers-top {
      height: 0.4rem;
      padding: 0 0.2rem;
      @include backgroundColor("op04MainColor");
      display: flex;
      color: white;
      align-items: center;
      border-bottom: 1px solid hsla(176, 100%, 53%, 0.2);
      justify-content: space-between;
      :nth-child(2) {
        @include fontColor("mainColor");
      }
    }
    .auto-resarch-box {
        /deep/ .el-input{
            // background-color:red;
            width: 3.2rem;
            border-bottom: 1px solid rgba(28, 193, 255, 0.2);
            input { 
                border:none;
                color:#fff;
            }
        }
    }
    .layers-tree {
      height: 90%;

      overflow: auto;
    }
  }
  .closeLayer {
    width: 100%;
    height: 0.4rem;
    display: flex;
    cursor: pointer;
    align-items: center;
    justify-content: center;
    @include borderSolidBottom(1px, "op3MainColor");
    @include backgroundColor("op04MainColor");
    .icon{
      font-size: .18rem;
      @include fontColor("mainColor");
    }
  }
  .layer-right {
    .boder {
      height: 100%;
      @include borderSolidLeft(1px, "op3MainColor");
    }
    box-sizing: border-box;
    @include fontColor("mainColor");
    background: rgba(5, 29, 40, 0.6);
    position: relative;
    width: 20%;
    .layer-tab {
      display: flex;
      justify-content: center;
      align-content: center;
      flex-direction: column;
      cursor: pointer;
      flex-wrap: wrap;
      @include borderSolidBottom(1px, "op3MainColor");
      height: .64rem;
      background: rgba(5, 29, 40, 0.6);
      opacity: 1;
      .layer-img {
        display: flex;
        align-items: center;
        justify-content: center;
        
      }
      &.active {
        @include backgroundColor("op2MainColor");
      }
    }
  }
}
</style>