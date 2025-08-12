<template>
  <div
    class="dcdm-info_task_executed"
    :style="{ bottom: selectedTaskListLength > 1 ? 0 : null }"
  >
    <div
      v-if="selectedTaskListLength > 1 && $isOperation()"
      class="dcdm-info_task_executed_mutli"
    >
      <span
        v-show="reStartMutliTaskList"
        @click="handleReStartMutliTaskList"
      >重新开始任务列</span>
      <span
        v-show="startMutliTaskList && !reStartMutliTaskList"
        @click="handleStartMutliTaskList"
      >开始任务列</span>
      <span
        v-show="pauseMutliTaskList"
        @click="handlePauseMutliTaskList"
      >暂停任务列</span>
      <span
        v-show="!pauseMutliTaskList"
        @click="handleContinueMutliTaskList"
      >继续任务列</span>
      <span
        v-show="!startMutliTaskList && !reStartMutliTaskList"
        @click="handleCancelMutliTaskList"
      >终止任务列</span>
    </div>
    <div class="dcdm-info_task_executed_mbtn" 
      :class="{double: isStation}"
    >
      <div
        v-if="selectedTaskListLength <= 1 && $isOperation()"
        class="dcdm-info_task_executed_single"
      >
        <span
          v-show="!selectedTaskListLength"
          @click="handleTaskExecuted"
        >飞行作业</span>
        <span
          v-show="selectedTaskListLength && !isStartExecutedMission"
          @click="handleTaskExecuted"
        >执行任务</span>
        <i
          v-show="!isStartExecutedMission"
          class="dcdm-info_task_executed_single_btn"
          :class="{single: !isStation}"
        />
      </div>
      <div
        v-if="selectedTaskListLength <= 1 && $isOperation() && isStation"
        class="dcdm-info_task_executed_single"
      >
        <span
          v-show="!selectedTaskListLength && true"
          @click="handleTaskExecutedSpecial"
        >特殊巡检</span>
        <i
          v-show="!isStartExecutedMission"
          class="dcdm-info_task_executed_single_btn"
          :class="{single: !isStation}"
        />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      isStation: false,
      hasStationData: false
    }
  },
  props: {
    isStartExecutedMission: {
      type: Boolean,
      default: false
    },
    selectedTaskListLength: {
      type: Number,
      default: 0
    },
    startMutliTaskList: {
      type: Boolean,
      default: false
    },
    reStartMutliTaskList: {
      tpye: Boolean,
      default: false
    },
    pauseMutliTaskList: {
      tpye: Boolean,
      default: false
    },
    nestDesc: {
      type: Object,
      default: ()=>{}
    }
  },
  created() {
    // this.getDeviceList();
  },
  watch: {
    selectedTaskListLength: function(val) {
      if (this.hasStationData) {
        if (val) {
          this.isStation = false;
        } else {
          this.isStation = true;
        }
      }
    }
  },
  methods: {
    getDeviceList(){
        // console.log("this.nestDesc", this.nestDesc);
        this.$post(`/device/list/${this.nestDesc.id}`).then((res)=>{
            if(res.code == 20000) {
                if (res.param.list && res.param.list.length > 0) {
                  this.isStation = true;
                  this.hasStationData = true;
                  return;
                }
            } else {
                this.$message.error(res.msg);
            }
        })
    },
    handleTaskExecuted() {
      this.$emit("handle-task-executed");
    },
    handleTaskExecutedSpecial() {
      this.$emit("handle-task-special-executed");
    },
    handleReStartMutliTaskList() {
      this.$emit("handle-re-start-mutli-task-list");
    },
    handleStartMutliTaskList() {
      this.$emit("handle-start-mutli-task-list");
    },
    handlePauseMutliTaskList() {
      this.$emit("handle-pause-mutli-task-list");
    },
    handleContinueMutliTaskList() {
      this.$emit("handle-countinue-mutli-task-list");
    },
    handleCancelMutliTaskList() {
      this.$emit("handle-cancel-mutli-task-list");
    }
  }
};
</script>

<style lang="scss" scoped>
@import "../../../base.scss";

.dcdm-info_task_executed {
  position: absolute;
  bottom: pxToRem(12px);
  width: calc(100% - 8px);
  @include fontColor("mainColor");
  font-size: pxToRem(16px);
  &_mbtn {
    display: flex;
    justify-content: space-around;
    align-items: space-between;
  }
  .double {
    // justify-content: left;
    background-repeat: no-repeat;
    // background-image: url("../../../image/exeBg.png");
    @include bgUrl("../../../image/", "/exeBg.png");
    margin: 0 .05rem;
    width: 2.7rem;
    height: .42rem;
    background-size: 2.7rem .42rem;
  }
  .double span {
    position: absolute;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
    cursor: pointer;
    line-height: .42rem;
    color: #fff;
  }
  &_single {
    position: relative;
    height: pxToRem(42px);
    text-align: center;
    
    span {
      position: absolute;
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      height: 100%;
      cursor: pointer;
    }
    
    &_btn {
      @include baseIconStyle(128px, 42px);
      // @include baseIconImage(-392px, -61px);
    }
    .single {
      @include baseIconStyle(256px, 42px);
      @include baseIconImage(-392px, -61px);
      .dcdm-info_task_executed_single {
        width: 40%;
        &:first-child {
          padding-left: .08rem;
        }
        &:last-child {
          padding-right: .2rem;
        }
      }
    }
  }
  &_mutli {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: pxToRem(6px) pxToRem(16px);
    margin-bottom: pxToRem(4px);
    @include borderSolidTop(1px, "op2MainColor");
    span {
      display: inline-block;
      width: pxToRem(120px);
      padding: pxToRem(6px) 0;
      @include borderSolid(1px, "mainColor");
      text-align: center;
      font-size: pxToRem(14px);
      cursor: pointer;
      &:last-child {
        border-color: $baseErrorColor;
        color: $baseErrorColor;
      }
    }
  }
}
</style>