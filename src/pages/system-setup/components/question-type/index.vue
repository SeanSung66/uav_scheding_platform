<template>
  <div class="questionManage">
    <div class="unit_list">
      <List
        title="单位列表" 
        :data="unitList"
        @click="changeUnit"
      />
    </div>
    <div class="questionList">
      <div class="commonTitle">
        <el-tabs v-model="tabActive" @tab-click="changeTab">
          <el-tab-pane
            v-for="(item) in tabList"
            :key="item.id"
            :label="item.name"
            :lazy="true"
            :name="`${item.id}`"
          >
          </el-tab-pane>
        </el-tabs>
      </div>
      <div class="questionTable">
        <div class="search_wrap">
          <el-input
            size="small"
            v-model="name"
            placeholder="请输入关键字"
          ></el-input>
          <el-button size="small" @click="search">查询</el-button>
          <el-button size="small" @click="reset">重置</el-button>
        </div>
        <div class="questionBtn">
          <el-button size="small" @click="editQuestion">添加问题</el-button>
          <!-- <el-button size="small" @click="uploadQuestion">导入</el-button> -->
          <!-- <el-button size="small" @click="downloadQuestion">下载模板</el-button> -->
          <el-button size="small" @click="delQuestion">删除</el-button>
        </div>
        <div class="chooseItem" v-if="selectedTableList.length">
          <span class="chooseNum">已选 {{selectedTableList.length}} 个问题类型</span>
          <span class="cancelChoose" @click="cancelChoose">取消选择</span>
        </div>
        <el-table
          :data="questionList"
          border
          v-loading="isLoading"
          element-loading-background="rgba(5, 29, 40, .8)"
          ref="table"
          @selection-change="selectionQuestion"
        >
          <el-table-column
            type="selection"
            width="55">
          </el-table-column>
          <el-table-column prop="name" label="问题内容"></el-table-column>
          <el-table-column prop="modifyTime" label="最后修改时间"></el-table-column>
          <el-table-column label="操作">
            <template slot-scope="scope">
              <el-button size="small" @click="editQuestion(scope.row)">编辑</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <!-- <el-pagination
        layout="prev, pager, next"
        :page-size="pagination.pageSize"
        :total="pagination.totalCount"
        :current-page="pagination.current"
        @current-change="handleCurrentChange"
        @prev-click="handleCurrentChange"
        @next-click="handleCurrentChange"
      ></el-pagination> -->
    </div>
    <Edit 
      v-if="showHandleQuestion"
      :currentQuestion="currentQuestion"
      :showHandleQuestion.sync="showHandleQuestion"
      :unitId="unitId"
      :tabActive="Number(tabActiveIdenValue)"
      @refresh="refreshList"
    >
    </Edit>
  </div>
</template>

