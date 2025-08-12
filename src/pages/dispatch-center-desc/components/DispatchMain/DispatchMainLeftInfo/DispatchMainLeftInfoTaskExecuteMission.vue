<template>
  <div class="dcdm-info_task_execute">
    <i
      v-show="!selectedTaskListLength"
      class="dcdm-info_task_execute_icon"
      :style="{ backgroundPositionX: getBackgroundPositionX }"
    />
    <div
      v-show="selectedTaskListLength"
      class="dcdm-info_task_execute_wrap"
      :style="{ height: getExecutedMissionListHeight  }"
    >
      <ul class="dcdm-info_task_execute_wrap_list">
        <li
          v-for="(item, i) in missionProgressList"
          :key="i"
          :class="[
                        'dcdm-info_task_execute_wrap_list_item',
                        selectedId === item.missionId &&
                            !isStartExecutedMission &&
                            'dcdm-info_task_execute_wrap_list_selected',
                    ]"
          @click="missionProgressList.length !== 1 && handleSelectedMissionProgressList(item, '', i)"
        >
          <span>{{ item.missionName }}</span>
          <span>{{ (item.missionPercentage * 100).toFixed(2) }}%</span>
          <div
            :class="[
                            item.missionState === getMissionState &&
                                item.missionPercentage !== 1 &&
                                'dcdm-info_task_execute_wrap_list_item_executed',
                            item.missionPercentage === 1 &&
                                'dcdm-info_task_execute_wrap_list_item_completed',
                        ]"
            :style="{
                            position: 'absolute',
                            width: item.missionPercentage * 100 + '%',
                        }"
          ></div>
        </li>
      </ul>

      <div
        v-show="
                    selectedTaskListLength === 1 && selectedMissionProgressName
                "
        class="dcdm-info_task_execute_wrap_name"
      >
        <span>已选择 {{ selectedMissionProgressName }}</span>
      </div>
    </div>
  </div>
</template>

<script>
const droneTypeBg = new Map()
  .set("0", "-16.44rem")
  .set("1", "-14.6rem")
  .set("2", "-12.76rem")

  .set("3", "-18.3rem")
  .set("5", "-14.6rem");

export default {
  props: {
    isMissionUnfold: {
      type: Boolean,
      default: false
    },
    isStartExecutedMission: {
      type: Boolean,
      default: false
    },
    selectedTaskListLength: {
      type: Number,
      default: 0
    },
    missionProgressList: {
      type: Array,
      default: () => []
    },
    simpleNestDroneType: {
        type: String,
        default: '0'
    },
  },
  computed: {
    getBackgroundPositionX(){
      if(this.$route.query.type != 3){
        return droneTypeBg.get(String(this.$route.query.type))
      }else{
        return droneTypeBg.get(this.simpleNestDroneType)
      }
    },
    getMissionState() {
      // 单任务，批量任务 missionState 不统一
      const USED_SIMPLE_TASK_STATE = 0; // 单任务 0 -> 执行中
      const USED_BATCH_TASK_STATE = 1; // 多任务 1 -> 执行中
      return this.selectedTaskListLength === 1
        ? USED_SIMPLE_TASK_STATE
        : USED_BATCH_TASK_STATE;
    },
    getExecutedMissionListHeight() {
      if (!this.isMissionUnfold && this.selectedTaskListLength === 1) {
        return "2rem";
      }

      if (!this.isMissionUnfold && this.selectedTaskListLength > 1) {
        return "1rem";
      }

      return "3rem";
    }
  },
  watch: {
    // 是否正在执行任务
    isStartExecutedMission(nextValue) {
      // bug 需要置空
      if (nextValue) {
        this.selectedId = null;
        this.selectedMissionProgressName = "";
        // } else {
        // this.selectedId = this.missionProgressList[0].missionId;
        // this.selectedMissionProgressName = this.missionProgressList[0].missionName;
        // this.$emit("handle-seleted-mission-progress-list", this.missionProgressList[0]);
      }
    },
    missionProgressList(nextValue) {
      if (!this.isStartExecutedMission) {
        this.handleSelectedMissionProgressList(nextValue[0], '', 0)
      }
    },
  },
  data() {
    return {
      droneTypeBg,
      selectedId: null,
      selectedMissionProgressName: ""
    };
  },
  // updated() {
  //     console.log(this.missionProgressList, 'missionProgressList');
  // },
  mounted() {
    if (this.$route.params.taskId) {
      setTimeout(() => {
        this.handleSelectedMissionProgressList(
          this.missionProgressList[0],
          "执行",
          0
        );
      }, 500);
    }
  },
  methods: {
    handleSelectedMissionProgressList(selectedItem, value, i) {
      // 保存并执行
      if (this.selectedTaskListLength !== 1 && !this.$route.params.taskId) {
        return;
      }
      this.selectedId = selectedItem.missionId;
      this.selectedMissionProgressName = selectedItem.missionName;
      this.$emit(
        "handle-seleted-mission-progress-list",
        selectedItem,
        value,
        i
      );
    }
  }
};
</script>

<style lang="scss" scoped>
@import "../../../base.scss";

@mixin selectedItem() {
  // border-image: url(../../../image/button_border.png) 4 round;
  border-image-width: 6px;
  border-image-slice: 4;
  border-image-repeat: round;
  @include borderImage("../../../image/", "/button_border.png");
  @include backgroundColor("op1MainColor");
}

.dcdm-info_task_execute {
  margin-bottom: pxToRem(6px);
  padding: 0 pxToRem(16px);
  text-align: center;
  &_icon {
    @include baseIconStyle(179px, 219px);
    @include baseIconImage(-1276px, -29px);
  }
  &_wrap {
    overflow: auto;
    text-align: left;
    &::-webkit-scrollbar {
      width: pxToRem(6px);
    }
    &::-webkit-scrollbar-track {
      border-radius: 10px;
      @include boxShadow(inset, 0, 0, 5px, "op1MainColor");
      @include backgroundColor("op1MainColor");
    }
    &::-webkit-scrollbar-thumb {
      border-radius: 5px;
      @include backgroundColor("op2MainColor");
    }
    &_time {
      color: rgba(255, 255, 255, 0.6);
      font-size: pxToRem(12px);
    }
    &_list {
      margin-top: pxToRem(6px);
      &_item {
        position: relative;
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: pxToRem(30px);
        padding: 0 pxToRem(8px);
        margin-bottom: pxToRem(6px);
        border: 1px solid rgba(255, 255, 255, 0.4);
        cursor: pointer;
        &:hover {
          @include selectedItem;
        }
        span:first-child {
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }

        &_executed {
          position: absolute;
          left: 0;
          width: 100%;
          height: pxToRem(30px);
          background-color: rgba(255, 240, 36, 0.2);
          border-right: 2px solid #ffdd00;
          transition: width 1s;
        }
        &_completed {
          position: absolute;
          left: 0;
          width: 100%;
          height: pxToRem(30px);
          background-color: rgba(255, 255, 255, 0.1);
        }
      }
      &_selected {
        @include selectedItem;
      }
    }
    &_name {
      height: pxToRem(22px);
      background: linear-gradient(
        to right,
        rgba(255, 255, 255, 0),
        rgba(255, 255, 255, 0.2),
        rgba(255, 255, 255, 0)
      );
      text-align: center;
      font-size: pxToRem(14px);
      span {
        display: inline-block;
        width: 100%;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }
    }
  }
}
</style>