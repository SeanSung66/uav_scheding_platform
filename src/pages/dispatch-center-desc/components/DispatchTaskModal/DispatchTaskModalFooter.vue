<template>
    <footer class="dispatch-task-modal-footer">
        <div class="dtmf_left">
            <span> 已选择{{ checkedLength }}个任务</span>
            <div
                v-show="checkedLength"
                class="dtmf_left_cancle"
                @click="handleCancleSelect"
            >
                取消选择
            </div>
        </div>
        <div
            v-show="checkedLength >= 1"
            class="dtmf_right"
            @click="handleSelectCheckedTask"
        >
            确认选择
        </div>
    </footer>
</template>

<script>
export default {
    name: "DispatchTaskModalFooter",
    props: {
        checkedLength: {
            type: Number,
            required: true,
            default: 0
        }
    },
    methods: {
        handleCancleSelect() {
            this.$emit("handle-cancle-select");
        },
        handleSelectCheckedTask() {
            this.$emit("handle-select-checked-task");
        }
    }
};
</script>

<style lang="scss" scoped>
@import "../../base.scss";

.dispatch-task-modal-footer {
    position: absolute;
    bottom: pxToRem(1px);
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 95%;
    height: pxToRem(45px);
    line-height: pxToRem(45px);
    padding: 0 pxToRem(16px);
    @include borderSolidTop(1px, "op2MainColor");
    .dtmf_left {
        display: flex;
        &_cancle {
            margin-left: pxToRem(6px);
            color: #fd3f3f;
            cursor: pointer;
        }
    }
    .dtmf_right {
        width: pxToRem(88px);
        height:pxToRem(32px);
        line-height:pxToRem(32px);
        border-radius: 4px;
        @include backgroundColor("mainColor");
        color: $baseBackgroundColor;
        text-align: center;
        cursor: pointer;
    }
}
</style>