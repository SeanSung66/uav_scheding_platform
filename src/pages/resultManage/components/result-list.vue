<template>
  <div class="result-list" :style="{height:isPackUp ? '.65rem' : '100%'}">
    <div class="question-title">
      <div class="text">数据列表</div>
      <img :src="require('../images/'+$store.state.themes+'/border_top.png')" title="搜索" alt="" />
      <el-input class="search-input" v-model="searchText" placeholder="" v-show="showSearch"></el-input>
      <div class="search">
        <img class="search_img" :src="require('../images/'+$store.state.themes+'/search.svg')" alt="" @click="changeShowSearch">
      </div>
    </div>
    <div class="center-list" v-show="!isPackUp">
      <div class="typeList">
        <img 
          :src="typeActive === index ? item.urlActive : item.url" 
          :key="index" 
          :title="item.txt"
          v-for="(item, index) in typeList" 
          class="icon" 
          alt="" 
          @click="changeTab(item, index)" 
        />
      </div>
      <el-date-picker
        class="date-picker"
        v-model="date"
        type="daterange"
        size="mini"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="yyyy-MM-dd"
        @change="changeDate">
      </el-date-picker>
      <div class="tree-wrap" v-show="treeList.length"
        v-loading="loading"
        element-loading-text="数据获取中,请稍后"
        element-loading-spinner="el-icon-loading"
        element-loading-background="rgba(0, 0, 0, 0.6)"
      >
        <el-tree
          class="patrolDot_tree"
          node-key="id"
          ref="patrolDotTree"
          show-checkbox
          v-if="isRefreshTree"
          :data="treeList"
          :props="defaultProps"
          :default-expand-all='false'
          :filter-node-method="filterNode"
          :expand-on-click-node='true'
          :default-checked-keys="checkedKeys"
          :default-expanded-keys="expandedKeys"
          @node-click="clickNode"
          @check="checkTree"
          @node-expand="changeExpand"
          @node-collapse="closedExpand"
        >
          <template slot-scope="{ node, data }"> 
            <!-- 第一层 -->
            <div v-if="node.level == 1" class="render-first">
              <div class="nomal-text">
                <span>{{ node.label }}</span>
              </div>
            </div>
            <!-- 第二层 -->
            <div v-else-if="node.level == 2" class="render-second">
              <i class="el-tree-node__expand-icon el-icon-caret-right first-icon" v-if="!data.getMore && typeActive !== 7"></i>
              <span class="nomal-text" :title="node.data.taskName">{{ node.data.taskName }}</span>
              <span class="node-time" :title="data.createTime">{{data.createTime}}</span>
            </div>
             <!-- 第三层 -->
            <div v-else class="render-third">
              <span class="nomal-text" :title="node.label.split('.') ? node.label.split('.')[0] : node.label">{{ node.label.split('.') ? node.label.split('.')[0] : node.label }}</span>
            </div>
          </template>
        </el-tree>
      </div>
      <!-- <img class="shadow" :src="require('../images/'+$store.state.themes+'/shadow_top.png')" alt="" />
      <img
        class="shadow shadow-bottom"
        :src="require('../images/'+$store.state.themes+'/shadow_bottom.png')"
        alt=""
      /> -->
    </div>
    <div class="bottom-swith">
      <img
        v-if="!isPackUp"
        @click="packUp"
        :src="require('../images/'+$store.state.themes+'/bottom_on.png')"
        alt=""
      />
      <img
        v-if="isPackUp"
        @click="packUp"
        :src="require('../images/'+$store.state.themes+'/bottom_off.png')"
        alt=""
      />
    </div>
  </div>
</template>

