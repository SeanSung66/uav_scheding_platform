<template>
    <main class="dispatch-task-modal-main">
        <DispatchTaskModalMainSearchInput
            v-show="taskCurList.length"
            :value="checkTaskKeyword"
            @handle-input="handleInput"
        />
        <div class="dtmm_content">
            <p v-show="!taskCurList.length" class="dtmm_content_empty">
                该标签下，暂无任务
            </p>

            <el-checkbox
                v-show="taskCurList.length"
                v-model="checkForm.checkAll"
                :indeterminate="checkForm.isIndeterminate"
                @change="handleCheckAllChange"
            >
                <span>全选</span>
                <span
                    class="dtmm_content_tips"
                    v-show="checkForm.taskCurListCheckModel.length >= GROUP_MAX"
                    >批量任务最多只能选择{{ GROUP_MAX }}个</span
                >
            </el-checkbox>
            <div class="dtmm_content_list">
                <el-checkbox-group
                    v-model="checkForm.taskCurListCheckModel"
                    :max="max"
                    @change="handleTaskCurListChecked"
                >
                    <el-checkbox
                        v-for="(item, index) in taskCurList"
                        v-show="item.name.includes(checkTaskKeyword)"
                        :key="item.id"
                        :label="item.id"
                    >
                        <DispatchTaskModalMainCheckItem
                            v-bind="item"
                            :index="index"
                            @handle-check-active="handleCheckActive"
                        />
                    </el-checkbox>
                </el-checkbox-group>
            </div>
        </div>
    </main>
</template>

<script>
import DispatchTaskModalMainSearchInput from "./DispatchTaskModalMainSearchInput";
import DispatchTaskModalMainCheckItem from "./DispatchTaskModalMainCheckItem";

export default {
    name: "DispatchTaskModalMain",
    components: {
        DispatchTaskModalMainSearchInput,
        DispatchTaskModalMainCheckItem
    },
    model: {
        prop: "taskCurListCheckModel",
        event: "change"
    },
    props: {
        GROUP_MAX: {
            type: Number,
            required: true,
            default: 8
        },
        checkTaskKeyword: {
            type: String,
            required: true,
            default: ""
        },
        max: {
            type: Number,
            required: true,
            default: 1
        },
        taskCurList: {
            type: Array,
            required: true,
            default: () => []
        },
        checkForm: {
            type: Object,
            required: true,
            default: () => {}
        }
    },
    methods: {
        handleInput(value) {
            this.$emit('handle-input' ,value)
        },
        handleCheckAllChange(checkedAll) {
            this.$emit("handle-checked-all-change", checkedAll);
        },
        handleTaskCurListChecked(checkedList) {
            this.$emit("handle-task-cur-list-checked", checkedList);
        },
        handleCheckActive(index) {
            this.$set(this.taskCurList, index, {
                ...this.taskCurList[index],
                active: !this.taskCurList[index].active
            });
        }
    }
};
</script>

<style lang="scss" scoped>
@import "../../../base.scss";

.dispatch-task-modal-main {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    .dtmm_content {
        width: 95%;
        margin-top: pxToRem(16px);
        &_empty {
            margin-top: pxToRem(20px);
            text-align: center;
        }
        &_tips {
            display: inline-block;
            margin-left: pxToRem(6px);
        }
        &_list {
            display: flex;
            overflow: auto;
            height: pxToRem(500px);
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
        }
    }
    /deep/.el-checkbox__input.is-checked + .el-checkbox__label {
        @include fontColor("mainColor");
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
    /deep/.el-checkbox__input.is-focus .el-checkbox__inner {
        @include borderColor("mainColor");
    }
    /deep/.el-checkbox__input.is-indeterminate .el-checkbox__inner {
        @include backgroundColor("mainColor");
    }
    /deep/.el-checkbox__inner::after {
        border-color: #000;
    }
    /deep/.el-checkbox__input.is-indeterminate .el-checkbox__inner::before {
         border-color: #000;
    }
}

.el-checkbox-group {
    width: 100%;
}

.el-checkbox {
    display: flex;
    align-items: baseline;
}

/deep/.el-checkbox__label {
    width: 100%;
}

</style>