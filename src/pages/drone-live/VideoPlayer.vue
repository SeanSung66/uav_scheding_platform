<template>
    <div class="video-player-content" @click="handleVideoClick">
        <video
            ref="videoPlayer"
            class="video-player-main"
            autoplay
            muted
        ></video>
    </div>
</template>

<script>
import videojs from "video.js";
import "videojs-flvjs-es6";

export default {
    name: "VideoPlayer",
    props: {
        options: {
            type: Object,
            required: true,
            default: function() {
                return {};
            }
        }
    },
    data() {
        return {
            player: null
        };
    },
    mounted() {
        this.player = videojs(
            this.$refs.videoPlayer,
            {
                ...this.options,
                autoplay: true,
                controls: false,
                controlBar: false,
                bigPlayButton: false,
                errorDisplay: false,
                textTrackDisplay: false,
                captionSettingsMenuItem: false,
                preload: "auto",
                techOrder: ["html5", "flvjs"], // 兼容顺序
                flvjs: {
                    mediaDataSource: {
                        type: "flv",
                        isLive: true,
                        cors: true,
                        withCredentials: false,
                        hasAudio: false
                    },
                    config: {
                        enableWorker: true,
                        enableStashBuffer: true,
                        stashInitialSize: 128,
                        lazyLoad: false,
                        autoCleanupSourceBuffer: true
                    }
                }
            },
            this.onPlayerReady
        );
    },
    beforeDestroy() {
        if (this.player) {
            this.player.dispose();
        }
    },
    methods: {
        onPlayerReady() {
            // this.player.log.error();
            // console.log(this.player);
        },
        handleVideoClick() {
            console.log("click");
        }
    }
};
</script>

<style lang="scss" scoped>
.video-player-content {
    width: 100%;
    height: 100%;
    .video-player-main {
        width: 100%;
        height: 100%;
        /deep/ .vjs-tech {
            width: 100%;
            height: 100%;
        }
        /deep/.vjs-caption-settings {
            display: none;
        }
    }
}
</style>