  <template>
  <div class="treeList" v-show="tagList.length">
    <el-tree
      class="patrolDot_tree"
      node-key="id"
      ref="patrolDotTree"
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
          <div class="defectCount" v-if="(activeName === 'defecting' || activeName === 'river') && data.exceptions">
            <span>{{ data.exceptions }}个问题</span>
          </div>
        </div>
        <!-- 最深层 -->
        <div v-else-if="getLevel(data, 1)" class="render-third" :class="{'actives':isActive.data.name == data.name}">
          <template v-if="dropMenuMode === '设备台账'">
            <!-- {{ data.name }} -->
            <span :style="{'color': photoIdActive === data.id ? $store.state.themes === 'blue' ? '#1CC1FF' : '#10FFF2' : '#fff','display':'block','width':'100%'}">
              <span>{{ node.label}}</span>   
              <!-- <span class="node_has_new" v-if="activeName === 'meterReading' && data.photoInfo.hasNew">有新照片</span>  -->
            </span>
            <!-- 缺陷识别 -->
            <div v-if="activeName === 'defecting'" class="defectCount" :class="{blue: data.photoInfo.defectStatus == 3,
                    red: data.photoInfo.defectStatus == 2}">
              <span>
                {{!data.photoInfo.defectStatus ? '未识别': data.photoInfo.defectStatus == 1?'无问题': data.photoInfo.defectStatus == 2?'有问题': data.photoInfo.defectStatus == 3?'已解决':''}}
              </span>
            </div>
            <!-- 表计读数 -->
            <span v-if="activeName === 'meterReading'">
              
              <template v-if="data.photoInfo.meterPhoto">
                <template v-if="data.photoInfo.meterNum == 99 || data.photoInfo.meterNum == -99">
                  <span v-if="data.photoInfo.meterNum == 99" class="node_num">正常</span>
                  <span v-if="data.photoInfo.meterNum == -99" class="node_num red-text">异常</span>
                </template>
                <template v-else>
                  <span 
                    class="node_num" 
                    :title="Math.floor(data.photoInfo.meterNum * 1000) / 1000" v-if="data.photoInfo.meterNum == 0 || data.photoInfo.meterNum" 
                    :style="{ color: data.photoInfo.defectStatus === 2 && '#ff3211' }"
                  >
                    {{Math.floor(data.photoInfo.meterNum * 1000) / 1000}}
                  </span>
                </template>
              </template>
              <template v-else>
                <span class="node_noRead" v-if="data.photoInfo.meterNum !== 0 && !data.photoInfo.meterNum">无读数</span>
              </template>
            </span>
            <!-- 红外测温 -->
            <span v-if="activeName === 'thermometry'">
              <span 
                class="node_num" 
                :title="data.photoInfo.maxTemperature" v-if="data.photoInfo.maxTemperature" 
                :style="{ color: data.photoInfo.maxTemperature && data.photoInfo.maxTemperature >= thresholdValue ? '#ff3211' : '#fff' }"
              >
                max {{ data.photoInfo.maxTemperature.toFixed(1) }}℃
              </span>
              <span v-else></span>
            </span>
          </template>
          <template v-else>
            <span :style="{'color': photoIdActive === data.id ? $store.state.themes === 'blue' ? '#1CC1FF' : '#10FFF2' : '#fff','display':'block','width':'100%'}">
              <span>{{ data.createTime}}</span>   
              <!-- <span class="node_has_new" v-if="activeName === 'meterReading' && data.photoInfo.hasNew">有新照片</span>  -->
            </span>
            <!-- 缺陷识别 -->
            <div v-if="activeName === 'defecting'" class="defectCount" :class="{blue: data.defectStatus == 3,
                    red: data.defectStatus == 2}">
              <span>
                {{!data.defectStatus ? '未识别': data.defectStatus == 1?'无问题': data.defectStatus == 2?'有问题': data.defectStatus == 3?'已解决':''}}
              </span>
            </div>
            <!-- 表计读数 -->
            <span v-if="activeName === 'meterReading'">
              
              <template v-if="data.meterPhoto">
                <template v-if="data.meterNum == 99 || data.meterNum == -99">
                  <span v-if="data.meterNum == 99" class="node_num">正常</span>
                  <span v-if="data.meterNum == -99" class="node_num red-text">异常</span>
                </template>
                <template v-else>
                  <span 
                    class="node_num" 
                    :title="Math.floor(data.meterNum * 1000) / 1000" v-if="data.meterNum == 0 || data.photoInfo.meterNum" 
                    :style="{ color: data.meterNum <= thresholdValue && '#ff3211' }"
                  >
                    {{Math.floor(data.meterNum * 1000) / 1000}}
                  </span>
                </template>
              </template>
              <template v-else>
                <span class="node_noRead" v-if="data.meterNum !== 0 && !data.meterNum">无读数</span>
              </template>
            </span>
            <!-- 红外测温 -->
            <span v-if="activeName === 'thermometry'">
              <span 
                class="node_num" 
                :title="data.maxTemperature" v-if="data.maxTemperature" 
                :style="{ color: data.maxTemperature && data.maxTemperature >= thresholdValue && '#ff3211' }"
              >
                max {{ data.maxTemperature.toFixed(1) }}℃
              </span>
              <span v-else></span>
            </span>
          </template>
        </div>
        <!-- 其他层 -->
        <div v-else class="render-second" :class="{'active':isActive.data.id == data.id && getLevel(data, 0)}">
          <template v-if="activeName === 'defecting'">
            <div v-if="getLevel(data, 0)">
              <!-- :style="{'max-width': data.photoInfo.hasNew || data.photoInfo.isDefect ? '2.5rem' : '3.8rem' }" -->
              <span class="node_device_tit" :title="node.label">{{ node.label }}</span>
              <!-- <span class="node_has_new" v-if="data.photoInfo && data.photoInfo.hasNew">有新照片</span> -->
              <span class="node_has_new" v-if="data.photoInfo && data.photoInfo.isDefect">有问题</span>
            </div> 
            <span class="node_device_tit_notag" :title="node.label" v-else>{{ node.label }}</span>
          </template>
          <template v-else-if="activeName === 'river'">
            <div v-if="getLevel(data, 0)">
              <!-- :style="{'max-width': data.photoInfo.hasNew || data.photoInfo.isDefect ? '2.5rem' : '3.8rem' }" -->
              <span class="node_device_tit" :title="node.label">{{ node.label }}</span>
              <!-- <span class="node_has_new" v-if="data.children.some((cItem) => cItem.photoInfo.hasNew)">有新照片</span> -->
              <span class="node_has_new" v-if="data.children.some((cItem) => cItem.photoInfo.isDefect)">有问题</span>
            </div> 
            <span class="node_device_tit_notag" :title="node.label" v-else>{{ node.label }}</span>
          </template>
          <template v-else>
            <span class="node_device_tit_notag" :title="node.label">{{ node.label }}</span>
          </template>
        </div>
      </template>
    </el-tree>
  </div>
