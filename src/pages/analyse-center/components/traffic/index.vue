<template>
  <div class="traffic">
    <div class="task-list">
      <div class="task-title">
        <div class="title">任务</div>
        <div class="search-input">
          <el-input
            v-model="searchText"
            placeholder
            v-show="searchShow"
          ></el-input>
          <div v-show="!searchShow"></div>
          <img
            @click="changeSearchShow"
            class="search"
            :src="require(`../../image/${$store.state.themes}/search.svg`)"
            alt=""
          />
          <i class="el-icon-download icon" @click="download"></i>
          <i class="el-icon-delete icon" @click="deletePhoto(0)"></i>
          <i class="el-icon-magic-stick icon" @click="resetAI(0)" title="重置" :class="loading ? 'disabled': ''"></i>
        </div>
      </div>
      <el-date-picker
        class="date-picker"
        v-model="selectDate"
        type="daterange"
        size="mini"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="yyyy-MM-dd"
        @change="changeDate"
      >
      </el-date-picker>
      <div class="task-tree"
        v-loading="loading"
        element-loading-text="数据获取中,请稍后"
        element-loading-spinner="el-icon-loading"
        element-loading-background="rgba(0, 0, 0, 0.6)"
      >
        <AnalyseTree
          ref="analyseTree"
          :activeName="activeName"
          :loading.sync="loading"
          :tagList.sync="tagList"
          :searchText="searchText"
          :treeParamsObj="treeParamsObj"
          :typeId="typeId"
          @selectedTreeList="getSelectedTreeList"
          @clickNode="clickNode"
        >
        </AnalyseTree>
      </div>
      <!-- <div class="Ai-btn">AI识别</div> -->
      <div class="Ai-btn" @click="readyAI">AI识别</div>
    </div>
    <div class="pic-earth-list">
      <div class="pic-earth-title">
        <div
          class="pic-title"
          v-for="(item,index) in titleList"
          :key="index"
          :class="{ 'pic-title-color': titleListValue == item.key }"
          @click="checkTitleListValue(item.key)"
        >
          <img
            :src="require(`../../image/${$store.state.themes}/${item.key}_active.svg`)"
            v-if="titleListValue == item.key"
            alt=""
          />
          <img :src="require(`../../image/${$store.state.themes}/${item.key}_no_active.png`)" v-else alt="" />{{item.title}}
        </div>
      </div>
      <div class="pic-earth-content" v-if="titleListValue == 'pic'">
        <div class="photo-more" v-if="!chooseModel && picList.length">
          <el-button
            size="small"
            v-if="picList.length > 0"
            @click="chooseModel = !chooseModel"
            >批量操作</el-button
          >
        </div>
        <div class="photo-more" v-if="chooseModel">
          <el-button size="small" @click="cancelChoose">退出批量操作</el-button>
          <el-button
            size="small"
            @click="deletePhoto(1)"
            v-show="chooseList.length > 0"
            >删除</el-button
          >
          <el-button
            size="small"
            @click="cancelQuestion"
            v-show="chooseList.length > 0"
            >解决问题</el-button
          >
          <el-button
            size="small"
            @click="readyAI(1)"
            v-show="chooseList.length > 0"
            >AI识别</el-button
          >
          <el-button
            size="small"
            @click="resetAI(1)"
            v-show="chooseList.length > 0"
            >重置</el-button
          >
          <!-- 违章建筑才需要这个 -->
          <el-button
            size="small"
            @click="backSimple"
            v-if="typeId === 25"
            v-show="chooseList.length > 0"
            >返回复样本</el-button
          >
        </div>
        <div class="photo-select" v-if="chooseModel">
          <div>
            <span>已选择{{ chooseList.length }}项</span>
            <span v-show="chooseList.length" @click="cancelChoose"
              >取消选择</span
            >
          </div>
        </div>
        <component
          v-if="picList.length"
          class="content-component"
          :is="componentsName"
          :chooseModel="chooseModel"
          :picList="picList"
          :chooseList="chooseList"
          @setMark="setMark"
          @changeChoose="changeChoose"
        />
        <div class="pic-list" v-else>
          <img :src="require('../../image/'+$store.state.themes+'/nodata2.png')" alt="" class="nodata">
        </div>
      </div>
      <RightTable
        ref="rightTable"
        v-if="titleListValue == 'table'"
        :tableList="tableList"
        :typeId="typeId"
        @getTableList="getTableList"
        @deletePhoto="deletePhoto"
        @selectedTableList="changeChooseList"
        @setMark="setMark"
        @cancelQuestion="cancelQuestion"
        @getAI="readyAI(1)"
        @backSimple="backSimple"
      >
      </RightTable>
      <div class="pic-earth-content earth-content" v-if="titleListValue == 'earth'">
        <InfoboxLeft :legendList="legendList" class="info-box"></InfoboxLeft>
        <Earth
          ref="earth"
          isTraffic="traffic"
          :activeName="activeName"
          :haveLayer="titleListValue == 'earth'"
          :layerConfig="layerConfig"
          @viewer="cesiumStatus"
          @handle-layer-operation="handleLayerOperation"
          >
        </Earth>
      </div>
      <!-- 暂时不做分页，等后端一起改 -->
      <Page
        class="page-change"
        v-show="titleListValue == 'pic'"
        :totolPage="pagination.totalPage"
        :totalCount="pagination.total"
        @handleChange="handleCurrentChange"
      ></Page>
      <!-- <LayerOperation
        v-if="titleListValue == 'earth'"
        :styleObj="{
          right: isShowLayerManage ? '3.1rem' : '.15rem',
          bottom: '.15rem',
        }"
        layerOperationConfigType="live"
        :alpha="true"
        @handle-transform-dimension="handelTransformDimension"
        @handle-preload-modal="handlePreloadModal"
        @handle-flyto-entity="handelFlytoEntity"
        @handle-other-type-flyto-position="handleOtherTypeFlytoPosition"
        @handle-remove-air="handleRemoveAir"
        @handle-del-entity="handleDelEntities"
        @handle-show-layer-manage="handleShowLayerManage"
      /> -->
      <!-- 上传弹框 -->
      <UploadDialog
        showSelectTitle="请选择标签"
        :uploadInfo="uploadInfo"
        :visible="showUpload"
        :uploadUrl="uploadUrl"
        :list="tagList"
        @response="handleResponse"
        @close="closeUploadDialog"
      >
        <span slot="dialog-title">图片上传</span>
      </UploadDialog>
      <AIType
        :isShowAIType.sync="isShowAIType"
        @submitType="getPhotoAI"
      >
      </AIType>
    </div>
  </div>
