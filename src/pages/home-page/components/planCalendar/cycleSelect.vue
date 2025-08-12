<template>
  <div class="cycleSelect">
    <div class="selectAll">
      <el-select v-model="planType" placeholder="请选择">
        <el-option
          v-for="item in planTypeOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        >
        </el-option>
      </el-select>
      <el-date-picker
        v-if="planType == 0"
        v-model="dateTime"
        style="margin-right: 0.08rem"
        :clearable="false"
        type="datetime"
        format="yyyy-MM-dd HH:mm"
        placeholder="选择日期时间"
      >
      </el-date-picker>
      <el-select
        v-model="planModel"
        v-if="planType == 1"
        @change="handlePlanModel"
        placeholder="请选择"
      >
        <el-option
          v-for="item in planModelOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        >
        </el-option>
      </el-select>
      <el-select
        v-model="intervalTime"
        v-if="planType == 1"
        placeholder="请选择"
      >
        <el-option
          v-for="item in intervalTimeList"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        >
        </el-option>
      </el-select>
      <el-select
        v-model="week"
        @change="handleWeek"
        v-if="planModel == 'week' && planType == 1"
        multiple
        style="width:auto"
        placeholder="请选择"
      >
        <el-option
          v-for="item in weekOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        >
        </el-option>
      </el-select>
      <div
        class="monthSelectDay"
        v-if="planModel == 'month' && planType == 1"
      >
        <div class="allDay" v-show="showMonthSelect">
          <div
            class="item"
            v-for="(item, index) in monthAllDayList"
            :class="{ selected: selectDayList.indexOf(item) != -1 }"
            :key="index"
            @click="selectDay(item)"
          >
            {{ item }}
          </div>
          <div class="item"></div>
          <div class="item"></div>
          <div class="item"></div>
          <div class="item"></div>
        </div>
        <div class="selectMonth" @click="showMonthSelect = !showMonthSelect">
          <span>{{
            selectDayList.length ? selectDayList.join(",") : "请选择"
          }}</span>
        </div>
      </div>
      <el-time-picker
        style="width: 1.2rem; margin-right: 0.08rem"
        v-if="planType == 1"
        v-model="pickerTime"
        :clearable="false"
        format="HH:mm"
        placeholder="时间"
      >
      </el-time-picker>
      <div class="previewTxt" :title="formatPreviewTxt">
        {{ formatPreviewTxt }}
      </div>
    </div>
    <div class="button">
      <el-button class="cancel" @click="cancelPlan">取消</el-button>
      <el-button class="submit" @click="submitPlan" :disabled="isSubmiting">
        保存
        <i class="el-icon-loading" v-if="isSubmiting"></i>
      </el-button>
    </div>
  </div>
</template>

