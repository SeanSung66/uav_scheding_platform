<template>
  <div class="backLandPoint">
    <div class="info-all-item">
      <div class="top">
        <div class="left">
          <label class="left-title">备降点</label>
        </div>
        <div class="right">
          <div class="right-get" @click="getPoint">
            <i class="el-icon-download"></i>
            <span>获取</span>
          </div>
        </div>
      </div>
    </div>
    <div class="main_content">
      <div class="top">
        <div
          class="top_item"
          v-for="item in initialDataList"
          :key="item.key"
        >
          <span class="txt">{{item.txt}}:</span>
          <el-input
            class="input"
            size="small"
            v-model="item.value">
          </el-input>
        </div>
        <el-button size="small" class="btn" @click="addPoint">新建保存</el-button>
      </div>
      <div class="table">
        <el-table
          :data="pointList"
          :row-class-name="tableRowClassName"
          border
          v-loading="isLoading"
          element-loading-background="rgba(5, 29, 40, .8)"
          ref="table"
        >
          <el-table-column prop="name" label="名称"></el-table-column>
          <el-table-column prop="backLandPointLng" label="经度"></el-table-column>
          <el-table-column prop="backLandPointLat" label="纬度"></el-table-column>
          <el-table-column prop="gotoBackLandPointAlt" label="高度"></el-table-column>
          <el-table-column label="操作" width="230">
            <template slot-scope="scope">
              <el-button size="small" @click="setPoint(scope.row)">设置</el-button>
              <el-button size="small" @click="editPoint(scope.row)">编辑</el-button>
              <el-button size="small" @click="delPoint(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <el-dialog
      width="30%"
      custom-class="importModel"
      :visible.sync="isShowEditPoint"
      :modal="false"
      :close-on-click-modal="false"
      :before-close="cancel"
    >
      <span class="model-title" slot="title">{{currentPoint.name ? '修改' : '保存'}}备降点</span>
      <div class="edit_content">
        <div class="edit_item">
          <span class="name">名称</span>
          <el-input class="input" v-model="paramsObj.name" placeholder="请输入备降点名称"></el-input>
        </div>
        <template v-if="currentPoint.name">
          <div class="edit_item">
            <span class="name">经度</span>
            <el-input class="input" v-model="paramsObj.backLandPointLng" placeholder="请输入经度"></el-input>
          </div>
          <div class="edit_item">
            <span class="name">纬度</span>
            <el-input class="input" v-model="paramsObj.backLandPointLat" placeholder="请输入纬度"></el-input>
          </div>
          <div class="edit_item">
            <span class="name">高度</span>
            <el-input class="input" v-model="paramsObj.gotoBackLandPointAlt" placeholder="请输入高度"></el-input>
          </div>
        </template>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" class="submit" @click="submit">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  props: {
    nestId: {
      type: Number,
      default: -1
    },
    nestUuid: {
      type: String,
      default: ""
    },
  },
  data() {
    return {
      initialDataList:[  // 按钮列表
        {
          key: "backLandPointLng",
          value: "",
          txt: "经度"
        },
        {
          key: "backLandPointLat",
          value: "",
          txt: "纬度"
        },
        {
          key: "gotoBackLandPointAlt",
          value: "",
          txt: "高度"
        },
      ],
      pointList: [],  // 备降点列表
      isLoading: false,  // 表格loading
      isShowEditPoint: false, // 显示隐藏编辑框
      currentPoint: {},  // 当前编辑的备降点
      paramsObj: {  // 编辑需要的对象
        name: undefined,
        backLandPointLng: undefined,
        backLandPointLat: undefined,
        gotoBackLandPointAlt: undefined
      },
    }
  },
  watch: {
    nestId() {
      this.getPointList()
    }
  },
  mounted() {
    this.getPointList()
  },
  methods:{
    tableRowClassName({row, rowIndex}) {
      let num = 0
      this.initialDataList.forEach(item => {
        if(item.value !== "" && Number(item.value) === row[item.key]) {
          num = num + 1
        }
      })
      if(num === this.initialDataList.length) {
        return 'active'
      } else {
        return ''
      }
    },
    // 新建备降点
    addPoint() {
      let num = 0
      this.initialDataList.forEach(item => {
        if(item.value !== '') {
          num = num + 1
        }
      })
      if(num !== this.initialDataList.length) {
        this.$message({
          type:'warning',
          message: "请输入需要新建的经度、纬度和高度"
        })
        return
      }
      // 判断新建的保存点是否已存在
      let tableRow = document.getElementsByClassName("table")[0].getElementsByClassName("el-table__row")
      if(tableRow.length) {
        for(let i = 0; i < tableRow.length; i++) {
          if(this.hasClass(tableRow[i], 'active')) {
            this.$confirm("该备降点已存在，确定还要新建吗?", "提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning"
            }).then((res) => {
              this.isShowEditPoint = true
            })
            break
          } else if(i === tableRow.length - 1){
            this.isShowEditPoint = true
          }
        }
      } else {
        this.isShowEditPoint = true
      }
    },
    // 获取dom是否有class
    hasClass(ele, cls) {
      return (' ' + ele.className + ' ').indexOf(' ' + cls + ' ') > -1
    },
    // 删除默认备降点
    delPoint(row) {
      this.$confirm("此操作将会永久删除该备降点，是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then((res) => {
        this.$get("/backLandFun/delete", {
          id: row.id
        }).then((res)=>{
          if(res.code === 20000){
            this.$message({
              type:'success',
              message: "删除成功"
            })
            this.getPointList()
          } else {
            this.$message({
              type:'warning',
              message: res.msg
            })
          }
        }).catch((e) => {
          this.$message.error("删除备降点失败！");
        });
      })
    },
    // 获取默认备降点
    getPoint() {
      this.$get(`/nest/get/nest/default/back/land/point/${this.nestId}`).then((res)=>{
        if(res.code === 20000){
          this.initialDataList = this.initialDataList.map(item => {
            let value = "" 
            for(let key in res.param) {
              if(key === item.key) {
                value = res.param[key]
              }
            }
            return {
              ...item,
              value
            }
          })
        } else {
          this.$message({
            type:'warning',
            message: res.msg
          })
          this.initialDataList = this.initialDataList.map(item => {
            return {
              ...item,
              value: ""
            }
          })
        }
      }).catch((e) => {
        this.$message.error("获取默认备降点失败！");
      });
    },
    // 编辑备降点
    editPoint(row) {
      this.currentPoint = row
      this.paramsObj = { ...row }
      this.isShowEditPoint = true
    },
    // 设置备降点
    setPoint(row) {;
      this.$post("/nest/set/backLandPoint", {
        nestId: this.nestId,
        backLandPointLat: row.backLandPointLat, 
        backLandPointLng: row.backLandPointLng, 
        gotoBackLandPointAlt: row.gotoBackLandPointAlt, 
      }).then((res)=>{
        if(res.code === 20000){
          this.$message({
            type:'success',
            message: "设置成功"
          })
        } else {
          this.$message({
            type:'warning',
            message: res.msg
          })
        }
      }).catch((e) => {
        this.$message.error("设置备降点失败！");
      });
    },
    // 获取备降点列表
    getPointList() {
      this.isLoading = true;
      this.$get(`/backLandFun/list/${this.nestId}`).then((res)=>{
        this.isLoading = false;
        if(res.code === 20000){
          this.pointList = res.param.backLandFunEntities || []
        } else {
          this.$message({
            type:'warning',
            message: res.msg
          })
          this.pointList = []
        }
      }).catch((e) => {
        this.isLoading = false;
        this.pointList = [];
        this.$message.error("获取备降点列表失败！");
      });
    },
    // 取消编辑
    cancel() {
      this.currentPoint = {}
      this.isShowEditPoint = false
      for(let key in this.paramsObj) {
        this.paramsObj[key] = undefined
      }
    },
    submit() {
      if(this.currentPoint.name) {
        if((this.paramsObj.name ?? '') === '') {
          this.$message.error("请输入备降点名称");
          return
        }
        if((this.paramsObj.backLandPointLng ?? '') === '') {
          this.$message.error("请输入备降点经度");
          return
        }
        if((this.paramsObj.backLandPointLat ?? '') === '') {
          this.$message.error("请输入备降点纬度");
          return
        }
        if((this.paramsObj.gotoBackLandPointAlt ?? '') === '') {
          this.$message.error("请输入备降点高度");
          return
        }
        this.$post("/backLandFun/update",{
          ...this.paramsObj
        }).then((res)=>{
          if(res.code === 20000){
            this.$message({
              type:'success',
              message: "修改成功"
            })
            this.getPointList()
            this.cancel()
          } else {
            this.$message({
              type:'warning',
              message: res.msg
            })
          }
        }).catch((e) => {
          this.$message.error("修改备降点失败！");
        });
      } else {
        if((this.paramsObj.name??'') === '') {
          this.$message.error("请输入备降点名称");
          return
        }
        let obj = {}
        this.initialDataList.forEach(item => {
          obj[item.key] = Number(item.value)
        })
        this.$post("/backLandFun/save",{
          ...this.paramsObj,
          ...obj,
          nestId: this.nestId,

        }).then((res)=>{
          if(res.code === 20000){
            this.$message({
              type:'success',
              message: "保存成功"
            })
            this.getPointList()
            this.cancel()
          } else {
            this.$message({
              type:'warning',
              message: res.msg
            })
          }
        }).catch((e) => {
          this.$message.error("保存备降点失败！");
        });
      }
    }
          
  }, 
  components: {
          
  }
}
</script>

