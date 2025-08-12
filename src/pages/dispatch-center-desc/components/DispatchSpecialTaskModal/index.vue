<template>
    <ModalBox>
        <div v-loading="taskLoading" class="dispatch-task-modal">
            <div class="main-title">特殊巡检</div>
            <div class="close" @click="handleTaskModalHide"></div>
            <div class="main">
                <div class="left-list" :class="[shrink ? 'small' : '']">
                    <!-- <div class="title">20211104_0001特巡</div> -->
                    <MissionName
                        :missionName="submitObj.name"
                        @change="handelMissionNameChange"
                    />
                    <div class="title">设备台账</div>
                    <div class="tree">
                        <el-tree
                            class="patrolDot_tree"
                            node-key="id"
                            ref="patrolDotTree"
                            show-checkbox
                            v-loading="lineLoading"
                            :data="deviceList"
                            :props="defaultProps"
                            :default-checked-keys="defaultDeviceKeys"
                            @check="changeDevice"
                        >
                        </el-tree>
                    </div>
                    <div class="bottom">
                        <div class="device-count">已选择{{chooseDevice.length}}个设备</div>
                        <div class="btn">
                            <div class="reset" @click="reset">重置</div>
                            <div class="exe" @click="exeMission">执行任务</div>
                        </div>
                    </div>
                    <div class="shrink" @click="shrinkList">
                        <img :src="require('../../../air-plan/components/images/' + this.$store.state.themes + '/double-'+ imgurl +'.svg')" alt="" />
                    </div>
                </div>
                <div class="map" :class="[shrink ? 'large' : '']">
                    <div class="container" id="container">
                        <Erath
                            ref="earth"
                            from="monitor"
                            :nestLists="nestDesc"
                        ></Erath>
                    </div>
                    <div class="param">
                        <div class="airparam">
                            <div class="item" v-for="(item) in airEditList" :key="item.type">
                                <div class="text">{{item.name}}</div>
                                <div class="unit">{{item.unit}}</div>
                                <el-input-number 
                                    size="mini"
                                    v-model="item.value" 
                                    controls-position="right"
                                    :min="item.range[0]" 
                                    :max="item.range[1]"
                                    @change="handleChange(item)" 
                                >
                                </el-input-number>
                            </div>
                        </div>
                        <div class="idfparam">
                            <div class="idf-title">选择识别类型</div>
                            <div class="idf-list">
                                <el-checkbox-group :value="photoPropList">
                                    <el-checkbox
                                        v-for="(item, i) in checkboxOptions"
                                        :label="item.label"
                                        :key="i"
                                        @change="handleCheckedChange(item.label)"
                                    >
                                        {{ item.name }}
                                    </el-checkbox>
                                </el-checkbox-group>
                            </div>
                        </div>
                    </div>
                    <div class="info">
                        <div class="item" v-for="item in infoList" :key="item.name">
                            <div class="val">{{item.name==='航线总长' ? (item.value > 0 ? item.value.toFixed(1) : item.value) : item.value}}{{item.name==='航线总长'?"m":item.name==="预计时间"?"min":""}}</div>
                            <div class="name">{{item.name}}</div>
                        </div>
                    </div>
                    <!--地图工具-->
                    <!-- 地图切换开关 -->
                    <div class="change-layer-box" @click.stop="layer_cg = !layer_cg">
                        <img :src="require(`../../../air-plan/components/images/${$store.state.themes}/map.svg`)" alt="" />
                    </div>
                    <MapSwitch
                        class="change-lays"
                        v-show="layer_cg"
                        @mapChange="mapchange"
                    />
                    <div class="change-layer-box-e" title="显示隐藏禁飞区" @click="changeBanFly">
                        <img v-if="!banFlyStatus" src="../../../air-plan/components/images/banFly.svg" alt="" class="icon"/>
                        <img v-else :src="require(`../../../air-plan/components/images/${$store.state.themes}/banFly.svg`)" alt="" class="icon"/>
                    </div>
                    <div
                        class="change-layer-box-b"
                        @click="layer_management = !layer_management"
                    >
                        <img :src="require(`../../../air-plan/components/images/${$store.state.themes}/tab-layer.svg`)" alt="" />
                    </div>
                    <!-- 二三维切换 -->
                    <div class="change-layer-box-c" @click="handleSceneMode">
                        <span v-if="!is3D">3D</span>
                        <span v-if="is3D">2D</span>
                    </div>
                    <div class="change-layer-box-d">
                        <MeasureTools
                            ref="measureTools"
                            :viewerStr="'viewerLine'"
                            :measureIconShow="true"
                        >
                        </MeasureTools>
                    </div>
                </div>
            </div>
            <!-- 图层列表 -->
            <LayerTree
                ref="layerTree"
                v-show="layer_management"
                @handle-check="handleCheck"
                @handle-remove-layer="hadleRemoveLayer"
                @handle-flyto-layer="handleFlytoLayer"
            ></LayerTree>
        </div>
    </ModalBox>