</template>

<script>
  import {getCurrentTab} from '../../../permissions.js'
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
      activeName: {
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
      dropMenuMode: {
        type: String,
        default: "",
      }
    },
    data() {
      return {
        thresholdValue: 0,
        defaultProps: {
          children: "children",
          label: "name",
          id: "id",
        },
        expandedKeys: [], // 默认展开的id数组
        // defaultExpandedKeys: [], // 默认展开的id数组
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
      dropMenuMode() {
        this.getTagList(1);
      }
    },
    computed: {
      getLevel() {
        return function (data, deepest) {
          return this.handleLevel(data, deepest);
        };
      },
      getTreeList(){
        return this.tagList.filter((item) => item.hasMissionPhoto)
        // return this.tagList
      }
    },
    methods: {
      // 获取标签列表
      async getTagList(needFirst) {
        if((!this.typeId && this.typeId != 0) || this.typeId == -1) return
        this.isRefreshTree = false
        let res = await this.$get("/sysTag/all/tag/list", {
          startTime: this.treeParamsObj.startTime,
          endTime: this.treeParamsObj.endTime,
          defectStatus: this.treeParamsObj.activeStatus === -1 ? undefined : this.treeParamsObj.activeStatus,
          type: this.typeId
        });
        // if(!needFirst) {
        //   this.isRefreshTree = true
        //   this.$emit("showPhotoList")
        // }
        if (res.code === 20000) {
          let list = res.param.list;
          let firstHasMissionPhotoIndex = -1
          let expandHasChildrenId = -1 // 原本展开的列表
          let checkedList = []
          // 原本有展开项
          if(this.expandedItemList.length) {
            list.forEach(async (item,index) => {
              // firstHasMissionPhotoIndex = firstHasMissionPhotoIndex === -1 && item.hasMissionPhoto ? index : firstHasMissionPhotoIndex
              if(this.expandedItemList.length) {
                this.expandedItemList.forEach(async (exItem, exIndex) => {
                  if (exItem.firstLevel && exItem.id === item.id && item.hasMissionPhoto) {
                    expandHasChildrenId = expandHasChildrenId === -1 ? exItem.id : expandHasChildrenId
                    this.$emit("update:loading", true); // 是否正在请求
                    item.children = await this.getTagChildrenList(
                      item.id
                    );
                    item.getMore = true; // 是否已经请求过
                    this.$emit("update:loading", false); // 是否正在请求
                    this.expandedKeys = this.expandedItemList.map(item => {
                      return item.id;
                    });
                  }
                });
              }
            })
          }
          /**
           * needFirst：需要默认展开第一项
           * 展开第一个有子数据的项
          */
         if(!needFirst) {
           this.$emit("update:tagList", list);
            setTimeout(() => {
              this.isRefreshTree = true
            },500)
            this.$emit("showPhotoList")
            return
          }
          list.forEach(async (item,index) => {
            item.firstLevel = true;
            if(
              (expandHasChildrenId === -1 && item.hasMissionPhoto && firstHasMissionPhotoIndex === -1)
              ||
              (expandHasChildrenId === item.id)  
            ){
              // if(needFirst && expandHasChildrenIndex === -1 && firstHasMissionPhotoIndex === -1){
              firstHasMissionPhotoIndex = index
              item.children = await this.getTagChildrenList(item.id);
              item.getMore = true
              // 获取树状每一层数据
              let everyLevelList = [];
              this.getLevelData([list[firstHasMissionPhotoIndex]], 0, everyLevelList, true);
              this.expandedKeys = []
              this.expandedItemList = []
              everyLevelList.forEach((item) => {
                this.expandedKeys.push(item.id);
                this.expandedItemList.push(item);
              })
              this.isRefreshTree = true
              this.$emit("showPhotoList")
              let levelLastSecondList = [];
              this.getLevelData([list[firstHasMissionPhotoIndex]], 0, levelLastSecondList, false);
              let levelDeepestList = [];
              this.getLevelData(list[firstHasMissionPhotoIndex].children, 1, levelDeepestList, false);
              this.clickNode(
                { ...levelDeepestList[0] },
                {
                  parent: {
                    data: {
                      ...levelLastSecondList[0]
                    }
                  },
                  data: { ...levelDeepestList[0] }
                }
              )
            }
          });
          this.$emit("update:tagList", list);
          // needFirst：需不需要根据路由默认打开
          // $route.query.tagId：路由有默认勾选，才需要模拟点击第一级先获取第二级数据
          // if (needFirst && this.$route.query.tagId) {
          //   let nodeData = list.find(
          //     (item) => item.id === Number(this.$route.query.tagId)
          //   );
          //   nodeData.id &&
          //     this.clickNode(
          //       nodeData,
          //       { data: { ...nodeData }, level: 1 },
          //       needFirst
          //     );
          // }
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
        // checkedNode && this.$emit("checkedNode", checkedNode, checkedKeys)
      },
      // 展开树状
      changeExpand(item, node, b) {
        this.expandedKeys = []
        if (item.firstLevel) {
          // 第一级，因为是手风琴模式，所以展开第一级的时候要清空其他已展开的列表
          // this.defaultExpandedKeys = [item.id];
          this.expandedItemList = [item];
        } else if(node.level === 2) {
          let everyLevelList = [];
          this.getLevelData([item], 0, everyLevelList, true);
          everyLevelList.forEach((item, index) => {
            this.expandedKeys.push(item.id);
            // this.defaultExpandedKeys.push(item.id);
            this.expandedItemList.push(item);
          })
        } else if (!this.handleLevel(item, 1)) {
          // this.defaultExpandedKeys.push(item.id);
          this.expandedItemList.push(item);
        }
      },
      // 收起树状
      closedExpand(item,a, b) {
        let expandedKeys = this.expandedItemList.map((item)=>{
          return item.id
        })
        let expandedItemList = [];
        expandedKeys.forEach((eItem, index) => {
          if (`${eItem}`.indexOf(item.id) === -1) {
            // expandedKeys.push(eItem);
            expandedItemList.push(this.expandedItemList[index]);
          }
        });
        // this.defaultExpandedKeys = expandedKeys;
        this.expandedItemList = expandedItemList;
      },
      // 重新处理标签下的数据
      resetTagChild(list, resArr, tagId) {
        list.forEach((item, i) => {
          let missionId = null
          if(item.children && item.children.length && item.children[0].photoInfo){
            missionId = item.children[0].photoInfo.missionId || null
          }
          let newObj = {};
          if(missionId){
            newObj = {
              ...item,
              name: item.id,
              id: `${tagId}_${item.id}_${missionId}`,
            };
          } else {
            newObj = {
              ...item,
              name: item.id,
              id: `${tagId}_${item.id}`,
            };
          }
          resArr[i] = {};
          if(item.photoInfo) {
            resArr[i] = {
              ...newObj,
              photoInfo: {
                ...item.photoInfo,
                tagId
              }
            }
          } else {
            resArr[i] = { ...newObj };
          }
          let arr = [];
          if(this.dropMenuMode === "任务列表") {
            if (!item.children.length) {
              arr = item.photoInfo.photoMapList.map((it) => {
                return {
                  name: it.createTime,
                  id: it.photoId,
                  tagId,
                  ...it,
                };
              });
              arr = arr.sort(function (a, b) {
                return b.createTime < a.createTime ? -1 : 1;
              });
            } else {
              this.resetTagChild(item.children, arr, tagId);
            }
          } else {
            this.resetTagChild(item.children, arr, tagId);
          }
          resArr[i].children = arr;
        });
      },
      async getTagChildrenList(tagId) {
        let url = this.dropMenuMode === '设备台账' ? '/missionPhoto/device/list' : 'missionPhoto/mission/list'
        let res = await this.$get(url, {
          defectStatus: this.treeParamsObj.activeStatus === -1 ? undefined : this.treeParamsObj.activeStatus,
          startTime: this.treeParamsObj.startTime,
          endTime: this.treeParamsObj.endTime,
          tagId,
          type: this.typeId
        });
        if (res.code == 20000) {
          this.tagList.forEach((item) => {
            if (item.id === tagId) {
              item.tagId = tagId;
            }
          });
          let newList = [];
          this.resetTagChild(res.param.list, newList, tagId);
          return newList || [];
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
          return !data.children || (data.children && !data.children.length);
          // if (this.dropMenuMode === "设备台账") {
          //   // 设备台账最后一层有children字段，任务列表没有
          //   return !data.children.length;
          // } else {
          // }
        } else {
          // 倒数第二层
          if(data.children && data.children.length) {
            let returnType = false
            for(let i = 0;i < data.children.length; i++) {
              if(data.children[i].children && !data.children[i].children.length) {
                returnType = false
                break
              } else if(i === data.children.length - 1) {
                returnType = true
              }
            }
            return returnType
          } else {
            return false
          }
        }
      },
      async clickNode(data, node, needFirst) {
        this.$nextTick(() => {
          if(this.typeId === 2) {
            this.thresholdValue = this.$parent.thresholdValue || this.$parent.thresholdValue;
          } else if(this.typeId === 1) {
            this.thresholdValue = 0
          }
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
                  // this.defaultExpandedKeys = [item.id];
                }
              }
              this.checkedKeys = this.defaultSelectedTreeList.map((item)=>{
                return item.id
              })
              // needFirst：需不需要根据路由默认打开
              // $route.query.id：路由有默认勾选，不存在则不需要模拟勾选
              // if (
              //   Number(this.$route.query.tagId) === item.id &&
              //   needFirst === 1 &&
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
              //       needFirst
              //     );
              //     this.expandedKeys.push(lastSecondData.id);
              //     // this.defaultExpandedKeys.push(lastSecondData.id);
              //     this.expandedItemList.push(lastSecondData);
              //   });
              // }
            });
          } else if (this.handleLevel(data, 1)) {
            // 最深层
            console.log("最深层");
            console.log('this.defaultSelectedTreeList: ', this.defaultSelectedTreeList);
            this.photoIdActive = data.id;
            this.isActive = node.parent;
            this.$emit("clickNode", "deepest", node);
          } 
          // else if(node.level == 2){
            // 点击第二层，默认展开对应的所有子层
            // 获取最底层的所有数组
            // if(this.expandedKeys.indexOf(data.id) === -1){
            //   let everyLevelList = [];
            //   this.getLevelData([data], 1, everyLevelList, true);
            //   console.log('everyLevelList: ', everyLevelList);
            //   everyLevelList.forEach((item, index) => {
            //       this.expandedKeys.push(item.id);
            //       // this.defaultExpandedKeys.push(item.id);
            //       this.expandedItemList.push(item);
            //   })
            // }
          // }
          // else if (this.handleLevel(data, 0)) {
          //   // 倒数第二层
          //   console.log("倒数第二层");
          //   this.isActive = node;
          //   this.$emit("clickNode", "second", node);
          // } 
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
            if(item.children && item.children.length) {
              item.children.forEach((cItem, cIndex) => {
                if(!cItem.children || cItem.children && !cItem.children.length) {
                  !needEveryLevel && levelList.push(cItem);
                } else {
                  this.getLevelData(cItem.children, level, levelList, needEveryLevel);
                }
              })
            } else {
              !needEveryLevel && levelList.push(item);
            }
            // if (
            //   (item.children.length && !item.children[0].children) ||
            //   (item.children.length && !item.children[0].children.length)
            // ) {
            //   !needEveryLevel && levelList.push(item);
            // } else {
            //   this.getLevelData(item.children, level, levelList, needEveryLevel);
            // }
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
