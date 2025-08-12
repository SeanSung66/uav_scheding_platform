<template>
  <div class="modal-account">
    <div class="modal-input-header">
      <div class="modal-input-title">
        <span class="modal-input-must-icon">*</span>
        <span>账号名</span>
      </div>
      <div class="modal-input-box">
        <el-input
          placeholder="请输入账号名"
          v-model="account"
          @input="inputAccount"
        ></el-input>
        <span style="color: rgba(239, 33, 0, 1)" v-if="isShowErrorName"
          >请输入账号名</span
        >
      </div>
      <div class="modal-input-title">
        <span class="modal-input-must-icon">*</span>
        <span>手机</span>
      </div>
      <div class="modal-input-box">
        <el-input
          placeholder="请输入手机号码"
          v-model="phone"
          @input="inputPhone"
        ></el-input>
        <span style="color: rgba(239, 33, 0, 1)" v-if="isShowErrorPhone"
          >请输入手机号码</span
        >
      </div>
      <div class="modal-input-title">
        <span class="modal-input-must-icon">*</span>
        <span>角色</span>
      </div>
      <div class="modal-input-box">
        <el-select
          v-model="roleValue"
          placeholder="请选择角色"
          @change="handleRoleChange"
          @focus="handleRoleFocus"
        >
          <el-option
            v-for="item in roleOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          ></el-option>
        </el-select>
        <span style="color: rgba(239, 33, 0, 1)" v-if="isShowErrorRole"
          >请选择角色</span
        >
      </div>
      <!-- <div class="modal-input-title" v-if="roleValue == 3 || roleValue == '普通用户'">
        <span class="modal-input-must-icon">*</span>
        <span>机巢控制</span>
      </div> -->
      <!-- <div class="modal-input-box" v-if="roleValue == 3 || roleValue == '普通用户'">
        <el-radio-group style="margin:.1rem" v-model="isOperation">
          <el-radio :label="1">是</el-radio>
          <el-radio :label="0">否</el-radio>
        </el-radio-group>
      </div> -->
      <div class="modal-input-title">
        <span class="modal-input-must-icon">*</span>
        <span>单位</span>
      </div>
      <div class="modal-input-box">
        <el-select
          v-model="unitValue"
          placeholder="请选择单位"
          filterable
          @change="handleUnitChange"
          @focus="handleUnitFocus"
        >
          <el-option
            v-for="item in unitOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          ></el-option>
        </el-select>
        <span style="color: rgba(239, 33, 0, 1)" v-if="isShowErrorUnit"
          >请选择单位</span
        >
      </div>

      <!-- <div class="modal-input-title">
        <span class="modal-input-must-icon">*</span>
        <span>类型</span>
      </div>
      <div class="modal-input-box">
        <el-checkbox-group v-model="checkedStation">
          <el-checkbox
            v-for="station in stations"
            :label="station"
            :key="station"
            >{{ station }}</el-checkbox
          >
        </el-checkbox-group>
        <span style="color: rgba(239, 33, 0, 1)" v-if="isShowErrorStation"
          >请选择类型</span
        >
      </div> -->
    </div>
    <div class="modal-input-content">
      <!-- <div v-if="checkedStation.length === 2 || checkedStation[0] === '基站'"> -->
      <!-- <div class="modal-input-title">
       
        <span>基站</span>
      </div> -->
      <!-- <div class="tree-nest-content">
        <el-tree
          ref="tree"
          node-key="id"
          default-expand-all
          :show-checkbox="showCheckbox"
          :default-checked-keys="treeDefaultsCheckedKeys"
          :data="treeData"
          @check="handleCheck"
        ></el-tree>
      </div> -->
      <!-- <span style="color: rgba(239, 33, 0, 1)" v-if="isShowErrorNest"
        >请选择基站</span
      > -->
      <!-- </div> -->

      <!-- <div
        v-if="checkedStation.length === 2 || checkedStation[0] === '移动终端'"
      >
        <div class="modal-input-title">
          <span class="modal-input-must-icon">*</span>
          <span>移动终端</span>
        </div>
        <div class="tree-nest-content">
          <el-tree
            ref="mobileTree"
            node-key="id"
            default-expand-all
            show-checkbox
            :data="treeDataMobileStation"
            @check="handleMobileStationCheck"
          ></el-tree>
        </div>
        <span style="color: rgba(239, 33, 0, 1)" v-if="isShowErrorMobileStation"
          >请选择移动终端</span
        >
      </div> -->
    </div>

    <div class="dialog-btn">
      <el-button size="mini" @click="resetDialog">重置</el-button>
      <el-button
        size="mini"
        @click="saveDialog"
        >保存</el-button
      >
    </div>
  </div>
</template>

<script>
const config = {
  "Content-type": "application/json",
};