</template>

<script>
import { TaskHttp } from "../../unit/http";

import ModalBox from "@/components/modal-box";
import Erath from "../../../air-plan/components/earth";
import LayerOperation from "@/components/layer-operation";
import MissionName from "../../../air-plan/components/common/missionName";
import MapSwitch from "@/components/common/mapSwitch";
import LayerTree from '../../../air-plan/components/common/layer';
import MeasureTools from "@/components/common/measureTools";
import { hopRoute } from '../../../air-plan/components/js/hopRoute';

export default {
    name: "DispatchSpecialTaskModal",
    components: {
        ModalBox,
        Erath,
        LayerOperation,
        MissionName,
        MapSwitch,
        LayerTree,
        MeasureTools
    },
    props: {
        nestDesc: {
            type: Object,
            require: true
        },
        unitId: {
            type: Number,
            require: true,
            default: -1
        }
    },
    data() {
        return {
            defaultProps: {
                children: 'children',
                label: 'name'
            },
            deviceList: [], // 设备列表
            originalDeviceList: [],  // 原始设备列表
            flightNumListValue: [], // 架次选中列表value
            flightNumColor:[
                {
                    name:'yellow',
                    color: "0xff00ddff", // 适合画航线的颜色格式
                },
                {
                    name:'blue',
                    color: "0xfff1ff11"
                },
                {
                    name:'green',
                    color: '0xff32c93a'
                }
            ],  // 架次颜色
            minStartStopAlt: 0,
			maxStartStopAlt: 500,
            isEdit: false, // 是否编辑
            allowSubmit: false, // 是否已经生成航线
            lineLoading: false, // 生成航线loading标识
            taskLoading: false, // 生成航线loading标识
            defaultDeviceKeys: [], // 编辑下默认选中
            // allowSubmit: false,
            chooseDevice:[], // 已选的设备
            shrink: false,
            submitObj: { // 提交任务参数
                mold: 0,
                unitId: null,
                name: "", // 任务名称
                description:"", // 任务描述
                startStopAlt: 100, // 起降高度
                autoFlightSpeed: 15, // 飞行速度
                speed: 15,
                taskType: 4, // 动态规划标识
                airLineType: 2,  //航线类型
                headingMode: "AUTO",
                nestId: this.editNestId || 1, // 基站ID
                lineList: [], // 航线列表
                tagId: null, // 标签
            },
            airEditList: [
                {
                    name: "起降高度",
                    type: "startStopAlt",
                    value: 100,
                    range: [0, 499],
                    unit: "m"
                },
                {
                    name: "往返速度",
                    type: "autoFlightSpeed",
                    value: 15,
                    range: [1, 15],
                    unit: "m/s"
                },
                {
                    name: "飞行速度",
                    type: "speed",
                    value: 15,
                    range: [1, 15],
                    unit: "m/s"
                }
            ],
            checkboxOptions: JSON.parse(localStorage.getItem('taskCheckedList')),
            photoPropList: [],
            imgurl: 'left',
            infoList: [
                {
                    name: "航点数量",
                    value: 0
                },
                {
                    name: "航线总长",
                    value: 0
                },
                {
                    name: "预计时间",
                    value: 0
                },
                {
                    name: "拍照数",
                    value: 0
                }
            ],
            misName: "",
            layer_cg: false,
            banFlyStatus: false,
            layer_management: false,
            mapactive: 0,
            is3D: false,
            taskCurList: [],
        };
    },
    mounted() {
        this.handleSceneMode();
        this.getDeviceList();
        this.$refs.earth.drawNest([this.nestDesc.lon, this.nestDesc.lat, this.nestDesc.alt], this.nestDesc);
        // setTimeout(() => {
        //     this.$refs.earth.flytoNest();
        // }, 100);
        this.checkboxOptions = this.checkboxOptions.map(
            item => this.$isAuth(item.name) && item
        );
        let date = new Date();
        this.submitObj.name = `${date.getFullYear()}${date.getMonth()+1}${date.getDate()>9?date.getDate():"0"+date.getDate()}_${date.getHours()>9?date.getHours():"0"+date.getHours()}${date.getMinutes()>9?date.getMinutes():"0"+date.getMinutes()}特巡`;
        // this.submitObj.mold = this.mold;
		this.submitObj.unitId = this.unitId;
		this.submitObj.nestId = this.nestDesc.id;
    },
    computed: {
        
    },
    methods: {
        // 获取设备列表
        getDeviceList(){
            console.log("this.nestDesc", this.nestDesc);
            this.$post(`/device/list/${this.nestDesc.id}`).then((res)=>{
                if(res.code == 20000) {
                    this.originalDeviceList = res.param.list
                    this.deviceList = this.toTreeByRecursion(this.originalDeviceList,'id', 'parentId', 0, 'children')
                    console.log(this.deviceList);
                } else{
                    this.$message.error(res.msg);
                }
            })
        },
        // 把数据整理为树形结构
        toTreeByRecursion ( source = [], idField = 'id', parentIdField = 'parentId', parentIdNoneValue = '', childrenField = 'children') {
            // 对源数据深度克隆
            const cloneData = JSON.parse(JSON.stringify(source))
            return cloneData.filter(parent => {
                if(this.isEdit){   // 如果是修改任务则不让设备做选择
                    parent.disabled = true
                }
                // 返回每一项的子级数组
                const branchArr = cloneData.filter(child => parent[idField] === child[parentIdField])
                // 如果存在子级，则给父级添加一个children属性，并赋值，否则赋值为空数组
                if (branchArr.length > 0) {
                    parent[childrenField] = branchArr
                } else {
                    parent[childrenField] = []
                    // parent.name = parent.name + parent.name + parent.name;
                }
                return parent[parentIdField] === parentIdNoneValue // 返回第一层
            })
        },
        // 处理空叶子节点
        // settleLeafNode(treedata) {
        //     if (treedata && treedata.children) {
        //         if (treedata.children.length === 0) {
        //             delete treedata.children;
        //             treedata.isLeaf = true;
        //         } else {
        //             for (let i=0; i<treedata.children.length; i++) {
        //                 this.settleLeafNode(treedata.children[i]);
        //             }
        //         }
        //     }
        // },
        handleTaskModalHide() {
            this.$emit("handle-task-modal-hide");
        },
        handelFlytoEntity(id, type) {
            this.$refs.earth.flyToEntity(id, 2, type);
        },
        handleChange({ type, value }) {
            this.submitObj[type] = value;
        },
        // 生成航线
        createAirLine(){
            if(this.isEdit){  // 修改任务状态不允许生成航线
                return
            }
            if(!this.chooseDevice.length){
                // this.$message.error("请选择设备");
                this.infoList.forEach(item=>item.value=0);
                return
            }
            // this.$emit("airPointList",[])
            this.lineLoading = true
            this.$post('/task/get/dynamic/airline', {
                    nestId: this.submitObj.nestId,
                    deviceIds: this.chooseDevice
                }, { "Content-type": "application/json" }
            ).then(res => {
                if(res.code == 20000){
                    this.submitObj.lineList = res.param.lineLists;
                    this.submitObj.startStopAlt = Number(res.param.highestAlt.toFixed(0)) - this.nestDesc.alt || 0;
                    this.minStartStopAlt = Number(res.param.highestAlt.toFixed(0));
                    this.maxStartStopAlt = Number(res.param.highestAlt.toFixed(0))+500;
                    // console.log(this.minStartStopAlt);
                    // debugger;
                    this.drawAirLine()
                } else {
                    this.$message.error(res.msg);
                }
                this.lineLoading = false
            }).catch((err)=>{
                this.$message.error(err);
                this.lineLoading = false;
            });
        },
        // 画航线
        drawAirLine(){
            // 没有航线就直接返回
            if(!this.submitObj.lineList.length){
                return
            }
            let pointCount = 0  // 总的航点数量
            let predictMiles = 0  // 总的航线总长
            let predictFlyTime = 0  // 总的预计时间
            let photoCount = 0  // 总的拍照数
            this.flightNumListValue = this.submitObj.lineList.map((item,key)=>{
                pointCount = pointCount + Number(item.pointCount)
                predictMiles = predictMiles + Number(item.predictMiles)
                predictFlyTime = predictFlyTime + Number(item.predictFlyTime)
                photoCount = photoCount +  Number(item.photoCount)
                let airLineList = []  // 每项航线的列表
                item.airLineList.forEach((airLine,index)=>{
                    airLineList.push(airLine.aircraftLocationLongitude)
                    airLineList.push(airLine.aircraftLocationLatitude)
                    airLineList.push(airLine.aircraftLocationAltitude)
                    if(index == item.airLineList.length - 1){
                        this.drawAirLineInEarth(airLineList, this.flightNumColor[key%this.flightNumColor.length].color, item.id);
                        // console.log("draw air");
                    }
                })
                return item.id
            })
            this.allowSubmit = true;
            // debugger;
            // this.$emit("showInfoBox",{
            //     pointCount,
            //     predictMiles,
            //     predictFlyTime,
            //     photoCount
            // })
            // 填充航线信息
            [pointCount, predictMiles, predictFlyTime, photoCount].forEach((item, index)=>{
                this.infoList[index].value = index === 2 ? (item / 60).toFixed(1) : item;
            });
        },
        drawAirLineInEarth(airPointList, color, key) {
            !airPointList.length && this.$refs.earth.removeAir();
            this.$refs.earth.drawAirs(airPointList, color, key, false);
        },
        // 执行任务
        exeMission(){
            if(!this.submitObj.name.trim().length){
                this.$message.error("请输入任务名称")
                return
            }
            if(!this.allowSubmit && !this.isEdit){
                this.$message.error("请先对目前选择的设备生成航线后再进行保存任务的操作");
                return
            }
            this.taskLoading = true;
            this.$post('/task/save/dynamic/airline', this.submitObj).then(async res => {
                if(res.code == 20000){
                    try {
                        await this.handleTaskListTask();
                        const emitTaskList = this.taskCurList.filter(item => item.id === res.param.taskId);
                        this.$emit("handle-select-checked-task", emitTaskList, true);
                        this.taskLoading = false;
                        this.goBack();
                    } catch(err) {
                        this.$message.error(err);
                        this.taskLoading = false;
                    }
                } else {
                    this.taskLoading = false;
                    this.$message.error(res.msg);
                }
            });
        },
        // 返回
        goBack(){
            this.allClear();
            this.handleTaskModalHide();
            // this.$emit('showPlan', true)
        },
        // 选中设备
        changeDevice(currentNode, checkedKeys, halfCheckedNodes, halfCheckedKeys){
            this.allowSubmit = false;
            this.clear();
            let checkNodes = this.$refs.patrolDotTree.getCheckedNodes();  // 选中的节点
            let deviceCheckNodes = checkNodes.filter(item => {
                return !item.children.length;
            })
            this.chooseDevice = deviceCheckNodes.map((item)=>{
                return item.id;
            })
            this.createAirLine();
        },
        async handleTaskListTask(taskId = 0) {
            const [err, { code, param, msg }] = await TaskHttp.taskListTask({
                taskId,
                nestId: this.nestDesc.id
            });

            if (err || code !== 20000) {
                this.taskCurList = [];
                const errMsg = msg || "获取标签任务列表错误，请重试！";
                console.error(errMsg);
                return this.$message.error(errMsg);
            }

            const { taskList } = param;
            this.taskCurList = taskList.map(item => ({
                ...item,
                active: false
            }));
        },
        reset() {
            // this.createAirLine();
            this.allClear();
            this.infoList.forEach(item=>item.value=0);
        },
        // 清空所有
        allClear(){
            this.$refs.patrolDotTree.setCheckedKeys([]);
            this.allowSubmit = false;
            this.clear();
        },
        // 清空已选
        clear(){
            // this.$emit("showInfoBox")
            this.flightNumListValue = [] 
            this.submitObj.lineList = []
            this.chooseDevice = []
            this.drawAirLineInEarth([])
        },
        shrinkList() {
            this.shrink = !this.shrink;
            this.imgurl = !this.shrink ? "left" : "right";
        },
        handleCheckedChange(val, i) {
            this.photoPropList = this.photoPropList.includes(val)
                ? this.photoPropList.filter(item => item !== val)
                : [...this.photoPropList, val];
        },
        handelMissionNameChange(val) {
            this.misName = val;
        },
        mapchange(mapList, i) {
            // this.mapactive = i;
            this.$refs.earth.handleSwitchMap(mapList, i, 0);
        },
        changeBanFly() {
            this.banFlyStatus = !this.banFlyStatus;
            this.$nextTick(()=>{
                this.$refs.earth.showBanFly(this.banFlyStatus)
                // this.$refs.earth.changeFenceShow()
            })
        },
        handleSceneMode() {
            this.is3D = !this.is3D;
            this.$refs.earth.changeSceneMode(this.is3D);
        },
        // 图层管理-勾选
        handleCheck(item) {
            if (item.type == 2) {
                this.$refs.earth.addModel(
                    {
                        modelDirPath: item.route,
                        modelExtraParam: 1,
                    },
                    item.id
                );
            } else if (item.type == 1) {
                let url = item.route;
                this.$refs.earth.initTerrain(url);
            } else if (item.type == 0) {
                let range = item.layerRange ? JSON.parse(item.layerRange) : null;
                this.$refs.earth.orthophoto(item.route, item.id, range, item.hierarchy, item.viewAltitude);
            } else if (item.type == 4) {
                if (item.route.substr(item.route.length - 4, 4) == 'json') {
                    // this.toggleTubeJson(id, name);
                    this.$refs.earth.toggleTubeJson(item.id, item.name);
                } else {
                    this.$refs.earth.toggleKml(item.id, item.route);
                }
            } else if (item.type == 3) {
                this.$refs.earth.drawAir(item.airPointList, false, item.id)
            }
        },
        // 图层管理-移除
        hadleRemoveLayer(item) {
            if (item.type == 3 && item.nestInfo == null) {
                this.$refs.earth.delentities(item.id, item.type);
            } else {
                this.$refs.earth.delentities(item.id, item.type);
            }
        },
        // 图层管理-定位
        handleFlytoLayer(data) {
            if (data.latitude == null) {
                this.$refs.earth.flyToLayerEntity(data.id, 2, data.type);
            } else {
                let position = [data.longitude, data.latitude, data.altitude];
                this.$refs.earth.flyToPosition(position, 2);
            }
        },
    }
};
</script>

