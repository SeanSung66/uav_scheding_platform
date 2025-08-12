<template>
    <div class="local-main">
        <div class="misstion-info">
            <div class="info-item" v-for="(item, i) in airInfoList" :key="i">
                <div class="info-name">{{ item.name }}</div>
                <div class="info-value">{{ item.value }}{{ item.unit }}</div>
            </div>
        </div>
        <div class="upload-btn">
            <div class="btn" @click="handleUpload">
                <span>上传航线</span>
            </div>
        </div>
        <!-- 默认识别类型 -->
        <div class="checkBox">
            <CheckboxSelecter
                :checkboxOptions="checkboxOptions"
                :checkboxChecked="defaultCheckboxChecked"
                @handleCheckedChange="handleDefaultCheckedChange"
            >
                <span style="display: inline-block; margin-right: 0.1rem"
                    >默认识别类型:</span
                >
            </CheckboxSelecter>
        </div>
        <Switcher @click="handleSwitch">
            <span slot="title">航点{{ " " + (pointIndex + 1) }}</span>
            <template v-slot:content>
                <div class="info-container">
                    <div v-if="pointList.length === 0" class="tips">
                        <span>暂无航点</span>
                    </div>
                    <div v-else class="point-info">
                        <!-- 拍照点 -->
                        <MissionName
                            v-show="pointList[pointIndex].waypointType === 0"
                            :missionName="pointList[pointIndex].byname"
                            @change="handelPonitNameChange"
                        >
                            <!-- v-model="pointList[pointIndex].byname" -->
                            <CheckboxSelecter
                                :isShowBorder="false"
                                :checkboxOptions="checkboxOptions"
                                :checkboxChecked="
                                    pointList[pointIndex].photoPropList
                                "
                                @handleCheckedChange="
                                    (val) =>
                                        handleCheckedChange(val, pointIndex)
                                "
                            >
                            </CheckboxSelecter>
                        </MissionName>

                        <div class="pro-txt">
                            <span>航点高度</span>
                            <span class="pro-txt-value"
                                >{{ pointList[pointIndex].pointAlt }} m</span
                            >
                        </div>
                        <div class="pro-txt">
                            <span>云台俯仰角</span>
                            <span class="pro-txt-value"
                                >{{ pointList[pointIndex].gimbalPitch }} °</span
                            >
                        </div>
                    </div>
                </div>
            </template>
        </Switcher>
        <div class="save-btn">
            <div class="btn" @click="saveTask('perform')" v-if="$isOperation() && nest.mold===0">
                <span>保存并执行</span>
            </div>
            <div class="btn" :style="{'width': $isOperation() ? '45%' : '90%'}" @click="saveTask('save')">
                <span>保存</span>
            </div>
        </div>

        <!-- 航线上传弹框 -->
        <UploadDialog
            :visible="showUpload"
            :uploadUrl="uploadUrl"
            :uploadInfo="uploadInfo"
            @response="handleResponse"
            @close="closeUploadDialog"
        >
            <span slot="dialog-title">航线上传</span>
        </UploadDialog>
    </div>
</template>

