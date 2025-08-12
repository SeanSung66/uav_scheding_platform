<template functional>
    <ul class="dcdm-isso_related" :class="{'drone_related':!props.isStation}">
        <li
            v-for="(item, i) in props.relatedStatusMap"
            v-show="!(item.key === 'insideTemperature' && item.value >= 100)"
            :key="i"
            class="dcdm-isso_related_status"
        >
            <i
                :class="[
                    `dcdm-isso_related_status_icon`,
                    props.isStation
                        ?  props.nestType == 3 ? `dcdm-isso_related_status_icon_station_simple_${i + 1}` 
                        : props.nestType == 0 && (item.text == '归中X状态' || item.text == '归中Y状态') ? 
                         `dcdm-isso_related_status_icon_station_2`  : `dcdm-isso_related_status_icon_station_${i + 1}`
                        : `dcdm-isso_related_status_icon_drone_${i + 1}`,
                ]"
            />
            <div class="dcdm-isso_related_status_text">
                <span>{{ item.text }}</span>
                <span
                    >{{
                        item.map
                            ? item.map.get(item.value)
                            : item.value === -100 &&
                              item.key === "insideTemperature"
                            ? "未知"
                            : item.value
                    }}{{
                        (item.value === -100 && item.key === "insideTemperature") || item.value === 'N'
                            ? ""
                            : item.unit
                    }}</span
                >
            </div>
        </li>
    </ul>
</template>

<script>
export default {
    props: {
        isStation: {
            type: Boolean,
            default: true
        },
        relatedStatusMap: {
            type: Array,
            default: () => []
        },
        nestType: {
            type: Number
        }
    }
};
</script>

<style lang="scss" scoped>
@import "../../../base.scss";

.dcdm-isso_related {
    flex: 1;
    height: 0;
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    // height: 3rem;
    overflow: auto;
    // margin-top: pxToRem(16px);
    &_status {
        @include baseInfoItem;
        &_icon {
            @include baseIconStyle(24px, 24px);
            margin: 0 pxToRem(12px);
        }
        @for $i from 1 through 10 {
            &_icon_station_#{$i} {
                @include baseIconImage((-413px) + ($i * -32px), -28px);
            }
            &_icon_station_simple_#{$i}{
                @include baseIconImage((-477px) + ($i * -32px), -28px);
            }
            &_icon_drone_#{$i} {
                @include baseIconImage((3px) + ($i * -32px), -188px);
            }
        }
        @for $i from 11 through 14 {
            &_icon_drone_#{$i} {
                @include baseIconImage((3px) + (($i - 10) * -32px), -219px);
            }
        }
        &_text {
            color: rgba(255,255,255,.6);
            span {
                display: block;
            }
            span:first-child {
                font-size: pxToRem(14px);
            }
            span:last-child {
                font-size: pxToRem(16px);
                color: #fff;
            }
        }
    }
}
.drone_related{
    margin: .08rem 0;
}
::-webkit-scrollbar{
    display: none;
}
</style>