<script>
import {
  planTypeOptions,
  planModelOptions,
  intervalTimeOptions,
  weekOptions,
} from "./planTypeMap.js";
export default {
  props:{
    selectedTaskInfo:Array,
    getGainDataMode:Number,
    getGainVideoMode:Number,
    flightState:Number,
    planInfo:{
      type:Object,
      default: function() {
        return {};
      }
    },
  },
  data() {
    return {
      planTypeOptions,
      planModelOptions,
      intervalTimeOptions,
      weekOptions,
      intervalTimeList: [],
      planType: 0,
      planModel: "day",
      intervalTime: 1,
      week: [],
      pickerTime: new Date(),
      dateTime: new Date(),
      monthAllDayList: [],
      selectDayList: [],
      showMonthSelect:false,
      isEdit:false,
      isSubmiting:false
    };
  },
  mounted() {
    for (let i = 1; i < 32; i++) {
      this.monthAllDayList.push(String(i));
    }
    if(JSON.stringify(this.planInfo) != "{}"){
      const{
        planType,
        planBuildConfigDto:{intervalType,interval,nextIntervals,startTime,time},
      } = this.planInfo
      console.log('this.planInfo: ', this.planInfo);
      this.isEdit = true
      this.planType = planType
      if(planType == 0){
        this.dateTime = startTime ? this.$moment(startTime) : new Date()
      }else{
        this.planModel = intervalType
        this.intervalTime = interval
        let timeArr = time.split(':')
        this.pickerTime = time ? new Date(2000,1,1,timeArr[0],timeArr[1]) : new Date()
        if(intervalType == 'week'){
          let weekArr = ["周一","周二","周三","周四","周五","周六","周日"];
          nextIntervals.forEach(item=>{
            this.week.push(weekArr[item-1])
          })
        }else if(intervalType == 'month'){
          this.selectDayList = nextIntervals.map(String)
        }
      }
    }
    this.formatIntervalList();
  },
  computed: {
    formatPreviewTxt() {
      let str = "";
      if (this.planType == 0) {
        str = `将于 ${this.$moment(this.dateTime).format(
          "YYYY-MM-DD HH:mm"
        )} 执行`;
      } else {
        if (this.planModel == "day") {
          if (this.intervalTime == 1) {
            str = `每天 ${this.$moment(this.pickerTime).format("HH:mm")} 重复`;
          } else {
            str = `每${this.intervalTime}天 ${this.$moment(
              this.pickerTime
            ).format("HH:mm")} 重复`;
          }
        } else if (this.planModel == "week") {
          if (this.intervalTime == 1) {
            str = `每周 ${this.week.join("，")} ${this.$moment(
              this.pickerTime
            ).format("HH:mm")} 重复`;
          } else {
            str = `每${this.intervalTime}周 ${this.week.join(
              "，"
            )} ${this.$moment(this.pickerTime).format("HH:mm")} 重复`;
          }
        } else {
          if (this.intervalTime == 1) {
            str = `每月 ${this.selectDayList.join("，")}日 ${this.$moment(
              this.pickerTime
            ).format("HH:mm")} 重复`;
          } else {
            str = `每${this.intervalTime}月 ${this.selectDayList.join(
              "，"
            )}日 ${this.$moment(this.pickerTime).format("HH:mm")} 重复`;
          }
        }
      }
      return str;
    },
  },
  methods: {
    cancelPlan(){
      this.$emit('cancel-plan')
    },
    submitPlan(){
      if (this.isSubmiting){
        return
      }
      if(this.selectedTaskInfo.length == 0){
        this.$message.info('请选择任务',3)
        return
      }
      if(this.planType == 1 && this.planModel !="day" && this.week.length == 0 && this.selectDayList.length == 0){
        this.$message.info('请选择某天重复执行此计划',3)
        return
      }
      if(this.planType == 0){
        let checkTime = new Date(this.dateTime).getTime()
        let nowTime = new Date().getTime()
        // console.log('checkTime: ', checkTime);
        // console.log('nowTime: ', nowTime);
        if(checkTime < nowTime){
          this.$message.info('计划开始时间应该为当前时间之后',4)
          return
        }
      }
      this.isSubmiting = true
      let selectPlan = this.selectedTaskInfo[0]
      // 公共参数
      let parameData = {
        planType: this.planType,
        nestId: selectPlan.nestId,
        taskId: selectPlan.taskId,
        gainDataMode: this.getGainDataMode,
        gainVideo: this.getGainVideoMode,
        flightStrategy: this.flightState
      }
      // 类型为周期任务的公共参数
      let planBuildConfigDto = {
        intervalType: this.planModel,
        interval: this.intervalTime,
        time: `${this.$moment(this.pickerTime).format('HH:mm')}:00`
      }
      if(this.planType == 0){
        parameData.planBuildConfigDto = {}
        parameData.planBuildConfigDto.startTime = `${this.$moment(this.dateTime).format('yyyy-MM-DD HH:mm')}:00`
      }else{
        if(this.planModel == 'week'){
          let week = []
          this.week.forEach((item)=>{
            week.push(this.weekOptions.findIndex(item1 => item1.value == item)+1)
          })
          planBuildConfigDto.nextIntervals = week
        }else if(this.planModel == 'month'){
          planBuildConfigDto.nextIntervals = this.selectDayList
        }
        parameData.planBuildConfigDto = planBuildConfigDto
      }
      let postUrl = '/planBuild/add'
      if(this.isEdit){
        parameData.id = this.planInfo.id
        postUrl = 'planBuild/updateData'
      }
      this.$post(postUrl,parameData).then(res=>{
        this.isSubmiting = false
        if(res.code == 20000){
          if(this.isEdit){
            this.$message.success('编辑成功',3)
          }else{
            this.$message.success(res.msg)
          }
          this.cancelPlan()
          this.$emit('refreshPlanList')
        }else{
          this.$message.error(res.msg)
        }
      })
    },
    selectDay(item) {
      let hasItem = this.selectDayList.indexOf(item);
      if (hasItem == -1) {
        this.selectDayList.push(item);
        this.sortingData();
      } else {
        this.selectDayList.splice(hasItem, 1);
      }
    },
    formatIntervalList() {
      this.intervalTimeList = this.intervalTimeOptions.map((item) => {
        let planModel = this.planModel == 'day' ? '天' : this.planModel == 'week' ? '周' : '月'
        return {
          value: item.value,
          label: `间隔 ${item.label} ${planModel}`,
        };
      });
    },
    handleWeek(value) {
      this.sortingData("week");
    },
    sortingData(value) {
      if (value == "week") {
        this.week.sort(function (a, b) {
          let weekArr = [
            "周一",
            "周二",
            "周三",
            "周四",
            "周五",
            "周六",
            "周日",
          ];
          return weekArr.indexOf(a) - weekArr.indexOf(b);
        });
      } else {
        this.selectDayList.sort((a, b) => {
          return (
            this.monthAllDayList.indexOf(a) - this.monthAllDayList.indexOf(b)
          );
        });
      }
    },
    handlePlanModel() {
      this.formatIntervalList();
    },
  },
};
</script>

