<template>
    <div class="layer-operation-items-operate">
        <transition name="fade">
            <ul v-show="isShowMapConfig" class="loio-config">
                <li
                    v-for="(item, i) in mapConfig.mapList"
                    :key="i"
                    :class="{
                        'loio-config-items': true,
                        active: isMapActive === i,
                    }"
                    @click="handleChangeMapConfig(i, item)"
                >
                    {{ item.name }}
                </li>
            </ul>
        </transition>

        <el-drawer
            ref="drawer"
            :modal="false"
            :destroy-on-close="true"
            :direction="direction"
            :visible="isShowLayerManage"
            :before-close="handleBeforeClose"
            :with-header="false"
        >
            <!-- <div
                v-show="isShowLayerManage"
                class="loio-manage"
                :style="{ background: alpha && ' rgba(5, 29, 40, 1)' }"
            >
                <div class="loio-manage-top">
                    <span>图层管理</span>
                    <span style="cursor: pointer" @click="closeDrawer">X</span>
                </div>
                <div
                    class="auto-resarch-box"
                >
                    <el-autocomplete
                      class="inline-input"
                      v-model="state1"
                      :fetch-suggestions="querySearch"
                      placeholder="请输入图层名称"
                      :trigger-on-focus="false"
                      @select="handleSelect"
                      clearable
                    >
                    </el-autocomplete>
                </div>
                <div class="loio-manage-change">
                    <div
                        v-for="(item, i) in layerManageItems"
                        :key="i"
                        :class="{
                            'loio-manage-change-tab': true,
                            active: isLayerManageTabActive === i,
                        }"
                        @click="handleChangeLayerManage(item.type, i)"
                    >
                        {{ item.label }}
                    </div>
                </div>
                <div class="loio-manage-tree">
                    <el-tree
                        ref="treeForm"
                        show-checkbox
                        node-key="id"
                        :data="dataInfo"
                        :props="defaultProps"
                        :render-content="renderContent"
                        @node-click="clickNode"
                        @check-change="handleTreeCheckChange"
                    ></el-tree>
                </div>
            </div> -->
            <Layer
                ref="layer"
                v-show="layerStatus" 
                :Layerdata="data" 
            >
            </Layer>
        </el-drawer>
    </div>
</template>

