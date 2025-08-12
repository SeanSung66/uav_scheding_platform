<template>
  <div class="authority-manage">
    <div class="authority-role-list">
      <div class="authority-role-list-header">
        角色列表
        <!-- <span class="authority-add-role-icon" @click="handleAddRole"></span> -->
      </div>
      <ul class="role-list">
        <li
          class="role-item"
          v-for="(item, i) of roleList"
          :key="i"
          :class="{ active: isActive === i }"
          @click="handleSelectRole(item, i)"
        >{{item.name}}</li>
      </ul>
    </div>
    <div class="authority-role-manage">
      <div class="role-manage-title">权限</div>
      <div class="role-manage-content">
        <div class="role-manage-header">
          <h3 class="role-manage-content-title">{{role}}</h3>
          <span>{{roleDesc}}</span>
        </div>
        <!-- <div class="role-manage-content-checkbox">
          <el-checkbox-group v-model="checkedCities" @change="handleCheckedCitiesChange">
            <el-checkbox v-for="city in cities" :label="city" :key="city">{{city}}</el-checkbox>
          </el-checkbox-group>
        </div>
        <el-button size="small">保存</el-button>-->
      </div>
    </div>
    <!-- <el-dialog title="添加角色" :visible.sync="isShowModalInput" width="30%" :modal="false">
      <ModalInput
        headerTitle="角色名称"
        contentTitle="角色描述"
        url="/sysUser/addSysRole"
        successMessage="添加角色成功!"
        failMessage="添加角色失败请重试!"
        :modalName="modalName"
        :modalDesc="modalDesc"
        :isShowModalInput="isShowModalInput"
        @hide-modal-input="handleHideModalInput"
      />
    </el-dialog>-->
  </div>
</template>
<script>
import ModalInput from "../common/modal-input";

const config = {
  "Content-Type": "	application/json",
};
const cityOptions = ["上海", "北京", "广州", "深圳"];
export default {
  name: "authority-manage",
  components: {
    ModalInput,
  },
  data() {
    return {
      isActive: 0,
      isShowModalInput: false,
      modalName: "",
      modalDesc: "",
      checkedCities: ["上海", "北京"],
      roleList: [],
      role: "",
      roleDesc: "",
      cities: cityOptions,
    };
  },
  created() {
    this.$post("/sysRole/listSysRoleBy", {}, config)
      .then(async (res) => {
        if (res.code === 20000) {
          this.roleList = res.param.sysRoleEntityIPage.records;
          await this.getRoleDesc({
            id: res.param.sysRoleEntityIPage.records[0].id,
          });
        } else {
          this.$message.error(res.msg);
        }
      })
      .catch((e) => {
        this.$message.error("获取角色列表错误!");
      });
  },
  methods: {
    handleAddRole() {
      this.isShowModalInput = true;
    },
    async handleSelectRole(item, i) {
      this.isActive = i;
      await this.getRoleDesc({ id: item.id });
    },
    handleCheckAllChange(val) {
      this.checkedCities = val ? cityOptions : [];
      this.isIndeterminate = false;
    },
    handleCheckedCitiesChange(value) {
      let checkedCount = value.length;
      this.checkAll = checkedCount === this.cities.length;
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < this.cities.length;
    },
    handleHideModalInput(flag) {
      this.isShowModalInput = flag;
    },
    async getRoleDesc({ id }) {
      const loading = this.$loading({
        lock: true,
        background: "rgba(5, 29, 40, .8)",
      });
      try {
        const res = await this.$post(
          "/sysRole/getSysRole",
          {
            id,
          },
          config
        );
        if (res.code === 20000) {
          loading.close();
          this.role = res.param.sysRoleEntityId.name;
          this.roleDesc = res.param.sysRoleEntityId.description;
        } else {
          loading.close();
          this.$message.error(res.msg);
        }
      } catch (e) {
        loading.close();
        this.$message.error("获取角色详情错误！请重试");
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.authority-manage {
  display: flex;
  font-size: 0.14rem;
  color: rgba(255, 255, 255, 0.8);
  .authority-role-list {
    width: 2.4rem;
    height: 100vh;
    @include borderSolidRight(1px, "op2MainColor");
    .authority-role-list-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 0.4rem;
      line-height: 0.4rem;
      @include borderSolidBottom(1px, "op2MainColor");
      padding: 0 0.12rem 0 0.16rem;
      .authority-add-role-icon {
        position: relative;
        width: 0.16rem;
        height: 0.16rem;
        @include borderSolid(1px, "mainColor");
        border-radius: 2px;
        cursor: pointer;
        &::after,
        &::before {
          content: " ";
          @include backgroundColor("mainColor");
          display: block;
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          margin: auto;
        }
        &::after {
          height: 8px;
          width: 2px;
        }
        &::before {
          height: 2px;
          width: 8px;
        }
      }
    }
    .role-list {
      .role-item {
        height: 0.4rem;
        line-height: 0.4rem;
        padding-left: 0.16rem;
        @include borderSolidBottom(1px, "op2MainColor");
        color: #fff;
      }
      .active {
        @include backgroundColor("op2MainColor");
      }
    }
  }
  .authority-role-manage {
    width: 100%;
    .role-manage-title {
      height: 0.4rem;
      line-height: 0.4rem;
      padding-left: 0.16rem;
      @include borderSolidBottom(1px, "op2MainColor");
    }
    .role-manage-content {
      padding: 0.2rem 0 0 0.16rem;
      .role-manage-header {
        .role-manage-content-title {
          margin-bottom: 0.08rem;
          font-size: 0.24rem;
          font-weight: 400;
          color: #fff;
          > span {
            color: rgba(255, 255, 255, 0.8);
          }
        }
      }
      .role-manage-content-checkbox {
        margin: 0.32rem 0;
      }
      .el-button {
        padding-left: 0.3rem;
        padding-right: 0.3rem;
        font-size: 0.14rem;
        color: #000;
        @include backgroundColor("mainColor");
      }
    }
  }

}
</style>