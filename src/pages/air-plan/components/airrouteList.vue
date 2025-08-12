<template>
  <div class="task-list-box">
    <!-- 批量删除按钮 -->
    <div
      v-if="this.isShowCheckbox"
      class="task-title"
      >
      <i class="el-icon-arrow-left left-go" @click="goback"></i>
      <el-button v-if="actionType == 0" class="action-btn" @click="handleAction(0)">上传航线</el-button>
      <el-button v-else-if="actionType == 1" class="action-btn" @click="handleAction(1)">导出航线</el-button>
      <el-button v-else-if="actionType == 2" class="action-btn" @click="handleAction(2)">删除航线</el-button>
    </div>

    <!-- 标题 -->
    <div
      v-else-if="!this.isShowCheckbox"
      class="task-title"
      >
      <div class="nav-info">
        <span :class="{'active': isNestAir}" @click="switchList(true)">基站航线</span>
        <span :class="{'active': !isNestAir}" @click="switchList(false)">云端航线</span>
      </div>
    </div>

    <!-- 关键字筛选 -->
    <div class="search-box">
      <el-input
        v-model="search_text"
        placeholder="请输入内容"
      >
        <img
          slot="suffix"
          :src="require('./images/'+$store.state.themes+'/search.svg')"
          class="el-input__icon el-icon-search"
        />
      </el-input>
    </div>

    <!-- 工具栏 -->
    <div class="task-type">
      <img
        class="type-logo"
        :src="require('./images/'+$store.state.themes+'/airroute-import.svg')"
        alt="导入"
        title="导入"
        @click="importMission()"
        >
      <img
        class="type-logo"
        :src="require('./images/'+$store.state.themes+'/airroute-upload.svg')"
        alt="上传"
        title="上传"
        v-show="isNestAir"
        @click="showCheckbox(0)"
        >
      <img
        class="type-logo"
        :src="require('./images/'+$store.state.themes+'/airroute-download.svg')"
        alt="导出"
        title="导出"
        @click="showCheckbox(1)"
        >
      <img
        class="type-logo"
        :src="require('./images/'+$store.state.themes+'/airroute-delete.svg')"
        alt="删除"
        title="删除"
        @click="showCheckbox(2)"
        >
    </div>

    

    <div class="list-container">
      <!-- 基站航线列表 -->
      <div
        :class="['task-item', {'active': currentAirroute == item.missionId}]"
        v-for="(item, i) in nestAirrouteList"
        :key="i"
        v-show="isNestAir && canbe_show(item.name)"
        >
        <!-- v-show="canbe_show(item.name)" 动态检索 -->
        <el-checkbox :class="{'active': !isShowCheckbox}" @change="handleCheckTask(item)"></el-checkbox>
        <div :class="['task-list', {'active': currentAirroute == item.missionId}]">
          <div class="info" @click="chooseNestAirroute(item.missionId)">
            <div class="task-name">
              <span>{{item.name}}</span>
            </div>
            <span class="task-date">暂无相关信息</span>
            <!-- <span class="task-date">{{item.modifyTime.substring(0, 10) + '  '}}最后修改</span> -->
          </div>
          <div :class="['edit-btn', {'active': isShowCheckbox}]">
            <img @click="showJsonEditor(item.missionId)" :src="require('./images/'+$store.state.themes+'/code.svg')" alt="Json预览" title="Json预览">
            <!-- <img @click="exportNestMission(item.missionId)" src="./images/airroute-download.svg" alt="导出" title="导出"> -->
            <el-dropdown
              placement="bottom-start"
              trigger="click">
              <span class="el-dropdown-link">
                <img :src="require('./images/'+$store.state.themes+'/menu.svg')" alt="">
              </span>
              <el-dropdown-menu class="dropdown-menu" slot="dropdown">
                <el-dropdown-item @click.native="deleteNestMission(currentNestId, [item.missionId])">删除任务</el-dropdown-item>
                <el-dropdown-item @click.native="exportNestMission(currentNestId, item.missionId)">导出</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
        </div>
      </div>
      <!-- 云端航线列表 -->
      <div
        :class="['task-item', {'active': currentAirroute == item.missionId}]"
        v-for="(item, i) in serverAirrouteList"
        :key="i+'-'"
        v-show="!isNestAir && canbe_show(item.name)"
        >
        <!-- v-show="canbe_show(item.name)" 动态检索 -->
        <el-checkbox :class="{'active': !isShowCheckbox}" @change="handleCheckTask(item)"></el-checkbox>
        <div :class="['task-list', {'active': currentAirroute == item.missionId}]" v-show="canbe_show(item.name)">
          <div class="info" @click="chooseServerAirroute(item.missionId)">
            <div class="task-name">
              <span>{{item.name}}</span>
            </div>
            <span class="task-date">{{item.modifyTime == null ? '' : item.modifyTime.substring(0, 10) + '  '}}最后修改</span>
          </div>
          <div :class="['edit-btn', {'active': isShowCheckbox}]">
            <img @click="showJsonEditor(item.missionId)" :src="require('./images/'+$store.state.themes+'/edit.svg')" alt="Json编辑" title="Json编辑">
            <el-dropdown
              placement="bottom-start"
              trigger="click">
              <span class="el-dropdown-link">
                <img :src="require('./images/'+$store.state.themes+'/menu.svg')" alt="">
              </span>
              <el-dropdown-menu class="dropdown-menu" slot="dropdown">
                <el-dropdown-item @click.native="copyServerMission(item.missionId)">复制任务</el-dropdown-item>
                <el-dropdown-item @click.native="deleteServerMission([item.missionId])">删除任务</el-dropdown-item>
                <el-dropdown-item @click.native="exportServerMission(item.missionId)">导出</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
        </div>
      </div>
    </div>

    <!-- 上传航线弹框 -->
    <el-dialog 
      :visible.sync="importDialogVisible"
      width="30%" 
      custom-class="importModel"
      :modal="false"
      >
      <span class="model-title" slot="title">
        <i class="el-icon-upload icon"></i>
        <span>导入航线</span>
      </span>
      <div class="stopcenter">
        <el-upload
          class="upload-demo"
          ref="upload"
          :headers='headers'
          :action ='actions'
          :before-upload="beforeUpload"
          :on-preview="handlePreview"
          :on-remove="handleRemove"
          :on-success="handleSuccess"
          :on-change="handleChange"
          :file-list="fileList"
          :data="uploadInfo"
          :auto-upload="false">
          <el-button slot="trigger" size="small" type="primary">选取文件</el-button>
          <div slot="tip" class="el-upload__tip">点击取消终止上传，点击确定完成上传</div>
        </el-upload>
        <!-- 类型选择 -->
        <!-- <el-select
          v-model="airLineType"
          placeholder="航线类型"
          :popper-append-to-body="false"
          >
          <el-option
            v-for="item in typeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
            >
          </el-option>
        </el-select> -->
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancleUpload">取 消</el-button>
        <el-button type="primary" @click="submitUpload">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>

