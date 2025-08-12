<template>
  <div class="area-setup-container">
    <div class="area-setup-btn-container">
      <div class="search_wrap">
        <el-input
          size="small"
          v-model="name"
          placeholder="单位名称"
        ></el-input>
        <el-button size="small" @click="search">查询</el-button>
        <el-button size="small" @click="reset">重置</el-button>
        <el-button size="small" @click="addUnit">新建单位</el-button>
        <el-button
          style="color: red; border-color: red"
          size="small"
          @click="handleMoreDel"
          >批量删除</el-button
        >
      </div>
    </div>
    <el-table
      ref="multipleTable"
      :data="tableData"
      tooltip-effect="dark"
      style="width: 100%"
      border
      v-loading="isLoading"
      element-loading-background="rgba(5, 29, 40, .8)"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="40"></el-table-column>
      <el-table-column prop="name" label="单位名称"></el-table-column>
      <el-table-column
        prop="description"
        label="单位描述"
        show-overflow-tooltip
      ></el-table-column>
      <el-table-column prop="nestCount" label="基站数量"></el-table-column>
      <el-table-column prop="appCount" label="终端设备数"></el-table-column>
      <el-table-column prop="longitude" label="经度"></el-table-column>
      <el-table-column prop="latitude" label="纬度"></el-table-column>
      <el-table-column label="操作">
        <template slot-scope="scope">
          <el-button size="mini" @click="handleEdit(scope.$index, scope.row)"
            >编辑</el-button
          >
          <el-button
            size="mini"
            style="color: red; border-color: red"
            @click="handleDel(scope.$index, scope.row)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      :page-size="pageSize"
      layout="prev, pager, next"
      :total="total"
      @current-change="commonPageChange"
      @prev-click="commonPageChange"
      @next-click="commonPageChange"
    ></el-pagination>
    <el-dialog
      :title="isShowEditModal ? '编辑单位' : '添加单位'"
      :visible.sync="isShowModalInput"
      width="30%"
      :close-on-click-modal='false'
      :modal="false"
    >
      <ModalInput
        v-bind="inputSet"
        headerTitle="单位名称"
        contentTitle="单位描述"
        :isUnitModal="true"
        :modalName="modalName"
        :modalDesc="modalDesc"
        :modalLat="modalLat"
        :modalLng="modalLng"
        :isShowModalInput="isShowModalInput"
        @hide-modal-input="handleHideModalInput"
      />
    </el-dialog>
  </div>
</template>
<script>
import ModalInput from "../common/modal-input";

const config = {
  "Content-Type": "	application/json",
};
export default {
  name: "unit-setting",
  components: {
    ModalInput,
  },
  data() {
    return {
      modalName: "",
      modalDesc: "",
      modalLat: "",
      modalLng: "",
      isLoading: false,
      isShowModalInput: false,
      isShowSelection: false,
      isShowEditModal: false,
      curEditId: null,
      tableData: [],
      moreDelItem: [],
      inputSet: {},
      total: 0,
      pageSize: 10,
      pageNo: 1,
      paramsName: undefined,  // 参数传入的关键字
      name: undefined,  // 关键字
    };
  },
  created() {
    this.commonGetListRegion();
  },
  methods: {
    // 查询
    search() {
      this.pageNo = 1;
      this.paramsName = this.name
      this.commonGetListRegion();
    },
    // 重置
    reset(){
      this.pageNo = 1;
      this.paramsName = undefined
      this.name = undefined
      this.commonGetListRegion()
    },
    handleSelectionChange(selection) {
      this.selectionLength = selection.length;
      this.moreDelItem = selection.map((item) => item.id);
    },
    addUnit() {
      this.isShowModalInput = true;
      this.modalName = "";
      this.modalDesc = "";
      this.modalLat = "";
      this.modalLng = "";
      this.inputSet = {
        url: "/sysUnit/addSysUnit",
        successMessage: "添加单位成功!",
        failMessage: "添加单位失败请重试!",
      };
    },
    async handleMoreDel() {
      const data = { unitIds: this.moreDelItem };
      try {
        const res = await this.$post("/sysUnit/batchDeleteUnits", data, config);
        if (res.code === 20000) {
          this.$message.success("批量删除成功!");
          this.pageNo =
            this.selectionLength === this.tableData.length ? 1 : this.pageNo;
          this.commonGetListRegion();
        }
      } catch (e) {
        this.$message.error("批量删除失败，请重试!");
      }
    },
    handleEdit(index, curItem) {
      this.isShowEditModal = true;
      this.$post("/sysUnit/getSysUnit", { id: curItem.id }, config)
        .then((res) => {
          if (res.code === 20000) {
            const {
              name,
              description,
              latitude,
              longitude,
            } = res.param.sysUnitEntity;
            this.isShowModalInput = true;
            this.modalName = name;
            this.modalDesc = description;
            this.modalLat = latitude ? latitude.toString() : "";
            this.modalLng = longitude ? longitude.toString() : "";
            this.inputSet = {
              id: curItem.id,
              url: "/sysUnit/updateSysUnit",
              successMessage: "修改单位成功!",
              failMessage: "修改单位失败请重试!",
            };
          } else {
            this.$message.error(res.msg);
          }
        })
        .catch((e) => {
          console.log(e);
          this.$message.error("获取单位详情错误! 请重试!");
        });
    },
    async handleDel(index, curItem) {
      const data = { id: curItem.id };
      this.$confirm("此操作将永久删除该单位, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        closeOnClickModal: true,
        customClass: "customMesgBox",
      }).then(async () => {
        try {
          const res = await this.$post("/sysUnit/deleteSysUnit", data, config);
          if (res.code === 20000) {
            this.$message.success("删除成功!");
            this.commonGetListRegion();
          }
        } catch (e) {
          this.$message.error("删除失败，请重试!");
        }
      });
    },
    handleHideModalInput(flag) {
      this.isShowModalInput = flag;
      this.commonGetListRegion();
    },
    commonPageChange(curPageNo) {
      this.pageNo = curPageNo;
      this.commonGetListRegion();
    },
    commonGetListRegion() {
      this.isLoading = true;
      const data = {
        pageSize: this.pageSize,
        pageNo: this.pageNo,
        name: this.paramsName
      };
      this.$post("/sysUnit/listSysUnitBy", data, config)
        .then((res) => {
          this.isLoading = false;
          if (res.code === 20000) {
            this.tableData = res.param.sysUnitEntityIPage.records;
            this.total = res.param.sysUnitEntityIPage.total;
          } else {
            this.$message.error(res.msg);
          }
        })
        .catch((e) => {
          this.isLoading = false;
          this.$message.error("单位配置列表查询错误");
        });
    },
  },
};
</script>
<style lang="scss" scoped>
.area-setup-container {
  height: 100%;
  padding: 0 0.16rem;
  margin-top: 0.16rem;
  overflow: auto;
  .area-setup-btn-container {
    margin-bottom: 0.16rem;
  }
  .search_wrap{
    margin-bottom: .16rem ;
    /deep/ .el-input {
      width: 2.4rem;
      margin-right: 0.16rem;
    }
  }
}
</style>