<template>
    <div class="dcdh-weather">
        <ul class="dcdh-weather_list">
            <li
                v-for="(item, i) in weather"
                :key="i"
                class="dcdh-weather_list_item"
            >
                <i :class="[`dcdh-weather_list_item_icon_${i + 1}`]" />
                <span>{{ item.value }}{{ item.unit }}</span>
            </li>
        </ul>
    </div>
</template>
<script>
export default {
    name: "DispatchHeaderWeather",
    props: {
        weather: {
            type: Array,
            required: true,
            default: () => []
        }
    }
};
</script>

<style lang="scss" scoped>
@import "../../base.scss";

.dcdh-weather {
    // background: linear-gradient(rgba(13, 68, 117, 0.19) 3.55%, rgba(12, 61, 106, 0.52) 61.21%, rgba(36, 120, 196, 0.09) 92.62%);
    flex: 4;
    display: flex;
    width: pxToRem(800px);
    height: pxToRem(32px);
    margin-right: pxToRem(17px);
    color: #fff;
    &_list {
        display: flex;
        align-items: center;
        width: 100%;
        padding: 0 pxToRem(40px);
        &_item {
            flex: 1;
            display: flex;
            justify-content: center;
            align-items: center;
            width: pxToRem(120px);
            height: pxToRem(14px);
            line-height: pxToRem(14px);
            &:last-child {
                border-right: none;
            }
            @for $i from 1 through 6 {
                &_icon_#{$i} {
                    @include baseIconStyle;
                    margin-right: pxToRem(8px);
                    margin-top: pxToRem(1px);
                    @include baseIconImage((-32px) * $i, -32px);
                }
            }
        }
    }
}
</style>