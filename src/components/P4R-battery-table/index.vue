<template>
  <div class="battery_info">
    <div class="dcdm-isso_battery_info_title">
      <img
        src="../M300-battery/image/battery/icon_tips.svg"
        @mouseenter="isShowBatterySchematicDiagram = true"
        @mouseleave="isShowBatterySchematicDiagram = false"
      />
      <span>电池位置示意图</span>
      <div class="battery_order" v-show="isShowBatterySchematicDiagram">
        <div class="battery" v-for="(item,index) in batteryOrder" :key="index">{{item}}</div>
      </div>
    </div>
    <el-table :data="batteryList" border style="width: 100%; margin-top: 20px">
      <el-table-column prop="index" label="电池序号"> </el-table-column>
      <el-table-column prop="percentage" label="电量">
        <template slot-scope="scope">
          <span>{{ scope.row.percentage }}%</span>
        </template>
      </el-table-column>
      <el-table-column prop="state" label="状态">
        <template slot-scope="scope">
          <span 
            :class="{'inUse':scope.row.state == '03','inCharge':scope.row.state == '01'}"
          >{{ batteryStatus[scope.row.state] }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="voltage" label="电压">
        <template slot-scope="scope">
          <span>{{ scope.row.voltage }}v</span>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
<script>
export default {
  props: {
    batteryList: {
      default: function () {
        return [];
      },
    },
  },
  data() {
    return {
      batteryStatus: {
        "02": "正常",
        "01": "充电中",
        "03": "使用中",
        "00": "正常",
      },
      isShowBatterySchematicDiagram: false,
      batteryOrder:[3,1,4,2]
    };
  }
};
</script>
<style lang="scss" scoped>
@import "../../pages/dispatch-center-desc/base.scss";
.battery_info {
  position: fixed;
  top: 3.22rem;
  left: 2.83rem;
  width: 4rem;
  height: 3rem;
  padding: 0.16rem 0.24rem;
  background: rgba(5, 29, 40, .9);
  @include borderSolid(1px, "op2MainColor");
  z-index: 301;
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
      color: rgba(255, 255, 255, 0.7);
      background-color: #051d28;
      th,
      tr {
        @include backgroundColor("op04MainColor");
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
            @include backgroundColor("op04MainColor");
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
.dcdm-isso_battery_info {
  &_title {
    position: relative;
    display: flex;
    align-items: center;
    > img {
      width: pxToRem(16px);
      height: pxToRem(16px);
      cursor: pointer;
    }
    span {
      display: inline-block;
      margin-left: pxToRem(8px);
      font-size: pxToRem(14px);
    }
  }
}
  .battery_order{
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-content: center;
    position: absolute;
    left: 1.3rem;
    width: 1.1rem;
    height: .7rem;
    background: #051d28;
    padding: .1rem;
    border-radius: .02rem;
    box-sizing: border-box;
    z-index: 1000;
    .battery{
      display: flex;
      justify-content: center;
      align-items: center;
      width: .4rem;
      height: .25rem;
      margin: .02rem;
      font-size: .14rem;
      color: #000;
      background-color: #fff;
      border-radius: .02rem;
    }
  }
  .inUse{
    @include fontColor("op9MainColor");
  }
  .inCharge{
    color: #3AC932;
  }
</style>