<template>
  <el-dialog
    :visible="isShowCopyMission"
    :modal="false"
    title="复制任务"
    width="50%"
    class="copyMission"
    @close="closed"
  >
    <div class="copy-header">
      <span>请选择要复制的任务架次：</span> 
      <span>请选择复制到的标签：</span>
    </div>
    <div class="copy-content">
      <div class="copy-left">
        <MarkList
          ref="markList"
          :markList="markList"
          :curMarkItemId="Number(currentMark.id)"
          @handle-mark-list-click="handleMarkListClick"
        />
        <div class="task-list">
          <div class="mission-title">
            <div class="title-left">
              任务分组
            </div>
            <div class="opeartion">
              <i
                class="el-icon-search icon"
                @click="isShowTaskListSearch = !isShowTaskListSearch"
              ></i>
            </div>
          </div>
          <div
            v-if="isShowTaskListSearch"
            class="search"
          >
            <el-input
              v-model="taskName"
              placeholder="请输入任务名称"
              suffix-icon="el-icon-search"
              size="mini"
              clearable
              @input="handleTaskNameInput"
            />
          </div>
          <MissionGroup
            ref="missionGroup"
            :tagId="Number(currentMark.id)"
            :typeActive="typeActive"
            :taskName="taskName"
            :isMissionGroupChoose="true"
            @chooseMissionRecordsList="getChooseRecordList"
          >
            <!-- @handleTaskListClick="handleTaskListClick"
            @currentMissionRecord="handelCurrentMissionRecord"
            @handleMissionGroupList="handleMissionGroupList" -->
          </MissionGroup>
        </div>
      </div>
      <div class="copy-middle">
        <div class="middle-content">
          <div class="num">已选{{chooseMissionRecordsList.length}}任务</div>
          <div class="arrow">复制到</div>
        </div>
      </div>
      <div class="copy-right">
        <CheckedMarkList
          :markList="markList"
          :checkedCopyMarkList="checkedCopyMarkList"
          :curMarkItemId="Number(currentMark.id)"
          :isShowCheckedList="true"
          @handle-mark-list-click="getCheckedMarkList"
        >
        </CheckedMarkList>
      </div>
    </div>
    <span
      slot="footer"
      class="dialog-footer"
    >
      <el-button @click="closed">关 闭</el-button>
      <el-button
        type="primary"
        @click="saveCopy"
      >复 制</el-button>
    </span>
  </el-dialog>
</template>

<script>
  import MarkList from "./markList";
  import CheckedMarkList from "./markList";
  import MissionGroup from "./uploadMissionGroup";
  import { debounce } from "@/units.js";
  export default {
    props: {
      markList: {
        type: Array,
        default: function() {
          return [];
        }
      },
      curMarkItem: {
        type: Object,
        default: function() {
          return {};
        }
      },
      isShowCopyMission: {
        type: Boolean,
        default: false
      },
      typeActive: {
        type: Number,
        default: -1
      }
    },
    data() {
      return {
        isShowTaskListSearch: false,  // 显示搜索
        taskName: undefined, // 搜索任务名
        // chooseMissionRecordsNum: 0,  // 已选择架次数量
        chooseMissionRecordsList: [], // 已选择架次列表
        checkedCopyMarkList: [],  // （右边）复制到的标签列表
        currentMark: {},  // 当前选择的标签
      }
    },
    watch: {
      currentMark() {
        this.$nextTick(() => {
          this.$refs.missionGroup.getMissionGroupList()
        })
      } 
    },
    mounted() {
      this.currentMark = this.curMarkItem
    },
    methods:{
      // 获取当前选中(复制到)的标签（右边）
      getCheckedMarkList(item) {
        this.checkedCopyMarkList.push(item)
      },
      // 点击标签
      handleMarkListClick(mark) {
        if(mark.id === this.currentMark.id) {
          return
        }
        this.currentMark = mark
        this.checkedCopyMarkList = []
      },
      // 保存复制任务
      saveCopy() {
        if( !this.chooseMissionRecordsList.length ) {
          this.$message({
            type: "warning",
            message: "请选择要复制的任务架次"
          });
          return
        }
        if( !this.checkedCopyMarkList.length ) {
          this.$message({
            type: "warning",
            message: "请选择需要复制到的标签"
          });
          return
        }
        this.$post("/dataCenter/copyTaskMission",{
          tagIds: this.checkedCopyMarkList.map((item)=>{ return item.id }),
          missionRecordsIds: this.chooseMissionRecordsList,
          dataType: this.typeActive
        }).then((res) => {
          if (res.code === 20000) {
            this.$message.success("复制架次成功");
            this.closed(1)
          } else {
            this.$message({
              type: "error",
              message: res.msg
            });
          }
        }).catch((err)=>{
          console.log(err)
        })
      },
      // 获取当前选中的架次
      getChooseRecordList(chooseMissionRecordsList) {
        this.chooseMissionRecordsList = chooseMissionRecordsList
      },
      // 关闭弹窗
      closed(refresh) {
        this.$emit("update:isShowCopyMission", false)
        refresh === 1 && this.$emit("refresh")
      },
      handleTaskNameInput: debounce(function() {
        this.showTypeActive === "时间排序"
          ? this.getTaskList()
          : this.$refs.missionGroup.getMissionGroupList();
      }, 300),
    }, 
    components: {
      MarkList,
      MissionGroup,
      CheckedMarkList
    }
  }
