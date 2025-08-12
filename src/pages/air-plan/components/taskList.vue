<template>
  <div class="task-list-box">
    <!-- 批量删除按钮 -->
    <div
      v-if="this.isShowCheckbox"
      class="task-title"
    >
      <i
        class="el-icon-arrow-left left-go"
        @click="goback"
      ></i>
      <el-button
        class="delete-btn"
        @click="handleDelete(1, null)"
      >删除任务</el-button>
    </div>

    <!-- 标题 -->
    <div
      v-else
      class="task-title"
    >
      <div class="nav-info">
        <span>任务列表</span>
      </div>
      <div class="nav-btn">
        <img
          :src="require('./images/'+$store.state.themes+'/search.svg')"
          alt=""
          @click="search"
        >
        <img
          v-if="!isBatchTask || !isCreateTask"
          :src="require('./images/'+$store.state.themes+'/delete.svg')"
          alt=""
          @click="showCheckbox"
        >
      </div>
    </div>
    <!-- 任务搜索 -->
    <transition name="fade">
      <div
        class="search-box"
        v-if="search_start==true"
      >
        <el-input
          ref="searchInput"
          v-model="search_text"
          placeholder="请输入内容"
          @keyup.enter.native="searchTask"
        >
          <img
            slot="suffix"
            :src="require('./images/'+$store.state.themes+'/search.svg')"
            class="el-input__icon el-icon-search"
            @click="searchTask"
          />
        </el-input>
      </div>
    </transition>

    <!-- 新建任务按钮 -->
    <div
      class="button-container"
      v-if="currentNestId != null && !isBatchTask && !isCreateTask"
    >
      <el-button
        class="button"
        @click="createDialogVisible = true"
      >新建任务</el-button>
    </div>

    <!-- 标签筛选 -->
    <TagSelecter
      :groupData="groupData"
      :reset="currentNestId"
      @click="chooseTag"
    />

    <!-- 任务类型筛选 -->
    <div
      class="task-type"
      id="task-type"
    >
      <div
        class="type-logo"
        v-for="(item, i) in taskTypeList"
        :key="i"
        v-show="item.show"
      >
        <img
          :src="require('./images/' + $store.state.themes + '/' + item.imgurl + (item.active ? '2' : '1') + '.svg')"
          :title="item.name"
          @click="chooseType(item)"
        >
      </div>
    </div>

    <!-- 任务列表 -->
    <div class="task-box">
      <div
        :class="['task-item', {'active': currentTask == item.id}]"
        v-for="(item, i) in taskInfo"
        :key="i"
        v-show="show_type(item.type)"
      >
        <!-- v-show="canbe_show(item.name)" 动态检索 -->
        <el-radio
          v-if="isBatchTask || isCreateTask"
          v-model="item.currentSelectedTask"
          :label="item.id"
          @change="changeSelectTask(item)"
        ></el-radio>
        <el-checkbox
          :class="{'active': !isShowCheckbox}"
          @change="handleCheckTask(item.id)"
        ></el-checkbox>
        <div :class="['task-list', {'active': currentTask == item.id}]">
          <div
            class="info"
            @click="chooseTask(item.type, item.id, item)"
          >
            <div class="task-name">
              <span>{{item.name}}</span>
            </div>
            <span class="task-date">{{item.modifyTime.substring(0, 10) + '  '}}最后修改</span>
          </div>
          <div
            v-if="!isBatchTask || !isCreateTask"
            :class="['edit-btn', {'active': isShowCheckbox}]"
          >
            <img
              @click.stop="editTask(item.type, item.id, item)"
              :src="require('./images/'+$store.state.themes+'/edit.svg')"
              alt=""
            >
            <el-dropdown
              placement="bottom-start"
              trigger="click"
            >
              <span class="el-dropdown-link">
                <img
                  :src="require('./images/'+$store.state.themes+'/menu.svg')"
                  alt=""
                >
              </span>
              <el-dropdown-menu
                class="dropdown-menu"
                slot="dropdown"
              >
                <el-dropdown-item @click.native="copyTask(item.id)">复制任务</el-dropdown-item>
                <el-dropdown-item @click.native="deleteTask(item.id)">删除任务</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
        </div>
      </div>
    </div>

    <!-- 分页 -->
    <div class="pagination">
      <el-pagination
        @current-change="handleCurrentChange(currPage)"
        :current-page.sync="currPage"
        :page-size="pageSize"
        :pager-count="5"
        layout="prev, pager, next"
        :total="totalTask"
      >
      </el-pagination>
    </div>

    <!-- 新建任务-类型选择 -->
    <el-dialog
      :visible.sync="createDialogVisible"
      width="7.52rem"
      custom-class="createTaskModel"
      :modal="false"
    >
      <span
        class="model-title"
        slot="title"
      >
        <span class="titleText">请选择任务类型</span>
      </span>
      <div class="triangle-topLeft"></div>
      <div class="triangle-topRight"></div>
      <div class="triangle-bottomLeft"></div>
      <div class="triangle-bottomRight"></div>
      <div
        :class="['btn-container', {'disabled': item.disabled}]"
        v-for="(item, i) in taskTypeList"
        v-show="item.show"
        :key="i"
      >
        <el-button @click="createTask(item)">
          <span class="btn-type">
            <img
              :src="require('./images/'+ $store.state.themes + '/'  + item.imgurl + (item.disabled ? '1' : '2') + '.svg')"
              alt=""
            >
            <span style="margin-top:.1rem">{{item.name}}</span>
          </span>
        </el-button>
      </div>
      <div style="height:0;width:.96rem"></div>
      <div style="height:0;width:.96rem"></div>
      <div style="height:0;width:.96rem"></div>
      <div style="height:0;width:.96rem"></div>
      <div style="height:0;width:.96rem"></div>
    </el-dialog>
    <!-- 新建任务-任务名称 -->
    <el-dialog
      :visible.sync="createNameVisible"
      width="30%"
      custom-class="createNameModel"
      :modal="false"
    >
      <span
        class="model-title"
        slot="title"
      >请输入任务名称</span>
      <el-form ref="form">
        <el-form-item>
          <!-- @input="keyDown" -->
          <el-input
            type="text"
            v-model="taskName"
            @keyup.enter.native="onSubmit"
            ref="nameInput"
          ></el-input>
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            @click="onSubmit"
            class="create_btn"
          >立即创建</el-button>
          <el-button @click="createNameVisible = false">取消</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>

    <!-- 删除二次确认弹框 -->
    <el-dialog
      :visible.sync="isConform"
      width="30%"
      custom-class="conformModel"
      :modal="false"
    >
      <div class="stopTop">
        <img
          src="./images/warning.png"
          alt
        />
        <span>确定删除任务吗？</span>
      </div>
      <div class="stopcenter">
        <span></span>
      </div>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="isConform = false">取 消</el-button>
        <el-button
          type="primary"
          @click="deleteConform()"
        >确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