<script>
import { SCREENAGE, TERRAIN, MODAL, OTHER } from "./enum";
import Layer from "../../pages/home-page/components/mainRight/layer"
export default {
    name: "LayerOperationItemsOperate",
    components: {
        Layer,
    },
    props: {
        alpha: {
            type: Boolean,
            default: false
        },
        isShowMapConfig: {
            type: Boolean,
            required: true,
            default: false
        },
        isShowLayerManage: {
            type: Boolean,
            required: true,
            default: false
        },
        layerManageItems: {
            type: Array,
            required: true,
            default: () => []
        },
        mapConfig: {
            type: Object,
            required: true,
            default: function() {
                return { mapList: [] };
            }
        },
        treeData: {
            type: Array,
            required: true,
            default: function() {
                return [
                    {
                        id: 1,
                        name: "广州市",
                        nestInfo: [
                            {
                                id: 4,
                                name: "二级 1-1",
                                nestInfo: []
                            }
                        ]
                    }
                ];
            }
        },
        mold:Number,
    },
    watch: {
      treeData(val) {
        this.dataInfo = val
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
        this.getmaps();
    },
    data() {
        return {
            isMapActive: this.$store.state.mapCfg.defaultSrc, //0,
            isLayerManageTabActive: 0,
            direction: "rtl",
            checked: [],
            defaultProps: {
                id: "id",
                type: "type",
                label: "name",
                children: "nestInfo"
            },
            dataInfo: [],   
            aotoResearchInfo:[],
            state1:'',
            data:[],
            layerStatus:true,
        }
    },
    computed :{
        tapAcitiveMapDataType: function() {
            return this.mold===1 ? 
                {
                    0:4,
                    1:0,
                    2:1,
                    3:2,
                    4:3,
                } 
                : 
                {
                    0:0,
                    1:1,
                    2:2,
                    3:3,
                    4:4,
                }
        }
    },
    methods: {
        changeLayer() {
          this.layerStatus = !this.layerStatus;
          this.$parent.isShowLayerManage = !this.$parent.isShowLayerManage;
        //   this.openControl = false;
        //   if (this.homePageShowAir) {
        //     this.$parent.$parent.removeAir(this.homePageShowAir);
        //     this.homePageShowAir = null;
        //   }
        },
        async getmaps() {
          //获取图层列表
          let res = await this.$post("/gisdataFileRoute/listFileRouteBy", {
            source: 0
          });
          // console.log(res, "获取图层列表的结果");
          if (res.code == 20000) {
            let data = res.param.gisdataFileRouteEntityList;
            // console.log("getmaps", this.data);
            // 图层默认加载
            data.forEach(item => {
              item.firstRender = true;
              item.firstCheck = false;
              item.isfather = true;
              // if (item.type == 3) {
              //   if (item.taskEntityList) {
              //     item.taskEntityList.forEach((items, i) => {
              //       items.id = items.id;
              //       items.name = items.name;
              //       items.tasktype = items.type;
              //       items.disabled = false;
              //       items.type = 3;
              //       item.nestInfo = null;
              //     });
              //   }
              //   item.nestInfo = item.taskEntityList;
              // }
              if (item.isPreload) {
                this.handleCheck(item);
              }
            });
            this.getNestList(data);
          } else {
            this.getNestList([]);
          }
        },
        getNestList(data) {
          this.$get("/nest/list/nest/region").then(res => {
            let nestList = [...res.param.list];
            nestList.forEach(item => {
              item.name = item.nestName;
              item.type = 3;
              item.disabled = false;
              item.nestInfo = null;
              item.id = "nest," + item.nestId;
              item.level = 1;
            });
            this.data = [...data, ...nestList];
          });
        },
        handleCheck(item) {
          if (item.type == 2) {
            this.currEntityId = item.id;
            let modelDirPath = item.route;
            this.$parent.$parent.$refs.earth.addModel(
              {
                modelDirPath: modelDirPath,
                maximumScreenSpaceError: item.geometricError,
                modelExtraParam: 0
              },
              item.id
            );
          } else if (item.type == 1) {
            let url = item.route;
            this.$parent.$parent.$refs.earth.initTerrain(url);
          } else if (item.type == 0) {
            let modelDirPath = item.route;
            let layerRange = [];
            layerRange = JSON.parse(item.layerRange);
            this.$parent.$parent.$refs.earth.orthophoto(
              item.route,
              item.id,
              layerRange,
              item.hierarchy,
              item.viewAltitude
            );
          } else if (item.type == 3) {
            if (item.nestInfo != null) {
              item.nestInfo.forEach((items, i) => {
                this.hangxiandetail(items);
              });
            } else {
              this.hangxiandetail(item);
            }
          } else if (item.type == 4) {
            // this.$parent.$parent.toggleTubeJson(item.id, item.name);
            if (item.route.substr(item.route.length - 4, 4) == "json") {
              this.$parent.$parent.$refs.earth.toggleTubeJson(item.id, item.name);
            } else {
              this.$parent.$parent.$refs.earth.toggleKml(item.id, item.route);
            }
          }
        },
        async getNestAirrouteList(nestId, defaultChecked = false) {
          console.log(nestId);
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
                    } 
                });
            }
        },
        handleChangeMapConfig(index, item) {
            this.isMapActive = index;
            this.$emit('handle-map-change', item, index)
        },
        handleChangeLayerManage(type, index) {
            this.isLayerManageTabActive = index;
            this.$emit("handle-change-layer-manage", type);
        },
        closeDrawer() {
          this.$emit("handle-layer-operation-click", { operationType: 'manage', operationToogle: false, i: 1, item: null });
        },
        handleBeforeClose(done) {
            done();
        },
        renderContent(h, { node, data }) {
            if (data.firstRender && data.isPreload === 1) {
                node.checked = true;
                data.firstRender = false;
                data.firstCheck = true;
            }
            // 将原来的按照顺序渲染（影像固定渲染在第一栏）改为按照对应类型渲染
            // data.type[0->影像,1->地形,2->模型,3->航线,4->矢量]
            //将 this.isLayerManageTabActive 映射到对应数据类型
            if (data.type == this.tapAcitiveMapDataType[this.isLayerManageTabActive]) {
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
        clickNode(data, node) {
            const { type, id, latitude, longitude, altitude, nestInfo } = data;
            const { level, parent, checked } = node;
            if (type === OTHER) {
                if (level !== 1) {
                    if (checked) {
                        let position = [parent.data.lon, parent.data.lat, parent.data.alt];
                        this.$emit(
                            "handle-other-type-flyto-position",
                            // parent.data.nestId
                            position
                        );
                    } else {
                        this.$message.warning("请勾选需要预览的航线");
                    }
                }else {
                  if (nestInfo == null) {
                    console.log(data, node);
                    this.getNestAirrouteList(data.nestId);
                    this.$refs.treeForm.store.nodesMap[data.id].expanded = true;
                  }
                }
            }

            if (!checked) {
                return;
            }

            if (!latitude && !longitude && !nestInfo) {
                this.$emit("handle-flyto-entity", id, type);
            }

            if (!nestInfo) {
                if(longitude && latitude){ // 判断 坐标为undefinde 时跳过
                    const position = [longitude, latitude, altitude];
                    this.$emit("handle-other-type-flyto-position", position);
                }
            } 
        },
        handleTreeCheckChange(checkedNodes, isChecked) {
          console.log(checkedNodes, isChecked);
            const { id, type, firstCheck } = checkedNodes;

            if (firstCheck) {
                checkedNodes.firstCheck = false;
                return;
            }

            if (type === 1) {
                //单选
                let index = this.checked.indexOf(id);
                // 当前节点不在this.checked中,且当前节点为选中状态
                if (index < 0 && this.checked.length && isChecked) {
                    this.$message.warning("只能选中一个节点");
                    this.$refs.treeForm.setChecked(checkedNodes, false); // 取消当前节点的选中状态
                    return;
                }
                // 当前节点在this.checked中,当前节点为未选中状态(主动去掉当前选中状态)
                if (!isChecked && index >= 0 && this.checked.length) {
                    this.checked = [];
                }
                // 当前节点不在this.checked(长度为0)中,当前节点为选中状态,this.checked中存储当前节点id
                if (index < 0 && !this.checked.length && isChecked) {
                    this.checked.push(id);
                }
            }
            if (isChecked) {
                if (checkedNodes.type == 3 && checkedNodes.level == 1) {
                  if (checkedNodes.nestInfo == null) {
                    console.log("get airline");
                    this.getNestAirrouteList(checkedNodes.nestId, true);
                    this.$refs.treeForm.store.nodesMap[checkedNodes.id].expanded = true;
                  }
                }else {
                  console.log(checkedNodes);
                  this.$emit("handle-preload-modal", checkedNodes);
                }
            } else {
              console.log(type);
                if (type === OTHER) {
                    this.$emit("handle-remove-air", id);
                } else {
                    this.$emit("handle-del-entity", id, type);
                }
            }
        },
        querySearch(queryString, cb) {
          var restaurants = this.aotoResearchInfo;
          var results = queryString ? restaurants.filter(this.createFilter(queryString)) : restaurants;
          // 调用 callback 返回建议列表的数据
          cb(results);
        },
        createFilter(queryString) {
          return (restaurant) => {
            return (restaurant.value.toLowerCase().indexOf(queryString.toLowerCase()) === 0);
          };
        },
        // 自动补全搜索框的选中
        handleSelect(item) {
            console.log("handleSelect");
            console.log(item);
            console.log(item.id);
            // 将item 映射到dataInfo中的item
            let checkItem = this.dataInfo.find((data)=>{
                return data.id === item.id
            })
            switch(item.type){
                case 0:
                    this.isLayerManageTabActive = 1;
                    break;
                case 1:
                    this.isLayerManageTabActive = 2;
                    break;
                case 2:
                    this.isLayerManageTabActive = 3;
                    break;
                case 3:
                    this.isLayerManageTabActive = 4;
                    break;
                case 4:    
                    this.isLayerManageTabActive = 0;
                    break;
            }
            console.log("checkItem", checkItem);
            this.$refs.treeForm.setChecked(checkItem, true)
        },
          
    }
};
</script>

