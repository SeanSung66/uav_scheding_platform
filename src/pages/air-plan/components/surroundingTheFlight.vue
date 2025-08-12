<template>
    <div class="surrouding-the-flight">
        <AirHeader @go-back="goBack">
            <slot>环绕飞行</slot>
        </AirHeader>
        <MissionName v-model="missionName" />
        <MissionName v-model="description" :textarea="true" />
        <TagSelecter
            :groupData="groupData"
            :defaultTagId="defaultTagId"
            @click="chooseTag"
        />
        <div
            class="misstion-info"
            @click.stop="
                edit = false;
                edit1 = false;
            "
        >
            <div class="nest-info-item">
                <div class="title">圆形面积</div>
                <div class="info">{{ (circleArea / 10000).toFixed(2) }}hm²</div>
            </div>
            
            <div class="nest-info-item">
                <div class="title">预计时间</div>
                <div class="info">
                    {{ (predictFlyTime / 60).toFixed(2) + " " }}min
                </div>
            </div>
            <div class="nest-info-item">
                <div class="title">任务长度</div>
                <div class="info">{{ circleLen.toFixed(0) }}m</div>
            </div>
            <div class="nest-info-item">
                <div class="title">预计拍照数</div>
                <div class="info">{{ photoCount.toFixed(0) }}</div>
            </div>
            <!-- <div class="nest-info-item">
                <div class="title">飞行层数</div>
                <div class="info">{{ flyLayerNum }}</div>
            </div> -->
        </div>
        <div class="photo-setting">
            <div class="photo-setting_title">照片名称设置</div>
            <MissionName v-model="byname">
                <!-- <CheckboxSelecter
                    :isShowBorder="false"
                    :checkboxOptions="checkboxOptions"
                    :checkboxChecked="photoPropList"
                    @handleCheckedChange="handleCheckedChange"
                >
                </CheckboxSelecter> -->
                
            </MissionName>
            <SelectorTree
                ref="checkboxtree"
                :tags="tags"
                :typeTreeData="typeTreeData"
            />
        </div>

        <div class="line-setting">航线设置</div>

        <div class="set-line">
            <div class="mode-choose">
                <span>任务模式</span>
                <div class="choose-btn">
                    <div
                        :class="[
                            'choose-item',
                            'left',
                            { active: taskMode == 'VIDEO_CAPTURE' },
                        ]"
                        @click="changeTaskMode('VIDEO_CAPTURE')"
                    >
                        <span>视频拍摄</span>
                    </div>
                    <div
                        :class="[
                            'choose-item',
                            'right',
                            { active: taskMode == 'CAMERA_TIMER' },
                        ]"
                        @click="changeTaskMode('CAMERA_TIMER')"
                    >
                        <span>定时拍照</span>
                    </div>
                </div>
            </div>
            <div v-for="(item, i) in airEditList" :key="i">
                <InfoEditor
                    v-model="airEditList[i]"
                    @change="handleChange(item)"
                />
            </div>
        </div>

        <div class="btn-container">
            <div class="save-btn" @click="saveTask">
                <span>保存</span>
            </div>
        </div>
    </div>
</template>

<script>
import AirHeader from "./common/airHeader";
import MissionName from "./common/missionName";
import TagSelecter from "./common/tagSelecter";
import CheckboxSelecter from "./common/checkboxSelecter";
import InfoEditor from "./common/infoEditor";
import SelectorTree from './common/selectorTree.vue';

