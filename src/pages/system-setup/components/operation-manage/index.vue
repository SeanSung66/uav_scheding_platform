<template>
  <div class="operation-manage">
    <div class="header">
      <div class="time-setting">
        <el-date-picker
          v-model="dateStart"
          value-format="yyyy-MM-dd"
          type="date"
          placeholder="选择开始日期"
          :style="{marginRight:'0.4rem'}"
        >
        </el-date-picker>
        <el-date-picker
          v-model="dateEnd"
          value-format="yyyy-MM-dd"
          type="date"
          placeholder="选择结束日期">
        </el-date-picker>
      </div> 
      <el-input class="user-name"
        placeholder="请输入用户名"
        v-model="userName"
      />
      <el-input class="user-ip"
        placeholder="请输入用户IP"
        v-model="userIP"
      />
      <!-- <el-input class="page-num"
        type="number"
        placeholder="请输入查询页数"
        v-model="pageNo"
      />
      <el-input class="page-size"
        type="number"
        placeholder="请输入查询条数"
        v-model="pageSize"
      /> -->
      <div class='operate-button'>
        <el-button size="small" class="serach" @click="search"
          >查询</el-button
        >
        <el-button size="small" @click="reset">清空</el-button>
        <!-- <el-button size="small" @click="delet">删除</el-button> -->
      </div>
    </div>
    <el-table
      class="log-content"
      ref="multipleTable"
      :data="tableData"
      tooltip-effect="dark"
      style="width: 100%"
      border
      element-loading-background="rgba(5, 29, 40, .8)"
    >
      <el-table-column type="selection" width="40"></el-table-column>
      <el-table-column prop="account" label="账号"></el-table-column>
      <!-- <el-table-column prop="loguserIP" label="IP" width=60></el-table-column> -->
      <el-table-column
        prop="execTime"
        label="登录时间"
        show-overflow-tooltip
      ></el-table-column>
      <el-table-column prop="timeLength" label="登录时长" width="100"></el-table-column>
      <el-table-column prop="methodName" label="方法名"></el-table-column>
      <el-table-column prop="execDateMilli" label="执行时间(ms)"></el-table-column>
      <!-- <el-table-column prop="methodParams" label="methodParams" width="100"></el-table-column> -->
      <el-table-column prop="exception" label="结果" width="100"></el-table-column>
      <!-- <el-table-column label="操作">
        <template slot-scope="scope">
          <el-button
            size="mini"
            style="color: red; border-color: red"
            @click="handleDel(scope.$index, scope.row)"
            >删除</el-button
          >
        </template>
      </el-table-column> -->
    </el-table>
    <el-pagination
      :page-size="pageSize"
      layout="prev, pager, next"
      :total="total"
      @current-change="commonPageChange"
      @prev-click="commonPageChange"
      @next-click="commonPageChange"
    ></el-pagination>

  </div>
</template>

