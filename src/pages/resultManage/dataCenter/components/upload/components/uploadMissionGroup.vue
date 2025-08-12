<template>
  <!-- v-show="missionGroupList.length" -->
  <div
    class="missionGroupWrap"
    v-loading="loading"
    element-loading-text="数据获取中,请稍后"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.6)"
    :style="{height: isShowTaskListSearch ? 'calc(100% - 1rem)' : 'calc(100% - 0.4rem)'}"
  >
    <div class="missionGroup_list">
      <div
        v-if="isMissionGroupChoose"
        class="checkNum"
      >
        <el-checkbox
          @change="checkAllChange"
          v-model="checkAll"
        >全选</el-checkbox>
        <span>已选{{chooseRecordList.length}}条数据</span>
      </div>
      <div
        class="missionGroup_item"
        v-for="(item, index) in missionGroupList"
        :key="index"
      >
        <!-- 批量操作情况 -->
        <template v-if="isMissionGroupChoose">
          <div
            class="mission_name"
            @click="showHiddenRecordsList(index)"
          >
            <el-checkbox
              v-model="item.checkAll"
              @change="checkedMission(item)"
            >{{item.taskName}}</el-checkbox>
            <i
              :class="item.show ? 'el-icon-arrow-down' :'el-icon-arrow-right'"
              class="icon"
            ></i>
          </div>
          <div
            class="records_list"
            v-show="item.show"
          >
            <el-checkbox-group
              v-model="item.checkedMissionRecords"
              @change="(missionRecordsIdList)=>{checkedMissionRecord(missionRecordsIdList, item)}"
            >
              <el-checkbox
                class="records_checkbox_item"
                v-for="recordsItem in item.missionRecordsDtos"
                :label="recordsItem.missionRecordsId"
                :key="recordsItem.missionRecordsId"
              >
                {{recordsItem.createTime}}
              </el-checkbox>
            </el-checkbox-group>
          </div>
        </template>
        <!-- 不是批量操作情况 -->
        <template v-else>
          <div
            class="mission_name"
            @click="showHiddenRecordsList(index)"
          >
            <span>
              <i
                class="el-icon-document icon"
                title="有数据"
                v-if="item.isData"
              ></i>
              <img
                src="../../../images/icon_empty.svg"
                class="icon"
                title="无数据"
                v-else
                alt=""
              >
              {{ item.taskName }}
            </span>
            <div
              class="icon_wrap"
              @click.stop
            >
              <el-dropdown
                trigger="click"
                @command="(command)=>{handleShowTaskMoreOpeartion(command, item)}"
              >
                <i class="el-icon-more icon"></i>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item command="handelEditTaskListItem">编辑</el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
              <i
                :class="item.show ? 'el-icon-arrow-down' :'el-icon-arrow-right'"
                class="icon"
              ></i>
            </div>
          </div>
          <!-- <div
            v-if="currentMissionIndex === index"
            class="list-item-edit"
          >
            <span @click.stop="handelEditTaskListItem(item)">编辑</span>
          </div> -->
          <div
            class="records_list"
            v-show="item.show"
          >
            <div
              class="records_item"
              v-for="(recordsItem, recordsIndex) in item.missionRecordsDtos"
              :key="recordsIndex"
              :class="currentMissionRecord && currentMissionRecord.missionRecordsId === recordsItem.missionRecordsId ? 'active' : ''"
              @click.stop="chooseMissionRecord(recordsItem)"
            >
              <span class="records_left">
                <i
                  class="el-icon-document isData"
                  title="有数据"
                  v-if="recordsItem.isData"
                ></i>
                <img
                  src="../../../images/icon_empty.svg"
                  class="isData"
                  title="无数据"
                  v-else
                  alt=""
                >
                {{recordsItem.createTime}}
              </span>
              <el-dropdown
                trigger="click"
                @command="(command)=>{handleShowTaskMoreOpeartion(command, item, recordsItem)}"
              >
                <i class="el-icon-more icon"></i>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item command="download">下载</el-dropdown-item>
                  <el-dropdown-item command="editRecords">编辑</el-dropdown-item>
                  <el-dropdown-item
                    command="showProperty"
                    v-if="typeActive === 1 || typeActive === 2 || typeActive === 3"
                  >属性</el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
            </div>
          </div>
        </template>
      </div>
    </div>
    <CreateTaskDialog
      v-if="visibleCreateTask"
      :visible="visibleCreateTask"
      :typeActive="typeActive"
      :tagId="tagId"
      :editMission="editMission"
      :editMissionRecords="editMissionRecords"
      @handle-cancel="visibleCreateTask = false"
      @handle-edit="handleEditMissionRecord"
    />
  </div>
