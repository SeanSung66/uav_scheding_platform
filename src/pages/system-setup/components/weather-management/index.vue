<template>
  <div class="accont-manage-container">
    <div class="accont-list">
      <div class="accont-search">
        <el-input
          placeholder="请输入规则名称"
          v-model="name"
        />
        <el-select
          filterable
          v-model="unitId"
          placeholder="请选择单位"
        >
          <el-option
            v-for="item in unitList"
            :key="item.uuid"
            :label="item.name"
            :value="item.id"
          ></el-option>
        </el-select>
        <div>
          <el-button size="small" class="serach" @click="search"
            >查询</el-button
          >
          <el-button size="small" @click="reset">重置</el-button>
        </div>
      </div>
      <div class="weather-manage-btn-container">
        <el-button
          size="small"
          @click="toDetail"
        >新建规则</el-button>
        <el-button
          size="small"
          @click="handleMoreDel"
          >批量删除</el-button
        >
      </div>
      <div>
        <div class="weather-manage-table">
          <el-table
            :data="tableData"
            border
            v-loading="isLoading"
            element-loading-background="rgba(5, 29, 40, .8)"
            @selection-change="handleSelectionChange"
          >
            <el-table-column type="selection" width="40"></el-table-column>
            <el-table-column prop="name" label="规则名称"></el-table-column>
            <el-table-column label="时间">
              <template slot-scope="scope">
                <span v-if="!scope.row.earlyWarningDate && !scope.row.earlyWarningDateEnd">全部时间</span>
                <span v-else-if="scope.row.isEveryYear==1">{{scope.row.startMonth?'每年'+scope.row.startMonth+scope.row.startDay:''}}{{scope.row.endMonth ? '至'+scope.row.endMonth+scope.row.endDay : ''}}</span>
                <span v-else-if="scope.row.earlyWarningDate && scope.row.earlyWarningDateEnd">{{ scope.row.earlyWarningDate.split(' ')[0]+ '至' + scope.row.earlyWarningDateEnd.split(' ')[0]}}</span>
                <span v-else>{{ scope.row.earlyWarningDate&&scope.row.earlyWarningDate.split(' ')[0] || scope.row.earlyWarningDateEnd&&scope.row.earlyWarningDateEnd.split(' ')[0]}}</span>
              </template>
            </el-table-column>
            <el-table-column prop="unitName" label="单位">
              <template slot-scope="scope">
                <div v-if="scope.row.unitName && scope.row.unitName.length >22">
                  <span>{{scope.row.unitName.substr(0,22)}}...</span>
                  <span class="seemore" @click="seemore(scope.row.unitName)">查看更多</span>
                </div>
                <span v-else>{{scope.row.unitName}}</span>
              </template>
            </el-table-column>
            <el-table-column prop="waringType" label="天气">
              <template slot-scope="scope">
                <span v-if="!scope.row.waringType">全部气候</span>
                <span v-else>
                  {{ mapWeather[scope.row.waringType-1] + '：'}}
                  <span v-if="(scope.row.waringLeft || scope.row.waringLeft == 0)&&(scope.row.waringRight || scope.row.waringRight==0)">{{ scope.row.waringLeft +' 至 ' + scope.row.waringRight}}</span>
                  <span v-else-if="scope.row.waringLeft || scope.row.waringLeft == 0">{{ '大于' + scope.row.waringLeft}}</span>
                  <span v-else-if="scope.row.waringRight || scope.row.waringRight==0">{{'小于' + scope.row.waringRight}}</span>
                  <span v-else>0</span>
                  <span>{{scope.row.waringType=='1'?'mm':scope.row.waringType=='2'?'m/s':'℃'}}</span>
                  <!-- <span v-else>{{ '大于' + scope.row.waringLeft}}</span> -->
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="warningText" label="提示文字" show-overflow-tooltip></el-table-column>
            <el-table-column label="操作">
              <template slot-scope="scope">
                <el-button size="mini" @click=" toDetail(scope.row)">编辑</el-button>
              </template>
            </el-table-column>
            <!-- $store.state.themes -->
            <el-table-column label="启用">
              <template slot-scope="scope">
                <el-switch v-model="scope.row.state" active-color="rgba(0, 236, 222, 1)" inactive-color="rgba(153, 153, 153, 1)" @change="changeUseState(scope.row)"></el-switch>
              </template>
            </el-table-column>
          </el-table>
        </div>
        <el-pagination
          layout="prev, pager, next"
          :page-size="pageSize"
          :total="total"
          :current-page="page"
          @current-change="commonPageChange"
          @prev-click="commonPageChange"
          @next-click="commonPageChange"
        ></el-pagination>
      </div>
    </div>
    <el-dialog
      :title="isEdit ? '编辑规则' : '新建规则'"
      :visible.sync="modalVisiable"
      width="30%"
      class="detailDialog"
    >
      <ModalWeather
        v-if="modalVisiable"
        :editInfo="editInfo"
        @closeModal="closeModal"
      />
    </el-dialog>
    <el-dialog
      title="单位"
      :visible.sync="showtableUnitnameSearch"
      width="30%"
    >
      <el-input placeholder="搜索单位" suffix-icon="el-icon-search" v-model="unitSearchParam"></el-input>
      <div class="search_tableunit">{{tableRowUnitname}}</div>
    </el-dialog>
  </div>
</template>
<script>
import ModalWeather from "../common/modal-weather";

const config = {
  "Content-type": "application/json",
};

