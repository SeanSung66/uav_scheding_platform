<template>
  <div class="defectSet">
    <div class="header">
      <i class="el-icon-arrow-left icon" @click="hideSet"></i>
      <span>缺陷列表</span>
    </div>
    <div class="content">
      <div class="search">
        <el-input
          class="name"
          v-model="name"
          placeholder="请输入关键字"
        ></el-input>
        <el-button
          @click="getTableList"
          class="search_btn"
          >查 询</el-button
        >
        <el-button
          @click="reset"
          >重 置</el-button
        >
        <div class="btn_wrap">
          <el-button
            size="small"
            @click="add"
            class="search_btn"
            >添加缺陷</el-button
          >
          <el-button
            size="small"
            @click="del"
            >删 除</el-button
          >
        </div>
      </div>
      <div class="choosed" v-show="selectedList.length">
        已选择{{selectedList.length}}项   <span class="cancelChoosed" @click="cancelChoosed">取消选择</span>
      </div>
      <el-table
        ref="table"
        class="table"
        :data="defectList"
        border
        :row-key="(row)=>{ return row.id }"
        @selection-change="selectedItem">
        <el-table-column
          :reserve-selection='true'
          type="selection"
        >
        </el-table-column>
        <el-table-column prop="name" label="缺陷名"></el-table-column>
        <el-table-column prop="modifyTime" label="最后修改时间"></el-table-column>
        <el-table-column label="操作">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="edit(scope.row)" class="btn">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
      <!-- <div class="pagination">
        <Page
          :totolPage="pagination.totalPage"
          :totalCount="pagination.totalCount"
          @handleChange="handleCurrentChange"
        ></Page>
      </div> -->
    </div>
    <el-dialog
      :visible.sync="isEditDefect"
      :title="`${isEdit ? '编辑' : '添加'}缺陷`"
      width="600px"
      :close-on-press-escape="false"
    >
      <div class="editDefect">
        <div class="editDefect_item">
          <span class="txt">缺陷名：</span>
          <el-input
            class="defectName"
            v-model="defectName"
            placeholder="请输入缺陷名字"
          ></el-input>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="hideEditSet">取 消</el-button>
        <el-button type="primary" @click="save">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
// import Page from "../../../../components/page"
export default {
  data() {
    return {
      // pagination: { // 分页器
      //   pageSize: 10, // 每页查询条数
      //   totalCount: 0,
      //   current: 1,
      //   totalPage: 0,
      // },
      name: undefined, // 关键字
      defectList: [], // 缺陷列表数据
      selectedList: [],  // 选中的项
      isEditDefect: false,  // 编辑缺陷
      defectName: undefined, // 编辑缺陷名字
      isEdit: false, // 缺陷是否是修改
      editObj: {}, // 修改的缺陷
    }
  },
  mounted(){
    this.getTableList()
  },
  methods:{
    // 保存缺陷
    save(){
      if(!this.defectName.length){
        this.$message({
          type:'error',
          message: "请输入缺陷名"
        })
        return
      }
      this.$post("/defectType/save/or/update/defect/type",{
        id: this.isEdit ? this.editObj.id : undefined,
        name: this.defectName,
      }).then((res)=>{
        if(res.code === 20000){
          this.hideEditSet()
          this.getTableList()
        } else {
          this.$message({
            type:'warning',
            message: res.msg
          })
        }
      })
    },
    // 任务列表分页
    handleCurrentChange(currPage) {
      this.pagination.current = currPage;
      this.getTableList()
    },
    // 选中表格项
    selectedItem(list){
      this.selectedList = list.map((item)=>{
        return item.id
      })
    },
    // 取消选中项
    cancelChoosed(){
      this.$refs.table.clearSelection()
      // this.selectedList = []
    },
    getTableList(){
      this.$get("/defectType/all/list",{
        name: this.name
      }).then((res)=>{
        if(res.code === 20000){
          // this.pagination.totalCount = res.param.page.totalCount || 0
          // this.pagination.totalPage = res.param.page.totalPage || 0
          this.defectList = res.param.list || []
        } else {
          this.$message({
            type:'warning',
            message: res.msg
          })
          this.defectList = []
          // this.pagination.totalCount = 0
          // this.pagination.totalPage = 0
        }
        this.$emit("defectList",this.defectList)
      })
    },
    // 打开编辑缺陷
    add(){
      this.isEditDefect = true
      this.defectName = undefined
    },
    // 编辑缺陷
    edit(item){
      this.isEdit = true
      this.isEditDefect = true
      this.editObj = item
      this.defectName = item.name
    },
    // 隐藏编辑缺陷
    hideEditSet(){
      this.isEditDefect = false
      this.isEdit = false
    },
    // 删除缺陷
    del(){
      if(!this.selectedList.length){
        this.$message({
          type:'warning',
          message: "请选择需要删除的缺陷设置"
        })
        return
      }
      this.$confirm(("确定要删除吗?", `确定要删除已选择的${this.selectedList.length}个缺陷吗？`), {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        customClass:"confirm"
      }).then(() => {
        this.$post("/defectType/delete",this.selectedList).then((res)=>{
          if(res.code === 20000){
            this.$message({
              type:'success',
              message: "删除成功"
            })
            this.$refs.table.clearSelection()
            this.getTableList()
          } else {
            this.$message({
              type:'warning',
              message: res.msg
            })
          }
        })
      });
    },
    // 重置
    reset(){
      this.name = undefined
      this.getTableList()
    },
    // 关闭
    hideSet(){
      this.$emit("hideSet")
    },   
  }, 
  components: {
    // Page    
  }
}
</script>

<style lang="scss" scoped>
  .defectSet{
    font-size: .14rem;
    position: absolute;
    top: 0;
    right: -1px;
    bottom: 0;
    width: 75%;
    background: #051d28;
    box-sizing: border-box;
    .header{
      height: 0.4rem;
      line-height: 0.4rem;
      @include backgroundColor("op04MainColor")
      @include borderSolidBottom(1px, "op2MainColor");
      color: rgba(255, 255, 255, 0.8);
      padding-left: 0.16rem;
      box-sizing: border-box;
      .icon{
        @include fontColor("mainColor");
        cursor: pointer;
        margin-right: .16rem;
      }
    }
    .content{
      padding: .16rem;
      .search{
        .name{
          width: 3rem;
          margin-right: .16rem;
        }
        .search_btn{
          @include backgroundColor("mainColor");
          color: #000;
        }
      }
      .btn_wrap{
        margin: .16rem 0;
      }
      .table{
        @include borderSolidBottom(1px, "op1MainColor");
        /deep/ .el-table__body tr.current-row>td{
          background: none;
        }
        .btn{
          padding: .08rem;
        }
      }
      .choosed{
        @include backgroundColor("op1MainColor");
        padding: .08rem;
        color: #fff;
        margin-bottom: .08rem;
        cursor: pointer;
        .cancelChoosed{
          @include fontColor("mainColor");
          margin-left: .32rem;
        }
      }
      
    }
    .editDefect{
      .editDefect_item{
        display: flex;
        justify-self: start;
        .txt{
          display: inline-block;
          width: 20%;
          height: .4rem;
          line-height: .4rem;
          font-size: .14rem;
          color: #fff;
        }
      }
    }
  }
</style>
