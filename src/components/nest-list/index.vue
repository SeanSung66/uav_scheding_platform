<template>
    <TabsListWrap
        :ctrlCenter="ctrlCenter"
        :isHide="isResultHide"
        :nestOrAppId="nestOrAppId"
        :nestOrAppName="nestOrAppName"
        @handle-cur-tab-item="showTask"
        @handleTabsChange="handleTabsChange"
        @mold="handleMold"
        @handle-set-device-height="handleSetDeviceHeight"
        @handleHasOneSmart="handleHasOneSmart"
    >
        <template v-slot:station="props">
            <div
                v-if="from && Number(role) === 0"
                class="device-add"
                @click="handleAdd(props.type)"
            >
                添加基站
            </div>
            <div class="empty-tips" v-show="!props.targetNestList.length && props.loadingList">
                <i class="el-icon-loading"></i>
                <span>加载中...</span>
            </div>
            <div class="empty-tips" v-show="!props.targetNestList.length && !props.loadingList">
                <span>暂无基站</span>
            </div>
            <div class="listContent">
                <NestAreaList
                    v-for="nestItem in props.targetNestList"
                    :key="nestItem.regionId"
                    :nestItem="nestItem"
                    :type="props.type"
                    :ctrlCenter="ctrlCenter"
                    :currentNest="currentNest"
                    @change-eyes="changeEyes"
                    @handle-total-start="handleTotalStart(nestItem)"
                >
                    <template v-slot:default="descProps">
                        <NestDescList
                            v-for="nest in descProps.nestItemChildren"
                            :key="nest.id"
                            :nest="nest"
                            :type="props.type"
                            :ctrlCenter="ctrlCenter"
                            :currentNest="currentNest"
                            :customClass="ctrlCenter ? 'nest-box' : ''"
                            @show-task="showTask"
                            @change-eyes="changeEyes"
                            v-show="
                                (ctrlCenter &&
                                    centerNestActiveList.includes(
                                        nest.nestStatus
                                    )) ||
                                !ctrlCenter
                            "
                        >
                            <template v-slot:status v-if="ctrlCenter || showStatus">
                                <NestStatus :nest="nest" />
                            </template>
                            <template v-slot:icon v-if="ctrlCenter">
                                <span
                                    class="nest-arow"
                                    @click.stop="flyto(nest)"
                                ></span>
                            </template>
                        </NestDescList>
                    </template>
                </NestAreaList>
            </div>
        </template>
        <template v-slot:drone="props">
            <div
                class="device-add"
                v-if="from && Number(role) === 0"
                @click="handleAdd(props.type)"
            >
                添加终端设备
            </div>
            <div class="empty-tips" v-show="!props.targetNestList.length && props.loadingList">
                <i class="el-icon-loading"></i>
                <span>加载中...</span>
            </div>
            <div class="empty-tips" v-show="!props.targetNestList.length && !props.loadingList">
                <span>暂无移动终端</span>
            </div>
            <div class="listContent">
                <NestAreaList
                    v-for="nestItem in props.targetNestList"
                    :key="nestItem.regionId"
                    :type="props.type"
                    :nestItem="nestItem"
                    :ctrlCenter="ctrlCenter"
                    :currentNest="currentNest"
                    @change-eyes="changeEyes"
                >
                    <template v-slot:default="descProps">
                        <NestDescList
                            v-for="nest in descProps.nestItemChildren"
                            :key="nest.id"
                            :type="props.type"
                            :ctrlCenter="ctrlCenter"
                            :currentNest="currentNest"
                            :nest="nest"
                            :customClass="ctrlCenter ? 'nest-box' : ''"
                            @show-task="showTask"
                            @change-eyes="changeEyes"
                            v-show="
                                (ctrlCenter &&
                                    centerNestActiveList.includes(
                                        nest.nestStatus
                                    )) ||
                                !ctrlCenter
                            "
                        >
                            <template v-slot:status v-if="ctrlCenter">
                                <NestStatus :nest="nest" />
                            </template>
                            <template v-slot:icon v-if="ctrlCenter">
                                <span
                                    class="nest-arow"
                                    @click.stop="flyto(nest)"
                                ></span>
                            </template>
                        </NestDescList>
                    </template>
                </NestAreaList>
            </div>
        </template>
    </TabsListWrap>
