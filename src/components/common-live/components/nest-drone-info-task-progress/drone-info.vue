<template>
    <div class="drone-info">
        <div class="drone-name" v-if="liveType !== 'simple'">
            {{ droneInfo.name }}
        </div>
        <Concat
            v-if="liveType === 'simple'"
            :batteryList="nestInfo"
            :concat="concat"
            :liveType="liveType"
        />
        <div class="drone-info-item-box">
            <div
                class="drone-info-item"
                v-for="(item, i) of curDroneInfoForLiveType"
                :key="i"
            >
                <div class="title">
                    {{ item.title == "undefinded" ? 0 : item.title }}
                </div>
                <div class="info">
                    {{ item.content == "undefinded" ? 0 : item.content }}
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import Concat from "./concat.vue";

const liveStreamingMap = new Map()
    .set(undefined, "未知")
    .set(-1, "未知")
    .set(0, "未推流")
    .set(1, "推流");

const compassErrorMap = new Map()
    .set(undefined, "未知")
    .set(-1, "未知")
    .set(0, "正常")
    .set(1, "异常");

export default {
    props: {
        liveType: {
            type: String,
            require: true,
            default: "normal"
        },
        droneInfo: {
            type: Object,
            require: true,
            default: function() {
                return {};
            }
        },
        nestInfo: {
            require: true
        },
        concat: {
            require: true
        },
        typeValue: {
            type: Number,
            default: -1,
        }
    },
    components: {
        Concat
    },
    data() {
        return {};
    },
    computed: {
        curDroneInfoForLiveType() {
            let info;
            switch (this.liveType) {
                case "normal":
                    info = this.combineDroneInfo.map(item => {
                        return {
                            ...item,
                            content: this.isAircraftConnected
                                ? item.content
                                : "N"
                        };
                    });
                    break;
                case "simple":
                    info = this.combineSimpleDroneInfo.map(item => {
                        return {
                            ...item,
                            content: this.isAircraftConnected
                                ? item.content
                                : "N"
                        };
                    });
                    break;
                case "mini":
                    {
                        let combineMiniDroneInfo =
                            this.typeValue === 4
                                ? this.combineMiniDroneInfo.concat(
                                      {
                                          title: "RTK状态",
                                          content: this.droneInfo.rtk
                                      },
                                      {
                                          title: "RTK卫星数量",
                                          content: this.droneInfo
                                              .rtkSatelliteCount
                                              ? this.droneInfo
                                                    .rtkSatelliteCount + "个"
                                              : "未知"
                                      }
                                  )
                                : this.combineMiniDroneInfo;
                        info = combineMiniDroneInfo.map(item => {
                            return {
                                ...item,
                                content: this.isAircraftConnected
                                    ? item.content
                                    : "N"
                            };
                        });
                    }

                    break;
                case "m300":
                    info = this.combieM300DroneInfo.map(item => {
                        return {
                            ...item,
                            content: this.isAircraftConnected
                                ? item.content
                                : "N"
                        };
                    });
                    break;
            }
            return info;
        },
        combineSimpleDroneInfo() {
            return [
                {
                    title: "电量",
                    content: this.droneInfo.batteryChargeInPercent + "%"
                },

                {
                    title: "飞行模式",
                    content: this.droneInfo.flightMode
                },
                {
                    title: "RTK状态",
                    content: this.droneInfo.rtk
                },
                {
                    title: "RTK卫星数量",
                    content: this.droneInfo.rtkSatelliteCount
                        ? this.droneInfo.rtkSatelliteCount + "个"
                        : "未知"
                },
                {
                    title: "卫星数量",
                    content: this.droneInfo.satelliteCount
                },
                {
                    title: "磁罗盘状态",
                    content: this.droneInfo.compassError == 1 ? "异常" : "正常"
                },
                {
                    title: "上传信号",
                    content:
                        this.droneInfo.uploadSignal !== -1
                            ? this.droneInfo.uploadSignal
                            : "未知"
                },
                {
                    title: "下载信号",
                    content:
                        this.droneInfo.downloadSignal !== -1
                            ? this.droneInfo.downloadSignal
                            : "未知"
                },

                {
                    title: "高度",
                    content: this.droneInfo.aircraftAltitude
                        ? this.droneInfo.aircraftAltitude.toFixed(2) + " m"
                        : "未知"
                },
                {
                    title: "距离",
                    content: this.droneInfo.distanceToHomePoint
                        ? this.droneInfo.distanceToHomePoint.toFixed(2) + " m"
                        : "未知"
                },
                {
                    title: "垂直速度",
                    content: this.droneInfo.aircraftVSpeed
                        ? this.droneInfo.aircraftVSpeed.toFixed(2) + " m/s"
                        : "0 m/s"
                },
                {
                    title: "水平速度",
                    content: this.droneInfo.aircraftHSpeed
                        ? this.droneInfo.aircraftHSpeed.toFixed(2) + " m/s"
                        : "0 m/s"
                },
                {
                    title: "云台角度",
                    content:
                        this.droneInfo.gimbalPitch === 0
                            ? this.droneInfo.gimbalPitch
                            : this.droneInfo.gimbalPitch.toFixed(1) + " °"
                },
                {
                    title: "推流状态",
                    content:
                        this.droneInfo.liveStreaming == 0 ? "未推流" : "推流"
                },
                // {
                //     title: '视频码率',
                //     content: ''
                // }, 
                // {
                //     title: '视频帧率',
                //     content: '',
                // },
                // {
                //     title: '网速',
                //     content: ''
                // }
            ];
        },
        combineDroneInfo() {
            return [
                {
                    title: "电量",
                    content: this.droneInfo.batteryChargeInPercent + "%"
                },

                {
                    title: "飞行模式",
                    content: this.droneInfo.flightMode
                },
                {
                    title: "RTK状态",
                    content: this.droneInfo.rtk
                },
                {
                    title: "RTK卫星数量",
                    content: this.droneInfo.rtkSatelliteCount
                        ? this.droneInfo.rtkSatelliteCount + "个"
                        : "未知"
                },
                {
                    title: "卫星数量",
                    content: this.droneInfo.satelliteCount
                },
                {
                    title: "磁罗盘状态",
                    content:
                        this.droneInfo.compassError == 1 ? "异常" : "无异常"
                },

                {
                    title: "上传信号",

                    content: this.droneInfo.uploadSignal
                        ? this.droneInfo.uploadSignal
                        : "未知"
                },
                {
                    title: "下载信号",
                    content: this.droneInfo.downloadSignal
                        ? this.droneInfo.downloadSignal
                        : "未知"
                },

                {
                    title: "高度",
                    content: this.droneInfo.aircraftAltitude
                        ? this.droneInfo.aircraftAltitude.toFixed(2) + " m"
                        : "未知"
                },
                {
                    title: "距离",
                    content: this.droneInfo.distanceToHomePoint
                        ? this.droneInfo.distanceToHomePoint.toFixed(2) + " m"
                        : "未知"
                },
                {
                    title: "垂直速度",
                    content: this.droneInfo.aircraftVSpeed
                        ? this.droneInfo.aircraftVSpeed.toFixed(2) + " m/s"
                        : "0 m/s"
                },
                {
                    title: "水平速度",
                    content: this.droneInfo.aircraftHSpeed
                        ? this.droneInfo.aircraftHSpeed.toFixed(2) + " m/s"
                        : "0 m/s"
                },

                {
                    title: "云台角度",
                    content:
                        this.droneInfo.gimbalPitch > 0
                            ? Math.abs(this.droneInfo.gimbalPitch).toFixed(1) +
                              " °"
                            : this.droneInfo.gimbalPitch < 0
                            ? -Math.abs(this.droneInfo.gimbalPitch).toFixed(1) +
                              " °"
                            : "未知"
                },
                {
                    title: "推流状态",
                    content:
                        this.droneInfo.liveStreaming == 0 ? "未推流" : "推流"
                },
                // {
                //     title: '视频码率',
                //     content: ''
                // }, 
                // {
                //     title: '视频帧率',
                //     content: '',
                // },
                // {
                //     title: '网速',
                //     content: ''
                // }
            ];
        },
        combineMiniDroneInfo() {
            return [
                {
                    title: "运行状态",
                    content: this.droneInfo.aircraft || "未知"
                },

                {
                    title: "飞行模式",
                    content: this.droneInfo.flightMode
                },
                {
                    title: "电池电量",
                    content: this.droneInfo.batteryPercentage + " %"
                },
                {
                    title: "磁罗盘状态",
                    content:
                        this.droneInfo.compassError == 1 ? "异常" : "无异常"
                },
                {
                    title: "卫星数量",
                    content: this.droneInfo.satelliteCount || "未知"
                },
                {
                    title: "云台俯仰",
                    content:
                        this.droneInfo.gimbalPitch >= 0
                            ? Math.abs(this.droneInfo.gimbalPitch).toFixed(1) +
                              " °"
                            : this.droneInfo.gimbalPitch < 0
                            ? -Math.abs(this.droneInfo.gimbalPitch).toFixed(1) +
                              " °"
                            : "未知"
                },
                // {
                //   title: "飞行时长",
                //   content: this.droneInfo.flyingTime || "未知",
                // },

                // {
                //   title: "云台朝向",
                //   content:
                //     this.droneInfo.gimbalYaw != 10000
                //       ? this.droneInfo.gimbalYaw.toFixed(1) + " °"
                //       : "未知",
                // },
                {
                    title: "上传信号",
                    content: this.droneInfo.uploadSignal
                        ? this.droneInfo.uploadSignal
                        : "未知"
                },
                {
                    title: "下载信号",
                    content: this.droneInfo.downloadSignal
                        ? this.droneInfo.downloadSignal
                        : "未知"
                },
                {
                    title: "高度",
                    content:
                        this.droneInfo.aircraftAltitude || this.droneInfo.alt
                            ? (
                                  this.droneInfo.aircraftAltitude ||
                                  this.droneInfo.alt
                              ).toFixed(2) + " m"
                            : "未知"
                },

                {
                    title: "距离",
                    content: this.droneInfo.distanceToHomePoint
                        ? this.droneInfo.distanceToHomePoint.toFixed(2) + " m"
                        : "未知"
                },
                // {
                //   title: "经度",
                //   content:
                //     (this.droneInfo.lng ? this.droneInfo.lng.toFixed(4) : '未知'),
                // },
                {
                    title: "垂直速度",
                    content: this.droneInfo.aircraftVSpeed
                        ? this.droneInfo.aircraftVSpeed.toFixed(2) + " m/s"
                        : "0 m/s"
                },
                {
                    title: "水平速度",
                    content: this.droneInfo.aircraftHSpeed
                        ? this.droneInfo.aircraftHSpeed.toFixed(2) + " m/s"
                        : "0 m/s"
                },
                {
                    title: "推流状态",
                    content:
                        this.droneInfo.liveStreaming == 0 ? "未推流" : "推流"
                },
                // {
                //     title: '视频码率',
                //     content: ''
                // }, 
                // {
                //     title: '视频帧率',
                //     content: '',
                // },
                // {
                //     title: '网速',
                //     content: ''
                // }
            ];
        },
        combieM300DroneInfo() {
            return [
                {
                    key: "alt",
                    title: "高度",
                    content: this.droneInfo.alt.toFixed(2) + "m",
                    value: "0",
                    unit: "m",
                    toFixed: true
                },
                {
                    key: "distanceToHomePoint",
                    title: "距离",
                    content:
                        this.droneInfo.distanceToHomePoint.toFixed(2) + "m",
                    value: "0",
                    unit: "m",
                    toFixed: true
                },
                {
                    key: "uploadSignal",
                    title: "上传信号",
                    content: this.droneInfo.uploadSignal,
                    value: "未知",
                    unit: ""
                },
                {
                    key: "downloadSignal",
                    title: "下载信号",
                    content: this.droneInfo.downloadSignal,
                    value: "未知",
                    unit: ""
                },
                {
                    key: "satelliteCount",
                    title: "卫星数量",
                    content: this.droneInfo.satelliteCount,
                    value: "未知",
                    unit: ""
                },
                {
                    key: "rtkSatelliteCount",
                    title: "RTK卫星数量",
                    content: this.droneInfo.rtkSatelliteCount,
                    value: "未知",
                    unit: ""
                },
                {
                    key: "rtk",
                    title: "RTK状态",
                    content: this.droneInfo.rtk,
                    value: "未知",
                    unit: ""
                },
                {
                    key: "flightMode",
                    title: "飞行模式",
                    content: this.droneInfo.flightMode,
                    value: "未知",
                    unit: ""
                },
                {
                    key: "compassError",
                    title: "磁罗盘状态",
                    content: compassErrorMap.get(this.droneInfo.compassError),
                    map: compassErrorMap,
                    value: "无异常",
                    unit: ""
                },
                {
                    key: "liveStreaming",
                    title: "推流状态",
                    content: liveStreamingMap.get(this.droneInfo.liveStreaming),
                    map: liveStreamingMap,
                    value: "未知",
                    unit: ""
                },
                // {
                //     key: 'videoBitRate',
                //     title: '视频码率',
                //     content: this.droneInfo.videoBitRate
                // }, 
                // {
                //     key: 'videoFps',
                //     title: '视频帧率',
                //     content: this.droneInfo.videoFps,
                // },
                // {
                //     key: 'sendTraffic',
                //     title: '网速',
                //     content: this.droneInfo.sendTraffic
                // }
            ];
        },
        isAircraftConnected() {
            return !!this.nestInfo.aircraftConnected;
        }
    },
    mounted() {
        // this.$get(`/aircraft/get/aircraft/type/value/${this.nestId.Id}`).then(
        //     ({ code, param, msg }) => {
        //         if (code === 20000) {
        //             this.typeValue = param.typeValue;
        //         } else {
        //             this.$message.error(msg);
        //         }
        //     }
        // );
        // console.log(this.droneInfo, this.nestInfo.flying, "电池");
    }
};
</script>
<style lang="scss" scoped>
// 无人机面板信息
.drone-info {
    padding-top: 0.1rem;
    .drone-name {
        font-size: 0.18rem;
        color: #fff;
        margin-top: 0.16rem;
        margin-bottom: 0.16rem;
    }
    .drone-info-item-box {
        display: flex;
        flex-wrap: wrap;
        // height: 4.2rem;
        overflow: auto;
        .drone-info-item {
            flex: 50%;
            float: left;
            width: 1.2rem;
            height: 0.5rem;
            margin-bottom: 0.1rem;
            .info {
                font-size: 0.18rem;
                color: #fff;
                margin-bottom: 0.04rem;
            }
            .title {
                font-size: 0.14rem;
                color: rgba(255, 255, 255, 0.6);
            }
        }
    }
}
</style>