<style lang="scss" scoped>
.cycleSelect {
  width: 100%;
  height: 0.54rem;
  position: absolute;
  bottom: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding:0 0.16rem;
  box-sizing: border-box;
  .selectAll{
    width: 85%;
    display: flex;
    align-items: center;
  }
}
/deep/.el-select {
  width: 1.2rem;
  height: 0.32rem;
  margin-right: 0.08rem;
}
/deep/.el-input__inner {
  height: 0.32rem !important;
  line-height: 0.32rem;
}
/deep/.el-input__icon {
  line-height: 0.32rem;
}
/deep/.el-input__inner {
  background: none;
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 0.02rem;
}
/deep/.el-select .el-input.is-focus .el-input__inner {
  border: 1px solid rgba(255, 255, 255, 0.6);
}
/deep/.el-select .el-input__inner:focus {
  border: 1px solid rgba(255, 255, 255, 0.6);
}
/deep/.el-select__tags {
  flex-wrap: nowrap;
  overflow: hidden;
}
.previewTxt {
  max-width: 50%;
  overflow:hidden;
  text-overflow:ellipsis;
  -o-text-overflow:ellipsis;
  white-space:nowrap;
  color: rgba(255, 255, 255, 0.6);
}
.monthSelectDay {
  position: relative;
  .allDay {
    width: 2.56rem;
    height: 1.92rem;
    position: absolute;
    top: -2rem;
    left: 0;
    z-index: 10000;
    padding: 0.16rem;
    background-color: #fff;
    border-radius: 0.04rem;
    display: flex;
    flex-wrap: wrap;
    box-sizing: border-box;
    color: #000;
    .item {
      width: 0.32rem;
      height: 0.32rem;
      // @include borderSolid(.5px, "mainColor");
      border-top: 1px solid rgba(0, 0, 0, 0.4);
      border-left: 1px solid rgba(0, 0, 0, 0.4);
      box-sizing: border-box;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
      &:nth-child(7n + 0) {
        border-right: 1px solid rgba(0, 0, 0, 0.4);
      }
      &:nth-child(n + 29) {
        border-bottom: 1px solid rgba(0, 0, 0, 0.4);
      }
      &:hover {
        @include backgroundColor("op6MainColor");
        // color: #fff;
      }
    }
  }
  .selected {
    @include backgroundColor("op6MainColor");
    // color: #fff;
  }
  .selectMonth {
    width: 1.2rem;
    height: 0.32rem;
    line-height: 0.3rem;
    color: #fff;
    border: 1px solid rgba(255, 255, 255, 0.4);
    background: none;
    border-radius: 0.02rem;
    padding: 0;
    text-align: left;
    padding-left: 0.16rem;
    box-sizing: border-box;
    margin-right: 0.08rem;
    cursor: pointer;
    &:focus {
      border: 1px solid rgba(255, 255, 255, 0.6);
    }
    span {
      width: 85%;
      display: block;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
}
.button {
  .cancel,.submit{
    width: .88rem;
    height: 0.32rem;
    line-height: 0.32rem;
    color: #fff;
    border: 1px solid rgba(255, 255, 255, 0.4);
    background: none;
    border-radius: 0.04rem;
    padding: 0;
  }
  .submit{
    @include backgroundColor("mainColor");
    color: #051D28;
  }
}
</style>
<style lang="scss">
.el-time-panel,
.el-date-picker,
.el-select-dropdown,
.el-message {
  z-index: 100003 !important;
}
</style>