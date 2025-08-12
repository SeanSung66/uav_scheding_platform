<template>
    <div class="dcdm-info_task_info">
        <div class="dcdm-info_task_info_progress">
            <i class="dcdm-info_task_info_progress_icon" />
            <div class="dcdm-info_task_info_progress_text">
                <span>总进度</span>
                <span>{{ computedPercentage || "_" }}</span>
            </div>
        </div>
        <div class="dcdm-info_task_info_time">
            <i class="dcdm-info_task_info_time_icon" />
            <div class="dcdm-info_task_info_time_text">
                <span>总时长</span>
                <span>{{ computedFlyTime || "_" }}</span>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        selectedTaskList: {
            type: Array,
            default: () => []
        },
        flyTotalTime: {
            type: Number,
            default: 0
        },
        taskCurrentIndex: {
            type: Number,
            default: 0
        }
    },
    computed: {
        isSingleTask() {
            return this.selectedTaskList.length === 1;
        },
        computedPercentage() {
            let percentage = this.isSingleTask
                ? this.getSingleTaskParecentage()
                : this.getMultiTaskParecentage();
            // 单任务任务进度 所有架次执行完毕执行完成
            // 多任务任务进度 socket 可以获取
            return percentage;
        },
        computedFlyTime() {
            // 单任务任务时长 所有架次执行累加
            // 多任务任务时长 socket 可以获取
            let flyTime = this.isSingleTask
                ? this.getSingleTaskFlyTime()
                : this.getMultiTaskFlyTime();
            return flyTime;
        }
    },
    methods: {
        getSingleTaskParecentage() {
            const task = this.selectedTaskList[0];
            return (
                Object.keys(task).length &&
                `${task.taskPercentage} / ${task.missionProgressDtoList &&
                    task.missionProgressDtoList.length}`
            );
        },

        getSingleTaskFlyTime() {
            const task = this.selectedTaskList[0];
            return typeof task.flyTime === "number"
                ? `${this.handleFormatTime(
                      Math.floor(task.flyTime / 60)
                  )}:${this.handleFormatTime(task.flyTime % 60)}`
                : task.flyTime;
        },
        getMultiTaskParecentage() {
            return  this.selectedTaskList.length && `${this.taskCurrentIndex + 1} / ${this.selectedTaskList.length}`
        },
        getMultiTaskFlyTime() {
            return typeof this.flyTotalTime === "number"
                ? `${this.handleFormatTime(
                      Math.floor(this.flyTotalTime / 60)
                  )}:${this.handleFormatTime(this.flyTotalTime % 60)}`
                : this.flyTotalTime;
        },
        handleFormatTime(time) {
            if (Number(time) < 10) {
                return "0" + time;
            } else {
                return time;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
@import "../../../base.scss";

.dcdm-info_task_info {
    display: flex;
    width: 100%;
    @include backgroundColor("op1MainColor");
    &_progress,
    &_time {
        flex: 1;
        @include baseInfoItem;
        &_icon {
            @include baseIconStyle(24px, 24px);
            margin: 0 pxToRem(16px);
        }
        &_text {
            color: rgba(255,255,255,.6);
            span {
                display: block;
            }
            span:first-child {
                font-size: pxToRem(14px);
            }
            span:last-child {
                font-size: pxToRem(16px);
                color: #fff;
            }
        }
    }
    &_progress {
        &_icon {
            @include baseIconImage(-573px, -28px);
        }
    }
    &_time {
        &_icon {
            @include baseIconImage(-606px, -28px);
        }
    }
}
</style>