export default {
  props: {
    id: Number,
    url: String,
    successText: String,
    errorText: String,
    editAccountInfo: Object,
    isShowAccountModal: Boolean,
  },
  data() {
    return {
      account: "",
      phone: "",
      checkedStation: ["基站"],
      stations: ["基站", "移动终端"],
      treeData: [],
      filterTreeData: [],
      treeDataMobileStation: [],
      count: 1,
      roleValue: "",
      roleOptions: [],
      roleLoading: false,
      unitValue: "",
      unitId: "",
      unitOptions: [],
      showCheckbox: true,
      unitLoading: false,
      treeNestListKeys: [],
      treeMobileStationListKeys: [],
      treeDefaultsCheckedKeys: [],
      isShowErrorName: false,
      isShowErrorPhone: false,
      isShowErrorRole: false,
      isShowErrorNest: false,
      isShowErrorUnit: false,
      isShowErrorStation: false,
      isShowErrorMobileStation: false,
      isOperation:1
    };
  },
  watch: {
    roleValue: {
      handler(nextValue) {
        this.handleTreeDefaultsCheckedKeys(nextValue);
      },
    },
    unitValue: {
      handler(nextValue) {
        if (!nextValue) {
          this.$post("/region/listNestByRegion", {}, config).then((res) => {
            if (res.code === 20000) {
              this.treeData = res.param.regionEntityList.map((item) => {
                return {
                  ...item,
                  label: item.name,
                  children: item.nestEntityList.map((childItem) => ({
                    ...childItem,
                    label: childItem.name,
                  })),
                };
              });
              this.filterTreeData = this.treeData;
              if (this.isShowAccountModal) {
                this.treeData = this.filterTreeData.filter(
                  (item) => item.id === this.unitId
                );
              }
            }
          });
        } else {
          this.unitId =
            typeof nextValue === "string"
              ? this.editAccountInfo.sysUserEntity.unitId
              : nextValue;
          this.treeData = this.filterTreeData.filter(
            (item) => item.id === this.unitId
          );
          this.handleTreeDefaultsCheckedKeys(this.roleValue);
        }
      },
      immediate: true,
    },
    isShowAccountModal: {
      handler(newFlag, oldFlag) {
        if (!newFlag) {
          this.$nextTick(() => {
            this.resetModalInput();
          });
        }
        if (
          this.editAccountInfo &&
          Object.keys(this.editAccountInfo).length &&
          newFlag
        ) {
          this.account = this.editAccountInfo.sysUserEntity.account;
          this.phone = this.editAccountInfo.sysUserEntity.mobile;
          this.roleValue =
            this.editAccountInfo.sysUserEntity.roleNameList &&
            this.editAccountInfo.sysUserEntity.roleNameList.length
              ? this.editAccountInfo.sysUserEntity.roleNameList[0]
              : "";
          this.isOperation = this.editAccountInfo.sysUserEntity.isOperation ? 1 : 0
          this.unitValue = this.editAccountInfo.sysUserEntity.unitName || "";
          // isIncharge
          let checkedKeys = [];
          const regionEntityListHasChildren = this.editAccountInfo.regionEntityList.filter(
            (item) => item.nestEntityList.length
          );
          regionEntityListHasChildren.forEach((item) => {
            item.nestEntityList.forEach((nestItem) => {
              if (nestItem.isIncharge) {
                checkedKeys.push(nestItem.id);
              }
            });
          });
          this.$nextTick(() => {
            if (this.roleValue === "管理员") {
              this.showCheckbox = false;
            }
            this.treeNestListKeys = checkedKeys;
            this.$refs.tree.setCheckedKeys(checkedKeys);
          });
        }
      },
      immediate: true,
    },
  },
  methods: {
    handleTreeDefaultsCheckedKeys(roleValue) {
      if (roleValue === 2 || roleValue === '管理员') {
        this.showCheckbox = false;
        // this.treeDefaultsCheckedKeys = this.filterTreeData
        //   .filter((item) => item.id === this.unitId)
        //   .map((item) => item.id);
        // this.treeNestListKeys = this.treeData[0].children.map(
        //   (item) => item.id
        // );
      } else {
        this.showCheckbox = true;
        this.treeNestListKeys = [];
        this.treeDefaultsCheckedKeys = [];
        this.$refs.tree.setCheckedKeys([]);
      }
    },
    handleRoleChange(value) {
      this.roleValue = value;
      if (this.roleValue) {
        this.isShowErrorRole = false;
      }
    },
    async handleRoleFocus() {
      if (this.roleOptions.length) return;
      this.roleLoading = true;
      try {
        const res = await this.$post("/sysRole/listSysRoleBy", {}, config);
        if (res.code === 20000) {
          this.roleLoading = false;
          this.roleOptions = res.param.sysRoleEntityIPage.records;
        } else {
          this.$message.error(res.msg);
        }
      } catch (e) {
        this.roleLoading = false;
        this.$message.error("获取角色列表错误");
      }
    },
    handleUnitChange(value) {
      this.UnitValue = value;
      if (this.UnitValue) {
        this.isShowErrorUnit = false;
      }
    },
    async handleUnitFocus() {
      if (this.unitOptions.length) return;
      this.unitLoading = true;
      try {
        const res = await this.$post("/sysUnit/listSysUnitBy", {
            pageSize: 999,
            pageNo: 1
          }, config);
        if (res.code === 20000) {
          this.unitLoading = false;
          this.unitOptions = res.param.sysUnitEntityIPage.records;
        } else {
          this.$message.error(res.msg);
        }
      } catch (e) {
        this.unitLoading = false;
        this.$message.error("获取单位列表错误");
      }
    },
    inputAccount(value) {
      this.account = value;
      if (this.account) {
        this.isShowErrorName = false;
      }
    },
    inputPhone(value) {
      this.phone = value;
      if (this.phone) {
        this.isShowErrorPhone = false;
      }
    },
    handleCheck(data, curTreeData) {
      this.treeNestListKeys = curTreeData.checkedNodes
        .filter((item) => !item.children)
        .map((item) => item.id);
    },

    resetDialog() {
      this.resetModalInput();
    },
    saveDialog() {
      if (!this.account) {
        this.isShowErrorName = true;
        return;
      }
      if (!this.phone) {
        this.isShowErrorPhone = true;
        return;
      }
      if (!this.roleValue) {
        this.isShowErrorRole = true;
        return;
      }

      if (!this.unitValue) {
        this.isShowErrorUnit = true;
        return;
      }
      const data = {
        id: this.id,
        name: this.account,
        account: this.account,
        mobile: this.phone,
        isOperation:this.isOperation,
        roleId:
          typeof this.roleValue === "number"
            ? this.roleValue
            : this.editAccountInfo.sysUserEntity.roleId,
        unitId:
          typeof this.unitValue === "number"
            ? this.unitValue
            : this.editAccountInfo.sysUserEntity.unitId,
        inchargeNestList: this.treeNestListKeys,
      };
      this.$post(this.url, data, config)
        .then((res) => {
          if (res.code === 20000) {
            this.account = "";
            this.phone = "";
            this.roleValue = "";
            this.unitValue = "";
            this.treeNestListKeys.length && this.$refs.tree.setCheckedKeys([]);
            this.$message.success(this.successText);
            this.$emit("hide-account-modal", false);
          } else {
            this.$message.error({
              message: res.msg,
              customClass: "message-zindex",
            });
          }
        })
        .catch((e) => {
          console.log(e);
          this.$message.error(this.errorText);
        });
    },
    resetModalInput() {
      this.account = "";
      this.phone = "";
      this.roleValue = "";
      this.unitValue = "";
      this.treeNestListKeys.length && this.$refs.tree.setCheckedKeys([]);
      this.isShowErrorName = false;
      this.isShowErrorPhone = false;
      this.isShowErrorRole = false;
      this.isShowErrorUnit = false;
      this.isShowErrorStation = false;
      this.isShowErrorMobileStation = false;
    },
    transformUnitNameList(info, unitId) {
      return info
        .filter((item) => item.unitId === unitId)
        .map((item) => ({ id: item.id, label: item.name }));
    },
  },
};
</script>

