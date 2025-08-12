<template>
  <div class="list" :style="{height:isPackUp ? '.65rem' : '100%'}">
    <div class="question-title">
      <div class="text">问题列表</div>
      <img :src="require('../images/'+$store.state.themes+'/border_top.png')" class="question-title-top" title="搜索" alt="" />
      <el-input class="search-input" v-model="searchText" placeholder="" v-show="showSearch"></el-input>
      <div class="search">
        <img class="search_img" :src="require('../images/'+$store.state.themes+'/search.svg')" alt="" @click="changeShowSearch">
        <img class="search_img" :src="require('../images/'+$store.state.themes+'/icon_export.svg')" title="导出分析报告" alt="" @click="showExport">
        <i class="search_img el-icon-document" title="导出样本标记" alt="" @click="exportMark" />
      </div>
    </div>
    <div class="center-list" v-show="!isPackUp">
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
      <div class="tree-wrap" v-show="tagList.length"
        v-loading="loading"
        element-loading-text="数据获取中,请稍后"
        element-loading-spinner="el-icon-loading"
        element-loading-background="rgba(0, 0, 0, 0.6)"
      >
        <div class="checkNum" v-if="getTreeList.length">
          <el-checkbox
            v-model="checkAll"
            @change="checkAllChange"
          >全选</el-checkbox>
          <span>已选{{havchooseList.length}}条数据</span>
        </div>
        <AnalyseTree 
          ref="analyseTree"
          activeName="question"
          :loading.sync="loading"
          :tagList.sync="tagList"
          :searchText="searchText" 
          :treeParamsObj="treeParamsObj"
          @clickNode="clickNode"
          @selectedTreeList="getSelectedTreeList">
        </AnalyseTree>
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
    <el-dialog
      class="exportMark"
      title="导出样本标记"
      width="6.4rem"
      top="2.5rem"
      :visible.sync="isShowExportMark"
      :modal="false"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :before-close="cancelExportMark"
    >
      <div class="exportMark_content">
        <div class="exportMark_title">选择问题类型</div>
        <div class="exportMark_item">
          <el-checkbox
            @change="checkAllMarkChange"
            v-model="checkAllMark"
          >全选</el-checkbox>
        </div>
        <div
          class="exportMark_item exportMark_right"
        >
          <el-checkbox
            v-for="(item,index) in exportMarkTypeList"
            :key="item.typeId"
            @change="(val) => {checkItemMarkChange(val, index)}"
            v-model="item.checked"
            :disabled="item.disabled"
          >{{item.problemName}}</el-checkbox>
        </div>
        <div class="export_bottom">
          <div class="export_bottom_item">
            <div class="export_title">照片名称</div>
            <el-input placeholder="请输入名称" v-model="exportMarkObj.name" size="small"></el-input>
          </div>
          <div class="export_bottom_item">
            <div class="export_title">照片序号</div>
            <el-input placeholder="请输入序号" v-model="exportMarkObj.num" size="small"></el-input>
          </div>
        </div>
      </div>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="cancelExportMark">取 消</el-button>
        <el-button
          type="primary"
          @click="submitExportMark"
        >确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
  import AnalyseTree from "../../analyse-center/components/noTSTree"
  import Moment from 'moment'
  import {getCurrentTab} from '../../analyse-center/permissions'
  export default {
    props:{
      btnKey: {
        type: String,
        default: ""
      }
    },
    data() {
      return {
        isPackUp: false, // 是否收起
        loading: false, // 树状loading效果
        searchText: "", // 搜索值
        tagList:[], // 标签列表
        treeParamsObj: {
          startTime: Moment().subtract('days', 30).format('YYYY-MM-DD'),
          endTime: Moment().format('YYYY-MM-DD'),
        },
        date: [Moment().subtract('days', 30).format('YYYY-MM-DD'), Moment().format('YYYY-MM-DD')],  // 时间段刷选
        showSearch: false,  // 搜索显示
        havchooseList: [], // 树状选中的列表
        checkAll: true, // 全选
        isShowExportMark: false,  // 显示样本标记弹窗
        checkAllMark: false, // 样本标记全选
        exportMarkTypeList: [],  // 导出标记问题类型列表
        exportMarkObj: {
          name: undefined,
          num: undefined
        }
      };
    },
    watch:{
      searchText(val){
        this.$refs.analyseTree.$refs.patrolDotTree && this.$refs.analyseTree.$refs.patrolDotTree.filter(val);
      },
      showSearch(val){
        // 不显示搜索的时候不刷选
        if(!val){
          this.$refs.analyseTree.$refs.patrolDotTree && this.$refs.analyseTree.$refs.patrolDotTree.filter()
        }
      },
      btnKey(newVal, oldVal){
        this.treeParamsObj.type = newVal
        if(oldVal != null){
          this.$cancel()
        }
        this.refreshList(1)
        this.isShowExportMark = false
      }
    },
    computed: {
      getTreeList(){
        return this.tagList.filter((item) => item.hasMissionPhoto)
        // return this.tagList
      },
    },
    methods: {
      // 标记全选
      checkAllMarkChange(val) {
        this.checkAllMark = val
        this.exportMarkTypeList = this.exportMarkTypeList.map(item => {
          return {
            ...item,
            checked: val
          }
        })
      },
      // 标记单项
      checkItemMarkChange(val, index) {
        this.$set(this.exportMarkTypeList, index, {
          ...this.exportMarkTypeList[index],
          checked: val
        })
        this.checkAllMark = this.exportMarkTypeList.filter(item => item.checked).length === this.exportMarkTypeList.length ? true : false
      },
      // 全选
      checkAllChange(val) {
        if (this.checkAll) {
          this.$refs.analyseTree.$refs.patrolDotTree.setCheckedNodes(this.tagList);
          let list = []
          this.getDeepestLevel(this.tagList, list, 1)
          // 去重
          const res = new Map();
          list = list.filter((list) => !res.has(list.id) && res.set(list.id, 1))
          this.$refs.analyseTree.checkTree({}, {checkedNodes: [...list]})
        } else {
          this.$refs.analyseTree.$refs.patrolDotTree.setCheckedKeys([]);
          this.$refs.analyseTree.checkTree({}, {
            checkedKeys: [],
            checkedNodes: [],
            halfCheckedKeys: [],
            halfCheckedNodes: []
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
      // 取消导出标记
      cancelExportMark() {
        this.isShowExportMark = false
        this.checkAllMark = false
        for(let key in this.exportMarkObj) {
          this.exportMarkObj[key] = undefined
        }
      },
      // 导出样本标记
      exportMark(){
        let noneNonConformingList = this.havchooseList.filter((item) => {
          return item.problemSource !== 8 && item.problemSource !== 17 && item.problemSource !== 2  && item.problemSource !== 1 && item.problemSource !== 32  && item.problemSource !== 34
        })
        if( noneNonConformingList.length < this.havchooseList.length){
          this.$message({
            type:'warning',
            message: "违建识别、违章识别的违建点和表计读数、红外测温无法导出"
          })
          if( !noneNonConformingList.length ){
            return
          }
        }
        let typeList = []
        noneNonConformingList.forEach((item) => {
          item.defectInfoEntityList.forEach(dItem => {
            let tIndex = typeList.findIndex(tItem => dItem.typeId === tItem.typeId)
            if(tIndex === -1) {
              typeList.push({
                photoId: `${item.dataId}`,
                typeId: dItem.typeId,
                problemSource: item.problemSource,
                checked: false,
                problemName: dItem.type
              })
            } else if(typeList[tIndex].photoId.indexOf(item.dataId) === -1){
              typeList[tIndex] = {
                ...typeList[tIndex],
                photoId: `${typeList[tIndex].photoId},${item.dataId}`
              }
            }
          })
        })
        // const res = new Map()
        // typeList = typeList.filter(item => !res.has(item.typeId) && res.set(item.typeId, 1))
        // typeList = typeList.filter(item => !res.has(item.photoId) && res.set(item.photoId, 1)) 
        this.exportMarkTypeList = typeList
        this.isShowExportMark = true
        console.log('this.exportMarkTypeList: ', this.exportMarkTypeList);
        // let noneNonConformingList = this.havchooseList.filter((item) => {
        //   return item.problemSource !== 8 && item.problemSource !== 17
        // })
        // if( noneNonConformingList.length < this.havchooseList.length){
        //   this.$message({
        //     type:'warning',
        //     message: "违建识别和违章识别的违建点无法导出"
        //   })
        //   if( !noneNonConformingList.length ){
        //     return
        //   }
        // }
        // let photoIdList = noneNonConformingList.map((item)=>{
        //   return item.id
        // })
        // window.location.href = `${this.baseUrl}missionPhoto/export/defectInfo?photoIdList=${photoIdList}`;
      },
      submitExportMark() {
        let submitExportMarkTypeList = this.exportMarkTypeList.filter(item => {
          return item.checked
        })
        if(!submitExportMarkTypeList.length) {
          this.$message({
            type:'warning',
            message: "请选择需要导出的问题类型"
          })
          return
        }
        if(!this.exportMarkObj.name) {
          this.$message({
            type:'warning',
            message: "请输入名称"
          })
          return
        }
        if(!this.exportMarkObj.num) {
          this.$message({
            type:'warning',
            message: "请输入序号"
          })
          return
        }
        let photoIdList = []
        let defectType = ""
        let problemSource = []
        submitExportMarkTypeList.forEach(item => {
          let photoId = item.photoId.split(",")
          photoId.forEach(pItem => {
            if(photoIdList.indexOf(pItem) === -1) {
              photoIdList.push(pItem)
            }
          })
          if(problemSource.indexOf(item.problemSource) === -1) {
            problemSource.push(item.problemSource)
          }
          defectType = defectType === "" ? item.typeId : `${defectType},${item.typeId}`
        })
        // this.$get("/missionPhoto/export/defectInfo", {
        //   photoIdList,
        //   defectType,
        //   problemSource: problemSource.join(","),
        //   ...this.exportMarkObj
        // }).then((res)=>{
        //   if(res.code === 20000){
        //     this.cancelExportMark()
        //   } else {
        //     this.$message({
        //       type:'warning',
        //       message: res.msg
        //     })
        //   }
        // })
        window.location.href = `${this.baseUrl}missionPhoto/export/defectInfo?photoIdList=${photoIdList.join(",")}&defectType=${defectType}&problemSource=${problemSource.join(",")}&name=${this.exportMarkObj.name}&num=${this.exportMarkObj.num}`;
        this.cancelExportMark()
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
        this.refreshList(1)
      },
      // 刷新树状
      async refreshList(firstMounted){
        await this.$refs.analyseTree.getTagList(firstMounted)
        let list = [...this.tagList]
        if(this.$refs.analyseTree.expandedItemList.length){
          list.forEach((item)=>{
            this.$refs.analyseTree.expandedItemList.forEach(async (exItem)=>{
              if(exItem.firstLevel && exItem.id === item.id && item.exceptions){
                this.loading = true   // 是否正在请求
                item.children = await this.$refs.analyseTree.getTagChildrenList(item.id) 
                item.getMore = true   // 是否已经请求过
                this.tagList = list
                this.loading = false   // 是否正在请求
                this.$refs.analyseTree.expandedKeys = this.$refs.analyseTree.defaultExpandedKeys
              }
            })
          })
        }
      }, 
      // 获取最底层的数据
      getDeepestLevel(list, deepArr, every){
        list.forEach((item) => {
          every === 1 && deepArr.push(item)
          if(item.firstLevel || item.secondLevel){
            item.children && this.getDeepestLevel(item.children, deepArr, every)
          } else {
            every !== 1 && deepArr.push(item)
          }
        })
      },
      // 在没有获取子级之前勾选第一层的情况下，先获取子级的数据
      async getCheckedData(){
        let checkList = [...this.$refs.analyseTree.$refs.patrolDotTree.getCheckedNodes()]
        let tagList = [...this.tagList]
        const allQuery = []
        checkList.forEach((item, index)=>{
          if(item.firstLevel && !item.getMore && item.exceptions){
            this.loading = true
            const oneQuery = this.$refs.analyseTree.getTagChildrenList(item.id)
            allQuery.push(oneQuery)
          }
        })
        // 等待所有接口返回
        await Promise.all(allQuery).then((res) => {
          res.forEach((resItem)=>{
            if(resItem.length){
              resItem.forEach((item)=>{
                if(item.children && item.children.length){
                  checkList = checkList.concat(item.children)
                }
              })
            }
            tagList.forEach((tagItem) => {
              if(resItem[0]){
                if(tagItem.id === Number(resItem[0].id.split("_")[0])){
                  tagItem.children = resItem
                  tagItem.getMore = true   // 是否已经请求过
                }
              }
            })
          })
          this.tagList = tagList
          this.$refs.analyseTree.checkedKeys = this.$refs.analyseTree.defaultSelectedTreeList.map((item)=>{
            return item.id
          })
          this.loading = false
        })
        return checkList
      },
      // 获取树状最深层的选中值
      async getSelectedTreeList(selectedList){
        let checkChildList = await this.getCheckedData()
        this.$refs.analyseTree.expandedKeys = this.$refs.analyseTree.defaultExpandedKeys
        let havchooseList = []
        this.getDeepestLevel(checkChildList, havchooseList)
        // 去重
        const res = new Map();
        havchooseList = havchooseList.filter((list) => !res.has(list.id) && res.set(list.id, 1))
        let allDeepestList = []
        this.getDeepestLevel(this.tagList, allDeepestList)
        this.checkAll = allDeepestList.length !== 0 && havchooseList.length === allDeepestList.length ? true : false
        this.havchooseList = havchooseList.map((item) => {
          return {
            ...item,
            status: item.problemStatus,
            typeName: getCurrentTab(item.problemSource).url
          }
        })
        this.$emit("getChooseList", this.havchooseList)
        this.$forceUpdate()
      },
      // 点击触发事件
      clickNode(level, node) {
        if(level === "deepest"){  // 最深层
          this.$emit("clickDeep", node)
        }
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
  .list {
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
    .date-picker{
      margin: .4rem .3rem .16rem .25rem;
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
    .checkNum {
      display: flex;
      justify-content: space-between;
      padding: .07rem .16rem;
      /deep/ .el-checkbox__label{
        color: #fff;
      }
      /deep/ .el-checkbox {
        margin: 0;
        color: #fff;
      }
      /deep/ .el-checkbox__inner {
        @include borderColor("mainColor");
        background: none;
        &::after {
          border: 1px solid #051b34;
          border-left: 0;
          border-top: 0;
        }
        &::before {
          background-color: #051b34;
        }
      }
      /deep/ .el-checkbox__input.is-checked .el-checkbox__inner {
        @include backgroundColor("mainColor");
      }
      /deep/ .el-checkbox__input.is-checked + .el-checkbox__label {
        @include fontColor("mainColor");
      }
    }
    .center-list {
      flex: 1;
      height: calc(100% - 0.4rem);
      @include bgUrl("../images/", "/content_bg.png");
      background-repeat: no-repeat;
      background-size: 100% 100%;
      position: relative;
      overflow: hidden;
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
        right: 0.9rem;
        bottom: 0.02rem;
        width: 1rem;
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
          font-size: .16rem;
          @include fontColor("mainColor");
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
      .question-title-top {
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
  .exportMark {
    /deep/ .el-checkbox__label {
      color: #fff;
      margin-right: 0.1rem;
    }
    /deep/ .el-checkbox__inner {
      background: none;
      @include borderSolid(1px, "mainColor");
    }
    /deep/ .el-checkbox__input.is-checked .el-checkbox__inner, /deep/ .el-checkbox__input.is-indeterminate .el-checkbox__inner {
      @include backgroundColor("mainColor");
      &::after {
        border-color: #051D28;
      }
    }
    .exportMark_content {
      padding: 0 .08rem;
      max-height: 2.5rem;
      overflow-y: auto;
      &::-webkit-scrollbar {
        display: none;
      }
      .exportMark_title {
        font-size: .16rem;
        color: #fff;
      }
      .exportMark_item {
        font-size: .14rem;
        margin-top: .15rem;
      }
      .exportMark_right {
        display: flex;
        justify-content: flex-start;
        align-items: center;
        flex-wrap: wrap;
        /deep/ .el-checkbox {
          margin-bottom: 0.08rem;
        }
        // /deep/ .el-input-group__prepend {
        //   background: none;
        //   padding: 0;
        //   border: none;
        //   color: #fff;
        // }
        // /deep/ .el-input-group__append {
        //   padding: .03rem .08rem;
        //   border: 1px solid rgba(255,255,255,0.5);
        //   border-left: none;
        //   background: rgba(255,255,255,0.1);
        //   color: #fff;
        // }
      }
      /deep/ .el-input__inner {
        border: 1px solid rgba(255,255,255,0.5);
        border-radius: 2px;
      }
      .export_bottom {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 0.08rem;
        .export_bottom_item {
          padding-right: .1rem;
          flex: 1;
        }
        .export_title {
          margin: .15rem 0 .08rem 0;
          color: #fff;
        }
      }
    }
  }
</style>