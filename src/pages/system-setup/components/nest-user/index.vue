<template>
  <div class="nest-user-container">
    <div>
      <div class="nest-list">
        <div class="common-title">
          <span>基站列表</span>
        </div>
        <NestList @nestInfo="handleNestId($event)"></NestList>
      </div>
    </div>
    <div class="accont-list">
      <div class="common-title">
        <span>账号列表</span>
      </div>
      <div class="search_wrap">
        <el-input
          size="small"
          v-model="account"
          placeholder="账号名"
        ></el-input>
        <el-button size="small" @click="search">查询</el-button>
        <el-button size="small" @click="reset">重置</el-button>
      </div>
      <div class="nest-user-table">
        <el-table
          :data="tableData"
          border
          v-loading="isLoading"
          element-loading-background="rgba(5, 29, 40, .8)"
        >
          <el-table-column prop="account" label="账号名"></el-table-column>
          <el-table-column prop="mobile" label="手机"></el-table-column>
          <el-table-column prop="roleNameList" label="角色"></el-table-column>
          <el-table-column prop="status" label="账号状态">
            <template slot-scope="scope">
              <span
                :style="{
                  color: scope.row.status === 0 ? 'rgba(214, 4, 4, 0.8)' : null,
                }"
                >{{ scope.row.status === 0 ? "停用" : "正常" }}</span
              >
            </template>
          </el-table-column>
        </el-table>
      </div>
      <el-pagination
        :page-size="pageSize"
        layout="prev, pager, next"
        :total="total"
        :current-page="pageNo"
        @current-change="commonPageChange"
        @prev-click="commonPageChange"
        @next-click="commonPageChange"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import NestList from "../../../air-plan/components/nestList";

const config = {
  "Content-type": "application/json",
};

export default {
  name: "nest-user",
  components: {
    NestList,
  },
  data() {
    return {
      isLoading: false,
      tableData: [],
      total: 0,
      pageSize: 10,
      pageNo: 1,
      paramsAccount: undefined,  // 参数传入的关键字
      account: undefined,  // 关键字
    };
  },
  methods: {
    // 查询
    search() {
      this.pageNo = 1;
      this.paramsAccount = this.account
      this.commonGetListSysUser({ id: this.nestId });
    },
    // 重置
    reset(){
      this.pageNo = 1;
      this.paramsAccount = undefined
      this.account = undefined
      this.commonGetListSysUser({ id: this.nestId })
    },
    handleNestId({ id }) {
      this.nestId = id;
      this.pageNo = 1
      this.commonGetListSysUser({ id });
    },
    commonPageChange(curPageNo) {
      this.pageNo = curPageNo;
      this.commonGetListSysUser({ id: this.nestId });
    },
    commonGetListSysUser({ id }) {
      this.isLoading = true;
      const data = {
        nestId: id,
        pageSize: this.pageSize,
        pageNo: this.pageNo,
        account: this.paramsAccount
      };
      this.$post("/sysUserNest/listSysUserNestBy", data, config)
        .then((res) => {
          this.isLoading = false;
          if (res.code === 20000) {
            this.tableData = res.param.sysUserDtoIPage.records.map((item) => ({
              ...item,
              roleNameList: this.commonGetMapNameList(item.roleNameList),
              nestNameList: this.commonGetMapNameList(item.nestNameList),
            }));
            this.total = res.param.sysUserDtoIPage.total
          } else {
            this.tableData = [];
            this.$message.error(res.msg);
            this.total = 0
          }
        })
        .catch((e) => {
          this.isLoading = false;
          this.tableData = [];
          this.$message.error("获取当前基站账号列表失败！请重试！");
        });
    },
    commonGetMapNameList(list) {
      return list && list.length > 1 ? list.join("、") : list;
    },
  },
};
</script>
<style lang="scss" scoped>
  body {
    color: rgba(255, 255, 255, 0.8);
  }
  .nest-user-container {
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
    .nest-list {
      width: 2.4rem;
      height: 100%;
      position: relative;
      @include borderSolid(1px, "op2MainColor");
      border-top: none;
      box-sizing: border-box;
    }
    .accont-list {
      width: 100%;
    }
  }
  .search_wrap{
    margin: .16rem;
    /deep/ .el-input {
      width: 2.4rem;
      margin-right: 0.16rem;
    }
  }
  .nest-user-table {
    margin: auto .16rem;
    width: calc(100% - .4rem);
  }
</style>