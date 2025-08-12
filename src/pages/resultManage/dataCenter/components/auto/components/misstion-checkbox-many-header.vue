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
            <!-- <el-button
                type="text"
                size="mini"
                class="cancel"
                v-if="!sync_box"
                @click="handleMany"
                >批量同步源数据</el-button
            > -->
            <el-button
                type="text"
                size="mini"
                class="cancel"
                v-if="typeActive === 1"
                @click="handleManySetVideoPosterizeTime"
                >视频抽帧</el-button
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
        },
        sync_box: {
            type: Boolean,
            default: false
        },
        typeActive: {
            type: Number,
            default: 0
        },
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
        handleMany() {
            this.$emit("handle-many");
        },
        handleManySetVideoPosterizeTime() {
            this.$emit("handle-many-set-video-posterizeTime");
        },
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
.many {
    height: 0.24rem;
    color: #000;
}
</style>