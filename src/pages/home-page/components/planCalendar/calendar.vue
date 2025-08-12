<template>
  <div class="wh_content_all">
    <div class="wh_top_changge">
      <!-- 日历月历切换 -->
      <div class="develop_plan">
        <i class="el-icon-arrow-left" @click="closeCalendarList"></i>
        <div
          class="day"
          :class="{ active: showCalendar == 'day' }"
          @click="calendarChange('day')"
        >
          日历
        </div>
        <div
          class="month"
          :class="{ active: showCalendar == 'month' }"
          @click="calendarChange('month')"
        >
          月历
        </div>
        <span v-show="showCalendar == 'day'" @click="backNowDay">今天</span>
      </div>
      <!-- 中间的月切换 -->
      <div class="change" v-show="showCalendar == 'day'">
        <li @click="PreMonth(myDate, false)">
          <div class="wh_jiantou1"></div>
        </li>
        <li class="wh_content_li">{{ dateTop }}</li>
        <li @click="NextMonth(myDate, false)">
          <div class="wh_jiantou2"></div>
        </li>
      </div>
      <!-- 切换年 -->
      <div class="change" v-show="showCalendar == 'month'">
        <li @click="PreYear">
          <div class="wh_jiantou1"></div>
        </li>
        <li class="wh_content_li">{{ yearTop }}</li>
        <li @click="NextYear">
          <div class="wh_jiantou2"></div>
        </li>
      </div>
      <div class="left_rt">
        <div class="status">
          <div class="blue"></div>
          <span>待执行</span>
        </div>
        <div class="status">
          <div class="green"></div>
          <span>已执行</span>
        </div>
        <div class="status">
          <div class="gray"></div>
          <span>已取消</span>
        </div>
        <div class="status">
          <div class="red"></div>
          <span>执行失败</span>
        </div>
      </div>
    </div>
    <!-- 日历数据 -->
    <div class="calendar_content" id="Calendar_content" v-show="showCalendar == 'day'">
      <div class="week_content">
        <div class="wh_content_item" v-for="tag in textTop" :key="tag">
          <div class="wh_top_tag">周{{ tag }}</div>
        </div>
      </div>
      <div class="wh_content">
        <div
          :class="[
            'wh_content_item_day',
            { chooseDay: item.chooseDay },
            { dayHideClick: item.otherMonth !== 'nowMonth' },
            { isToday: item.isToday },
          ]"
          v-for="(item, index) in calendarDataList"
          @click="clickDay(item, index)"
          :key="index"
        >
          <div
            class="wh_item_date"
            v-bind:class="[
              { wh_other_dayhide: item.otherMonth !== 'nowMonth' },
            ]"
          >
            <span>{{ item.id }}</span>
            <div
              class="allTask"
              v-if="item.otherMonth == 'nowMonth' && item.taskDataList && item.taskDataList.length"
            >
              <span
                @click.stop="
                  taskOperation('calendarDataList', 'showAll', index)
                "
                >共{{ item.taskDataList.length }}个任务</span
              >
              <div
                class="allTaskList"
                :style="{ top: index > 27 ? '-1.7rem' : '0' }"
                @click.stop
                v-if="item.showAllTask"
              >
                <div class="list">
                  <div
                    class="item"
                    :class="{
                      red: item2.status == 3,
                      green: item2.status == 2,
                      gray: item2.status == 1,
                    }"
                    @click.stop="
                      taskOperation(
                        'calendarDataList',
                        'moreShowOperation',
                        index,
                        index2
                      )
                    "
                    v-for="(item2, index2) in item.taskDataList"
                    :key="index2"
                  >
                    <div class="name">{{ item2.taskName || '未知'}}</div>
                    <div class="nest">
                      <div class="nestName" :title="item2.nestName">{{ item2.nestName }}</div>
                      <div class="performTime">{{ item2.startTimeTwo }}</div>
                    </div>
                    <div class="operation" v-show="item2.moreShowOperation">
                      <span v-if="item2.status == 0" @click="handlePerformTask('perform',item2,index,index2)">立即执行</span>
                      <span v-if="item2.status == 0" @click="handlePerformTask('cancel',item2,index,index2)">取消执行</span>
                      <span @click="showTaskInfo(item2)">任务详情</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div
            class="wh_item_content"
            v-if="item.otherMonth == 'nowMonth' && item.taskDataList && item.taskDataList.length"
          >     
          <el-tooltip 
            placement="top" 
            popper-class="tooltipClass"
            transition="el-zoom-in-bottom"
            v-for="(item1, index1) in item.taskDataList"
            :key="index1">
            <div slot="content" class="tooltipContent">
              <span v-if="item1.status == 0" @click="handlePerformTask('perform',item1,index,index1)">立即执行</span>
              <span v-if="item1.status == 0" @click="handlePerformTask('cancel',item1,index,index1)">取消执行</span>
              <span @click="showTaskInfo(item1)">任务详情</span>
            </div>
            <div
              class="planContent"
              :class="{
                red: item1.status == 3,
                green: item1.status == 2,
                gray: item1.status == 1,
              }"
              @click.stop="
                taskOperation(
                  'calendarDataList',
                  'showOperation',
                  index,
                  index1
                )
              "
            >
              <span
                >{{ item1.taskName || '未知'}}</span
              >
            </div>
          </el-tooltip>
          </div>
        </div>
      </div>
    </div>
    <!-- 月历数据 -->
    <div class="year_content" id="Year_content" v-show="showCalendar == 'month'">
      <div
        class="month_content"
        v-for="(item, index) in calendarMonthList"
        :key="index"
      >
        <div class="month_content_data">
          <span>{{ item.month }}月</span>
          <div class="allTask" v-if="item.taskDataList && item.taskDataList.length">
            <span
              @click.stop="taskOperation('calendarMonthList', 'showAll', index)"
              >共{{ item.total }}个任务</span
            >
            <div class="allTaskList" :style="{ top: index > 8 ? '-1rem' : '0' }" @click.stop v-if="item.showAllTask">
              <div class="list">
                <div
                  class="item"
                  @click.stop="
                    taskOperation(
                      'calendarMonthList',
                      'moreShowOperation',
                      index,
                      index2
                    )
                  "
                  :class="{
                    red: item2.status == 3,
                    green: item2.status == 2,
                    gray: item2.status == 1,
                  }"
                  v-for="(item2, index2) in item.taskDataList"
                  :key="index2"
                >
                  <div class="name">{{ item2.taskName || '未知'}}</div>
                  <div class="nest">
                    <div class="nestName" :title="item2.nestName">{{ item2.nestName }}</div>
                    <div class="performTime">{{ item2.startTimeTwo }}</div>
                  </div>
                  <div class="operation" v-show="item2.moreShowOperation">
                    <span v-if="item2.status == 0" @click="handlePerformTask('perform',item2,index,index2)">立即执行</span>
                    <span v-if="item2.status == 0" @click="handlePerformTask('cancel',item2,index,index2)">取消执行</span>
                    <span @click="showTaskInfo(item2)">任务详情</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="month_item_data" v-if="item.taskDataList && item.taskDataList.length">
          <el-tooltip 
            placement="top" 
            popper-class="tooltipClass"
            transition="el-zoom-in-bottom"
            v-for="(item1, index1) in item.taskDataList"
            :key="index1">
            <div slot="content" class="tooltipContent">
              <span v-if="item1.status == 0" @click="handlePerformTask('perform',item1,index,index1)">立即执行</span>
              <span v-if="item1.status == 0" @click="handlePerformTask('cancel',item1,index,index1)">取消执行</span>
              <span @click="showTaskInfo(item1)">任务详情</span>
            </div>
            <div
              class="planContent"
              :class="{
                red: item1.status == 3,
                green: item1.status == 2,
                gray: item1.status == 1,
              }"
              @click.stop="
                taskOperation(
                  'calendarDataList',
                  'showOperation',
                  index,
                  index1
                )
              "
            >
              <span
                >{{ item1.taskName || '未知'}}</span
              >
            </div>
          </el-tooltip>
        </div>
      </div>
    </div>

    <el-dialog
      :visible.sync="taskModal"
      width="30%"
      custom-class="stopModel"
      :close-on-click-modal="false"
    >
      <span class="model-title" slot="title">任务详情</span>
      <div class="modal_content">
        <div class="content_item">任务名称：{{ taskModalInfo.taskName || '未知' }}</div>
        <div class="content_item">基站：{{ taskModalInfo.nestName }}</div>
        <div class="content_item">执行时间：{{ taskModalInfo.startTimeTwo }}</div>
        <div class="content_item">任务状态：{{ taskStatusMap.get(taskModalInfo.status) }}</div>
        <div class="content_item" v-if="taskModalInfo.seconds">
          预计飞行时长：{{ (parseInt(taskModalInfo.seconds / 60)) }} min {{taskModalInfo.seconds % 60}}  s
        </div>
        <div class="content_item" v-else>
          预计飞行时长：{{ taskModalInfo.seconds || "-" }}
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="taskModal = false">关 闭</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import timeUtil from "./calendar.js";
import { hopRoute } from '../../../air-plan/components/js/hopRoute'
export default {
  data() {
    return {
      myDate: [],
      calendarDataList: [],
      calendarMonthList: [],
      historyChose: [],
      dateTop: "",
      yearTop: this.$moment(new Date()).format("yyyy"),
      showCalendar: "day",
      taskModal: false,
      taskModalInfo: {},
      taskStatusMap: new Map().set(0, '待执行').set(2, '已执行').set(1, '已取消').set(3,'执行失败')
    };
  },
  props: {
    textTop: {
      type: Array,
      default: () => ["一", "二", "三", "四", "五", "六", "日"],
    },
  },
  created() {
    this.myDate = new Date();
  },
  methods: {
    closeCalendarList(){
      this.$emit('closeCalendarList')
    },
    handlePerformTask(value,item,calendarIndex,taskIndex){
      // console.log('value,item,calendarIndex,taskIndex: ', value,item,calendarIndex,taskIndex);
      this.$confirm(`此操作将${value == 'perform' ? '立即执行' : '取消执行'}任务, 是否继续?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        if(value == 'cancel'){
          this.$get('/planBuild/updatePlanDetail',{
            id:item.id,
            status:1
          }).then(res=>{
            if(res.code == 20000){
              let cancelList = this.showCalendar == 'day' ? 'calendarDataList' : 'calendarMonthList'
              this[cancelList][calendarIndex].taskDataList[taskIndex].status = 1
              let taskData = this[cancelList][calendarIndex].taskDataList
              this.$set(this[cancelList][calendarIndex],{
                ...this[cancelList][calendarIndex],
                taskDataList:taskData
              })
              this.$message({
                type: 'success',
                message: '取消成功!'
              });
              this.$emit('cancelPlan')
            }else{
              this.$message.error(res.msg)
            }
          })
        }else{
          this.nowPerformPlan(item)
        }
      }).catch(() => {
      });
    },
    async nowPerformPlan(item){
      let nestInfo = await this.$get(`/nest/get/nest/details/${item.nestId}`)
      if(nestInfo.code == 20000){
        this.$get((`/nest/get/nest/region/${nestInfo.param.nestDetailsDto.uuid}`)).then(res=>{
          if(res.code == 20000){
            let nest = res.param.nestAndRegion
            nest.id = nest.nestId
            this.$router.push(hopRoute(nest,item.taskId))
          }else{
            this.$message.error(res.msg)
          }
        })
      }else{
        this.$message.error(res.msg)
      }

    },

    mergeData(arr) {
      let testArr = [];
      let resultArr = [];
      for (let i = 0; i < arr.length; i++) {
        if (testArr.indexOf(arr[i].dealTime) === -1) {
          resultArr.push({
            dealTime: arr[i].dealTime,
            origin: [arr[i]],
          });
          testArr.push(arr[i].dealTime);
        } else {
          for (let j = 0; j < resultArr.length; j++) {
            if (resultArr[j].dealTime == arr[i].dealTime) {
              resultArr[j].origin.push(arr[i]);
              break;
            }
          }
        }
      }
      // console.log('resultArr', resultArr);
      return resultArr
    },
    // 任务详情弹窗
    showTaskInfo(item) {
      this.taskModal = true;
      this.taskModalInfo = item;
    },
    PreYear() {
      this.yearTop = Number(this.yearTop) - 1;
      this.getMonthCalendarList()
    },
    NextYear() {
      this.yearTop = Number(this.yearTop) + 1;
      this.getMonthCalendarList()
    },
    //回到当前月
    backNowDay() {
      this.myDate = new Date();
      this.nowDay = timeUtil.dateFormat(this.myDate);
      this.$emit("changeMonth", timeUtil.dateFormat(this.myDate));
      this.$emit("choseDay", this.nowDay);
      this.getDayCalendarList(this.myDate, false, false, true);
    },
    // 日历和月历的切换
    calendarChange(value) {
      if (this.showCalendar == value) return;
      this.showCalendar = value;
      if (this.showCalendar == "month") {
        this.getMonthCalendarList();
      } else {
        this.getDayCalendarList(this.myDate);
      }
    },
    //  显示操作
    async taskOperation(calendar, type, calendarIndex, taskIndex) {
      // console.log('type,calendarIndex,taskIndex: ', type,calendarIndex,taskIndex);
      let clearModal = false
      if(type == "showAll"){
        clearModal = this[calendar][calendarIndex].showAllTask
      }else{
        clearModal = this[calendar][calendarIndex].taskDataList[taskIndex][type]
      }
      if(!clearModal){
        this.closeOtherModal(calendar, type)
      }
      
      if (type == "showOperation") {
        this[calendar][calendarIndex].taskDataList[taskIndex].showOperation =
          !this[calendar][calendarIndex].taskDataList[taskIndex].showOperation;
        let taskData = this[calendar][calendarIndex].taskDataList;
        this.$set(this[calendar], calendarIndex, {
          ...this[calendar][calendarIndex],
          taskDataList: taskData,
        });
      } else if (type == "showAll") {
        if(calendar == 'calendarMonthList'){
          if(this[calendar][calendarIndex].taskDataList.length != this[calendar][calendarIndex].total){
            let taskList = await this.getOneMonthList(calendarIndex + 1)
            this[calendar][calendarIndex].taskDataList = taskList
            this.$set(this[calendar], calendarIndex, {
              ...this[calendar][calendarIndex],
              showAllTask: !this[calendar][calendarIndex].showAllTask,
            });
          }else{
            this.$set(this[calendar], calendarIndex, {
              ...this[calendar][calendarIndex],
              showAllTask: !this[calendar][calendarIndex].showAllTask,
            });
          }
        }else{
          this.$set(this[calendar], calendarIndex, {
            ...this[calendar][calendarIndex],
            showAllTask: !this[calendar][calendarIndex].showAllTask,
          });
        }
      } else {
        this[calendar][calendarIndex].taskDataList[
          taskIndex
        ].moreShowOperation =
          !this[calendar][calendarIndex].taskDataList[taskIndex]
            .moreShowOperation;
        let taskData = this[calendar][calendarIndex].taskDataList;
        this.$set(this[calendar], calendarIndex, {
          ...this[calendar][calendarIndex],
          taskDataList: taskData,
        });
      }
    },
    // 关闭其他弹窗
    closeOtherModal(calendar, type){
      this[calendar].forEach((item,index)=>{
        if(!item.taskDataList) return
        if(type == "showAll" || type == "showOperation"){
          this.$set(this[calendar], index, {
            ...this[calendar][index],
            showAllTask: false,
          });
        }
        // else{
          item.taskDataList.forEach((item1,index1)=>{
            this[calendar][index].taskDataList[index1].moreShowOperation = false
            this[calendar][index].taskDataList[index1].showOperation = false
            let taskData = this[calendar][index].taskDataList;
            this.$set(this[calendar], index, {
              ...this[calendar][index],
              taskDataList: taskData,
            });
          })
        // }
      })
    },
    clickDay(item, index) {
      if (item.otherMonth === "nowMonth") {
        for (let i = 0; i < this.calendarDataList.length; i++) {
          if (index == i) {
            this.calendarDataList[i].chooseDay = true;
          } else {
            this.calendarDataList[i].chooseDay = false;
            this.calendarDataList[i].isToday = false;
          }
        }
      }
    },
    PreMonth(date) {
      date = timeUtil.dateFormat(date);
      this.myDate = timeUtil.getOtherMonth(this.myDate, "preMonth");
      this.$emit("changeMonth", timeUtil.dateFormat(this.myDate));
      this.getDayCalendarList(this.myDate);
    },
    NextMonth(date) {
      date = timeUtil.dateFormat(date);
      this.myDate = timeUtil.getOtherMonth(this.myDate, "nextMonth");
      this.$emit("changeMonth", timeUtil.dateFormat(this.myDate));
      this.getDayCalendarList(this.myDate);
    },
    getMonthCalendarList() {
      // this.calendarMonthList = [];
      const loading = this.$loading({
        target:document.getElementById('Year_content'),
        lock: true,
        background: "rgba(0, 0, 0, .3)"
      });
      this.$get('/planBuild/selectPlanDetailOfMonth',{
        page:1,
        limit:5,
        year:this.yearTop
      }).then(res=>{
        if(res.code == 20000){
          const { list } = res.param
          let calendarMonthList = []
          for (let i = 0; i < 12; i++) {
            if(list[i].list){
              list[i].list.forEach(item=>{
                item.dealTime = timeUtil.dateFormat(item.startTime),
                item.startTimeTwo = this.$moment(item.startTime).format('yyyy-MM-DD HH:mm'),
                item.showOperation = false
                item.moreShowOperation = false
              })
            }else{
              list[i].list = []
            }
            calendarMonthList.push({
              month: i + 1,
              total:list[i].total,
              taskDataList:list[i].list,
            });
          }
          this.calendarMonthList = calendarMonthList
          // console.log('this.calendarMonthList',this.calendarMonthList);
        }else{
          this.$message.error(res.msg)
        }
        loading.close()
      })
    },
    async getOneMonthList(month){
      let startTime = `${this.yearTop}-${month < 10 ? `0${month}` : month}-01 00:00:00`
      let endTime = `${this.yearTop}-${month < 10 ? `0${month}` : month}-${new Date(this.yearTop,month,0).getDate()} 23:59:59`
      let res = await this.$get('/planBuild/selectPlanDetail',{
        startTime,
        endTime,
        limit:99999
      })
      if(res.code == 20000){
        res.param.page.list.forEach(item=>{
          item.dealTime = timeUtil.dateFormat(item.startTime),
          item.startTimeTwo = this.$moment(item.startTime).format('yyyy-MM-DD HH:mm'),
          item.showOperation = false
          item.moreShowOperation = false
        })
        return res.param.page.list
      }
    },
    async getDayCalendarList(date) {
      const loading = this.$loading({
        target:document.getElementById('Calendar_content'),
        lock: true,
        background: "rgba(0, 0, 0, .3)"
      });
      this.dateTop = `${date.getFullYear()}年${date.getMonth() + 1}月`;
      let startTime = `${date.getFullYear()}-${date.getMonth()+1 < 10 ? `0${date.getMonth()+1}`: date.getMonth()+1}-01 00:00:00`
      let endTime = `${date.getFullYear()}-${date.getMonth()+1 < 10 ? `0${date.getMonth()+1}`: date.getMonth()+1}-${new Date(date.getFullYear(),date.getMonth() + 1,0).getDate()} 23:59:59`
      let calendarList = []
      await this.$get('/planBuild/selectPlanDetail',{
        startTime,
        endTime,
        limit:99999
      }).then(res=>{
        if(res.code == 20000){
          let { list } = res.param.page
          list.forEach(item=>{
            item.dealTime = timeUtil.dateFormat(item.startTime),
            item.startTimeTwo = this.$moment(item.startTime).format('yyyy-MM-DD HH:mm'),
            item.showOperation = false
            item.moreShowOperation = false
          })
          calendarList = this.mergeData(list)
        }else{
          this.$message.error(res.msg)
        }
      })
      let arr = timeUtil.getMonthList(this.myDate);
      for (let i = 0; i < arr.length; i++) {
        let k = arr[i];
        k.chooseDay = false;
        k.showAllTask = false;
        if (k.otherMonth == "nowMonth") {
          calendarList.some(item=>{
            if(item.dealTime == k.date){
              k.taskDataList = item.origin
              return true
            }
          })
        }
        const nowTime = k.date;
        if (k.isToday) {
          this.$emit("isToday", nowTime);
        }
      }
      this.calendarDataList = arr;
      loading.close()
      // console.log('this.calendarDataList: ', this.calendarDataList);
    },
    refreshDataList(){
      if(this.showCalendar == 'day'){
        this.getDayCalendarList(this.myDate);
      }else{
        this.getMonthCalendarList()
      }
    },
    closeAllModal(e){
      let calendar = this.showCalendar == 'day' ? 'calendarDataList' : 'calendarMonthList'
      let ele = e.target.offsetParent
      if(ele && ele.className != "planCalendar"){
        this.closeOtherModal(calendar,'showAll')
      }
    }
  },
  mounted() {
    this.getDayCalendarList(this.myDate);    
    // document.addEventListener("click", (e) => {
    //   this.closeAllModal(e)
    // });
  },
  destroyed(){
    // document.removeEventListener('click',(e) => {
    //   this.closeAllModal(e)
    // })
  }
};
</script>

<style lang="scss" scoped>
li {
  list-style-type: none;
}
.wh_content_all {
  width: 10.55rem;
  height: 100%;
  // overflow: hidden;
  @include borderSolid(1px, "op4MainColor");
}
.wh_top_changge {
  width: 100%;
  height: 0.4rem;
  font-size: 0.16rem;
  display: flex;
  justify-content: space-between;
  @include fontColor("mainColor");
  @include borderSolidBottom(1px, "op4MainColor");
  padding: 0 0.16rem;
  box-sizing: border-box;
  .develop_plan {
    display: flex;
    align-items: center;
    font-size: 0.14rem;
    width: 40%;
    .el-icon-arrow-left{
      font-size: .16rem;
      margin-right: .15rem;
      @include fontColor("mainColor");
      cursor: pointer;
    }
    .day,
    .month {
      padding: 0.02rem 0.08rem;
      cursor: pointer;
      border: 1px solid rgba(255, 255, 255, 0.4);
      color: rgba(255, 255, 255, 0.4);
    }
    .day {
      border-top-left-radius: 2px;
      border-bottom-left-radius: 2px;
    }
    .month {
      border-top-right-radius: 2px;
      border-bottom-right-radius: 2px;
      margin-right: 0.16rem;
    }
    .active {
      @include fontColor("mainColor");
      @include borderSolid(1px, "mainColor");
    }
    span {
      cursor: pointer;
    }
  }
  .left_rt {
    display: flex;
    color: #fff;
    font-size: 12px;
    justify-content: flex-end;
    width: 40%;
    .status {
      margin-left: 0.16rem;
      display: flex;
      align-items: center;
      .gray,
      .green,
      .blue,
      .red {
        width: 0.08rem;
        height: 0.08rem;
        border-radius: 50%;
        background-color: rgba(255, 255, 255, 0.6);
        margin-right: 0.08rem;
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
  }
}
.change {
  display: flex;
  width: 1.5rem;
  align-items: center;
  justify-content: space-between;
  @include fontColor("mainColor");
}
.change .wh_content_li {
  font-size: 0.16rem;
  width: 100%;
  text-align: center;
  @include fontColor("mainColor");
  cursor: auto;
}
.week_content {
  width: 99.8%;
  height: 0.29rem;
  display: flex;
  @include borderSolid(1px, "op4MainColor");
  .wh_content_item {
    flex: 1;
    height: 100%;
    @include backgroundColor("op1MainColor");
    .wh_top_tag {
      height: 100%;
      line-height: 100%;
      margin-left: 0.08rem;
      font-size: 0.14rem;
      display: flex;
      align-items: center;
      color: rgba(255, 255, 255, 0.4);
    }
  }
}
.calendar_content,
.year_content {
  height: calc(100% - 0.4rem);
  padding: 0.16rem;
  box-sizing: border-box;
}
.year_content {
  display: flex;
  flex-wrap: wrap;
}
.month_content {
  width: calc(100% / 3);
  height: calc(100% / 4);
  box-sizing: border-box;
  @include borderSolidLeft(1px, "op2MainColor");
  @include borderSolidBottom(1px, "op2MainColor");
  &:nth-child(3n) {
    @include borderSolidRight(1px, "op2MainColor");
  }
  &:nth-child(-n + 3) {
    @include borderSolidTop(1px, "op2MainColor");
  }
}
.wh_content {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  height: calc(100% - 0.3rem);
}
.wh_content_item_day {
  width: calc(100% / 7);
  height: calc(100% / 6);
  font-size: 0.15rem;
  color: #fff;
  position: relative;
  @include borderSolidLeft(1px, "op2MainColor");
  @include borderSolidBottom(1px, "op2MainColor");
  box-sizing: border-box;
  border: 1px solid transparent;
  &:nth-child(7n) {
    @include borderSolidRight(1px, "op2MainColor");
  }
  // &:hover {
  //   @include borderSolid(1px, "op6MainColor");
  // }
}
.wh_content:first-child .wh_content_item_tag,
.wh_content:first-child .wh_content_item {
  color: #ddd;
  font-size: 0.16rem;
}
.wh_item_content,
.month_item_data {
  height: calc(100% - 0.28rem);
  padding: 0 0.08rem;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  // justify-content: center;
  overflow-y: scroll;
  .planContent {
    position: relative;
    width: 100%;
    height: 0.26rem;
    line-height: 0.26rem;
    background-color: rgba(28, 193, 255, 0.2);
    color: #1cc1ff;
    font-size: 0.12rem;
    padding: 0 0.04rem;
    box-sizing: border-box;
    margin: 2% 0;
    cursor: pointer;
    span {
      display: block;
      width: 100%;
      padding: 0 0.08rem;
      box-sizing: border-box;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .operation {
      position: absolute;
      right: -1.25rem;
      top: 0;
      width: 1.2rem;
      background-color: #051a28;
      z-index: 10;
      color: #fff !important;
      span {
        width: 100%;
        height: 0.29rem;
        display: flex;
        justify-content: center;
        align-items: center;
        margin: 0.025rem 0;
        &:hover {
          background-color: rgba(255, 255, 255, 0.4);
        }
      }
    }
  }
  .red {
    background-color: rgba(241, 47, 13, 0.2);
    color: #f12f0d;
  }
  .gray {
    background-color: rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.6);
  }
  .green {
    background-color: rgba(58, 201, 50, 0.2);
    color: #3ac932;
  }
}
.month_item_data {
  .planContent {
    margin: 0.025rem 0;
  }
}
.chooseDay {
  @include borderSolid(1px, "op6MainColor");
}
.isToday {
  @include borderSolid(1px, "op6MainColor");
}
.dayHideClick {
  background: rgba(255, 255, 255, 0.04);
  &:hover {
    border-top: 1px solid transparent !important;
    border-right: 1px solid transparent !important;
    @include borderSolidLeft(1px, "op2MainColor");
    @include borderSolidBottom(1px, "op2MainColor");
  }
}
.wh_item_date,
.month_content_data {
  width: 100%;
  padding: 0 0.08rem;
  height: 0.28rem;
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  align-items: center;
  .allTask {
    height: 0.22rem;
    padding: 0 0.05rem;
    border: 1px solid rgba(255, 255, 255, 0.4);
    border-radius: 0.02rem;
    box-sizing: border-box;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.12rem;
    position: relative;
    .allTaskList {
      width: 2.56rem;
      height: 3.12rem;
      background-color: #051d28;
      padding: 0.08rem;
      position: absolute;
      right: -2.66rem;
      top: 0rem;
      box-sizing: border-box;
      z-index: 100;
      .list {
        width: 100%;
        height: 100%;
        overflow: auto;
        .item {
          width: 100%;
          height: 0.56rem;
          padding: 0 0.08rem;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          justify-content: center;
          color: #ffffff;
          background-color: rgba(28, 193, 255, 0.2);
          margin-bottom: 0.04rem;
          position: relative;
          .name{
            margin-bottom: .05rem;
          }
          .nest {
            color: rgba(255, 255, 255, 0.6);
            display: flex;
            justify-content: space-between;
            align-items: center;
            .nestName{
              flex: 1;
              width: 0;
              white-space:nowrap;
              overflow:hidden;
              text-overflow:ellipsis;
            }
            .performTime{
              // min-width: 58%;
              margin-left: .05rem;
            }
            // margin-top: .05rem;
          }
          .operation {
            position: absolute;
            right: 0rem;
            top: 0.3rem;
            width: 1.2rem;
            background-color: #051a28;
            z-index: 10;
            color: #fff !important;
            span {
              width: 100%;
              height: 0.29rem;
              display: flex;
              justify-content: center;
              align-items: center;
              margin: 0.025rem 0;
              &:hover {
                background-color: rgba(255, 255, 255, 0.4);
              }
            }
          }
        }
        .red {
          background-color: rgba(241, 47, 13, 0.2);
          color: #f12f0d;
        }
        .gray {
          background-color: rgba(255, 255, 255, 0.2);
          color: rgba(255, 255, 255, 0.6);
        }
        .green {
          background-color: rgba(58, 201, 50, 0.2);
          color: #3ac932;
        }
      }
    }
  }
}
.month_content_data {
  height: 0.32rem;
}
.wh_jiantou1,
.wh_jiantou2 {
  width: 0.07rem;
  height: 0.07rem;
  @include borderSolidTop(1px, "mainColor");
  @include borderSolidLeft(1px, "mainColor");
  transform: rotate(-45deg);
  cursor: pointer;
}
.wh_jiantou1:active,
.wh_jiantou2:active {
  border-color: #ddd;
}
.wh_jiantou2 {
  transform: rotate(135deg);
}
.wh_content_item_day .wh_other_dayhide {
  color: #bfbfbf;
}
.wh_content_item_day .wh_want_dayhide {
  color: #bfbfbf;
}
.modal_content {
  color: #fff;
  .content_item {
    margin-bottom: 0.1rem;
  }
}
/deep/.el-dialog__wrapper{
  z-index: 100003 !important;
}
</style>
<style lang="scss">
.tooltipClass{
  margin-bottom: 0 !important;
  padding: .05rem !important;
  .tooltipContent{
    display: flex;
    flex-direction: column;
  }
  span{
    display: inline-block;
    margin: .03rem 0;
    padding: .03rem .05rem;
    color: #fff;
    cursor: pointer;
    &:hover{
      background-color: rgba(255, 255, 255, 0.4);
    }
  }
}
.el-message-box__wrapper{
  z-index: 100003 !important;
}
</style>