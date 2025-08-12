<template>
    <div
        class="dcdm-isso_animation_station_battery_wrap"
        :style="{ position: noPosition ? 'static' : 'absolute' }"
        @click="handleShowM300BatteryTable"
    >
        <ul class="dcdm-isso_animation_station_battery_m300">
            <li class="dcdm-isso_animation_station_battery_m300_path_long_1">
                <span
                    class="long_link"
                    :style="{
                        background:
                            computedBatteryList.length &&
                            computedBatteryList[1].batteryGroupStateColor,
                    }"
                ></span>
                <div class="dcdm-isso_animation_station_battery_m300_item">
                    <span
                        v-for="(childItem, j) in computedBatteryList.length &&
                        computedBatteryList[1].batteryInfoList"
                        :key="j"
                        :class="[
                            'battery',
                            `battery_${childItem.batteryPercentageSvgMap}`,
                        ]"
                        :style="{
                            background:
                                computedBatteryList.length &&
                                computedBatteryList[1].batteryGroupStateColor,
                        }"
                    ></span>
                </div>
            </li>
            <li class="dcdm-isso_animation_station_battery_m300_path_short_2">
                <span
                    class="short_link"
                    :style="{
                        background:
                            computedBatteryList.length &&
                            computedBatteryList[0].batteryGroupStateColor,
                    }"
                ></span>
                <div class="dcdm-isso_animation_station_battery_m300_item">
                    <span
                        v-for="(childItem, j) in computedBatteryList.length &&
                        computedBatteryList[0].batteryInfoList"
                        :key="j"
                        :class="[
                            'battery',
                            `battery_${childItem.batteryPercentageSvgMap}`,
                        ]"
                        :style="{
                            background:
                                computedBatteryList.length &&
                                computedBatteryList[0].batteryGroupStateColor,
                        }"
                    ></span>
                </div>
            </li>
        </ul>

        <ul class="dcdm-isso_animation_station_battery_m300">
            <li class="dcdm-isso_animation_station_battery_m300_path_long_3">
                <div class="dcdm-isso_animation_station_battery_m300_item">
                    <span
                        v-for="(childItem, j) in computedBatteryList.length &&
                        computedBatteryList[3].batteryInfoList"
                        :key="j"
                        :class="[
                            'battery',
                            `battery_${childItem.batteryPercentageSvgMap}`,
                        ]"
                        :style="{
                            background:
                                computedBatteryList.length &&
                                computedBatteryList[3].batteryGroupStateColor,
                        }"
                    ></span>
                </div>
                <span
                    class="long_link"
                    :style="{
                        background:
                            computedBatteryList.length &&
                            computedBatteryList[3].batteryGroupStateColor,
                    }"
                ></span>
            </li>
            <li class="dcdm-isso_animation_station_battery_m300_path_short_4">
                <div class="dcdm-isso_animation_station_battery_m300_item">
                    <span
                        v-for="(childItem, j) in computedBatteryList.length &&
                        computedBatteryList[2].batteryInfoList"
                        :key="j"
                        :class="[
                            'battery',
                            `battery_${childItem.batteryPercentageSvgMap}`,
                        ]"
                        :style="{
                            background:
                                computedBatteryList.length &&
                                computedBatteryList[2].batteryGroupStateColor,
                        }"
                    ></span>
                </div>
                <span
                    class="short_link"
                    :style="{
                        background:
                            computedBatteryList.length &&
                            computedBatteryList[2].batteryGroupStateColor,
                    }"
                ></span>
            </li>
        </ul>

        <M300BatteryTable
            v-show="isShowBatteryTableList"
            :computedTableBatteryList="computedTableBatteryList"
        />
    </div>
</template>

<script>
import M300BatteryTable from "../M300-battery-table";

const batteryGroupStateColorMap = new Map()
    .set("电池使用中", localStorage.getItem("themes") == 'blue' ? "#1CC1FF" : "#10FFF2")
    .set("电池组充电中", "#3AC932")
    .set("电池组故障", "#EF2100")
    .set("电池组报警", "#EF2100");

const useStateMap = new Map().set(-1, '').set(0, '上一个使用').set(1, '当前使用').set(2, '下一个使用')