export default {
  data() {
    return {
      fileList: null,
      currentAirroute: null,
      currentNestId: null,
      checkList: [],//任务勾选列表
      isShowCheckbox: false,
      search_text:'',//搜索文本
      actionType: 0,//操作类型 0：上传 1：导出 2：删除
      showEditor: true,//显示Json编辑
      isNestAir: true,//是否为基站航线列表
      nestAirrouteList: [],//基站航线列表
      serverAirrouteList: [],//云端航线列表
      missionId: null,//航线id
      airLineType: null,//航线类型
      multiMission: null,//是否多架次
      // 航线类型选择
      typeOptions: [{
        value: '1',
        label: '1'
      }, {
        value: '2',
        label: '2'
      }, {
        value: '3',
        label: '3'
      }],
      importDialogVisible: false,//显示航线导入弹框
      fileList: [],//上传列表
      uploadInfo: {},//上传附带参数
      headers: {
        Authorization:sessionStorage.getItem('token')
      },
      actions: `${this.baseUrl}/fixAirLine/upload/air/line/to/nest`,////上传接口
      missionMap: {},//基站航线同步云端参数
    }
  },
  props: {
    nestId: Number,
    jsonDataSave: Object,
    hidePlanList: Boolean,
  },
  watch: {
    nestId(id) {
      this.currentAirroute = null;
      this.currentNestId = id;

      this.getNestAirrouteList(id);
      this.getServerAirrouteList(id);
    },
    jsonDataSave(data) {
      data.id = this.missionId;
      this.saveServerMisson(data);
    },
    hidePlanList(value) {
      this.showEditor = !value;
    }
  },
  components: {
  },
  methods: {
    // 获取基站航线列表
    getNestAirrouteList(nestId) {
      this.nestAirrouteList = [];
      this.$get(`/fixAirLine/list/mission/from/nest/${nestId}`).then(res => {
        if (res.code != 20000) {
          this.msgError(res.msg)
        }else {
          this.nestAirrouteList = res.param.missionList;
          // console.log('nestAirrouteList', this.nestAirrouteList);
        }
      })
    },
    // 获取云端航线列表
    getServerAirrouteList(nestId) {
      this.serverAirrouteList = [];
      this.$get(`/fixAirLine/list/cloud/air/line/${nestId}`).then(res => {
        if (res.code != 20000) {
          this.msgError(res.msg)
        }else {
          this.serverAirrouteList = res.param.missionList;
          // console.log('serverAirrouteList', this.serverAirrouteList);
        }
      })
    },
    // 基站航线选择
    chooseNestAirroute(missionId) {
      this.missionId = missionId;
      if(this.currentAirroute == missionId) return;
      this.currentAirroute = missionId;
      this.getNetAirrouteInfo(this.currentNestId, missionId)
    },
    // 云端航线选择
    chooseServerAirroute(missionId) {
      this.missionId = missionId;
      if(this.currentAirroute == missionId) return;
      this.currentAirroute = missionId;
      this.getServerAirrouteInfo(this.currentNestId, missionId)
    },

    // 获取基站航线详细信息
    getNetAirrouteInfo(nestId, missionId) {
      this.$post('/fixAirLine/find/mission/detail/from/nest', {
        nestId: nestId,
        missionId: missionId
      }).then(res => {
        // console.log(res);
        if (res.code != 20000) {
          this.msgWarning(res.msg)
        }else {
          let taskDetails = res.param.taskDto;
          this.$emit('nestAirrouteInfo', taskDetails);
        }
      })
    },
    // 获取云端航线详细信息
    getServerAirrouteInfo(nestId, missionId) {
      this.$post('/fixAirLine/choice/air/line/', {
        nestId,
        missionId
      }).then(res => {
        // console.log(res);
        if (res.code != 20000) {
          this.msgWarning(res.msg)
        }else {
          let taskDetails = res.param.taskDto;
          this.$emit('serverAirrouteInfo', taskDetails);
        }
      })
    },

    // 基站航线同步到云端
    uploadMission(nestId, missionMap) {
      this.$post('/fixAirLine/upload/air/line/nest/to/cloud', {
        nestId,
        missionMap
      }).then(res => {
        // console.log(res);
        if(res.code == 20000) {
          this.msgSuccess('上传成功');
          this.getNestAirrouteList(this.currentNestId);
        }else {
          this.msgError(res.msg)
        }
      })
    },
    // 航线导入
    importMission() {
      this.showEditor = false;
      this.$emit('showJsonEditor', false);
      this.importDialogVisible = true;
    },
    cancleUpload() {
      this.importDialogVisible = false;
    },
    submitUpload() {
      if (this.isNestAir) {
        // 导入基站航线接口
        this.actions = `${this.baseUrl}/fixAirLine/upload/air/line/to/nest`;
      }else {
        // 导入云端航线接口
        this.actions = `${this.baseUrl}/fixAirLine/import/cloud/air/line`;
      };
      this.$set(this.uploadInfo, 'nestId', this.nestId);
      this.$set(this.uploadInfo, 'airLineType', 0);
      // console.log('submit', this.uploadInfo);
      this.$refs.upload.submit();
    },
    beforeUpload(file, fileList) {
      return true
    },
    handleChange(file, fileList) {
      // console.log(file, fileList);
      this.fileList = fileList;
      let name = file.name;
      let stringlength = name.length;
      let type = file.name.substring(stringlength-4, stringlength);
      if(type == 'data' || type == 'json') {
        return true
      }else {
        this.msgWarning('航线格式不正确，目前仅支持data格式和json格式！');
        this.$refs.upload.clearFiles();
        this.fileList = [];
        return true
      };
    },
    handleRemove(file, fileList) {
      // console.log(file, fileList);
      this.fileList = fileList;
    },
    handlePreview(file) {
      // console.log(file);
    },
    //获取上传成返回参数(航线数据)
    handleSuccess(res) {
      // console.log('upload success', res);
      if(res.code == 20000) {
        this.msgSuccess('航线导入成功');
        this.importDialogVisible = false;
        if (this.isNestAir) {
          this.getNestAirrouteList(this.currentNestId);
        }else {
          this.getServerAirrouteList(this.currentNestId);
        }
      }else {
        this.msgError(res.msg);
      };
    },

    // 航线操作处理
    handleAction(type) {
      // 基站上传云端
      if (type == 0) {
        this.uploadMission(this.currentNestId, this.missionMap);
      };
      // 航线导出
      if (type == 1) {
        if (this.isNestAir) {
          this.checkList.forEach(item => {
            this.exportNestMission(this.currentNestId, item);
          })
        }else {
          this.checkList.forEach(item => {
            this.exportServerMission(item);
          })
        }
      };
      // 航线删除
      if (type == 2) {
        if (this.isNestAir) {
          this.deleteNestMission(this.currentNestId, this.checkList);
        }else {
          this.deleteServerMission(this.checkList);
        }
      }
    },
    // 基站航线导出
    exportNestMission(nestId, missionId) {
      window.location.href = `${this.baseUrl}/fixAirLine/export/airline/file?nestId=${nestId}&missionId=${missionId}`;
    },
    // 云端航线导出
    exportServerMission(missionId) {
      window.location.href = `${this.baseUrl}/fixAirLine/export/cloud/air/line?cloudAirLineId=${missionId}`;
    },
    // 基站航线删除
    deleteNestMission(nestId, missionUuidList) {
      this.axios.delete('/fixAirLine/batch/delete/nest/air/line', {
        data: {
          nestId,
          missionUuidList
        }
      }).then((res) => {
        // console.log('deleteNestMission', res);
        if(res.code == 20000) {
          this.msgSuccess('删除成功');
          this.getNestAirrouteList(this.currentNestId);
        }else {
          this.msgError(res.msg)
        }
      });
    },
    // 云端航线删除
    deleteServerMission(missionIdList) {
      this.axios.delete('/fixAirLine/batch/delete/cloud/air/line', {
        data: missionIdList
      }).then((res) => {
        // console.log('deleteServerMission', res);
        if(res.code == 20000) {
          this.msgSuccess('删除成功');
          this.getServerAirrouteList(this.currentNestId);
        }else {
          this.msgError(res.msg)
        }
      });
    },
    // 复制云端航线
    copyServerMission(cloudAirLineId) {
      this.$post(`fixAirLine/copy/cloud/air/line/${cloudAirLineId}`).then(res => {
        // console.log('copyServerMission', res);
        if(res.code == 20000) {
          this.msgSuccess('复制成功');
          this.getServerAirrouteList(this.currentNestId);
        }else {
          this.msgError(res.msg)
        }
      })
    },
    // 云端航线编辑保存
    saveServerMisson(data) {
      // console.log('saveServerMisson', data);
      this.$post('/fixAirLine/save/update/air/line', {
        id: data.id,
        multiMission: data.multiMission,
        name: data.name,
        nestId: data.nestId,
        waypoints: data.waypoints
      }).then(res => {
        if (res.code == 20000) {
          this.msgSuccess('航线保存成功');
          this.getServerAirrouteInfo(this.currentNestId, data.id)
        }else {
          this.msgWarning(res.msg)
        }
      })
    },




    // 显示多选框
    showCheckbox(type) {
      if(this.actionType == type) {
        this.isShowCheckbox = !this.isShowCheckbox;
      }else {
        this.actionType = type;
        this.isShowCheckbox = true;
        this.checkList = [];
      }
    },
    // 隐藏多选框
    goback() {
      this.isShowCheckbox = false;
    },

    // 切换基站航线和服务航线
    switchList(flag) {
      if (this.isNestAir == flag) return;
      this.currentAirroute = null;
      this.isNestAir = flag;
      this.$emit('isNestAir', flag);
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

    //勾选任务
    handleCheckTask(item) {
      // console.log("--------", item);
      let id = item.missionId, name = item.name;
      for (let i = 0; i < this.checkList.length; i++) {
        if (id == this.checkList[i]) {
          this.missionMap.splice(i, 1);
          this.checkList.splice(i, 1);
          // console.log('handleCheckTask', this.missionMap, this.checkList);
          return
        }
      };
      this.checkList.push(id);
      this.missionMap[id] = name;
      // console.log('handleCheckTask', this.missionMap, this.checkList);
    },


    showJsonEditor(id) {
      // console.log('showJsonEditor', id);
      this.showEditor = true;
      this.$emit('showJsonEditor', this.showEditor)
      if (this.missionId != id) {
        this.missionId = id;
        this.currentAirroute = id;
        if (this.isNestAir) {
          this.getNetAirrouteInfo(this.currentNestId, id)
        }else {
          this.getServerAirrouteInfo(this.currentNestId, id)
        }
      }
    },

    //成功消息
    msgSuccess(msg) {
      this.$message({
        message: msg,
        type: 'success',
        duration: 2000
      });
    },
    //警告消息
    msgWarning(msg) {
      this.$message({
        message: msg,
        type: 'warning',
        duration: 2000
      });
    },
    //错误消息
    msgError(msg) {
      this.$message({
        message: msg,
        type: 'error',
        duration: 2000
      })
    }
  },
  mounted() {
    // this.getMockData();
  },
}
</script>
<style lang="scss" scoped>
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
    // padding-left: 16px;
    align-items: center;
    @include borderSolidBottom(1px, "op2MainColor");
    justify-content: space-between;
    @include backgroundColor("op04MainColor");
    .left-go{
      float: left;
      font-size: 0.2rem;
      padding-left: 0.08rem;
      cursor: pointer;
      @include fontColor("mainColor");
    }
    .action-btn {
      width: 50%;
      height: 66%;
      line-height: 0;
      padding: 0;
      margin: 0 0.16rem;
      border-radius:4px;
      color: #051D28;
      text-align: center;
      @include backgroundColor("mainColor");
      border: rgb(15, 204, 191);
    }
    .nav-info {
      width: 100%;
      height: 100%;
      color: rgba(255, 255, 255, 0.6);
      display: flex;
      span {
        width: 50%;
        height: 100%;
        display: flex;
        align-items: center;
        text-align: center;
        cursor: pointer;
        justify-content: center;
        transition: 0.5s;
        margin: 0 0.2rem;
      }
      .active {
        @include fontColor("mainColor");
        @include borderSolidBottom(1px, "mainColor");
      }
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
        cursor: pointer
      }
    
    }
  }
  //任务搜索框
  /deep/.search-box {
    display: flex;
    // height: 0.4rem;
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
      height: 0.4rem;
      padding: 0.1rem 0.16rem 0.1rem 0.16rem;
      color: #fff;
      background-color: transparent;
      text-align: left;
      @include backgroundColor("op1MainColor");
      border-radius: 0;
      @include borderSolidTop(1px, "op2MainColor");
      @include borderSolidBottom(1px, "op2MainColor");
      border-left: none;
      border-right: none;
    }
    .el-input__inner:focus {
      @include borderColor("op6MainColor");
      // @include borderSolidTop(1px, "op2MainColor");
      @include borderSolidBottom(1px, "op2MainColor");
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
    @include borderSolidBottom(1px, "op2MainColor");
    .type-logo {
      cursor: pointer;
      margin-top: auto;
      margin-bottom: auto;
      padding-left: 0.16rem;
      width: 0.2rem;
      height: 0.2rem;
    }
  }
  .list-container {
    height: calc(100% - 1.2rem);
    transition: .1s linear;
    overflow: auto;
    .task-item {
      // @include backgroundColor("op6MainColor");
      height: 1rem;
      display: flex;
      transition: .05s linear;
      @include borderSolidBottom(1px, "op2MainColor");
      &.active {
        @include backgroundColor("op1MainColor")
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
            font-weight:300;
            line-height: 0.21rem;
            padding-bottom: 0.08rem;
            color: rgba(255, 255, 255, 1);
          }
          .task-date {
            font-size: 0.14rem;
            font-weight: 300;
            line-height: 0.19rem;
            color: rgba(255,255,255,0.60);
          }
        }
        .edit-btn {
          display: flex;
          // width: 20%;
          margin: auto;
          padding: 0;
          float: right;
          &.active {
            display: none;
          }
          img {
            width: 0.2rem;
            height: 0.2rem;
            padding-left:  0.06rem;
            padding-right: 0.02rem;
            cursor: pointer
          }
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
  }
}
.el-popper {
  margin-left: 45px;
  margin-top: -20px!important;
  /deep/.popper__arrow {
    display: none;
  }
}
.el-dropdown {
  width: 0.2rem;
  height: 0.2rem;
  .el-dropdown-link {
    img {
      width: 0.2rem;
      height: 0.2rem;
    }
  }
}
.dropdown-menu {
  width:120px;
  background:rgba(5,29,40,1);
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
    @include backgroundColor("op1MainColor")
  }
}
.operation {
  display: block;
  width:120px;
  height:112px;
  background:rgba(5,29,40,1);
  .operation-btn {
    width: 32%;
    text-align: center;
    vertical-align: middle;
    margin: auto;
    cursor: pointer
  }
}
//创建任务弹框
/deep/.createModel {
  background: rgba(5, 29, 40, 1);
  @include borderSolid(1px, "op2MainColor");
  margin-top: 30vh !important;
  font-family:Microsoft YaHei;
  .el-button {
    margin: auto;
    padding: 0;
    width: 1.04rem;
    height: 1.20rem;
    @include backgroundColor("op1MainColor");
    @include borderSolid(1px, "op2MainColor");
    border-radius: 4px;
    .btn-type {
      display: grid;
      img {
        width: 0.4rem;
        height: 0.4rem;
        margin: auto;
      }
      span {
        height:  0.2rem;
        font-size: 0.16rem;
        font-weight: 300;
        line-height: 0.2rem;
        text-align: center;
        @include fontColor("mainColor");
        float: left;
      }
    }
  }
  .btn-disabled {
    margin: auto;
    padding: 0;
    width: 1.04rem;
    height: 1.20rem;
    // @include backgroundColor("op1MainColor");
    background: rgba(86, 92, 91, 0.1);
    border: 1px solid rgba(86, 92, 91, 0.6);
    border-radius: 4px;
    .btn-type {
      display: grid;
      img {
        width: 0.4rem;
        height: 0.4rem;
        margin: auto;
      }
      span {
        height:  0.2rem;
        font-size: 0.16rem;
        font-weight: 300;
        line-height: 0.2rem;
        text-align: center;
        // @include fontColor("mainColor");
        color: rgba(255, 255, 255, 0.6);
        float: left;
      }
    }
  }
  .el-dialog__headerbtn {
    font-size: 0.16rem;
    height: 0.4rem;
    top: 0;
  }
  .el-dialog__header {
    padding: 0.1rem 0.2rem 0.1rem;
    @include borderSolidBottom(1px, "op3MainColor");
  }
  .el-dialog__body {
    padding: 0.3rem 0.2rem;
    display: flex;
  }
  .model-title {
    font-size: 0.16rem;
    font-weight: 300;
    line-height: 0.2rem;
    color:rgba(255, 255, 255, 0.8);
    .icon{
      @include fontColor("mainColor");
    }
  }
}
//任务名称弹框
// /deep/.createNameModel {
//   background: rgba(5, 29, 40, 1);
//   @include borderSolid(1px, "op2MainColor");
//   margin-top: 30vh !important;
//   font-family:Microsoft YaHei;
//   .model-title {
//     font-size: 0.16rem;
//     font-weight: 300;
//     line-height: 0.2rem;
//     color:rgba(255, 255, 255, 0.8);
//   }
//   .el-dialog__headerbtn {
//     font-size: 0.16rem;
//     height: 0.4rem;
//     top: 0;
//   }
//   .el-dialog__header {
//     padding: 0.1rem 0.2rem 0.1rem;
//     @include borderSolidBottom(1px, "op3MainColor");
//   }
//   .el-dialog__body {
//     padding: 0.3rem 0.6rem 0.1rem;
//   }
//   .el-form-item {
//     margin-bottom: 0.25rem;
//     .el-button {
//       float: right;
//       font-size: 0.14rem;
//       line-height: 0.1rem;
//       background: none;
//       margin-left: 0.1rem;
//       @include fontColor("op6MainColor");
//       @include borderSolid(1px, "op2MainColor");
//     }
//     .el-input {
//       font-size: 0.14rem;
//       .el-input__inner {
//         background: none;
//         border-radius: 0;
//         color: rgba(255, 255, 255, 0.8);
//         @include borderSolid(1px, "op2MainColor");
//       }
//       .el-input__inner:focus {
//         color: rgba(255, 255, 255, 0.9);
//         @include borderSolid(1px, "op2MainColor");
//       }
//     }
    
