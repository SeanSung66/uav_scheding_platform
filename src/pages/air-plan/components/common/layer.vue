<template>
  <div class="change-layers">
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
</template>

<script>
export default {
  data() {
    return {
      data: [],
      defaultProps: {
        children: "nestInfo",
        label: "name",
        type: "type",
        id: "id",
      },
      layer_change: ["影像", "地形", "模型", "航线", "矢量"],
      isactive: 0,
      checked: []
    }
  },
  methods: {
    // 图层管理列表切换
    changeTab(i) {
      this.isactive = i;
    },
    // 获取图层列表信息
    async getmaps() {
      //获取图层列表
      let res = await this.$post("/gisdataFileRoute/listFileRouteBy",{
        source: 0,
      });
      if (res.code == 20000) {
        let data = res.param.gisdataFileRouteEntityList;
        // 图层默认加载
        data.forEach((item) => {
          item.firstRender = true;
          item.firstCheck = false;
          if (item.isPreload) {
            this.handleCheck(item);
          };
        });
        this.getNestList(data);
      }
    },
    getNestList(data) {
      this.$get("/nest/list/nest/region").then((res) => {
        let nestList = [...res.param.list];
        // console.log(nestList);
        nestList.forEach((item) => {
          item.name = item.nestName;
          item.type = 3;
          item.disabled = false;
          item.nestInfo = null;
          item.id = 'nest,' + item.nestId;
          item.level = 1;
        });
        this.data = [...data, ...nestList];
      });
    },
    // 更新航线列表
    updateAirTree(nestId, ids) {
      let key = 'nest,' + nestId;
      // console.log(key);
      let currentNest = this.$refs.treeForm.getNode(key);
      // console.log(currentNest);
      if (currentNest && currentNest.data.nestInfo == null) {
        console.log('当前节点未展开，无需更新');
        return
      };
      this.getNestAirrouteList(nestId);
      ids && ids.forEach(item => {
        if (this.airCheckedList.indexOf(item) !== -1) {
          // console.log('需移除航线', item);
          this.$emit('handle-remove-layer', { id: item, type: 3 })
        }
      })
    },
    // 图层管理列表渲染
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
    // 图层管理节点点击
    async clickNode(data, node, obj) {
      if (data.type == 3) {
        if (node.level == 1) {
          if (data.nestInfo == null) {
            this.getNestAirrouteList(data.nestId);
            this.$refs.treeForm.store.nodesMap[data.id].expanded = true;
          }
        } else {
          if (node.checked == true) {
            // this.nestList.forEach((item) => {
            //   if (item.nestId == node.parent.data.nestId) {
            //     let position = [item.lon, item.lat, 1000];
            //     this.$refs.earth.flyToPosition(position, 2);
            //   }
            // });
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

      if (!node.checked) return;
      this.currEntityId = data.id;
      this.$emit('handle-flyto-layer', data)
      // if (data.latitude == null) {
      //   this.$refs.earth.flyToLayerEntity(data.id, 2, data.type);
      // } else {
      //   let position = [data.longitude, data.latitude, data.altitude];
      //   this.$refs.earth.flyToPosition(position, 2);
      // }
      // console.log(data, node, obj);
    },
    // 获取基站下航线列表
    async getNestAirrouteList(nestId, defaultChecked = false) {
        this.getCheckedAirList();
        let res = await this.$get(
            `/task/list/task/of/manage/no/page/${nestId}`
        );
        if (res.code != 20000) {
            this.$message({
                type: "warning",
                message: `${res.msg}`
            });
        } else {
            let nestAirrouteList = res.param.list;
            nestAirrouteList.forEach((item, i) => {
                item.id = item.id;
                item.taskType = item.type;
                item.name = item.name;
                item.type = 3;
            });
            this.data.forEach(item => {
                if (item.type == 3) {
                    if (item.nestId == nestId) {
                        item.nestInfo = nestAirrouteList;
                        if (defaultChecked) {
                          setTimeout(() => {
                            this.$refs.treeForm.setChecked(item, true, true)
                          }, 100);
                        };
                        item.nestInfo.forEach(air => {
                          if (this.airCheckedList.indexOf(air.id) !== -1) {
                            // console.log('---------------', this.airCheckedList, air);
                            setTimeout(() => {
                              this.$refs.treeForm.setChecked(air, true, true)
                            }, 100);
                          }
                        })
                    }
                };
            });
        }
    },
    // 图层管理节点勾选
    ischeck(checkedNodes, ischecked, haveChild) {
      if (checkedNodes.firstCheck) {
        checkedNodes.firstCheck = false;
        return;
      }
      if(checkedNodes.type == 1) {
        //单选
        let {id} = checkedNodes;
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
        };
      };
      if (ischecked == true) {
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
        this.currEntityId = null;
        // this.$refs.earth.delentities(checkedNodes.id, checkedNodes.type);
        this.$emit('handle-remove-layer', checkedNodes)
      }
    },
    getCheckedAirList() {
      let checkedNodes = this.$refs.treeForm.getCheckedNodes();
      this.airCheckedList = checkedNodes.filter(item => {
        return item.type == 3
      }).map(item => {
        return item.id
      });
    },
    handleCheck(item) {
      if (item.type == 3) {
        if (item.nestInfo == null) {
          this.hangxiandetail(item);
        }
      } else {
        this.$emit('handle-check', item)
      }
    },

    hangxiandetail(item) {
      if (item.taskType == 3 || item.taskType == 0 || item.taskType == 5 ) {
        this.choosePointTask(item);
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
              id
            );
          }
        }
      });
    },
    async chooseUnifyTask(id) {
      // console.log('chooseUnifyTask', id);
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
        // this.$parent.$parent.$refs.earth.drawAir(id, info);
        this.$emit('handle-check', {
          type: 3,
          id: id,
          airPointList: info,
        })

        this.airInfoList = param.multiMissionExtraList;
        this.pointsList = points;
      } else {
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
        // this.$parent.$parent.$refs.earth.drawAir(id, info);
        this.$emit('handle-check', {
          type: 3,
          id: id,
          airPointList: info,
        })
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
          this.$emit("airrouteInfo", airPointList);
        } else {
          this.msgError(res.msg);
        }
      });
    },
    handlePanoramaTask(id, param) {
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
        // console.log(info);
        // this.$parent.$parent.$refs.earth.drawAir(id, info);
        this.$emit('handle-check', {
          type: 3,
          id: id,
          airPointList: info,
        })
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
      // this.$parent.$parent.$refs.earth.drawAir(id, airPointList);
      this.$emit('handle-check', {
        type: 3,
        id: id,
        airPointList: airPointList,
      })
    },
  },
  mounted() {
    setTimeout(() => {
      this.getmaps();
    }, 300);
  },
}
</script>

