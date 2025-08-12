<template>
  <div class="planCalendar">
    <Calendar
      v-on:choseDay="clickDay"
      v-on:changeMonth="changeDate"
      @closeCalendarList="closeCalendarList"
      @cancelPlan="cancelPlan"
      ref="calendar"
    ></Calendar>
    <PlanList
      @create-task="createTask"
      @refreshCalendar="refreshCalendar"
      ref="planList"
    ></PlanList>
    <CreateTask
      v-if="createdTaskVisiable"
      :createdTaskVisiable="createdTaskVisiable"
      @closeDrawer="closeDrawer"
      @refreshPlanList="refreshPlanList"
      :nestOrAppId="nestOrAppId"
      :planInfo="planInfo"
    ></CreateTask>
  </div>
</template>

<script>
import Calendar from './calendar.vue'
import PlanList from './planList.vue'
import CreateTask from './createTask.vue'
export default {
  data(){
    return{
      createdTaskVisiable:false,
      nestOrAppId:null,
      planInfo:{}
    }
  },
  methods:{
    refreshCalendar(){
      this.$refs.calendar.refreshDataList()
      this.$emit('refreshInspectionPlanList')
    },
    closeCalendarList(){
      this.$emit('closeCalendarList')
    },
    clickDay(){

    },
    changeDate(){

    },
    refreshPlanList(){
      this.$refs.calendar.refreshDataList()
      this.$refs.planList.getPlanList()
      this.$emit('refreshInspectionPlanList')
    },
    cancelPlan(){
      this.$refs.planList.getPlanList()
      this.$emit('refreshInspectionPlanList')
    },
    createTask(value){
      if(value){
        this.nestOrAppId = value.nestId
        this.planInfo = value.planInfo
      }
      this.createdTaskVisiable = true
    },
    closeDrawer(){
      this.createdTaskVisiable = false
      this.nestOrAppId = null
      this.planInfo = {}
    }
  },
  components:{
    Calendar,
    PlanList,
    CreateTask
  }
}
</script>

<style lang="scss" scoped>
.planCalendar{
  width: calc(100% - 4.45rem);
  height: calc(100% - .1rem);
  padding: .08rem 0;
  display: flex;
  position: absolute;
  left: 4.4rem;
  box-sizing: border-box;
}
</style>