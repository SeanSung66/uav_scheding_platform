<template>
    <div class="dcdm-info_station_status_opearte">
        <div class="dcdm-isso_transform" v-if="nestType != 10086 && nestType !== 3">
            <div class="dcdm-isso_transform_cabin">
                <span>舱门状态：</span>
                <span>{{ cabinStatus }}</span>
            </div>
            <div class="dcdm-isso_transform_platform">
                <span>平台状态：</span>
                <span>{{ liftStatus }}</span>
            </div>
        </div>
        <div class="dcdm-isso_animation">
            <div class="dcdm-isso_animation_station" v-if="nestType != 1 && nestType != 5 && nestType != 3">
                <div class="dcdm-isso_animation_station_outline">
                    <div class="dcdm-isso_animation_station_outline_cabin">
                        <div
                            class="dcdm-isso_animation_station_outline_cabin_left"
                            :style="{
                                transform:
                                    nestDynamicState.cabin === 1
                                        ? 'translateX(-.6rem)'
                                        : '',
                            }"
                        ></div>
                        <div
                            class="dcdm-isso_animation_station_outline_cabin_right"
                            :style="{
                                transform:
                                    nestDynamicState.cabin === 1
                                        ? 'translateX(.6rem)'
                                        : '',
                            }"
                        ></div>
                    </div>
                    <div
                        v-if="nestType != 10086"
                        v-show="nestDynamicState.flying !== 1"
                        class="dcdm-isso_animation_station_outline_drone"
                        :class="{'M300': nestType == 2 || nestType == 10086, 'P4R':nestType == 0}"
                        :style="{
                            transform:
                                nestDynamicState.lift === 1
                                    ? 'translateY(-.5rem)'
                                    : '',
                        }"
                    ></div>
                    <div
                        v-if="nestType != 10086"
                        class="dcdm-isso_animation_station_outline_platform"
                        :style="{
                            transform:
                                nestDynamicState.lift === 1
                                    ? 'translateY(-.5rem)'
                                    : '',
                        }"
                    ></div>
                    <div v-if="nestType == 10086" class="more_plane_platform_box">
                        <img class="more_plane_platform" src="../../../image/more_plane_plaform.svg" alt="">
                        <img class="more_plane_yu yu_01" src="../../../image/more_plane_yu.svg" alt="">
                        <img class="more_plane_yu yu_02" src="../../../image/more_plane_yu.svg" alt="">
                        <img class="more_plane_yu yu_03" src="../../../image/more_plane_yu.svg" alt="">
                    </div>
                </div>
                <M300Battery v-if="nestType == 2" :batteryList="nestDynamicState.batteryList" />
                <P4RBattery v-if="nestType == 0" :batteryList="nestDynamicState.batteryList" />
            </div>
            <div class="dcdm-isso_animation_station_mini" v-if="nestType == 1 || nestType == 5">
                <div class="dcdm-isso_animation_station_mini_outline">
                    <div 
                        class="dcdm-isso_animation_station_mini_outline_cabin"
                            :style="{
                                transform:
                                    nestDynamicState.cabin === 1
                                        ? 'translateX(1.6rem)'
                                        : '',
                            }">
                    </div>
                    <div
                        v-if="nestType != 10086"
                        v-show="nestDynamicState.flying !== 1"
                        class="dcdm-isso_animation_station_mini_outline_drone"
                        :style="{
                            transform:
                                nestDynamicState.lift === 1
                                    ? 'translateY(-.3rem)'
                                    : '',
                        }"
                    ></div>
                    <div
                        v-if="nestType != 10086"
                        class="dcdm-isso_animation_station_mini_outline_platform"
                        :style="{
                            transform:
                                nestDynamicState.lift === 1
                                    ? 'translateY(-.3rem)'
                                    : '',
                        }"
                    ></div>
                </div>
            </div>
            <div class="dcdm-isso_animation_station_simple" v-if="nestType == 3">
                <div class="dcdm-isso_animation_station_simple_nest"></div>
                <div class="dcdm-isso_animation_station_simple_content">
                    <div class="dcdm-isso_animation_station_simple_content_drone" v-show="nestDynamicState.flying !== 1" :class="[simpleNestDroneType == 0 ? 'P4R' : simpleNestDroneType == 2 ? 'M300' : 'MINI']"></div>
                    <div class="dcdm-isso_animation_station_simple_content_platform"></div>
                </div>
            </div>
            <div
                class="dcdm-isso_animation_status"
                :style="{ 'background-position-y': computedNestState }"
            >
                <span :style="{'color': nestDynamicState.nestState === '状态错误' || nestDynamicState.nest === '状态错误' ? '#ef2100': '#fff'}">{{ nestDynamicState.nestState || nestDynamicState.nest || "待机" }}</span>
                <i v-if="nestDynamicState.nestState === '状态错误' || nestDynamicState.nest === '状态错误'" class="el-icon-warning" @click='handleGetNestErrorCode' />
            </div>
        </div>
      
        <div v-if="errorCode || requestErr" class="dcdm-isso_warning">
            <i class="el-icon-close" @click="handelCloseErrorTips"/>
            <div class="dcdm-isso_warning_title">
                <i class="el-icon-warning" />
                <h4>基站异常</h4>
            </div>
            <div class="dcdm-isso_warning_content">
                <span v-show="errorCode">错误码: {{errorCode}}</span>
                <span v-show="requestErr">基站错误提示: {{requestErr}}</span>
            </div>
        </div>
        <StatusRelated :nestType="nestType" :relatedStatusMap="stationRelatedStatusMap" v-if="nestType != 1 && nestType != 5"/>
        <MiniStatusRelated :droneInfo="droneDynamicState" :nestInfo="nestDynamicState" v-else/>
        
    </div>