<style lang="scss">
.message-zindex {
  z-index: 8888 !important;
}

.modal-account {
  .modal-input-title {
    margin: 0.08rem 0;
    .modal-input-must-icon {
      color: rgba(239, 33, 0, 1);
    }
    span {
      color: rgba(255, 255, 255, 1);
    }
  }
  .modal-input-header {
    .modal-input-box {
      .el-input {
        background-color: #051d28;
        .el-input__inner {
          color: rgba(255, 255, 255, 1);
          @include borderSolid(1px, "op2MainColor");
          background-color: #051d28 !important;
        }
      }

      .el-select {
        width: 100%;
      }
    }
  }
  .modal-input-content {
    margin-top: 0.24rem;
    .modal-textarea-box {
      .el-textarea {
        background-color: #051d28;
        .el-textarea__inner {
          color: rgba(255, 255, 255, 1);
          @include borderSolid(1px, "op2MainColor");
          background-color: #051d28 !important;
        }
      }
    }
    .tree-nest-content {
      @include borderSolid(1px, "op2MainColor");
      .el-tree {
        background: transparent;
        color: rgba(255, 255, 255, 1);
        .el-tree-node:focus {
          > .el-tree-node__content {
            @include backgroundColor("op2MainColor");
          }
        }
        .el-tree-node__content {
          &:hover {
            @include backgroundColor("op2MainColor");
          }
        }

        .el-checkbox__inner {
          @include borderColor("op6MainColor");
          background-color: transparent;
        }

        .el-checkbox__input.is-checked .el-checkbox__inner,
        .el-checkbox__input.is-indeterminate .el-checkbox__inner {
          @include backgroundColor("mainColor");
          @include borderColor("op6MainColor");
          &::after {
            border-color: #000;
          }
        }

        .el-checkbox__input.is-indeterminate .el-checkbox__inner {
          &::before {
            background-color: #000;
          }
        }

        .el-checkbox__input.is-focus .el-checkbox__inner {
          @include borderColor("op6MainColor");
        }
      }
    }
  }
  .dialog-btn {
    margin-top: 0.24rem;
    text-align: right;
    .el-button {
      @include backgroundColor("mainColor"); 
      color: #000 !important;
      padding-left: 0.3rem;
      padding-right: 0.3rem;
    }
  }
}
</style>