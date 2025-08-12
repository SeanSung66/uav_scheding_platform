<template>
  <div class="container">
    <div v-if="deviceInfo.length">
      <div class="container-title">
        <div class="container-title-left">
          <div class="name">{{ deviceName }}</div>
        </div>
        <div class="container-title-right">
          <el-button
            type="primary"
            @click="del"
            v-if="Number(role) === 0"
          >删除</el-button>
          <el-button
            type="primary"
            @click="toEdit"
            v-if="Number(role) !== 2"
          >编辑</el-button>
        </div>
      </div>
      <div class="container-content">
        <DeviceItem
          v-for="(item, i) in deviceInfo"
          :key="i"
          :nestId="nestId"
          :item="item"
          @refreshVersion="refreshVersion"
          @resetMqttClient="resetMqttClient"
          @refreshLoginStatus="refreshLoginStatus"
          @handle-get-value="handleGetValue"
          @handle-set-select-value="handleSetSelectValue"
          @handle-set-switch="handleSetSwitch"
        />
      </div>
    </div>

    <div
      class="empty-tips"
      v-else
    >暂无数据</div>
  </div>
</template>
<script>
import DeviceItem from "./deviceItem";

export default {
  props: {
    nestId: {
      type: Number
    },
    deviceName: {
      type: String,
      require: true
    },
    deviceInfo: {
      type: Array,
      require: true,
      default: function() {
        return [];
      }
    }
  },
  data() {
    return {
      role: localStorage.getItem("role"),
      isLink: true
    };
  },
  components: {
    DeviceItem
  },
  methods: {
    refreshVersion() {
      this.$emit("refreshVersion");
    },
    resetMqttClient(){
      this.$emit("resetMqttClient");
    },
    refreshLoginStatus(value) {
      this.$emit("refreshLoginStatus", value);
    },
    toEdit() {
      this.$emit("to-edit");
    },
    del() {
      this.$emit("to-del");
    },
    handleGetValue(label, param, i) {
      this.$emit('handle-get-value', label, param, i);
    },
    handleSetSelectValue(label,param, i) {
      this.$emit('handle-set-select-value', label, param, i);
    },
    handleSetSwitch(label, value, i) {
      this.$emit('handle-set-switch', label, value, i);
    }
  }
};
</script>

<style lang="scss" scoped>
.boxStyle {
  margin-bottom: 0.2rem;
}
.container {
  color: white;
  // margin: 0.16rem;
  overflow: auto;
  &-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.16rem 0.16rem 0;
    &-left {
      display: flex;
      align-items: center;
      .name {
        font-size: 0.18rem;
      }
      .status {
        margin-left: 0.11rem;
        font-size: 0.14rem;
        color: rgba(255, 255, 255, 0.6);
      }
    }
    &-right {
      display: flex;
      align-items: center;
      // margin-left: 0.16rem;
      .el-button {
        width: 0.88rem;
        height: 0.32rem;
        line-height: 0.32rem;
        background: none;
        padding: 0;
        margin-left: 0.16rem;
        font-size: 0.14rem;
        @include fontColor("mainColor");
        @include borderSolid(1px, "op2MainColor");
      }
    }
  }
  &-content {
    margin-top: 0.16rem;
  }

  .empty-tips {
    text-align: center;
    font-size: 0.2rem;
    @include fontColor("mainColor");
  }
}
</style>