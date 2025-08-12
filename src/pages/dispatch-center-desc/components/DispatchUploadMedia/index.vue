<template>
    <div class="dispatch-upload-media">
        <div class="dispatch-upload-media-title">
            正在同步数据 {{ currentUploadMedia }}/{{ totalUploadMedia }}
            <span>{{ syncUploadProgress.toFixed(0) }}%</span>
        </div>
        <div class="dispatch-upload-media-progress">
            <el-progress
                :percentage="progress"
                :show-text="false"
                :color="progressColor"
            ></el-progress>
            <div class="dispatch-upload-media-progress-stop">
                <el-button type="danger" @click="stopUploadMedia"
                    >取消同步</el-button
                >
            </div>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        syncUploadProgress: {
            type: Number,
            default: 0
        },
        currentUploadMedia: {
            type: Number,
            default: 0
        },
        totalUploadMedia: {
            type: Number,
            default: 0
        }
    },
    data() {
        return {
            progressColor: this.$store.state.themes == 'blue' ? "#1CC1FF" : "#10FFF2"
        }
    },
    methods: {
        stopUploadMedia() {
            this.$emit("handle-stop-upload-media");
        }
    }
};
</script>

<style lang="scss" scoped>
//数据同步窗口
.dispatch-upload-media {
    position: absolute;
    left: 50%;
    bottom: 0.4rem;
    width: 5rem;
    background: rgba(5, 29, 40, 0.8);
    box-sizing: border-box;
    opacity: 1;
    z-index: 99999;
    color: #fff;
    transform: translate(-50%, -30%);
    &-title {
        margin-top: 0.16rem;
        padding-top: 0.05rem;
        padding-bottom: 0.1rem;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        font-family: Microsoft YaHei;
        font-weight: 400;
        line-height: 19px;
        color: #fff;
        opacity: 1;
        span {
            margin-left: 0.05rem;
            line-height: 19px;
            display: flex;
            align-items: center;
        }
    }
    &-progress {
        margin: 0.12rem 0.4rem 0.16rem 0.4rem;
        &-stop {
            display: flex;
            justify-content: center;
            margin-top: 0.2rem;
        }
    }
    .el-progress-bar__outer {
        border-radius: 4px;
        background: rgba(255, 255, 255, 0.2);
    }
    .el-progress-bar__inner {
        border-radius: 4px;
    }
}
</style>