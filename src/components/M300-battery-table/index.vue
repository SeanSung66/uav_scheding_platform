<template>
    <div class="dcdm-isso_battery_info">
        <div class="dcdm-isso_battery_info_title">
            <img
                src="../M300-battery/image/battery/icon_tips.svg"
                @mouseenter="showBatterySchematicDiagram"
                @mouseleave="hideBatterySchematicDiagram"
            />
            <span>电池位置示意图</span>
            <div
                v-show="isShowBatterySchematicDiagram"
                class="dcdm-isso_battery_info_title_diagram"
            >
                <img
                    src="../M300-battery/image/battery/battery_schematic_diagram.png"
                />
            </div>
        </div>
        <el-table
            :data="computedTableBatteryList"
            :span-method="objectSpanMethod"
            border
            style="width: 100%; margin-top: 20px"
        >
            <el-table-column prop="groupId" label="电池组">
                <template slot-scope="scope">
                    <span
                       
                        >{{ scope.row.groupId }} {{ scope.row.useStateText }}</span
                    >
                </template>
            </el-table-column>
            <el-table-column prop="groupState" label="电池组状态">
                <template slot-scope="scope">
                    <span
                        :style="{ color: scope.row.batteryGroupStateColor }"
                        >{{ scope.row.groupState }}</span
                    >
                </template>
            </el-table-column>
            <el-table-column prop="batteryIndex" label="电池组序号">
            </el-table-column>
            <el-table-column prop="percentage" label="电量">
                <template slot-scope="scope">
                    <span>{{ scope.row.percentage }}%</span>
                </template>
                
            </el-table-column>
            <el-table-column prop="batteryChatState" label="电池状态">
                <template slot-scope="scope">
                    <span
                        :style="{ color: scope.row.batteryGroupStateColor }"
                        >{{ scope.row.batteryChatState }}</span
                    >
                </template>
            </el-table-column>
        </el-table>
    </div>
</template>

<script>

export default {
    props: {
        computedTableBatteryList: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            isShowBatterySchematicDiagram: false
        };
    },
    methods: {
        objectSpanMethod({ row, column, rowIndex, columnIndex }) {
            if (columnIndex === 0 || columnIndex === 1) {
                if (rowIndex % 2 === 0) {
                    return {
                        rowspan: 2,
                        colspan: 1
                    };
                } else {
                    return {
                        rowspan: 0,
                        colspan: 0
                    };
                }
            }
        },
        showBatterySchematicDiagram() {
            this.isShowBatterySchematicDiagram = true;
        },
        hideBatterySchematicDiagram() {
            this.isShowBatterySchematicDiagram = false;
        }
    }
};
</script>

<style lang="scss" scoped>
@import "../../pages/dispatch-center-desc/base.scss";
.dcdm-isso_battery_info {
    position: fixed;
    top: pxToRem(282px);
    left: pxToRem(280px);
    width: pxToRem(608px);
    // height: pxToRem(351px);
    padding: pxToRem(24px);
    background: #051A28;
    @include borderSolid(1px, "op2MainColor");
    z-index: 301;
    &_title {
        position: relative;
        display: flex;
        align-items: center;
        > img {
            width: pxToRem(14px);
            height: pxToRem(14px);
            cursor: pointer;
        }

        &_diagram {
            position: absolute;
            left: pxToRem(150px);
            padding: pxToRem(16px) pxToRem(24px);
            background: #051d28;
            z-index: 99;
        }

        span {
            display: inline-block;
            margin-left: pxToRem(8px);
            font-size: pxToRem(16px);
        }
    }
    /deep/.el-table {
        max-height: 8.2rem;
        overflow: auto;
        color: rgba(255, 255, 255, 0.8);
        background-color: transparent;
        &::-webkit-scrollbar {
            width: 0.05rem;
            height: 0.4rem;
        }
        &::-webkit-scrollbar-thumb {
            border-radius: 0.1rem;
            @include backgroundColor("op2MainColor");
        }
        &::-webkit-scrollbar-track {
            opacity: 0;
        }
        thead {
            color: rgba(255, 255, 255, 0.8);
            background-color: #051d28;
            th,
            tr {
                @include backgroundColor("op04MainColor")
            }
        }
        tbody {
            th,
            tr {
                background-color: #051d28;
            }
            .el-table__row {
                &:hover {
                    > td {
                        @include backgroundColor("op04MainColor")
                    }
                }
            }
        }
    }

    /deep/.el-table--border,
    .el-table--group {
        @include borderSolid(1px, "op1MainColor");
        border-bottom: none;
    }
    /deep/.el-table--border {
        td,
        th {
            @include borderSolidRight(1px, "op1MainColor");
            @include borderSolidBottom(1px, "op1MainColor");
        }
        &::after,
        &::before {
            background-color: transparent;
        }
    }

    /deep/.el-table__empty-block {
        @include borderSolidBottom(1px, "op1MainColor");
    }
}
</style>