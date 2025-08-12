<template>
  <div class="planList">
    <div class="listTitle">
      <span>计划</span>
      <div class="createPlan" @click="createTask">
        <img :src="require(`../../img/${$store.state.themes}/createTask.svg`)" alt="">
        <span>新建计划</span>
      </div>
    </div>
    <div class="list" :class="{'listNoData': planList.length == 0}">
      <div class="listContent" id="ListContent" v-show="planList.length !== 0">
        <div
          class="listItem"
          :class="{ closeTask: !item.show }"
          v-for="(item,index) in planList"
          :key="index"
        >
          <div class="topInfo">
            <div class="info">
              <div class="name">{{item.taskName || '未知'}}</div>
              <div class="nest">{{item.nestName || '未知'}}</div>
            </div>
            <div class="operation">
              <img src="../../img/edit.svg" title="编辑" @click="editPlan(item,index)" alt="">
              <img src="../../img/more.svg" @click="planOperation(index)" alt="">
              <div class="more" v-show="item.showOperation">
                <span @click="deletePlan(item,index)">删除</span>
              </div>
            </div>
          </div>
          <div class="bottomInfo">
            <div class="timeInfo">
              <div class="model">{{item.planType == 1 ? '周期':'定期'}}</div>
              <div class="time" :title="item.previewTxt">{{item.previewTxt}}</div>
            </div>
            <el-switch
              v-model="item.show"
              @change="switchChange(item,index)"
              :active-color="
                $store.state.themes == 'blue' ? '#1cc1ff' : '#11FFF1'
              "
              inactive-color="rgba(255, 255, 255, 0.2)"
            >
            </el-switch>
          </div>
        </div>
      </div>
      <img v-show="planList.length == 0" src="../../img/noData.svg" alt="">
    </div>
    <el-pagination
      v-show="planList.length != 0"
      small
      layout="prev, pager, next"
      :total="planTotalCount"
      :page-size="5"
      @current-change="handleCurrentChange">
    </el-pagination>
  </div>
</template>