export default {
    props: {
        batteryList: {
            type: Array,
            default: () => []
        },
        noPosition: {
            type: Boolean,
            default: false
        }
    },
    components: {
        M300BatteryTable
    },
    computed: {
        computedBatteryList() {
            return this.batteryList
                ? this.batteryList.map(item => ({
                      ...item,
                      batteryInfoList: item.batteryInfoList.map(childItem => ({
                          ...childItem,
                          batteryPercentageSvgMap: this.computedBatteryPercentage(
                              childItem.percentage
                          )
                      })),
                      batteryGroupStateColor: batteryGroupStateColorMap.get(
                          item.groupState
                      )
                  }))
                : [];
        },
        computedTableBatteryList() {
            let batteryTableList = this.batteryList
                ? this.batteryList.map(
                      ({ batteryInfoList, groupId, groupState, useState }) => {
                          return batteryInfoList.map(infoItem => ({
                              ...infoItem,
                              groupId,
                              groupState,
                              useStateText: useStateMap.get(useState),
                              batteryGroupStateColor: batteryGroupStateColorMap.get(
                                  groupState
                              ),
                              batteryPercentage: this.computedBatteryPercentage(
                                  infoItem.percentage
                              )
                          }));
                      }
                  )
                : [];
            return batteryTableList.flatMap(item => item);
        }
    },
    data() {
        return {
            isShowBatteryTableList: false
        };
    },
    methods: {
        computedBatteryPercentage(percentage) {
            if (percentage <= 25) {
                return 25;
            } else if (percentage > 25 && percentage <= 50) {
                return 50;
            } else if (percentage > 50 && percentage <= 75) {
                return 75;
            } else {
                return 100;
            }
        },
        handleShowM300BatteryTable() {
            this.isShowBatteryTableList = !this.isShowBatteryTableList;
        }
    }
};
</script>

<style lang="scss" scoped>
@import "../../pages/dispatch-center-desc/base.scss";

.dcdm-isso_animation_station_battery_wrap {
    position: absolute;
    right: 0;
    display: flex;
    flex-wrap: wrap;
    width: 44px;
    height: 60px;
    margin-right: pxToRem(16px);
    margin-bottom: pxToRem(16px);
    // overflow: hidden;
    .dcdm-isso_animation_station_battery_m300 {
        // position: relative;
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        width: 44px;
        height: 28px;
        margin-bottom: pxToRem(4px);
        cursor: pointer;
        // overflow: hidden;
        .long_link {
            display: inline-block;
            width: 38px;
            height: 10px;
            mask-size: 100% 100%;
            mask: url(./image/battery/battery_path_long.svg) no-repeat;
            background: #fff;
        }

        .short_link {
            display: inline-block;
            width: 14px;
            height: 5px;
            mask-size: 100% 100%;
            mask: url(./image/battery/battery_path_short.svg) no-repeat;
            background: #fff;
        }

        &_path_long_1,
        &_path_long_3 {
            position: absolute;
            width: 44px;
            text-align: center;
        }
        &_path_short_2,
        &_path_short_4 {
            position: absolute;
            width: 21px;
            text-align: center;
        }
        &_path_long_3 {
            > .long_link {
                margin-bottom: pxToRem(2px);
                transform: rotateZ(180deg);
            }
        }
        &_path_short_4 {
            > .short_link {
                margin-bottom: pxToRem(6px);
                transform: rotateZ(180deg);
            }
        }
        .dcdm-isso_animation_station_battery_m300_item {
            position: relative;
            top: pxToRem(-2px);
            display: flex;
            justify-content: space-between;
            height: 16px;
            overflow: hidden;
            > .battery {
                display: inline-block;
                width: 10px;
                height: 16px;
                mask-size: 100% 100%;
                mask: url(./image/battery/battery_25.svg) no-repeat;
                background: #fff;
            }

            .battery_25 {
                mask: url(./image/battery/battery_25.svg) no-repeat;
            }
            .battery_50 {
                mask: url(./image/battery/battery_50.svg) no-repeat;
            }
            .battery_75 {
                mask: url(./image/battery/battery_75.svg) no-repeat;
            }
            .battery_100 {
                mask: url(./image/battery/battery_100.svg) no-repeat;
            }
        }
    }
}
</style>