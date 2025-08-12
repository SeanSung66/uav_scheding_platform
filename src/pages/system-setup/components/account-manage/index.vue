<template>
  <div class="accont-manage-container">
    <div class="accont-list">
      <div class="accont-search">
        <div class="accont-search-left">
          <el-select
            filterable
            v-model="unitValue"
            placeholder="请选择单位"
            :loading="unitLoading"
            @focus.stop="handleUnitFocus"
          >
            <el-option
              v-for="item in unitOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            ></el-option>
          </el-select>
          <el-input
            placeholder="请输入账号名"
            v-model="accountName"
          />
          <el-input
            placeholder="请输入手机"
            v-model="mobile"
          />
          <el-select
            v-model="roleValue"
            placeholder="请选择角色"
            :loading="roleLoading"
            @change="handleRoleChange"
            @focus.stop="handleRoleFocus"
          >
            <el-option
              v-for="item in roleOptions"
              :key="item.value"
              :label="item.name"
              :value="item.id"
            ></el-option>
          </el-select>
          <!-- <el-select
            filterable
            v-model="nestValue"
            placeholder="请选择基站"
            :loading="nestLoading"
            @change="handleNestChange"
            @focus.stop="handleNestFocus"
          >
            <el-option
              v-for="item in nestOptions"
              :key="item.uuid"
              :label="item.name"
              :value="item.id"
            ></el-option>
          </el-select> -->
          <el-select
            filterable
            v-model="statusValue"
            placeholder="请选择账号状态"
          >
            <el-option
              v-for="item in statusOptions"
              :key="item.key"
              :label="item.text"
              :value="item.key"
            ></el-option>
          </el-select>
          <div>
            <el-button size="small" class="serach" @click="search"
              >查询</el-button
            >
            <el-button size="small" @click="reset">重置</el-button>
          </div>

        </div>
        <div class="accont-manage-btn-container">
          <el-button
            size="small"
            @click="accountModal({ url: '/sysUser/addSysUser', successText: '添加账号成功！', errorText: '添加账号失败，请重试！', editAccountInfo: null })"
          >添加账号</el-button>
          <!-- <el-button size="small" class="delete" @click="deleteAccount">删除</el-button> -->
        </div>
      </div>
      <div>
        <div class="account-manage-table">
          <el-table
            :data="tableData"
            border
            v-loading="isLoading"
            element-loading-background="rgba(5, 29, 40, .8)"
            :span-method="objectSpanMethod"
          >
            <!-- <el-table-column type="selection" width="40"></el-table-column> -->
            <el-table-column prop="unitName" label="单位"></el-table-column>
            <el-table-column prop="account" label="账号名"></el-table-column>
            <el-table-column prop="mobile" label="手机"></el-table-column>
            <el-table-column prop="roleNameList" label="角色"></el-table-column>
            <!-- <el-table-column
              prop="nestNameList"
              label="机巢"
              show-overflow-tooltip
            ></el-table-column> -->
            <!-- <el-table-column prop="nestNameList" label="基站" show-overflow-tooltip></el-table-column> -->
            <el-table-column prop="status" label="账号状态">
              <template slot-scope="scope">
                <span
                  :style="{
                    color:
                      scope.row.status === 0 ? 'rgba(214, 4, 4, 0.8)' : null,
                  }"
                  >{{ scope.row.status === 0 ? "停用" : "正常" }}</span
                >
              </template>
            </el-table-column>
            <el-table-column label="操作" width="400">
              <template slot-scope="scope">
                <el-button
                  v-for="(item, i) of tableBtnList"
                  :key="i"
                  size="mini"
                  @click="
                    handleTableBtnList({
                      index: scope.$index,
                      curUser: scope.row,
                      ...item,
                    })
                  "
                  >{{
                    typeof item.text === "object"
                      ? item.text[scope.row.status]
                      : item.text
                  }}</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </div>
        <el-pagination
          layout="prev, pager, next"
          :page-size="pageSize"
          :total="total"
          :current-page="pageNo"
          :page-sizes="[100, 200, 300, 400]"
          @current-change="commonPageChange"
          @prev-click="commonPageChange"
          @next-click="commonPageChange"
        ></el-pagination>
      </div>
    </div>
    <el-dialog
      :title="isShowEditModal ? '编辑账号' : '添加账号'"
      :visible.sync="isShowAccountModal"
      width="30%"
      :close-on-click-modal='false'
      :modal="false"
    >
      <ModalAccount
        v-bind="accountSet"
        :isShowAccountModal="isShowAccountModal"
        :editAccountInfo="editAccountInfo"
        @hide-account-modal="hideAccountModal"
      />
    </el-dialog>
  </div>
