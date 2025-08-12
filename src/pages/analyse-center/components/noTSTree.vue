  <template>
  <div class="treeList" v-show="tagList.length">
    <el-tree
      class="patrolDot_tree"
      node-key="id"
      ref="patrolDotTree"
      accordion
      show-checkbox
      v-if="isRefreshTree"
      :data="getTreeList"
      :props="defaultProps"
      :default-expand-all='false'
      :filter-node-method="filterNode"
      :expand-on-click-node='true'
      :default-expanded-keys="expandedKeys"
      :default-checked-keys="checkedKeys"
      @node-click="clickNode"
      @node-expand="changeExpand"
      @node-collapse="closedExpand"
      @check="checkTree"
    >
      <template slot-scope="{ node, data }"> 
        <!-- 第一层 -->
        <div v-if="node.level == 1" class="render-first">
          <i class="el-tree-node__expand-icon el-icon-caret-right first-icon" v-if="!data.getMore && data.hasMissionPhoto"></i>
          <div class="nomal-text" :class="{'red-text':data.defectCount}">
            <span>{{ node.label }}</span>
          </div>
          <div class="defectCount" v-if="activeName === 'river' && data.exceptions">
            <span>{{ data.exceptions }}个问题</span>
          </div>
          <div class="defectQuestion" v-if="activeName === 'question' && data.exceptions">
            <span>{{ data.exceptions }}个问题</span>
          </div>
        </div>
        <!-- 第二层 -->
        <div v-else-if="node.level == 2" class="render-second" :class="{'active':isActive.data.id == data.id && node.level == 2}">
          <template v-if="activeName !== 'question'">
            <span class="node_device_tit" :title="node.label">{{ node.label }}</span>
            <span class="node_has_new" v-if="data.children.some((cItem) => cItem.hasProblem)">有问题</span>
          </template>
          <template v-else>
            <span class="node_device_tit_notag" :title="node.label">{{ node.label }}</span>
          </template>
        </div>
        <!-- 最深层 -->
        <div v-else class="render-third" :class="{'actives':isActive.data.name == data.name}">
          <template v-if="activeName == 'question'">
            {{ node.name }}
            <span :style="{'color': photoIdActive === data.id ? $store.state.themes === 'blue' ? '#1CC1FF' : '#10FFF2' : '#fff','display':'block','width':'100%'}">
              <div class="questionTitle" v-if="data.meterNum">表计异常 </div>
              <div class="questionTitle" v-if="data.maxTemperature">红外异常 </div>
              <div class="questionTitle" v-if="data.problemName">
                <span>{{data.problemName}}</span>
              </div>
              <span>{{ data.missionRecordTime}}</span>   
            </span>
          </template>
          <template v-else>
            {{ node.name }}
            <span :style="{'color': photoIdActive === data.id ? $store.state.themes === 'blue' ? '#1CC1FF' : '#10FFF2' : '#fff','display':'block','width':'100%'}">
              <span>{{ node.label}}</span>   
            </span>
            <div class="defectCount" :class="{red: data.hasProblem}">
              <span>
                {{data.hasProblem ? '有问题' : ''}}
                <!-- {{!data.defectStatus ? '未识别': data.defectStatus == 1?'无问题': data.defectStatus == 2?'有问题': data.defectStatus == 3?'已解决':''}} -->
              </span>
            </div>
          </template>
        </div>
      </template>
    </el-tree>
  </div>
</template>

