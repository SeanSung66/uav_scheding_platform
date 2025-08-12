<template>
  <div class="container">
    <div class="operation">
      <!-- <el-button
        icon="el-icon-download"
        @click="handleAllDownload"
      >整包下载</el-button> -->
      <el-button
        icon="el-icon-refresh-right"
        @click="dialogVisible = true"
      >更新</el-button>
      <el-button @click="handleClearLogs">清除日志</el-button>
    </div>
    <div class="search_header">
      <el-date-picker
        class="date-picker"
        style="margin-right:.1rem"
        v-model="pickerTime"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        @change="handlePickerTime"
      >
      </el-date-picker>
      <el-button @click="queryList">查询</el-button>
      <el-button @click="clearParameters">清空</el-button>
    </div>
    <div class="multiple-delete">
      <el-button
        size="small"
        @click="handleMultipleDelete"
      >批量删除</el-button>
    </div>
    <div class="table">
      <el-table
        :data="tableData"
        border
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column
          type="selection"
          width="55"
        >
        </el-table-column>
        <el-table-column label="更新时间" prop="uploadTime">
          <!-- <template
            slot="header"
            slot-scope="scope"
          >
            <el-input
              v-model="inputLog"
              class="table-search"
              size="mini"
              placeholder="输入关键字搜索"
              @input="handleInputLog"
            />
          </template> -->
        </el-table-column>
        <el-table-column
          label="日志目录"
          prop="folder"
        >
        </el-table-column>
        <el-table-column
          label="日志名称"
          prop="name"
        >
        </el-table-column>
        <el-table-column label="操作">
          <template slot-scope="scope">
            <el-button
              class="download"
              size="mini"
              @click="handleDownloadCurLog(scope.$index, scope.row)"
            >下载</el-button>
            <el-button
              class="delete"
              size="mini"
              type="danger"
              @click="handleDelete(scope.$index, scope.row)"
            >删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="pagination">
      <el-pagination
        layout="prev, pager, next"
        :hide-on-single-page="true"
        :total="total"
        :page-size="pageSize"
        @current-change="handleLogListChange"
      ></el-pagination>
    </div>

    <div
      class="sync-box"
      v-if="isSync"
    >
      <div class="tip-text">
        正在同步日志
        <span>{{ progress }}%</span>
      </div>
      <div class="progress">
        <el-progress
          :percentage="progress"
          :show-text="false"
          :color="progressColor"
        ></el-progress>
      </div>
    </div>

    <el-dialog
      title="提示"
      :visible.sync="dialogVisible"
      width="30%"
    >
      <el-select
        v-model="value"
        placeholder="请选择"
        style="width: 100%;"
      >
        <el-option
          v-for="item in options"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        >
        </el-option>
      </el-select>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button
          type="primary"
          @click="handleRefresh"
        >确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import axios from "axios";
import { debounce } from "@/units.js";

