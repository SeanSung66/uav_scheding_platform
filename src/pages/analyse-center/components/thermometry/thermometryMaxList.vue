<template>
  <div class="thermometryMaxList">
    <div class="header">
      <i class="el-icon-arrow-left icon" @click="hideThermometryMaxList"></i>
      <span>红外测温超温列表</span>
    </div>
    <el-table
      :data="tableData"
      :span-method="objectSpanMethod"
      border
      style="width: 100%; margin-top: 20px"
    >
      <el-table-column prop="id" label="标签名" width="180"></el-table-column>
      <el-table-column prop="name" label="部件名"></el-table-column>
      <el-table-column prop="amount1" label="温度值"></el-table-column>
      <el-table-column prop="amount2" label="时间"></el-table-column>
    </el-table>
  </div>
</template>

<script>
export default {
  data() {
    return {
      tableData: [
        {
          id: "12987122",
          name: "王小虎",
          amount1: "234",
          amount2: "3.2",
        },
        {
          id: "12987123",
          name: "王小虎",
          amount1: "165",
          amount2: "4.43",
        },
        {
          id: "12987124",
          name: "王小虎",
          amount1: "324",
          amount2: "1.9",
        },
        {
          id: "12987125",
          name: "王小虎",
          amount1: "621",
          amount2: "2.2",
        },
        {
          id: "12987126",
          name: "王小虎",
          amount1: "539",
          amount2: "4.1",
        },
        {
          id: "12987126",
          name: "王小虎",
          amount1: "539",
          amount2: "4.1",
        }
      ]
    };
  },
  methods: {
    objectSpanMethod({ row, column, rowIndex, columnIndex }) {
      if (columnIndex === 0) {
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
    hideThermometryMaxList() {
      this.$emit("hide-thermometry-max-list");
    }
  }
};
</script>

<style lang="scss" scoped>
.thermometryMaxList {
  position: absolute;
  top: 0;
  right: -1px;
  bottom: 0;
  width: 75%;
  background: #051d28;
  box-sizing: border-box;
  font-size: 0.14rem;
  .header {
    height: 0.4rem;
    line-height: 0.4rem;
    @include backgroundColor("op04MainColor")
    @include borderSolidBottom(1px, "op2MainColor");
    color: rgba(255, 255, 255, 0.8);
    padding-left: 0.16rem;
    box-sizing: border-box;
    .icon {
      @include fontColor("mainColor");
      cursor: pointer;
      margin-right: 0.16rem;
    }
  }
}
</style>