<script>
  import AnalyseTree from "../../analyse-center/components/analyseTree"
  import Moment from 'moment'
  import {typeList} from "../config"
  export default {
    props:{
      typeActive: {
        type: Number,
        default: 0
      }
    },
    data() {
      return {
        typeList,
        isPackUp: false, // 是否收起
        loading: false, // 树状loading效果
        searchText: "", // 搜索值
        treeParamsObj: {
          startTime: Moment().subtract('days', 30).format('YYYY-MM-DD'),
          endTime: Moment().format('YYYY-MM-DD'),
        },
        date: [Moment().subtract('days', 30).format('YYYY-MM-DD'), Moment().format('YYYY-MM-DD')],  // 时间段刷选
        showSearch: false,  // 搜索显示
        havchooseList: [], // 树状选中的列表
        defaultProps: {
          children: "missionRecordsEntities",
          label: "name",
          id: "id",
        },
        selectedTreeList: [], // 树状选中的照片列表(不包第一层)
        isRefreshTree: true,  // 刷新树状
        treeList: [],  // 数据列表数据
        loading: false, // 数据列表loading
        checkedKeys: [], //记录默认选中的列表
        expandedKeys: [], // 默认展开的id数组
        expandedItemList: [], // 默认展开的每项
      };
    },
    watch:{
      searchText(val){
        this.$refs.patrolDotTree && this.$refs.patrolDotTree.filter(val);
      },
      showSearch(val){
        // 不显示搜索的时候不刷选
        if(!val){
          this.$refs.patrolDotTree && this.$refs.patrolDotTree.filter()
        }
      },
      selectedTreeList(val) {
        if (this.typeActive == 7) {
          // if (val.length == 2) {
          //   this.$emit('handle-gas-selected', val[1]);
          //   this.$refs.patrolDotTree.setChecked(val[0].id, false)
          //   console.log(this.selectedTreeList);
          //   // this.selectedTreeList = [this.selectedTreeList[1]]
          // } else {
          //   this.$emit('handle-gas-selected', val[0]);
          // }
          this.$emit('handle-gas-selected', val);
          return
        }
        this.getSelectedTreeList()
      },
      // typeActive() {
      //   this.$nextTick(()=>{
      //     this.checkedKeys = this.historyCheckList[this.typeActive]
      //   })
      // }
    },
    created() {
      this.historyCheckList = {}   // 勾选过并且没有取消选中，就切换别的分类的选中项(需求要保留其他类型的选中项)
      this.historyCheckDeepData = {}   // 勾选过并且没有取消选中，就切换别的分类的选中的最深层的数据(需求要保留其他类型的选中项)
    },
    mounted(){
      this.lastChooseList = []  // 上次选中的值
      this.getTreeList()
    },
    methods: {
      // 获取数据列表数据
      getTreeList() {
        this.$get("/dataCenter/getTags", {
          dataType: this.typeActive,
          ...this.treeParamsObj
        }).then((res) => {
          if(res.code === 20000){
            this.treeList = res.param.tagList.map((item) => {
              item.missionRecordsEntities = item.missionRecordsEntities.map(cItem => {
                return {
                  ...cItem,
                  secondLevel: true
                }
              })
              return {
                ...item,
                firstLevel: true,
              }
            })
            this.isRefreshTree = false
            this.$nextTick(()=>{
              this.isRefreshTree = true
            })
          } else {
            this.treeList = []
            this.$message({
              type: "warning",
              message: res.msg,
            });
          }
        })
      },
      // 获取树状选中值
      async getSelectedTreeList(){
        let checkChildList = await this.getCheckedData();
        let havchooseList = checkChildList.filter((item) => {
          return !item.secondLevel && !item.firstLevel
        })
        this.historyCheckDeepData[this.typeActive] = havchooseList
        this.$emit("getChooseList", this.historyCheckDeepData)
        let removeList = this.getArrDifference(havchooseList, this.lastChooseList, "id");
        if(this.lastChooseList.length && removeList.length && ( this.typeActive === 2 || this.typeActive === 3 || this.typeActive === 4 || this.typeActive === 5 )){
          removeList.forEach((item) => {
            this.$emit("removeEarthShow", item.id);
          })
        }
        this.lastChooseList = havchooseList
      },
      // 获取数组中的不同元素
      getArrDifference(arr1, arr2, prop) {
        let newArr = arr1.concat(arr2)
        let idArr = newArr.map((item)=>{
          return item[prop]
        })
        idArr = idArr.filter((v, i, arr) => {
          return arr.indexOf(v) === arr.lastIndexOf(v);
        });
        return newArr.filter((item)=>{
          return idArr.indexOf(item.id) !== -1
        }) || []
      },
      // 获取对应任务的数据
      async getTreeChildrenList(missionRecordsId){
        let res = await this.$get("/dataCenter/getData", {
          dataType: this.typeActive,
          missionRecordsId,
          ...this.treeParamsObj
        })
        if(res.code === 20000){
          return res.param || [];
        } else {
          return []
          this.$message({
            type: "warning",
            message: res.msg,
          });
        }
      },
      // 展开树状
      changeExpand(data, node) {
        this.expandedItemList.push(data)
        this.expandedKeys.push(data.id)
      },
      // 收起树状
      closedExpand(data, node) {
        // 获取点击当前元素的所有子级数据（除了最深层的数据）
        let noDeepElseLevelList = []
        this.getLevelData([data], 0, noDeepElseLevelList, 1)
        noDeepElseLevelList.forEach((item) => {
          let index = this.expandedKeys.indexOf(item.id)
          if(index !== -1) {
            this.expandedKeys.splice(index, 1)
            this.expandedItemList.splice(index, 1)
          } 
        })
      },
      /**获取树状各层数据
       * list => 多层数组
       * level => 0:倒数第二层，1:最深层
       * levelList => 储存找到的对应层的数据数组
       * needEveryLevel => 是否获取每层的数据
       */
      getLevelData(list, level, levelList, needEveryLevel) {
        list.forEach((item) => {
          needEveryLevel && levelList.push(item)
          if (level === 1) {
            if (!item.missionRecordsEntities || !item.missionRecordsEntities.length) {
              !needEveryLevel && levelList.push(item);
            } else {
              this.getLevelData(item.missionRecordsEntities, level, levelList, needEveryLevel);
            }
          } else {
            if ( !item.missionRecordsEntities ) {
              !needEveryLevel && levelList.push(item);
            } else {
              this.getLevelData(item.missionRecordsEntities, level, levelList, needEveryLevel);
            }
          }
        });
      },
      // 选中设备
      checkTree(checkedNode, checkedKeys){
        this.selectedTreeList = checkedKeys.checkedNodes.filter((item) => {
          return !item.firstLevel;
        })
        this.historyCheckList[this.typeActive] = this.selectedTreeList
      },
      // 点击数据列表
      clickNode(data, node){
        if(node.level === 2 && this.typeActive !== 7) {
          // 点击第二层
          let list = [...this.treeList]
          list.forEach(async (item, index) => {
            if(node.parent.data.id === item.id) {
              item.missionRecordsEntities.forEach(async (cItem, cIndex) => {
                if(cItem.id === data.id && !data.getMore) {
                  this.loading = true
                  let res = await this.getTreeChildrenList(data.id);
                  cItem.missionRecordsEntities = res.data
                  cItem.getMore = true; // 是否已经请求过
                  this.loading = false
                  this.expandedKeys.push(cItem.id)
                  this.expandedItemList.push(cItem)
                  this.treeList = list
                }
              })
            }
          })
        } else if (node.level === 3 || this.typeActive == 7) {
          // 点击最深层
          if(node.checked) {
            this.$emit("clickProblemPhoto", data)
          }
        }
      },
      // 刷选
      filterNode(value, data) {
        if (!value) return true;
        return data.name.indexOf(value) !== -1;
      },
      // 切换分类
      changeTab(item, index){
        if(this.typeActive !== index){
          this.expandedKeys = []
          this.expandedItemList = []
          // this.$refs.patrolDotTree.setCheckedKeys([]);
          this.selectedTreeList = this.historyCheckList[index] || []
          this.checkedKeys = this.historyCheckList[index] ? this.historyCheckList[index].map((data) => {
            return data.id
          }) : []
          this.$emit("update:typeActive", index)
          this.$nextTick(()=>{
            this.getTreeList()
          })
        }
      },
      // 点击导出报告
      showExport(){
        if(this.havchooseList.length){
          this.$emit("showExport", true)
        } else {
          this.$message.warning("请选择需要导出的问题");
        }
      },
      // 点击搜索
      changeShowSearch(){
        this.showSearch = !this.showSearch
      },
      // 时间刷选
      changeDate(dateArr){
        if(dateArr){
          this.treeParamsObj.startTime = dateArr[0]
          this.treeParamsObj.endTime = dateArr[1]
        } else {
          this.treeParamsObj.startTime = undefined
          this.treeParamsObj.endTime = undefined
        }
        this.$emit("changeTime", this.treeParamsObj)
        this.getTreeList()
      },
      // 在没有获取子级之前勾选第一、二层的情况下，先获取子级的数据
      async getCheckedData() { 
        if (this.typeActive == 7) return;
        let checkList = [...this.selectedTreeList];
        let treeList = [...this.treeList];
        const allQuery = []
        checkList.forEach((item, index) => {
          if (item.secondLevel && !item.getMore) {
            this.loading = true;
            const oneQuery = this.getTreeChildrenList(item.id)
            allQuery.push(oneQuery);
          }
        });
        // 等待所有接口返回
        await Promise.all(allQuery).then((res) => {
          res.forEach((resItem, index) => {
            if (resItem.data && resItem.data.length) {
              resItem.data.forEach((item) => {
                checkList = checkList.concat(item);
              });
            }
            treeList.forEach((tagItem) => {
              tagItem.missionRecordsEntities.forEach((item) => {
                if (item.id === resItem.taskId) {
                  item.missionRecordsEntities = resItem.data;
                  item.getMore = true; // 是否已经请求过
                }
              })
            });
          });
          this.treeList = treeList;
          this.checkedKeys = this.historyCheckList[this.typeActive] ? this.historyCheckList[this.typeActive].map((item)=>{
            return item.id;
          }) : []
          // this.checkedKeys = this.$refs.patrolDotTree.getCheckedNodes().map((item) => {
          //   return item.id;
          // });
          this.loading = false;
        });
        return checkList;
      },
      packUp() {
        this.isPackUp = !this.isPackUp;
      },
    },
    components:{
      AnalyseTree
    }
  };