</template>




<script>
import M300Battery from "@/components/M300-battery";
import P4RBattery from "@/components/P4R-battery";
import StatusRelated from "../common/StatusRelated";
import MiniStatusRelated from "../common/MiniStatusRelated";

const nestStateMap = new Map()
    .set("待机", "-0.58rem")
    .set("执行任务中", "-0.9rem")
    .set("状态错误", "-1.22rem")
    .set("未知", "-1.54rem");

export default {
    props: {
        batteryList: {
            type: Array,
            default: () => []
        },
        nestDynamicState: {
            type: Object,
            default: () => {}
        },
        droneDynamicState: {
            type: Object,
            default: () => {}
        },
        stationRelatedStatusMap: {
            type: Array,
            default: () => []
        },
        nestExecutingState: {
            type: Object,
            default: () => {}
        },
        nestId: {
            type: Number,
            default: null,
        },
        simpleNestDroneType: {
            type: String,
            default: '0'
        },
    },
    components: {
        M300Battery,
        P4RBattery,
        StatusRelated,
        MiniStatusRelated
    },
    computed: {
        nestType() {
            return Number(this.$route.query.type);
        },
        cabinStatus() {
            return this.cabinStatusMap[this.nestDynamicState.cabin];
        },
        liftStatus() {
            return this.liftStatusMap[this.nestDynamicState.lift];
        },
        computedNestState() {
            return nestStateMap.get(this.nestDynamicState.nestState || this.nestDynamicState.nest);
        }
    },
    updated() {
        // console.log(this.stationRelatedStatusMap, '-');
    },
    data() {
        return {
            cabinStatusMap: {
                "-1": "未知",
                0: "关闭",
                1: "开启",
                undefined: "未知"
            },
            liftStatusMap: {
                "-1": "未知",
                0: "降落",
                1: "升起",
                undefined: "未知"
            },
            tableData: [],
            errorCode: '',
            requestErr: '',
        };
    },
    methods: {
        async handleGetNestErrorCode() {
            if(this.errorCode || this.requestErr){
                this.handelCloseErrorTips()
                return
            }
            const { code, param, msg } = await this.$get(`/nest/get/err/${this.nestId}`);
            if (code === 20000) {
                this.errorCode = param.errorInfo
                this.requestErr = param.requestErr;
            } else {
                this.$message.error(msg);
            }
        },
        handelCloseErrorTips() {
            this.errorCode = '';
            this.requestErr = '';
        }
    }
};
</script>

<style lang="scss" scoped>
@import "../../../base.scss";

