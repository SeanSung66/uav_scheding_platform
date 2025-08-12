<template>
  <div class="maintenance">
    <div class="top">
      <div class="left">
        <div class="top_title ">
          <span>基站</span>
          <div>
            <span style="margin-right: 0.08rem;">维修中</span>
            <el-switch
              v-model="state"
              @change="changeSecuringStatus"
            ></el-switch>
          </div>
        </div>
        <div class="content">
          <div class="top_left_content">
            <span>飞行次数：</span>
            <span v-show="flightStatistics.totalCount">{{flightStatistics.totalCount}}</span>
          </div>
          <div class="top_left_content">
            <span>维保次数：</span>
            <span v-show="flightStatistics.maintenanceCount">{{flightStatistics.maintenanceCount}}</span>
          </div>
          <div class="top_left_content">
            <span>飞行里程：</span>
            <span v-show="flightStatistics.totalDistance">{{flightStatistics.totalDistance && (flightStatistics.totalDistance / 1000).toFixed(2)}}km</span>
          </div>
          <div class="top_left_content">
            <span>运行时长：</span>
            <span v-show="flightStatistics.totalFlyTime">{{Math.floor(flightStatistics.totalFlyTime / 3600)}}h{{Math.floor(flightStatistics.totalFlyTime % 60)}}m</span>
          </div>
        </div>
      </div>
      <div class="right">
        <div class="top_title">
          <span>电池</span>
          <el-button
            size="mini"
            @click="exportBatteryInfo"
          >导出电池信息</el-button>
        </div>
        <div class="content">
          <div
            v-if="nestType === 0"
            class="battery"
          >
            <div
              v-for="(item, i) in batteryBlock"
              :key="i"
              class="battery_item"
              :class="batteryUseNumExceed.includes(item) ? 'battery_danger' : ''"
            >{{item}}</div>
          </div>
          <div
            v-if="nestType === 2"
            class="battery-m300"
          >
            <div
              v-for="(item, i) in batteryBlock"
              :key="i"
              class="battery_item_m300"
              :class="batteryUseNumExceed.includes(item) ? 'battery_danger' : ''"
            >{{item}}</div>
          </div>
          <div
            class="battery-table"
            :class="nestType === 2 ? 'battery-table-m300' : ''"
          >
            <el-table
              :data="tableBattery"
              :row-class-name="tableRowClassName"
              :style="{ width: this.nestType === 2 ? '48%' : '100%' }"
              border
            >
              <el-table-column
                prop="batteryNum"
                label="电池序列号"
              >
              </el-table-column>
              <el-table-column
                prop="charges"
                label="循环次数"
              >
                <template slot-scope="scope">
                  <span :style="{color: scope.row.charges >= batteryNum ? '#EF2100' : ''}">{{scope.row.charges}}</span>
                </template>
              </el-table-column>
            </el-table>

            <el-table
              v-if="nestType === 2"
              :data="tableBatteryM300"
              :row-class-name="tableRowClassName"
              style="width: 48%"
              border
            >
              <el-table-column
                prop="batteryNum"
                label="电池序列号"
              >
              </el-table-column>
              <el-table-column
                prop="charges"
                label="循环次数"
              >
                <template slot-scope="scope">
                  <span :style="{color: scope.row.charges >= batteryNum ? '#EF2100' : ''}">{{scope.row.charges}}</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
    </div>
    <div class="bottom">
      <div class="title">
        维保记录
        <el-tooltip
          effect="dark"
          placement="top-start"
        >
          <div class="tip_title">
            <img
              :src="require(`../images/${$store.state.themes}/icon_tip.png`)"
              alt="tip"
            >
            <div>保养建议</div>
          </div>
          <div
            slot="content"
            class="tip_content"
            style="width:250px;line-height:20px"
          >
            <div>1. 当电池仓其中两块电池循环大于150次，建议进行电池替换，并对基站进行一次整体的保养，如导轨润滑，视觉校准等</div>
            <div>2. 基站超过30天未开机，建议及时校准指南针</div>
            <div>3. 基站连续使用3个月，建议进行断电重置</div>
            <div>4. 基站待机14天，建议进行安卓版复位</div>
          </div>
        </el-tooltip>
      </div>
      <div class="btns">
        <div class="btn_left">
          <el-button
            size="small"
            @click="add"
          >新建记录</el-button>
          <el-button
            size="small"
            @click="exportMaintenanceInfo"
          >导出记录</el-button>
          <el-button
            size="small"
            @click="delTableItem()"
          >删除</el-button>
        </div>
      </div>
      <el-table
        :data="tableList"
        border
        ref="table"
        @selection-change="selecteTableData"
      >
        <el-table-column
          type="selection"
          width="55"
        >
        </el-table-column>
        <el-table-column
          prop="time"
          label="时间"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.startTime }} 至 {{ scope.row.endTime }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="type"
          label="类型"
        >
          <template slot-scope="scope">
            <span>{{ MAINTENANCE_TYPE[scope.row.type] }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="maintainName"
          label="维保项目"
        ></el-table-column>
        <el-table-column
          prop="staff"
          label="维保人员"
        ></el-table-column>
        <el-table-column
          prop="remarks"
          label="备注"
        ></el-table-column>
        <el-table-column label="操作" width="280">
          <template slot-scope="scope">
            <el-button
              size="small"
              @click="editTableItem(scope.row)"
            >编辑</el-button>
            <el-button
              size="small"
              @click="delTableItem(scope.row)"
            >删除</el-button>
            <el-button
              size="small"
              @click="download(scope.row)"
            >下载附件</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-dialog
      :visible.sync="dialogVisible"
      width="30%"
      custom-class="customModel"
      :modal="false"
      :close-on-click-modal="false"
      :destroy-on-close="true"
      :title="dialogForm.id ? '修改维保记录' : '新建维保记录'"
    >
      <el-form
        ref="maintenanceForm"
        label-position="top"
        label-width="80px"
        :destroy-on-close="true"
        :model="dialogForm"
        :rules="rules"
      >

        <el-form-item
          label="类型"
          prop="type"
        >
          <el-radio-group
            v-model="dialogForm.type"
            @change="changeProjectType"
          >
            <el-radio label="0">保养</el-radio>
            <el-radio label="1">软件故障</el-radio>
            <el-radio label="2">无人机故障</el-radio>
            <el-radio label="3">基站硬件故障</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          label="项目"
          prop="projectArr"
        >
          <el-checkbox-group v-model="dialogForm.projectArr">
            <el-checkbox
              v-for="item in projectList"
              :key="item.name"
              :label="item.id"
            >{{item.name}}</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item
          v-if="dialogForm.type == 0 && dialogForm.projectArr.includes('更换电池') && (nestType == 0 || nestType == 2)"
          label="电池序号"
          prop="batteryIndex"
        >
          <el-select
            v-model="dialogForm.batteryIndex"
            placeholder="请选择电池序号"
            size="small"
            style="width:100%"
          >
            <el-option
              v-for="item in batteryOptions"
              :key="item"
              :label="item"
              :value="item"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item
          label="时间"
          prop="time"
        >
          <el-date-picker
            class="date-picker"
            v-model="dialogForm.time"
            type="daterange"
            size="mini"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item label="维保人员">
          <el-input
            v-model="dialogForm.staff"
            size="small"
          ></el-input>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="dialogForm.remarks"
            type="textarea"
            :rows="2"
          ></el-input>
        </el-form-item>
      </el-form>
      <div class="upload">
        <el-upload
          class="upload-demo"
          ref="upload"
          action="/"
          :file-list="fileList"
          :limit="1"
          :multiple="false"
          :auto-upload="true"
          :on-remove="handleUploadRemove"
          :http-request="addFileToFormData"
        >
          <el-button
            slot="trigger"
            type="primary"
          >上传附件</el-button>
        </el-upload>
      </div>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button
          size="small"
          @click="cancel"
        >取 消</el-button>
        <el-button
          size="small"
          type="primary"
          @click="save"
        >确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { mapState, mapMutations } from "vuex";
const BATTERY_NUM = 150;
const MAINTENANCE_TYPE = ["保养", "软件故障", "无人机故障", "基站硬件故障"];

export default {
  props: {
    nestId: {
      type: Number,
      require: true
    },
    nestType: {
      type: Number,
      require: true
    }
  },
  data() {
    return {
      state: false,
      tableBattery: [],
      batteryOptions: [],
      batteryUseNumExceed: [],
      tableBatteryM300: [],
      batteryNum: BATTERY_NUM,
      MAINTENANCE_TYPE: MAINTENANCE_TYPE,
      type: 0,
      dialogForm: {
        id: "",
        time: [],
        staff: "",
        projectArr: [],
        type: "0",
        batteryIndex: "",
        remarks: ""
      },
      rules: {
        time: [{ required: true, trigger: "blur", message: "日期不能为空" }],
        type: [
          { required: true, trigger: "blur", message: "维保类型不能为空" }
        ],
        // batteryIndex: [{ required: true, trigger: 'blur', message: '电池序号不能为空'  }],
        projectArr: [
          { required: true, trigger: "change", message: "维保项目不能为空" }
        ]
      },
      tableList: [{ time: 1, type: 1, maintainName: 1, staff: 1, remarks: 1 }],
      projectList: [],
      selectedTableData: [],
      batteryBlock: [],
      flightStatistics: {},
      dialogVisible: false,
      requireProject: false,
      groupData: [],
      uploadFormData: null,
      fileList: [],
      attachmentPath: ""
    };
  },
  computed: {
    ...mapState(["maintenanceStateChanged"])
  },
  watch: {
    maintenanceStateChanged() {
      console.log("maintenanceStateChanged: ", this.maintenanceStateChanged);
    },
    dialogForm: {
      handler(newV) {
        if (newV.type == 0) {
          this.requireProject = true;
        }
      },
      deep: true
    },
    nestId(newV, oldV) {
      if (newV) {
        this.getRecord();
        this.getSecuringStatus();
        this.getFlightStatistics();
        this.getTableBattery();
      }

      if (newV !== oldV) {
        this.dialogForm = {
          id: "",
          time: [],
          staff: "",
          projectArr: [],
          type: "0",
          batteryIndex: "",
          remarks: ""
        };
      }
    },
    nestType() {
      this.getBatteryOptions();
    }
  },
  created() {
    this.uploadFormData = new FormData();
  },
  mounted() {
    this.getRecord();
    this.getBatteryOptions();
    this.getSecuringStatus();
    this.getFlightStatistics();
    this.getTableBattery();
  },
  methods: {
    ...mapMutations(["setMaintenanceStateChanged"]),
    tableRowClassName({ row }) {
      if (row.charges >= this.batteryNum) {
        return "error-row";
      }
      return "";
    },
    getBatteryOptions() {
      if (this.nestType == 0) {
        this.batteryOptions = ["01", "02", "03", "04"];
        this.batteryBlock = ["03", "04", "01", "02"];
      } else if (this.nestType == 2) {
        this.batteryOptions = ["1A", "1B", "2A", "2B", "3A", "3B", "4A", "4B"];
        this.batteryBlock = ["2A", "1A", "1B", "2B", "4A", "3A", "3B", "4B"];
      } else {
        this.batteryOptions = [];
      }
    },
    getRecord() {
      this.$get(
        `/maintenance/list/nest/maintenance/record/${this.nestId}`
      ).then(res => {
        this.tableList = (res.param && res.param.records) || [];
      });
    },
    getSecuringStatus() {
      this.$get(`maintenance/get/nest/maintenance/state/${this.nestId}`).then(
        ({ code, param }) => {
          if (code == 20000) {
            this.state = Boolean(Number(param.state));
          } else {
            this.$message.error("查询维保状态失败");
          }
        }
      );
    },
    getFlightStatistics() {
      this.$get(`/maintenance/get/nest/flight/statistics/${this.nestId}`).then(
        ({ code, param, msg }) => {
          if (code === 20000) {
            this.flightStatistics = param.flightStatistics;
          } else {
            this.$message.error(msg);
          }
        }
      );
    },
    getTableBattery() {
      this.$get(`/battery/get/battery/use/nums/${this.nestId}`).then(
        ({ code, param, msg }) => {
          if (code === 20000) {
            this.tableBattery =
              this.nestType === 2
                ? param.batteryUseNums.slice(0, 4)
                : param.batteryUseNums;
            this.tableBatteryM300 = param.batteryUseNums.slice(4, 8);
            this.batteryUseNumExceed = param.batteryUseNums
              .filter(item => item.charges >= this.batteryNum)
              .map(item => item.batteryNum);
            console.log(this.batteryUseNumExceed);
          } else {
            this.$message.error(msg);
          }
        }
      );
    },
    changeSecuringStatus() {
      // console.log('this.$parent.$refs.NestList: ', this.$parent, this.$parent.$refs.NestList);
      this.$post("maintenance/set/nest/maintenance/state", {
        nestId: this.nestId,
        state: Number(this.state)
      }).then(({ code, msg }) => {
        if (code == 20000) {
          this.setMaintenanceStateChanged(true);
          this.getSecuringStatus();
          this.$message.success(`${msg}`);
        } else {
          this.$message.error(`${msg}`);
        }
      });
    },
    async getMaintenanceList() {
      const { code, param, msg } = await this.$get(
        `/maintenance/list/nest/maintenance/project/${this.type}`
      );
      if (code !== 20000) {
        return this.$message.error(msg);
      }

      this.projectList = param.projectList;
    },
    exportBatteryInfo() {
      window.location.href =
        this.baseUrl + `battery/export/battery/info/${this.nestId}`;
    },
    exportMaintenanceInfo() {
      window.location.href =
        this.baseUrl + `maintenance/export/record/${this.nestId}`;
    },
    changeProjectType() {
      this.type = this.dialogForm.type;
      this.$set(this.dialogForm, "projectArr", []);
      this.getMaintenanceList();
    },
    selecteTableData(val) {
      this.selectedTableData = val;
    },
    editTableItem(row) {
      this.type = Number(row.type);
      this.$set(this.dialogForm, "id", row.id);
      this.$set(this.dialogForm, "type", String(row.type));
      this.$set(this.dialogForm, "time", [row.startTime, row.endTime]);
      this.$set(this.dialogForm, "remarks", row.remarks);
      this.$set(this.dialogForm, "staff", row.staff);
      this.$set(
        this.dialogForm,
        "projectArr",
        row.project ? row.project.split(",").map(item => Number(item)) : []
      );
      this.getMaintenanceList();
      this.dialogVisible = true;
    },
    delTableItem(row) {
      let ids = [];
      if (!row && !this.selectedTableData.length) {
        this.$message.error("请选择要删除的记录");
        return;
      } else if (!row) {
        this.selectedTableData.forEach(item => {
          ids.push(item.id);
        });
      } else if (row) {
        ids.push(row.id);
      }
      this.$confirm("确定要删除这条记录吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        closeOnClickModal: true,
        customClass: "customMesgBox"
      }).then(() => {
        this.$post(
          "maintenance/batch/delete/nest/maintenance/record",
          ids
        ).then(({ code, msg }) => {
          if (code == 20000) {
            this.$message.success("删除维保记录成功");
            this.getRecord();
          } else {
            this.$message.error("删除维保记录失败");
          }
        });
      });
    },
    download(row) {
      const downloadFileA = document.createElement("a");
      document.body.append(downloadFileA);
      downloadFileA.href = `${window.location.origin}/data/origin/${row.attachmentPath}`;
      // downloadFileA.href = `http://42.194.134.148:8585/data/origin/${row.attachmentPath}`;
      downloadFileA.download = `${row.startTime}-${row.endTime}的附件`;
      downloadFileA.rel = "noopener noreferrer";
      downloadFileA.click();
      document.body.removeChild(downloadFileA);
    },
    add() {
      this.dialogVisible = true;
      if(!this.projectList.length){
        this.getMaintenanceList();
      }
    },
    cancel() {
      this.dialogVisible = false;
      this.type = 0;
      this.getMaintenanceList();
      this.dialogForm = {
        id: "",
        time: [],
        staff: "",
        projectArr: [],
        projectStr: "",
        type: "0",
        batteryIndex: "",
        remarks: ""
      };
    },
    save() {
      this.dialogForm.project = this.dialogForm.projectArr.join();
      this.dialogForm.maintainName = this.projectList
        .filter(item => this.dialogForm.projectArr.includes(item.id))
        .map(item => item.name)
        .join();
      this.$refs.maintenanceForm.validate(valid => {
        if (valid) {
          let temp = JSON.parse(JSON.stringify(this.dialogForm));
          temp.startTime = temp.time[0];
          temp.endTime = temp.time[1];
          temp.nestId = this.nestId;
          temp.attachmentPath = this.attachmentPath;
          temp.projectStr && delete temp.projectStr;
          temp.projectArr && delete temp.projectArr;
          this.$post("maintenance/create/nest/maintenance/record", temp).then(
            res => {
              if (res.code == 20000) {
                this.dialogVisible = false;
                this.$message.success(`${res.msg}`);
                this.getRecord();
                (this.attachmentPath = ""),
                  (this.dialogForm = {
                    id: "",
                    time: [],
                    staff: "",
                    projectArr: [],
                    projectStr: "",
                    type: "0",
                    batteryIndex: "",
                    remarks: ""
                  });
              } else {
                this.$message.error(`${res.msg || "新增维保记录失败"}`);
              }
            }
          );
        } else {
          return false;
        }
      });
    },
    async addFileToFormData(file) {
      this.showErrorUploadFileMsg = "";
      this.fileList = [{ name: file.file.name, file: file.file }];
      this.uploadFormData.append("file", file.file);
      this.uploadFormData.append("nestId", this.nestId);
      const { code, param } = await this.$post(
        `/maintenance/upload/Attachment`,
        this.uploadFormData,
        {
          "Content-type": "multipart/form-data"
        }
      );

      if (code !== 20000) {
        return this.$message.error("上传失败，请删除文件重新上传!");
      }

      this.attachmentPath = param.attachmentPath;
    },
    handleUploadRemove() {
      this.fileList = [];
      this.uploadFormData.delete("file");
    }
  }
};
</script>

<style lang="scss" scoped>
.maintenance {
  padding: 16px;
  .top {
    display: flex;
    .top_title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 16px;
      font-size: 14px;
      @include borderSolidBottom(1px, "op2MainColor");
      @include fontColor("mainColor");
      /deep/ .el-switch.is-checked .el-switch__core {
        @include borderColor("mainColor");
        @include backgroundColor("mainColor");
      }
    }
    .left {
      width: 2.82rem;
      margin-right: 8px;
      @include borderSolid(1px, "op2MainColor");
      .station_title {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .content {
        display: grid;
        grid-template-rows: 0.55rem 0.55rem;
        grid-template-columns: 1.2rem 1.2rem;
        place-content: center;
        height: 1.62rem;
        // padding: 8px 16px;
        font-size: 0.14rem;
        color: rgba(255, 255, 255, 0.6);
        .top_left_content {
          display: grid;
          // display: flex;
          // flex-wrap: wrap;
          // height: 25px;
          // span {
          //   flex: 1;
          // }
          span:last-child {
            font-size: 0.2rem;
            color: #fff;
          }
        }
      }
      .m300-content {
        display: flex;
      }
    }
    .right {
      width: 80%;
      @include borderSolid(1px, "op2MainColor");
      .content {
        display: flex;
        // align-items: center;
        padding: 8px 16px;
        font-size: 13px;
        .battery {
          display: grid;
          grid-template-columns: repeat(2, 38px);
          grid-template-rows: repeat(2, 38px);
          grid-auto-flow: column;
          place-content: space-between;
          flex-shrink: 0;
          width: 80px;
          height: 80px;
          background: rgba(255, 255, 255, 0.1);
          opacity: 1;
          padding: 8px;
          margin-right: 16px;
          .battery_item {
            display: flex;
            justify-content: space-around;
            align-items: center;
            border: 1px solid rgba(255, 255, 255, 0.4);
            border-radius: 2px;
            width: 36px;
            height: 36px;
          }
        }
        .battery-m300 {
          display: grid;
          grid-template-columns: repeat(4, 36px);
          grid-template-rows: repeat(2, 48px);
          place-content: space-between;
          align-items: center;
          flex-shrink: 0;
          width: 184px;
          height: 120px;
          background: rgba(255, 255, 255, 0.1);
          opacity: 1;
          padding: 8px;
          margin-right: 16px;
          .battery_item_m300 {
            place-self: stretch;
            line-height: 48px;
            border: 1px solid rgba(255, 255, 255, 0.4);
            border-radius: 2px;
            text-align: center;
            font-size: 0.18rem;
          }
        }
        .battery_danger {
          background: rgba(239, 33, 0, 0.2);
          border: 1px solid #ef2100 !important;
        }
        .battery-table {
          width: 100%;
          height: 120px;
          overflow: auto;
          /deep/ .el-table td,
          /deep/ .el-table th {
            padding: 0;
          }
        }
      }
    }
  }
  .bottom {
    .title {
      display: flex;
      @include fontColor("mainColor");
      font-size: 14px;
      margin-top: 16px;
      margin-bottom: 16px;
      .tip_title {
        display: flex;
        align-items: center;
        margin-left: 0.17rem;
        img {
          width: 15px;
          height: 15px;
          margin-right: 5px;
        }
      }
    }
    .btns {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      .btn_right {
        .tip_content {
          width: 250px;
          line-height: 13px;
        }
      }
    }
  }

  .battery-table {
    /deep/.el-table .error-row {
      background: rgba(239, 33, 0, 0.2);
    }

    /deep/ .el-table {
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
  }

  .battery-table-m300 {
    display: flex;
  }

  /deep/.el-table {
    // max-height: 8.2rem;
    // overflow: auto;
    color: rgba(255, 255, 255, 0.8);
    background-color: transparent;
    // &::-webkit-scrollbar {
    //     width: 0.05rem;
    //     height: 0.4rem;
    // }
    // &::-webkit-scrollbar-thumb {
    //     border-radius: 0.1rem;
    //     @include backgroundColor("op6MainColor");
    // }
    // &::-webkit-scrollbar-track {
    //     opacity: 0;
    // }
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
  .el-button {
    background: none;
    @include fontColor("mainColor");
    @include borderSolid(1px, "op6MainColor");
  }

  /deep/.customModel {
    background: rgba(5, 29, 40, 1);
    @include borderSolid(1px, "op2MainColor");
    margin-top: 15vh !important;
    .el-checkbox {
      margin: auto auto auto 0.1rem;
    }
    .el-dialog__header {
      padding: 10px 16px;
      @include borderSolidBottom(1px, "op2MainColor");
    }
    .el-dialog__title {
      color: white;
      font-size: 14px;
    }
    .el-dialog__headerbtn {
      top: 15px;
    }
    .el-dialog__body {
      padding: 0.3rem 0.2rem;
      color: #606266;
      font-size: 0.14rem;
      word-break: break-all;
    }
    .el-dialog__footer {
      padding: 0.1rem 0.2rem 0.2rem;
      text-align: right;
      box-sizing: border-box;
    }
    .el-button:last-child {
      @include fontColor("mainColor", important);
    }
    .el-button {
      font-size: 0.14rem;
      line-height: 0.1rem;
      background: none;
      margin-right: 0.1rem;
      @include borderSolid(1px, "op6MainColor");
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

  /deep/.el-date-editor .el-range-input {
    background: none;
    color: #fff;
  }
  /deep/.el-date-editor .el-range-separator {
    color: #fff;
  }
  /deep/.el-range-editor--mini.el-input__inner {
    @include borderSolid(1px, "op2MainColor");
    width: 100%;
  }

  /deep/.el-form-item {
    margin-bottom: 16px;
  }
  /deep/ .el-form-item__label {
    line-height: 20px;
    color: white;
  }

  /deep/.el-radio__input {
    .el-radio__inner {
      width: 14px;
      height: 14px;
      background: none;
      // @include borderSolid(1px, "op8MainColor");
    }
    &.is-checked {
      ::after {
        width: 8px;
        height: 8px;
        // @include backgroundColor("op8MainColor");
        @include backgroundColor("mainColor");
      }
    }
  }
  /deep/.el-radio__label {
    font-size: 12px;
    padding-left: 10px;
    color: white;
  }
  /deep/.el-radio__input.is-checked + .el-radio__label {
    color: white;
  }

  /deep/.el-checkbox {
    // margin: auto auto auto 0.1rem;
    &.active {
      display: none;
    }
    .el-checkbox__label {
      color: white;
    }
    .el-checkbox__input {
      // width: 0.2rem;
      // height: 0.2rem;
      .el-checkbox__inner {
        background: none;
        border: 0.012rem solid rgba(15, 255, 239, 0.6);
      }
    }
    .el-checkbox__input.is-checked + .el-checkbox__label {
      color: white;
    }
    .el-checkbox__input.is-checked .el-checkbox__inner {
      @include backgroundColor("mainColor");
      color: #051b34;
    }
  }
  /deep/.el-input,
  /deep/.el-textarea {
    .el-input__inner,
    .el-textarea__inner {
      background-color: transparent;
      @include borderSolid(1px, "op6MainColor");
      color: #fff;
    }
  }
}
</style>