<script>
  import {getCurrentTab, getCurrentTabUrl} from '../../analyse-center/permissions'
  export default {
    props: {
      typeId: {
        type: Number,
        default: -1,
      },
      tagList: {
        type: Array,
        default: () => [],
      },
      treeParamsObj: {
        type: Object,
        // default: () => {},
      },
      activeName: {   // 当前选中的类型
        type: String,
        default: "defecting",
      },
      uploadId: {
        type: Number,
        default: -1,
      },
      loading: {
        type: Boolean,
        default: false,
      },
      searchText: {
        type: String,
        default: undefined,
      },
    },
    data() {
      return {
        defaultProps: {
          children: "children",
          label: "name",
          id: "id",
        },
        expandedKeys: [], // 默认展开的id数组
        defaultExpandedKeys: [], // 默认展开的id数组
        expandedItemList: [], // 默认展开的每项
        checkedKeys: [], //记录默认选中的列表
        selectedTreeList: [], // 树状选中的照片列表(不包第一层)
        defaultSelectedTreeList: [], // 记录所有树状选中的照片列表
        isActive: {
          data: {
            id: -1,
          },
        },
        photoIdActive: -1, // 当前选中的照片id
        isRefreshTree: true,
      };
    },
    created() {
      this.selectTimer = null; // 勾选节流操作
    },
    mounted() {
      this.getTagList(1);
    },
    watch: {
      searchText(val) {
        this.$refs.patrolDotTree && this.$refs.patrolDotTree.filter(val);
      },
      tagList(val) {
        if (this.searchShow) {
          this.$nextTick(() => {
            this.$refs.patrolDotTree.filter(this.searchText);
          });
        }
      },
      selectedTreeList(newList) {
        clearTimeout(this.selectTimer);
        this.selectTimer = setTimeout(() => {
          this.$emit("selectedTreeList", this.selectedTreeList);
        }, 300);
      },
    },
    computed: {
      getTreeList(){
        return this.tagList.filter((item) => item.hasMissionPhoto)
        // return this.tagList
      }
    },
    methods: {
      // 获取标签列表
      async getTagList(needRoute) {
        let problemSourceStr = ""
        if(this.activeName == 'question'){
          problemSourceStr = this.treeParamsObj.type
        } else {
          problemSourceStr = this.typeId
        }
        if((!problemSourceStr && problemSourceStr != 0) || problemSourceStr == -1) return
        let res = await this.$get("/sysTag/data/tag/list", {
          startTime: this.treeParamsObj.startTime,
          endTime: this.treeParamsObj.endTime,
          // 暂时没有状态刷选
          // problemStatus: this.treeParamsObj.problemStatus === -1 ? undefined : this.treeParamsObj.problemStatus,
          problemSourceStr,
          flag: this.activeName == 'question' ? 1 : null,
        });
        if (res.code === 20000) {
          let list = res.param.list;
          // 异常发现页面默认全选，在选择之前先清空之前的选中，以免出错
          if(this.activeName == 'question'){
            this.checkedKeys = []
          }
          let firstHasMissionPhotoIndex = -1
          let checkedList = []
          list.forEach(async (item,index) => {
            item.firstLevel = true;
            if(this.activeName == 'question'){
              if(item.exceptions > 0){
                this.checkedKeys.push(item.id)
                checkedList.push(item)
              }
              if(index == list.length - 1){
                this.$nextTick(()=>{
                  this.checkTree(undefined, {checkedNodes: checkedList})
                })
              }
            }
            /**
             * needRoute：需要默认展开第一项
             * 展开第一个有子数据的项
            */
            if(needRoute && item.hasMissionPhoto && firstHasMissionPhotoIndex === -1){
              firstHasMissionPhotoIndex = index
              item.children = await this.getTagChildrenList(item.id);
              item.getMore = true
              // 获取树状每一层数据
              let everyLevelList = [];
              this.getLevelData(item.children, 0, everyLevelList, true);
              this.expandedKeys = []
              this.defaultExpandedKeys = []
              this.expandedItemList = []
              let firstLevelList = [everyLevelList[0], list[firstHasMissionPhotoIndex]]
              firstLevelList.forEach((item) => {
                this.expandedKeys.push(item.id);
                this.defaultExpandedKeys.push(item.id);
                this.expandedItemList.push(item);
              })
              this.isRefreshTree = false
              this.$nextTick(()=>{
                this.isRefreshTree = true
              })
              if(this.activeName !== 'question'){
                this.clickNode(
                  { ...list[firstHasMissionPhotoIndex].children[0].children[0] },
                  {
                    level: 3,
                    parent: {
                      data: {
                        ...list[firstHasMissionPhotoIndex].children[0]
                      }
                    },
                    data: { ...list[firstHasMissionPhotoIndex].children[0].children[0] }
                  }
                )
              }
            }
          });
          this.$emit("update:tagList", list);
          // // needRoute：需不需要根据路由默认打开
          // // $route.query.tagId：路由有默认勾选，才需要模拟点击第一级先获取第二级数据
          if (needRoute && this.$route.query.tagId) {
            let nodeData = list.find(
              (item) => item.id === Number(this.$route.query.tagId)
            );
            nodeData.id &&
              this.clickNode(
                nodeData,
                { data: { ...nodeData }, level: 1 },
                needRoute
              );
          }
        } else {
          this.$message({
            type: "warning",
            message: res.msg,
          });
          this.$emit("update:tagList", []);
          this.photoList = [];
        }
      },
      // 选中设备
      checkTree(checkedNode, checkedKeys){
        this.defaultSelectedTreeList = checkedKeys.checkedNodes
        this.selectedTreeList = checkedKeys.checkedNodes.filter((item) => {
          return !item.firstLevel;
        });
      },
      // 展开树状
      changeExpand(data) {
        this.expandedKeys = []
        // if (data.firstLevel) {
        //   // 第一级，因为是手风琴模式，所以展开第一级的时候要清空其他已展开的列表
        //   this.defaultExpandedKeys = [data.id];
        //   this.expandedItemList = [data];
        // } else if (data.secondLevel && this.defaultExpandedKeys.indexOf(data.id) === -1) {
        //   this.defaultExpandedKeys.push(data.id);
        //   this.expandedItemList.push(data);
        // }
        if(this.defaultExpandedKeys.indexOf(data.id) === -1) {
          this.defaultExpandedKeys.push(data.id);
          this.expandedItemList.push(data);
        }
      },
      // 收起树状
      closedExpand(data) {
        // let expandedKeys = [];
        // let expandedItemList = [];
        // this.defaultExpandedKeys.forEach((eItem, index) => {
        //   if (`${eItem}`.indexOf(data.id) === -1) {
        //     expandedKeys.push(eItem);
        //     expandedItemList.push(this.expandedItemList[index]);
        //   }
        // });
        // this.defaultExpandedKeys = expandedKeys;
        // this.expandedItemList = expandedItemList;
        let index = this.defaultExpandedKeys.indexOf(data.id)
        if(index !== -1) {
          this.defaultExpandedKeys.splice(index, 1)
          this.expandedItemList.splice(index, 1)
        }
      },
      // 重新处理标签下的数据
      resetTagChild(list, tagId) {
        let childrenList = []
        list.forEach((item, i) => {
          let thirdLevelChildrenList = [];
          if (item.taskProblemList.length) {
            thirdLevelChildrenList = item.taskProblemList.map((it) => {
              if (this.activeName === "question") {
                return {
                  ...it,
                  id: it.problemId,
                  name: it.photoTime,
                };
              } else {
                return {
                  ...it,
                  id: `${tagId}_${it.missionRecordId}`,
                  name: it.missionRecordTime,
                };
              }
              thirdLevelChildrenList = thirdLevelChildrenList.sort(function (a, b) {
                return b.createTime < a.createTime ? -1 : 1;
              });
            });
          }
          childrenList.push({
            id: `${tagId}_${item.taskName}`,
            name: item.taskName,
            secondLevel: true,
            children: thirdLevelChildrenList
          })
        })
        return childrenList || []
      },
      // 是否是变电站
      getIsTS() {
        let arrType = this.treeParamsObj.type.split(",")
        let isTS = false
        let TSKey = ["0", "1", "2"]
        for(let i = 0; i < TSKey.length; i++) {
          if(arrType.indexOf(TSKey[i]) !== -1) {
            isTS = true
            break
          }
        }
        return isTS
      },
      async getTagChildrenList(tagId) {
        let params = {}
        if(this.activeName == 'question'){
          params.problemSourceStr = this.treeParamsObj.type
        }else{
          params.problemSource = this.typeId
        }
        let activeName = this.activeName === 'question' && this.getIsTS()  ? "TSQuestion" : this.activeName
        let res = await this.$get(getCurrentTabUrl(activeName), {
          startTime: this.treeParamsObj.startTime,
          endTime: this.treeParamsObj.endTime,
          tagId,
          ...params
        });
        if (res.code == 20000) {
          this.tagList.forEach((item) => {
            if (item.id === tagId) {
              item.tagId = tagId;
            }
          });
          let newList = [];
          return this.resetTagChild(res.param.list, tagId)
        } else {
          this.$message({
            type: "warning",
            message: `${res.msg}`,
          });
          return [];
        }
      },
      // 判断层级
      handleLevel(data, deepest) {
        if (data.firstLevel) {
          return false;
        }
        if (deepest) {
          // 最深层
          if (this.activeName === "defecting" || this.activeName === "question") {
            // 缺陷和异常最后一层没有children字段，表计和红外有
            return !data.children || (data.children && !data.children.length);
          } else {
            return !data.children.length;
          }
        } else {
          // 倒数第二层
          if (this.activeName === "defecting" || this.activeName === "question") {
            return (
              data.children && data.children.length && !data.children[0].children
            );
          } else {
            return data.children.length && !data.children[0].children.length;
          }
        }
      },
      async clickNode(data, node, needRoute) {
        this.$nextTick(() => {  
          if (node.level == 1) {
            // 第一层
            let list = [...this.tagList];
            let firstHasMissionPhotoIndex = -1
            list.forEach(async (item, index) => {
              if (data.id === item.id && !item.getMore && item.hasMissionPhoto) {
                firstHasMissionPhotoIndex = firstHasMissionPhotoIndex === -1 ? index : firstHasMissionPhotoIndex
                this.$emit("update:loading", true); // 是否正在请求
                item.children = await this.getTagChildrenList(item.id);
                item.getMore = true; // 是否已经请求过
                this.$emit("update:loading", false); // 是否正在请求
                this.$emit("update:tagList", list);
                if (item.children) {
                  // 有子级数据就自动展开
                  this.expandedItemList = [item];
                  this.expandedKeys = [item.id];
                  this.defaultExpandedKeys = [item.id];
                }
              }
              this.checkedKeys = this.defaultSelectedTreeList.map((item)=>{
                return item.id
              })
              // needRoute：需不需要根据路由默认打开
              // $route.query.id：路由有默认勾选，不存在则不需要模拟勾选
              // if (
              //   Number(this.$route.query.tagId) === item.id &&
              //   needRoute === 1 &&
              //   this.$route.query.id
              // ) {
              //   // 获取最底层的所有数组
              //   let levelDeepestList = [];
              //   this.getLevelData(item.children, 1, levelDeepestList, false);
              //   // 获取当前最深层的数据
              //   let deepData = levelDeepestList.find(
              //     (mItem) => mItem.id === Number(this.$route.query.id)
              //   );
              //   // 获取倒数第二层的所有数组
              //   let levelLastSecondList = [];
              //   this.getLevelData(item.children, 0, levelLastSecondList, false);
              //   // 获取当前最深层对应的倒数第二层父级的数据
              //   let lastSecondData = levelLastSecondList.find((mItem) => {
              //     let mId = mItem.id.split("_")[1];
              //     let photoName = deepData.photoName.split("_")[
              //       deepData.photoName.split("_").length - 1
              //     ];
              //     return mId === photoName;
              //   });
              //   this.$nextTick(() => {
              //     this.selectedTreeList = [deepData];
              //     this.defaultSelectedTreeList = [deepData];
              //     this.clickNode(
              //       deepData,
              //       {
              //         id: this.$route.query.id,
              //         data: {
              //           ...deepData,
              //         },
              //         parent: {
              //           data: { ...lastSecondData },
              //         },
              //       },
              //       needRoute
              //     );
              //     this.expandedKeys.push(lastSecondData.id);
              //     this.defaultExpandedKeys.push(lastSecondData.id);
              //     this.expandedItemList.push(lastSecondData);
              //   });
              // }
            });
          } else if (node.level == 3) {
            // 最深层
            console.log("最深层");
            this.photoIdActive = data.id;
            this.isActive = node.parent;
            this.$emit("clickNode", "deepest", node);
          }
        });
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
            if (!item.children || !item.children.length) {
              !needEveryLevel && levelList.push(item);
            } else {
              this.getLevelData(item.children, level, levelList, needEveryLevel);
            }
          } else {
            if (
              (item.children.length && !item.children[0].children) ||
              (item.children.length && !item.children[0].children.length)
            ) {
              !needEveryLevel && levelList.push(item);
            } else {
              this.getLevelData(item.children, level, levelList, needEveryLevel);
            }
          }
        });
      },
      // 刷选
      filterNode(value, data) {
        if (!value) return true;
        return data.name.indexOf(value) !== -1;
      },
      // 上传
      uploadPartsPic(node) {
        this.$emit("uploadPartsPic", node);
      },
    },
    components: {},
  };