export default {
    components: {
        AirHeader,
        MissionName,
        TagSelecter,
        CheckboxSelecter,
        InfoEditor,
        SelectorTree
    },
    props: {
        editNestId: Number,
        unitId: Number,
        mold: Number,
        surroundCircle: Object
    },
    data() {
        return {
            missionName: "新建环绕飞行",
            description: "任务描述",
            groupData: [],
            defaultTagId: null,
            tagId: null, //标签id
            // circleArea: ,
            // predictFlyTime: 0,
            byname: "暂无",
            checkboxOptions: JSON.parse(
                localStorage.getItem("taskCheckedList")
            ),
            typeTreeData: JSON.parse(localStorage.getItem('taskCheckedList')).map(item=>{
                return {
                    label: item.name,
                    id: item.id
                }
            }),
            photoPropList: [],
            speed: 10,
            autoFlightSpeed: 15,
            shootPhotoTimeInterval: 2,
            gimbalPitch: -45,
            takeOffLandAlt: 85,
            maxLineAlt: 75,
            mixLineAlt: 25,
            flyLayerNum: 1,
            taskMode: "VIDEO_CAPTURE",
            airEditList: [
                {
                    title: "航线高度",
                    type: "maxLineAlt",
                    show: true,
                    haveSelect: false,
                    haveSlider: true,
                    disabled: false,
                    value: 75,
                    unit: "m",
                    range: [20, 495]
                },
                {
                    title: "起降高度",
                    type: "takeOffLandAlt",
                    show: true,
                    haveSelect: false,
                    haveSlider: true,
                    disabled: false,
                    value: 85,
                    unit: "m",
                    range: [20, 499]
                },
                {
                    title: "飞行速度",
                    type: "speed",
                    show: true,
                    haveSelect: false,
                    haveSlider: true,
                    disabled: false,
                    value: 10,
                    unit: "m/s",
                    range: [1, 15]
                },
                {
                    title: "往返速度",
                    type: "autoFlightSpeed",
                    show: true,
                    haveSelect: false,
                    haveSlider: true,
                    disabled: false,
                    value: 15,
                    unit: "m/s",
                    range: [1, 15]
                },
                {
                    title: "云台角度",
                    type: "gimbalPitch",
                    show: true,
                    haveSelect: false,
                    haveSlider: true,
                    disabled: false,
                    value: -45,
                    unit: "°",
                    range: [0, 90]
                },
                
                // {
                //     title: "最大航高",
                //     type: "maxLineAlt",
                //     show: true,
                //     haveSelect: false,
                //     haveSlider: true,
                //     disabled: false,
                //     value: 75,
                //     unit: "m",
                //     range: [20, 495]
                // },
                {
                    title: "最小航高",
                    type: "minLineAlt",
                    show: false,
                    haveSelect: false,
                    haveSlider: true,
                    disabled: false,
                    value: 25,
                    unit: "m",
                    range: [0, 495]
                },
                {
                    title: "飞行层数",
                    type: "flyLayerNum",
                    show: false,
                    haveSelect: false,
                    haveSlider: true,
                    disabled: false,
                    value: 1,
                    unit: "层",
                    range: [1, 4]
                },
                {
                    title: "拍照时间间隔",
                    type: "shootPhotoTimeInterval",
                    show: false,
                    haveSelect: false,
                    haveSlider: true,
                    disabled: false,
                    value: 2,
                    unit: "s",
                    range: [2, 60]
                }
            ],
            tags: [],
            circlePotNum: 32,
            verticalSpeed: 2.7
        };
    },
    computed: {
        circleArea: function() {
            // console.log("this.surroundCircle.dis: ", this.surroundCircle.dis);
            return Math.pow(this.surroundCircle.dis, 2) * Math.PI;
        },
        circleLen: function() {
            return this.surroundCircle.dis * 2 * Math.PI;
        },
        autoflyLen: function() {
            return this.surroundCircle.entryPoint.disToCenter * 2;
        },
        verticalLen: function() {
            return (this.takeOffLandAlt * 2 - this.maxLineAlt) * 2;
        },
        predictFlyTime: function() {
            // let sur = this.surroundCircle;
            // debugger;
            return this.surroundCircle.dis * 2 * Math.PI / this.speed + this.circlePotNum * 1 + 
              this.surroundCircle.entryPoint.disToCenter * 2 / this.autoFlightSpeed + 
              (this.takeOffLandAlt * 2 - this.maxLineAlt) * 2 / this.verticalSpeed
        },
        photoCount: function() {
            return (this.surroundCircle.dis * 2 * Math.PI / this.speed + this.circlePotNum * 1) / this.shootPhotoTimeInterval;
        }
    },
    mounted() {
        this.checkboxOptions = this.checkboxOptions.map(
            item => this.$isAuth(item.name) && item
        );
        this.getGroupList();
    },
    methods: {
        goBack() {
            this.$emit("showPlan", true);
        },
        chooseTag(value) {
            this.tagId = value.id;
        },
        async getGroupList() {
            const {
                code,
                param: { sysTagEntityList },
                msg
            } = await this.$post("/sysTag/listSysTagBy", {
                nestId:  this.editNestId,
                unitId: this.unitId === -1 ? undefined : this.unitId
            });
            if (code !== 20000) {
                return this.$message.error(msg);
            }

            this.groupData = sysTagEntityList.map(({ name, id, seq }) => ({
                name,
                id,
                seq
            }));

            this.groupData = this.groupData.sort(() => {
                return function(a, b) {
                    let val1 = a["seq"];
                    let val2 = b["seq"];
                    return val1 - val2;
                };
            });
            this.groupData.splice(0, 0, { name: "不添加标签", id: null });
        },
        handleCheckedChange(val) {
            this.photoPropList = val;
        },
        changeTaskMode(mode) {
            this.airEditList[this.airEditList.length - 1].show = mode !== "VIDEO_CAPTURE";
            this.taskMode = mode;
        },
        handleChange(item) {
            this[item.type] = item.value;
            if (item.type === "maxLineAlt") {
                this.$emit("dafaultAlt", item.value);
                this.airEditList[1].range = [item.value + 1, 500];
                if (item.value >= this.takeOffLandAlt) {
                    this.airEditList[1].value = item.value + 1;
                    this.airEditList[1].inputValue = item.value + 1;
                    this.takeOffLandAlt = item.value + 1;
                }
            }
        },
        async saveTask() {
            try {
                await this.handleRequestSaveOrUpdateApi();
                this.goBack();
            } catch (e) {
                console.log(e);
            }
        },
        async handleRequestSaveOrUpdateApi() {
            const unifyAirLineJson = {
                mode: "AROUND_FLY", //模式
                mapConfigs: {
                    points: [
                        ...this.surroundCircle.vertextPoints,
                        ...this.surroundCircle.lineCenterPoints
                    ].map(item => {
                        return {
                            location: {
                                lng: item.point[0], //经度
                                lat: item.point[1], //纬度
                                alt: this.maxLineAlt
                            },
                            cornerRadiusInMeters: this.surroundCircle
                                .cornerRadiusInMeters
                        };
                    })
                },
                lineConfigs: {
                    //航线设置参数
                    AROUND_FLY: {
                        byname: this.byname === "暂无" ? "" : this.byname,
                        photoPropList: this.tags.map(item=>{ return item.id }), //this.photoPropList,
                        taskMode: this.taskMode,
                        speed: this.speed,
                        gimbalPitch: this.gimbalPitch, //云台角度,单位°
                        takeOffLandAlt: this.takeOffLandAlt, //起降航高,单位m
                        minLineAlt: this.maxLineAlt, //航线高度m
                        maxLineAlt: this.maxLineAlt, //航线高度m
                        flyLayerNum: this.flyLayerNum, //飞行层数
                        shootPhotoTimeInterval: this.taskMode==="VIDEO_CAPTURE" ? 0 : this.shootPhotoTimeInterval, // 定时拍照时间间隔，单位秒
                        centerPoint: {
                            lng: this.surroundCircle.centerPoint[0], //经度
                            lat: this.surroundCircle.centerPoint[1], //纬度
                            alt: this.maxLineAlt //高度
                        },
                        entryPoint: {
                            lng: this.surroundCircle.entryPoint[0],
                            lat: this.surroundCircle.entryPoint[1],
                            alt: this.maxLineAlt
                        }
                    }
                }
            };
            const payload = {
                mold: this.mold,
                unitId: this.unitId,
                taskId: this.editPanoramaInfo
                    ? this.editPanoramaInfo.taskId
                    : undefined,
                nestId: this.editNestId || null,
                taskName: this.missionName,
                description: this.description,
                taskType: 11,
                airLineType: 11,
                tagId: this.tagId,
                circleArea: this.circleArea,
                predictFlyTime: this.predictFlyTime,
                speed: this.speed,
                autoFlightSpeed: this.autoFlightSpeed,
                taskMode: this.taskMode,
                gimbalPitch: this.gimbalPitch,
                takeOffLandAlt: this.takeOffLandAlt,
                maxLineAlt: this.maxLineAlt,
                minLineAlt: this.maxLineAlt,
                flyLayerNum: this.flyLayerNum,
                unifyAirLineJson: JSON.stringify(unifyAirLineJson)
            };
            // console.log(payload, "payload");

            try {
                const { code, msg } = await this.$post(
                    "/task/save/or/update/unify/task",
                    payload,
                    {
                        "Content-type": "application/json"
                    }
                );
                if (code === 20000) {
                    this.$message.success("保存环绕飞行模式任务成功");
                } else {
                    this.$message.error(msg);
                }
            } catch (e) {
                console.log(e);
                this.$message.error("未知错误，请联系管理员!");
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.surrouding-the-flight {
    height: 100%;
    .misstion-info {
        display: flex;
        overflow: hidden;
        .nest-info-item {
            float: left;
            width: 1rem;
            height: 0.5rem;
            padding: 0.1rem 0rem 0rem 0.16rem;
            .info {
                font-size: 0.18rem;
                color: #fff;
                margin-bottom: 0.04rem;
            }
            .title {
                margin-bottom: 0.05rem;
                font-size: 0.14rem;
                color: rgba(255, 255, 255, 0.6);
            }
        }
    }

    .photo-setting {
        /deep/ .misstion-name {
            margin-top: 0 !important;
        }
        @include borderSolidTop(1px, "op2MainColor");
        &_title {
            width: 100%;
            height: 0.4rem;
            line-height: 0.4rem;
            font-size: 0.14rem;
            text-align: center;
            @include fontColor("mainColor");
        }
    }

    .line-setting {
        height: 0.4rem;
        line-height: 0.4rem;
        @include borderSolidBottom(1px, "op2MainColor");
        text-align: center;
        font-size: 0.14rem;
        @include fontColor("mainColor");
    }

    .set-line {
        height: calc(100% - 6.21rem);
        padding: .1rem 0.16rem;
        overflow: auto;
        box-sizing: border-box;
        .mode-choose {
            span {
                font-size: 0.15rem;
                font-family: Microsoft YaHei;
                font-weight: 300;
                line-height: 20px;
                color: rgba(255, 255, 255, 1);
            }
            .choose-btn {
                display: flex;
                justify-content: space-between;
                margin-top: 0.1rem;
                padding-bottom: 0.16rem;
                .choose-item {
                    cursor: pointer;
                    width: 50%;
                    height: 0.32rem;
                    opacity: 1;
                    // border-radius: 4px;
                    border: 1px solid rgba(255, 255, 255, 0.4);
                    align-items: center;
                    display: flex;
                    span {
                        margin: 0 auto;
                        height: 0.19rem;
                        font-size: 0.14rem;
                        font-weight: 400;
                        line-height: 0.19rem;
                        color: rgba(255, 255, 255, 0.6);
                    }
                    &.left {
                        border-top-left-radius: 4px;
                        border-bottom-left-radius: 4px;
                    }
                    &.right {
                        border-top-right-radius: 4px;
                        border-bottom-right-radius: 4px;
                    }
                    &.active {
                        @include borderSolid(1px, "op6MainColor");
                        span {
                            @include fontColor("mainColor");
                            color: #0ecfc2;
                        }
                    }
                }
            }
        }
    }
    .btn-container {
        position: absolute;
        height: 0.64rem;
        width: 100%;
        background: rgba(5, 29, 40, 1);
    }
    .save-btn {
        position: absolute;
        bottom: 0.1rem;
        margin: 0 0.16rem;
        height: 0.32rem;
        width: calc(100% - 0.32rem);
        cursor: pointer;
        display: flex;
        @include borderSolid(1px, "op4MainColor");
        opacity: 1;
        align-items: center;
        @include backgroundColor("mainColor");
        border-radius: 2px;

        box-sizing: border-box;
        justify-content: center;
        z-index: 9999;

        span {
            text-align: center;
            font-family: Microsoft YaHei;
            font-weight: 400;
            font-size: 0.15rem;
            color: rgba(5, 29, 40, 1);
        }
    }
    .save-btn:hover {
        @include backgroundColor("op8MainColor");
    }
}
</style>