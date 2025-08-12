<template>
    <div class="nest-drone-info-task-progress-box">
        <div class="nest-drone-info-box">
            <div class="nest-drone-tab">
                <div
                    v-if="liveType !== 'simple'"
                    :class="['tab', { active: currentTabName === 'nest' }]"
                    @click="changeInfoTab('nest')"
                >
                    基站信息
                </div>
                <div
                    :class="['tab', { active: currentTabName === 'drone' }]"
                    @click="changeInfoTab('drone')"
                >
                    无人机信息
                </div>
            </div>
            <NestInfo
                ref="nestInfo"
                v-if="currentTabName === 'nest'"
                :liveType="liveType"
                :concat="concat"
                :droneInfo="nestDroneInfo.droneInfo"
                :nestInfo="nestDroneInfo.nestInfo"
                :nestExecutingState="nestExecutingState"
                :nestData="nestData"
            />
            <DroneInfo
                v-else
                :liveType="liveType"
                :concat="concat"
                :nestInfo="nestDroneInfo.nestInfo"
                :droneInfo="nestDroneInfo.droneInfo"
                :typeValue="typeValue"
            />
        </div>
        <TaskProgress
            v-if="!isResultVideo"
            :selectValue="selectValue"
            :selectValues="selectValues"
            :targetCurrentTaskProgress="targetCurrentTaskProgress"
            @start-task="onStartTask"
            @delete-task="onDeleteTask"
            @func="getSelect"
            @funcs="getSelects"
            @changeTask="changeTask"
        />
    </div>
</template>
<script>
import NestInfo from "./nest-info.vue";
import DroneInfo from "./drone-info.vue";
import TaskProgress from "./task-progress.vue";

export default {
    props: {
        selectValue: Number,
        selectValues: Number,
        liveType: {
            type: String,
            default: "normal",
            require: true
        },
        nestDroneInfo: {
            type: Object,
            default: function() {
                return {};
            }
        },
        targetCurrentTaskProgress: {
            type: Object,
            default: function() {
                return {};
            }
        },
        concat: {
            type: Object,
            default: function() {
                return {};
            }
        },
        isResultVideo:{
            type:Boolean,
            default:false
        },
        nestExecutingState: {
            type: Object,
            default: () => {}
        },
        nestData: {
            type: Object,
            default: () => {}
        },
        typeValue: {
            type: Number,
            default: -1,
        }
    },
    components: {
        NestInfo,
        DroneInfo,
        TaskProgress
    },
    data() {
        return {
            value: "",
            values: "",
            currentTabName: this.liveType !== "simple" ? "nest" : "drone",
            batteryHide: false
        };
    },
    // computed: {
    //     currentTabName: {
    //         get() {
    //             return this.liveType !== "simple" ? "nest" : "drone";
    //         },
    //         // set() {
    //         //     return this.liveType !== "simple" ? "nest" : "drone";
    //         // }
    //     }
    // },
    methods: {
        changeTask(val) {
            this.$emit("changeTask", val);
        },
        getSelect(value) {
            this.value = value;
            this.$emit("ChangeSelect", this.value);
        },
        getSelects(value) {
            this.values = value;
            this.$emit("ChangeSelects", this.values);
        },
        changeInfoTab(tab) {
            this.currentTabName = tab;
        },
        onDeleteTask() {
            this.$emit("delete-cur-task");
        },
        onStartTask(vehicle, index) {
            this.$emit("start-cur-task", vehicle, index);
        }
    },
    watch: {
        selectValue: {
            handler(next, prev) {
                this.selectValue = next;
            },
            immediate: true,
        },
        // selectValue(i, val) {
        //     this.selectValue = i;
        // },
        selectValues(i, val) {
            this.selectValues = i;
        }
    }
};
</script>
<style lang="scss" scoped>
// 基站、无人机信息面板和任务进度面板
.nest-drone-info-task-progress-box {
    position: absolute;
    left: 0.32rem;
    top: 0.56rem;
    width: 2.4rem;
    // 基站、无人机信息面板
    .nest-drone-info-box {
        // tab切换
        .nest-drone-tab {
            height: 0.24rem;
            line-height: 0.24rem;
            background: rgba(5, 29, 40, 0.4);
            @include fontColor("mainColor");
            display: flex;
            user-select: none;
            font-weight: 400;
            .tab {
                flex: 1;
                width: 1.2rem;
                text-align: center;
                height: 100%;
                cursor: pointer;
                transition: all linear 0.2s;
                &.active {
                    transition: all linear 0.2s;
                    @include backgroundColor("mainColor");
                    color: #051d28;
                }
            }
        }
        // 基站面板信息
        .nest-info {
            // 基站名称
            .nest-name {
                white-space: nowrap;
                font-size: 0.18rem;
                color: #fff;
                margin-top: 0.16rem;
                img {
                    width: 0.2rem;
                    position: relative;
                    top: 0.05rem;
                }
            }
        }
    }
}
</style>