<template>
  <div class="task-progress-box">
    <div class="tp-title">任务进度</div>
    <div
      class="task-progress-content"
      v-if="
        targetCurrentTaskProgress &&
        Object.keys(targetCurrentTaskProgress).length > 0
      "
    >
      <div class="cur-task-title" >
        {{ targetCurrentTaskProgress.taskName }}
        <span class="delete-current-task" @click="deleteCurrentTask"
          >
            <i class="el-icon-circle-close"/>
          </span
        >
      </div>
      <!-- <div class="stopmisstion" @click="deleteCurrentTask" v-if="stop_open">
        终止任务

      </div> -->
      <div class="cur-task-progress">
        <div class="progress">
          <div class="progress-num">
            {{ targetCurrentTaskProgress.taskPercentage }} 
          </div>
          <div class="progress-title">任务进度</div>
        </div>
        <div class="fly-time">
          <div class="fly-time-num">
            {{ (parseInt(targetCurrentTaskProgress.flyTime / 60)) }} min
            {{targetCurrentTaskProgress.flyTime % 60}}  s
          </div>
          <div class="fly-time-title">飞行时长</div>
        </div>
      </div>
      <div class="data-sync">
        <el-select v-model="value" :disabled="!$isOperation()" placeholder="请选择" @change="getSelect">
          <el-option
            v-for="item in options"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </div>
      <div class="data-sync">
        <el-select v-model="values" :disabled="!$isOperation()" placeholder="请选择" @change="getSelects">
          <el-option
            v-for="item in optionsd"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </div>
      <div
        class="cur-task-list"
        v-for="(task,
        index) in targetCurrentTaskProgress.missionProgressDtoList"
        :key="task.missionName + index"
        @click="taskchange(task)"
      >
        <div class="task-name" :title="task.missionName">
          {{ task.missionName }}
        </div>
        <div class="task-progress">
          {{ (task.missionPercentage * 100).toFixed(2) }}%
        </div>
        <!-- <div class="task-state">{{ taskStateMap[task.missionState] }}</div> -->
        <div class="task-ope" v-if="$isOperation()">
          <el-button
            type="text"
            size="small"
            :disabled="task.forbidden"
            @click="startRightnow(task, index)"
            >{{ task.btnText }}</el-button
          >
        </div>
      </div>
    </div>
    <div class="no-task" v-else>暂无执行任务</div>
  </div>