</script>

<style lang="scss" scoped>
.result-list {
  width: 100%;
  // height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  z-index: 3;
  transition: height .5s;
  font-size: .14rem;
  /deep/ .el-loading-parent--relative{
    .el-loading-spinner{
      top: 30%;
      font-size: .36rem;
      color: #fff;
      .el-icon-loading{
        @include fontColor("mainColor");
      }
    }
    .el-loading-text{
      font-size: .16rem;
      @include fontColor("mainColor");
    }
  }
  .patrolDot_tree {
    height: calc(100% - 0.5rem);
    background: none;
    overflow: auto;
    z-index: 2;
    &::-webkit-scrollbar {
      display: none;
    }
    .render-first {
      width: 100%;
      height: 0.32rem;
      // margin-bottom: 0.1rem;
      line-height: 0.32rem;
      @include backgroundColor("op1MainColor");
      @include borderSolid(1px, "op6MainColor");
      opacity: 1;
      border-radius: 2px;
      color: #fff;
      display: flex;
      padding: 0 0.1rem;
      justify-content: space-between;
      position: relative;
      &:hover {
        .img {
          display: block !important;
        }
      }
      .img {
        display: none;
        position: absolute;
        top: 50%;
        right: 0.1rem;
        transform: translateY(-50%);
        width: 0.16rem;
        height: 0.16rem;
      }
      // margin-bottom: .1rem;
      .nomal-text {
        align-items: center;
        display: flex;
        width: 100%;
        justify-content: space-between;
      }
    }
    .render-second {
      width: 100%;
      color: #fff;
      padding: 0.1rem 0 0.1rem 0.05rem;
      border-radius: 2px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: relative;
      .first-icon {
        position: absolute;
        left: -0.405rem;
        top: 50%;
        transform: translateY(-50%);
      }
      .nomal-text{
        flex: 1;
        width: 0;
        display: inline-block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        word-break: break-all;
        font-size: .14rem;
      }
      .node-time {
        padding: 0 0.06rem;
        color: rgba(255, 255, 255, 0.6);
        vertical-align: top;
        display: inline-block;
        font-size: .12rem;
      }
    }
    .render-third {
      width: 80%;
      display: flex;
      color: white;
      justify-content: space-between;
      align-items: center;
      .nomal-text {
        display: inline-block;
        width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        word-break: break-all;
      }
    }
    /deep/ .el-tree-node__label {
      color: #fff;
    }
    /deep/ .el-tree-node__content {
      height: 100%;
      padding-right: .16rem;
      margin-left: .16rem;
      &:hover {
        background: none;
      }
    }
    /deep/ .el-tree-node__expand-icon {
      @include fontColor("mainColor");
    }
    /deep/ .el-tree-node__expand-icon.is-leaf {
      color: transparent;
    }
    /deep/ .el-checkbox__inner {
      @include borderColor("op6MainColor");
      background-color: transparent;
    }
    /deep/ .el-checkbox__input.is-checked .el-checkbox__inner,
    /deep/ .el-checkbox__input.is-indeterminate .el-checkbox__inner {
      @include backgroundColor("mainColor");
      @include borderColor("mainColor");
      &::after {
        border: 1px solid #051b34;
        border-left: 0;
        border-top: 0;
      }
      &::before {
        background-color: #051b34;
      }
    }
    /deep/ .el-tree-node:focus > .el-tree-node__content {
      background: none;
    }
    /deep/ .is-leaf {
      color: transparent;
    }
    /deep/ .el-loading-mask {
      z-index: 1;
    }
  }
  .date-picker{
    margin: .16rem .3rem .16rem .25rem;
    width: 85%;
  }
  /deep/ .el-range-input{
    color: #fff;
    background-color: transparent;
  }
  /deep/ .el-range-separator{
    color: #606266;
  }
  /deep/.el-input__inner{
    background: none;
    @include borderSolid(1px, "op7MainColor");
  }
  .center-list {
    flex: 1;
    height: calc(100% - 0.4rem);
    @include bgUrl("../images/", "/content_bg.png"); // 之前的绿色版里用颜色值
    background-size: 100% 100%;
    position: relative;
    overflow: hidden;
    .typeList{
      // @include bgUrl("../images/", "/shadow_bg.png"); // 之前的绿色版里用颜色值
      @include backgroundLinearColor(45deg, "op1MainColor", 0%, "op2MainColor", 100%);
      background-repeat: repeat-y;
      background-size: 100% 100%;
      display: flex;
      justify-content: space-around;
      // margin-top: .21rem;
      height: .4rem;
      position: relative;
      z-index: 1;
      .icon{
        width: .24rem;
        cursor: pointer;
      }
    }
    .shadow {
      width: 100%;
      height: 0.48rem;
      position: absolute;
      top: 0;
      left: 0;
    }
    .shadow-bottom {
      top: auto;
      bottom: 0;
    }
    .tree-wrap{
      height: 90%;
      .treeList{
        height: calc(100% - .7rem);
      }
    }
  }
  .question-title {
    width: 100%;
    height: 0.42rem;
    position: relative;
    display: flex;
    justify-content: space-between;
    .text {
      position: absolute;
      left: 0.16rem;
      bottom: 0.06rem;
    }
    /deep/.el-input__inner{
      height: .28rem;
      line-height: .28rem;
    }
    .search-input{
      position: absolute;
      right: 0.36rem;
      bottom: 0.02rem;
      width: 1.5rem;
      height: .28rem;
    }
    .search{
      display: flex;
      align-items: center;
      color: #fff;
      position: absolute;
      right: 0.16rem;
      bottom: 0.06rem;
      .search_img{
        width: .18rem;
        height: .18rem;
        // position: absolute;
        // right: 0.16rem;
        // bottom: 0.06rem;
        cursor: pointer;
        margin-right: .08rem;
        &:last-child{
          margin-right: 0;
        }
      }
      /deep/.el-input{
        height: 90%;
        width: 90%;
      }
      /deep/.el-input__inner{
        background: none;
        @include borderSolid(1px, "op2MainColor");
        width: 90%;
        height: 90%;
      }
    }
    img {
      width: 100%;
      height: 100%;
    }
  }
  .bottom-swith {
    width: 100%;
    height: 0.23rem;
    img {
      width: 100%;
      height: 100%;
      cursor: pointer;
    }
  }
}
/deep/.el-tree-node__content {
  margin-right: 0.1rem;
  margin-bottom: 0.1rem;
}
</style>