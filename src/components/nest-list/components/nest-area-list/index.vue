<template>
    <div :class="['nest-area-list', { hide: nestItem.menuShow }]">
        <div
            :class="['item-title', { centerItemTitle: ctrlCenter }]"
            @click.stop="changeMenuShow"
        >
            <span
                class="area-icon"
                v-if="ctrlCenter"
                @click.stop="changeEyes(nestItem)"
                :class="{ noeyes: nestItem.showStatus == 0 }"
            >
                <img :src="require('./images/'+$store.state.themes+'/eyes.png')" alt />
            </span>
            <span class="area-icon" v-else>
                <i class="el-icon-location icon"></i>
            </span>
            <span class="area-name">
                {{ nestItem.regionName || nestItem.unitName }}
            </span>
            <span class="total-nest">
                {{ nestItem.total }} 个{{
                    type === "station" ? "基站" : "移动终端"
                }}
            </span>
            <span
                :class="['region-arow', { close: !nestItem.menuShow }]"
            ></span>
            <!-- <span v-show="type === 'station' && ctrlCenter" class="total-start" @click.stop="handleTotalStart">一键下发</span> -->
        </div>
        <div :class="['item-content', { hide: !nestItem.menuShow }]">
            <slot v-bind:nestItemChildren="nestItem.children"> </slot>
        </div>
    </div>
</template>
<script>
export default {
    props: {
        customItemTitle: String,
        index: Number,
        type: String,
        currentNest: Number,
        nestItem: Object,
        ctrlCenter: Boolean
    },
    data() {
        return {};
    },
    created() {
        this.nestItem.children.forEach(item => {
            if(item.id === this.$route.query.id) {
                console.log('this.currentNest: ', this.currentNest);
                this.$set(this.nestItem, "menuShow", true);
            }
        })
    },
    // watch: {
    //     currentNest(newVal) {
    //         console.log('newVal: ', newVal);
    //         this.nestItem.children.forEach(item => {
    //             if(item.id === this.currentNest) {
    //                 this.$set(this.nestItem, "menuShow", true);
    //             }
    //         })
    //     }
    // },
    methods: {
        changeEyes(nest) {
            nest.showStatus = !nest.showStatus;
            nest.children.forEach((item,i) => {
                item.showStatus = !nest.showStatus
            });
            this.$emit("change-eyes", nest, nest.showStatus);
        },
        changeMenuShow() {
            this.$set(this.nestItem, "menuShow", !this.nestItem.menuShow);
        },
        handleTotalStart() {
          this.$emit('handle-total-start')
        }
    }
};
</script>
<style lang="scss" scoped>
.nest-area-list {
    // background: rgba(5, 29, 40, 0.8);
    border-radius: 0.02rem;
    @include borderSolidBottom(1px, "op2MainColor");
    cursor: pointer;
    &.hide {
        padding-bottom: 0;
    }
    .box-title {
        padding-left: 0.16rem;
        font-size: 0.16rem;
        font-family: Microsoft YaHei;
        font-weight: 400;
        line-height: 0.48rem;
        color: rgba(255, 255, 255, 0.8);
    }
    .noeyes {
        opacity: 0.4;
    }
    .item-title {
        @include fontColor("mainColor");
        height: 0.48rem;
        line-height: 0.48rem;
        padding-left: 0.07rem;
        padding-right: 0.07rem;
        overflow: hidden;
        .area-icon {
            width: 100%;
            height: 100%;
            margin-right: 0.06rem;
            img {
                // width: 100%;
                // height: 100%;
                position: relative;
                top: 0.02rem;
            }
            .icon{
                font-size: .14rem;
            }
        }
        .area-name {
            margin-right: 0.1rem;
            font-weight: 400;
        }
        .total-nest {
            margin-right: 0.28rem;
            color: rgba(255, 255, 255, 0.8);
        }
        .total-start {
            float: right;
            width: 0.8rem;
            height: 0.24rem;
            line-height: 0.24rem;
            margin-right: 0.2rem;
            margin-top: 0.12rem;
            @include borderSolid(1px, "mainColor");
            border-radius: 4px;
            text-align: center;
        }
        .region-arow {
            float: right;
            position: relative;
            &::before {
                content: "";
                position: absolute;
                right: 0;
                top: 0.23rem;
                width: 0.08rem;
                height: 0.08rem;
                @include borderSolidLeft(1px, "mainColor");
                @include borderSolidTop(1px, "mainColor");
                transform: rotate(45deg);
                cursor: pointer;
                transition: transform linear 0.2s;
            }
            &:hover {
                &::before {
                    @include borderSolidLeft(2px, "mainColor");
                    @include borderSolidTop(2px, "mainColor");
                }
            }
            &.close {
                &::before {
                    top: 0.16rem;
                    transform: rotate(-135deg);
                    transition: transform linear 0.2s;
                }
            }
        }
    }
    .centerItemTitle {
        background-color: transparent;
    }
    .item-content {
        // padding-left: 0.16rem;
        // padding-right: 0.16rem;
        &.hide {
            display: none;
        }
    }
}
</style>