</script>

<style lang="scss" scoped>
/deep/.el-tree-node__content {
  margin-right: 0.1rem;
  margin-bottom: 0.05rem;
}
.treeList {
  height: 100%;
}
.patrolDot_tree {
  // height: calc(100% - .1rem);
  height: 100%;
  background: none;
  overflow: auto;
  &::-webkit-scrollbar {
    display: none;
  }
  /deep/ .el-tree-node__label {
    color: #fff;
  }
  /deep/ .el-tree-node__content {
    height: 100%;
    padding-right: 0.2rem;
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
  .img_look {
    width: 100%;
    height: 100%;
  }
  /deep/ .el-input__inner {
    color: #fff;
    @include borderColor("op6MainColor");
    background-color: transparent;
  }
  /deep/ .el-range-input {
    color: #fff;
    background-color: transparent;
  }
  /deep/ .el-range-separator {
    color: #606266;
  }
  /deep/.el-tree-node__content {
    margin-right: 0.1rem;
  }
  /deep/ .el-loading-parent--relative {
    .el-loading-spinner {
      top: 30%;
      font-size: 0.36rem;
      color: #fff;
      .el-icon-loading {
        @include fontColor("mainColor");
      }
    }
    .el-loading-text {
      font-size: 0.16rem;
      @include fontColor("mainColor");
    }
  }
  .red-text {
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: red !important;
  }
  .render-first {
    width: 100%;
    height: 0.32rem;
    // margin-bottom: 0.1rem;
    line-height: 0.32rem;
    @include backgroundColor("op1MainColor");
    @include borderSolid(1px, "op2MainColor");
    opacity: 1;
    border-radius: 2px;
    color: white;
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
    .first-icon {
      position: absolute;
      left: -41px;
      top: 50%;
      transform: translateY(-50%);
    }

    .defectCount {
      color: #f80000;
      margin-right: 0.25rem;
    }
    .defectQuestion {
      color: #f80000;
    }
    .flex {
      display: flex;
      align-items: center;
    }
    .nomal-text {
      align-items: center;
      display: flex;
      width: 100%;
      justify-content: space-between;
    }
  }
  .render-second {
    width: 100%;
    color: white;
    overflow: hidden;
    padding: 0.05rem;
    border-radius: 2px;
    display: flex;
    div{
      width: 100%;
      display: flex;
      justify-content: space-between;
    }
    .node_device_tit,.node_device_tit_notag{
      flex: 1;
      width: 0;
      display: inline-block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      word-break: break-all;
    }
    .defectCount {
      color: white;
    }
    .blue {
      color: #3ac932;
    }
    .red {
      color: #f80000;
    }
    .green {
      @include fontColor("op6MainColor");
    }
    &.active {
      @include backgroundColor("op2MainColor");
    }
    .red-text {
      display: flex;
      justify-content: space-between;
      color: red;
    }
    .node_has_new {
      padding: 0 0.06rem;
      background: #ffffff;
      color: #051d28;
      margin-left: 0.08rem;
      vertical-align: top;
      display: inline-block;
    }
  }
  .render-third {
    width: 80%;
    display: flex;
    color: white;
    justify-content: space-between;
    align-items: center;
    .defectCount {
      color: white;
    }
    .blue {
      color: #3ac932;
    }
    .red {
      color: #f80000;
    }
    .green {
      @include fontColor("op6MainColor");
    }
    .node_num {
      color: #fff;
      font-size: 0.12rem;
    }
    .node_noRead {
      color: #fff;
      font-size: 0.12rem;
    }
    .node_has_new {
      padding: 0 0.06rem;
      background: #ffffff;
      color: #051d28;
      margin-left: 0.08rem;
    }
  }
}
.questionTitle{
  width: 100%;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis
}
</style>
