<template>
  <el-drawer
    :visible.sync="showMarkSet"
    :show-close="true"
    :modal="false"
    title="问题类型配置"
    direction="rtl"
    size="25%"
    custom-class="markSetDrawer"
    :before-close="beforeClose"
  >
    <div class="markSet">
      <div class="search_wrap">
        <el-input
          size="small"
          v-model="name"
          placeholder="请输入关键字"
        ></el-input>
        <el-button size="small" @click="getQuestionList">查询</el-button>
        <el-button size="small" @click="reset">重置</el-button>
      </div>
      <div class="questionBtn">
        <el-button size="small" @click="editQuestion">添加问题</el-button>
        <!-- <el-button size="small" @click="delQuestion">删除</el-button> -->
      </div>
      <el-table
        :data="setQuestionList"
        border
        v-loading="isLoading"
        element-loading-background="rgba(5, 29, 40, .8)"
        ref="table"
        class="questionTable"
        @selection-change="selectionQuestion"
      >
        <!-- <el-table-column
          type="selection"
          width="55">
        </el-table-column> -->
        <el-table-column label="问题内容">
          <template slot-scope="scope">
            <span class="title">{{scope.row.name}}</span>
            <!-- <i class="el-icon-edit-outline icon" @click="editQuestion(scope.row)"></i> -->
          </template>
        </el-table-column>
      </el-table>
    </div>
    <Edit 
      v-if="showHandleQuestion"
      :currentQuestion="currentQuestion"
      :showHandleQuestion.sync="showHandleQuestion"
      :unitId="unitId"
      :tabActive="Number(type)"
      @refresh="refreshList"
    >
    </Edit>
  </el-drawer>
  
</template>

<script>
  import Edit from "../../system-setup/components/question-type/components/edit";
  export default {
    props: {
      showMarkSet: {
        default: false,
        type: Boolean
      },
      unitId: {
        default: -1,
        type: Number
      },
      type: {
        default: -1,
        type: Number
      },
      questionList: {
        type: Array,
        default: () => [],
      },
    },
    data() {
      return {
        isLoading: false,  // 表格loading
        selectedTableList:[],  // 选中的问题列表
        showHandleQuestion: false, // 展示编辑问题
        currentQuestion: {},  // 当前操作的问题
        name: undefined,  // 关键字
        setQuestionList: [], // 问题列表
      }
    },
    created(){
      // 把外层已获取的问题列表赋值，减少每次打开的请求
      this.setQuestionList = this.questionList.length ? [...this.questionList] : []
    },
    methods:{
      // 获取问题列表
      getQuestionList(){
        console.log('this.type: ', this.type);
        this.isLoading = true;
        this.$get("/defectTypeTraffic/all/list",{
          name: this.name,
          unitId: this.unitId,
          type: this.type
        }).then((res)=>{
          this.isLoading = false;
          if(res.code === 20000){
            this.setQuestionList = res.param.list || []
          } else {
            this.$message({
              type:'warning',
              message: res.msg
            })
            this.setQuestionList = []
          }
        }).catch((e) => {
          this.isLoading = false;
          this.setQuestionList = [];
          this.$message.error("获取当前问题列表失败！");
        });
      },
      // 重置
      reset(){
        this.name = undefined
        this.getQuestionList()
      },
      // 更新问题列表
      refreshList(){
        this.cancelChoose()
        this.getQuestionList()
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
      // 添加问题类型
      editQuestion(obj){
        this.currentQuestion = obj.id ? obj : {}
        this.showHandleQuestion = true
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
          this.$post("/defectTypeTraffic/delete", {
            ids: idList.join(","),
            unitId: this.unitId
          }).then((res)=>{
            if(res.code === 20000){
                _this.$message({
                type:'success',
                message: "删除成功"
              })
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
      // 关闭
      beforeClose(){
        this.$emit("update:showMarkSet", false);
        this.$emit("closed")
      }
    }, 
    components: {
      Edit
    }
  }
</script>

<style lang="scss" scoped>
  /deep/ .markSetDrawer{
    background: rgba(5, 29, 40, 0.8);
    padding-top: 0.64rem;
    .el-drawer__header{
      padding: .1rem .16rem;
      @include backgroundColor("op04MainColor");
      @include borderSolidBottom(1px, "op2MainColor");
      font-size: 14px;
      margin-bottom: 0;
      & > :first-child {
        color: rgba(255, 255, 255, 0.8);
      }
    }
    .el-drawer__close-btn{
      @include fontColor("mainColor");
    }
    .markSet{
      height: 100%;  
      background: rgba(5, 29, 40, 0.8);
      padding: .16rem;
    }
  }
  .search_wrap{
    margin-bottom: .16rem ;
    /deep/ .el-input {
      width: 2.4rem;
      margin-right: 0.16rem;
    }
  }
  .questionBtn{
    margin-bottom: .16rem;
  }
  .questionTable{
    /deep/ .cell{
      display: flex;
      justify-content: space-between;
    }
    .icon{
      cursor: pointer;
      &:hover{
        @include fontColor("mainColor");
      }
    }
  }
  /deep/ .el-button{
    @include fontColor("mainColor");
    @include borderSolid(1px, "op2MainColor");
    background: none;
  }
</style>
