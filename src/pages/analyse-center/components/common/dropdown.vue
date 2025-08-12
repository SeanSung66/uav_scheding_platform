<template>
  <div class="photo-info" @click.stop>
    <el-dropdown
      trigger="click"
      @command="handleCommand"
    >
      <span
        class="el-dropdown-link"
        :style="{ color: defectStatusColorMap }"
      >
        {{getPhotoStatus}}
        <i class="el-icon-arrow-down el-icon--right"></i>
      </span>
      <el-dropdown-menu slot="dropdown">
        <el-dropdown-item :command="0">未识别</el-dropdown-item>
        <el-dropdown-item :command="1" :disabled="status === 1 || status === 3">无问题</el-dropdown-item>
        <el-dropdown-item :command="3" :disabled="status !== 2">已解决</el-dropdown-item>
      </el-dropdown-menu>
    </el-dropdown>
  </div>
</template>

<script>
export default {
  props: {
    status: {
      type: Number,
      default: -1
    }
  },
  computed: {
    defectStatusColorMap() {
      let color = "#fff";
      switch (this.status) {
        case 2:
          color = "#f80000";
          break;
        case 3:
          color = "#3ac932";
          break;
        default:
          color = "#fff";
      }
      return color;
    },
    getPhotoStatus() {
      if (!this.status) {
        return "未识别";
      }
      const statusMap = {
        1: "无问题",
        2: "有问题",
        3: "已解决"
      };
      return statusMap[this.status];
    }
  },
  methods: {
    handleCommand(command) {
      this.$emit("handle-command", command);
    }
  }
};
</script>

<style lang="scss" scoped>
.photo-info {
  // position: absolute;
  // top: 0.04rem;
  // right: 0.04rem;
  display: flex;
  justify-content: center;
  height: 0.24rem;
  width: 0.74rem;
  border-radius: 0.02rem;
  font-size: 0.14rem;
  font-family: Microsoft YaHei;
  font-weight: 400;
  align-items: center;
  color: #ffffff;
  background: rgba(0, 0, 0, 0.8);
  /deep/ .el-dropdown-link {
    color: #fff;
    .el-icon-arrow-down {
      @include fontColor("mainColor");
    }
    .green {
      color: #3ac932;
    }
    .red {
      color: #f80000;
    }
  }

  div:nth-child(2) {
    padding: 0.03rem 0.02rem;
    white-space: nowrap;
    background: rgba(0, 0, 0, 0.8);
    margin-right: 0.1rem;
  }
}
</style>