<template>
    <div class="dcdm-info_task_opearted" :class="{isBatchTask: isBatchTask}">
        <div class="dcdm-info_task_opearted_name" v-if="!isBatchTask">
            <h5>{{ curSelectedTask.taskName }}</h5>
            <i
                v-show="selectedTaskListLength === 1"
                class="dcdm-info_task_opearted_name_del"
                @click="handleTaskOpeartedCancel"
            />
        </div>
        <div v-if="isBatchTask && selectedTaskListLength" class="task">已选{{selectedTaskListLength}}个任务</div>
        <!-- <div class="dcdm-info_task_opearted_database">
            <div class="dcdm-info_task_opearted_database_data">
                <span>数据</span>
                <el-tooltip
                    v-for="(item, i) in opeartedDataMap"
                    :key="i"
                    :content="item.text"
                    effect="dark"
                    placement="top"
                >
                    <i
                        :class="[
                            `dcdm-info_task_opearted_database_data_icon_${
                                i + 1
                            }`,
                        ]"
                        :style="{
                            'background-position-y':
                                i === getGainDataMode
                                    ? '-0.62rem'
                                    : '-0.94rem',
                        }"
                        @click="handleDataStorageModeClick(item, i)"
                    />
                </el-tooltip>
            </div>
            <div class="dcdm-info_task_opearted_database_recording">
                <span>录屏</span>
                <el-tooltip
                    v-for="(item, i) in opeartedRecordingMap"
                    :key="i"
                    :content="item.text"
                    effect="dark"
                    placement="top"
                >
                    <i
                        :class="[
                            `dcdm-info_task_opearted_database_recording_icon_${
                                i + 1
                            }`,
                        ]"
                        :style="{
                            'background-position-y':
                                i === getGainVideoMode
                                    ? '-0.62rem'
                                    : '-0.94rem',
                        }"
                        @click="handleRecordingVideoModeClick(item, i)"
                    />
                </el-tooltip>
            </div>
        </div> -->
    </div>
</template>

<script>
import { mapState } from "vuex";
export default {
    props: {
        selectedMissionId: {
            type: Number,
            default: 0
        },
        opeartedDataMap: {
            type: Array,
            default: () => []
        },
        opeartedRecordingMap: {
            type: Array,
            default: () => []
        },
        curSelectedTask: {
            type: Object,
            default: () => {}
        },
        selectedTaskListLength: {
            type: Number,
            default: 0
        },
        batchTaskDataMap: {
            type: Number,
            default: 0
        },
        batchTaskRecordingMap: {
            type: Number,
            default: 1
        },
        gainDataMode: {
            type: Number,
            default: 0
        },
        gainVideoMode: {
            type: Number,
            default: 1
        }
    },
    watch: {
        selectedMissionId(nextValue) {
            if (nextValue && Object.keys(this.curSelectedTask)) {
                // 更新上传方式
                const { missionProgressDtoList = [] } = this.curSelectedTask;
                const { gainDataMode, gainVideo } = missionProgressDtoList.find(
                    item => item.missionId === nextValue
                );
                if (gainDataMode && gainVideo) {
                    // this.dataStorageModeIndex = gainDataMode;
                    // this.recordingVideoModeIndex = gainVideo;
                    this.$emit("handle-data-storage-mode-click", gainDataMode);
                    this.$emit("handle-recording-video-mode-click", gainVideo);
                }
            }
        },
        // batchTaskDataMap(val) {
        //     this.dataStorageModeIndex = val
        // },
        // batchTaskRecordingMap(val) {
        //     this.recordingVideoModeIndex = val
        // },
    },
    computed: {
        ...mapState(["isBatchTask"]),
        getGainDataMode() {
            return this.isBatchTask ? this.batchTaskDataMap : this.gainDataMode;
        },
        getGainVideoMode() {
            return this.isBatchTask ? this.batchTaskRecordingMap : this.gainVideoMode;
        }
    },
    data() {
        return {
            dataStorageModeIndex: 0,
            recordingVideoModeIndex: 1
        };
    },
    // updated() {
    //     console.log(this.batchTaskDataMap, this.batchTaskRecordingMap);
    // },
    // mounted() {
    //     this.dataStorageModeIndex = this.batchTaskDataMap
    //     this.recordingVideoModeIndex = this.batchTaskRecordingMap
    // },
    methods: {
        handleTaskOpeartedCancel() {
            this.$emit(
                "handle-task-opearted-cancel",
                this.curSelectedTask.taskId
            );
        },
        handleDataStorageModeClick(item, i) {
            if (this.selectedTaskListLength !== 1 && !this.isBatchTask) {
                return;
            }
            // this.dataStorageModeIndex = i;
            this.$emit("handle-data-storage-mode-click", item.value);
        },
        handleRecordingVideoModeClick(item, i) {
            if (this.selectedTaskListLength !== 1 && !this.isBatchTask) {
                return;
            }
            // this.recordingVideoModeIndex = i;
            this.$emit("handle-recording-video-mode-click", item.value);
        }
    }
};
</script>

<style lang="scss" scpoed>
@import "../../../base.scss";

.dcdm-info_task_opearted {
    padding: pxToRem(14px) pxToRem(14px) pxToRem(6px) pxToRem(14px);
    &_name {
        display: flex;
        justify-content: space-between;
        align-items: center;
        h5 {
            font-size: pxToRem(16px);
            font-weight: normal;
        }
        &_del {
            @include baseIconStyle(16px, 16px);
            @include baseIconImage(-640px, -32px);
            cursor: pointer;
        }
    }
    &_database {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: pxToRem(6px) 0;
        &_data,
        &_recording {
            display: flex;
            align-items: center;
            width: pxToRem(106px);
            height: pxToRem(30px);
            padding: 0 pxToRem(6px);
            @include backgroundColor("op1MainColor");
            font-size: pxToRem(14px);
            > i {
                @include baseIconStyle;
                margin-left: pxToRem(8px);
                cursor: pointer;
            }
        }
        &_data {
            @for $i from 1 through 3 {
                &_icon_#{$i} {
                    @include baseIconImage((-128px) + $i * (-32px), -62px);
                }
            }
        }
        &_recording {
            @for $i from 1 through 2 {
                &_icon_#{$i} {
                    @include baseIconImage((-224px) + $i * (-32px), -62px);
                }
            }
        }
    }
}
.isBatchTask {
    // @include backgroundColor("op1MainColor");
    margin-bottom: 1vh;
    .task {
        text-align: center;
    }
    .dcdm-info_task_opearted_database {
        justify-content: space-around;
    }
    .dcdm-info_task_opearted_database_data, .dcdm-info_task_opearted_database_recording {
        width: auto;
        @include borderSolid(1px, "op2MainColor");
    }
}
</style>