<template>
  <div class="plane_control">
    <div class="plane_control_task_pause">
      <div
        v-if="pauseOrExecute === 1 || pauseOrExecute === -1"
        class="content_btn"
        @click="handlePauseOrContinueDroneTask"
      >
        <img
          :src="require(`../../image/${$store.state.themes}/pause.svg`)"
          alt=""
        >
        暂停任务
      </div>
      <div
        v-else
        class="content_btn"
        @click="handlePauseOrContinueDroneTask"
      >
        <img
          :src="require(`../../image/${$store.state.themes}/continue.svg`)"
          alt=""
        >
        继续任务
      </div>
      <div
        class="content_btn"
        @click="handleStopDroneTask"
      >
        <img
          :src="require(`../../image/${$store.state.themes}/stop.svg`)"
          alt=""
        >

        终止飞行
      </div>
    </div>
    <div class="plane_control_go_home">
      <div
        class="content_btn"
        @click="handleControlDroneBack"
      >
        <img
          :src="require(`../../image/${$store.state.themes}/turn_back.svg`)"
          alt=""
        >
        <span>一键返航</span>
      </div>
    </div>
    <div class="plane_control_cloud_control">
      <div
        class="content_btn"
        @click="openCloudPlatform"
      >
        <img
          :src="require(`../../image/${$store.state.themes}/hand_control.svg`)"
          alt=""
        >
        <span>云台控制</span>
      </div>
    </div>
    <el-dialog
      custom-class="drone_back_dialog"
      title="一键返航"
      :visible.sync="dialogVisible"
      :append-to-body="true"
      :close-on-click-modal="false"
      width="30%"
      top="35vh">
      <el-radio v-model="droneBackRadio" label="1">直线返航</el-radio>
      <el-radio v-model="droneBackRadio" label="2">原路返航</el-radio>
      <el-radio v-model="droneBackRadio" label="3">原地降落</el-radio>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleDroneBack">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
 
<script>
import { MissionHttp } from "../../unit/http";
export default {
  props: {
    nestDesc: {
      default() {
        return {};
      },
      typeof: Object
    },
    pauseOrExecute: {
      type: Number,
      default: -1
    }
  },
  data(){
    return{
      dialogVisible: false,
      droneBackRadio: '1'
    }
  },
  methods: {
    // 打开关闭云台控制
    openCloudPlatform() {
      this.$emit("handle-open-cloud-platform");
    },
    // 一键返航
    handleControlDroneBack() {
      this.dialogVisible = true
    },
    async handleDroneBack(){
      this.dialogVisible = false
      const { id: nestId } = this.nestDesc;
      let droneBackUrl = new Map()
          .set('1','/nest/return/to/home/')
          .set('2','/nest/original/road/go/home/')
          .set('3','/nest/force/land/')
      const { code, msg } = await this.$post(
        `${droneBackUrl.get(this.droneBackRadio)}${nestId}`
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }
      this.$message.success(`返航指令发送成功`);
    },
    // 暂停继续任务
    handlePauseOrContinueDroneTask() {
      if (this.pauseOrExecute === 0) {
        this.handleMissionContinueMission();
        // this.pauseOrExecute = 1;
      } else if (this.pauseOrExecute === 1 || this.pauseOrExecute === -1) {
        // this.pauseOrExecute = 0;
        this.handleMissionPauseMission();
      }
    },
    async handleMissionPauseMission() {
      const [err, { code, msg }] = await MissionHttp.missionPauseMission(
        this.nestDesc.id
      );

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "暂停任务失败，请重试！");
      }
      this.$message.success(msg);
    },
    async handleMissionContinueMission() {
      const [err, { code, msg }] = await MissionHttp.missionContinueMission(
        this.nestDesc.id
      );

      if (err || code !== 20000) {
        console.error(err || msg);
        return this.$message.error(msg || "继续任务失败，请重试！");
      }
      this.$message.success(msg);
    },
    async handleStopDroneTask() {
      const { code, msg } = await this.$post(
        `/nest/stop/all/process/${this.nestDesc.id}`
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.$message.success(msg);
    }
  }
};
</script>

<style lang="scss" scoped>
.plane_control {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: 0.25rem;
  width: 5.4rem;
  height: 0.7rem;
  font-size: 0.14rem;
  z-index: 9999;
  user-select: none;
  .plane_control_task_pause,
  .plane_control_go_home,
  .plane_control_cloud_control {
    display: flex;
    align-items: center;
    justify-content: center;
    position: absolute;
    width: 1.6rem;
    height: 0.6rem;
    background-size: 100% 100%;
    .content_btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 1.1rem;
      height: 0.36rem;
      cursor: pointer;
      @include fontColor("op9MainColor");
      &:hover {
        @include fontColor("mainColor");
      }
      &:active {
        @include fontColor("op6MainColor");
      }
      img {
        margin-right: 0.09rem;
      }
    }
  }
  .plane_control_go_home,
  .plane_control_cloud_control {
    width: 1.64rem;
    height: 0.4rem;
    @include bgUrl("../../image/", "/control_plane_01.png");
    background-size: 100% 100%;
    .content_btn {
      width: 1.1rem;
      height: 0.34rem;
    }
  }
  .plane_control_cloud_control {
    @include bgUrl("../../image/", "/control_plane_02.png");
    background-size: 100% 100%;
  }
  .plane_control_task_pause {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    height: 0.6rem;
    width: 2.74rem;
    @include bgUrl("../../image/", "/pauseOrStop.svg");
  }
  .plane_control_go_home {
    bottom: 0;
  }
  .plane_control_cloud_control {
    right: 0rem;
    bottom: 0;
  }
  img {
    height: 0.16rem;
    width: 0.16rem;
  }
}

</style>
<style lang="scss">
  .drone_back_dialog{
    .el-radio{
      color: #fff;
    }
    .el-radio__input.is-checked + .el-radio__label{
      @include fontColor("mainColor");
    }
    .el-radio__input.is-checked .el-radio__inner{
      @include borderSolid(1px, "mainColor");
      @include backgroundColor("mainColor");

    }
  }
</style>