export default {
  name: "weather-manage",
  components: {
    ModalWeather,
  },
  data() {
    return {
      isLoading: false,
      tableData: [],
      total: 0,
      // pageSize: 10,
      page: 1,
      name: "",
      unitId: "",
      roleValue: "",
      unitList: [],
      editInfo: {},
      modalVisiable: false,
      isEdit: false,
      tableRowUnitname: '',
      tableRowUnitnameCopy: '',
      unitSearchParam: '',
      showtableUnitnameSearch: false,
      selectedRuleIds: [],
      mapWeather: ['雨量', '风速', '温度'],
    };
  },
  watch: {
    unitSearchParam(val) {
      if (val) {
        let unitArr = this.tableRowUnitname.split('、')
        this.tableRowUnitname = unitArr && unitArr.filter(item => item.includes(val)).join('、')
      } else {
        this.tableRowUnitname = this.tableRowUnitnameCopy
      }
    }
  },
  created() {
    this.getWeatherRules();
    this.getUnitList();
  },
  computed: {
    pageSize() {
      return document.body.clientHeight > 969 ? 15 : 10;
    }
  },
  methods: {
    seemore(name) {
      this.tableRowUnitname = name
      this.tableRowUnitnameCopy = name
      this.showtableUnitnameSearch = true
    },
		changeUseState(row) {
			let data = JSON.parse(JSON.stringify(row))
      data.state = Number(row.state)
			this.$post(`/earlyWarning/updateState/${row.id}/${data.state}`).then(res => {
				if (res.code == 20000) {
					this.$message.success(`修改成功`);
					this.getWeatherRules();
				} else {
					this.$message.success(`修改失败`);
        }
			})
		},
    getUnitList() {
      this.$post("/sysUnit/listSysUnitBy", {
        pageSize: 999,
        page: 1
      }).then(res => {
        if (res.code === 20000) {
          this.unitList = res.param.sysUnitEntityIPage.records;
        } else {
          this.$message.error(res.msg);
        }
      })
    },
    handleSelectionChange(selection) {
      this.selectionLength = selection.length;
      this.selectedRuleIds = selection.map((item) => item.id);
    },
    search() {
      this.page = 1;
      this.getWeatherRules();
    },
    async handleMoreDel() {
      if (!this.selectedRuleIds || !this.selectedRuleIds.length) {
        this.$message.error('请选择要删除的规则')
        return
      }
      this.$confirm("确认删除?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
          closeOnClickModal: true,
          customClass: 'customMesgBox'
      })
      .then(() => {
        this.$post("/earlyWarning/delete", this.selectedRuleIds).then(res => {
          if (res.code == 20000) {
            this.$message.success("删除成功", 3);
            this.getWeatherRules();
            this.selectedRowKeys = [];
          }
        });
      })
      .catch(() => {});
    },
    reset() {
      this.name = "";
      this.unitId = "";
      this.page = 1;
      this.getWeatherRules();
    },
    toDetail(record) {
      this.modalVisiable = true
      if (record.id) {
        this.isEdit = true
        this.editInfo = record
      } else {
        this.isEdit = false
        this.editInfo = {}
      }
    },
    closeModal() {
      this.editInfo = {}
      this.modalVisiable = false;
      this.getWeatherRules();
    },
    commonPageChange(curPage) {
      this.page = curPage;
      this.getWeatherRules();
    },
    getWeatherRules() {
      this.isLoading = true;
      const data = {
        name: this.name,
        unitId: this.unitId,
        pageSize: this.pageSize,
        page: this.page,
      };
      // this.$post("/earlyWarning/page", data, config)
      this.$get("/earlyWarning/page", data, config)
        .then((res) => {
          this.isLoading = false;
          if (res.code === 20000) {
            this.total = res.param.result.total;
            this.tableData = res.param.result.records.map((item) => ({
              ...item,
              unitName: this.commonGetMapNameList(item.unitList),
              state: Boolean(item.state),
              startMonth: item.isEveryYear == 1 && item.earlyWarningDate ? item.earlyWarningDate.split(' ')[0]&&item.earlyWarningDate.split(' ')[0].split('-')[1]+'月' : null,
              startDay: item.isEveryYear == 1 && item.earlyWarningDate ? item.earlyWarningDate.split(' ')[0]&&item.earlyWarningDate.split(' ')[0].split('-')[2]+'日' : null,
              endMonth: item.isEveryYear == 1 && item.earlyWarningDateEnd ? item.earlyWarningDateEnd.split(' ')[0]&&item.earlyWarningDateEnd.split(' ')[0].split('-')[1]+'月' : null,
              endDay: item.isEveryYear == 1 && item.earlyWarningDateEnd ? item.earlyWarningDateEnd.split(' ')[0]&&item.earlyWarningDateEnd.split(' ')[0].split('-')[2]+'日' : null,
            }));
          } else {
            this.$message.error(res.msg);
          }
        })
        .catch((e) => {
          this.isLoading = false;
          this.$message.error("获取规则列表错误");
        });
    },
    commonGetMapNameList(list) {
      let nameList = []
      list.length && list.forEach(item => nameList.push(item.name))
      return nameList.join("、")
    },
  },
};
</script>
<style lang="scss">
.detailDialog {
  .el-dialog {
    max-height: 70vh;
    overflow-y: auto;
  }
}
</style>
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
      align-items: center;
      margin-top: 0.16rem;
      .el-input {
        width: 2.4rem;
        margin: 0 0.16rem 0 0.16rem;
      }

      .el-select {
        margin-right: 0.16rem;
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
  .weather-manage-btn-container {
    margin: 0.16rem;
    .delete {
      padding-right: 0.3rem;
      padding-left: 0.3rem;
    }
  }

  .weather-manage-table {
    margin: 0 0.16rem;
    .seemore {
      @include fontColor("mainColor");
      cursor: pointer;
    }
  }
  .search_tableunit {
    margin-top: 15px;
    color: white;
  }
}
</style>