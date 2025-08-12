<template>
  <div class="taskInfo">
    <div class="header">
      <div class="taskName" v-if="this.selectedTaskList.length === 1">{{curSelectedTask.taskName}}</div>
      <div class="time" v-if="this.selectedTaskList.length === 1">{{ computedFlyTime || "_" }}</div>
      <div class="taskName" v-if="this.selectedTaskList.length > 1">{{curSelectedTask.taskName}}({{ computedPercentage || "_" }})</div>
      <div class="time" v-if="this.selectedTaskList.length > 1">{{ computedFlyTime || "_" }}</div>
    </div>
    <div class="taskProgress">
      <!-- <div class="info">
        <div class="item">
          <img :src="require('../../../img/' + $store.state.themes + '/line.svg')" alt="">
          <div class="text">
            <div class="title">任务进度</div>
            <div class="content">{{ computedPercentage || "_" }}</div>
          </div>
        </div>
        <div class="item">
          <img :src="require('../../../img/' + $store.state.themes + '/time.svg')" alt="">
          <div class="text">
            <div class="title">总时长</div>
            <div class="content">{{ computedFlyTime || "_" }}</div>
          </div>
        </div>
      </div> -->
      <div class="progressInfo">
        <div class="progress" v-if="this.selectedTaskList.length === 1">
          <div class="name" v-if="this.selectedTaskList.length === 1">{{ missionProgressList[0] && missionProgressList[0].missionName }}</div>
          <div class="num" v-if="missionProgressList[0] && this.selectedTaskList.length === 1">{{(missionProgressList[0].missionPercentage * 100).toFixed(2) }}%</div>
          <div class="num" v-if="!missionProgressList[0] && this.selectedTaskList.length === 1"></div>
          <div class="name" v-if="this.selectedTaskList.length > 1">{{ missionProgressList[taskCurrentIndex] && missionProgressList[taskCurrentIndex].missionName }}</div>
          <div class="num" v-if="missionProgressList[taskCurrentIndex] && this.selectedTaskList.length > 1">{{(missionProgressList[taskCurrentIndex].missionPercentage * 100).toFixed(2) }}%</div>
          <div class="num" v-if="!missionProgressList[taskCurrentIndex] && this.selectedTaskList.length > 1"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
    props: {
        selectedTaskList: {
            type: Array,
            default: () => []
        },
        missionProgressList: {
            type: Array,
            default: () => []
        },
        curSelectedTask:{
          type: Object,
          default: () => {}
        },
        flyTotalTime: {
            type: Number,
            default: 0
        },
        taskCurrentIndex: {
            type: Number,
            default: 0
        }
    },
    computed: {
        isSingleTask() {
            return this.selectedTaskList.length === 1;
        },
        computedPercentage() {
            let percentage = this.isSingleTask
                ? this.getSingleTaskParecentage()
                : this.getMultiTaskParecentage();
            // 单任务任务进度 所有架次执行完毕执行完成
            // 多任务任务进度 socket 可以获取
            return percentage;
        },
        computedFlyTime() {
            // 单任务任务时长 所有架次执行累加
            // 多任务任务时长 socket 可以获取
            let flyTime = this.isSingleTask
                ? this.getSingleTaskFlyTime()
                : this.getMultiTaskFlyTime();
            return flyTime;
        }
    },
    methods: {
        getSingleTaskParecentage() {
            const task = this.selectedTaskList[0];
            return (
                Object.keys(task).length &&
                `${task.taskPercentage} / ${task.missionProgressDtoList &&
                    task.missionProgressDtoList.length}`
            );
        },

        getSingleTaskFlyTime() {
            const task = this.selectedTaskList[0];
            return typeof task.flyTime === "number"
                ? `${this.handleFormatTime(
                      (task.flyTime / 60).toFixed(0)
                  )}:${this.handleFormatTime(task.flyTime % 60)}`
                : task.flyTime;
        },
        getMultiTaskParecentage() {
            return  this.selectedTaskList.length && `${this.taskCurrentIndex} / ${this.selectedTaskList.length}`
        },
        getMultiTaskFlyTime() {
            return typeof this.flyTotalTime === "number"
                ? `${this.handleFormatTime(
                      Math.floor(this.flyTotalTime / 60)
                  )}:${this.handleFormatTime(this.flyTotalTime % 60)}`
                : this.flyTotalTime;
        },
        handleFormatTime(time) {
            if (Number(time) < 10) {
                return "0" + time;
            } else {
                return time;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.taskInfo{
  width: 100%;
  height: 20%;
  margin-bottom: .1rem;
  .header{
    width: 100%;
    height: .4rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding:0 .16rem;
    background: url('../../../img/taskHeader.svg');
    background-size: 100% 100%;
    font-size: .16rem;
    box-sizing: border-box;
  }
  .taskProgress{
    height: calc(100% - .4rem);
    @include borderSolid(1px, "op2MainColor");
    .info{
      width: 100%;
      height: 50%;
      display: flex;
      @include backgroundColor("op1MainColor");
      .item{
        width: 50%;
        display: flex;
        align-items: center;
        img{
          width: .24rem;
          height: .24rem;
          margin: 0 .24rem 0 .16rem;
        }
        .title{
          color: rgba(255, 255, 255, 0.6);
          margin-bottom: 8%;
        }
        .content{
          font-size: .16rem;
        }
      }
    }
    .progressInfo{
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      .progress{
        width: 3.44rem;
        height: .37rem;
        @include borderSolid(1px, "op4MainColor");
        display: flex;
        align-items: center;
        justify-content: space-between;
        .name{
          margin-left: .08rem;
        }
        .num{
          margin-right: .08rem;
        }
      }
    }
  }

}
</style>