export default {
  props: {
    nestId: {
      type: Number,
      default: 0
    },
    nestUuid: {
      type: String,
      default: ""
    }
  },
  data() {
    return {
      inputLog: "",
      page: 1,
      pageSize: 10,
      total: 0,
      typeCode: 0,
      isSync: false,
      progress: 0,
      progressColor: this.$store.state.themes == "blue" ? "#1CC1FF" : "#10FFF2",
      dialogVisible: false,
      options: [
        {
          value: "全部日志",
          label: "全部日志"
        },
        {
          value: "飞行日志",
          label: "飞行日志"
        },
        {
          value: "降落日志",
          label: "降落日志"
        },
        {
          value: "系统日志",
          label: "系统日志"
        }
      ],
      value: "",
      tableData: [],
      deleteList: [],
      pickerTime: null,
      startTime:null,
      endTime:null,
    };
  },
  watch: {
    nestId(nextValue) {
      if (nextValue) {
        this.clearParameters()
      }
    }
  },
  mounted() {
    this.getLogList();
  },
  beforeDestroy() {
    this.socket && this.socket.close();
  },
  methods: {
    queryList(){
      this.getLogList()
    },
    clearParameters(){
      this.page = 1
      this.pickerTime = null
      this.startTime = null
      this.endTime = null
      this.getLogList()
    },
    handlePickerTime(time){
      if(time){
        this.startTime = this.$moment(time[0]).format('yyyy-MM-DD')
        this.endTime = this.$moment(time[1]).format('yyyy-MM-DD')
      }else{
        this.startTime = null
        this.endTime = null
      }
    },
    async getLogList() {
      let queryStr = ''
      if(this.pickerTime){
        queryStr = `nestId=${this.nestId}&startTime=${this.startTime}&endTime=${this.endTime}&currentPage=${this.page}&pageSize=${this.pageSize}`
      }else{
        queryStr = `nestId=${this.nestId}&currentPage=${this.page}&pageSize=${this.pageSize}`
      }
      const { code, param, msg } = await this.$get(
        `/nest/logs/list/nest/logs?${queryStr}`
      );
      if (code === 20000) {
        const { records, total } = param;
        this.tableData = records;
        this.total = total;
      } else {
        // this.$message.error(msg);
      }
    },
    async handleClearLogs() {
      const { code, msg } = await this.$post(
        `/nest/logs/clear/nest/log/${this.nestId}`
      );
      if (code === 20000) {
        this.$message.success(msg);
      } else {
        this.$message.error(msg);
      }
    },
    async deleteLogs(ids) {
      const { code, msg } = await axios.delete("/nest/logs/batch/del/logs", {
        data: ids
      });

      if (code === 20000) {
        this.page = 1;
        this.getLogList();
        this.$message.success(msg);
      } else {
        this.$message.error(msg);
      }
    },
    handleSelectionChange(val) {
      this.deleteList = val.map(item => item.id);
    },
    handleAllDownload() {
      this.download({
        url: this.downloadAddress,
        downloadName: "基站日志整包"
      });
    },
    handleDownloadCurLog(index, item) {
      this.download({
        url: item.url,
        downloadName: item.name
      });
    },
    handleMultipleDelete() {
      this.deleteLogs(this.deleteList);
    },
    handleDelete(index, item) {
      this.deleteLogs([item.id]);
    },
    download({ url, downloadName }) {
      const downloadFileA = document.createElement("a");
      document.body.append(downloadFileA);
      downloadFileA.href = `${window.location.origin}${url}`;
      downloadFileA.download = downloadName;
      downloadFileA.rel = "noopener noreferrer";
      downloadFileA.click();
      document.body.removeChild(downloadFileA);
    },
    handleInputLog: debounce(function() {
      this.getLogList();
    }, 300),
    handleRefresh() {
      this.dialogVisible = false;
      this.updateSocket();
      this.$get(
        `nest/logs/update/nest/logs/?nestId=${this.nestId}&module=${this.value}`
      );
    },
    updateSocket() {
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      let socket = new WebSocket(
        `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/11/${this.nestUuid}`
      );
      socket.onopen = function() {
        socket.send(JSON.stringify({ test: "12345" }));
      };
      socket.onmessage = ({ data: socketData }) => {
        const { topic, param, msg, code } = JSON.parse(socketData);
        if (topic === "NEST_LOGS_PROCESS" && code === 20000) {
          this.isSync = true;
          this.progress = param.progress;
          if (param.state === '上传完成') {
            this.isSync = false;
            this.progress = 0;
            this.$message.success("日志更新成功！");
            this.getLogList();
            socket.close();
          }
        }
      };
      socket.onerror = function() {
        this.updateSocket();
      };

      this.socket = socket;
    },
    handleLogListChange(curPage) {
      this.page = curPage;
      this.getLogList();
    }
  }
};
</script>

<style lang='scss' scoped>
.container {
  .operation {
    text-align: end;
    margin-bottom: 0.16rem;
    .el-button {
      border: none;
      background-color: transparent;
      @include fontColor("mainColor");
    }
  }
  .multiple-delete {
    padding-left: 0.16rem;
    margin-bottom: 0.16rem;
    .el-button {
      @include fontColor("mainColor");
      @include borderSolid(1px, "op4MainColor");
      background-color: transparent;
    }
  }
  .sync-box {
    position: absolute;
    color: #fff;
    bottom: 0.58rem;
    left: 50%;
    transform: translate(-50%, -30%);
    width: 5rem;
    z-index: 99999;
    background: rgba(5, 29, 40, 0.8);
    opacity: 1;
    box-sizing: border-box;
    .tip-text {
      margin-top: 0.16rem;
      padding-top: 0.05rem;
      padding-bottom: 0.1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-family: Microsoft YaHei;
      font-weight: 400;
      line-height: 19px;
      color: rgba(255, 255, 255, 1);
      opacity: 1;
      span {
        margin-left: 0.05rem;
        line-height: 19px;
        display: flex;
        align-items: center;
      }
    }
    .progress {
      margin: 0.12rem 0.4rem 0.16rem 0.4rem;
      .button {
        display: flex;
        justify-content: center;
        margin-top: 0.2rem;
      }
    }
    .el-progress-bar__outer {
      border-radius: 4px;
      background: rgba(255, 255, 255, 0.2);
    }
    .el-progress-bar__inner {
      border-radius: 4px;
    }
    .cancle-sync {
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-family: Microsoft YaHei;
      font-weight: 400;
      line-height: 19px;
      color: rgba(254, 55, 55, 1);
      opacity: 1;
      padding-bottom: 0.16rem;
      cursor: pointer;
      margin-top: 0.1rem;
    }
  }
}

