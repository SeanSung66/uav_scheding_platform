<template>
  <div class="device-item">
    <div class="device-item-header">
      <i
        v-if="item.elIcon"
        :class="item.elIcon"
      ></i>
      <img
        v-else
        :src="item.icon"
      />{{item.name}}
      <img
        class="refresh_btn"
        v-if="item.name == '基站信息'"
        :src="require(`../images/${$store.state.themes}/refresh.svg`)"
        title="重置mqtt客户端"
        @click="resetMqttClient"
      />
      <img
        class="refresh_btn"
        v-if="item.name == '版本信息'"
        :src="require(`../images/${$store.state.themes}/refresh.svg`)"
        title="清空版本缓存"
        @click="refreshVersion"
      />
    </div>

    <div class="device-item-content">
      <div
        v-for="(item, i) in item.info"
        :key="i"
        class="content-item"
      >
        <span class="label">{{item.label}}</span>

        <span
          v-if="item.label !== '大疆账号登录状态：' && item.type !== 'operate'"
          class="value"
        >{{item.value}}</span>

        <!-- 大疆登录状态 -->
        <div
          v-else-if="item.label === '大疆账号登录状态：'"
          class="value"
        >{{item.value}}
          <el-button
            type="primary"
            v-show="item.value == '未登录'"
            @click="loginAccount"
          >登录</el-button>
          <el-button
            type="primary"
            @click="refreshLoginStatus"
          >刷新</el-button>
          <el-dialog
            title="大疆账号登录(登录时间可能较长)"
            :close-on-click-modal="false"
            :close-on-press-escape="false"
            :visible.sync="dialogFormVisible"
          >
            <el-form :model="DJAccount">
              <el-form-item label="账号">
                <el-input
                  v-model="DJAccount.id"
                  autocomplete="off"
                ></el-input>
              </el-form-item>
              <el-form-item label="密码">
                <el-input
                  v-model="DJAccount.password"
                  autocomplete="off"
                ></el-input>
              </el-form-item>
            </el-form>
            <template #footer>
              <span class="dialog-footer">
                <el-button @click="closeDialog('cancel')">取 消</el-button>
                <el-button
                  type="primary"
                  @click="closeDialog('submit')"
                >确 定</el-button>
              </span>
            </template>
          </el-dialog>
        </div>

        <div
          v-else
          class="operate"
        >
          <div v-if="curLabel !== item.label && item.operate !== 'select' && item.operate !== 'switch'">{{item.value}}</div>
          <div style="width: 6rem">
            <el-select
              v-if="item.operate === 'select' && curLabel === item.label"
              :value="item.value"
              multiple
              placeholder="请选择"
              @change="(val) => handleChange(item.label, val, i)"
            >
              <el-option
                v-for="item in options"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              >
              </el-option>
            </el-select>
            <el-input
              v-if="(item.operate === 'input' || (item.operate.split(' ').length > 1)) && curLabel === item.label"
              style="width: 50%"
              :value="item.value"
              @input="(val) => handleInput(item.label, val, i)"
            ></el-input>
            <el-switch
              v-if="item.operate === 'switch' || (item.operate.split(' ').length > 1)"
              :value="item.value"
              style="margin-left: 0.16rem"
              active-color="#13ce66"
              inactive-color="#ff4949"
              @change="(val) => handleSwitch(item.label, val, i)"
            >
            </el-switch>
            <el-date-picker
              v-if="item.operate === 'time' && curLabel === item.label"
              v-model="item.value"
              value-format="yyyy-MM-dd"
              type="date"
              placeholder="选择日期"
              @change="(val) => handleDateChange(item.label, val, i)"
            >
            </el-date-picker>
            <el-button
              v-if="item.api && item.label !== '拍照/录像源类型：'"
              @click="handleGetValue(item.label, item.api, i)"
            >获取</el-button>
            <el-button
              v-if="item.api && item.operate === 'switch'"
              @click="showRTKDetail"
            >查看详情</el-button>
            <el-button
              v-if="item.operate !== 'switch' && item.operate !== 'get'"
              @click="handleSetting(item.label)"
            >设置</el-button>
            <el-button
              v-if="item.operate !== 'switch' && item.operate !== 'get'"
              @click="handleSave(item.label)"
            >保存</el-button>
          </div>
        </div>
      </div>
    </div>
    <el-dialog
      title="RTK详情"
      :visible.sync="isShowRTKDetail"
      width="30%"
    >
      <el-form
        :model="RTKForm"
        label-position="top"
      >
        <el-form-item label="RTK帐号">
          <el-input v-model="RTKForm.account"></el-input>
        </el-form-item>
        <el-form-item label="RTK密码">
          <el-input v-model="RTKForm.password"></el-input>
        </el-form-item>
        <el-form-item label="RTK类型">
          <el-select
            v-model="RTKForm.type"
            placeholder="请选择RTK类型"
            style="width: 100%"
          >
            <el-option
              label="未知"
              value="0"
            ></el-option>
            <el-option
              label="网络RTK"
              value="1"
            ></el-option>
            <el-option
              label="自定义网络RTK"
              value="2"
            ></el-option>
            <el-option
              label="D-RTK基站"
              value="3"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="isShowRTKDetail = false">取 消</el-button>
        <el-button @click="handleGetRTKOther">获 取</el-button>
        <el-button
          type="primary"
          @click="handleSaveRTKOther"
        >保 存</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
