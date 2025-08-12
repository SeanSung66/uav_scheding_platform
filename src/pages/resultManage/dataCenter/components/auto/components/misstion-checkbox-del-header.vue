<template>
    <MisstionHeaderWrap>
        <div class="misstion-del-count" @click="handleGoBack"
            >已选{{ checkedLength }}个任务</div
        >
        <div>
            <el-button
                type="text"
                size="mini"
                class="cancel"
                @click="handleSelectedAll"
                >全选</el-button
            >
            <el-button
                type="text"
                size="mini"
                class="cancel"
                @click="handleCancel"
                >取消选择</el-button
            >
            <el-button
                type="text"
                size="mini"
                class="cancel"
                @click="handleDownload"
                >下载</el-button
            >
            <el-button
                size="mini"
                type="danger"
                class="delete"
                @click="handleDelete"
                >删除</el-button
            >
        </div>
    </MisstionHeaderWrap>
</template>
<script>
import MisstionHeaderWrap from "./common/misstion-header-wrap";

export default {
    props: {
        checkedLength: {
            type: Number,
            default: 0
        }
    },
    data() {
        return {};
    },
    components: {
        MisstionHeaderWrap
    },
    methods: {
        handleSelectedAll() {
            this.$emit("handle-selected-all");
        },
        handleGoBack() {
            this.$emit("handle-back");
        },
        handleCancel() {
            this.$emit("handle-cancel");
        },
        handleDelete() {
            this.$emit("handle-del");
        },
        handleDownload() {
            this.$emit("handle-download");
        }
    }
};
</script>
<style lang="scss" scoped>
.misstion-del-count {
    cursor: pointer;
    &::before {
        content: "";
        position: relative;
        top: -0.01rem;
        display: inline-block;
        height: 0.06rem;
        width: 0.06rem;
        margin-right: 0.13rem;
        border-width: 0.01rem 0.01rem 0 0;
        @include borderColor("mainColor");
        border-style: solid;
        transform: matrix(-0.71, 0.71, 0.71, 0.71, 0, 0);
    }
}
.cancel {
    @include fontColor("mainColor");
}
.delete {
    width: 0.73rem;
    height: 0.24rem;
    border-radius: 2px;
    border: none;
    color: #000;
    background-color: rgba(239, 33, 0, 1);
}
.icon {
    width: .16rem;
    height: .16rem;
}
</style>