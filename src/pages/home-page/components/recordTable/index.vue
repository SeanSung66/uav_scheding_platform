<template>
  <div class="recordTable">
    <div class="table">
      <div class="title">
        <i class="el-icon-arrow-left" @click="closeCalendarList"></i>
        <span>任务记录</span>
      </div>
      <div class="content">
        <div class="search">
          <div @keyup.enter="queryList">
            <el-input v-model="parameters.taskNameLike" style="width:2.5rem;margin-right:.1rem" clearable placeholder="请输入内容"></el-input>
          </div>
          <el-select v-model="parameters.nestId" filterable style="margin-right:.1rem" clearable placeholder="请选择机巢">
            <el-option
              v-for="item in nestOptions"
              :key="item.value"
              :label="item.nestName"
              :value="item.nestId"
            >
            </el-option>
          </el-select>
          <el-date-picker
            class="date-picker"
            style="margin-right:.1rem"
            v-model="pickerTime"
            type="datetimerange"
            format="yyyy-MM-dd HH:mm"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="handlePickerTime"
          >
          </el-date-picker>
          <el-select v-model="parameters.status" style="margin-right:.1rem" clearable placeholder="请选择状态">
            <el-option
              v-for="item in stateOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
          <el-button @click="queryList">查询</el-button>
          <el-button @click="clearParameters">清空</el-button>
        </div>
        <el-table
          :data="recordData"
          border
          v-loading="isLoading"
          style="width: 100%">
          <el-table-column
            prop="taskName"
            label="任务">
          </el-table-column>
          <el-table-column
            prop="nestName"
            label="基站">
          </el-table-column>
          <el-table-column
            prop="startTime"
            label="时间">
            <template slot-scope="scope">
              <div class="time" v-if="scope.row.startTime">{{$moment(scope.row.startTime).format('yyyy-MM-DD HH:mm')}}</div>
              <div class="time" v-else>-</div>
            </template>
          </el-table-column>
          <el-table-column
            prop="status"
            label="状态">
            <template slot-scope="scope">
              <div class="status" v-if="scope.row.status == 2">
                <span class="green"></span>
                已执行
              </div>
              <div class="status" v-if="scope.row.status == 1">
                <span class="gray"></span>
                已取消
              </div>
              <div class="status" v-if="scope.row.status == 3">
                <span class="red"></span>
                执行失败
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="seconds"
            label="预计飞行时长">
            <template slot-scope="scope">
              <div class="seconds" v-if="scope.row.seconds">{{ (parseInt(scope.row.seconds / 60)) }} min {{scope.row.seconds % 60}}  s</div>
              <div class="seconds" v-else>-</div>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination
          small
          layout="prev, pager, next"
          :total="recordTotalCount"
          @current-change="handleCurrentChange">
        </el-pagination>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      parameters:{
        taskNameLike:null,
        nestId:null,
        startTime:null,
        endTime:null,
        status: null,
      },
      queryParameters:{
        taskNameLike:null,
        nestId:null,
        startTime:null,
        endTime:null,
        status: null,
      },
      pickerTime: null,
      currentPage:1,
      stateOptions: [
        {
          value: 2,
          label: "已执行",
        },
        {
          value: 1,
          label: "已取消",
        },
        {
          value: 3,
          label: "执行失败",
        },
      ],
      nestOptions:[],
      recordData: [],
      recordTotalCount:0,
      isLoading:false,
    };
  },
  created(){
    this.getNestOptions()
  },
  mounted(){
    this.getRecordList()
  },
  methods:{
    closeCalendarList(){
      this.$emit('closeCalendarList')
    },
    queryList(){
      this.currentPage = 1
      this.queryParameters = {...this.parameters}
      this.getRecordList()
    },
    clearParameters(){
      this.currentPage = 1
      this.pickerTime = null
      for(let key in this.parameters){
        this.parameters[key] = null
      }
      this.queryParameters = {...this.parameters}
      this.getRecordList()
    },
    getRecordList(){
      this.isLoading = true
      this.$get('/planBuild/selectPlanDetail',{
        ...this.queryParameters,
        page:this.currentPage,
        limit:10
      }).then(res=>{
        if(res.code == 20000){
          this.recordData = res.param.page.list
          this.recordTotalCount = res.param.page.totalCount
        }else{
          this.$message.error(res.msg)
          this.recordData = []
        }
        this.isLoading = false
      })
    },
    handlePickerTime(time){
      if(time){
        this.parameters.startTime = `${this.$moment(time[0]).format('yyyy-MM-DD HH:mm')}:00`
        this.parameters.endTime = `${this.$moment(time[1]).format('yyyy-MM-DD HH:mm')}:59`
      }else{
        this.parameters.startTime = null
        this.parameters.endTime = null
      }
    },
    getNestOptions(){
      this.$get('/nest/list/nest/region').then(res=>{
        if(res.code == 20000){
          this.nestOptions = res.param.list
        }else{
          this.$message.error(res.msg)
        }
      })
    },
    handleCurrentChange(value){
      this.currentPage = value
      this.getRecordList()
    }
  }
};
</script>

