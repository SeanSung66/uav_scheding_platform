<template>
    <div class="dispatch-main-left-more-task">
        <div
            :class="[
                'dispatch-main-left-more-task-header',
                isHideTaskList && 'dispatch-main-left-more-task-transform',
            ]"
            @click="handleHideMoreTaskList"
        ></div>
        <el-collapse-transition>
            <div
                v-show="!isHideTaskList"
                class="dispatch-main-left-more-task-main"
            >
                <div class="dispatch-main-left-more-task-main-title">
                    <span>批量任务列表</span>
                    <i
                        class="dmlm-task-main-task-cancel"
                        @click="handleCancelAllMutliTaskList"
                    />
                </div>
                <ul
                    class="dispatch-main-left-more-task-main-list"
                    :style="{
                        height: isMissionUnfold ? '2.3rem' : '0.5rem',
                    }"
                >
                    <li
                        v-for="(item, i) in selectedTaskList"
                        :key="i"
                        :style="{
                            paddingRight:
                                selectedTaskList.length === 2 ? '0.06rem' : '0',
                        }"
                        class="dispatch-main-left-more-task-main-list-item"
                    >
                        <span>{{ i | formatNumber }}. {{ item.taskName }}</span>
                        <i
                            :class="[
                                `${
                                    item.taskState === 1 && 'dmlm-task-running'
                                }`,
                                `${
                                    item.taskState === 2 &&
                                    'dmlm-task-completed'
                                } `,
                            ]"
                        />
                    </li>
                </ul>
            </div>
        </el-collapse-transition>
    </div>
</template>

<script>
export default {
    filters: {
        formatNumber: function(value) {
            let tempValue = value + 1;
            if (tempValue < 10) {
                return "0" + tempValue;
            }
            return tempValue;
        }
    },
    props: {
        isMissionUnfold: {
            type: Boolean,
            default: false
        },
        selectedTaskList: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            isHideTaskList: false
        };
    },
    methods: {
        handleHideMoreTaskList() {
            this.isHideTaskList = !this.isHideTaskList;
        },
        handleCancelAllMutliTaskList() {
            this.$emit("handle-cancel-all-mutli-task-list");
        }
    }
};
</script>

<style lang='scss' scoped>
@import "../../../base.scss";

.dispatch-main-left-more-task {
    position: relative;
    &-header {
        height: pxToRem(16px);
        width: 100%;
        @include backgroundColor("op2MainColor");
        cursor: pointer;
        &::before,
        &::after {
            content: "";
            position: absolute;
            top: 0;
            left: 50%;
            width: 0;
            height: 0;
            border-left: 5px solid transparent;
            border-right: 5px solid transparent;
            @include borderSolidBottom(5px, "mainColor");
            animation: bounce-up 2s linear infinite;
        }
        &::before {
            top: 2px;
        }
        &::after {
            top: 7px;
        }
    }
    &-transform {
        &::before,
        &::after {
            border-bottom: none !important;
            @include borderSolidTop(5px, "mainColor");
            animation: bounce-down 2s linear infinite;
        }
    }
    &-main {
        padding: pxToRem(16px) 0 pxToRem(16px) pxToRem(15px);
        @include borderSolidBottom(1px, "op2MainColor");
        color: #fff;
        font-size: pxToRem(14px);
        &-title {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: pxToRem(6px);
            margin-right: pxToRem(15px);
            color: rgba(255, 255, 255, 0.6);
            .dmlm-task-main-task-cancel {
                @include baseIconStyle(16px, 16px);
                @include baseIconImage(-640px, -32px);
                cursor: pointer;
            }
        }
        &-list {
            height: 0.5rem;
            padding-right: pxToRem(9px);
            overflow: auto;
            transition: height 0.6s;
            &::-webkit-scrollbar {
                width: pxToRem(6px);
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
            &-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: pxToRem(6px);
                font-size: pxToRem(14px);
                span {
                    flex: 2;
                    margin-right: pxToRem(20px);
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .dmlm-task-running {
                    @include baseIconStyle(16px, 16px);
                    @include baseIconImage(-960px, -32px);
                    animation: rotateImg 2s linear infinite;
                }
                .dmlm-task-completed {
                    @include baseIconStyle(16px, 16px);
                    @include baseIconImage(-928px, -32px);
                }
            }
        }
    }
}

@keyframes rotateImg {
    0% {
        transform: rotate(0deg);
    }
    100% {
        transform: rotate(360deg);
    }
}
</style>