</template>

<script>
import Moment from "moment";
import AnalyseTree from "../noTSTree";
import Page from "../../../../components/page";
import Earth from "../../../air-plan/components/earth-center";
import LayerOperation from "@/components/layer-operation";
import InfoboxLeft from '../../../abnormal-find/components/infobox-left'
import UploadDialog from "@/components/dialog/upload";
import Else from "./components/rightPicList/else"
import Sewagemonitoring from "./components/rightPicList/sewage"
import RightTable from "../rightTable"
import AIType from "../AIType"
import { getCurrentTab } from '../../permissions'
export default {
  props:{
    activeName:{
      default: "",
      type: String
    },
    typeId: {
      type: Number,
      default: -1,
    },
    isRefresh: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      searchText: "", // 过滤tree
      searchShow: false, // 显示过滤tree的input
      selectDate: [
        Moment().subtract('days', 30).format('YYYY-MM-DD'),
        Moment().format('YYYY-MM-DD'),
      ], // 选择时间
      treeParamsObj: {
        startTime: Moment().subtract('days', 30).format('YYYY-MM-DD'),
        endTime: Moment().format('YYYY-MM-DD'),
      },
      loading: false, // 树状loading效果
      tagList: [], // 标签列表
      picList: [], // 照片列表
      titleListValue: "pic", // 显示右边列表的value
      isShowLayerManage: false, // 是否显示地图配置
      pagination: {
        // 分页器
        pageSize: 18, // 每页查询条数
        total: 0,
        current: 1,
        totalPage: 1,
      },
      treeSelectList:[], // 树状选中列表
      loadData:null,
      uploadInfo: {}, // 上传传输对象
      uploadUrl: `${this.baseUrl}missionPhoto/meter/upload/photo`, // 上传的URL
      showUpload: false, // 上传弹窗显示
      currentTimeStamp: null, // 当前的时间戳
      chooseModel: false,  // 是否批量操作
      chooseList: [],  // 批量已选的列表
      legendList:[], // 图标列表
      choosePhotoList:[], // 选中需要操作的图片（下载，树状删除，AI识别，重置）
      componentsName: "", // 右边组件显示的名字
      titleList: [    // 右边展示列表标题
        {
          key: "pic",
          title: "缩图展示"
        }, 
        {
          key: "table",
          title: "列表展示"
        }, 
        {
          key: "earth",
          title: "地图展示"
        }
      ],
      tableList:[],  // 列表展示的数据列表(因为有分页，所以跟其他数据不同)
      isShowAIType: false, // 显示AI算法选择
    };
  },
  computed: {
    layerConfig() {
      return {
        styleObj: {
          right: this.isShowLayerManage ? '3.1rem' : '.15rem',
          bottom: '.15rem',
        },
        layerOperationConfigType: 'live',
        alpha: true
      }
    }
  },
  watch:{
    isRefresh(){
      this.refreshList()
    },
  },
  created(){
    this.legendList.push({
      isActive:true,
      name:getCurrentTab(this.activeName).name,
      url:this.activeName
    })
    this.getRightComponentsName()
    this.currentNode = {} // 当前点击树状的最底层数据
    this.picAllList = [] // 当前树状最底层的所有图片数据
  },
  methods: {
    handleLayerOperation(params) {
      const { type, data } = params;
      if (type == 'showLayerManage') {
        this.isShowLayerManage = data.isShowLayerManage;
      }
    },
    // 获取右边组件显示名字
    getRightComponentsName(){
      switch (this.activeName) {
        case "sewageMonitoring":
          // 首字母转大写
          this.componentsName = this.activeName.toLowerCase().replace(/( |^)[a-z]/g,(L)=>L.toUpperCase())
          break
        default:
          this.componentsName = "Else"
          break
      }
    },
    handleResponse() {
      this.uploadInfo = {}
      this.refreshList()
    }, 
    // 上传
    uploadPartsPic() {
      this.uploadInfo = {
        type: this.typeId
      }
      this.showUpload = true;
    },
    // 关闭上传弹框
    closeUploadDialog(val) {
      this.showUpload = val;
    },
    // 下载
    async download(){
      if(this.loading){
        this.$message({
          type: "warning",
          message: "正在操作，请稍后",
        });
        return false  
      }
      if(await this.getDeepId() === "noPhoto") {
        return
      }
      if(!this.choosePhotoList.length){
        this.$message({
          type: "warning",
          message: "选择的任务下没有照片可操作",
        });
        return false
      }
      let idList = this.choosePhotoList.map((item)=>{
        return item.photoId
      })
      let idString = idList.join(",")
      window.location.href = this.baseUrl + `/dataProblem/download?photoIds=${idString}&problemSource=${this.typeId}`;
    },
    // 重置AI
    async resetAI(type){
      if(this.loading){
        this.$message({
          type: "warning",
          message: "正在操作，请稍后",
        });
        return false  
      }
      let _this = this;
      let idList = []
      if(type === 0){
        if(await this.getDeepId() === "noPhoto") {
          return
        }
        idList = this.choosePhotoList
      } else {
        idList = this.chooseList
      }
      idList = idList.map((item)=>{
        return item.photoId
      })
      if(!idList || !idList.length){
        this.$message({
          type: "warning",
          message: "选择的任务下没有照片可操作",
        });
        return false
      }
      this.$confirm(("确定要重置吗?", "重置后已识别的结果将会消失"), {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        customClass:"aiConfirm"
      }).then(() => {
        _this.$post("/dataProblem/reset",{
          problemSource: this.typeId,
          photoIdList: idList
        }).then((res)=>{
          if(res.code === 20000){
            _this.$message({
              type:'success',
              message: "重置成功"
            })
            this.refreshList()
          } else {
            _this.$message({
              type:'error',
              message: res.msg
            })
          }
        })
      });
    },
    // 列表展示选中图片
    changeChooseList(list){
      this.chooseList = list
    },
    // 获取选中树状对应的照片列表
    async getDeepId(){
      let checkChildList = await this.getCheckedData();
      let havchooseList = [];
      this.getDeepestLevel(checkChildList, havchooseList);
      // 去重
      const res = new Map();
      havchooseList = havchooseList.filter((list) => !res.has(list.missionRecordId) && res.set(list.missionRecordId, 1))
      if(!havchooseList.length){
        this.$message({
          type: "warning",
          message: `请先选择识别照片`,
        });
        return "noPhoto"  
      }
      let nodeList = havchooseList.map((item) => {
        return {
          data: {...item}
        }
      })
      // await this.getPicList(nodeList, (res)=>{
      //   this.choosePhotoList = res.param.list
      // })

      let tagIds = []
      let missionRecordIds = []
      nodeList.forEach((item) => {
        tagIds.push(item.data.id.split("_")[0])
        tagIds = [...new Set(tagIds)]
        missionRecordIds.push(item.data.missionRecordId)
      })
      // // 有page等同是在列表分类
      // let url = page ? `/dataProblem/photo/problem/page/list/${page}/${this.pagination.pageSize}` : '/dataProblem/photo/problem/list'
      // let res = await this.$get(url, {
      //   tagIds: tagIds.join(","),
      //   missionRecordIds: missionRecordIds.join(","),
      //   startTime: this.treeParamsObj.startTime,
      //   endTime: this.treeParamsObj.endTime,
      //   problemSource: this.typeId,
      // })
      // if (res.code == 20000) {
      //   typeof(callback) === "function" && callback(res)
      //   return res
      // } else {
      //   typeof(errCallBack) === "function" && errCallBack(res)
      //   this.$message({
      //     type: "error",
      //     message: res.msg,
      //   });
      //   return res
      // }

      let response = await this.$get("/dataProblem/photoIdNameTagIdList",{
        tagIds: tagIds.join(","),
        missionRecordIds: missionRecordIds.join(","),
        startTime: this.treeParamsObj.startTime,
        endTime: this.treeParamsObj.endTime,
        problemSource: this.typeId,
      })
      if(response.code === 20000) {
        this.choosePhotoList = response.param.list
      } else {
        this.choosePhotoList = []
        this.$message({
          type: "error",
          message: response.msg,
        });
      }
    },
    // cesium加载状态
    cesiumStatus(value){ 
      if(value){
        // this.$refs.earth.toggleProblemPhoto([])
        this.loadData = setTimeout(()=>{
          if(this.treeSelectList.length){
            let nodeList = this.treeSelectList.map((item) => {
              return {
                data: {...item}
              }
            })
            this.getPicList(nodeList,(res)=>{
              if (res.code == 20000) {
                this.$nextTick(()=>{
                  let newList = res.param.list.map((item) => {
                    return {
                      ...item,
                      id: item.photoId,
                      status: item.problemStatus,
                      typeName: this.activeName
                    }
                  })
                  this.$refs.earth.toggleProblemPhoto(newList)
                })
              } else {
                this.$message({
                  type: "error",
                  message: `${res.msg}`,
                });
              }
            })
          }
        },500)
      }else{
        clearTimeout(this.loadData)
      }
    },
    // 获取树状选中值
    async getSelectedTreeList(selectedList) {
      let checkChildList = await this.getCheckedData();
      this.$refs.analyseTree.expandedKeys = this.$refs.analyseTree.defaultExpandedKeys
      let havchooseList = [];
      this.getDeepestLevel(checkChildList, havchooseList);
      // 去重
      const res = new Map();
      havchooseList = havchooseList.filter(
        (list) => !res.has(list.missionRecordId) && res.set(list.missionRecordId, 1)
      );
      this.treeSelectList = havchooseList
      // 勾选在地图显示图标
      if(this.titleListValue === "earth"){
        let nodeList = havchooseList.map((item) => {
          return {
            data: {...item}
          }
        })
        if(nodeList.length) {
          this.$refs.earth && this.getPicList(nodeList, (res)=>{
            if (res.code == 20000) {
              this.$nextTick(()=>{
                let newList = res.param.list.map((item) => {
                  return {
                    ...item,
                    id: item.photoId,
                    status: item.problemStatus,
                    typeName: this.activeName
                  }
                })
                this.$refs.earth.toggleProblemPhoto(newList)
              })
            } else {
              this.$message({
                type: "error",
                message: res.msg,
              });
            }
          }, undefined)
        } else {
          this.$refs.earth.toggleProblemPhoto([])
        }
      }
    },
    // 在没有获取子级之前勾选第一层的情况下，先获取子级的数据
    async getCheckedData() {      
      let checkList = [...this.$refs.analyseTree.$refs.patrolDotTree.getCheckedNodes()];
      let tagList = [...this.tagList];
      const allQuery = [];
      checkList.forEach((item, index) => {
        if (item.firstLevel && !item.getMore) {
          this.loading = true;
          const oneQuery = this.$refs.analyseTree.getTagChildrenList(item.id);
          allQuery.push(oneQuery);
        }
      });
      // 等待所有接口返回
      await Promise.all(allQuery).then((res) => {
        res.forEach((resItem) => {
          if (resItem.length) {
            resItem.forEach((item) => {
              // if (item.children && item.children.length) {
              checkList = checkList.concat(item);
              // }
            });
          }
          tagList.forEach((tagItem) => {
            if (tagItem.id === Number(resItem[0].id.split("_")[0])) {
              tagItem.children = resItem;
              tagItem.getMore = true; // 是否已经请求过
            }
          });
        });
        this.tagList = tagList;
        this.$refs.analyseTree.checkedKeys = this.$refs.analyseTree.$refs.patrolDotTree
          .getCheckedNodes()
          .map((item) => {
            return item.id;
          });
        this.loading = false;
      });
      return checkList;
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
    // 照片列表和地图切换
    checkTitleListValue(value) {
      this.titleListValue = value;
      this.chooseList = []
      if(JSON.stringify(this.currentNode) !== "{}"){
        this.clickNode("deepest", { data: {...this.currentNode}})
      }
    },
    // 获取右边列表数据
    getTableList(page = 1){
      if(JSON.stringify(this.currentNode) !== "{}"){
        this.getPicList([{data: {...this.currentNode}}],(res)=>{
          let all = []
          if (res.code == 20000) {
            this.tableList = res.param.page.list || []
            this.$refs.rightTable.pagination.totalCount = res.param.page.totalCount
            this.$refs.rightTable.pagination.current = page
          } else {
            this.$message({
              type: "error",
              message: `${res.msg}`,
            });
          }
          if(page === 1) {
            this.$refs.rightTable.cancelChoose()
          }
        }, (res)=>{
          this.$message.error(res.msg);
          this.tableList = res.param.page.list || []
          this.$refs.rightTable.pagination.totalCount = 0
          this.$refs.rightTable.pagination.current = 0
        }, page)
      }
    },
    handleCurrentChange(page) {
      this.pagination.current = page
      this.getPicList([{data: {...this.currentNode}}], (res)=>{
        this.picList = res.param.page.list
        this.pagination.total = res.param.page.totalCount
        this.pagination.totalPage = res.param.page.totalPage
      }, (res)=>{
        this.picList = []
        this.pagination.total = 0
        this.pagination.totalPage = 0
      },this.pagination.current)
    },
    // 切换过滤tree的显示与不显示
    changeSearchShow() {
      this.searchText = "";
      this.searchShow = !this.searchShow;
    },
    // 切换时间
    changeDate(dateArr) {
      if (dateArr) {
        this.treeParamsObj.startTime = dateArr[0];
        this.treeParamsObj.endTime = dateArr[1];
      } else {
        this.treeParamsObj.startTime = undefined;
        this.treeParamsObj.endTime = undefined;
      }
      this.refreshList(1);
    },
    // 刷新树状
    async refreshList(firstMounted) {
      await this.$refs.analyseTree.getTagList(firstMounted);
      let list = [...this.tagList];
      if (JSON.stringify(this.currentNode) != "{}") {
        if (!list.length) {
          this.picList = [];
          return;
        }
        let num = 0;
        setTimeout(() => {
          let hasMissionPhotoList = list.filter((item)=>{
            return item.children && item.children.length
          })
          let deepList = [];
          this.getDeepestLevel(hasMissionPhotoList, deepList);
          if(deepList.length) {
            deepList.forEach((item)=>{
              if (item.id == this.currentNode.id) {
                num++;
                let node = {
                  data: this.currentNode,
                };
                this.clickNode("deepest", node);
              }
            })
          } else {
            this.picList = []
          }
        }, 200);
      }
      if (this.$refs.analyseTree.expandedItemList.length) {
        list.forEach((item) => {
          this.$refs.analyseTree.expandedItemList.forEach(async (exItem) => {
            if (exItem.firstLevel && exItem.id === item.id) {
              this.loading = true; // 是否正在请求
              item.children = await this.$refs.analyseTree.getTagChildrenList(
                item.id
              );
              item.getMore = true; // 是否已经请求过
              this.tagList = list;
              this.loading = false; // 是否正在请求
              this.$refs.analyseTree.expandedKeys = this.$refs.analyseTree.defaultExpandedKeys;
            }
          });
        });
      }
      if(this.titleListValue === 'table') {
        this.getTableList(1)
      }
    },
    // 获取右边图片列表
    async getPicList(nodeList, callback, errCallBack, page){
      let tagIds = []
      let missionRecordIds = []
      nodeList.forEach((item) => {
        tagIds.push(item.data.id.split("_")[0])
        tagIds = [...new Set(tagIds)]
        missionRecordIds.push(item.data.missionRecordId)
      })
      // 有page等同是在列表分类
      let url = page ? `/dataProblem/photo/problem/page/list/${page}/${this.pagination.pageSize}` : '/dataProblem/photo/problem/list'
      let res = await this.$get(url, {
        tagIds: tagIds.join(","),
        missionRecordIds: missionRecordIds.join(","),
        startTime: this.treeParamsObj.startTime,
        endTime: this.treeParamsObj.endTime,
        problemSource: this.typeId,
      })
      if (res.code == 20000) {
        typeof(callback) === "function" && callback(res)
        return res
      } else {
        typeof(errCallBack) === "function" && errCallBack(res)
        this.$message({
          type: "error",
          message: res.msg,
        });
        return res
      }
    },
    clickNode(level, node) {
      // 最深层
      if (level === "deepest") {
        this.currentNode = node.data;
        this.pagination.current = 1;
        this.getPicList([node], (res)=>{
          this.picAllList = res.param.list
          if(this.titleListValue == 'earth') {
            if(node.checked){
              res.param.list.forEach((item) => {
                this.$refs.earth.clickProblemPhoto(item)
              })
            }
          } 
        },(res)=>{
          this.$message.error(res.msg);
        })
        if(this.titleListValue === 'table') {
          this.getTableList(1)
        } else {
            this.getPicList([node], (res)=>{
            this.picList = res.param.page.list
            this.pagination.total = res.param.page.totalCount
            this.pagination.totalPage = res.param.page.totalPage
          }, (res)=>{
            this.$message.error(res.msg);
            this.picList = []
            this.pagination.total = 0
            this.pagination.totalPage = 0
          }, this.pagination.current)
        }
      }
    },
    handelTransformDimension(is3D) {
      this.$refs.earth.changeSceneMode(is3D);
      this.$refs.earth.removeDynamicLineEntities();
      // if (is3D) {
      //   this.$refs.earth.drawDynamicLineAlt();
      // } else {
      //   this.$refs.earth.drawDynamicLine();
      // }
    },
    handlePreloadModal(checkedNodes) {
      const { photoId, type, route, layerRange } = checkedNodes;
      if (type === 0) {
        const range = layerRange ? JSON.parse(layerRange) : null;
        this.$refs.earth.orthophoto(route, id, range);
      }

      if (type === 1) {
        this.$refs.earth.initTerrain(route);
      }

      if (type === 2) {
        this.$refs.earth.addModel(
          {
            modelDirPath: route,
            modelExtraParam: 1,
          },
          photoId
        );
      }

      if (type == 3) {
        if (checkedNodes.nestInfo == null) {
          this.hangxiandetail(checkedNodes);
        }
      }

      if (type == 4) {
        this.$refs.earth.toggleTubeJson(photoId, name);
      }
    },
    hangxiandetail(item) {
      if (item.taskType == 3 || item.taskType == 0 || item.taskType == 5) {
        this.$get(`/task/find/task/details/${item.photoId}`).then((res) => {
          if (res.code != 20000) {
            // this.msgWarning(res.msg);
          } else {
            let taskDetails = res.param.taskDetailsDto;
            this.airrouteInfo = taskDetails.airLineMap;
            if (this.airrouteInfo.length == 0) {
              console.log("no airroute");
              return;
            }
            for (let key in this.airrouteInfo) {
              this.handleAirroute(
                this.airrouteInfo[key],
                taskDetails.airLineType,
                item.photoId
              );
            }
          }
        });
      } else if (item.taskType == 1 || item.taskType == 2) {
        this.choosePanoramaTask(item.photoId);
      } else if (item.taskType == 4) {
        this.chooseDynamicTask(item.photoId);
      } else if (item.taskType == 6 || item.taskType == 7) {
        // 正射、倾斜
        this.chooseUnifyTask(item.photoId)
      } else if (item.taskType == 10) {
        // 变电站
        this.chooseSubstationTask(item)
      }
    },
    async chooseUnifyTask(id) {
      const { code, param, msg }  = await this.$get(`task/find/unify/task/detail/${id}`);
      if (code === 20000) {
        const { unifyTaskDto } = param;
        // this.$emit('handleUnifyTask', unifyTaskDto);
        this.handleUnitfyTask(id, unifyTaskDto)
      } else {
        this.msgError(msg)
      }
    },
    handleUnitfyTask(id, param) {
      if (param.taskType == 7) {
        this.showModeChange = true;
        this.planMode = 1;
        this.airInfo = param.multiMissionExtraList[0];
        const {
          mapConfigs: { points },
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points[0].forEach((item) => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.$refs.earth.drawAir(id, info);

        this.airInfoList = param.multiMissionExtraList;
        this.pointsList = points;
      }else {
        this.showModeChange = false;
        this.airInfo = {
          pointCount: param.pointCount,
          predictMiles: param.predictMiles || 0,
          predictFlyTime: param.predictFlyTime,
          photoCount: param.photoCount,
        };
        const {
          mapConfigs: { points },
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points[0].forEach((item) => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.$refs.earth.drawAir(id, info);
      }
    },
    chooseSubstationTask(item) {
      const SUB_LOCAL = 0, SUB_DYNAMIC = 1;
      if (item.subType === SUB_LOCAL) {
        this.choosePointTask(item.id);
      }else if (item.subType === SUB_DYNAMIC) {
        this.chooseDynamicTask(item.id);
      }
    },
    async choosePanoramaTask(id) {
      // this.currentTask = id;
      const { code, param, msg } = await this.$get(
        `task/find/unify/task/detail/${id}`
      );
      if (code === 20000) {
        const { unifyTaskDto } = param;
        this.handlePanoramaTask(id, unifyTaskDto);
      } else {
        this.$message.error(msg);
      }
    },
    chooseDynamicTask(id) {
      this.$get(`task/find/unify/task/detail/${id}`).then((res) => {
        if (res.code == 20000) {
          const { unifyTaskDto } = res.param;
          let airInfo = {
            pointCount: unifyTaskDto.pointCount,
            predictMiles: unifyTaskDto.predictMiles,
            predictFlyTime: unifyTaskDto.predictFlyTime,
            photoCount: unifyTaskDto.photoCount,
          };
          this.$emit("airInfo", airInfo);
          let unifyAirLineJson = JSON.parse(unifyTaskDto.unifyAirLineJson);
          let airPointList = [];
          unifyAirLineJson.forEach((item) => {
            airPointList.push(
              item.aircraftLocationLongitude,
              item.aircraftLocationLatitude,
              item.aircraftLocationAltitude
            );
          });
          this.$emit("airrouteInfo", airPointList);
        } else {
          this.msgError(res.msg);
        }
      });
    },
    handlePanoramaTask(id, param) {
      if (param) {
        this.airInfo = {
          pointCount: param.pointCount,
          predictMiles: param.predictMiles || 0,
          predictFlyTime: param.predictFlyTime,
          photoCount: param.photoCount,
        };
        const {
          mapConfigs: { points },
        } = JSON.parse(param.unifyAirLineJson);
        let info = [];
        points.forEach((item) => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.$refs.earth.removeAir();
        this.$refs.earth.drawAir(id, info);
      }
    },
    handleAirroute(airrouteInfo, airLineType, id) {
      let fromatData = [],
        airPointList = [];
      let airData =
        typeof airrouteInfo === "string"
          ? eval("(" + airrouteInfo + ")")
          : airrouteInfo;
      if (airLineType == 3) {
        airData.forEach((item) => {
          airPointList.push(
            item.wayPointLongitude,
            item.wayPointLatitude,
            item.wayPointAltitude
          );
        });
      } else {
        airData.forEach((item) => {
          airPointList.push(
            item.aircraftLocationLongitude,
            item.aircraftLocationLatitude,
            item.aircraftLocationAltitude
          );
        });
      }
      // this.positonList.push(id, airPointList);
      this.$refs.earth.drawAir(id, airPointList);
    },
    handelFlytoEntity(id, type) {
      this.$refs.earth.flyToEntity(id, 2, type);
    },
    handleOtherTypeFlytoPosition(positionOrId) {
      if (typeof positionOrId === "object") {
        this.$refs.earth.flyToPosition(positionOrId, 2);
      } else {
        // this.nestList.forEach(item => {
        //     if (item.nestId === positionOrId) {
        //         let position = [item.lon, item.lat, 1000];
        //     }
        // });
        // this.$refs.earth.flyToPosition(position, 2);
      }
    },
    handleRemoveAir(id) {
      this.$refs.earth.removeAir(id);
    },
    handleDelEntities(id, type) {
      this.$refs.earth.delentities(id, type);
    },
    handleShowLayerManage(value) {
      this.isShowLayerManage = value;
    },
    // 获取算法(AI识别前的准备工作)
    // photo：是否是右边点击照片识别
    async readyAI(photo) {
      if(this.loading){
        this.$message({
          type: "warning",
          message: "正在操作，请稍后",
        });
        return false  
      }
      if(photo === 1) {
        this.choosePhotoList = [...this.chooseList]
      } else if(await this.getDeepId() === "noPhoto") {
        return
      }
      if(!this.choosePhotoList.length){
        this.$message({
          type: "warning",
          message: "没有照片可操作",
        });
        return false
      }
      // 违章建筑比较特殊
      if(this.typeId === 25) {
        this.getPhotoAI([99])
      } else {
        this.isShowAIType = true
      }
    },
    // 表格中照片AI识别
    async getPhotoAI(AIList){
      let timeStamp = new Date().getTime() // 当前识别的时间戳
      this.currentTimeStamp = timeStamp
      let AINum = 0
      // let list = this.AIRecordList
      // list.unshift({
      //   createdTime: timeStamp,  // 创建识别时间
      //   totalNum: this.choosePhotoList.length,  // 识别个数
      //   type: 1, // 类型
      //   progress: 0,  // 进度
      //   finishNum: 0,  // 已完成的个数
      // })
      // sessionStorage.setItem('meterReadingAIList',JSON.stringify(list))
      for(let i = 0;i < this.choosePhotoList.length; i++){
        let curP = this.choosePhotoList[i]
        this.$get("/dataProblem/AiRecognition", {
          photoId: curP.photoId,
          key: timeStamp,   // 只用来作为中断请求时的key值作用，后端不需要该值
          types: AIList.join(","),
          tagId: curP.tagId,
          problemSource: this.typeId
        }).then((res)=>{
          if(res.code === 20000){
            // 收到识别完成就更新列表
            // this.updatedAIList(timeStamp)
            curP.timeStamp = timeStamp
            setTimeout(()=>{
              this.$emit('changePhoto',curP, true)
              AINum++
              if(AINum == this.choosePhotoList.length && this.currentTimeStamp == timeStamp){  // 如果识别完就重新刷新
                this.refreshList()
              }
            },500)
          } else {
            setTimeout(()=>{
              curP.fail = true
              curP.timeStamp = timeStamp
              this.$emit('changePhoto',curP, true)
              AINum++
              if(AINum == this.choosePhotoList.length && this.currentTimeStamp == timeStamp){  // 如果识别完就重新刷新
                this.refreshList()
              }
            },500)
          }
        }).catch((err)=>{
          this.$message({
            type:'warning',
            message: "识别出错"
          })
          return
        })
      }
      this.$emit('changePhoto', this.choosePhotoList)
      this.$emit("showAIIdentifier","meterReading",timeStamp) 
    },
    // 标记问题
    setMark(item){
      this.$emit("setMark", item, this.tagList, this.picAllList)
    },
    // 解决问题
    cancelQuestion(){
      if(this.loading){
        this.$message({
          type: "warning",
          message: "正在操作，请稍后",
        });
        return false  
      }
      let problemList = this.chooseList.filter((item) => {
        return item.problemId
      })
      if(!problemList || !problemList.length){
        this.$message({
          type: "warning",
          message: "请选择有问题的照片",
        });
        return false
      }
      this.$confirm("确定对这些照片进行问题解决吗", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$post("/dataProblem/solve/problem", problemList.map((item) => { return item.problemId})).then((res)=>{
          if(res.code === 20000){
            this.$message({
              type:'success',
              message: "问题解决成功"
            })
            this.refreshList()
            this.cancelChoose()
          } else {
            this.$message({
              type:'warning',
              message: res.msg
            })
          }
        })
      })
    },
    // 批量删除图片
    async deletePhoto(type){
      if(this.loading){
        this.$message({
          type: "warning",
          message: "正在操作，请稍后",
        });
        return false  
      }
      let _this = this;
      let idList = []
      if(type === 0){
        if(await this.getDeepId() === "noPhoto") {
          return
        }
        idList = this.choosePhotoList
      } else {
        idList = this.chooseList
      }
      idList = idList.map((item)=>{
        return item.photoId
      })
      if(!idList || !idList.length){
        this.$message({
          type: "warning",
          message: "选择的任务下没有照片可操作",
        });
        return false
      }
      this.$confirm("确定要删除这些照片吗", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        this.$post("/dataProblem/delete", {
          problemSource: this.typeId,
          photoIdList: idList
        }).then((res)=>{
          if(res.code === 20000){
              _this.$message({
              type:'success',
              message: "删除成功"
            })
            _this.refreshList()
            _this.cancelChoose()
          } else {
            this.$message({
              type:'warning',
              message: res.msg
            })
          }
        })
      })
    },
    // 取消选择
    cancelChoose() {
      this.chooseList = [];
      this.chooseModel = false
    },
    // 批量操作选择
    changeChoose(item, index) {
      this.chooseList = this.chooseList.length && this.chooseList.map(cItem => cItem.photoId).includes(item.photoId)
        ? this.chooseList.filter(cItem => cItem.photoId !== item.photoId)
        : this.chooseList.concat({ ...item });
    },
    // 返回复样本
    backSimple() {
      if(this.loading){
        this.$message({
          type: "warning",
          message: "正在操作，请稍后",
        });
        return false  
      }
      let problemList = this.chooseList.filter((item) => {
        return item.problemId
      })
      if(!problemList || !problemList.length){
        this.$message({
          type: "warning",
          message: "请选择有问题的照片",
        });
        return false
      }
      if(problemList.length > 1) {
        this.$message({
          type: "warning",
          message: "只能选择一个问题的照片选择推送",
        });
        return false
      }
      this.$get("/dataProblem/jni/pushPicture", {
        problemId: problemList.map((item) => { return item.problemId})[0],
        simpletype: 0
      }).then((res)=>{
        if(res.code === 20000){
          this.$message({
            type:'success',
            message: "返回成功"
          })
          this.refreshList()
          this.cancelChoose()
        } else {
          this.$message({
            type:'warning',
            message: res.msg
          })
        }
      })
    }
  },
  components: {
    AnalyseTree,
    Page,
    Earth,
    LayerOperation,
    InfoboxLeft,
    UploadDialog,
    Else,
    Sewagemonitoring,
    RightTable,
    AIType
  },
};
</script>

<style lang="scss" scoped>
.traffic {
  display: flex;
  font-size: 0.14rem;
  color: #fff;
  .task-list {
    position: relative;
    width: 3.2rem;
    height: 100%;
    @include bgUrl("../../image/", "/left_border.png");
    background-repeat: no-repeat;
    background-size: 100% 100%;
    .task-title {
      height: 3.6vh;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 0.16rem;
      padding-top: 0.03rem;
      .search-input {
        width: 70%;
        height: 100%;
        display: flex;
        justify-content: flex-end;
        align-items: center;
        .search {
          width: 0.16rem;
          height: 0.16rem;
          margin-left: 0.05rem;
          cursor: pointer;
        }
        .icon{
          font-size: .16rem;
          @include fontColor("mainColor");
          margin-left: .05rem;
          cursor: pointer;
          &.disabled{
            color: #a1a7a6;
            cursor:not-allowed;
          }
        }
      }
    }
    .date-picker {
      margin: 0.1rem 0.16rem 0.1rem 0.16rem;
      width: 90%;
    }
    .task-tree {
      height: 80%;
      // padding-right: .16rem;
    }
    .Ai-btn {
      width: 2.88rem;
      height: 0.4rem;
      @include bgUrl("../../image/", "/Ai_btn.svg");
      background-repeat: no-repeat;
      background-size: 100% 100%;
      font-size: 0.16rem;
      @include fontColor("mainColor");
      display: flex;
      justify-content: center;
      align-items: center;
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      bottom: 0.16rem;
      cursor: pointer;
    }
  }
  .pic-earth-list {
    flex: 1;
    width: 0;
    height: 100%;
    margin-left: 0.08rem;
    @include bgUrl("../../image/", "/right_border.png");
    background-repeat: no-repeat;
    background-size: 100% 100%;
    position: relative;
    .pic-earth-title {
      height: 3.4vh;
      display: flex;
      justify-content: flex-start;
      align-items: center;
      padding: 0 0.16rem;
      padding-top: 0.03rem;
      img {
        width: 0.16rem;
        height: 0.16rem;
        margin-right: 0.08rem;
      }
      .pic-title,
      .earth-title {
        display: flex;
        align-items: center;
        margin-right: 0.32rem;
        cursor: pointer;
      }
      .pic-title-color {
        @include fontColor("mainColor");
      }
    }
    .pic-earth-content {
      height: calc(100% - 3.8vh);
      position: relative;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      .info-box{
        position: absolute;
        top: .1rem;
        left: .1rem;
      }
      .photo-more {
        margin: 0.1rem 0.22rem;
        /deep/ .el-button {
          @include fontColor("mainColor");
        }
      }
      .photo-select {
        height: 0.38rem;
        color: white;
        @include backgroundColor("op1MainColor");
        line-height: 0.38rem;
        padding: 0.02rem 0 0.02rem 0.08rem;
        margin: 0rem 0.22rem .1rem .22rem;
        div {
          display: flex;
          font-family: Microsoft YaHei;
          font-weight: 300;
          align-items: center;
          span:nth-child(1) {
            cursor: pointer;
            margin-right: 0.3rem;
          }
          span:nth-child(2) {
            cursor: pointer;
            @include fontColor("mainColor");
          }
        }
      }
    }
    // .earth-content{
    //   padding: .05rem;
    //   box-sizing: border-box;
    // }
    .page-change {
      position: absolute;
      bottom: 0.1rem;
      right: 0;
    }
  }
  /deep/.el-input__inner {
    background: none;
    @include borderSolid(1px, "op2MainColor");
  }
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
}
/deep/.el-input {
  width: 70%;
}
/deep/.el-input__inner {
  height: 3vh;
}
/deep/ .el-range-input {
  color: #fff;
  background-color: transparent;
}
/deep/ .el-range-separator {
  color: #606266;
}
/deep/.el-tree-node__content {
  padding-right: 0.06rem !important;
}
.nodata{
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%,-50%);
}
</style>