<style lang="scss" scoped>
.recordTable {
  width: calc(100% - 4.45rem);
  height: calc(100% - 0.1rem);
  padding: 0.08rem 0;
  display: flex;
  position: absolute;
  left: 4.4rem;
  box-sizing: border-box;
  .table {
    width: 100%;
    height: 100%;
    @include borderSolid(1px, "op4MainColor");
    .title {
      font-size: 0.16rem;
      color: #fff;
      height: 0.4rem;
      padding-left: 0.16rem;
      display: flex;
      align-items: center;
      @include borderSolidBottom(1px, "op4MainColor");
      .el-icon-arrow-left{
        font-size: .16rem;
        margin-right: .1rem;
        @include fontColor("mainColor");
        padding-top: .02rem;
        cursor: pointer;
      }
    }
    .status{
      display: flex;
      align-items: center;
      span{
        display: inline-block;
        width: .06rem;
        height: .06rem;
        border-radius: 50%;
        background-color: #fff;
        margin-right: .08rem;
      }
      .green {
        background-color: #3ac932;
      }
      .blue {
        background-color: #1cc1ff;
      }
      .red {
        background-color: #ef2100;
      }
    }
    .content {
      width: 100%;
      height: calc(100% - 0.38rem);
      padding: 0.16rem;
      box-sizing: border-box;
      .search {
        display: flex;
        margin-bottom: .16rem;
        /deep/ .el-range-input {
          @include fontColor("mainColor");
          background-color: transparent;
        }
        /deep/ .el-range-separator {
          color: #606266;
        }
        /deep/.el-input__inner {
          background: none;
          @include fontColor('mainColor');
          @include borderSolid(1px, "op7MainColor");
        }
        .el-button {
          @include borderSolid(1px, "op7MainColor");
          border-radius: 4px;
          background: none;
          @include fontColor("op8MainColor");
          margin-left: 0.16rem;
          &:hover {
            background: none;
            @include fontColor("mainColor");
          }
        }
      }
      /deep/.el-table {
        color: rgba(255, 255, 255, 0.8);
        background-color: transparent;
        thead {
          color: rgba(255, 255, 255, 0.8);
          @include backgroundColor("op1MainColor");
          th,
          tr {
            @include backgroundColor("op1MainColor");
          }
        }
        tbody {
          th,
          tr {
            background-color: transparent;
          }
          .el-table__row {
            &:hover {
              > td {
                background: transparent;
              }
            }
          }
        }
      }
      /deep/.el-loading-mask{
        background-color: rgba(0,0,0,.2);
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
      /deep/ .el-pagination {
        float: right;
        margin-top: .2rem;
        .el-pager {
          li {
            color: rgba(255, 255, 255, 0.8);
            background-color: transparent;
            &:hover {
              @include fontColor("mainColor");
            }
          }
          .active {
            @include fontColor("mainColor");
          }
        }
        .btn-prev,
        .btn-next {
          background-color: transparent;
          color: rgba(255, 255, 255, 0.8);
          &:hover {
            @include fontColor("mainColor");
          }
        }
      }
    }
  }
}
</style>