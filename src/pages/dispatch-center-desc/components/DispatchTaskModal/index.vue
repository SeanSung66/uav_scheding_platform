<template>
    <ModalBox>
        <div class="dispatch-task-modal">
            <DispatchTaskModalHeader @click="handleTaskModalHide" />
            <el-tabs v-model="tagInfo.activeTag" @tab-click="handleTabsClick">
                <el-tab-pane
                    v-for="(item, i) in tagInfo.taskTagList"
                    :key="i"
                    :label="item.name"
                    :name="item.name"
                    lazy
                >
                    <DispatchTaskModalMain
                        :checkForm="checkForm"
                        :checkTaskKeyword="checkTaskKeyword"
                        :max="checkBoxGroupMax"
                        :taskCurList="taskCurList"
                        :GROUP_MAX="GROUP_MAX"
                        @handle-input="handleInput"
                        @handle-checked-all-change="handleCheckedAllChange"
                        @handle-task-cur-list-checked="handleTaskCurListChecked"
                    />
                </el-tab-pane>
            </el-tabs>
            <DispatchTaskModalFooter
                :checkedLength="checkedLength"
                @handle-cancle-select="handleCancleSelect"
                @handle-select-checked-task="handleSelectCheckedTask"
            />
        </div>
    </ModalBox>
</template>

<script>
import { OtherHttp, TaskHttp } from "../../unit/http";

import ModalBox from "@/components/modal-box";
import DispatchTaskModalHeader from "./DispatchTaskModalHeader";
import DispatchTaskModalMain from "./DispatchTaskModalMain/index";
import DispatchTaskModalFooter from "./DispatchTaskModalFooter";

const GROUP_MAX = 8;

export default {
    name: "DispatchTaskModal",
    components: {
        ModalBox,
        DispatchTaskModalHeader,
        DispatchTaskModalMain,
        DispatchTaskModalFooter
    },
    props: {
        nestId: {
            type: Number,
            require: true
        },
        unitId: {
            type: Number,
            require: true
        },
        saveAndExecute: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            tagInfo: {
                activeTag: "全部",
                taskTagList: [
                    {
                        name: "全部",
                        id: 0
                    }
                ]
            },
            GROUP_MAX,
            taskCurList: [],
            checkTaskKeyword: "",
            checkForm: {
                checkAll: false,
                isIndeterminate: false,
                taskCurListCheckModel: []
            }
        };
    },
    computed: {
        checkBoxGroupMax() {
            return this.taskCurList.length >= GROUP_MAX
                ? GROUP_MAX
                : this.taskCurList.length;
        },
        taskCurListLength() {
            return this.taskCurList.length;
        },
        checkedLength() {
            return this.checkForm.taskCurListCheckModel.length;
        }
    },
    async created() {
        // Promise.all([this.handleListSysTagBy(), this.handleTaskListTask()]);
        // 在mounted拿不到数据
        Promise.all([this.handleListSysTagBy()]);
        await this.handleTaskListTask()
        if(this.$route.params.taskId && this.saveAndExecute){
            this.checkForm.taskCurListCheckModel = [this.$route.params.taskId]
            const emitTaskList = this.taskCurList.filter(item =>
                this.checkForm.taskCurListCheckModel.includes(item.id)
            );
            this.$emit("handle-select-checked-task", emitTaskList);
        }
    },
    methods: {
        handleTaskModalHide() {
            this.$emit("handle-task-modal-hide");
        },
        handleInput(value) {
            this.checkTaskKeyword = value;
        },
        handleCheckedAllChange(checkedAll) {
            this.checkForm.taskCurListCheckModel = checkedAll
                ? this.taskCurList
                      .map(item => item.id)
                      .filter((item, i) => i < GROUP_MAX)
                : [];
            this.checkForm.isIndeterminate = false;
        },
        handleTaskCurListChecked(checkedList) {
            this.checkForm.taskCurListCheckModel = checkedList;
            this.checkForm.checkAll =
                this.checkedLength === this.checkBoxGroupMax;
            this.checkForm.isIndeterminate =
                this.taskCurListLength >= this.checkBoxGroupMax
                    ? this.checkedLength > 0 &&
                      this.checkedLength < this.checkBoxGroupMax
                    : true;
        },
        handleCancleSelect() {
            this.resetCheckForm();
        },
        handleSelectCheckedTask() {
            this.$confirmBox("此操作将选择该任务待执行, 是否继续?", "提示", {
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                closeOnClickModal: true
            }).then(() => {
                const emitTaskList = this.taskCurList.filter(item =>
                    this.checkForm.taskCurListCheckModel.includes(item.id)
                );
                this.$emit("handle-select-checked-task", emitTaskList);
                this.resetCheckForm();
            });
        },

        async handleTabsClick() {
            const { activeTag, taskTagList } = this.tagInfo;
            const { id: activeTagId } = taskTagList.find(
                item => item.name === activeTag
            );

            this.resetCheckForm();
            await this.handleTaskListTask(activeTagId);
        },
        async handleListSysTagBy() {
            const [err, { code, param, msg }] = await OtherHttp.listSysTagBy(
                this.nestId,
                this.unitId
            );

            if (err || code !== 20000) {
                const errMsg = msg || "获取标签列表错误，请重试！";
                console.error(errMsg);
                return this.$message.error(errMsg);
            }

            const { sysTagEntityList } = param;
            const sortSysTagEntityList = sysTagEntityList.sort(
                (prev, next) => prev.seq - next.seq
            );
            this.tagInfo.taskTagList = this.tagInfo.taskTagList.concat(
                sortSysTagEntityList.filter(item => item.isTask)
            );
        },
        async handleTaskListTask(taskId = 0) {
            const [err, { code, param, msg }] = await TaskHttp.taskListTask({
                taskId,
                nestId: this.nestId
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
        resetCheckForm() {
            this.checkForm.checkAll = false;
            this.checkForm.isIndeterminate = false;
            this.checkForm.taskCurListCheckModel = [];
        }
    }
};
</script>

<style lang='scss' scoped>
@import "../../base.scss";

.dispatch-task-modal {
    position: relative;
    width: pxToRem(640px);
    height: pxToRem(780px);
    @include borderSolid(1px, "op2MainColor");
    background-color: $baseBackgroundColor;
    color: #fff;
    font-size: pxToRem(16px);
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