</template>

<script>
import CreateTaskDialog from "./createTaskDialog";
export default {
  props: {
    tagId: {
      default: -1,
      type: Number
    },
    typeActive: {
      default: -1,
      type: Number
    },
    taskName: {
      default: "",
      type: String
    },
    isMissionGroupChoose: {
      default: false,
      type: Boolean
    },
    isShowCopyMission: {
      default: false,
      type: Boolean
    },
    isShowTaskListSearch: {
      default: false,
      type: Boolean
    }
  },
  data() {
    return {
      missionGroupList: [], // 数据列表数据
      loading: false, // 数据列表loading
      currentMissionRecord: null, // 当前显示的架次
      chooseRecordList: [], // 已选的架次列表
      checkAll: false, // 全选
      visibleCreateTask: false, // 显示编辑任务
      editMission: {}, // 当前编辑的任务
      editMissionRecords: {} // 当前编辑的架次
    };
  },
  watch: {
    currentMissionRecord() {
      this.$emit("currentMissionRecord", this.currentMissionRecord);
    }
  },
  methods: {
    // 获取数据列表数据
    getMissionGroupList(missionObj, refresh) {
      this.checkAllChange(false)
      this.$get("/dataCenter/getTaskMissions", {
        dataType: this.typeActive,
        tagId: this.tagId,
        name: this.taskName
      }).then(res => {
        if (res.code === 20000) {
          let list = [];
          if (this.missionGroupList.length) {
            // 保留原本的展示属性
            res.param.taskMissions.forEach((newItem, newIndex) => {
              // 新建任务的情况，默认选中新建的任务架次
              if (
                missionObj &&
                missionObj.mission &&
                missionObj.mission === newItem.taskName
              ) {
                newItem.missionRecordsDtos.forEach((rItem, rIndex) => {
                  if (rItem.createTime === missionObj.createTime) {
                    this.currentMissionRecord =
                      newItem.missionRecordsDtos[rIndex];
                    this.chooseMissionRecord(
                      newItem.missionRecordsDtos[rIndex]
                    );
                  }
                })
              } else if(newIndex === 0) {  // 不是新建任务就默认选择第一项
                this.currentMissionRecord = refresh && this.currentMissionRecord ? this.currentMissionRecord : newItem.missionRecordsDtos[0]
                this.chooseMissionRecord(this.currentMissionRecord)
              }
              for (let i = 0; i < this.missionGroupList.length; i++) {
                if (newItem.taskName === this.missionGroupList[i].taskName) {
                  list.push({
                    show: () => {
                      // 新建任务的情况，是新建的任务架次的话，就展开
                      if (missionObj && missionObj.mission) {
                        if (missionObj.mission === newItem.taskName) {
                          return true;
                        }
                      } else {
                        return this.missionGroupList[i].show;
                      }
                    },
                    checkedMissionRecords:
                      this.missionGroupList[i].checkedMissionRecords || [],
                    ...newItem,
                    isData: newItem.missionRecordsDtos.some(item => item.isData)
                  })
                  break
                } else if(newItem.taskName !== this.missionGroupList[i].taskName && i === this.missionGroupList.length - 1) {
                  list.push({
                    ...newItem,
                    checkedMissionRecords: [],
                    isData: newItem.missionRecordsDtos.some(item => item.isData)
                  })
                }
              }
            });
          } else {
            list = res.param.taskMissions.map((item, index) => {
              // 默认显示第一个
              if (
                missionObj &&
                missionObj.mission &&
                missionObj.mission === item.taskName
              ) {
                item.missionRecordsDtos.forEach((rItem, rIndex) => {
                  if(rItem.createTime === missionObj.createTime) {
                    this.currentMissionRecord = refresh && this.currentMissionRecord ? this.currentMissionRecord : item.missionRecordsDtos[rIndex]
                    this.chooseMissionRecord(this.currentMissionRecord)
                  }
                })
              } else if(index === 0) {
                this.currentMissionRecord = refresh && this.currentMissionRecord ? this.currentMissionRecord : item.missionRecordsDtos[0]
                this.chooseMissionRecord(this.currentMissionRecord)
              }
              return {
                ...item,
                show: () => {
                  // 新建任务的情况，是新建的任务架次的话，就展开
                  if (missionObj && missionObj.mission) {
                    if (missionObj.mission === item.taskName) {
                      return true;
                    }
                  } else if (index === 0) {
                    // 不是就默认展示第一个
                    return true;
                  } else {
                    return false;
                  }
                },
                checkedMissionRecords: [],
                isData: item.missionRecordsDtos.some(
                  mItem => mItem.isData === 1
                )
              };
            });
          }
          this.missionGroupList = list;
        } else {
          this.missionGroupList = [];
          this.$message({
            type: "warning",
            message: res.msg
          });
        }
        this.$emit("handleMissionGroupList", this.missionGroupList);
      });
    },
    // 点击任务选择
    checkedMission(mission) {
      if (mission.checkAll) {
        let missionRecordsIdList = mission.missionRecordsDtos.map(item => {
          return item.missionRecordsId;
        });
        this.missionGroupList = this.missionGroupList.map(item => {
          return {
            ...item,
            checkedMissionRecords:
              mission.taskName === item.taskName
                ? missionRecordsIdList
                : item.checkedMissionRecords
          };
        });
        this.checkedMissionRecord(missionRecordsIdList, mission);
      } else {
        this.missionGroupList = this.missionGroupList.map(item => {
          return {
            ...item,
            checkedMissionRecords:
              mission.taskName === item.taskName
                ? []
                : item.checkedMissionRecords
          };
        });
        this.checkedMissionRecord([], mission);
      }
    },
    // 点击架次选择
    checkedMissionRecord(missionRecordsIdList, mission) {
      this.chooseRecordList = [];
      let allMissionRecordList = [];
      this.missionGroupList = this.missionGroupList.map(item => {
        this.chooseRecordList = this.chooseRecordList.concat(
          item.checkedMissionRecords
        );
        allMissionRecordList = allMissionRecordList.concat(
          item.missionRecordsDtos
        );
        if (mission.taskName === item.taskName) {
          return {
            ...item,
            checkAll:
              missionRecordsIdList.length === mission.missionRecordsDtos.length
                ? true
                : false
          };
        } else {
          return item;
        }
      });
      this.checkAll =
        this.chooseRecordList.length === allMissionRecordList.length;
      this.$emit("chooseMissionRecordsList", this.chooseRecordList);
    },
    // 展示隐藏架次列表
    showHiddenRecordsList(index) {
      this.missionGroupList = this.missionGroupList.map(
        (item, missionIndex) => {
          return {
            ...item,
            show: missionIndex === index ? !item.show : item.show
          };
        }
      );
    },
    // 点击架次
    chooseMissionRecord(data) {
      this.currentMissionRecord = data;
      this.$emit("handleTaskListClick", data);
    },
    // 全选
    checkAllChange(val) {
      this.missionGroupList.forEach(item => {
        this.checkedMission({
          ...item,
          checkAll: val
        });
      });
    },
    // 下载
    download(missionRecordsId) {
      // debugger
      if (this.typeActive === 0 || this.typeActive === 1 || this.typeActive === 8) {
        window.location.href =
          this.baseUrl +
          `/dataCenter/downloadByRecordIds?dataType=${this.typeActive}&missionRecordIds=${missionRecordsId}`;
      } else {
        window.location.href =
          this.baseUrl +
          `dataCenter/downloadData?dataType=${this.typeActive}&missionRecordId=${missionRecordsId}`;
      }
    },
    // 点击三个点
    handleShowTaskMoreOpeartion(methodName, mission, missionRecords) {
      methodName === "download" &&
        this[methodName](missionRecords.missionRecordsId);
      methodName === "editRecords" && this[methodName](mission, missionRecords);
      methodName === "handelEditTaskListItem" && this[methodName](mission);
      methodName === "showProperty" && this.$emit("showProperty");
    },
    // 编辑架次
    editRecords(mission, missionRecords) {
      this.editMission = mission;
      this.editMissionRecords = missionRecords;
      this.visibleCreateTask = true;
    },
    // 修改架次
    async handleEditMissionRecord(taskForm) {
      const { code, msg } = await this.$post("/dataCenter/updateMission", {
        ...taskForm,
        tagId: this.tagId,
        dataType: this.typeActive
      });
      if (code === 20000) {
        this.$message.success("修改成功");
        this.visibleCreateTask = false;
        this.getMissionGroupList();
      } else {
        this.$message.error(msg);
      }
    },
    // 编辑
    handelEditTaskListItem(mission) {
      this.$prompt("请输入任务名称", "修改任务", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        inputValue: mission.taskName
      }).then(async ({ value }) => {
        // 修改任务名的时候，传该任务下面的随便一个架次的架次id
        const { code, msg } = await this.$get(
          `/dataCenter/changeName?name=${value}&missionRecordsId=${mission.missionRecordsDtos[0].missionRecordsId}`
        );
        if (code === 20000) {
          this.$message.success("修改成功");
          this.getMissionGroupList();
        } else {
          this.$message.error(msg);
        }
      });
    }
  },
  components: {
    CreateTaskDialog
  }
};
</script>