export default {
  props: {
    nestId: {
      type: Number
    },
    item: {
      type: Object,
      require: true,
      default: function() {
        return {};
      }
    }
  },
  mounted() {},
  data() {
    return {
      curLabel: "",
      dialogFormVisible: false,
      isShowRTKDetail: false,
      goHome: false,
      aircraftSelect: [],
      threshold: 0,
      maxFlyAlt: 0,
      rthAlt: 0,
      enableShutdown: false,
      enableGoHome: false,
      enableRTK: false,
      expireTime: "",
      DJAccount: {
        id: "",
        password: ""
      },
      RTKForm: {
        account: "",
        password: "",
        type: ""
      },
      value1: "",
      options: [
        //0（默认模式），1（广角），2（变焦），3（热红外），4（当前图传画面）
        {
          value: 0,
          label: "默认模式"
        },
        {
          value: 1,
          label: "广角"
        },
        {
          value: 2,
          label: "变焦"
        },
        {
          value: 3,
          label: "热红外"
        },
        {
          value: 4,
          label: "当前图传画面"
        }
      ]
    };
  },
  methods: {
    handleSetting(label) {
      this.curLabel = label;
    },
    handleDateChange(label, value, i) {
      this.expireTime = value;
      this.$emit("handle-set-select-value", label, value, i);
    },
    handleChange(label, value, i) {
      this.aircraftSelect = value;
      this.$emit("handle-set-select-value", label, value, i);
    },
    handleInput(label, value, i) {
      if (label === "低电量智能关机(%)：") {
        this.threshold = value;
      } else if (label === "最大飞行高度(米)：") {
        this.maxFlyAlt = value;
      } else if (label === "大疆默认返航高度(米)：") {
        this.rthAlt = value;
      }

      this.$emit("handle-set-select-value", label, value, i);
    },
    handleSwitch(label, val, i) {
      if (label === "开/关低电量智能关机：") {
        this.enableShutdown = val;
        this.setShutdown();
      } else if (label === "开/关低电量智能返航：") {
        this.enableGoHome = val;
        this.setGoHome();
      } else if (label === "RTK开关：") {
        this.enableRTK = val;
        this.setRTK();
      }
      this.$emit("handle-set-select-value", label, val, i);
    },
    handleGetValue(label, api, i) {
      if (label === "RTK开关：") {
        this.$get(`${api}?nestId=${this.nestId}`).then(({ code, param, msg }) => {
           if (code !== 20000) {
            return this.$message.error(msg);
          }

          let value = param.isEnable;
          this.$emit("handle-set-select-value", label, value, i);
        })
      } else {
        this.$get(`${api}/${this.nestId}`).then(({ code, param, msg }) => {
          if (code !== 20000) {
            return this.$message.error(msg);
          }

          let value = param.maxFlyAlt || param.rthAlt  || (param.enable ? '开启' : '关闭') || param.state.threshold;
          this.$emit("handle-set-select-value", label, value, i);
        });
      }
    },
    setShutdown() {
      this.$post("aircraft/set/low/battery/intelligent/shutdown", {
        nestId: this.nestId,
        enable: this.enableShutdown,
        threshold: Number(this.threshold)
      }).then(({ code, msg }) => {
        if (code !== 20000) {
          return this.$message.error(msg);
        }

        this.$message.success(msg);
      });
    },
    setMaxFlyAlt() {
      this.$post(
        `aircraft/set/air/max/fly/alt/${this.maxFlyAlt}/${this.nestId}`
      ).then(({ code, msg }) => {
        if (code !== 20000) {
          return this.$message.error(msg);
        }

        this.$message.success(msg);
      });
    },
    setRthAlt() {
      this.$post(`/aircraft/set/rth/alt/${this.nestId}/${this.rthAlt}`).then(
        ({ code, msg }) => {
          if (code !== 20000) {
            return this.$message.error(msg);
          }

          this.$message.success(msg);
          this.curLabel = "";
        }
      );
    },
    setGoHome() {
      this.$post(
        `/aircraft/set/low/battery/intelligent/gohome/${this.nestId}/${this.enableGoHome}`
      ).then(({ code, msg }) => {
        if (code !== 20000) {
          return this.$message.error(msg);
        }

        this.$message.success(msg);
      });
    },
    setAircraftSelect() {
      this.$post("/aircraft/h20/select/photo/video/source", {
        nestId: this.nestId,
        formats: this.aircraftSelect
      }).then(({ code, msg }) => {
        if (code !== 20000) {
          return this.$message.error(msg);
        }

        this.$message.success(msg);
      });
    },
    setRTK() {
      if (!this.enableRTK) {
        this.$get(`/rtk/closeRtk?nestId=${this.nestId}`).then(
          ({ code, msg }) => {
            if (code !== 20000) {
              return this.$message.error(msg);
            }

            this.$message.success(msg);
          }
        );
      } else {
        this.$get(`/rtk/openRtk?nestId=${this.nestId}`).then(
          ({ code, msg }) => {
            if (code !== 20000) {
              return this.$message.error(msg);
            }

            this.$message.success(msg);
          }
        );
      }
    },
    showRTKDetail() {
      this.isShowRTKDetail = true;
    },
    handleGetRTKOther() {
      Promise.all([this.getRTKType(), this.getRTKAccount()]);
    },
    handleSaveRTKOther() {
      Promise.all([this.setRTKType(), this.setRTKAccount()]).then(() => {
        this.isShowRTKDetail = false;
      });
    },
    getRTKType() {
      this.$get(`/rtk/getRtkType?nestId=${this.nestId}`).then(
        ({ code, param, msg }) => {
          if (code !== 20000) {
            return this.$message.error(msg);
          }

          this.RTKForm.type = param.type.toString();
        }
      );
    },
    getRTKAccount() {
      this.$get(`/rtk/getRtkInfo?nestId=${this.nestId}`).then(
        ({ code, param, msg }) => {
          if (code !== 20000) {
            return this.$message.error(msg);
          }

          this.RTKForm.account = param.rtkInfo.userName;
          this.RTKForm.password = param.rtkInfo.password;

        }
      );
    },
    setRTKType() {
      this.$get(
        `/rtk/setRtkType?nestId=${this.nestId}&type=${this.RTKForm.type}`
      ).then(({ code, msg }) => {
        if (code !== 20000) {
          return this.$message.error(msg);
        }
      });
    },
    setRTKAccount() {
      this.$post("/rtk/setRtkInfo", {
        nestId: this.nestId,
        userName: this.RTKForm.account,
        password: this.RTKForm.password
      }).then(({ code, msg }) => {
        if (code !== 20000) {
          return this.$message.error(msg);
        }
      });
    },
    setRTKExpireTime() {
      this.$get(
        `rtk/setExpireTime?nestId=${this.nestId}&expireTime=${this.expireTime}`
      ).then(({ code, msg }) => {
        if (code !== 20000) {
          return this.$$message.error(msg);
        }
      });
    },
    handleSave(label) {
      if (label === "低电量智能关机(%)：") {
        this.setShutdown();
      } else if (label === "最大飞行高度(米)：") {
        this.setMaxFlyAlt();
      } else if (label === "大疆默认返航高度(米)：") {
        this.setRthAlt();
      } else if (label === "RTK过期时间：") {
        this.setRTKExpireTime();
      } else {
        this.setAircraftSelect();
      }
      this.curLabel = "";
    },
    refreshLoginStatus() {
      this.$emit("refreshLoginStatus");
    },
    loginAccount() {
      this.dialogFormVisible = true;
    },
    closeDialog(value) {
      if (value == "cancel") {
        this.dialogFormVisible = false;
        this.DJAccount.id = "";
        this.DJAccount.password = "";
      } else {
        if (
          this.DJAccount.id.replace(/(^s*)|(s*$)/g, "").length == 0 ||
          this.DJAccount.password.replace(/(^s*)|(s*$)/g, "").length == 0
        ) {
          this.$message.info(`账号密码不能为空`);
          return;
        }
        const loading = this.$loading({
          lock: true,
          text: "账号登录中...",
          background: "rgba(5, 29, 40, .8)"
        });
        this.$post("/nest/login/dji/account", {
          username: this.DJAccount.id,
          password: this.DJAccount.password,
          nestId: this.nestId
        }).then(res => {
          if (res.code == 20000) {
            this.$emit("refreshLoginStatus", "登录");
            this.$message.success(res.msg);
          } else {
            this.$message.error(res.msg);
          }
          loading.close();
          this.dialogFormVisible = false;
          this.DJAccount.id = "";
          this.DJAccount.password = "";
        });
      }
    },
    resetMqttClient() {
      this.$emit("resetMqttClient");
    },
    refreshVersion() {
      this.$emit("refreshVersion");
    }
  }
};
</script>

