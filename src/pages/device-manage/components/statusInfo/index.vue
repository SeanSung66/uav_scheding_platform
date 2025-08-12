<template>
  <div class="status-info">
    <div class="info-item">
      <div class="left">
        <label class="left-title">大疆帐号登录状态</label>
        <div class="left-status">{{djiLoginStatus}}</div>
      </div>
      <div class="right">
        <div
          class="right-get"
          @click="handleGetDjiLoginStatus"
        >
          <i :class="[isGetDjiLoginLoading ? 'el-icon-loading' : 'el-icon-download']"></i>
          <span>获取</span>
        </div>
        <div class="right-set">
          <el-button
            size="mini"
            @click="handleDjiLogin"
          >登录帐号</el-button>
        </div>
      </div>
    </div>

    <div class="info-item">
      <div class="left">
        <label class="left-title">低电量智能返航</label>
        <el-switch
          :value="lowBatteryBackSwitch"
          active-color="#13ce66"
          inactive-color="#ff4949"
          @change="handleLowBatterySwitch"
        ></el-switch>
      </div>
    </div>

    <div class="info-item">
      <div
        class="left"
        style="width: 1.92rem;"
      >
        <label class="left-title">RTK开关</label>
        <div class="left-status">{{rtkStatus}}</div>
      </div>
      <div class="right">
        <div
          class="right-get"
          @click="handleGetRtkStatus"
        >
          <i :class="[isGetRtkStatusLoading ? 'el-icon-loading' : 'el-icon-download']"></i>
          <span>获取</span>
        </div>
        <div class="right-set">
          <el-button
            size="mini"
            @click="handleOpenRtk"
          >打开RTK</el-button>
          <el-button
            size="mini"
            @click="handleCloseRtk"
          >关闭RTK</el-button>
          <el-button
            size="mini"
            @click="handleRtkDesc"
          >查看详情</el-button>
        </div>
      </div>
    </div>

    <div class="info-item">
      <div class="left">
        <label class="left-title">RTK过期时间</label>
        <el-date-picker
          style="width: 100%;"
          v-model="rtkExTime"
          value-format="yyyy-MM-dd"
          type="date"
          placeholder="选择日期"
        ></el-date-picker>
      </div>
      <div class="right">
        <div class="right-set">
          <el-button
            size="mini"
            @click="handleSetRtkExTime"
          >设置</el-button>
        </div>
      </div>
    </div>

    <div class="info-item">
      <div class="left">
        <label class="left-title">最大飞行高度（米）</label>
        <el-input v-model="maxFlyAlt"></el-input>
      </div>
      <div class="right">
        <div
          class="right-get"
          @click="handleGetMaxFlyAlt"
        >
          <i :class="[isGetMaxFlyAltLoading ? 'el-icon-loading' : 'el-icon-download']"></i>
          <span>获取</span>
        </div>
        <div class="right-set">
          <el-button
            size="mini"
            @click="handleSetMaxFlyAlt"
          >设置</el-button>
        </div>
      </div>
    </div>

    <div class="info-item">
      <div class="left">
        <label class="left-title">最远飞行距离（米）</label>
        <el-input v-model="maxFlyDis"></el-input>
      </div>
      <div class="right">
        <div
          class="right-get"
          @click="handleGetMaxFlyDis"
        >
          <i :class="[isGetMaxFlyDisLoading ? 'el-icon-loading' : 'el-icon-download']"></i>
          <span>获取</span>
        </div>
        <div class="right-set">
          <el-button
            size="mini"
            @click="handleSetMaxFlyDis"
          >设置</el-button>
        </div>
      </div>
    </div>

    <div class="info-item">
      <div class="left">
        <label class="left-title">大疆默认返航高度（米）</label>
        <el-input v-model="djiRthAlt"></el-input>
      </div>
      <div class="right">
        <div
          class="right-get"
          @click="handleGetDjiRthAlt"
        >
          <i :class="[isGetDjiRthAltLoading ? 'el-icon-loading' : 'el-icon-download']"></i>
          <span>获取</span>
        </div>
        <div class="right-set">
          <el-button
            size="mini"
            @click="handleSetDjiRthAlt"
          >设置</el-button>
        </div>
      </div>
    </div>

    <div class="info-item">
      <div class="left">
        <label class="left-title">无人机失控行为</label>
        <el-select
          v-model="runawayActionValue"
          style="width: 100%;"
        >
          <el-option
            v-for="item in runawayActionOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </div>
      <div class="right">
        <div
          class="right-get"
          @click="handleGetDroneRunawayAction"
        >
          <i :class="[isGetDroneRunawayActionLoading ? 'el-icon-loading' : 'el-icon-download']"></i>
          <span>获取</span>
        </div>
        <div class="right-set">
          <el-button
            size="mini"
            @click="handleSetDroneRunawayAction"
          >设置</el-button>
        </div>
      </div>
    </div>

    <div
      v-if="nestType === 2"
      class="info-item"
    >
      <div class="left">
        <label class="left-title">拍照/录像源类型</label>
        <el-select
          v-model="photoType"
          multiple
          style="width: 100%;"
        >
          <el-option
            v-for="item in photoTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </div>
      <div class="right">
        <div class="right-set">
          <el-button
            size="mini"
            @click="handleSetPhotoTypeOptions"
          >设置</el-button>
        </div>
      </div>
    </div>

    <div
      v-if="nestType === 5"
      class="info-item"
    >
      <div class="left">
        <label class="left-title">低电量智能关机电量设置</label>
        <el-input v-model="lowBatteryAutoClose"></el-input>
      </div>
      <div class="right">
        <div
          class="right-get"
          @click="handleGetLowBatteryAutoClose"
        >
          <i :class="[isGetLowBatteryAutoCloseLoadingLoading ? 'el-icon-loading' : 'el-icon-download']"></i>
          <span>获取</span>
        </div>
        <div class="right-set">
          <el-button
            size="mini"
            @click="handleSetLowBatteryAutoClose"
          >设置</el-button>
        </div>
      </div>
    </div>

    <div
      v-if="nestType === 5"
      class="info-item"
    >
      <div class="left">
        <label class="left-title">低电量智能关机开关</label>
        <el-switch
          v-model="enableShutdown"
          active-color="#13ce66"
          inactive-color="#ff4949"
          @change="handleSetLowBatteryAutoClose"
        ></el-switch>
      </div>
    </div>

    <div
      v-if="nestType === 5"
      class="info-item"
    >
      <div class="left">
        <label class="left-title">备降点状态</label>
        <div class="left-status">{{backLandPointStatus}}</div>
      </div>
      <div class="right">
        <div
          class="right-get"
          @click="handleGetBackLandPointStatus"
        >
          <i :class="[isBackLandPointStatusLoading ? 'el-icon-loading' : 'el-icon-download']"></i>
          <span>获取</span>
        </div>
      </div>
    </div>

    <BackLandPoint
      v-if="activeName == 1 && (nestType == 1 || nestType == 5)"
      :nestId="nestId"
      :nestUuid="nestUuid"
    ></BackLandPoint>
    <el-dialog
      title="大疆账号登录(登录时间可能较长)"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :visible.sync="dialogFormVisible"
    >
      <el-form
        ref="djiForm"
        :model="djiAccount"
        :rules="rules"
      >
        <el-form-item
          label="账号"
          prop="account"
        >
          <el-input
            v-model="djiAccount.account"
            autocomplete="off"
          ></el-input>
        </el-form-item>
        <el-form-item
          label="密码"
          prop="password"
        >
          <el-input
            v-model="djiAccount.password"
            autocomplete="off"
          ></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogFormVisible = false">取 消</el-button>
          <el-button
            type="primary"
            @click="handleSubmit"
          >确 定</el-button>
        </span>
      </template>
    </el-dialog>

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
import BackLandPoint from "./components/backLandPoint";
export default {
  props: {
    nestId: {
      type: Number
    },
    nestUuid: {
      type: String
    },
    nestType: {
      type: Number
    },
    activeName: {
      type: String
    }
  },
  watch: {
    nestId(nextValue, prevValue) {
      if (nextValue !== prevValue) {
        this.djiLoginStatus = "未登录";
        this.backLandPointStatus = "未知";
        this.djiAccount = {
          account: "",
          password: ""
        };
        this.rtkStatus = "未知";
        this.RTKForm = {
          account: "",
          password: "",
          type: ""
        };
        this.rtkExTime = "";
        this.maxFlyAlt = "";
        this.maxFlyDis = "";
        this.djiRthAlt = "";
        this.runawayActionValue = "";
        this.formInline = {
          lat: "",
          lng: "",
          alt: ""
        };
        this.photoType = [];
        this.lowBatteryAutoClose = "";
        this.threshold = 0;
        this.enableShutdown = false;
      }
    }
  },
  data() {
    return {
      djiLoginStatus: "未登录",
      isGetDjiLoginLoading: false,
      isGetRtkStatusLoading: false,
      isGetMaxFlyAltLoading: false,
      isGetMaxFlyDisLoading: false,
      isGetDjiRthAltLoading: false,
      isGetLowBatteryAutoCloseLoading: false,
      isGetDroneRunawayActionLoading: false,
      isBackLandPointStatusLoading: false,
      dialogFormVisible: false,
      backLandPointStatus: "未知",
      djiAccount: {
        account: "",
        password: ""
      },
      rules: {
        account: [
          { required: true, message: "请输入大疆帐号", trigger: "blur" }
        ],
        password: [
          { required: true, message: "请输入大疆密码", trigger: "blur" }
        ]
      },
      lowBatteryBackSwitch: false,
      rtkStatus: "未知",
      isShowRTKDetail: false,
      RTKForm: {
        account: "",
        password: "",
        type: ""
      },
      rtkExTime: "",
      maxFlyAlt: "",
      maxFlyDis: "",
      djiRthAlt: "",
      runawayActionOptions: [
        {
          value: "HOVER",
          label: "悬停"
        },
        {
          value: "LANDING",
          label: "着陆"
        },
        {
          value: "GO_HOME",
          label: "返航"
        }
      ],
      runawayActionValue: "",
      formInline: {
        lat: "",
        lng: "",
        alt: ""
      },
      tableData: [],
      photoType: [],
      photoTypeOptions: [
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
      ],
      lowBatteryAutoClose: "",
      threshold: 0,
      enableShutdown: false
    };
  },
  methods: {
    async handleGetDjiLoginStatus() {
      this.isGetDjiLoginLoading = true;
      const { code, param, msg } = await this.$get(
        `nest/get/dji/login/status/${this.nestId}`
      );

      this.isGetDjiLoginLoading = false;

      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.djiLoginStatus = param.loginStatus ? "已登录" : "未登录";
    },
    handleDjiLogin() {
      this.dialogFormVisible = true;
    },
    handleSubmit() {
      this.$refs.djiForm.validate(async valid => {
        if (valid) {
          const loading = this.$loading({
            lock: true,
            text: "账号登录中...",
            background: "rgba(5, 29, 40, .8)"
          });
          const { code, msg } = await this.$post("/nest/login/dji/account", {
            username: this.djiAccount.account,
            password: this.djiAccount.password,
            nestId: this.nestId
          });

          loading.close();

          if (code !== 20000) {
            return this.$message.error(msg);
          }

          this.$message.success(msg);
          this.dialogFormVisible = false;
          this.djiForm.account = "";
          this.djiForm.password = "";
          this.handleGetDjiLoginStatus();
        }
      });
    },
    async handleLowBatterySwitch(value) {
      const { code, msg } = await this.$post(
        `/aircraft/set/low/battery/intelligent/gohome/${this.nestId}/${value}`
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.lowBatteryBackSwitch = value;
      this.$message.success(msg);
    },
    async handleGetRtkStatus() {
      this.isGetRtkStatusLoading = true;
      const { code, param, msg } = await this.$get(
        `/rtk/getRtkIsEnable?nestId=${this.nestId}`
      );
      this.isGetRtkStatusLoading = false;
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.rtkStatus = param.isEnable ? "打开" : "关闭";
    },
    async handleOpenRtk() {
      const { code, msg } = await this.$get(
        `/rtk/openRtk?nestId=${this.nestId}`
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.$message.success(msg);
      this.rtkStatus = "打开";
    },
    async handleCloseRtk() {
      const { code, msg } = await this.$get(
        `/rtk/closeRtk?nestId=${this.nestId}`
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.rtkStatus = "关闭";
      this.$message.success(msg);
    },
    handleRtkDesc() {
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
    async handleSetRtkExTime() {
      const { code, msg } = await this.$get(
        `rtk/setExpireTime?nestId=${this.nestId}&expireTime=${this.rtkExTime}`
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }
      this.$message.success(msg);
    },
    async handleGetMaxFlyAlt() {
      this.isGetMaxFlyAltLoading = true;
      const { code, param, msg } = await this.$get(
        `/aircraft/get/air/fly/alt/${this.nestId}`
      );
      this.isGetMaxFlyAltLoading = false;
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.maxFlyAlt = param.maxFlyAlt;
    },
    async handleSetMaxFlyAlt() {
      const { code, msg } = await this.$post(
        `aircraft/set/air/max/fly/alt/${this.maxFlyAlt}/${this.nestId}`
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.$message.success(msg);
    },
    async handleGetMaxFlyDis() {
      this.isGetMaxFlyDisLoading = true;
      const { code, param, msg } = await this.$get(
        `/aircraft/get/max/far/distance/radius?nestId=${this.nestId}`
      );

      this.isGetMaxFlyDisLoading = false;
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.maxFlyDis = param.radius;
    },
    async handleSetMaxFlyDis() {
      const { code, msg } = await this.$get(
        `/aircraft/set/max/far/distance/radius?nestId=${this.nestId}&radius=${this.maxFlyDis}`
      );

      if (code !== 20000) {
        return this.$message.error(msg);
      }
      this.$message.success(msg);
    },
    async handleGetDjiRthAlt() {
      this.isGetDjiRthAltLoading = true;
      const { code, param, msg } = await this.$get(
        `/aircraft/get/rth/alt/${this.nestId}`
      );

      this.isGetDjiRthAltLoading = false;
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.djiRthAlt = param.rthAlt;
    },
    async handleSetDjiRthAlt() {
      const { code, msg } = await this.$post(
        `/aircraft/set/rth/alt/${this.nestId}/${this.djiRthAlt}`
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.$message.success(msg);
    },
    async handleGetDroneRunawayAction() {
      this.isGetDroneRunawayActionLoading = true;
      const { code, param, msg } = await this.$get(
        `/crest/get/behavior?nestId=${this.nestId}`
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.isGetDroneRunawayActionLoading = false;
      this.runawayActionValue = param.behavior;
    },
    async handleSetDroneRunawayAction() {
      const { code, msg } = await this.$get(
        `/crest/set/behavior?nestId=${this.nestId}&behavior=${this.runawayActionValue}`
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.$message.success(msg);
    },
    async handleGetBackLandPoint() {
      const { code, msg, param } = await this.$get(
        `/nest/get/nest/default/back/land/point/${this.nestId}`
      );
      if (code !== 20000) {
        return this.$message.error(`${msg || "获取CPS备降点备降信息失败"}`);
      }
      this.formInline = {
        lng: param.backLandPointLng,
        lat: param.backLandPointLat,
        alt: param.goToBackLandPointAlt
      };
    },
    async handleSetPhotoTypeOptions() {
      const { code, msg } = await this.$post(
        "/aircraft/h20/select/photo/video/source",
        {
          nestId: this.nestId,
          formats: this.photoType
        }
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.$message.success(msg);
    },
    async handleGetLowBatteryAutoClose() {
      this.isGetLowBatteryAutoCloseLoading = true;
      const { code, param, msg } = await this.$get(
        `/aircraft/get/low/battery/intelligent/shutdown/${this.nestId}`
      );
      this.isGetLowBatteryAutoCloseLoading = false;
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.lowBatteryAutoClose = param.threshold;
      this.enableShutdown = param.enable;
      this.$message.success(msg);
    },
    async handleSetLowBatteryAutoClose() {
      const { code, msg } = await this.$post(
        "aircraft/set/low/battery/intelligent/shutdown",
        {
          nestId: this.nestId,
          enable: this.enableShutdown,
          threshold: Number(this.threshold)
        }
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.$message.success(msg);
    },
    async handleGetBackLandPointStatus() {
      this.isBackLandPointStatusLoading = true;
      const { code, param, msg } = await this.$get(
        `/nest/get/back/land/point/fun/${this.nestId}`
      );
      this.isBackLandPointStatusLoading = false;
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.backLandPointStatus = param.enable ? "打开" : "关闭";
    }
  },
  components: {
    BackLandPoint
  }
};
</script>

<style lang="scss" scoped>
.status-info {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  width: 10.72rem;
  margin: 0.3rem 0.24rem;
  font-size: 0.14rem;
  .info-item {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    width: 4.92rem;
    margin-bottom: 0.375rem;
    .left {
      width: 3.68rem;
      &-title {
        display: inline-block;
        width: 100%;
        margin-bottom: 0.06rem;
      }
      &-status {
        height: 0.4rem;
        line-height: 0.4rem;
        padding: 0 0.15rem;
        border-radius: 0.04rem;
        border: 1px solid #c0c4cc;
      }
    }
    .right {
      text-align: center;
    }
  }

  .info-point {
    width: 100%;
    .title {
      display: flex;
      justify-content: space-between;
    }
    .table {
      margin-top: 0.06rem;
      padding: 0.16rem;
      border: 1px solid #c0c4cc;
      border-radius: 0.02rem;
    }
  }

  .right-get {
    text-align: center;
    margin-inline-start: auto;
    width: 0.88rem;
    margin-bottom: 0.06rem;
    cursor: pointer;
    i {
      margin-right: 0.1rem;
    }
  }

  .dialog-footer {
    .el-button:nth-child(2) {
      @include fontColor("mainColor");
      @include borderColor("op2MainColor");
    }
  }

  /deep/.el-input__inner {
    color: #fff;
  }

  .el-button {
    width: 0.88rem;
    height: 0.36rem;
    color: #fff;
    font-size: 0.14rem;
    background: transparent;
  }

  /deep/.el-form-item__label {
    color: #fff;
  }

  /deep/.el-form-item {
    margin-right: 0.16rem;
  }

  /deep/.el-table {
    color: rgba(255, 255, 255, 0.8);
    background-color: transparent;
    thead {
      color: rgba(255, 255, 255, 0.8);
      @include backgroundColor("op1MainColor");
      th,
      tr {
        @include backgroundColor("op1MainColor");
      }
    }
    tbody {
      th,
      tr {
        background-color: transparent;
      }
      .el-table__row {
        &:hover {
          > td {
            background: transparent;
          }
        }
      }
    }
  }

  /deep/.el-table--border,
  .el-table--group {
    @include borderSolid(1px, "op1MainColor");
    border-bottom: none;
  }
  /deep/.el-table--border {
    td,
    th {
      @include borderSolidRight(1px, "op1MainColor");
      @include borderSolidBottom(1px, "op1MainColor");
    }
    &::after,
    &::before {
      background-color: transparent;
    }
  }

  /deep/.el-table__empty-block {
    @include borderSolidBottom(1px, "op1MainColor");
  }
}
</style>