<template>
    <!-- <div 
            :is="is" 
            v-for="(item, k) in test" 
            v-if
            v-pre
            id
            ref
            :key
            v-modal
            :custom
            @click
            v-hmlt
        >元素属性顺序</div> -->
    <div class="layer-operation" :style="styleObj">
        <LayerOperationItems
            :layerOperationItems="layerOperationItems"
            @handle-layer-operation-click="handleLayerOperationClick"
            @toolState="handleToolState"
        />
        <LayerOperationItemsOperate
            ref="tree"
            :mold="mold"
            :alpha="alpha"
            :treeData="treeData"
            :mapConfig="mapConfig"
            :layerManageItems="layerManageItems"
            :isShowMapConfig="isShowMapConfig"
            :isShowLayerManage="isShowLayerManage"
            @handle-preload-modal="handlePreloadModal"
            @handle-flyto-entity="handelFlytoEntity"
            @handle-other-type-flyto-position="handleOtherTypeFlytoPosition"
            @handle-remove-air="handleRemoveAir"
            @handle-del-entity="handleDelEntities"
            @handle-map-change="handleMapChange"
            @handle-layer-operation-click="handleLayerOperationClick"
        />
        <!-- @handle-change-layer-manage="handleChangeLayerManage" -->
    </div>
</template>

<script>
import LayerOperationItems from "./LayerOperationItems";
import LayerOperationItemsOperate from "./LayerOperationItemsOperate";
import {
    SCREENAGE,
    TERRAIN,
    MODAL,
    OTHER,
    LAYER_CONFIG,
    MAP_CONFIG
} from "./enum";

export default {
    name: "layer-operation",
    components: {
        LayerOperationItems,
        LayerOperationItemsOperate
    },
    // filters: {},
    // extends: {},
    // mixins: {},
    // inheritAttrs: false,
    // model: {},
    props: {
        mold:Number,
        styleObj: {
            type: Object,
            default: () => {}
        },
        alpha: {
            type: Boolean,
            default: false
        },
        layerOperationConfigType: {
            type: String,
            required: true,
            default: "live"
        }
    },
    mounted() {
        if(this.mold && this.mold===1) {
            this.layerManageItems.unshift(this.layerManageItems.splice(4,1)[0])
        }
    },
    data() {
        return {
            is3D: false,
            isShowLayerManage: false,
            isShowMapConfig: false,
            treeData: [],
            layerOperationItems:
                LAYER_CONFIG[this.layerOperationConfigType].operateion,
            mapConfig: this.$store.state.mapCfg, //MAP_CONFIG,
            layerManageItems: LAYER_CONFIG[this.layerOperationConfigType].manage
        };
    },
    created() {
        this.getLayerManageRes();
    },
    methods: {
        handleMapChange(item, index) {
            this.$emit('handle-map-change', item, index)
        },
        handleToolState(state) {
          this.$emit('toolState', state)
        },
        handleLayerOperationClick({ operationType, operationToogle, i, item }) {
            this.$refs.tree.layerStatus = true;
            this.$set(this.layerOperationItems, i, {
                ...this.layerOperationItems[i],
                isToogle: !this.layerOperationItems[i].isToogle
            });
            if (operationType === "transform") {
                this.$emit("handle-transform-dimension", operationToogle);
            }


            if (operationType === "manage") {
                // if (!operationToogle && !this.treeData.length)
                this.isShowMapConfig = false;
                this.isShowLayerManage = !this.isShowLayerManage;
                this.$emit('handle-show-layer-manage',this.isShowLayerManage)
            }
            if (operationType === "config") {
                this.isShowLayerManage = false;
                this.isShowMapConfig = !this.isShowMapConfig;
            }
        },
        // handleChangeLayerManage(type) {
        //     if ()
        // },
        async getLayerManageRes() {
            try {
                const {
                    code,
                    param: { gisdataFileRouteEntityList = [] },
                    msg
                } = await this.$post("/gisdataFileRoute/listFileRouteBy", {
                    source: 0
                });
                if (code === 20000) {
                    this.treeData = gisdataFileRouteEntityList.map(item => {
                        if (item.type !== OTHER && item.isPreload) {
                            this.handlePreloadModal(item);
                        }

                        return {
                            ...item,
                            firstRender: true,
                            firstCheck: false,
                            nestInfo:
                                item.type === OTHER && item.taskEntityList
                                    ? transformTaskEntityList(
                                          item.taskEntityList
                                      )
                                    : item.taskEntityList
                            // nestInfo: item.taskEntityList,
                        };
                    });
                    // console.log("treeData:", this.treeData)
                    this.getNestList(this.treeData);
                    
                    const transformTaskEntityList = taskList => {
                        return taskList.map(item => {
                            return {
                                ...item,
                                tasktype: item.type,
                                type: 3,
                                nestInfo: null,
                                disabled: false
                            };
                        });
                    };
                } else {
                    this.$message.error(msg);
                }
            } catch (e) {
                console.error(e);
            }
        },
        getNestList(data) {
          this.$get("/nest/list/nest/region").then((res) => {
            let nestList = [...res.param.list];
            nestList.forEach((item) => {
              item.name = item.nestName;
              item.type = 3;
              item.disabled = false;
              item.nestInfo = null;
              item.id = 'nest,' + item.nestId;
              item.level = 1;
            });
            this.treeData = [...data, ...nestList];
          });
        },
        handlePreloadModal(preloadInfo) {
            this.$emit("handle-preload-modal", preloadInfo);
        },
        handelFlytoEntity(id, type) {
            this.$emit("handle-flyto-entity", id, type);
        },
        handleOtherTypeFlytoPosition(positionOrId) {
            this.$emit("handle-other-type-flyto-position", positionOrId);
        },
        handleRemoveAir(id) {
            this.$emit("handle-remove-air", id);
        },
        handleDelEntities(id, type) {
            this.$emit("handle-del-entity", id, type);
        }
    }
};
</script>

<style lang='scss' scoped>
.layer-operation {
    position: absolute;
    right: 0.25rem;
    bottom: 0.2rem;
    z-index: 1000;
    width:0.42rem;
    transition: cubic-bezier(0, 0, 0.2, 1) .2s;
}
</style>