<script>
export default {
  data() {
    return {
      planList: [],
      planTotalCount:0,
      planCurrent:1
    };
  },
  mounted(){
    this.getPlanList()
  },
  methods:{
    handleCurrentChange(value){
      this.planCurrent = value
      this.getPlanList()
    },
    //计划开关
    switchChange(item,index){
      this.$post('/planBuild/updateData',{
        ...item,
        planStatus:this.planList[index].show ? "1" : "0" 
      }).then(res=>{
        if(res.code == 20000){
          this.$forceUpdate()
          // this.getPlanList()
          this.$message.success(this.planList[index].show ? '开启成功' : '关闭成功', 3)
          this.$emit('refreshCalendar')
        }else{
          this.$message.error(res.msg)
        }
      })
    },
    getPlanList(){      
      const loading = this.$loading({
        target:document.getElementById('ListContent'),
        lock: true,
        background: "rgba(0, 0, 0, .3)"
      });
      this.$get('/planBuild/selectList',{
        page:this.planCurrent,
        limit:5
      }).then(res=>{
        if(res.code == 20000) {
          this.planList = res.param.page.list
          this.planTotalCount = res.param.page.totalCount
          this.planList.forEach(item=>{
            item.showOperation = false
            item.show = item.planStatus == 0 ? false : true
            item.previewTxt = this.formatPreviewTxt(item)
          })
          if(this.planList.length == 0 && this.planCurrent > 1){
            this.getPlanList()
          }
          // console.log('this.planList: ', this.planList);
        }else{
          this.planList = []
          this.$message.error(res.msg)
        }
        loading.close();
      }).catch(()=>{
        this.planList = []
        loading.close();
      })
    },
    formatPreviewTxt(item) {
      const { planBuildConfigDto } = item
      let str = "";
      if (item.planType == 0) {
        if(item.detailStatus == 0){
          str = `将于 ${this.$moment(planBuildConfigDto.startTime).format(
            "YYYY-MM-DD HH:mm"
          )} 执行`;
        }else{
          let planPerformMap = new Map()
            .set(1,'已取消')
            .set(2,'已执行')
            .set(3,'执行失败')
          str = `计划 ${planPerformMap.get(item.detailStatus)}`;
        }
      } else {
        planBuildConfigDto.dealTime = planBuildConfigDto.time.substring(0, planBuildConfigDto.time.length - 3)
        if (planBuildConfigDto.intervalType == "day") {
          if (planBuildConfigDto.interval == 1) {
            str = `每天 ${planBuildConfigDto.dealTime} 重复`;
          } else {
            str = `每${planBuildConfigDto.interval}天 ${planBuildConfigDto.dealTime} 重复`;
          }
        } else if (planBuildConfigDto.intervalType == "week") {
          let weekArr = ["周一","周二","周三","周四","周五","周六","周日"];
          let newWeek = []
          planBuildConfigDto.nextIntervals.forEach(item=>{
            newWeek.push(weekArr[item-1])
          })
          if (planBuildConfigDto.interval == 1) {
            str = `每周 ${newWeek.join("，")} ${planBuildConfigDto.dealTime} 重复`;
          } else {
            str = `每${planBuildConfigDto.interval}周 ${newWeek.join("，")} ${planBuildConfigDto.dealTime} 重复`;
          }
        } else {
          if (planBuildConfigDto.interval == 1) {
            str = `每月 ${planBuildConfigDto.nextIntervals.join("，")}日 ${planBuildConfigDto.dealTime} 重复`;
          } else {
            str = `每${planBuildConfigDto.interval}月 ${planBuildConfigDto.nextIntervals.join("，")}日 ${planBuildConfigDto.dealTime} 重复`;
          }
        }
      }
      return str;
    },
    // 编辑任务
    editPlan(item){
      this.$emit('create-task',{
        nestId:item.nestId,
        planInfo:item
      })
    },
    //  删除任务
    deletePlan(item){
      this.$confirm(`此操作将删除计划, 是否继续?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$post('/planBuild/deletes',{
          ids:[item.id]
        }).then(res=>{
          if(res.code == 20000){
            this.$message({
              type: 'success',
              message: '删除成功!'
            });
            this.getPlanList()
            this.$emit('refreshCalendar')
          }else{
            this.$message.error(res.msg)
          }
        })
      }).catch(() => {

      });
    },
    planOperation(index){
      this.$set(this.planList, index, {
        ...this.planList[index],
        showOperation: !this.planList[index].showOperation,
      });
    },
    //  创建任务
    createTask(){
      this.$emit('create-task')
    }
  }
};
</script>

<style lang="scss" scoped>
.planList {
  width: 4.08rem;
  height: 100%;
  margin-left: 0.08rem;
  @include borderSolid(1px, "op4MainColor");
  .listTitle {
    height: 0.4rem;
    line-height: 0.4rem;
    @include borderSolidBottom(1px, "op4MainColor");
    box-sizing: border-box;
    font-size: 0.14rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 0.08rem;
    .createPlan {
      width: 0.8rem;
      height: 0.26rem;
      color: #051d28;
      font-size: 0.12rem;
      display: flex;
      justify-content: center;
      align-items: center;
      border-radius: 2px;
      @include backgroundColor("mainColor");
      cursor: pointer;
      img{
        width: .14rem;
        height: .14rem;
        margin-right: .03rem;
      }
      span{
        height: 0.26rem;
        line-height: .26rem;
      }
    }
  }
  .list {
    height: calc(100% - .8rem);
    padding: 0.16rem;
    box-sizing: border-box;
    .listContent{
      width: 100%;
      height: 100%;
      overflow: auto;
    }
    .listItem {
      width: 100%;
      height: 1.22rem;
      @include borderSolid(1px, "op4MainColor");
      border-radius: 0.04rem;
      margin-bottom: 0.16rem;
      box-sizing: border-box;
      .topInfo {
        height: 0.84rem;
        display: flex;
        justify-content: space-between;
        .info {
          flex: 1;
          width: 0;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 0.08rem 0 0.08rem 0.16rem;
          box-sizing: border-box;
          .name {
            @include fontColor("mainColor");
            font-size: 0.16rem;
            margin-bottom: 0.15rem;
          }
          .nest {
            font-size: 0.12rem;
            color: rgba(255, 255, 255, 0.6);
          }
        }
        .operation {
          width: .5rem;
          display: flex;
          justify-content: space-around;
          align-items: center;
          margin-right: .1rem;
          position: relative;
          img{
            width: .16rem;
            height: .16rem;
            cursor: pointer;
          }
          .more{
            width: .8rem;
            position: absolute;
            top: .54rem;
            right: -.1rem;
            background-color:#051A28;
            span{
              width: 100%;
              height: .29rem;
              display: flex;
              justify-content: center;
              align-items: center;
              cursor: pointer;
              &:hover{
                background-color: rgba(255, 255, 255, 0.4);
              }
            }
          }
        }
      }
      .bottomInfo {
        height: 0.38rem;
        @include backgroundColor("op1MainColor");
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 0.16rem;
        .timeInfo {
          display: flex;
          align-items: center;
          width: 80%;
          .model {
            width: 0.4rem;
            height: 0.22rem;
            display: flex;
            justify-content: center;
            align-items: center;
            border: 1px solid rgba(255, 255, 255, 0.4);
            border-radius: 0.02rem;
            margin-right: 0.08rem;
          }
          .time {
            max-width: 80%;
            white-space:nowrap;
            overflow:hidden;
            text-overflow:ellipsis;
            color: rgba(255, 255, 255, 0.6);
          }
        }
      }
    }
    .closeTask {
      border: 1px solid rgba(255, 255, 255, 0.4) !important;
      .topInfo {
        .info {
          .name {
            color: #fff !important;
          }
        }
      }
      .bottomInfo {
        background-color: rgba(255, 255, 255, 0.1) !important;
      }
    }
  }
  .listNoData{
    display: flex;
    justify-content: center;
    align-items: center;
    img{
      width: .92rem;
      height: 1.07rem;
    }
  }
  /deep/ .el-pagination {
    float: right;
    margin-right: .1rem;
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
</style>