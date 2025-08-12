<template>
  <div class="rightTable_wrap">
    <div class="rightTable">
      <!-- <div class="search_wrap">
        <el-input
          size="small"
          v-model="name"
          placeholder="请输入关键字"
        ></el-input>
        <el-button size="small" @click="search">查询</el-button>
        <el-button size="small" @click="reset">重置</el-button>
      </div> -->
      <div class="btn">
        <el-button size="small" @click="getAI">AI识别</el-button>
        <el-button size="small" @click="backSimple" v-if="typeId === 25">AI识别</el-button>
        <el-button size="small" @click="delListItem(selectedTableList)">批量删除</el-button>
        <el-button size="small" @click="cancelQuestion">解决问题</el-button>
      </div>
      <div class="chooseItem" v-if="selectedTableList.length">
        <span class="chooseNum">已选 {{selectedTableList.length}} 张照片</span>
        <span class="cancelChoose" @click="cancelChoose">取消选择</span>
      </div>
      <el-table
        :data="tableList"
        border
        v-loading="isLoading"
        element-loading-background="rgba(5, 29, 40, .8)"
        ref="table"
        @selection-change="selectionTable"
      >
        <el-table-column
          type="selection"
          width="55">
        </el-table-column>
        <el-table-column label="缩略图">
          <template slot-scope="scope">
            <div class="pic-img-div" v-if="scope.row.thumbnailUrlVisible">
              <img :src="pic + scope.row.thumbnailUrlVisible" alt="" class="twoImg" @click="showBigImg({photoUrl: scope.row.photoUrlVisible})"/>
              <img :src="getImgUrl(scope.row)" alt=""  class="twoImg" @click="showBigImg(scope.row)"/>
            </div>
            <img v-else :src="getImgUrl(scope.row)" alt="" class="single" @click="showBigImg(scope.row)"/>
          </template>
        </el-table-column>
        <el-table-column prop="photoName" label="照片名"></el-table-column>
        <el-table-column prop="photoTime" label="时间"></el-table-column>
        <el-table-column prop="problemStatus" label="问题状态">
          <template slot-scope="scope">
            <span
              :class="{
                blue: scope.row.problemStatus == 3,
                red: scope.row.problemStatus == 2,
                green: scope.row.problemStatus == 1,
              }"
            >{{!scope.row.problemStatus?'未识别':scope.row.problemStatus==1?'无问题':scope.row.problemStatus==2?'有问题':scope.row.problemStatus==3?'已解决':''}}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template slot-scope="scope">
            <el-button size="small" @click="setMark(scope.row)">标记</el-button>
            <el-button size="small" @click="delListItem([scope.row])">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-pagination
      layout="prev, pager, next"
      :page-size="pagination.limit"
      :total="pagination.totalCount"
      :current-page="pagination.current"
      @current-change="handleCurrentChange"
      @prev-click="handleCurrentChange"
      @next-click="handleCurrentChange"
    ></el-pagination>
    <!-- 查看图片 -->
    <div id="images" v-viewer v-show="false">
      <img
        v-for="(item, index) in showBigImgList"
        :key="index"
        :src="item"
        alt=""
      />
    </div>
  </div>
</template>

<script>
export default {
  props: {
    tableList: {
      type: Array,
      default: () => [],
    },
    typeId: {
      type: Number,
      default: -1
    }
  },
  data() {
    return {
      isLoading: false,  // 表格loading
      pagination: { // 分页器
        limit: 10, // 每页查询条数
        totalCount: 0,
        current: 10,
      },
      paramsName: undefined,  // 参数传入的关键字
      name: undefined,  // 关键字
      selectedTableList:[],  // 选中的列表项
      pic: `http://${this.wsBaseUrl}`,
      showBigImgList: [], // 放大的照片列表
    }
  },
  computed:{  
    // 获取红外图片地址
    getImgUrl(item, ori){
      return function(item, ori){
        return item.problemUrl ? this.pic + item.problemUrl : ori ? this.pic + item.photoUrl : this.pic + item.photoThumbUrl
      }
    },
  },
  methods:{
    // 点击放大原图
    showBigImg(item){
      this.showBigImgList = [this.getImgUrl(item, true)]
      const viewer = this.$el.querySelector("#images").$viewer
      viewer.show()
    },
    // 选择列表
    selectionTable(val){
      this.selectedTableList = val
      this.$emit("selectedTableList", val)
    },
    // 删除问题
    delListItem(list){
      this.$emit("selectedTableList", list)
      this.$emit("deletePhoto", 1)
    },
    // 分页
    handleCurrentChange(currPage) {
      this.pagination.current = currPage;
      this.$emit("getTableList", currPage)
    },
    // 标记
    setMark(item){
      this.$emit("setMark", item)
    },
    // 取消选中
    cancelChoose(){
      this.selectedTableList = []
      this.$emit("selectedTableList", [])
      this.$refs.table.clearSelection()
    },
    // 解决问题
    cancelQuestion(){
      this.$emit("cancelQuestion")
    },
    // AI识别
    getAI() {
      this.$emit("getAI")
    },
    // 返回复样本
    backSimple() {
      this.$emit("backSimple")
    }
  }, 
}
</script>

<style lang="scss" scoped>
  .rightTable_wrap{
    height: calc(100% - 0.35rem);
    overflow: hidden;
  }
  .rightTable{
    padding: .16rem;
    height: calc(100% - 0.8rem);
    .btn{
      margin-bottom: .16rem;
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
    .single{
      width: 1.6rem;
    }
    .pic-img-div{
      width: 1.6rem;
      .twoImg{
        width: 50%;
        vertical-align: top;
      }
    }
  }
  /deep/ .el-table{
    height: calc(100% - 0.5rem);
  }
  /deep/ .el-pagination{
    margin-right: .16rem;
    margin-top: 0;
    background: none !important;
  }
  .search_wrap{
    margin-bottom: .16rem ;
    /deep/ .el-input {
      width: 2.4rem;
      margin-right: 0.16rem;
    }
  }
  .blue {
    color: #3AC932;
  }
  .red {
    color: #f80000;
  }
  .green{
    @include fontColor("op6MainColor");
  }
</style>