<style lang='scss' scoped>
$white: #fff;
.layer-operation-items-operate {
    .loio-config {
        position: absolute;
        right: 0.6rem;
        bottom: 0;
        width: 1.4rem;
        padding-top: 0.08rem;
        border-radius: 4px;
        @include borderSolid(1px, "op2MainColor");
        background-color: #051d28;
        z-index: 9999;
        &-items {
            display: flex;
            justify-content: center;
            align-items: center;
            width: 1.4rem;
            height: 0.32rem;
            margin-bottom: 0.08rem;
            background-color: rgba(5, 29, 40, 1);
            color: $white;
            cursor: pointer;
            &.active,
            &:hover {
                @include fontColor("mainColor");
            }
        }
    }
    .loio-manage {
        box-sizing: border-box;
        position: fixed;
        top: 0.64rem;
        right: 0;
        height: 100%;
        width: 3.2rem;
        background-color: rgba(5, 29, 40, 0.6);
        user-select: none;
        z-index: 401;
        &-top {
            display: flex;
            align-items: center;
            justify-content: space-between;
            height: 0.4rem;
            padding: 0 0.2rem;
            @include borderSolidBottom(1px, "op2MainColor");
            @include backgroundColor("op04MainColor");
            color: $white;
            :nth-child(2) {
                @include fontColor("mainColor");
            }
        }
        &-change {
            display: flex;
            align-items: center;
            justify-content: space-around;
            height: 0.4rem;
            margin-bottom: 0.16rem;
            @include borderSolidBottom(1px, "op3MainColor");
            color: rgba($color: $white, $alpha: 0.8);
            &-tab {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 20%;
                height: 100%;
                cursor: pointer;
                &.active {
                    @include borderSolidBottom(2px, "mainColor");
                }
            }
        }
        // &-tree {
        // }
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
    }

    ::-webkit-scrollbar {
        display: none;
    }
    /deep/.el-drawer {
        top:0.7rem;

        width: 3.2rem !important;
        background: none;
    }

    /deep/.el-drawer__wrapper {
        position: fixed;
        right: 0rem;
        top: 0rem;
        left: initial;
        z-index: 401;
        user-select: none;
        width: 3.2rem !important;
        background: rgba(5, 29, 40, 0.6);
        height: 100%;
        box-sizing: border-box;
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
    /deep/.el-checkbox__inner::after,/deep/.el-checkbox__inner::before {
        border-color: #051b34;
    }

    // /deep/.el-tree-node__expand-icon {
    //     display: none;
    // }
    /deep/.el-tree-node__content {
        margin-left: 0.2rem;
    }
}
</style>