</template>
<script>
import TabsListWrap from "./components/tabs-list-wrap";
import NestAreaList from "./components/nest-area-list/index";
import NestDescList from "./components/nest-area-list/nest-desc-list";
import NestStatus from "./components/nest-status";

export default {
    props: {
        isResultHide: Boolean,
        from: {
            type: String,
            default: ""
        },
        ctrlCenter: {
            type: Boolean,
            default: false
        },
        // 批量任务用来显示基站状态，ctrlCenter调用的地方比较多，避免其他功能被影响
        showStatus: {
            type: Boolean,
            default: false
        },
        centerNestActiveList: {
            type: Array,
            default: function() {
                return [];
            }
        },
        nestOrAppId: {
            // 默认选择的机巢或者移动终端id
            type: Number,
            default: -1
        },
        nestOrAppName: {
            // 有nestOrAppId的话就有是基站还是移动终端
            type: String,
            default: ""
        },
        // targetNestList: Array
    },
    components: {
        TabsListWrap,
        NestAreaList,
        NestDescList,
        NestStatus
    },
    data() {
        return {
            role: localStorage.getItem("role"),
            timer: null,
            currentNest: -1,
            targetNestList: []
        };
    },
    methods: {    
        //  只有一台设备的时候隐藏设备列表
        handleHasOneSmart(){
            this.$emit('handleHasOneSmart', true)
        },
        changeEyes(nest) {
            this.$emit("changeEyes", nest);
        },
        handleMold(mold) {
            this.$emit("mold", mold);
        },
        handleTabsChange(list, targetNestList) {
            this.$emit("handleTabsChange", list, targetNestList);
        },
        handleAdd(type) {
            this.$emit("add-device", type);
        },
        showTask(nest, type) {
            this.currentNest = nest ? nest.id : -1;
            let nestPosition = nest ? [nest.lon, nest.lat, 1] : [];
            // let unitId = nest ? nest.unitId : null;
            this.$emit("nestInfo", this.currentNest, nestPosition, type, nest);
            // console.log("showNestLive 1, nest: " + nest)
            this.$emit("showNestLive", nest);
        },
        handleSetDeviceHeight(deviceHeight) {
            this.$emit("handle-set-device-height", deviceHeight);
        },
        flyto(nest) {
            this.$emit("flyto", nest);
        },
        handleTotalStart(targetList) {
            const missionNestList = targetList.children
                .filter(item => item.showStatus)
                .map(item => item.id);

            this.$confirm("此操作将一键下发多任务, 是否继续?", "提示", {
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                type: "warning",
                closeOnClickModal: true
            })
                .then(async () => {
                    const { code, msg } = await this.$post(
                        "/mission/multi/nest/concurrent/mission",
                        {
                            regionId: targetList.regionId,
                            nestIdList: missionNestList
                        }
                    );

                    if (code !== 20000) {
                        return this.$message.error(msg);
                    }

                    this.$message.success(msg);
                })
                .catch(() => {
                    this.$message.info("取消一键下发任务！");
                });
        }
    }
    // mounted(){
    //   console.log(this.ctrlCenter);
    // }
};
</script>
<style lang="scss" scoped>
.device-add {
  width: 2.08rem;
  height: 0.32rem;
  line-height: 0.32rem;
  margin: 0.08rem auto;
  text-align: center;
  @include fontColor("mainColor");
  border-radius: 4px;
  @include borderSolid(1px, "mainColor");
  cursor: pointer;
}
.empty-tips {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    height: calc(100% - .65rem);
    font-size: .14rem;
    @include fontColor("mainColor");
    .el-icon-loading{
        margin-bottom: .05rem;
        font-size: .24rem;
    }
}
.listContent{
    height: calc(100% - .65rem);
    overflow: auto;
    &::-webkit-scrollbar {
        display: none;
    }
}

</style>