::-webkit-scrollbar {
  display: none; /* Chrome Safari */
}

/deep/.el-pagination {
  padding: 0.02rem 0.05rem;
  button {
    background: none;
  }
  button:disabled {
    color: rgba(255, 255, 255, 0.6);
    cursor: pointer;
  }
  .btn-prev {
    color: #fff;
  }
  .btn-prev:hover {
    @include fontColor("mainColor");
  }
  .btn-next {
    color: #fff;
  }
  .btn-next:hover {
    @include fontColor("mainColor");
  }
  .el-pager li {
    font-weight: 200;
    font-size: 0.16rem;
    min-width: 0.3rem;
    color: #fff;
    background: none;
  }
  .el-pager li.active {
    @include fontColor("mainColor");
  }
  .el-input__inner {
    background: none;
    @include borderSolid(1px, "op2MainColor");
  }
}
.table {
  padding: 0 0.16rem;
  /deep/ .el-input__inner {
    color: #fff;
    @include borderSolid(1px, "op4MainColor");
  }
  .download {
    @include fontColor("mainColor");
    @include borderSolid(1px, "op4MainColor");
    background-color: transparent;
  }
  .delete {
    color: red;
    border-color: red;
    background-color: transparent;
  }
  /deep/ .el-table {
    max-height: calc(100% - 0.6rem);
    overflow: auto;
    color: rgba(255, 255, 255, 0.8);
    background-color: transparent;
    @include borderSolidBottom(1px, "op1MainColor");
    &::-webkit-scrollbar {
      width: 0.05rem;
      height: 0.4rem;
    }
    &::-webkit-scrollbar-thumb {
      border-radius: 0.1rem;
      @include backgroundColor("op6MainColor");
    }
    &::-webkit-scrollbar-track {
      opacity: 0;
    }
    thead {
      color: rgba(255, 255, 255, 0.8);
      @include backgroundColor("op1MainColor");
      th,
      tr {
        @include backgroundColor("op1MainColor");
      }
    }
    tbody {
      th {
        @include backgroundColor("op1MainColor");
      }
      tr {
        background-color: transparent !important;
      }
      .el-table__row {
        &:hover {
          > td {
            @include backgroundColor("op1MainColor");
          }
        }
      }
    }
  }

  /deep/.el-table--border,
  /deep/.el-table--group {
    @include borderSolid(1px, "op1MainColor");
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

  /deep/ .el-checkbox__input.is-checked .el-checkbox__inner {
    @include backgroundColor("op8MainColor");
    @include borderSolid(1px, "op8MainColor");
    &::after {
      border-color: #000;
    }
  }

  /deep/ .el-checkbox__input.is-indeterminate .el-checkbox__inner {
    @include borderSolid(1px, "op8MainColor");
    @include backgroundColor("op8MainColor");
  }
}

.pagination {
  float: right;
  padding-right: 0.16rem;
  margin-top: 0.2rem;

  /deep/ .el-pager li.active {
    @include fontColor("mainColor");
  }
}

.search_header{
  margin-left: .16rem;
  margin-bottom: .1rem;
  /deep/ .el-range-input {
    @include fontColor("mainColor");
    background-color: transparent;
  }
  /deep/ .el-range-separator {
    color: #606266;
  }
  /deep/.el-input__inner {
    background: none;
    @include fontColor('mainColor');
    @include borderSolid(1px, "op7MainColor");
  }
  .el-button {
    @include borderSolid(1px, "op7MainColor");
    border-radius: 4px;
    background: none;
    @include fontColor("op8MainColor");
    margin-left: 0.16rem;
    &:hover {
      background: none;
      @include fontColor("mainColor");
    }
  }
}
</style>