<style lang="scss" scoped>
  ::-webkit-scrollbar {
    display: none;
  }
  .change-layers {
    position: absolute;
    right: 0;
    z-index: 401;
    left: initial;
    user-select: none;
    width: 3.2rem;
    display: flex;
    flex-direction: column;
    background: rgba(5, 29, 40, 0.7);
    backdrop-filter: blur(3px);
    -webkit-backdrop-filter: blur(3px);
    height: 100%;
    box-sizing: border-box;
    .layers-top {
      height: 0.4rem;
      padding: 0 0.2rem;
      @include backgroundColor("op04MainColor");
      display: flex;
      color: white;
      align-items: center;
      @include borderSolidBottom(1px, "op2MainColor");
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
    .layers-tree {
      height: 100%;
      overflow: auto;
    }
    /deep/.el-tree {
      background: none;
      color: hsla(0, 0%, 80%, 1);
      height: 100%;
      // margin-top: 0.1rem;
      // overflow: scroll;
      .el-checkbox__inner {
        @include borderColor("mainColor");
        background: none;
      }
      .el-checkbox__inner:hover {
        @include borderColor("mainColor");
      }
      .el-checkbox__input.is-checked .el-checkbox__inner {
        @include backgroundColor("mainColor");
        @include borderColor("mainColor");
      }
      .el-checkbox__input.is-indeterminate .el-checkbox__inner {
        @include backgroundColor("mainColor");
      }
      .el-tree-node {
        margin-bottom: 0.05rem;
      }
      .el-checkbox__inner::after {
        border-color: #051D28;
      }
      .el-checkbox__input.is-indeterminate .el-checkbox__inner::before {
        @include backgroundColor("mainColor");
      }
    }
  }
  /deep/.el-tree-node__content:hover {
    background: hsla(199, 78%, 9%, 0.6);
  }
  /deep/.el-tree-node:focus > .el-tree-node__content {
    background: hsla(199, 78%, 9%, 0.6);
  }
  /deep/.el-tree-node__content {
    margin-left: 0.2rem;
  }
</style>