<style lang='scss' scoped>
@import "../../base.scss";

.dispatch-task-modal {
    position: relative;
    width: pxToRem(1314px);
    height: pxToRem(778px);
    @include borderSolid(0px, "op2MainColor");
    // background-color: $baseBackgroundColor;
    outline: none;
    color: #fff;
    font-size: pxToRem(16px);
    background-image: url("../../image/specialTaskbg.png");
    background-repeat: no-repeat;
    background-size: pxToRem(1314px) pxToRem(778px);
    overflow: hidden;
    /deep/.el-tabs__item.is-active {
        @include fontColor("mainColor");
    }
    /deep/.el-tabs__item {
        color: rgba(255, 255, 255, 0.6);
        padding-left: 0.5rem;
    }
    /deep/.el-tabs__active-bar {
        //   width: 1rem !important;
        //   left: -0.3rem;
        @include backgroundColor("mainColor");
    }
    /deep/.el-tabs__item:hover {
        @include fontColor("mainColor");
    }
    /deep/.el-tabs__nav-wrap::after {
        @include backgroundColor("op2MainColor");
    }
    /deep/ .el-loading-mask {
        background-color: rgba(255, 255, 255, 0.1);
    }
    .main-title {
        position: absolute;
        top: .07rem;
        left: 50%;
        transform: translateX(-51%);
        width: 1rem;
        height: .2rem;
        text-align: center;
        line-height: .2rem;
    }
    .close {
        position: absolute;
        top: .09rem;
        right: .17rem;
        width: .14rem;
        height: .14rem;
        background: $baseColorOpacityz1pct;
        &:hover {
            cursor: pointer;
        }
    }
    .main {
        position: absolute;
        right: .17rem;
        top: .36rem;
        height: 7.2rem;
        width: calc(100% - .34rem);
        @include borderSolid(1.7px, "op2MainColor");
        // border: 1.7px solid rgba(28, 193, 255, .6);
        .left-list {
            position: absolute;
            left: 0;
            top: 0;
            height: 100%;
            width: 3.2rem;
            transition: all .3s;
            background: #051D28;
            .title {
                height: .4rem;
                border-bottom: 1px rgba(28, 193, 255, .2) solid;
                border-top: 1px rgba(28, 193, 255, .2) solid;
                line-height: .4rem;
                padding-left: .16rem;
            }
            .tree {
                .patrolDot_tree {
                    background: none;
                    overflow: auto;
                    height: calc(7.2rem - 1.7rem);
                    padding-right: .1rem;
                    &::-webkit-scrollbar {
                        width: 5px;
                        height: 5px;
                    }
                    &::-webkit-scrollbar-thumb {
                        border-radius: 5px;
                        @include backgroundColor("op2MainColor");
                    }
                    /deep/ .el-tree-node__label{
                        color: #fff;
                        // width: 2rem;
                        // overflow-x: auto;
                        // overflow: hidden;
                        // text-overflow: ellipsis;
                        // -o-text-overflow: ellipsis;
                        white-space: normal;
                        // &:hover {
                        //     overflow: visible;
                        //     white-space: inherit;
                        // }
                    }
                    /deep/ .el-tree-node__content{
                        height: 100%;
                        &:hover{
                            background: none;
                        }
                    }
                    /deep/ .el-tree-node__expand-icon{
                        @include fontColor("mainColor");
                    }
                    /deep/ .is-leaf {
                        color: transparent !important;
                    }
                    /deep/ .el-checkbox__input.is-checked .el-checkbox__inner,/deep/ .el-checkbox__input.is-indeterminate .el-checkbox__inner{
                        @include backgroundColor("mainColor");
                        @include borderColor("mainColor");
                        &::after{
                            border: 1px solid #051B34;
                            border-left: 0;
                            border-top: 0;
                        }
                        &::before{
                            background-color: #051B34;
                        }
                    }
                    /deep/ .el-tree-node:focus>.el-tree-node__content{
                        background: none;
                    }
                    /deep/ .is-leaf{
                        color: transparent;
                    }
                    
                }
            }
            .bottom {
                position: absolute;
                bottom: 0;
                left: 0;
                .device-count {
                    background: rgba(255,255,255,0.04);
                    line-height: .4rem;
                    color: #fff;
                    text-align: center;
                }
                .btn {
                    display: flex;
                    justify-content: space-around;
                    align-items: center;
                    width: 3.2rem;
                    height: 48px;
                    div {
                        height: .32rem;
                        width: 1.44rem;
                        border: 1px solid rgba(1, 1, 1, 0.60);
                        border-radius: 4px;
                        color: #fff;
                        line-height: .32rem;
                        text-align: center;
                        cursor: pointer;
                        // margin-right: .05rem;
                    }
                    .exe {
                        color: #051D28;
                        // background: rgba(28,193,255,1);
                        @include backgroundColor("mainColor");
                    }
                    .reset {
                        border: 1px solid #fff;
                    }
                }
            }
            .shrink {
                position: absolute;
                top: calc(50% - .16rem);
                right: -.16rem;
                width: .16rem;
                height: .32rem;
                z-index: 999;
                cursor: pointer;
                background: rgba(3, 31, 28, 0.8);
                img {
                    margin-top: .08rem;
                    margin-right: auto;
                    width: 0.16rem;
                }
            }
            .shrink:hover {
                background: rgba(45, 134, 167, 0.74);
            }
            /deep/ .misstion-name-wrap {
                border: none;
                .misstion-name {
                    margin-top: 0;
                }
            }
        }
        .small {
            transition: all .3s;
            left: -3.36rem;
        }
        .map {
            position: absolute;
            right: 0;
            top: 0;
            height: 100%;
            width: calc(100% - 3.2rem);
            transition: all .3s;
            background: #990;
            .container {
                width: 100%;
                height: 100%;;
            }
            .param {
                position: absolute;
                left: .1rem;
                top: .1rem;
                width: 4rem;
                // height: 3rem;
                background: rgba(5, 29, 40, 0.8);
                color: #fff;
                .airparam {
                    height: .85rem;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    border-bottom: 1px solid rgba(28, 193, 255, 0.2);
                    padding: 0 .16rem;
                    .item {
                        width: 1.1rem;
                        height: .6rem;
                        position: relative;
                        .text {
                            margin-bottom: .08rem;
                        }
                        .unit {
                            position: absolute;
                            bottom: .08rem;
                            right: .45rem;
                        }
                        /deep/ .el-input-number {
                            width: 1rem;
                            // height: .24rem;
                        }
                        /deep/ .el-input__inner {
                            padding-left: .04rem;
                            padding-right: .28rem;
                            text-align: left;
                            border-radius: .02rem;
                            color: #fff;
                            font-size: .15rem;
                            // border-right: 1px solid #fff;
                        }
                        /deep/ .el-input-number__increase {
                            background: transparent;
                            border: none;
                        }
                        /deep/ .el-input-number__decrease {
                            background: transparent;
                            border: none;
                        }
                    }
                }
                .idfparam {
                    padding-bottom: .1rem;
                    .idf-title {
                        margin: .1rem 0 .1rem .1rem;
                    }
                    .idf-list {
                        display: flex;
                        flex-wrap: wrap;
                        height: .8rem;
                        overflow: auto;
                        /deep/ .el-checkbox {
                            margin: 0 .1rem .08rem .1rem;
                            .el-checkbox__label {
                                padding-left: .05rem;
                            }
                        }
                        /deep/.el-checkbox__label {
                            padding-left: 0.1rem;
                            font-size: 0.14rem;
                            &::after {
                                width: 0.03rem;
                                height: 0.07rem;
                                left: 0.04rem;
                                top: 0.01rem;
                            }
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
                        /deep/.el-checkbox__inner::after {
                            border-color: #051D28;
                        }
                        /deep/.el-checkbox__input.is-indeterminate .el-checkbox__inner::before {
                            @include backgroundColor("mainColor");
                        }
                        /deep/.el-checkbox__inner {
                            width: 0.14rem;
                            height: 0.14rem;
                            &::after {
                                width: 0.03rem;
                                height: 0.07rem;
                                left: 0.04rem;
                                top: 0.01rem;
                            }
                        }
                        
                        /deep/ .el-checkbox__input.is-checked + .el-checkbox__label {
                            @include fontColor("mainColor");
                        }
                    }
                }
            }
            .info {
                position: absolute;
                left: 0;
                bottom: 0;
                width: 100%;
                height: 1rem;
                display: flex;
                justify-content: space-around;
                background: linear-gradient(0deg, rgba(5, 29, 40, 0.8) 0%, rgba(5, 29, 40, 0) 100%);
                .item {
                    width: 1rem;
                    height: .4rem;
                    color: #fff;
                    .val {
                        text-align: center;
                        margin: .2rem 0;
                    }
                    .name {
                        text-align: center;
                    }
                }
            }
            .change-layer-box {
                position: absolute;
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
                position: absolute;
                right: 0.8rem;
                bottom: 0.2rem;
                padding-top: 0.08rem;
                width: 1.4rem;
                background: #051d28;
                z-index: 9999;
                @include borderSolid(1px, "op2MainColor");
                opacity: 1;
            }
            .change-layer-box-e {
                position: absolute;
                right: 0.3rem;
                bottom: 2.44rem;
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
                .icon {
                    width: .2rem;
                    height: .2rem;
                }
            }
            .change-layer-box-b {
                position: absolute;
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
                position: absolute;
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
                position: absolute;
                right: 0.31rem;
                bottom: 1.88rem;
                width: 0.4rem;
                display: flex;
                border:none;
                // border-radius: 4px;
                align-items: center;
                z-index: 9999;
                cursor: pointer;
                // @include borderSolid(1px, "op5MainColor");
                color: rgba(255, 255, 255, 0.8);

                justify-content: center;
                height: 0.4rem;
                background: rgba(0, 0, 0, 0.6);
            }
            /deep/ .navigation-controls {
                display: none;
            }
            /deep/ .cesium-viewer-bottom {
                display: none;
            }
            /deep/ .cesium-viewer-animationContainer {
                display: none;
            }
            /deep/ .el-icon-arrow-down {
                color: #fff;
            }
            /deep/ .el-icon-arrow-up {
                color: #fff;
            }
        }
        .large {
            width: 100%;
            transition: all .3s;
        }
    }
}

/deep/.el-tabs {
    width: 100%;
}

/deep/.el-tabs__content {
    height: pxToRem(640px);
}

/deep/.el-tabs--top .el-tabs__item.is-top:nth-child(2) {
    padding-left: 0.4rem;
}
</style>