</script>

<style lang="scss" scoped>
  @mixin baseTitle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 0.38rem;
    padding: 0 0.16rem;
    @include backgroundColor("op04MainColor");
    @include borderSolidBottom(1px, "op2MainColor");
  }
  @mixin baseIconStyle {
    font-size: 0.16rem;
    @include fontColor("mainColor");
    cursor: pointer;
  }
  .copyMission{
    .copy-header {
      display: flex;
      justify-content: space-between;
      color: #fff;
      font-size: .16rem;
      margin-bottom: .16rem;
    }
    .copy-content{
      display: flex;
      justify-content: space-between;
      .copy-left {
        @include borderSolid(1px, "op2MainColor");
        border-right: none !important;
        display: flex;
        justify-content: space-between;
        .task-list {
          position: relative;
          width: 3.98rem;
          height: 100%;
          @include borderSolidRight(1px, "op2MainColor");
          .mission-title {
            @include baseTitle;
            span {
              cursor: pointer;
            }
            .title-left {
              .icon {
                cursor: pointer;
                @include fontColor("mainColor");
                margin-right: 0.06rem;
                font-size: 0.16rem;
              }
            }
            .opeartion {
              display: flex;
              justify-content: space-between;
              // width: 0.8rem;
              align-items: center;
              @include baseIconStyle;
              .upload-btn {
                width: 0.64rem;
                height: 0.24rem;
                display: flex;
                align-items: center;
                padding: 0 0.08rem;
                box-sizing: border-box;
                font-size: 0.14rem;
                color: #051a28;
                border: 1px solid #1cc1ff;
                border-radius: 2px;
                background: #1cc1ff;
                i {
                  // width: 0.16rem;
                  color: #051a28;
                  margin-right: 0;
                }
              }
              .btn {
                color: #051a28;
                font-size: 0.14rem;
                padding: 0.02rem 0.08rem 0.03rem;
                display: inline-block;
                @include backgroundColor("mainColor");
                border-radius: 0.02rem;
                margin-left: 0.08rem;
              }
              .icon {
                margin-left: 0.08rem;
                width: 0.16rem;
                height: 0.16rem;
                font-size: 0.16rem;
              }
            }
          }
        }
        .search {
          display: flex;
          padding: 0.16rem;
          /deep/ .el-icon-search {
            @include fontColor("mainColor");
          }
          .el-button {
            color: #051a28;
            margin-left: 0.16rem;
            @include borderColor("mainColor");
            @include backgroundColor("mainColor");
          }
        }
      }
      .copy-middle {
        display: flex;
        align-items: center;
        text-align: center;
        font-size: .14rem;
        .num {
          color: #fff;
          margin-bottom: .2rem;
        }
        .arrow {
          @include bgUrl("../images/", "/copy_arrow.png");
          background-repeat: no-repeat;
          background-size: 100% 100%;
          width: 1.36rem;
          height: .32rem;
          color: rgba(255, 255, 255, 0.6);
          text-align: center;
          line-height: .32rem;
        }
      }
      .copy-right {
        @include borderSolid(1px, "op2MainColor");
        border-right: none !important;
      }
    }
    /deep/ .mark-list {
      min-width: 2rem;
      max-width: 2.5rem;
      width: auto;
      .title {
        color: rgba(255, 255, 255, 0.8);
      }
    }
    /deep/ .list {
      height: 5rem;
      width: 100%;
      li {
        color: rgba(255, 255, 255, 0.8);
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
        word-break: break-all;
        box-sizing: border-box;
      }
    }
    /deep/ .task-list {
      color: rgba(255, 255, 255, 0.8);
      width: 3rem !important;
    }
    /deep/ .missionGroupWrap {
      width: 100%;
    }
  }
</style>
