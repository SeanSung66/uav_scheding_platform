<template>
  <!-- v-show="missionGroupList.length" -->
  <div
    class="missionGroupWrap"
    v-loading="loading"
    element-loading-text="数据获取中,请稍后"
    element-loading-spinner="el-icon-loading"
    element-loading-background="rgba(0, 0, 0, 0.6)"
    :style="{height: isShowSearch ? 'calc(100% - .9rem)' : 'calc(100% - 0.4rem)'}"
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
                v-for="recordsItem in item.missionDtos"
                :label="recordsItem.id"
                :key="recordsItem.id"
              >
                {{ recordsItem.name }} {{recordsItem.createTime}}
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
            {{item.taskName}}
            <span class="icon_wrap">
              <i
                :class="item.show ? 'el-icon-arrow-down' :'el-icon-arrow-right'"
                class="icon"
              ></i>
            </span>
          </div>
          <div
            class="records_list"
            v-show="item.show"
          >
            <div
              class="records_item"
              v-for="(recordsItem, recordsIndex) in item.missionDtos"
              :key="recordsIndex"
              @click.stop="chooseMissionRecord(recordsItem)"
              :class="currentMissionRecord && currentMissionRecord.id === recordsItem.id ? 'active' : ''"
            >
              <div class="records_left">
                <template v-if="typeActive === 1">
                  <el-dropdown v-if="getVideoTypeTxt(recordsItem) === true" trigger="click" @command="(val)=>{changeVideoType(val, index, recordsIndex)}">
                    <span class="type" @click.stop>{{recordsItem.videoType}}<i class="el-icon-arrow-down icon"></i></span>
                    <el-dropdown-menu slot="dropdown">
                      <el-dropdown-item v-for="item in videoTypeList" :key="item.key" :command="item.label">{{item.label}}</el-dropdown-item>
                      <!-- <el-dropdown-item v-for="item in currentVideoTypeList" :key="item.key" :command="item.label">{{item.label}}</el-dropdown-item> -->
                    </el-dropdown-menu>
                  </el-dropdown>
                  <span class="type" v-else-if="typeof(getVideoTypeTxt(recordsItem)) === 'number'">{{videoTypeList[getVideoTypeTxt(recordsItem)].label}}</span>
                  <span class="type" v-else>{{getVideoTypeTxt(recordsItem)}}</span>
                </template>
                <div class="name_wrap">
                  {{recordsItem.name}} 
                  <span class="time">
                    {{recordsItem.startTime}}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import {videoTypeList} from "../../../../config"