</template>
<script>
import ModalAccount from "../common/modal-account";

const config = {
  "Content-type": "application/json",
};

// 后端 --> 0 未启用， 1 启用
const curUserStateMap = {
  text: {
    0: "启用",
    1: "停用",
  },
  url: {
    0: "/sysUser/enableSysUserStatus",
    1: "/sysUser/disableSysUserStatus",
  },
  successText: {
    0: "启用当前帐号成功！",
    1: "停用当前账号成功",
  },
  errorText: {
    0: "启用当前帐号失败！请重试！",
    1: "停用当前账号失败！请重试！",
  },
};

const tableBtnMap = [
  {
    text: curUserStateMap.text,
    url: curUserStateMap.url,
    successText: curUserStateMap.successText,
    errorText: curUserStateMap.errorText,
  },
  // {
  //   text: "重置密码",
  //   url: "/sysUser/resetSysUserPassword",
  //   successText: "重置密码当前账号成功！",
  //   errorText: "重置密码当前账号失败！请重试！",
  // },
  {
    text: "编辑",
    url: "/sysUser/updateSysUser",
    successText: "编辑当前账号成功！",
    errorText: "编辑当前账号失败！请重试！",
    isShowModal: true,
  },
  {
    text: "删除",
    url: "/sysUser/deleteSysUser",
    successText: "删除当前账号成功！",
    errorText: "删除当前账号失败！请重试！",
  },
  // {
  //   text: "获取token",
  //   url: "/sys/create/fix/token/login/free/url",
  //   successText: "获取token成功！",
  //   errorText: "获取token失败！请重试！",
  // },
];