<script>
  export default {
    props: {

    },
    components: {

    },
    computed: {
        timeDefault() {
          var date = new Date();
          let mouth, day;
          if(date.getMonth()<9){
            mouth= "0" + (date.getMonth() +1);
          }else{
            mouth= (date.getMonth() +1);
          }
          if(date.getDate()<10){
            day = "0" + date.getDate();
          } else {
            day = date.getDate();
          }
          var s1 = date.getFullYear() + "-" + mouth + "-" + day;
          return s1;
        }
      },

    data(){
      return {
        tableData:[],
        dateStart:'',
        dateEnd:'',
        userName:'',
        userIP:'',
        pageSize:10,
        pageNo:1,
        total: 0,
        
      }
    },
    methods: {
      /**
       * 请求后台登录日志数据
       * @pageNo :页数，必须 1 Number
       * @pageSize :每页的个数,必须 10 Number
       * @execTimeSort :1-升序，2-降序， 非必须 1 Number
       * @account 账号：模糊查询 非必须 'zykt' String
       * @requestIP 请求IP，精准查询 非必须 
       * @timeLenSort 1-升序，0-降序，按执行时间长排序 1 Number
       * @methodName 	方法名称，模糊查询 'login' String
       * @startExecDate 开始日期 非必须 '2021-08-17' String
       * @endExecDate 结束日期 必须 '2021-08-18' String
       */
      async getOperationlog(){
        let dateEnd = String(this.dateEnd);
        let dateStart=String(this.dateStart);

        if(!this.dateEnd){
          this.$message.error(
            "请选择结束日期"          
          )
          return
        }
        let that = this;
        if(!that.userIP){
          that.userIP='';
        }
        if(!that.userName){
          that.userName='';
        }
        if(!that.dateStart){
          that.dateStart=that.dateEnd;
        }
        if(that.dateStart>that.dateEnd){
          this.$message.error(
            "开始日期要小于结束日期"          
          )
          return
        }
 
        try {
          await this.$get('sys/log/list/sys/logs',{
            pageNo:that.pageNo,
            pageSize:that.pageSize,
            userName:that.userName,
            userIP:that.userIP,
            startExecDate:that.dateStart,
            endExecDate:that.dateEnd,
            endExecDate:dateEnd,
            
          })
          .then(function (res) {
            let logData = res.param.records; // Array length=
            that.total = res.param.total;
            logData.forEach(item=>{
              that.tableData.push({
                account:item.requestAccount,
                execTime:item.execTime,
                timeLength:item.timeLength,
                logUserIP:item.requestIp,
                execDateMilli:item.execDateMilli,
                methodName:item.methodName.split('.')[item.methodName.split('.').length-1],
                methodParams:item.methodParams,
                exception:item.exception ? "异常" : "正常",
              })
            })
          })
          .catch(e=>{console.log(e);})
        } catch (e) {
          
        }
      },
      search(){
        if(!this.pageNo){
          this.$message.error("请输入查询页数")
          return
        }
        if(!this.dateEnd){
          this.$message.error("请输入结束时间")
          return
        }
        if(!this.pageSize){
          this.$message.error("查询条数必须大于0")
          return
        }
        this.tableData=[];
        this.getOperationlog();
        // this.getOperationlog({
        //   userName:this.userName,
        //   userIP:this.userIP,
        //   endDate:this.dateEnd,
        //   pageNo:this.pageNo,
        //   pageSize:this.pageSize,
        // })
        // if(this.userName || this.userIP){
         
        // } else {
        //   this.$message.error("请输入用户名或用户IP")
        //   return
        // }
        
      },
      reset(){
        // this.tableData = [];
        // this.total =1;
        this.dateStart='';
        this.dateEnd='';
        this.userName='';
        this.userIP='';
      },

      commonPageChange(curPageNo) {
        this.pageNo = curPageNo;
        this.getOperationlog();
      },
    },
    mounted(){

      this.dateEnd= this.timeDefault;
      this.getOperationlog();
      // this.getOperationlog({
      //   userName:this.userName,
      //   userIP:this.userIP,
      //    endDate:this.dateEnd,
      //   startDate:'',
      // });
    },
  }
</script>

<style lang="scss" scoped>
.operation-manage {
  height: 100%;
  padding: 0 0.16rem;
  margin-top: 0.16rem;
  overflow: auto;
  .header{
    .time-setting{
      position:absolute;
      left:30%;
      width:30%;
    }
    .user-name{
      position:absolute;
      left:1%;
      width:10%;
    }
    .user-ip{
      position:absolute;
      left:13%;
      width:10%;
    }
    .page-num{
      position:absolute;
      left:23%;
      width:10%;
    }
    .page-size{
      position:absolute;
      left:34%;
      width:10%;
    }
    .operate-button{
      position:absolute;
      left:80%;
      width:20%;
      line-height: 0.42rem;
    }
  }
  .el-table{
    top:6%;
    height:63.6%;
    width:90%;
    z-index:1,
  }
  .el-pagination{
    position:absolute;
    top:85%;
    right:2%;
    z-index:100,
  }
}
/deep/ .operation-manage {
  width:90%;
}
</style>