.dcdm-info_station_status_opearte {
    height: calc(100% - .35rem);
    display: flex;
    flex-direction: column;
    .dcdm-isso_transform {
        display: flex;
        justify-content: space-between;
        padding: pxToRem(16px);
        &_cabin,
        &_platform {
            width: pxToRem(120px);
            min-height: pxToRem(32px);
            line-height: pxToRem(32px);
            @include borderSolid(1px, "op2MainColor");
            text-align: center;
            font-size: pxToRem(14px);
            span:last-child {
                @include fontColor("mainColor");
            }
        }
        &_cabin {
            margin-right: pxToRem(8px);
        }
    }
    .dcdm-isso_animation {
        position: relative;
        // width: pxToRem(280px);
        //   height: pxToRem(154px);
        &_station {
            display: flex;
            justify-content: center;
            align-items: flex-end;
            flex-wrap: wrap;
            height: pxToRem(106px);
            &_outline {
                position: relative;
                @include baseIconStyle(120px, 82px);
                @include baseIconImage(-681px, -88px);
                &_cabin {
                    position: absolute;
                    top: pxToRem(-27px);
                    &_left,
                    &_right {
                        @include baseIconStyle(60px, 26px);
                        transition: transform 8s;
                    }
                    &_left {
                        @include baseIconImage(-676px, -56px);
                    }
                    &_right {
                        @include baseIconImage(-744px, -56px);
                    }
                }
                &_drone {
                    position: absolute;
                    bottom: pxToRem(40px);
                    @include baseIconStyle(118px, 28.5px);
                    transition: transform 8s;
                }
                .M300{
                    @include baseIconImage(-681px, -230px);
                }
                .P4R{
                    @include baseIconImage(-681px, -175px);
                }
                &_platform {
                    position: absolute;
                    bottom: pxToRem(26px);
                    @include baseIconStyle(118px, 16.5px);
                    @include baseIconImage(-681px, -205px);
                    transition: transform 8s;
                }
                .more_plane_platform_box{
                    position: absolute;
                    top: 57%;
                    left: 50%;
                    transform: translate(-50%,-50%);
                    width: .58rem;
                    height: .49rem;
                    .more_plane_platform{
                        width: 100%;
                        height: 100%;
                    }
                    .more_plane_yu{
                        position: absolute;
                        width: .48rem;
                        height: .14rem;
                    }
                    .yu_01{
                        top: -.14rem;
                        left: 50%;
                        transform: translateX(-50%);
                    }
                    .yu_02{
                        top: .21rem;
                        right: -.16rem;
                        transform: rotate(120deg);
                    }
                    .yu_03{
                        top: .21rem;
                        left: -.16rem;
                        transform: rotate(240deg);
                    }
                }
            }
            &_battery {
                position: absolute;
                right: 0;
                display: flex;
                flex-direction: column;
                justify-content: space-around;
                height: pxToRem(66px);
                width: pxToRem(32px);
                background-color: rgba(255, 255, 255, 0.2);
                border: 2px solid rgba(255, 255, 255, 0.6);
                margin-left: pxToRem(15px);
                margin-right: pxToRem(30px);
                &_item {
                    line-height: 1px;
                    text-align: center;
                    @for $i from 1 through 4 {
                        &_icon_#{$i} {
                            @include baseIconStyle(18px, 10px);
                            @include baseIconImage(-30px, -68px);
                        }
                    }
                }
            }
        }
        &_station_mini{
            display: flex;
            justify-content: center;
            align-items: flex-end;
            height: pxToRem(75px);
            overflow: hidden;
            &_outline {
                position: relative;
                @include baseIconStyle(160px, 57px);
                @include baseIconImage(-33px, -304px);
                &_cabin {
                    position: absolute;
                    top: pxToRem(-18px);
                    @include baseIconStyle(160px, 18px);
                    @include baseIconImage(-33px, -276px);
                    transition: transform 8s;
                }
                &_drone {
                    position: absolute;
                    bottom: pxToRem(27px);
                    left: calc(50% - .37rem);
                    @include baseIconStyle(74px, 21px);
                    @include baseIconImage(-251px, -276px);
                    transition: transform 8s;
                }
                &_platform {
                    position: absolute;
                    bottom: pxToRem(13px);
                    @include baseIconStyle(158px, 13px);
                    @include baseIconImage(-209px, -304px);
                    transition: transform 8s;
                }
            }
        }
        &_station_simple{
            display: flex;
            justify-content: center;
            align-items: flex-end;
            height: pxToRem(90px);
            margin: .23rem 0 .23rem 0;
            overflow: hidden;
            &_nest{
                width: .74rem;
                height: .87rem;
                background-image: url('../../../image/simple_nest.png');
                background-size: 100%;
                margin-right: .12rem;
            }
            &_content{
                width: 1.04rem;
                height: .4rem;
                &_drone{
                }
                .M300{
                    @include baseIconStyle(104px, 28.5px);
                    @include baseIconImage(-688px, -230px);
                }
                .P4R{
                    @include baseIconStyle(104px, 28.5px);
                    @include baseIconImage(-688px, -170px);
                }
                .MINI{
                    @include baseIconStyle(104px, 28.5px);
                    @include baseIconImage(-235px, -270px);
                }
                &_platform {
                    width: 100%;
                    height: .07rem;
                    background-image: url('../../../image/simple_platform.png');
                    background-size: 100%;
                }
            }
        }
        &_status {
            position: relative;
            // width: calc(100% - 8px);
            height: pxToRem(24px);
            margin-top: pxToRem(16px);
            @include baseIconImage(-819px, -58px);
            text-align: center;
            font-size: pxToRem(16px);
            .el-icon-warning {
                position: absolute;
                top: pxToRem(4px);
                margin-left: pxToRem(8px);
                color: $baseErrorColor;
                cursor: pointer;
            }
        }
    }
    .dcdm-isso_warning {
        position: fixed;
        left: pxToRem(215px);
        bottom: pxToRem(525px);
        width: pxToRem(304px);
        // height: pxToRem(151px);
        padding: pxToRem(16px);
        background: rgba(5, 29, 40, 0.9);
        @include borderSolid(1px, "op2MainColor");
        font-size: pxToRem(14px);
        z-index: 888;
        .el-icon-close {
            position: absolute;
            top: pxToRem(8px);
            right: pxToRem(10px);
            @include fontColor("mainColor");
            font-size: pxToRem(14px);
            cursor: pointer;
        }
        &_title {
            display: flex;
            align-items: center;
            color: $baseErrorColor;
            font-size: pxToRem(16px);
            > h4 {
                margin-left: pxToRem(3px);
            }
        }
        &_content {
            margin-top: pxToRem(8px);
            line-height: pxToRem(22px);
            color: rgba(255, 255, 255, 0.6);
        }
    }
    .dcdm-isso_battery_info {
        position: fixed;
        top: pxToRem(275px);
        left: pxToRem(276px);
        width: pxToRem(608px);
        // height: pxToRem(351px);
        padding: pxToRem(24px);
        background: rgba(5, 29, 40, 0.9);
        @include borderSolid(1px, "op2MainColor");
        z-index: 88;
        &_title {
            position: relative;
            display: flex;
            align-items: center;
            > img {
                width: pxToRem(14px);
                height: pxToRem(14px);
                cursor: pointer;
            }

            &_diagram {
                position: absolute;
                left: pxToRem(150px);
                padding: pxToRem(16px) pxToRem(24px);
                background: #051d28;
                z-index: 99;
            }

            span {
                display: inline-block;
                margin-left: pxToRem(8px);
                font-size: pxToRem(16px);
            }
        }
        /deep/.el-table {
            max-height: 8.2rem;
            overflow: auto;
            color: rgba(255, 255, 255, 0.8);
            background-color: transparent;
            &::-webkit-scrollbar {
                width: 0.05rem;
                height: 0.4rem;
            }
            &::-webkit-scrollbar-thumb {
                border-radius: 0.1rem;
                @include backgroundColor("op2MainColor");
            }
            &::-webkit-scrollbar-track {
                opacity: 0;
            }
            thead {
                color: rgba(255, 255, 255, 0.8);
                background-color: #051d28;
                th,
                tr {
                    @include backgroundColor("op04MainColor")
                }
            }
            tbody {
                th,
                tr {
                    background-color: #051d28;
                }
                .el-table__row {
                    &:hover {
                        > td {
                            @include backgroundColor("op04MainColor")
                        }
                    }
                }
            }
        }

        /deep/.el-table--border,
        .el-table--group {
            @include borderSolid(1px, "op1MainColor");
            border-bottom: none;
        }
        /deep/.el-table--border {
            td,
            th {
                @include borderSolidRight(1px, "op1MainColor");
                @include borderSolidBottom(1px, "op1MainColor");
            }
            &::after,
            &::before {
                background-color: transparent;
            }
        }

        /deep/.el-table__empty-block {
            @include borderSolidBottom(1px, "op1MainColor");
        }
    }
}
</style>