export default {
  name: "account-manage",
  components: {
    ModalAccount,
  },
  data() {
    return {
      isLoading: false,
      tableData: [],
      total: 0,
      // pageSize: 10,
      pageNo: 1,
      tableBtnList: tableBtnMap,
      unitValue: "",  // 单位
      paramsUnitValue: "",
      accountName: "",  // 账号
      paramsAccountName: "",
      mobile: "",  // 手机
      paramsMobile: "",
      roleValue: "",  // 角色
      paramsRoleValue: "",
      nestValue: "",  // 基站
      paramsNestValue: "",
      statusValue: "",  // 状态
      paramsStatusValue: "",
      unitOptions: [],  // 单位列表
      nestOptions: [],  // 基站列表
      roleOptions: [],  // 角色列表
      statusOptions: [{
        key: 1,
        text: "正常"
      },{
        key: 0,
        text: "停用"
      }],  // 账号状态列表
      unitLoading: false,
      nestLoading: false,
      roleLoading: false,
      accountSet: {},
      editAccountInfo: {},
      isShowAccountModal: false,
      isShowEditModal: false,
    };
  },
  created() {
    this.commonGetListSysUser();
    this.indexInfoList = []  // 合并表格的index列表
  },
  computed: {
    pageSize() {
      return document.body.clientHeight > 969 ? 15 : 10;
    }
  },
  methods: {
    handleNestChange(value) {
      this.nestValue = value;
    },
    // inputAccountName(e) {
    //   this.accountName = e.target.value;
    // },
    handleRoleChange(value) {
      this.roleValue = value;
    },
    handleNestChange(value) {
      this.nestValue = value;
    },
    async handleUnitFocus() {
      // if (this.unitOptions.length) return;
      this.unitLoading = true;
      console.log(config);
      try {
        const res = await this.$post("/sysUnit/listSysUnitBy", {
          pageNo: 1,
          pageSize: 999
        }, config);
        this.unitLoading = false;
        if (res.code === 20000) {
          this.unitOptions = res.param.sysUnitEntityIPage.records;
        } else {
          this.$message.error(res.msg);
        }
      } catch (e) {
        this.nestLoading = false;
        this.$message.error("获取基站列表错误");
      }
    },
    async handleNestFocus() {
      if (this.nestOptions.length) return;
      this.nestLoading = true;
      try {
        const res = await this.$post("/nest/listNestBy", {}, config);
        this.nestLoading = false;
        if (res.code === 20000) {
          this.nestOptions = res.param.sysNestEntityIPage;
        } else {
          this.$message.error(res.msg);
        }
      } catch (e) {
        this.nestLoading = false;
        this.$message.error("获取基站列表错误");
      }
    },
    async handleRoleFocus() {
      if (this.roleOptions.length) return;
      this.roleLoading = true;
      try {
        const res = await this.$post("/sysRole/listSysRoleBy", {}, config);
        this.roleLoading = false;
        if (res.code === 20000) {
          this.roleOptions = res.param.sysRoleEntityIPage.records;
        } else {
          this.$message.error(res.msg);
        }
      } catch (e) {
        this.roleLoading = false;
        this.$message.error("获取角色列表错误");
      }
    },
    search() {
      this.pageNo = 1;
      this.paramsUnitValue = this.unitValue
      this.paramsAccountName = this.accountName
      this.paramsMobile = this.mobile
      this.paramsRoleValue = this.roleValue
      this.paramsNestValue = this.nestValue
      this.paramsStatusValue = this.statusValue
      this.commonGetListSysUser();
    },
    reset() {
      this.unitValue = "";
      this.paramsUnitValue = "";
      this.accountName = "";
      this.paramsAccountName = "";
      this.mobile = "";
      this.paramsMobile = "";
      this.roleValue = "";
      this.paramsRoleValue = "";
      this.nestValue = "";
      this.paramsNestValue = "";
      this.statusValue = "";
      this.paramsStatusValue = "";
      this.pageNo = 1;
      this.commonGetListSysUser();
    },
    accountModal({ editAccountInfo, ...info }) {
      this.editAccountInfo = editAccountInfo;
      this.accountSet = info;
      this.isShowAccountModal = true;
    },
    async handleTableBtnList({
      index,
      curUser,
      url,
      isShowModal,
      successText,
      errorText,
    }) {
      const { id, status } = curUser;
      const tempUrl = typeof url === "object" ? url[status] : url;
      const tempSuccessText =
        typeof successText === "object" ? successText[status] : successText;
      const tempErrorText =
        typeof errorText === "object" ? errorText[status] : errorText;

      if (isShowModal) {
        this.isShowEditModal = isShowModal;
        this.editAccountModal({ id, url, successText, errorText });
        return;
      }

      if (url === "/sysUser/deleteSysUser") {
        this.$confirm("此操作将永久删除该账号, 是否继续?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(async () => {
          try {
            const res = await this.$post(tempUrl, { id }, config);
            if (res.code === 20000) {
              this.$message.success(tempSuccessText);
              this.commonGetListSysUser();
            } else {
              this.$message.error(res.msg);
            }
          } catch (e) {
            this.$message.error(tempErrorText);
          }
        });
        return;
      } else if(url === "/sys/create/fix/token/login/free/url"){
        this.$get(`${url}/${id}`, ).then((res)=>{
          if (res.code == 20000) {
            this.$confirm(`<span id="token">${res.param.token}</span>`, 'token', {
              confirmButtonText: '复制',
              cancelButtonText: '关闭',
              dangerouslyUseHTMLString: true
            }).then(() => {
              let token = document.getElementById("token").innerText;
              let oInput = document.createElement('input');
              oInput.value = token;
              document.body.appendChild(oInput);
              oInput.select(); // 选择对象
              document.execCommand("copy"); // 执行浏览器复制命令
              oInput.style.display='none'
              this.$message({
                type: 'success',
                message: '复制成功'
              });
            }).catch(() => {
            });
          } else {
            
            this.$message({
              type: "error",
              message: res.msg,
            });
          }
        })
        return
      }

      try {
        const res = await this.$post(tempUrl, { id }, config);
        if (res.code === 20000) {
          this.$message.success(tempSuccessText);
          this.commonGetListSysUser();
        } else {
          this.$message.error(res.msg);
        }
      } catch (e) {
        this.$message.error(tempErrorText);
      }
    },
    editAccountModal(info) {
      this.$post("sysUser/getSysUser", { id: info.id }, config)
        .then((res) => {
          if (res.code === 20000) {
            this.accountModal({ ...info, editAccountInfo: res.param });
          } else {
            this.$message.error(res.msg);
          }
        })
        .catch((e) => {
          this.$message.error("查询用户详情错误，请重试！");
        });
    },
    hideAccountModal(flag) {
      this.isShowAccountModal = flag;
      this.commonGetListSysUser();
    },
    commonPageChange(curPageNo) {
      this.pageNo = curPageNo;
      this.commonGetListSysUser();
    },
    commonGetListSysUser() {
      this.isLoading = true;
      const data = {
        unitId: this.paramsUnitValue,
        account: this.paramsAccountName,
        mobile: this.paramsMobile,
        roleId: this.paramsRoleValue,
        nestId: this.paramsNestValue,
        status: this.paramsStatusValue,
        pageSize: this.pageSize,
        pageNo: this.pageNo,
      };
      this.$post("/sysUser/listSysUserBy", data, config)
        .then((res) => {
          this.isLoading = false;
          if (res.code === 20000) {
            this.total = res.param.sysUserDtoIPage.total;
            this.tableData = res.param.sysUserDtoIPage.records.map((item) => ({
              ...item,
              roleNameList: this.commonGetMapNameList(item.roleNameList),
              // roleNameList:item.name,
              // nestNameList: this.commonGetMapNameList(item.nestNameList),
            }));
            // this.tableData = this.tableData.sort(this.compare("unitId"))
            // 获取每个类目下的条数
            let arr = []
            this.tableData.forEach(ele => {
              let firstIndex = this.tableData.findIndex(item => {
                return item.unitId === ele.unitId   // 当单位相同的时候，返回第一个相同的Index 赋值给 firstIndex
              })
              if (arr.findIndex(item => { return item.firstIndex === firstIndex }) === -1) {
                arr.push({
                  length: this.tableData.filter(item => {
                    return item.unitId === ele.unitId    //利用数组的filter方法，过滤出相同单位的数组的长度。数组长度-即为跨多少行
                  }).length,
                  firstIndex: firstIndex    // firstIndex 返回的是第一个单位就满足的第一个Index,即为rowIndex开始于第几行。
                })
              }
            })
            this.indexInfoList = arr 
          } else {
            this.$message.error(res.msg);
          }
        })
        .catch((e) => {
          this.isLoading = false;
          this.$message.error("获取用户列表错误");
        });
    },
    // 表格合并行
    objectSpanMethod({ row, column, rowIndex, columnIndex }) {
      if (columnIndex === 0) {
        let index = this.indexInfoList.findIndex(item => {  //遍历数组
          return item.firstIndex === rowIndex
        })
        if (index > -1) {
          return {
            rowspan: this.indexInfoList[index].length,
            colspan: 1
          }
        } else {
          return {
            rowspan: 0,
            colspan: 0
          }
        }
      }
    },
    // 对比排序
    compare( propertyName) {
      return  function( object1,  object2) {
        let value1  = object1[propertyName];
        let value2  = object2[propertyName];
        if (value2  < value1) {
          return  1;
        }  else  if (value2  > value1) {
          return  - 1;
        }  else {
          return  0;
        }
      }
    },
    commonGetMapNameList(list) {
      return list && list.length > 1 ? list.join("、") : list;
    },
  },
};
</script>
<style lang="scss" scoped>
.accont-manage-container {
  height: 100%;
  display: flex;
  color: rgba(255, 255, 255, 0.8);
  .common-title {
    height: 0.4rem;
    display: flex;
    padding: 0 0.16rem;
    align-items: center;
    @include borderSolidBottom(1px, "op2MainColor");
    justify-content: space-between;
    @include backgroundColor("op04MainColor")
  }
  .accont-list {
    width: 100%;
    overflow: auto;
    .accont-search {
      display: flex;
      justify-content: space-between;
      margin-top: 0.16rem;
      .accont-search-left {
        display: flex;
        align-items: center;
        padding-left: .16rem;
      }
      .el-input {
        width: 2rem;
        margin: 0 0.16rem 0 0;
      }

      .el-select {
        margin-right: 0.16rem;
        width: 2rem;
      }

      .el-button {
        padding-left: 0.3rem;
        padding-right: 0.3rem;
        font-size: 0.14rem;
      }

      .serach {
        color: #000;
        @include backgroundColor("mainColor");
      }
    }
  }
  .accont-manage-btn-container {
    margin: 0.16rem;
    .delete {
      padding-right: 0.3rem;
      padding-left: 0.3rem;
    }
  }

  .account-manage-table {
    margin: 0 0.16rem;
  }
}
</style>