</template>
<script>
export default {
  props: {
    selectValue:Number,
    selectValues:Number,
    targetCurrentTaskProgress: {
      require: true,
      default: function () {
        return {};
      },
    },
    taskListCheck:{
      require: true,
      default: function () {
        return {};
      },
    }
  },
  data() {
    return {
      stop_open: false,
      options: [
        {
          value: 2,
          label: "存入平台",
        },
        {
          value: 1,
          label: "存入基站",
        },
        {
          value: 0,
          label: "不上传数据",
        },
      ],
      optionsd: [
        {
          value: 0,
          label: "不录制视频",
        },
        {
          value: 1,
          label: "录制视频",
        }
      ],
      value: 0,
      values: 1,
    };
  },
  methods: {
    getSelect() {
      this.$emit("func", this.value);
    },
    getSelects() {
      this.$emit("funcs", this.values);
    },
    taskchange(item) {
      item.gainDataMode = this.value;
      item.gainVideo = this.values;
      this.$emit("changeTask", item);
    },
    // 清空当前执行的任务
    deleteCurrentTask() {
      this.$emit("delete-task");
      this.stop_open = false;
    },
    startRightnow(vehicle, index) {
      this.$emit("start-task", vehicle, index);
    },
  },
  updated() {
    // console.log(this.targetCurrentTaskProgress)
  },
  watch:{
     selectValue: {
        handler(next, prev) {
            this.value = next;
        },
        immediate: true,
    },
    selectValues(i,val){
      this.values = i
    },
    // targetCurrentTaskProgress(val) {
    //   console.log('targetCurrentTaskProgress', val);

    //   this.value = val.defaultOption || this.value
    // }
  }
};
</script>
<style lang="scss" scoped>
/deep/.el-select-dropdown .popper__arrow {
  left: 50%;
}
// 任务进度
.task-progress-box {
  width: 100%;
  .tp-title {
    height: 0.24rem;
    line-height: 0.24rem;
    text-indent: 0.08rem;
    color: #051d28;
    font-size: 0.14rem;
    @include backgroundColor("mainColor");
    user-select: none;
    font-weight: 400;
  }
  .task-progress-content {
    max-height: 3.5rem;
    overflow: auto;
    &::-webkit-scrollbar {
      width: 5px;
      height: 5px;
    }
    &::-webkit-scrollbar-thumb {
      border-radius: 5px;
      @include backgroundColor("op2MainColor");
    }
    .cur-task-title {
      font-size: 0.18rem;
      font-weight: 400;
      color: #fff;
      padding-right: 0.2rem;
      margin-top: 0.16rem;
      overflow: hidden;
      margin-bottom: 0.16rem;
      position: relative;
      .delete-current-task {
        display: inline-block;
        width: 0.16rem;
        height: 0.16rem;
        box-sizing: border-box;
        border-radius: 0.08rem;
        position: absolute;
        right: 0;
        top: 0.04rem;
        margin-right: 0.05rem;
        cursor: pointer;
        @include fontColor("mainColor");
      }
    }
    .stopmisstion {
      position: absolute;
      right: -1.1rem;
      cursor: pointer;
      top: 4.5rem;
      width: 1.01rem;
      height: 0.48rem;
      background: #051d28;
      opacity: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }
    .cur-task-progress {
      height: 0.56rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      .progress {
        flex: 1;
        .progress-num {
          color: #ffdd00;
          font-size: 0.18rem;
          font-weight: 400;
          margin-bottom: 0.06rem;
        }
        .progress-title {
          color: rgba(255, 255, 255, 0.6);
          font-size: 0.14rem;
          font-weight: 300;
        }
      }
      .fly-time {
        flex: 1;
        .fly-time-num {
          color: #ffdd00;
          font-size: 0.18rem;
          font-weight: 400;
          margin-bottom: 0.06rem;
        }
        .fly-time-title {
          color: rgba(255, 255, 255, 0.6);
          font-size: 0.14rem;
          font-weight: 300;
        }
      }
    }
    .data-sync {
      height: 0.4rem;
      margin-bottom: .1rem;
      background: rgba(5, 29, 40, 0.6);
      opacity: 1;
      /deep/.el-select {
        display: block;
      }
      /deep/ .el-input__inner {
        height: 0.4rem;
        @include fontColor("mainColor");
        background: rgba(5, 29, 40, 0.6);
        text-align: center;
        font-size: 0.14rem;
        border: none;
        background: rgba(5, 29, 40, 0.6);
        opacity: 1;
      }
      ::-webkit-input-placeholder {
        /* WebKit browsers */
        @include fontColor("mainColor");
      }

      ::-moz-placeholder {
        /* Mozilla Firefox 19+ */
        @include fontColor("mainColor");
      }

      :-ms-input-placeholder {
        /* Internet Explorer 10+ */
        @include fontColor("mainColor");
      }
      /deep/ .el-input__icon {
        line-height: 0.4rem;
      }
      /deep/ .el-input__suffi {
        top: 5px;
      }
      /deep/.el-select .el-input .el-select__caret {
        @include fontColor("mainColor");
      }
    }
    .cur-task-list {
      height: 0.4rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: #fff;
      background: rgba(5, 29, 40, 0.6);
      margin-top: 0.08rem;
      padding-left: 0.08rem;
      padding-right: 0.08rem;
      box-sizing: border-box;
      .task-name {
        font-size: 0.14rem;
        font-weight: 300;
        flex: 3;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .task-progress {
        font-size: 0.14rem;
        font-weight: 300;
        flex: 1;
      }
      .task-ope {
        flex: 2;
        text-align: right;
      }
    }
  }
  .no-task {
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.14rem;
    margin-top: 0.16rem;
  }
}
</style>