// import Pages from "../../../components/page/index";
import store from "../../../store/index";
import TagSelecter from "./common/tagSelecter.vue";
import { mapState } from "vuex";

export default {
  data() {
    return {
      seclectType: null,
      tagId: null,
      dialogVisible: false,
      createDialogVisible: false,
      createNameVisible: false,
      loading: false,
      taskInfo: [],
      airrouteInfo: [],
      taskName: "新建任务",
      fileList: null,
      currentType: null,
      currentTask: null,
      currentNestId: null,
      currentUnitId: null,
      uploadInfo: {},
      uploadUrl: null,
      showType: null,
      checkList: [], //任务勾选列表
      taskType: null, //任务类型
      isShowCheckbox: false,
      search_start: false, //任务搜索
      search_text: "", //搜索文本
      currPage: 1, //当前页码
      pageSize: 6, //单页数据量
      totalTask: null, //总页数
      allInfo: null, //全部信息，用于航线编辑
      isConform: false, //删除确认
      deleteType: 0, //1：批量删除 2：当然删除
      documentObj: null,
      groupData: [], //标签列表
      currentTag: 0, //当前选中标签
      // 任务模式列表
      taskTypeList: [
        // show: 是否显示当前模式入口, true: 显示, false: 隐藏
        // disabled: 是否禁用当前模式, true: 禁用, false: 启用
        // active: 是否筛选显示此模式任务, 请勿更改此项默认值
        {
          type: 3,
          name: "本地航线",
          show: true,
          disabled: false,
          active: false,
          imgurl: "local-type"
        },
        {
          type: 1,
          name: "全景采集",
          show: true,
          disabled: false,
          active: false,
          imgurl: "panorama-type"
        },
        {
          type: 2,
          name: "线状巡视",
          show: true,
          disabled: false,
          active: false,
          imgurl: "linear-type"
        },
        {
          type: 0,
          name: "航点飞行",
          show: true,
          disabled: false,
          active: false,
          imgurl: "point-type"
        },
        {
          type: 4,
          name: "动态规划",
          show: true,
          disabled: false,
          active: false,
          imgurl: "dynamic-type"
        },
        {
          type: 5,
          name: "精细巡检",
          show: false,
          disabled: false,
          active: false,
          imgurl: "accurate-type"
        },
        {
          type: 6,
          name: "正射影像",
          show: true,
          disabled: false,
          active: false,
          imgurl: "orthomorphism-type"
        },
        {
          type: 7,
          name: "倾斜摄影",
          show: true,
          disabled: false,
          active: false,
          imgurl: "tilt-type"
        },
        // {
        //   type: 8,
        //   name: '环绕飞行',
        //   show: true,
        //   disabled: false,
        //   active: false,
        //   imgurl: 'tilt-type',
        // },
        {
          type: 10,
          name: "变电站规划",
          show: true,
          disabled: false,
          active: false,
          imgurl: "substation-type"
        },
        // {
        //   type: 11,
        //   name: '环绕飞行',
        //   show: false,
        //   disabled: false,
        //   active: false,
        //   imgurl: 'surrounding-type',
        // },
        {
          type: 12,
          name: "通道巡视",
          show: false,
          disabled: false,
          active: false,
          imgurl: "substation-type"
        }
      ],
      selectedInfo: []
    };
  },
  props: {
    nestName: String,
    planInfo:{
      type:Object,
      default: function() {
        return {};
      }
    },
    nestId: Number,
    nestType: Number,
    unitId: Number,
    nestPosition: Array,
    mold: Number,
    nest: {
      type: Object,
      default: function() {
        return {};
      }
    },
    lastTimeSelectedTask: {
      type: Array,
      default: function() {
        return [];
      }
    },
  },
  watch: {
    nestId(id,oldId) {
      this.tagId = null;
      this.currentTask = null;
      this.currentNestId = id;
      //  只作用于周期计划
      if(!oldId && JSON.stringify(this.planInfo) != "{}"){
        console.log('id,oldId: ', id,oldId);
        this.search_start = true
        this.search_text = this.planInfo.taskName
        this.selectedInfo = [{
          nestId:this.planInfo.nestId,
          taskId:this.planInfo.taskId
        }]
        this.searchTask()
      }else{
        let data = {
          mold: this.mold,
          unitId: this.unitId,
          nestId: id,
          currPage: 1,
          pageSize: this.pageSize,
          keyword: this.search_text,
          tagId: this.tagId,
          taskType: this.seclectType
        };
        this.getTaskInfo(data);
      }
      // // console.log(this.currentNestId);
      this.getGroupList(id);
      
    },
    unitId(id) {},
    createNameVisible(value) {
      if (value) {
        setTimeout(() => {
          // this.$refs.nameInput.focus();
          this.$refs.nameInput.select();
        }, 100);
      }
    },
    search_start(value) {
      if (value) {
        setTimeout(() => {
          this.$refs.searchInput.focus();
        }, 100);
      }
    },
    lastTimeSelectedTask(value) {
      this.selectedInfo = value;
      this.computeSelectedTask();
    }
  },
  components: {
    // Pages,
    TagSelecter
  },
  computed: {
    ...mapState(["isBatchTask","isCreateTask"])
  },
  methods: {
    setSelectTaskInfo(info) {
      this.selectedInfo = info;
      let temp = [...this.taskInfo];
      if (!this.selectedInfo.some(item => item.nestId == this.nestId)) {
        temp &&
          temp.forEach(taskItem => {
            taskItem.currentSelectedTask = "";
          });
      }
      this.taskInfo = [...temp];
    },
    changeSelectTask(item) {
      if(this.isCreateTask){
        this.selectedInfo = []
        this.selectedInfo.push({
          nestUuid: this.nest.uuid,
          nestId: this.nestId,
          nestName: this.nestName,
          nestType: this.nestType,
          taskId: item.id,
          taskName: item.name
        });
      }else{
        if (!this.selectedInfo.some(info => info.nestId == this.nestId)) {
          this.selectedInfo.push({
            nestUuid: this.nest.uuid,
            nestId: this.nestId,
            nestName: this.nestName,
            nestType: this.nestType,
            taskId: item.id,
            taskName: item.name
          });
        } else {
          this.selectedInfo.forEach((info, index) => {
            if (info.nestId == this.nestId) {
              this.selectedInfo.splice(index, 1, {
                nestId: this.nestId,
                nestName: this.nestName,
                nestType: this.nestType,
                taskId: item.id,
                taskName: item.name
              });
            }
          });
        }
      }
      this.$emit("selectTask", this.selectedInfo);
      let temp = [...this.taskInfo];
      temp &&
        temp.forEach(taskItem => {
          taskItem.currentSelectedTask = item.id;
        });
      this.taskInfo = [...temp];
      this.chooseTask(item.type, item.id, item, true)
    },
    getdata(evt) {
      // console.log(evt);
      //这里evt后续的内容根据具体的定义变量而定
    },
    datadragEnd(evt) {
      this.data.forEach((item, index) => {
        item.groupOrder = index;
      });
      // console.log(this.data)
      // console.log("拖动前的索引 :" + evt.oldIndex);
      // console.log("拖动后的索引 :" + evt.newIndex);
    },
    // 获取标签列表
    getGroupList(id) {
      this.groupData = [];
      this.$post("/sysTag/listSysTagBy", {
        nestId: id,
        unitId: this.unitId === -1 ? undefined : this.unitId
      }).then(res => {
        if (res.code == 20000) {
          let sysTagEntityList = res.param.sysTagEntityList;
          sysTagEntityList.forEach(item => {
            this.groupData.push({
              name: item.name,
              id: item.id,
              seq: item.seq
            });
          });
          function compare(property) {
            return function(a, b) {
              var value1 = a[property];
              var value2 = b[property];
              return value1 - value2;
            };
          }
          this.groupData = this.groupData.sort(compare("seq"));
          this.groupData.splice(0, 0, { name: "全部分组", id: null });
        }
      });
    },
    // 筛选标签
    chooseTag(value) {
      // console.log(value);
      this.tagId = value.id;
      let data = {
        mold: this.mold,
        unitId: this.unitId,
        nestId: this.currentNestId,
        currPage: 1,
        pageSize: this.pageSize,
        keyword: null,
        tagId: this.tagId,
        taskType: this.seclectType
      };
      this.getTaskInfo(data);
    },
    computeSelectedTask() {
      this.selectedInfo.forEach(item => {
        if (item.nestId == this.nestId) {
          this.taskInfo.length &&
            this.taskInfo.forEach(taskItem => {
              taskItem.currentSelectedTask = item.taskId;
              if (item.taskId == taskItem.id) {
                this.chooseTask(taskItem.type, taskItem.id, taskItem, true)
              }
            });
        }
        // if (this.taskInfo && this.taskInfo.length && !this.taskInfo.some(taskItem => taskItem.id == item.taskId)) { // 当前任务列表没有选中任务的话，地图上默认显示第一个任务信息
        //   this.chooseTask(this.taskInfo[0].type, this.taskInfo[0].id, this.taskInfo[0], true)
        // }
      });
    },
    //获取基站对应的任务信息
    getTaskInfo(data) {
      if (data.currPage < 0) return;
      this.taskInfo = [];
      // const url = `/task/list/task/of/manage/${this.params(obj)}`;
      this.$get("/task/list/task/of/manage/", {
        ...data,
        nestId: this.mold === 0 ? data.nestId : undefined
      }).then(res => {
        this.taskInfo = [...res.param.taskEntityIPage.records];
        this.totalTask = res.param.taskEntityIPage.total;
        this.computeSelectedTask();
        if (res.param.taskEntityIPage.records.length == 0) {
          data.currPage = data.currPage - 1;
          this.getTaskInfo(data);
        }
      });
    },
    //任务列表分页
    handleCurrentChange(currPage) {
      // console.log(currPage);
      this.currPage = currPage;
      let data = {
        mold: this.mold,
        unitId: this.unitId,
        nestId: this.currentNestId,
        currPage: currPage,
        pageSize: this.pageSize,
        keyword: this.search_text,
        tagId: this.tagId,
        taskType: this.seclectType
      };
      this.getTaskInfo(data);
    },
    //切换航线规划
    go_contrl(createTaskInfo) {
      this.createNameVisible = false;
      // this.$router.push({
      // name:'misstion-contrl',
      //     params: {
      //       createTaskInfo
      //     }
      // });
      this.$emit("createTaskInfo", createTaskInfo);
    },
    showCheckbox() {
      this.isShowCheckbox = true;
      this.checkList = [];
    },
    goback() {
      this.isShowCheckbox = false;
    },
    //搜索任务
    search() {
      this.search_start = !this.search_start;
    },
    //匹配搜索
    canbe_show(name) {
      if (this.search_text != "") {
        if (name.search(this.search_text) != -1) {
          return true;
        } else {
          return false;
        }
      } else {
        return true;
      }
    },
    //后台查询查询任务
    searchTask() {
      let data = {
        mold: this.mold,
        unitId: this.unitId,
        nestId: this.currentNestId,
        currPage: 1,
        pageSize: this.pageSize,
        keyword: this.search_text,
        tagId: this.tagId,
        taskType: this.seclectType
      };
      this.getTaskInfo(data);
    },
    //勾选任务
    handleCheckTask(id) {
      for (let i = 0; i < this.checkList.length; i++) {
        if (id == this.checkList[i]) {
          this.checkList.splice(i, 1);
          // console.log("handleCheckTask", this.checkList);
          return;
        }
      }
      this.checkList.push(id);
      // console.log("handleCheckTask", this.checkList);
    },
    //删除信息
    handleDelete(type, id) {
      if (type == 1 && this.checkList.length == 0) {
        this.msgWarning("请先勾选任务！");
        return;
      }
      this.isConform = true;
      this.deleteType = type;
      this.deleteId = id;
    },
    deleteConform() {
      if (this.deleteType == 1) {
        this.deleteTasks();
      }
      if (this.deleteType == 2) {
        this.deleteTask(this.deleteId);
      }
    },
    //批量删除勾选任务
    deleteTasks() {
      if (this.checkList.length == 0) return;
      let taskIdList = this.checkList;
      this.axios
        .delete("/task/batch/delete/task", {
          data: taskIdList
        })
        .then(res => {
          // console.log("delete", res);
          if (res.code == 20000) {
            taskIdList.forEach(id => {
              if (id == this.currentTask) {
                this.$emit("removeCurrentAir");
              }
            });
            this.msgSuccess(res.msg);
            let data = {
              mold: this.mold,
              unitId: this.unitId,
              nestId: this.currentNestId,
              currPage: this.currPage,
              pageSize: this.pageSize,
              keyword: this.search_text,
              tagId: this.tagId,
              taskType: this.seclectType
            };
            this.getTaskInfo(data);
            this.$emit("handleUpdateTask", taskIdList);
            this.checkList = [];
          } else {
            this.msgError(res.msg);
          }
          this.isConform = false;
        });
    },
    // 上传航线
    submitUpload() {
      // this.uploadUrl = 'http://${BaseUrl}/airLine/import/point/cloud';
      this.uploadInfo = { nestId: this.currentNestId, airLineType: 1 };
      this.loading = true;
      this.$refs.upload.submit();
    },
    // 创建任务，提交任务名称
    onSubmit() {
      this.createNameVisible = false;
      const currentDate = new Date().toLocaleDateString();
      let createTaskInfo = {
        nestId: this.currentNestId,
        unitId: this.unitId,
        name: this.taskName,
        lastModifyDate: currentDate,
        taskType: this.taskType,
        showNestTask: false
      };
      let poistion = this.nestPosition;
      let taskType = this.taskType;
      let nestType = this.nestType;
      let nest = this.nest;
      sessionStorage.removeItem("createTaskInfo");
      sessionStorage.removeItem("search");
      sessionStorage.setItem("nestPosition", JSON.stringify(poistion));
      if(this.taskType === 8){
      // if (this.taskType == 7 || this.taskType === 8) {
        sessionStorage.setItem(
          "createTaskInfo",
          JSON.stringify(createTaskInfo)
        );
        this.$router.push({
          name: "misstionPage",
          params: {
            poistion,
            taskType,
            createTaskInfo,
            nestType,
            nest,
            mold: this.mold
          }
        });
      }
      this.go_contrl(createTaskInfo);
      this.$emit("showNestTask", createTaskInfo);
    },
    findAndPush(id) {
      const currentDate = new Date().toLocaleDateString();
      // console.log('submit!', this.taskName, currentDate);
      let createTaskInfo = {
        nestId: this.currentNestId,
        unitId: this.unitId,
        name: this.taskName,
        lastModifyDate: currentDate,
        taskType: 6,
        showNestTask: false
      };
      sessionStorage.removeItem("createTaskInfo");
      sessionStorage.removeItem("search");
      sessionStorage.setItem("search", id);
      sessionStorage.setItem("createTaskInfo", JSON.stringify(createTaskInfo));
      this.$router.push({
        name: "misstionPage",
        params: {}
      });
    },
    handleRemove(file, fileList) {
      // console.log(file, fileList);
    },
    handlePreview(file) {
      // console.log(file);
    },
    handleSuccess() {
      this.loading = false;
      this.dialogVisible = false;
      this.fileList = null;
    },
    //任务类型筛选
    chooseType(item) {
      let data = {};
      if (item.active) {
        // 取消筛选
        // this.showType = null;
        item.active = false;
        data = {
          mold: this.mold,
          unitId: this.unitId,
          nestId: this.currentNestId,
          currPage: 1,
          pageSize: this.pageSize,
          keyword: null,
          tagId: this.tagId
        };
        this.seclectType = null;
      } else {
        // 筛选
        // this.showType = item.type;
        this.taskTypeList.forEach(item => {
          item.active = false;
        });
        item.active = true;
        this.seclectType = item.type;
        data = {
          mold: this.mold,
          unitId: this.unitId,
          nestId: this.currentNestId,
          currPage: 1,
          pageSize: this.pageSize,
          keyword: null,
          tagId: this.tagId,
          taskType: item.type
        };
      }
      this.getTaskInfo(data);
    },
    // 任务列表筛选显示
    show_type(taskTypeId) {
      if (this.showType != null) {
        if (taskTypeId == this.showType) {
          return true;
        } else {
          return false;
        }
      } else {
        return true;
      }
    },
    //选择任务
    chooseTask(type, id, item, selectTask) {
      if (this.currentTask == id) return;
      if ((this.isBatchTask || this.isCreateTask) && !selectTask) { // 批量任务直接点击任务执行勾选操作，勾选时执行点击就不用再走这里
        this.changeSelectTask(item)
      }
      this.currentTask = id;
      // console.log('chooseTask', type, id);
      switch (type) {
        case 0:
          this.choosePointTask(id);
          break;
        case 1:
          this.choosePanoramaTask(id);
          break;
        case 2:
          this.choosePanoramaTask(id);
          break;
        case 3:
          this.choosePointTask(id);
          break;
        case 4:
          this.chooseDynamicTask(id);
          break;
        case 5:
          this.chooseFineInspection(id);
          break;
        case 6:
        case 7:
          this.chooseUnifyTask(id);
          break;
        case 10:
          this.chooseSubstationTask(id, item);
        default:
          break;
      }
    },
    async chooseFineInspection(id) {
      try {
        const { code, param, msg } = await this.$get(
          `task/find/fine/insp/task/details/${id}`
        );
        if (code === 20000) {
          let taskDetailsDto = param.fineInspTaskDto;
          let airInfo = {
            pointCount: taskDetailsDto.pointCount,
            predictMiles: taskDetailsDto.predictMiles,
            predictFlyTime: taskDetailsDto.predictFlyTime,
            photoCount: taskDetailsDto.photoActionCount
          };
          let { routeMap } = taskDetailsDto,
            routeArr = [];
          Object.keys(routeMap).forEach(key => {
            if (routeMap[key]) {
              routeArr = routeArr.concat(routeMap[key]);
            }
          });
          this.$emit("airInfo", airInfo);
          this.handleAirroute(routeArr, 2);
          // console.log("param: ", param.unifyTaskDto.unifyAirLineJson);
        } else {
          this.$message.error(msg);
        }
      } catch (e) {
        console.log(e);
        this.$message.error("查询错误，请联系管理员！");
      }
    },
    choosePointTask(id) {
      this.$get(`/task/find/task/details/${id}`).then(res => {
        // console.log(res);
        if (res.code != 20000) {
          // this.$emit('removeAir', 1)
          let airInfo = null;
          this.$emit("airInfo", airInfo);
          return;
        }
        let taskDetails = res.param.taskDetailsDto;
        //航线相关信息
        let airInfo = {
          pointCount: taskDetails.pointCount,
          predictMiles: taskDetails.predictMiles,
          predictFlyTime: taskDetails.predictFlyTime,
          photoCount: taskDetails.photoCount
        };
        this.$emit("airInfo", airInfo);
        //航线详细航点信息
        this.airrouteInfo = taskDetails.airLineMap;
        if (this.airrouteInfo.length == 0) {
          console.log("no airroute");
          return;
        }
        // if(this.taskType!=4){
        for (let key in this.airrouteInfo) {
          // console.log(this.airrouteInfo[key]);
          this.handleAirroute(this.airrouteInfo[key], taskDetails.airLineType);
        }
        // }
      });
    },
    async choosePanoramaTask(id) {
      // this.currentTask = id;
      try {
        const { code, param, msg } = await this.$get(
          `task/find/unify/task/detail/${id}`
        );
        if (code === 20000) {
          const { unifyTaskDto } = param;
          this.$emit("handlePanoramaTask", unifyTaskDto);
        } else {
          this.$message.error(msg);
        }
      } catch (e) {
        console.log(e);
        this.$message.error("查询错误，请联系管理员！");
      }
    },
    chooseDynamicTask(id) {
      this.$get(`/task/find/task/details/${id}`).then(res => {
        // console.log(res);
        if (res.code == 20000) {
          let taskDetailsDto = res.param.taskDetailsDto;
          //航线相关信息
          let airInfo = {
            pointCount: taskDetailsDto.pointCount,
            predictMiles: taskDetailsDto.predictMiles,
            predictFlyTime: taskDetailsDto.predictFlyTime,
            photoCount: taskDetailsDto.photoCount
          };
          const { airLineMap, airLineType } = taskDetailsDto;
          this.$emit("airInfo", airInfo);
          for (let key in airLineMap) {
            this.handleAirroute(airLineMap[key], airLineType);
          }
        }
      });
    },
    async chooseUnifyTask(id) {
      const { code, param, msg } = await this.$get(
        `task/find/unify/task/detail/${id}`
      );
      if (code === 20000) {
        const { unifyTaskDto } = param;
        this.$emit("handleUnifyTask", unifyTaskDto);
      } else {
        this.msgError(msg);
      }
    },
    chooseSubstationTask(id, item) {
      // console.log(id, item);
      const SUB_LOCAL = 0,
        SUB_DYNAMIC = 1;
      if (item.subType === SUB_LOCAL) {
        this.choosePointTask(id);
      } else if (item.subType === SUB_DYNAMIC) {
        this.chooseDynamicTask(id);
      }
    },
    //处理航线信息
    handleAirroute(airrouteInfo, airLineType) {
      let fromatData = [],
        airPointList = [];
      let airData =
        typeof airrouteInfo === "string"
          ? eval("(" + airrouteInfo + ")")
          : airrouteInfo;
      if (airLineType == 3) {
        airData.forEach(item => {
          airPointList.push(
            item.wayPointLongitude,
            item.wayPointLatitude,
            item.wayPointAltitude
          );
        });
      } else {
        console.log(airData);
        airData.forEach(item => {
          airPointList.push(
            item.aircraftLocationLongitude,
            item.aircraftLocationLatitude,
            item.aircraftLocationAltitude
          );
        });
      }
      // console.log(airPointList);
      this.$emit("airrouteInfo", airPointList);
    },
    getMockTaskInfo() {
      this.taskInfo = [
        {
          name: "任务名称0001",
          date: "2020/08/20"
        },
        {
          name: "任务名称0002",
          date: "2020/08/21"
        },
        {
          name: "任务名称0003",
          date: "2020/08/22"
        }
      ];
    },
    async editPanoramaAirLine(id) {
      try {
        const { code, param, msg } = await this.$get(
          `task/find/unify/task/detail/${id}`
        );
        if (code === 20000) {
          const { unifyTaskDto } = param;
          this.taskType = unifyTaskDto.taskType;
          this.$emit(
            "handleEditPanoramaAriLine",
            unifyTaskDto,
            this.currentNestId
          );
        } else {
          this.$message.error(msg);
        }
      } catch (e) {
        this.$message.error("查询错误，请联系管理员！");
      }
    },
    // 编辑任务
    editTask(type, id, item) {
      console.log("editTask", type);
      switch (type) {
        case 0:
          this.editPointTask(id);
          break;
        case 1:
          this.editPanoramaAirLine(id);
          break;
        case 2:
          this.editLinearTask(id);
          break;
        case 3:
          this.editPointTask(id);
          this.chooseTask(type, id);
          break;
        case 4:
          this.editDynamicTask(id);
          // this.chooseTask(type, id);
          break;
        case 5:
          this.editFineInspectTask(id);
          // this.chooseTask(type, id);
          break;
        case 6:
        case 7:
          this.editOrthTask(id, item);
          break;
        // case 7:
        //   this.findAndPush(id);
        //   break;
        case 10:
          this.editSubstationTask(id, item);
        default:
          break;
      }
      // this.chooseTask(type, id);
    },
    async editOrthTask(id, item) {
      try {
        const { code, param, msg } = await this.$get(
          `task/find/unify/task/detail/${id}`
        );
        if (code === 20000) {
          this.allInfo = param.unifyTaskDto;
          this.allInfo.name = this.allInfo.taskName;
          this.$emit("allInfo", this.allInfo, this.currentNestId);
          let createTaskInfo = {
            nestId: this.currentNestId,
            name: this.taskName,
            taskType: this.allInfo.taskType,
            showNestTask: false
          };
          this.$emit("showNestTask", createTaskInfo);
          this.$emit("handleEditFineInspection", "showToolbarOrth");
        } else {
          this.$message.error(msg);
        }
      } catch (e) {
        // console.log(e);
        this.$message.error("查询错误，请联系管理员！");
      }
      // console.log(id, createTaskInfo, item);
    },
    async editFineInspectTask(id) {
      try {
        const { code, param, msg } = await this.$get(
          `task/find/fine/insp/task/details/${id}`
        );
        if (code === 20000) {
          this.allInfo = param.fineInspTaskDto;
          let fpr = param.fineParseResDto;
          this.allInfo.towerList = fpr.towerList;
          this.allInfo.zipId = fpr.zipId;
          this.allInfo.zipName = fpr.zipName;
          this.allInfo.name = this.allInfo.taskName;
          let taskType = param.fineInspTaskDto.taskType;
          this.$emit("allInfo", this.allInfo, this.nestId);
          let createTaskInfo = {
            nestId: this.currentNestId,
            name: this.taskName,
            taskType: taskType,
            showNestTask: false
          };
          this.$emit("showNestTask", createTaskInfo);
          this.$emit("handleEditFineInspection", "showToolbarFine");
        } else {
          this.$message.error(msg);
        }
      } catch (e) {
        console.log(e);
        this.$message.error("查询错误，请联系管理员！");
      }
    },
    editDynamicTask(id) {
      let taskType = -1;
      this.$get(`/task/find/unify/detail/line/points/${id}`).then(res => {
        // console.log(res);
        if (res.code != 20000) {
          // console.log("no info");
          return;
        }
        this.allInfo = res.param.taskDetailsDto;
        this.allInfo.highestAlt = res.param.highestAlt;
        taskType = res.param.taskDetailsDto.taskType;
        this.$emit("allInfo", this.allInfo, this.nestId);
        let createTaskInfo = {
          nestId: this.currentNestId,
          name: this.taskName,
          taskType: taskType,
          showNestTask: false
        };
        this.$emit("showNestTask", createTaskInfo);
      });
    },
    editLinearTask(id) {
      this.$get(`task/find/unify/task/detail/${id}`).then(res => {
        // console.log(res);
        if (res.code != 20000) {
          // console.log('no info');
          this.msgError(res.msg);
          return;
        }
        this.allInfo = res.param.unifyTaskDto;
        this.taskType = res.param.unifyTaskDto.taskType;
        this.$emit("allInfo", this.allInfo, this.nestId);
        let createTaskInfo = {
          nestId: this.currentNestId,
          name: this.taskName,
          taskType: this.taskType,
          showNestTask: false
        };
        this.$emit("showNestTask", createTaskInfo);
      });
    },
    editPointTask(id) {
      this.$get(`/task/find/task/details/${id}`).then(res => {
        if (res.code != 20000) {
          // console.log('no info');
          this.msgError(res.msg);
          return;
        }
        this.allInfo = res.param.taskDetailsDto;
        if (res.param.highestAlt) {
          this.allInfo.highestAlt = res.param.highestAlt;
        }
        this.taskType = res.param.taskDetailsDto.taskType;
        this.$emit("allInfo", this.allInfo, this.nestId);
        let createTaskInfo = {
          nestId: this.currentNestId,
          name: this.taskName,
          taskType: this.taskType,
          showNestTask: false
        };
        this.$emit("showNestTask", createTaskInfo);
      });
    },
    editSubstationTask(id, item) {
      const SUB_LOCAL = 0,
        SUB_DYNAMIC = 1;
      if (item.subType === SUB_LOCAL) {
        this.editPointTask(id);
      } else if (item.subType === SUB_DYNAMIC) {
        this.editDynamicTask(id);
      }
    },
    createTask(item) {
      if (item.disabled) return;
      this.createDialogVisible = false;
      this.createNameVisible = true;
      this.taskType = item.type;
      this.taskName = "新建" + item.name + "任务";
    },
    copyTask(id) {
      this.$post(`/task/copy/task/${id}`).then(res => {
        if (res.code == 20000) {
          let data = {
            mold: this.mold,
            unitId: this.unitId,
            nestId: this.currentNestId,
            currPage: this.currPage,
            pageSize: this.pageSize,
            keyword: this.search_text,
            tagId: this.tagId,
            taskType: this.seclectType
          };
          this.getTaskInfo(data);
          this.$emit("handleUpdateTask");
        }
      });
    },
    //删除任务
    deleteTask(id) {
      this.axios.delete(`/task/delete/task/${id}`).then(res => {
        if (res.code == 20000) {
          this.msgSuccess(res.msg);
          let data = {
            mold: this.mold,
            unitId: this.unitId,
            nestId: this.currentNestId,
            currPage: this.currPage,
            pageSize: this.pageSize,
            keyword: this.search_text,
            tagId: this.tagId,
            taskType: this.seclectType
          };
          this.getTaskInfo(data);
          if (this.currentTask == id) {
            this.$emit("removeCurrentAir");
          }
          this.$emit("handleUpdateTask", [id]);
        } else {
          this.msgError(res.msg);
        }
        this.isConform = false;
      });
    },
    exportTask(id) {
      // console.log("exportTask", id);
      this.msgWarning("暂不支持导出");
    },
    // 列表刷新
    refreshTaskList() {
      let data = {
        mold: this.mold,
        unitId: this.unitId,
        nestId: this.currentNestId,
        currPage: this.currPage,
        pageSize: this.pageSize,
        keyword: this.search_text,
        tagId: this.tagId,
        taskType: this.seclectType
      };
      this.getTaskInfo(data);
      this.currentTask = null;
      this.$emit("handleUpdateTask");
    },

    // 只能输入汉字、英文、数字, 限制输入特殊字符
    keyDown() {
      this.taskName = this.taskName.replace(
        /[^\a-\z\A-\Z0-9\u4E00-\u9FA5]/g,
        ""
      );
      this.taskName = this.taskName.replace(
        /[`~!@#$%^&*()_\-+=<>?:"{}|,.\/;'\\[\]·~！@#￥%……&*（）——\-+={}|《》？：“”【】、；‘’，。、]/g,
        ""
      );
    },
    //成功消息
    msgSuccess(msg) {
      this.$message({
        message: msg,
        type: "success",
        duration: 2000
      });
    },
    //警告消息
    msgWarning(msg) {
      this.$message({
        message: msg,
        type: "warning",
        duration: 2000
      });
    },
    //错误消息
    msgError(msg) {
      this.$message({
        message: msg,
        type: "error",
        duration: 2000
      });
    },
    //监听鼠标滚轮事件
    setScroolFun() {
      this.documentObj = document.getElementById("task-type"); // 获取DOM元素节点
      this.documentObj.addEventListener(
        "DOMMouseScroll",
        this.handlerMouserScroll,
        false
      );
      this.documentObj.addEventListener(
        "mousewheel",
        this.handlerMouserScroll,
        false
      );
    },
    handlerMouserScroll(event) {
      let detail = event.wheelDelta || event.detail;
      let moveForwardStep = -1;
      let moveBackStep = 1;
      let step = 0;
      step = detail > 0 ? moveForwardStep * 10 : moveBackStep * 10;
      this.documentObj.scrollLeft = this.documentObj.scrollLeft + step;
    }
  },
  mounted() {
    // this.getMockData();
    this.setScroolFun();
    let btnshow = JSON.parse(localStorage.getItem("btnshow"));
    btnshow.forEach((item, i) => {
      this.taskTypeList.forEach((items, i) => {
        if (item.name == items.name) {
          items.show = item.active;
        }
      });
    });
    if(JSON.stringify(this.planInfo) == '{}'){
      this.selectedInfo = this.lastTimeSelectedTask;
      this.computeSelectedTask();
    }
  },
  beforeDestroy() {
    if (!this.documentObj) return;
    this.documentObj.removeEventListener(
      "DOMMouseScroll",
      this.handlerMouserScroll
    );
    this.documentObj.removeEventListener(
      "mousewheel",
      this.handlerMouserScroll
    );
  }
};
</script>
<style lang="scss" scoped>
::-webkit-scrollbar {
  display: none;
}
.task-list-box {
  width: 100%;
  height: 100%;
  // z-index: 401;
  position: relative;
  @include borderSolidRight(1px, "op2MainColor");
  // box-sizing: border-box;
  .task-title {
    height: 0.4rem;
    display: flex;
    padding-left: 0 16px;
    align-items: center;
    @include borderSolidBottom(1px, "op2MainColor");
    justify-content: space-between;
    @include backgroundColor("op04MainColor");
    .left-go {
      float: left;
      width: 0.2rem;
      height: 0.2rem;
      padding-left: 0.08rem;
      cursor: pointer;
      @include fontColor("mainColor");
    }
    .delete-btn {
      width: 50%;
      height: 66%;
      line-height: 0;
      padding: 0;
      margin: 0 0.16rem;
      // margin-right: 7%;
      border-radius: 4px;
      color: #fff;
      text-align: center;
      background: rgb(218, 38, 38);
      border: rgba(236, 25, 25, 1);
    }
    .nav-info {
      width: 80%;
      padding-left: 16px;
    }
    .nav-btn {
      display: inherit;
      margin: auto;
      padding-right: 0.16rem;
      img {
        float: right;
        width: 0.16rem;
        height: 0.16rem;
        padding-left: 0.08rem;
        cursor: pointer;
      }
    }
  }
  .button-container {
    height: 0.48rem;
    line-height: 0.48rem;
    @include borderSolidBottom(1px, "op2MainColor");
    .button {
      width: calc(100% - 0.32rem);
      height: 66%;
      line-height: 0;
      padding: 0;
      margin: 0 0.16rem;
      border-radius: 0.04rem;
      color: #000;
      text-align: center;
      @include backgroundColor("mainColor");
      @include borderColor("mainColor");
    }
  }
  .task-type {
    height: 0.4rem;
    display: flex;
    align-items: center;
    @include borderSolidBottom(1px, "op2MainColor");
    overflow-x: auto;
    width: 100%;
    .type-logo {
      width: 0.4rem;
      cursor: pointer;
    }
    img {
      width: 0.3rem;
      height: 0.3rem;
      padding-left: 8px;
    }
  }
  .task-box {
    max-height: 66vh;
    overflow: auto;
  }
  .task-item {
    // @include backgroundColor("op2MainColor")
    height: 1rem;
    display: flex;
    align-items: center;
    @include borderSolidBottom(1px, "op2MainColor");
    &.active {
      @include backgroundColor("op1MainColor");
    }
    /deep/.el-checkbox {
      margin: auto auto auto 0.1rem;
      &.active {
        display: none;
      }
      .el-checkbox__input {
        // width: 0.2rem;
        // height: 0.2rem;
        .el-checkbox__inner {
          background: none;
          @include borderSolid(0.012rem, "op6MainColor");
        }
      }
      .is-checked .el-checkbox__inner {
        @include backgroundColor("op2MainColor");
      }
    }
    .task-list {
      display: flex;
      padding: 0.16rem;
      width: 100%;
      &.active {
        .info {
          .task-name {
            @include fontColor("mainColor");
          }
          .task-date {
            @include fontColor("op6MainColor");
          }
        }
      }
      .info {
        width: 90%;
        font-family: Microsoft YaHei;
        cursor: pointer;
        .task-name {
          font-size: 0.16rem;
          font-weight: 300;
          line-height: 0.21rem;
          padding-bottom: 0.08rem;
          color: rgba(255, 255, 255, 1);
        }
        .task-date {
          font-size: 0.14rem;
          font-weight: 300;
          line-height: 0.19rem;
          color: rgba(255, 255, 255, 0.6);
        }
      }
      .edit-btn {
        display: inherit;
        width: 20%;
        margin: auto;
        padding: 0;
        float: right;
        &.active {
          display: none;
        }
        img {
          // width: 0.2rem;
          height: 0.2rem;
          padding-left: 0.06rem;
          padding-right: 0.02rem;
          cursor: pointer;
        }
      }
    }
  }
  .pagination {
    width: 100%;
    height: 0.36rem;
    padding-bottom: 0.64rem;
    position: absolute;
    bottom: 0;
    @include backgroundColor("op1MainColor");
    @include borderSolidTop(1px, "op2MainColor");
    // align-items: center;
    //分页
    /deep/.el-pagination {
      display: block;
      float: right;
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
  }
}
.el-popper {
  margin-left: 45px;
  margin-top: -20px !important;
  /deep/.popper__arrow {
    display: none;
  }
}
.dropdown-menu {
  width: 120px;
  background: rgba(5, 29, 40, 1);
  border: none;
  .el-dropdown-menu__item {
    list-style: none;
    line-height: 36px;
    padding: 0 20px;
    margin: 0;
    font-size: 14px;
    @include fontColor("mainColor");
    cursor: pointer;
    outline: 0;
  }
  .el-dropdown-menu__item:hover {
    @include fontColor("mainColor");
    @include backgroundColor("op1MainColor");
  }
}
.operation {
  display: block;
  width: 120px;
  height: 112px;
  background: rgba(5, 29, 40, 1);
  .operation-btn {
    width: 32%;
    text-align: center;
    vertical-align: middle;
    margin: auto;
    cursor: pointer;
  }
}
//任务名称弹框
.task-list-box {
  /deep/.createNameModel {
    // background: rgba(5, 29, 40, 1);
    // @include borderSolid(1px, "op2MainColor", important);
    margin-top: 30vh !important;
    .model-title {
      // font-size: 0.16rem;
      // font-weight: 300;
      // line-height: 0.2rem;
      // color:rgba(255, 255, 255, 0.8);
    }
    .el-dialog__headerbtn {
      // font-size: 0.16rem;
      // height: 0.4rem;
      // top: 0;
    }
    // .el-dialog__header {
    //   padding: 0.1rem 0.2rem 0.1rem;
    //   @include borderSolidBottom(1px, "op3MainColor");
    // }
    // .el-dialog__body {
    //   padding: 0.3rem 0.6rem 0.1rem;
    // }
    // .el-form-item {
    //   margin-bottom: 0.25rem;

    // }
    .el-button {
      float: right;
      font-size: 0.14rem;
      line-height: 0.1rem;
      background: none;
      margin-left: 0.1rem;
      @include fontColor("op6MainColor");
      @include borderSolid(1px, "op6MainColor");
    }
    .el-input {
      font-size: 0.14rem;
    }
    .el-input__inner {
      background: none;
      border-radius: 0;
      color: rgba(255, 255, 255, 0.8);
      @include borderSolid(1px, "op2MainColor");
    }
    .el-input__inner:focus {
      color: rgba(255, 255, 255, 0.9);
      @include borderSolid(1px, "op2MainColor");
    }
    .create_btn {
      @include backgroundColor("mainColor");
      span {
        color: #051d28;
      }
    }
  }
}
//任务搜索框
.search-box /deep/ {
  display: flex;
  width: 100%;
  // height: 0.48rem;
  // @include borderSolidBottom(1px, "op2MainColor");
  .el-input__icon {
    height: 100%;
    width: 0.16rem;
    text-align: center;
    line-height: 0.4rem;
    padding-right: 0.16rem;
    cursor: pointer;
  }
  .el-input__inner {
    height: 0.5rem;
    padding: 0.1rem 0.16rem 0.1rem 0.16rem;
    color: #fff;
    background-color: transparent;
    text-align: left;
    // border-bottom: 1px solid rgba(16, 26, 25, 0.2);
    @include backgroundColor("op1MainColor");
    border-radius: 0;
    @include borderColor("op6MainColor");
  }
  .el-input__inner:focus {
    @include borderColor("op6MainColor");
    @include borderSolid(1px, "op2MainColor");
  }
}

//确认删除
/deep/.conformModel {
  background: rgba(5, 29, 40, 1);
  margin-top: 30vh !important;
  .el-button {
    background: none;
    margin-right: 0.1rem;
    @include borderSolid(1px, "op2MainColor");
  }
  span {
    @include fontColor("mainColor");
  }
  .stopTop {
    display: flex;
    align-items: center;

    margin-left: 0.3rem;
    margin-bottom: 0.1rem;
    img {
      margin-right: 0.1rem;
    }
    span {
      color: rgba(255, 255, 255, 1);
      letter-spacing: 2px;
    }
  }
  .stopcenter {
    margin-left: 0.6rem;
    span {
      color: rgba(255, 255, 255, 0.6);
    }
  }
}

/deep/ .el-radio {
  margin-right: 0;
  margin-left: 5px;
}
/deep/ .el-radio__label {
  display: none;
}
/deep/ .el-radio__input.is-checked .el-radio__inner {
  @include borderColor("mainColor");
  @include backgroundColor("mainColor");
}
</style>
<style lang="scss">
//创建任务弹框
.createTaskModel {
  background: transparent;
  @include fontColor("mainColor");
  margin-top: 30vh !important;
  border: none !important;
  .btn-container {
    padding: 0.04rem 0;
    display: flex;
    .el-button {
      padding: 0;
      width: 0.96rem;
      height: 1.18rem;
      @include backgroundColor("op1MainColor");
      @include borderSolid(1px, "op4MainColor");
      border-radius: 4px;
      .btn-type {
        display: grid;
        img {
          width: 0.4rem;
          height: 0.4rem;
          margin: auto;
        }
        span {
          height: 0.2rem;
          font-size: 0.16rem;
          font-weight: 300;
          line-height: 0.2rem;
          text-align: center;
          @include fontColor("mainColor");
          float: left;
        }
      }
    }
    &.disabled {
      .el-button {
        @include backgroundColor("op1MainColor");
        @include borderSolid(1px, "op4MainColor");
        span {
          color: rgba(255, 255, 255, 0.6);
        }
      }
    }
  }
  .el-dialog__headerbtn {
    font-size: 0.16rem;
    height: 0.4rem;
    top: 52% !important;
    right: 0.13rem;
  }
  .el-dialog__header {
    padding: 0 !important;
    height: 0.4rem;
    @include bgUrl("./images/", "/title.svg");
    background-repeat: no-repeat !important;
    background-size: 7.52rem 0.4rem;
    background: transparent;
    position: relative;
    border-bottom: none !important;
    .titleText {
      position: absolute;
      bottom: 0.1rem;
      left: 0.16rem;
      color: #fff;
    }
  }
  .el-dialog__body {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    padding: 0.48rem;
    @include borderSolid(1px, "op2MainColor");
    position: relative;
    .triangle-topLeft,
    .triangle-topRight,
    .triangle-bottomLeft,
    .triangle-bottomRight {
      position: absolute;
      width: 0;
      height: 0;
    }
    .triangle-topLeft {
      top: 0.08rem;
      left: 0.08rem;
      @include borderSolidTop(0.1rem, "op4MainColor");
      border-right: 0.1rem solid transparent;
    }
    .triangle-topRight {
      top: 0.08rem;
      right: 0.08rem;
      @include borderSolidTop(0.1rem, "op4MainColor");
      border-left: 0.1rem solid transparent;
    }
    .triangle-bottomLeft {
      bottom: 0.08rem;
      left: 0.08rem;
      @include borderSolidBottom(0.1rem, "op4MainColor");
      border-right: 0.1rem solid transparent;
    }
    .triangle-bottomRight {
      bottom: 0.08rem;
      right: 0.08rem;
      @include borderSolidBottom(0.1rem, "op4MainColor");
      border-left: 0.1rem solid transparent;
    }
  }
  .model-title {
    font-size: 0.16rem;
    font-weight: 300;
    line-height: 0.2rem;
    color: rgba(255, 255, 255, 0.8);
  }
}
</style>