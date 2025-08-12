<template>
    <div class="dtmm_check_item">
        <div class="dtmm_check_item_top">
            <div class="dtmm_check_item_top_left" @click="handleCheckActive">
                <div class="dtmm_citl_title">
                    <span>{{ name }}</span>
                    <span
                        :class="['dtmm_citl_title_arrow', { active: active }]"
                    ></span>
                </div>
                <div class="dtmm_citl_remarks">
                    {{ remarks }}
                </div>
            </div>
        </div>
        <el-collapse-transition>
            <div class="dtmm_check_item_bottom" v-show="active">
                <div class="dtmm_check_item_bottom_title">
                    <span>架次编号</span>
                    <span>航点数量</span>
                    <span>飞行里程</span>
                </div>
                <div
                    v-for="(item, i) in vehicles"
                    :key="i"
                    class="dtmm_check_item_bottom_item"
                >
                    <span>{{ item.code }}</span>
                    <span>{{ item.waypointsNum }}</span>
                    <span>{{ item.flightDistance.toFixed(2) }} m</span>
                </div>
            </div>
        </el-collapse-transition>
    </div>
</template>

<script>
export default {
    props: {
        name: {
            type: String,
            required: true
        },
        remarks: {
            type: String,
            required: true
        },
        vehicles: {
            type: Array,
            required: true,
            default: () => []
        },
        index: {
            type: Number,
            required: true,
            default: 0
        },
        active: {
            type: Boolean,
            required: true,
            default: false
        }
    },
    data() {
        return {
            activeIndex: null
        };
    },
    methods: {
        handleCheckActive() {
            this.$emit("handle-check-active", this.index);
        }
    }
};
</script>

<style lang="scss" scoped>
.dtmm_check_item {
    &_top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: 0.8rem;
        &_left {
            flex: 1;
            margin-right: 0.12rem;
            cursor: pointer;
            .dtmm_citl_title {
                margin-bottom: 0.06rem;
                color: #fff;
                font-size: 0.16rem;
                font-weight: 400;
                &_arrow {
                    position: relative;
                    top: -0.05rem;
                    left: 0.08rem;
                    display: inline-block;
                    width: 0.06rem;
                    height: 0.06rem;
                    @include borderSolidTop(0.01rem, "mainColor");
                    @include borderSolidLeft(0.01rem, "mainColor");
                    transform: rotate(-135deg);
                    transition: all linear 0.2s;
                    &.active {
                        top: -0.01rem;
                        left: 0.06rem;
                        transform: rotate(45deg);
                        transition: all linear 0.2s;
                    }
                }
            }
            .dtmm_citl_remarks {
                font-size: 0.14rem;
                color: rgba(255, 255, 255, 0.6);
                font-weight: 400;
            }
        }
    }
    // 详情区
    &_bottom {
        &_title,
        &_item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            height: 0.32rem;
            color: rgba(255, 255, 255, 0.6);
            font-size: 0.14rem;
            font-weight: 400;
            > span {
                display: inline-block;
                overflow: hidden;
                width: 33.3%;
                margin-right: 6px;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
        }
        &_item {
            color: #fff;
        }
    }
}
</style>