<template functional>
    <header class="dispatch-task-modal-header">
        <span class="dtmh_title">任务列表</span>
        <i class="el-icon-close" v-on="listeners" />
    </header>
</template>

<script>
export default {
    name: "DispatchTaskModalHeader"
};
</script>

<style lang="scss" scoped>
@import "../../base.scss";

.dispatch-task-modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: pxToRem(40px);
    padding: 0 pxToRem(16px);
    @include borderSolidBottom(1px, "op2MainColor");
    .dtmh_title {
        font-size: pxToRem(18px);
        cursor: default;
    }
    .el-icon-close {
        @include fontColor("mainColor");
        cursor: pointer;
    }
}


</style>