<style lang="scss" scoped>
.device-item {
  width: 100%;
  margin-bottom: 0.16rem;
  &-header {
    height: 0.48rem;
    line-height: 0.48rem;
    padding-left: 0.16rem;
    @include borderSolid(1px, "op2MainColor");
    @include fontColor("mainColor");
    font-size: 0.16rem;
    > img {
      width: 0.2rem;
      height: 0.2rem;
      margin-right: 0.1rem;
      vertical-align: text-bottom;
    }
    .refresh_btn {
      width: 0.18rem;
      height: 0.18rem;
      margin-left: 0.1rem;
      margin-bottom: 0.02rem;
      cursor: pointer;
    }
  }
  &-content {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    padding: 0.16rem 0.16rem 0.24rem 0.16rem;
    @include borderSolid(1px, "op2MainColor");
    border-top: none;
    .content-item {
      width: 50%;
      margin-top: 0.05rem;
      font-size: 0.14rem;
      color: rgba(255, 255, 255, 0.6);
      display: flex;
      span {
        display: flex;
        align-items: center;
      }
      .value {
        width: 75%;
        display: flex;
        align-items: center;
      }
      .operate {
        display: flex;
        align-items: center;
        /deep/ .el-input {
          .el-input__inner {
            @include borderSolid(1px, "op6MainColor");
            color: #fff;
          }
        }
      }
    }
  }
}
.el-button {
  width: 0.68rem;
  height: 0.28rem;
  background: none;
  padding: 0;
  margin-left: 0.16rem;
  font-size: 0.14rem;
  @include fontColor("mainColor");
  @include borderSolid(1px, "op2MainColor");
}
</style>
<style>
.el-message {
  z-index: 2030 !important;
}
</style>