//   }

// }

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
//航线上传弹框
/deep/.importModel {
  margin-top: 30vh !important;
  .el-dialog__header {
    padding: 0.1rem 0.2rem 0.1rem;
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
  .el-button {
    font-size: 0.14rem;
    line-height: 0.1rem;
    background: none;
    margin-right: 0.1rem;
    @include borderSolid(1px, "op2MainColor");
  }
  span {
    @include fontColor("op8MainColor");
  }
  .model-title {
    display: flex;
    align-items: center;
    font-size: 0.16rem;
    font-weight: 300;
    line-height: 0.2rem;
    // color: rgba(255,255,255,1);
    img {
      margin-right: 0.1rem;
      width: 0.2rem;
    }
  }
  .stopTop {
    display: flex;
    align-items: center;
    margin-left: 0.3rem;
    margin-bottom: 0.1rem;
    img {
      margin-right: 0.1rem;
      width: 0.2rem;
    }
    span {
      color: rgba(255, 255, 255, 1);
    }
  }
  .stopcenter {
    margin: 0 0.6rem;
    justify-content: space-between;
    display: flex;
    span {
      color: rgba(255, 255, 255, 0.6);
    }
  }
  .el-upload-list__item:hover {
    @include backgroundColor("op1MainColor")
  }
  .el-upload-list__item-name {
    @include fontColor("op8MainColor");
  }
}
/deep/.el-select {
  width: 1.4rem;
  .el-input {
    width: 1.4rem;
    .el-input__inner {
      padding-left: 0.15rem;
      padding-right: 0.3rem;
      font-size: 0.14rem;
      height: 0.3rem;
      line-height: 0.3rem;
      border-radius: 2px;
    }
    &.is-focus {
      .el-input__inner {
        @include borderColor("op6MainColor");
      }
    }
  }
  .el-input__icon {
    @include fontColor("op6MainColor");
    line-height: 0.36rem;
    &.is-reverse {
      @include fontColor("op8MainColor");
    }
  }
}
//选择器
/deep/.el-select-dropdown {
  position: absolute;
  z-index: 1001;
  border-radius: 2px;
  background: rgba(5, 29, 40, 1);
  @include borderSolid(1px, "op2MainColor");
  box-shadow: 0 2px 12px 0 rgba(0,0,0,.1);
  box-sizing: border-box;
  margin-top: 0.1rem;
  .el-select-dropdown__item {
    color: rgba(255, 255, 255, 0.6);
    &.hover {
      background: none;
    }
    &.selected {
      @include fontColor("op8MainColor");
      @include backgroundColor("op1MainColor");
    }
  }
  .el-select-dropdown__item:hover {
    @include backgroundColor("op2MainColor");
  }
  .popper__arrow {
    display: none;
  }
}
</style>