<script>
import UploadDialog from "@/components/dialog/upload";
import Switcher from "../../../common/switcher";
import MissionName from "../../../common/missionName";
import CheckboxSelecter from "../../../common/checkboxSelecter";
import { hopRoute } from '../../../js/hopRoute'
export default {
    components: {
        UploadDialog,
        Switcher,
        MissionName,
        CheckboxSelecter
    },
    props: {
        missionName: String,
        description: String,
        tagId: Number,
        identificationType: Number,
        createInfo: Object,
        editTaskInfo: Object,
        nest: Object,
        startStopAlt: Number,
        autoFlightSpeed: Number,
        speed: Number,
        uploadUrl: String,
        uploadInfo: Object,
        nestAlt: Number,
        checkboxOptions: Array,
        defaultCheckboxChecked: Array
    },
    data() {
        return {
            showUpload: false,
            isSaving: false,
            saveUrl: "/task/save/task/details",
            missionId: null,
            airLineType: 2,
            taskType: null,
            airLineMap: null,
            predictMiles: 0,
            predictFlyTime: 0,
            pointShootName: "拍照点",
            airInfoList: [
                {
                    name: "航点数量",
                    value: 0,
                    unit: ""
                },
                {
                    name: "航线总长",
                    value: 0,
                    unit: "m"
                },
                {
                    name: "预计时间",
                    value: 0,
                    unit: "min"
                },
                {
                    name: "预计拍照数",
                    value: 0,
                    unit: ""
                }
            ],
            pointIndex: 0,
            pointList: []
        };
    },

    watch: {
        creatInfo(val) {
            console.log(val);
        },
        pointList(nextVal) {
            for (let key in this.airLineMap) {
                this.airLineMap[key] = JSON.stringify(nextVal);
            }
        }
    },
    mounted() {
        console.log(this.createInfo, this.editTaskInfo);
        if (this.createInfo) {
            this.handleCreateInfo(this.createInfo);
        } else if (this.editTaskInfo) {
            console.log(this.editTaskInfo);
            this.saveUrl = "task/update/task/details";
            this.handleTaskInfo(this.editTaskInfo);
        }
    },
    methods: {
        handelPonitNameChange(val) {
            this.$set(this.pointList, this.pointIndex, {
                ...this.pointList[this.pointIndex],
                byname: val
            });
        },
        handleDefaultCheckedChange(val) {
            this.pointList = this.pointList.map(item => {
                return {
                    ...item,
                    photoPropList: val
                };
            });

            this.$emit("handleDefaultCheckedChange", val);
        },
        handleCheckedChange(val, i) {
            this.pointList = this.pointList.map((item, j) => {
                if (i === j) {
                    return {
                        ...item,
                        photoPropList: val
                    };
                }
                return item;
            });
        },
        // 新建任务，处理相关信息
        handleCreateInfo(createInfo) {
            this.taskType = createInfo.taskType;
        },
        // 处理任务相关信息
        handleTaskInfo(editInfo) {
            const {
                id,
                airLineMap,
                airLineType,
                pointCount,
                airLineLength,
                predictMiles,
                predictFlyTime,
                photoCount,
                taskType,
                highestAlt
            } = editInfo;

            if (highestAlt) {
                let defaultAlt = Number(highestAlt.toFixed(0));
                this.$emit("defaultAlt", defaultAlt);
            }

            this.missionId = id;
            // this.airLineMap = editInfo.airLineMap;
            this.airLineType = airLineType;
            this.taskType = taskType ? taskType : this.taskType;

            this.predictMiles = airLineLength;
            this.predictFlyTime = predictFlyTime;
            this.airInfoList[0].value = pointCount;
            if (airLineLength) {
                this.airInfoList[1].value =
                    airLineLength >= 1000
                        ? (airLineLength / 1000).toFixed(0)
                        : airLineLength.toFixed(0);
                this.airInfoList[1].unit = airLineLength >= 1000 ? "km" : "m";
            } else {
                this.airInfoList[1].value =
                    predictMiles >= 1000
                        ? (predictMiles / 1000).toFixed(0)
                        : predictMiles.toFixed(0);
                this.airInfoList[1].unit = predictMiles >= 1000 ? "km" : "m";
            }
            this.airInfoList[2].value =
                predictFlyTime >= 60
                    ? (predictFlyTime / 60).toFixed(0)
                    : predictFlyTime.toFixed(0);
            this.airInfoList[3].value = photoCount;

            this.airLineMap = {};
            for (let key in airLineMap) {
                this.airLineMap[key] = JSON.stringify(
                    this.handleAirroute(JSON.parse(airLineMap[key]))
                );
            }
        },
        // 切换航点
        handleSwitch(action) {
            if (this.pointList.length === 0) return;
            let maxIndex = this.pointList.length - 1;
            if (action == "last") {
                this.pointIndex === 0
                    ? (this.pointIndex = maxIndex)
                    : this.pointIndex--;
            } else {
                this.pointIndex === maxIndex
                    ? (this.pointIndex = 0)
                    : this.pointIndex++;
            }
        },
        // 关闭上传弹框
        closeUploadDialog(val) {
            this.showUpload = val;
        },
        // 上传航线
        handleUpload() {
            console.log("handleUpload");
            this.showUpload = true;
        },
        // 上传返回参数
        handleResponse(res) {
            let defaultAlt = Number(res.param.highestAlt.toFixed(0));
            this.$emit("defaultAlt", defaultAlt);
            this.handleTaskInfo(res.param.taskDto);
        },
        // 处理航线信息
        handleAirroute(airData) {
            let airPointList = [];
            this.pointList = airData.map(item => {
                let defaultCheckboxChecked =
                    item.photoPropList && item.photoPropList.length && item.waypointType === 0
                        ? item.photoPropList
                        : this.defaultCheckboxChecked;
                return {
                    ...item,
                    byname:
                        item.waypointType === 0
                            ? item.byname || "暂无"
                            : undefined,
                    pointAlt: item.wayPointAltitude
                        ? Number(item.wayPointAltitude).toFixed(3)
                        : Number(item.aircraftLocationAltitude).toFixed(3),
                    gimbalPitch: Number(item.gimbalPitch).toFixed(3),
                    photoPropList: defaultCheckboxChecked
                };
            });

            airData.forEach((item, i) => {
                airPointList.push(
                    item.wayPointLongitude
                        ? item.wayPointLongitude
                        : item.aircraftLocationLongitude,
                    item.wayPointLatitude
                        ? item.wayPointLatitude
                        : item.aircraftLocationLatitude,
                    item.wayPointAltitude
                        ? item.wayPointAltitude - this.nestAlt
                        : item.aircraftLocationAltitude - this.nestAlt
                );
            });

            this.$emit("airPointList", airPointList);
            return this.pointList;
        },
        // 保存任务
        saveTask(value) {
            this.$confirmBox(
                `确认设置本航线起降航高（海拔）为 ${this.startStopAlt}m 吗？请注意飞行安全。`,
                "提示",
                {
                    confirmButtonText: "确定",
                    cancelButtonText: "取消",
                    type: "info",
                    closeOnClickModal: true
                }
            ).then(async () => {
                if (this.isSaving) return;
                if (!this.airLineMap) {
                    this.msgWarning("请先上传航线！");
                    return;
                }
                if (
                    this.startStopAlt -
                        this.pointList[0].pointAlt +
                        this.nestAlt <=
                    1
                ) {
                    this.msgWarning(
                        "起降航高加上机巢海拔至少比第一个航点高1米"
                    );
                    return;
                }
                // this.isSaving = true;
                let data = {
                    id: this.missionId,
                    mold: this.nest.mold,
                    unitId: this.nest.unitId,
                    nestId: this.nest.id,
                    tagId: this.tagId,
                    identificationType: this.identificationType,
                    taskType: this.taskType,
                    subType: 0,
                    airLineType: 2,
                    name: this.missionName,
                    description: this.description,
                    headingMode: "AUTO",
                    pointCount: this.airInfoList[0].value,
                    predictMiles: this.predictMiles,
                    predictFlyTime: this.predictFlyTime,
                    photoCount: this.airInfoList[3].value,
                    airLineMap: this.airLineMap,
                    startStopAlt: this.startStopAlt,
                    autoFlightSpeed: this.autoFlightSpeed,
                    speed: this.speed
                };
                this.$post(this.saveUrl, data).then(res => {
                    console.log(res);
                    this.isSaving = false;
                    if (res.code === 20000) {
                        this.msgSuccess("保存成功！");
                        if(value == 'perform'){
                            this.$router.push(hopRoute(this.nest,res.param.taskId))
                        }else{
                            this.$emit("save-success");
                        }
                    } else {
                        this.msgError(res.msg);
                    }
                });
            });
        },

        //成功消息
        msgSuccess(msg) {
            this.$message({
                message: msg,
                type: "success",
                duration: 2000
            });
        },
        //警告消息
        msgWarning(msg) {
            this.$message({
                message: msg,
                type: "warning",
                duration: 3000
            });
        },
        //错误消息
        msgError(msg) {
            this.$message({
                message: msg,
                type: "error",
                duration: 3000
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.local-main {
    height: 2rem;
    .checkBox{
        height: 1.1rem;
        overflow: auto;
        &::-webkit-scrollbar {
            width: 0.06rem;
        }
        &::-webkit-scrollbar-track {
            border-radius: 10px;
            @include boxShadow(inset, 0, 0, 5px, "op1MainColor");
            @include backgroundColor("op1MainColor");
        }
        &::-webkit-scrollbar-thumb {
            border-radius: 5px;
            @include backgroundColor("op2MainColor");
        }
    }
    .misstion-info {
        @include borderSolidBottom(1px, "op2MainColor");
        display: flex;
        height: 0.79rem;
        padding: 0 0.16rem;
        align-items: center;
        justify-content: space-between;
        .info-item {
            font-family: Microsoft YaHei;
            .info-name {
                height: 0.18rem;
                font-size: 0.14rem;
                font-weight: 300;
                line-height: 0.19rem;
                color: rgba(255, 255, 255, 0.6);
            }
            .info-value {
                height: 0.24rem;
                font-size: 0.18rem;
                font-weight: 400;
                line-height: 0.24rem;
                color: #fff;
            }
        }
    }
    %btn_default {
        cursor: pointer;
        height: 0.32rem;
        opacity: 1;
        border-radius: 4px;
        align-items: center;
        display: flex;
        span {
            margin: 0 auto;
            height: 0.19rem;
            font-size: 0.14rem;
            font-weight: 400;
            line-height: 0.19rem;
            // @include fontColor("mainColor");
        }
    }
    .upload-btn {
        padding: 0.16rem;
        // @include borderSolidBottom(1px, "op2MainColor");
        .btn {
            @extend %btn_default;
            @include borderSolid(1px, "op2MainColor");
            span {
                @include fontColor("mainColor");
            }
        }
        .btn:hover {
            @include borderSolid(1px, "mainColor");
            @include backgroundColor("op1MainColor");
        }
    }
    .save-btn {
        padding: 0.16rem;
        @include borderSolidTop(1px, "op2MainColor");
        display: flex;
        justify-content: space-around;
        .btn {
            @extend %btn_default;
            @include bgUrl("../../../images/", "/save_btn.png");
            background-repeat: no-repeat;
            background-size: 100% 100%;
            width: 45%;
            span {
                color: #fff;
            }
        }
    }
    .info-container {
        height: 1.8rem;
        overflow: auto;
        &::-webkit-scrollbar {
            width: 0.06rem;
        }
        &::-webkit-scrollbar-track {
            border-radius: 10px;
            @include boxShadow(inset, 0, 0, 5px, "op1MainColor");
            @include backgroundColor("op1MainColor");
        }
        &::-webkit-scrollbar-thumb {
            border-radius: 5px;
            @include backgroundColor("op2MainColor");
        }
        .tips {
            font-size: 0.14rem;
            text-align: center;
            padding-top: 0.4rem;
            color: rgba(255, 255, 255, 0.5);
        }
        .point-info {
            color: #fff;
            font-size: 0.14rem;
            font-family: Microsoft YaHei;
            font-weight: 400;
            line-height: 0.2rem;
            .pro-txt {
                display: flex;
                height: 0.32rem;
                padding: 0.16rem 0.16rem 0 0.16rem;
                align-items: center;
                justify-content: space-between;
            }
        }
    }
}
</style>