<script>
  import List from '../common/list.vue'
  import Edit from "./components/edit";
  import {permissionsMenu} from "../../../analyse-center/permissions"
  export default {
    data() {
      return {
        questionList: [], // 问题列表
        isLoading: false,  // 表格loading
        // pagination: { // 分页器
        //   pageSize: 10, // 每页查询条数
        //   totalCount: 0,
        //   current: 1,
        //   totalPage: 0,
        // },
        paramsName: undefined,  // 参数传入的关键字
        name: undefined,  // 关键字
        selectedTableList:[],  // 选中的问题列表
        showHandleQuestion: false, // 展示编辑问题
        currentQuestion: {},  // 当前操作的问题
        tabList: [],  // 导航列表
        tabActive: "11",  // 当前选中导航
        tabActiveIdenValue: 0,  // 当前选中导航的value值
        unitList: [],  // 单位列表
        unitId: -1,  // 记录当前的单位id
      }
    },
    mounted(){
      this.getUnitList()
      this.getTabList()
    },
    methods:{
      // 获取单位列表
      getUnitList() {
        this.$post("/sysUnit/listSysUnitBy", {
          pageSize: 999,
          pageNo: 1
        }).then(res => {
          if (res.code == 20000) {
            let unitList = res.param.sysUnitEntityIPage.records;
            this.unitList = unitList.map((item) => {
              return {
                id: item.id,
                name: item.name,
              }
            })
            this.unitId = this.unitList[0].id;
            this.getQuestionList()
          } else {
            this.$message({
              type:'warning',
              message: res.msg
            })
          }
        })
      },
      // 搜索问题
      search(){
        this.paramsName = this.name
        this.getQuestionList()
      },
      // 添加问题类型
      editQuestion(obj){
        this.currentQuestion = obj.id ? obj : {}
        this.showHandleQuestion = true
      },
      // 导入
      uploadQuestion(){},
      // 下载
      downloadQuestion(){},
      // 更新问题列表
      refreshList(){
        // this.pagination.current = 1
        this.cancelChoose()
        this.getQuestionList()
      },
      // 关闭上传弹框
      closeUploadDialog(val) {
        this.showUpload = val;
      },
      // 删除问题
      delQuestion(){
        if(!this.selectedTableList.length){
          this.$message({
            type:'warning',
            message: "请选择问题"
          })
          return
        }
        let _this = this;
        let idList = this.selectedTableList.map((item)=>{
          return item.id
        })
        this.$confirm("确定要删除这些问题吗", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          this.$post("/defectTypeTraffic/delete", idList).then((res)=>{
            if(res.code === 20000){
                _this.$message({
                type:'success',
                message: "删除成功"
              })
              // _this.pagination.current = 1;
              _this.getQuestionList()
            } else {
              _this.$message({
                type:'warning',
                message: res.msg
              })
            }
          })
        }).catch((e)=>{
          
        })
      },
      // 选择问题
      selectionQuestion(val){
        this.selectedTableList = val
      },
      // 清空选中问题
      cancelChoose(){
        this.selectedTableList = []
        this.$refs.table.clearSelection()
      },
      // 分页
      // handleCurrentChange(currPage) {
      //   this.pagination.current = currPage;
      //   this.getQuestionList()
      // },
      // 修改单位id
      changeUnit(id) {
        this.unitId = id;
        // this.pagination.current = 1;
        this.getQuestionList();
      },
      // 获取问题列表
      getQuestionList(){
        this.isLoading = true;
        this.$get("/defectTypeTraffic/all/list",{
          name: this.paramsName,
          unitId: this.unitId,
          type: this.tabActiveIdenValue
        }).then((res)=>{
          this.isLoading = false;
          if(res.code === 20000){
            // this.pagination.totalCount = res.param.page.totalCount || 0
            // this.pagination.totalPage = res.param.page.totalPage || 0
            this.questionList = res.param.list || []
          } else {
            this.$message({
              type:'warning',
              message: res.msg
            })
            this.questionList = []
            // this.pagination.totalCount = 0
            // this.pagination.totalPage = 0
          }
        }).catch((e) => {
          this.isLoading = false;
          this.questionList = [];
          this.$message.error("获取当前问题列表失败！");
        });
      },
      // 重置
      reset(){
        this.paramsName = undefined
        this.name = undefined
        this.getQuestionList()
      },
      // 切换导航
      changeTab(data){
        this.tabActiveIdenValue = this.tabList[data.index].idenValue
        this.reset() 
        this.refreshList()
      },
      // 导航列表
      async getTabList(){
        await this.$get(`/sysUnitFunction/listUnitFunctionByUnitId/${localStorage.getItem('unit') == 'null' ? -1 : localStorage.getItem('unit')}`).then(
          (res) => {
            if (res.code == 20000) {
              //  数据改造
              let newArr = [];
              for (let i = 0; i < res.param.list.length; i++) {
                if (
                  res.param.list[i].parentName &&
                  res.param.list[i].parentName == "分析中台"
                ) {
                  let permissionsList = [];
                  res.param.list[i].sysFunctionEntities.forEach((item) => {
                    if (item.active) {
                      let btnObj = this.findItem({ key: "name", val: item.name });
                      permissionsList.push({
                        ...item,
                        ...btnObj,
                      });
                    }
                  });
                  newArr = newArr.concat(permissionsList)
                  
                }
              }
              this.tabList = newArr
            }
          }
        );
      },
      // 匹配按钮
      findItem(obj) {
        for (let i = 0; i < permissionsMenu.length; i++) {
          let item = permissionsMenu[i];
          if (String(item[obj.key]) === String(obj.val)) {
            return item;
          }
        }
        return null;
      },
    }, 
    components: {
      Edit,
      List
    }
  }
</script>

<style lang="scss" scoped>
  .questionManage{
    height: 100%;
    display: flex;
    color: rgba(255, 255, 255, 0.8);
    position: relative;
    .unit_list {
      width: 2.4rem;
      height: 100%;
      position: relative;
      @include borderSolid(1px, "op2MainColor");
      border-top: none;
      box-sizing: border-box;
    }
    .questionList{
      flex: 1;
      width: 100%;
      .questionTable{
        padding: .16rem;
        .questionBtn{
          margin-bottom: .16rem;
        }
      }
    }
    /deep/ .el-tabs{
      width: 100%;
    }
    /deep/ .el-tabs__nav-next, .el-tabs__nav-prev{
      line-height: .44rem;
    }
    .commonTitle {
      height: 0.4rem;
      display: flex;
      padding: 0 0.16rem;
      align-items: center;
      @include borderSolidBottom(1px, "op2MainColor");
      justify-content: space-between;
      @include backgroundColor("op04MainColor");
      width: 86%;
    }
    .chooseItem{
      @include backgroundColor("op1MainColor");
      padding: .07rem .08rem;
      margin-bottom: .12rem;
      display: flex;
      justify-content: flex-start;
      color: #fff;
      .cancelChoose{
        @include fontColor("mainColor");
        cursor: pointer;
        margin-left: .2rem;
      }
    }
  }
  .footer{
    .disabled{
      border-color: rgba(149, 154, 154, 0.6);
      color: rgba(149, 154, 154, 0.6);
      cursor: not-allowed;
    }
  }
  .search_wrap{
    margin-bottom: .16rem ;
    /deep/ .el-input {
      width: 2.4rem;
      margin-right: 0.16rem;
    }
  }
  /deep/ .el-checkbox__input.is-disabled .el-checkbox__inner{
    background: transparent !important;
    @include borderSolid(1px, "op2MainColor");
  }
</style>