export default {
  props: {
    typeActive: {
      default: -1,
      type: Number
    },
    taskName: {
      default: "",
      type: String
    },
    nestId: {
      default: -1,
      type: Number
    },
    showTypeActive: {
      default: "",
      type: String
    },
    isMissionGroupChoose: {
      default: false,
      type: Boolean
    },
    isShowSearch: {
      default: false,
      type: Boolean
    },
  },
  data() {
    return {
      missionGroupList: [], // 数据列表数据
      loading: false, // 数据列表loading
      currentMissionRecord: null, // 当前显示的架次
      chooseRecordList: [], // 已选的架次列表
      currentMissionIndex: -1, // 当前显示编辑的任务index
      currentMissionRecordId: -1, // 当前显示编辑的架次id
      checkAll: false, // 全选
      videoTypeList: videoTypeList, // (自动巡检)显示视频列表   
      currentVideoTypeList: [],  // 视频类型列表
    };
  },
  computed: {
    // getVideoTypeTxt(item){
    //   return function(item){
    //     if(item.gainVideo && item.videoCount) {
    //       return this.currentVideoTypeList = [].push(this.videoTypeList[0], this.videoTypeList[item.videoCount - 1])
    //     } else if(item.gainVideo){
    //       return 0
    //     } else if(item.videoCount){
    //       return item.videoCount - 1
    //     } else {
    //       return "无视频"
    //     }
    //   }
    // },
    getVideoTypeTxt(item){
      return function(item){
        if(item.gainVideo && item.videoCount) {
          return true
        } else if(item.gainVideo){
          return 0
        } else if(item.videoCount){
          return 1
        } else {
          return "无视频"
        }
      }
    },
  },
  mounted() {
    this.getMissionGroupList();
  },
  watch: {
    currentMissionRecord() {
      this.$emit("currentMissionRecord", this.currentMissionRecord)
    }
  },
  methods:{
    // 切换视频类型
    changeVideoType(val, index, recordsIndex) {
      let list = [...this.missionGroupList]
      list[index].missionDtos[recordsIndex].videoType = val
      this.missionGroupList = list
      if(list[index].missionDtos[recordsIndex].id === this.currentMissionRecord.id) {
        this.$emit("videoType", val, index, list[index].missionDtos[recordsIndex])
      }
    },
    // 获取数据列表数据
    getMissionGroupList() {
      this.checkAllChange(false);
      this.$post("/mission/result/listByNestByTaskName", {
        nestId: this.nestId,
        taskName: this.taskName
      }).then(res => {
        if (res.code === 20000) {
          let list = [];
          if (this.missionGroupList.length) {
            // 保留原本的展示属性
            res.param.taskMissions.forEach((newItem, newIndex) => {
              if (newIndex === 0) {
                this.currentMissionRecord = newItem.missionDtos[0];
                this.chooseMissionRecord(newItem.missionDtos[0]);
              }
              for (let i = 0; i < this.missionGroupList.length; i++) {
                if (newItem.taskName === this.missionGroupList[i].taskName) {
                  list.push({
                    show: this.missionGroupList[i].show,
                    checkedMissionRecords:
                      this.missionGroupList[i].checkedMissionRecords || [],
                    ...newItem
                  });
                  break;
                } else if (
                  newItem.taskName !== this.missionGroupList[i].taskName &&
                  i === this.missionGroupList.length - 1
                ) {
                  let resetItem = {
                    ...newItem,
                    missionDtos: newItem.missionDtos.map((recordsItem) => {
                      return {
                        ...recordsItem,
                        videoType: this.getVideoType(recordsItem)
                      }
                    })
                  }
                  list.push({
                    ...resetItem,
                    checkedMissionRecords: []
                  });
                }
              }
            });
          } else {
            list = res.param.taskMissions.map((item, index) => {
              let resetItem = {
                ...item,
                missionDtos: item.missionDtos.map((recordsItem) => {
                  return {
                    ...recordsItem,
                    videoType: this.getVideoType(recordsItem)
                  }
                })
              }
              return {
                ...resetItem,
                show: index === 0 ? true : false, // 默认展示第一个
                checkedMissionRecords: [],
              };
            });
            // 默认显示第一个
            this.currentMissionRecord = list.length ? list[0].missionDtos[0] : {}
            this.chooseMissionRecord(this.currentMissionRecord);
          }
          this.missionGroupList = list;
        } else {
          this.missionGroupList = [];
          this.$message({
            type: "warning",
            message: res.msg
          });
        }
        this.$emit("handleMissionGroupList", this.missionGroupList)
      });
    },
    // 获取视频类型初始值
    getVideoType(missionItemObj) {
      if(missionItemObj.gainVideo){
        return "录屏"
      } else if(missionItemObj.videoCount){
        return "高清"
        // return this.videoTypeList[missionItemObj.videoCount - 1].label
      } else {
        return ""
      }
    },
    // 点击任务选择
    checkedMission(mission) {
      if (mission.checkAll) {
        let missionRecordsIdList = mission.missionDtos.map(item => {
          return item.id;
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
        allMissionRecordList = allMissionRecordList.concat(item.missionDtos);
        if (mission.taskName === item.taskName) {
          return {
            ...item,
            checkAll:
              missionRecordsIdList.length === mission.missionDtos.length
                ? true
                : false
          };
        } else {
          return item;
        }
      });
      this.checkAll =
        this.chooseRecordList.length === allMissionRecordList.length;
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
      this.$emit("handleTaskListClick", -1, data);
    },
    // 全选
    checkAllChange(val) {
      this.missionGroupList.forEach(item => {
        this.checkedMission({
          ...item,
          checkAll: val
        });
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.missionGroupWrap {
  width: 100%;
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
      }
      .icon {
        margin-left: 0.16rem;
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
        .records_left {
          .time{
            display: block;
            margin-top: .05rem;
          }
          .type {
            display: inline-block;
            font-size: .12rem;
            padding: .01rem .05rem;
            border: 1px solid rgba(255, 255, 255, 0.6);
            border-radius: .02rem;
            color: #fff;
            margin-right: .08rem;
            vertical-align: top;
            [class*="el-icon"] {
              margin-left: .02rem;
              color: #051A28; 
            }
          }
          .name_wrap {
            display: inline-block;
            vertical-align: top;
          }
          /deep/ .el-dropdown {
            .type {
              @include backgroundColor("mainColor");
              color: #051A28;
            }
          }
        }
      }
      .records_checkbox_item {
        justify-content: flex-start;
        padding-left: 0.32rem !important;
        line-height: 0.4rem;
        padding: 0 0.16rem;
        margin-top: 0.08rem;
      }
    }
  }
}
</style>
