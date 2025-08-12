<template>
  <el-dialog
    :title="editMissionRecords.missionRecordsId ? '编辑任务' : '新建任务'"
    :visible="visible"
    :modal="false"
    width="30%"
    class="createTaskDialog"
    @close="handleCancel"
  >
    <el-form
      ref="form"
      :model="taskForm"
      :rules="rules"
      label-position="top"
    >
      <el-form-item
        label="任务分组"
        prop="name"
      >
        <el-select
          v-model="taskForm.names"
          placeholder="请选择任务分组"
          allow-create
          filterable
          multiple
          style="width: 100%;"
          :multiple-limit="this.editMissionRecords.missionRecordsId ? 1 : 0"
          @change="selectTaskFormName"
        >
          <el-option
            v-for="item in taskOptions"
            :key="item.taskName"
            :label="item.taskName"
            :value="item.taskName"
          >
          </el-option>
        </el-select>
        <!-- <el-autocomplete
          v-model="taskForm.name"
          :fetch-suggestions="querySearch"
          value-key="taskName"
          placeholder="请选择分组"
        ></el-autocomplete> -->
      </el-form-item>
      <el-form-item
        prop="createTime"
        label="日期时间"
      >
        <el-date-picker
          v-model="taskForm.createTime"
          type="datetime"
          placeholder="请选择日期时间"
           value-format="yyyy-MM-dd HH:mm:ss"
          style="width: 50%;"
        ></el-date-picker>
      </el-form-item>
    </el-form>
    <span
      slot="footer"
      class="dialog-footer"
    >
      <el-button @click="handleCancel">取 消</el-button>
      <el-button
        type="primary"
        @click="handleSave"
      >保 存</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    typeActive: {
      type: Number,
      default: -1
    },
    tagId: {
      type: Number,
      default: -1
    },
    editMission: {
      type: Object,
      default: function() {
        return {};
      }
    },
    editMissionRecords: {
      type: Object,
      default: function() {
        return {};
      }
    }
  },
  data() {
    return {
      taskForm: {
        names: "",
        createTime: ""
      },
      rules: {
        names: [{ required: true, message: "请输入任务名称", trigger: "blur" }],
        createTime: [
          { required: true, message: "请选择日期时间", trigger: "change" }
        ]
      },
      taskOptions: [],  // 任务表单
      oldTaskOptions: [],  // 旧的任务分组名称
    };
  },
  mounted() {
    this.getTaskOption()
    this.isEdit()
  },
  methods: {
    // 任务分组刷选
    // querySearch(queryString, cb) {
    //   let taskOptions = this.taskOptions;
    //   let results = queryString ? taskOptions.filter(this.createFilter(queryString)) : taskOptions;
    //   // 调用 callback 返回建议列表的数据
    //   cb(results);
    // },
    // createFilter(queryString) {
    //   return (taskOptions) => {
    //     return (taskOptions.taskName.toLowerCase().indexOf(queryString.toLowerCase()) === 0);
    //   };
    // },
    // 是否是编辑情况
    isEdit() {
      if(this.editMissionRecords.missionRecordsId) {
        this.taskForm.names = [this.editMission.taskName]
        this.taskForm.createTime = this.editMissionRecords.createTime
      }
    },
    handleCancel() {
      this.$emit("handle-cancel");
    },
    handleSave() {
      if(!this.taskForm.names.length) {
        this.$message.warning("请选择任务分组");
        return
      }
      this.$refs.form.validate(valid => {
        if (valid) {
          if(this.editMissionRecords.missionRecordsId) {
            this.$emit("handle-edit", {
              missionRecordsId: this.editMissionRecords.missionRecordsId,
              ...this.taskForm
            });
          } else {
            this.$emit("handle-save", this.taskForm);
          }
        }
      });
    },
    getTaskOption() {
      this.$get("/dataCenter/getTaskMissions", {
        dataType: this.typeActive,
        tagId: this.tagId,
        name: ""
      }).then((res) => {
        if(res.code === 20000){
          if(!this.editMissionRecords.missionRecordsId && res.param.taskMissions.length) {
            this.taskOptions.push({
              taskName: "选择全部"
            })
          }
          this.taskOptions = this.taskOptions.concat(res.param.taskMissions)
        }
      })
    },
    // 选择任务分组
    selectTaskFormName(name) {
      if( this.editMissionRecords.missionRecordsId ) {
        this.taskForm.names = name
      } else {
        let allTaskName = []
        //保留所有值
        this.taskOptions.forEach((item, index) => {
          if(index !== 0) {
            allTaskName.push(item.taskName)
          }
        })
        if (name.includes('选择全部')) {  // 全部选择
          this.taskForm.names = allTaskName
          this.taskOptions.splice(0, 1, {
            taskName: "取消选择全部"
          })
        } else if (name.includes('取消选择全部')) {  // 取消全部选中
          this.taskForm.names = []
          this.taskOptions.splice(0, 1, {
            taskName: "选择全部"
          })
        } else if (!name.includes('取消选择全部') && !name.includes('选择全部')) {  // 点击其他项
          if (name.length === allTaskName.length) {
            this.taskOptions.splice(0, 1, {
              taskName: "取消选择全部"
            })
          } else {
            this.taskOptions.splice(0, 1, {
              taskName: "选择全部"
            })
          }
          this.taskForm.names = name
        }
      }
    }
  },
};
</script>

<style lang="scss" scoped>
  .createTaskDialog {
    /deep/ .el-form-item__label{
      @include fontColor("mainColor");
    }
    /deep/ .el-tag.el-tag--info {
      @include backgroundColor("op2MainColor");
      border: none;
      border-radius: 0;
    }
    /deep/ .el-select__tags-text {
      color: #fff;
    }
    /deep/ .el-select .el-tag__close.el-icon-close {
      background: none;
      @include fontColor("mainColor");
    }
    /deep/ .el-input.is-disabled .el-input__inner {
      background: none;
      &:hover {
        @include borderSolid(1px, "op2MainColor");
      }
    }
    /deep/ .el-select__input {
      @include fontColor("mainColor");
    }
  }
</style>