<style lang="scss" scoped>
.missionGroupWrap {
  width: 3.98rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  transition: height 0.5s;
  font-size: 0.14rem;
  .missionGroup_list {
    height: 100%;
    background: none;
    overflow: auto;
    z-index: 2;
    font-size: 0.14rem;
    &::-webkit-scrollbar {
      display: none;
    }
    .checkNum {
      display: flex;
      justify-content: space-between;
      padding: 0.07rem 0.16rem;
    }
    /deep/ .el-checkbox__label {
      color: #fff;
    }
    /deep/ .el-checkbox {
      margin: 0;
      color: #fff;
    }
    /deep/ .el-checkbox__inner {
      @include borderColor("mainColor");
      background: none;
      &::after {
        @include borderColor("mainColor");
      }
    }
    /deep/ .el-checkbox__input.is-checked + .el-checkbox__label {
      @include fontColor("mainColor");
    }
    .missionGroup_item {
      @include borderSolidBottom(1px, "op2MainColor");
      position: relative;
      .mission_name {
        padding: 0.1rem 0.16rem;
        cursor: pointer;
        display: flex;
        justify-content: space-between;
        .icon {
          margin-right: 0.1rem;
          width: 0.15rem;
          height: 0.15rem;
          vertical-align: middle;
          color: #fff !important;
        }
      }
      .icon {
        @include fontColor("mainColor");
      }
      /deep/ .el-checkbox-group {
        height: auto;
      }
    }
    .list-item-edit {
      position: absolute;
      top: 0.25rem;
      right: 0;
      display: flex;
      flex-wrap: wrap;
      width: 0.8rem;
      background-color: #000;
      z-index: 300;
      span {
        line-height: 0.3rem;
        height: 0.3rem;
        display: inline-block;
        width: 100%;
        text-align: center;
        cursor: pointer;
        &:hover {
          @include fontColor("mainColor");
        }
      }
    }
    .records_list {
      .records_item {
        padding: 0.08rem 0.17rem 0.08rem 0.32rem;
        display: flex;
        justify-content: space-between;
        cursor: pointer;
        position: relative;
        /deep/ .el-checkbox {
          margin: 0;
          color: #fff;
        }
        &.active {
          @include backgroundColor("op1MainColor");
          @include fontColor("mainColor");
        }
        .icon {
          @include fontColor("mainColor");
        }
        .isData {
          margin-right: 0.1rem;
          width: 0.15rem;
          height: 0.15rem;
          vertical-align: middle;
        }
      }
      .records_checkbox_item {
        justify-content: flex-start;
        padding-left: 0.32rem !important;
        display: block;
      }
      /deep/ .el-checkbox {
        width: 3.65rem;
        height: 0.4rem;
        line-height: 0.4rem;
        padding: 0 0.16rem;
        margin: 0.08rem 0 0 0;
        background: transparent;
        cursor: pointer;
        color: #fff;
      }
    }
  }
}
</style>
