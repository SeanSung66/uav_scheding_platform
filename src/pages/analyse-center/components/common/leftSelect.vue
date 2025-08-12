<template>
  <div class="status_wrap">
    <div
      class="status"
    >
      <div
        class="status-text"
        :class="{ active: treeParamsObj.activeStatus == item.index }"
        v-for="item in statusList"
        :key="item.index"
        @click="changeStatus(item.index)"
      >
        {{ item.name }}
      </div>
    </div>
    <div
      class="status"
    >
      <div class="txt">时间筛选：</div>
      <el-date-picker
        v-model="date"
        type="daterange"
        size="mini"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="yyyy-MM-dd"
        @change="changeDate"
      >
      </el-date-picker>
    </div>

  </div>
</template>

<script>
  import {statusList} from "../../permissions"
  import Moment from "moment";
  export default {
    props: {
      treeParamsObj: Object
    },
    data() {
      return {
        statusList, // 状态列表
        date: [ Moment().subtract('days', 7).format('YYYY-MM-DD'),Moment().format('YYYY-MM-DD')], // 时间段刷选
        // date: undefined
      }
    },
    methods:{
      // 改变状态
      changeStatus(i) {
        let treeParamsObj = { ...this.treeParamsObj }
        treeParamsObj.activeStatus = i
        this.$emit("update:treeParamsObj", treeParamsObj)
        this.$emit("changeSelect", "status")
      },
      // 改变树状时间
      changeDate(dateArr) {
        let treeParamsObj = { ...this.treeParamsObj }
        if (dateArr) {
          treeParamsObj.startTime = dateArr[0];
          treeParamsObj.endTime = dateArr[1];
        } else {
          treeParamsObj.startTime = undefined;
          treeParamsObj.endTime = undefined;
        }
        this.$emit("update:treeParamsObj", treeParamsObj)
        this.$emit("changeSelect", "date")
      },
    }, 
  }
</script>

<style lang="scss" scoped>
  .status_wrap {
    padding: 0.16rem;
    /deep/ .el-range-input {
      color: #fff;
      background-color: transparent;
    }
    /deep/ .el-range-separator {
      color: #606266;
    }
    /deep/ .el-input__inner {
      color: #fff;
      @include borderColor("op6MainColor");
      background-color: transparent;
    }
  }
  .status {
    display: flex;
    justify-content: center;
    margin-bottom: .16rem;
    &:last-child {
      margin-bottom: 0;
    }
    .txt {
      height: 0.26rem;
      line-height: 0.26rem;
      margin-right: 0.1rem;
      color: #ffffff;
      word-break: keep-all;
      font-size: 0.13rem;
    }
    // div {
    //   font-size: 0.13rem;
    //   font-weight: 400;
    //   color: #ffffff;
    //   word-break: keep-all;
    // }
    .status-text {
      display: inline-block;
      margin-left: 0.1rem;
      cursor: pointer;
      padding: 0.05rem;
      background: none;
      word-break: keep-all;
      font-size: 0.13rem;
      color: #ffffff;
      &.active {
        @include backgroundColor("mainColor");
        color: black;
        border-radius: 0.02rem;
      }
    }
  }
</style>