<style lang="scss" scoped>
  .backLandPoint {
    width: 100%;
    .info-all-item {
      width: 100%;
      .top {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        margin-bottom: .06rem;
      }
      .left {
        margin-bottom: 0.06rem;
        &-title {
          display: inline-block;
          width: 100%;
        }
      }
      .right {
        text-align: center;
        &-get {
          margin-inline-start: auto;
          width: 0.88rem;
          cursor: pointer;
          i {
            margin-right: 0.1rem;
          }
        }
      }
    }
    .main_content {
      border: 1px solid #c0c4cc;
      padding: .16rem;
      border-radius: 2px;
      .top {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        margin-bottom: .16rem;
        .top_item {
          flex: 1;
          padding-right: 0.2rem;
          .txt {
            margin-right: 5%;
          }
          .input {
            display: inline-block;
            width: 80%;
            /deep/ .el-input__inner {
              border: 1px solid #c0c4cc;
            }
          }
        }
        .btn {
          height: .32rem;
          line-height: .32rem;
          padding: 0 0.15rem;
        }
      }
    }
    /deep/ .el-button {
      border: 1px solid #c0c4cc;
      border-radius: 2px;
      background: none;
      color: #FFFFFF;
    }
    /deep/ .el-table {
      height: 100%;
      max-height: calc(100% - 0.6rem);
      color: rgba(255, 255, 255, 0.8);
      background-color: transparent;
      @include borderSolidBottom(1px, "op1MainColor");
      &::-webkit-scrollbar {
        width: 6px;
        height: 6px;
      }
      .active {
        @include backgroundColor("op2MainColor", important);
      }
      // &::-webkit-scrollbar-thumb {
      //   border-radius: 0.1rem;
      //   @include backgroundColor("op6MainColor");
      // }
      // &::-webkit-scrollbar-track {
      //   opacity: 0;
      // }
      .el-table__body-wrapper {
        height: calc(100% - 0.48rem);
        overflow-y: auto;
      }
      thead {
        color: rgba(255, 255, 255, 0.8);
        @include backgroundColor("op1MainColor");
        th,
        tr {
          @include backgroundColor("op1MainColor");
        }
      }
      tbody {
        th{
          @include backgroundColor("op1MainColor");
        }
        tr {
          background-color: transparent !important;
        }
        .el-table__row {
          &:hover {
            > td {
              @include backgroundColor("op1MainColor");
            }
          }
        }
      }
    }

    /deep/.el-table--border,
    /deep/.el-table--group {
      @include borderSolid(1px, "op1MainColor");
    }
    /deep/.el-table--border {
      td,
      th {
        @include borderSolidRight(1px, "op1MainColor");
        @include borderSolidBottom(1px, "op1MainColor");
      }
      &::after,
      &::before {
        background-color: transparent;
      }
    }
    /deep/.importModel {
      margin-top: 30vh !important;

      .el-input__inner{
        @include borderSolid(1px, "op2MainColor");
      }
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
      .model-title {
        display: flex;
        align-items: center;
        font-size: 0.16rem;
        font-weight: 300;
        line-height: 0.2rem;
        // color: rgba(255,255,255,1);
        img {
          width: 0.2rem;
        }
        .icon{
          margin-right: 0.1rem;
          @include fontColor("op8MainColor");
          font-size: 0.16rem;
        }
      }
      .edit_content {
        .name {
          color: #fff;
          margin-bottom: .08rem;
          display: block;
        }
        .input {
          margin-bottom: .24rem;
        }
      }
      .submit {
        @include backgroundColor("mainColor");
      }
    }
  }
</style>
