<template>
  <div class="defecting-container">
    <div class="left-list">
      <!-- <div class="defecting-header">
        <div
          class="dropdown"
          style="width: 1.8rem;"
        >
          <el-dropdown
            trigger="click"
            @command="handleCommand"
          >
            <span class="el-dropdown-link ">
              {{dropMenuMode}}<i class="el-icon-arrow-down el-icon--right"></i>
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item command="设备台账">设备台账</el-dropdown-item>
              <el-dropdown-item command="任务列表">任务列表</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
          <i
            class="el-icon-files header-icon"
            title="识别记录"
            v-if="AIRecordList.length"
            @click="showAIRecord"
          ></i>
        </div>
        <div class="search">
          <el-input
            v-model="searchText"
            placeholder=""
            v-if="searchShow"
          ></el-input>
          <img
            :src="require(`../../image/${$store.state.themes}/search.svg`)"
            alt=""
            @click="changeSearchShow"
          />
          <img
            :src="require(`../../image/${$store.state.themes}/set.svg`)"
            alt=""
            class="icon"
            @click="openSet"
          />
          <img
            :src="require(`../../image/${$store.state.themes}/upload.svg`)"
            @click="uploadPartsPic"
            style="margin-left: 5px"
            title="上传"
          />
          <i
            class="el-icon-download icon"
            @click="download"
          ></i>
          <i
            class="el-icon-delete icon"
            @click="deletePartsPic"
          ></i>
          <i
            class="el-icon-magic-stick icon"
            @click="resetAI"
            title="重置"
            :class="loading ? 'disabled': ''"
          ></i>
        </div>
      </div> -->
      <LeftHeader
        headerType="defecting"
        :searchText="searchText"
        :searchShow="searchShow"
        :isShowAIRecord="isShowAIRecord"
        :loading="loading"
        @handle-command="handleCommand"
        @handle-search-input="value => searchText = value"
        @show-ai-record="showAIRecord"
        @change-search-show="changeSearchShow"
        @delete-tree-photo="deletePartsPic"
        @upload-parts-pic="uploadPartsPic"
        @reset-ai="resetAI"
        @download="treeDownload"
      />
      <!-- @open-set="openSet" -->
      <div
        class="defecting-wrap"
        v-loading="loading"
        element-loading-text="数据获取中,请稍后"
        element-loading-spinner="el-icon-loading"
        element-loading-background="rgba(0, 0, 0, 0.6)"
      >
        <LeftSelect
          :treeParamsObj.sync="treeParamsObj"
          @changeSelect="changeSelect"
        >
        </LeftSelect>
        <div class="defecting-setup">
          <AnalyseTree
            ref="analyseTree"
            activeName="defecting"
            :dropMenuMode="dropMenuMode"
            :loading.sync="loading"
            :tagList.sync="tagList"
            :treeParamsObj="treeParamsObj"
            :searchText="searchText"
            :typeId="typeId"
            @uploadPartsPic="uploadPartsPic"
            @clickNode="clickNode"
          >
          </AnalyseTree>
          <div class="bottomBtn">
            <div
              class="reset btn"
              @click="exportContent"
              :class="loading ? 'btn-disabled': ''"
            >导出表格</div>
            <div
              class="AI btn"
              @click="changeAIType"
              :class="loading ? 'btn-disabled': ''"
            >AI识别</div>
          </div>
        </div>
      </div>
    </div>
    <CenterContent
      v-if="dropMenuMode === '任务列表'"
      typeAction="defecting"
      :photoList="photoList"
      :photoCheckedList.sync="photoCheckedList"
      @change-ai-type="changeAIType"
      @handle-remove-photo-list="handleRemovePhotoList"
      @handle-defect-status-command="handleDefectStatusCommand"
      @set-mark="setMark"
      @set-all-mission-defect-status="setAllMissionDefectStatus"
    />
    <SingleCenterContent
      v-else
      typeAction="defecting"
      :photoList="photoList"
      :currentShowPhoto="currentShowPhoto"
      :currentTreePhoto="currentTreePhoto"
      :pagination="pagination"
      @change-ai-type="changeAIType"
      @handle-defect-status-command="handleDefectStatusCommand"
      @set-mark="setMark"
      @set-all-mission-defect-status="setAllMissionDefectStatus"
      @handle-current-change="handleCurrentChange"
    />
    <defectSet
      v-show="showSet"
      @hideSet="hideSet"
      @defectList="getDefectList"
    ></defectSet>
    <!-- 上传弹框 -->
    <!-- <UploadDialog
      showSelectTitle="请选择标签"
      :uploadInfo="uploadInfo"
      :visible="showUpload"
      :uploadUrl="uploadUrl"
      :list="tagList"
      @response="handleResponse"
      @close="closeUploadDialog"
    >
      <span slot="dialog-title">图片上传</span>
    </UploadDialog> -->
    <AIRecord
      :isShowAIRecord.sync="isShowAIRecord"
      :tabType="0"
      v-if="isShowAIRecord"
      :refresh="refreshAIList"
    ></AIRecord>
  </div>
</template>

<script>
// import UploadDialog from "@/components/dialog/upload";
import AIRecord from "../AIRecord";
import defectSet from "./defectSet";
import AnalyseTree from "../analyseTree";
import LeftHeader from "../common/leftHeader";
import CenterContent from "../common/centerContent";
import SingleCenterContent from "../common/singleCenterContent";
import LeftSelect from "../common/leftSelect.vue";

export default {
  name: "defecting",
  props: {
    typeId: {
      type: Number,
      default: -1
    },
    showMark: {
      type: Boolean,
      default: false
    },
    isRefresh: {
      type: Boolean,
      default: false
    }
  },
  components: {
    // UploadDialog,
    AIRecord,
    defectSet,
    AnalyseTree,
    LeftHeader,
    CenterContent,
    SingleCenterContent,
    LeftSelect
  },
  data() {
    return {
      dropMenuMode: "设备台账",
      allSelected: false,
      isShowAllChangeDefectStatus: false,
      defectStatusActive: -1,
      photoList: [],
      searchText: "",
      showUpload: false, // 上传弹窗显示
      uploadUrl: `${this.baseUrl}missionPhoto/meter/upload/photo`, // 上传的URL
      uploadInfo: {}, // 上传传输对象
      searchShow: false,
      pic: `http://${this.wsBaseUrl}`,
      changeImgs: "",
      // defectingCount: [
      //   {
      //     name: "累计问题",
      //     num: 0
      //   },
      //   {
      //     name: "现有问题",
      //     num: 0
      //   },
      //   {
      //     name: "累计解决",
      //     num: 0
      //   }
      // ],
      isShowAIRecord: false, // 识别记录v-model
      refreshAIList: false, // 用于更新ai记录列表
      tagList: [], // 标签列表
      reLoadTree: true, // 控制树状是否重新渲染
      AIRecordList: [], // AI记录列表
      currentPhoto: {}, // 当前标记的照片
      showSet: false, // 设置界面
      defectList: [], // 问题列表
      loading: false, // 树状loading效果
      treeParamsObj: {
        activeStatus: -1, // 刷选状态
        startTime: undefined,
        endTime: undefined
      },
      date: undefined, // 时间段刷选
      currentDateData: {}, // 当前显示的日期对应的数据
      photoCheckedList: [], // 选择照片列表
      currentShowPhoto: {}, // 设备列表当前展示的第一张图片
      currentTreePhoto: {},
      pagination: {
        // 表格分页器
        pageSize: 10, // 每页查询条数
        totalCount: 0,
        current: 1,
        totalPage: 0
      }
    };
  },
  mounted() {
    // this.getStatistics();
    this.getSessionStorageAIList();
  },
  // updated() {
  //   console.log(this.dropMenuMode, "photoList");
  // },
  methods: {
    handleCommand(command) {
      this.dropMenuMode = command;
    },
    handleDefectStatusCommand(command, missionItem) {
      this.photoList = this.photoList.map(item => {
        return {
          ...item,
          status: item.id === missionItem.id ? command : item.status
        };
      });
      this.currentShowPhoto = this.photoList[0];
    },
    handlePhotoChecked(items) {
      let photoIdCheckedList = this.photoCheckedList.map(item => item.id);
      if (photoIdCheckedList.includes(items.id)) {
        this.photoCheckedList = photoIdCheckedList.filter(
          id => id !== items.id
        );
      } else {
        this.photoCheckedList.push(items);
      }
      console.log("this.photoCheckedList: ", this.photoCheckedList);
    },
    handleRemovePhotoList() {
      // this.photoCheckedList
      // 删除照片调deletePhoto方法，传照片id数组作为参数
      // TODO: 删除照片列表
    },
    setAllMissionDefectStatus(defectStatusActive) {
      this.photoList = this.photoList.map(item => {
        return {
          ...item,
          status: defectStatusActive
        };
      });
      this.currentShowPhoto = this.photoList[0];
    },
    async handleCurrentChange(curPage, treeData) {
      this.pagination.current = curPage;
      this.getMonthList(treeData, 1);
    },
    handleAllSelected() {
      if (this.allSelected) {
        this.photoCheckedList = this.photoList.map(item => item.id);
      } else {
        this.photoCheckedList = [];
      }
    },
    // 点击导出
    async exportContent() {
      if (this.loading) {
        this.$message({
          type: "warning",
          message: "正在操作，请稍后"
        });
        return false;
      }
      // 只保留最底层的图片
      let deepestList = await this.getTreePhotoId();
      deepestList = deepestList.filter(item => {
        return item.defectStatus === 2;
      });
      if (!deepestList.length) {
        this.$message({
          type: "warning",
          message: "请选择有问题的图片进行导出"
        });
        return;
      } else {
        let ids = deepestList.map(item => {
          return item.id;
        });
        let idString = ids.join(",");
        window.location.href =
          this.baseUrl +
          `missionPhoto/result/downloadDefect?idList=${idString}`;
      }
    },
    // 获取问题列表
    getDefectList(list) {
      this.defectList = list;
    },
    // 进入问题设置
    openSet() {
      this.showSet = true;
    },
    // 关闭问题设置
    hideSet() {
      this.showSet = false;
    },
    // 标记问题
    setMark(item) {
      this.$emit("setMark", item, this.tagList, this.photoList);
    },
    // 树状下载
    async treeDownload() {
      if (this.loading) {
        this.$message({
          type: "warning",
          message: "正在操作，请稍后"
        });
        return false;
      }
      let ids = await this.getTreePhotoId("id");
      if (!ids.length) {
        return false;
      }
      this.download(ids);
    },
    // 下载
    download(ids) {
      let idString = ids.join(",");
      window.location.href =
        this.baseUrl +
        `missionPhoto/downloadPhoto?photoIds=${idString}&recordType=0`;
    },
    // 获取sessionStorage的AI列表
    getSessionStorageAIList() {
      this.AIRecordList =
        JSON.parse(sessionStorage.getItem("defectingAIList")) || [];
    },
    // 展示识别记录
    showAIRecord() {
      this.isShowAIRecord = true;
    },
    // 上传(上传都在数据中心处理，这里的上传没有用)
    uploadPartsPic() {
      this.uploadInfo = {
        type: 0
      };
      this.showUpload = true;
    },
    handleResponse() {
      this.uploadInfo = {};
      this.refreshList();
    },
    // 关闭上传弹框
    closeUploadDialog(val) {
      this.showUpload = val;
    },
    // 更新已识别的ai列表
    updatedAIList(timeStamp) {
      let newList = this.AIRecordList;
      newList = newList.map(item => {
        if (timeStamp === Number(item.createdTime)) {
          item.finishNum = Number(item.finishNum) + 1;
          item.progress = Number(item.finishNum) / Number(item.totalNum);
        }
        return item;
      });
      sessionStorage.setItem("defectingAIList", JSON.stringify(newList));
      this.refreshAIList = !this.refreshAIList;
    },
    // 获取统计数据
    // getStatistics() {
    //   this.$get("/missionPhoto/result/getDefectStatistics").then(res => {
    //     if (res.code === 20000) {
    //       this.defectingCount[0].num =
    //         res.param.stationStatisticsNum &&
    //         res.param.stationStatisticsNum.totalDefectNum;
    //       this.defectingCount[1].num =
    //         res.param.stationStatisticsNum &&
    //         res.param.stationStatisticsNum.deviceInDefectNum;
    //       this.defectingCount[2].num =
    //         res.param.stationStatisticsNum &&
    //         res.param.stationStatisticsNum.totalDefectRemovedNum;
    //     } else {
    //       this.defectingCount[0].num = 0;
    //       this.defectingCount[1].num = 0;
    //       this.defectingCount[2].num = 0;
    //       this.$message({
    //         type: "error",
    //         message: res.msg
    //       });
    //     }
    //   });
    // },
    // 树状重置AI
    async resetTreeAI() {
      if (this.loading) {
        this.$message({
          type: "warning",
          message: "正在操作，请稍后"
        });
        return false;
      }
      let photoIds = await this.getTreePhotoId("id");
      if (!photoIds.length) {
        return false;
      }
      this.resetAI(photoIds);
    },
    // 重置AI
    async resetAI(photoIds) {
      let _this = this;
      this.$confirm(("确定要重置吗?", "重置后已识别的结果将会消失"), {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        customClass: "aiConfirm"
      }).then(() => {
        _this
          .$post("/missionPhoto/resetPhotoRecord", {
            photoIds,
            recordType: 0
          })
          .then(res => {
            if (res.code === 20000) {
              _this.$message({
                type: "success",
                message: "重置成功"
              });
              this.refreshList();
            } else {
              _this.$message({
                type: "error",
                message: res.msg
              });
            }
          });
      });
    },
    // 在没有获取第二第三层之前勾选第一层的情况下，先获取第二三层的数据
    async getCheckedData() {
      let selectedList = [...this.$refs.analyseTree.selectedTreeList];
      let tagList = [...this.tagList];
      const allQuery = [];
      this.$refs.analyseTree.$refs.patrolDotTree
        .getCheckedNodes()
        .forEach((item, index) => {
          if (item.firstLevel && !item.getMore) {
            this.loading = true;
            const oneQuery = this.$refs.analyseTree.getTagChildrenList(item.id);
            allQuery.push(oneQuery);
          }
        });
      // 等待所有接口返回
      await Promise.all(allQuery).then(res => {
        res.forEach(resItem => {
          if (resItem.length) {
            resItem.forEach(item => {
              if (item.children && item.children.length) {
                selectedList = selectedList.concat(item.children);
              } else if (!item.children.length && item.photoInfo) {
                selectedList = selectedList.concat(item);
              }
            });
          }
          tagList.forEach(tagItem => {
            if (tagItem.id === Number(resItem[0].id.split("_")[0])) {
              tagItem.children = resItem;
              tagItem.getMore = true; // 是否已经请求过
            }
          });
        });
        this.tagList = tagList;
        this.$refs.analyseTree.checkedKeys = this.$refs.analyseTree.defaultSelectedTreeList.map(
          item => {
            return item.id;
          }
        );
        this.loading = false;
      });
      return selectedList;
    },
    // 获取最底层的数据
    getDeepestLevel(list, deepArr, every) {
      list.forEach(item => {
        every === 1 && deepArr.push(item);
        if (item.children && item.children.length) {
          item.children && this.getDeepestLevel(item.children, deepArr, every);
        } else {
          every !== 1 && deepArr.push(item);
        }
      });
    },
    // 获取最底层id字符串
    async getTreePhotoId(type) {
      let havchooseList = [];
      // 在没有获取第二第三层之前勾选第一层的情况下，先获取第二三层的数据
      let checkList = await this.getCheckedData();
      this.getDeepestLevel(checkList, havchooseList);
      // 去重
      const res = new Map();
      havchooseList = havchooseList.filter(
        list => !res.has(list.id) && res.set(list.id, 1)
      );
      if (!havchooseList.length) {
        this.$message({
          type: "warning",
          message: `请先选择项`
        });
        return false;
      }
      let photoList = [];
      let totalNum = 0;
      for (let i = 0; i < havchooseList.length; i++) {
        let curP = havchooseList[i];
        photoList = photoList.concat(await this.getMonthList(curP, 1));
        totalNum++;
        if (totalNum === havchooseList.length) {
          if (photoList.length) {
            if (type === "id") {
              return photoList.map(item => {
                return item.id;
              });
            } else {
              return photoList;
            }
          } else {
            this.$message({
              type: "warning",
              message: "已选的项下没有照片"
            });
            return;
          }
        }
      }
    },
    async changeAIType() {
      if (this.loading) {
        this.$message({
          type: "warning",
          message: "正在操作，请稍后"
        });
        return false;
      }

      let postList = await this.getTreePhotoId();
      if (!postList.length) {
        return false;
      }
      let timeStamp = new Date().getTime(); // 当前识别的时间戳
      let AINum = 0;
      let list = this.AIRecordList;
      list.unshift({
        createdTime: timeStamp, // 创建识别时间
        totalNum: postList.length, // 识别个数
        type: 0, // 类型
        progress: 0, // 进度
        finishNum: 0 // 已完成的个数
      });
      sessionStorage.setItem("defectingAIList", JSON.stringify(list));
      postList.forEach((item, index) => {
        this.$post("stationIdentifyRecord/defectAiRecognition", {
          photoId: item.photoId,
          key: timeStamp, // 只用来作为中断请求时的key值作用，后端不需要该值
          defectModelType: this.typeId,
          tagId: item.tagId
        }).then(res => {
          if (res.code == 20000) {
            this.searchText = "";
            this.updatedAIList(timeStamp);
            let refrashPostList = {
              status: res.param.aiListRespDto.list[0].status,
              defectContent: res.param.aiListRespDto.list[0].defectContent,
              photoId: res.param.aiListRespDto.list[0].photoId,
              timeStamp: timeStamp
            };
            this.$emit("changePhoto", refrashPostList, true);
            AINum++;
            if (AINum == postList.length) {
              // 如果识别完就重新刷新
              this.refreshList();
            }
          } else {
            this.searchText = "";
            this.updatedAIList(timeStamp);
            let refrashPostList = {
              status: -1, // 识别失败时传 -1
              defectContent: "",
              photoId: postList[index].photoId,
              timeStamp: timeStamp,
              fail: true
            };
            this.$emit("changePhoto", refrashPostList, true);
            AINum++;
            if (AINum == postList.length) {
              // 如果识别完就重新刷新
              this.refreshList();
            }
          }
        });
      });
      this.$emit("changePhoto", postList);
      this.$emit("showAIIdentifier", "defecting", timeStamp);
    },
    filterNode(value, data) {
      if (!value) return true;
      return data.name.indexOf(value) !== -1;
    },
    // 改变刷选
    changeSelect(type) {
      this.$nextTick(() => {
        this.refreshList();
      });
    },
    changeSearchShow() {
      this.searchShow = !this.searchShow;
    },
    changeImg(id) {
      this.changeImgs = id;
    },
    // 取消选择
    cancelChoose() {
      this.photoCheckedList = [];
    },
    // 删除照片
    deletePhoto(photoIds) {
      this.$confirm("此操作将会永久删除该项下的照片，是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.$post("/missionPhoto/result/deleteMissionPhoto", {
          photoIds
        })
          .then(res => {
            if (res.code === 20000) {
              this.$message.success("删除成功");
              this.refreshList();
            } else {
              this.$message({
                type: "error",
                message: res.msg
              });
            }
          })
          .catch(err => {
            console.log(err);
          });
      });
    },
    // 批量删除部件照片
    async deletePartsPic() {
      let photoIdList = await this.getTreePhotoId("id");
      if (photoIdList.length) {
        this.deletePhoto(photoIdList);
      }
    },
    // 刷新列表
    async refreshList() {
      // 右边有显示图片则更新状态
      if (this.photoList.length) {
        // 点击到最后一层
        if (this.$refs.analyseTree.photoIdActive !== -1) {
          this.currentDateData.children.forEach((mItem, mIndex) => {
            this.photoList.forEach((item, index) => {
              if (item.id === mItem.id) {
                let node = {
                  parent: {
                    data: { ...this.currentDateData }
                  },
                  data: {
                    id: item.id,
                    tagId: item.tagId,
                    photoName: item.name
                  }
                };
                this.clickNode("deepest", node);
              }
            });
          });
        }
      }
      await this.$refs.analyseTree.getTagList();
      let list = [...this.tagList];
      if (this.$refs.analyseTree.expandedItemList.length) {
        list.forEach(item => {
          this.$refs.analyseTree.expandedItemList.forEach(async exItem => {
            if (exItem.firstLevel && exItem.id === item.id) {
              this.loading = true; // 是否正在请求
              item.children = await this.$refs.analyseTree.getTagChildrenList(
                item.id
              );
              item.getMore = true; // 是否已经请求过
              this.tagList = list;
              this.loading = false; // 是否正在请求
              this.$refs.analyseTree.expandedKeys = this.$refs.analyseTree.expandedItemList.map(
                item => {
                  return item.id;
                }
              );
            }
          });
        });
      }
    },
    // 解决问题
    cancelQuestion() {
      if (this.loading) {
        this.$message({
          type: "warning",
          message: "正在操作，请稍后"
        });
        return false;
      }
      let problemList = this.photoCheckedList.filter(item => {
        return item.status === 2;
      });
      if (!problemList || !problemList.length) {
        this.$message({
          type: "warning",
          message: "请选择有问题的照片"
        });
        return false;
      }
      this.$confirm("确定对这些照片进行问题解决吗", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.$post("/missionPhoto/result/updatePhotoDefectStatus", {
          photoIds: problemList.map(item => item.id)
        }).then(res => {
          if (res.code === 20000) {
            this.$message({
              type: "success",
              message: "问题解决成功"
            });
            this.refreshList();
            this.cancelChoose();
          } else {
            this.$message({
              type: "warning",
              message: res.msg
            });
          }
        });
      });
    },
    async clickNode(type, node) {
      this.$emit("update:showMark", false);
      this.showSet = false;
      switch (type) {
        case "deepest":
          this.currentDateData = node.parent.data;
          this.currentTreePhoto = node.data.photoInfo;
          this.photoList = await this.getMonthList(node.data);
          this.cancelChoose();
          this.$refs.analyseTree.$refs.patrolDotTree.setCheckedKeys([]);
          this.$refs.analyseTree.defaultSelectedTreeList = [];
          this.$refs.analyseTree.selectedTreeList = [];
          break;
      }
    },
    /** 获取右边图片数据
     * nodeData: 点击本身的数据
     */
    async getMonthList(nodeData, all) {
      let params = {};
      if (this.dropMenuMode === "设备台账") {
        params = {
          tagIds: [Number(nodeData.id.split("_")[0])],
          names: [nodeData.photoInfo.photoName],
          page: all ? 1 : this.pagination.current,
          limit: all ? 99999 : this.pagination.pageSize
        };
      } else {
        params = {
          tagIds: [nodeData.tagId],
          missionRecordsId: [nodeData.missionRecordsId]
        };
      }
      let res = await this.$post("missionPhoto/defect/month/list", {
        ...params,
        defectStatus:
          this.treeParamsObj.activeStatus === -1
            ? undefined
            : this.treeParamsObj.activeStatus,
        startTime: this.treeParamsObj.startTime,
        endTime: this.treeParamsObj.endTime
      });
      if (res.code == 20000) {
        if (this.dropMenuMode === "设备台账") {
          if (!all) {
            this.pagination.totalCount = res.param.page.totalCount;
            this.pagination.totalPage = res.param.page.totalPage;
          }
          this.currentShowPhoto = res.param.page.list[0] || {};
          return res.param.page.list || [];
        } else {
          return res.param.list || [];
        }
      } else {
        this.$message({
          type: "warning",
          message: `${res.msg}`
        });
        if (!all && this.dropMenuMode === "设备台账") {
          this.pagination.totalCount = 0;
          this.pagination.totalPage = 0;
        }
        return [];
      }
    },
    // 获取当前最深层的id对应每层的index
    getEveryLevelIndex(list, resArr, nodeData) {
      list.forEach((item, i) => {
        if (!item.children) {
          if (item.id === nodeData.id) {
            return i;
          }
        } else {
          let i = this.getEveryLevelIndex(item.children, resArr, nodeData);
          resArr.push(i);
          return i;
        }
      });
    }
  },
  watch: {
    searchShow(val) {
      // 不显示搜索的时候不刷选
      if (!val) {
        this.$refs.analyseTree.$refs.patrolDotTree &&
          this.$refs.analyseTree.$refs.patrolDotTree.filter();
      }
    },
    tagList(val) {
      if (this.searchShow) {
        this.$nextTick(() => {
          this.$refs.analyseTree.$refs.patrolDotTree.filter(this.searchText);
        });
      }
    },
    refreshAIList() {
      this.getSessionStorageAIList();
    },
    isRefresh(newVal, oldVal) {
      if (newVal) {
        this.refreshList();
      }
    }
  }
};
</script>

<style lang="scss" scoped>
/deep/ .el-loading-mask {
  z-index: 1;
}
.stopModel {
  background: rgba(5, 29, 40, 1);
  margin-top: 36vh !important;
  .el-button {
    background: none;
    margin-right: 0.1rem;
  }
  span {
    @include fontColor("mainColor");
  }
  .stopTop {
    display: flex;
    align-items: center;

    margin-left: 0.3rem;
    margin-bottom: 0.1rem;
    img {
      margin-right: 0.1rem;
    }
    span {
      color: rgba(255, 255, 255, 1);
      letter-spacing: 2px;
    }
  }
  .stopcenter {
    margin-left: 0.6rem;
    span {
      color: rgba(255, 255, 255, 0.6);
    }
  }
}

body {
  color: white;
}
.defecting-container {
  display: flex;
  justify-content: space-between;
  height: 100%;
  position: relative;
  font-size: 0.14rem;
  /deep/ .el-input__inner {
    color: #fff;
    @include borderColor("op6MainColor");
    background-color: transparent;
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
}

.left-list {
  position: relative;
  width: 3.2rem;
  height: 100%;
  @include bgUrl("../../image/", "/left_border.png");
  background-repeat: no-repeat;
  background-size: 100% 100%;
  .defecting-header {
    height: 3.6vh;
    line-height: 3.6vh;
    padding-top: 0.06rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: rgba(255, 255, 255, 0.8);
    font-size: 0.14rem;
    padding-left: 0.16rem;
    box-sizing: border-box;
    .search {
      margin-right: 0.2rem;
      display: flex;
      height: 100%;
      width: 66%;
      align-items: center;
      justify-content: flex-end;
      img {
        cursor: pointer;
      }
      .icon_upload {
        @include fontColor("mainColor");
      }
      .icon {
        font-size: 0.18rem;
        @include fontColor("mainColor");
        margin-left: 0.05rem;
        cursor: pointer;
        &.disabled {
          color: #a1a7a6;
          cursor: not-allowed;
        }
      }
      /deep/.el-input {
        height: 100%;
        margin-right: 0.1rem;
      }
      /deep/.el-input__inner {
        height: 96%;
      }
    }
    .header-icon {
      @include fontColor("mainColor");
      margin-left: 0.05rem;
    }
  }
  .defecting-count {
    display: flex;
    // justify-content: center;
    @include borderSolidBottom(1px, "op2MainColor");
    align-items: center;
    font-size: 0.14rem !important;
    height: 0.88rem;
    .count-box {
      // display: flex;
      display: flex;
      flex-direction: column;
      align-items: center;
      flex: 1;
      div:nth-child(1) {
        font-size: 0.14rem;
        font-family: Microsoft YaHei;
        font-weight: 400;
        line-height: 22px;
        @include fontColor("mainColor");
        opacity: 1;
        margin-bottom: 15%;
      }
      div:nth-child(2) {
        font-size: 0.26rem;
        font-family: Microsoft YaHei;
        font-weight: 400;
        line-height: 22px;
        color: #ffffff;
        opacity: 1;
      }
    }
  }

  .defecting-wrap {
    position: relative;
    height: 100%;
  }
  .defecting-setup {
    height: calc(100% - 1.4rem);
    position: relative;
    box-sizing: border-box;
    .treeList {
      height: calc(100% - 0.7rem);
      @include borderSolidBottom(1px, "op2MainColor");
      box-sizing: border-box;
      position: relative;
    }
    .bottomBtn {
      position: absolute;
      bottom: 0;
      left: 0;
      padding: 0.16rem 2.5%;
      width: 100%;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: space-between;
      .btn {
        flex: 1;
        @include bgUrl("../../image/", "/analyse_btn.png");
        background-repeat: no-repeat;
        @include fontColor("mainColor");
        background-size: 100% 100%;
        width: 1.4rem;
        height: 0.4rem;
        line-height: 0.4rem;
        text-align: center;
        margin: 0 0.1rem;
        cursor: pointer;
        &.btn-disabled {
          cursor: not-allowed;
        }
      }
    }
    // .patrolDot_tree {
    //   // height: calc(100% - .1rem);
    //   height: 100%;
    //   background: none;
    //   overflow: auto;
    //   &::-webkit-scrollbar {
    //     width: 5px;
    //     height: 5px;
    //   }
    //   &::-webkit-scrollbar-thumb {
    //     border-radius: 5px;
    //     @include backgroundColor("op2MainColor");
    //   }
    //   /deep/ .el-tree-node__label {
    //     color: #fff;
    //   }
    //   /deep/ .el-tree-node__content {
    //     height: 100%;
    //     padding-right: 0.2rem;
    //     &:hover {
    //       background: none;
    //     }
    //   }
    //   /deep/ .el-tree-node__expand-icon {
    //     @include fontColor("mainColor");
    //   }
    //   /deep/ .el-checkbox__input.is-checked .el-checkbox__inner,
    //   /deep/ .el-checkbox__input.is-indeterminate .el-checkbox__inner {
    //     @include backgroundColor("mainColor");
    //     @include borderColor("mainColor");
    //     &::after {
    //       border: 1px solid #051b34;
    //       border-left: 0;
    //       border-top: 0;
    //     }
    //     &::before {
    //       background-color: #051b34;
    //     }
    //   }
    //   /deep/ .el-tree-node:focus > .el-tree-node__content {
    //     background: none;
    //   }
    //   /deep/ .is-leaf {
    //     color: transparent;
    //   }
    // }
  }
}
::-webkit-scrollbar {
  display: none;
}
.right-list {
  position: relative;
  width: calc(100% - 3.28rem);
  height: 100%;
  @include bgUrl("../../image/", "/right_border.png");
  background-repeat: no-repeat;
  background-size: 100% 100%;
  .nodata {
    position: absolute;
    left: 50%;
    top: 52.2%;
    transform: translate(-50%, -50%);
  }
  .defecting-header {
    height: 3.6vh;
    line-height: 3.6vh;
    padding-top: 0.06rem;
    display: flex;
    align-items: center;
    color: rgba(255, 255, 255, 0.8);
    font-size: 0.14rem;
    padding-left: 0.16rem;
    box-sizing: border-box;

    .search {
      margin-right: 0.2rem;
      display: flex;
      height: 90%;
      align-items: center;
      img {
        cursor: pointer;
      }
      /deep/.el-input {
        height: 90%;
        margin-right: 0.1rem;
      }
      /deep/.el-input__inner {
        height: 90%;
      }
    }
  }
  .defecting-chose {
    padding: 0.12rem;
    height: 90%;
    overflow-y: auto;
    .photo-scorll {
      // height: 90%;
      overflow-y: scroll;
    }
    .photo-more {
      // margin-bottom: 0.2rem;
      /deep/ .el-button {
        @include fontColor("mainColor");
      }

      .ai-check {
        @include backgroundColor("mainColor");
        color: #051a28 !important;
      }

      .check-all {
        padding: 0.1rem 0;
        /deep/ .el-checkbox__label {
          @include fontColor("mainColor");
        }
      }
    }
    .photo-select {
      width: 100%;
      height: 0.38rem;
      color: white;
      @include backgroundColor("op1MainColor");
      opacity: 1;
      line-height: 0.38rem;
      margin-bottom: 0.2rem;
      padding: 0.07rem 0 0.07rem 0.08rem;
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
    .photo-date {
      font-size: 0.18rem;
      font-family: Microsoft YaHei;
      font-weight: 400;
      margin-bottom: 0.08rem;
      color: rgba(255, 255, 255, 0.6);
    }

    .photo-list {
      display: flex;
      flex-wrap: wrap;
      .photo-pic {
        position: relative;
        display: flex;
        justify-content: center;
        flex-wrap: wrap;
        width: 2.48rem;
        padding-top: 0.04rem;
        margin-right: 0.04rem;
        .img {
          width: 2.4rem;
          height: 1.8rem;
        }
        .txt {
          padding: 0.04rem 0 0.06rem 0;
          font-size: 0.16rem;
          color: #fff;
          display: inline-block;
          width: 100%;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        // }
        .photo-div {
          // margin-top: 0.04rem;
          cursor: pointer;
          box-sizing: border-box;
          position: relative;

          .photo-info {
            position: absolute;
            top: 0.04rem;
            right: 0.04rem;
            display: flex;
            justify-content: center;
            height: 0.24rem;
            width: 0.74rem;
            border-radius: 0.02rem;
            font-size: 0.14rem;
            font-family: Microsoft YaHei;
            font-weight: 400;
            align-items: center;
            color: #ffffff;
            // text-shadow: 0px 0px 4px rgba(0, 0, 0, 0.6);
            background: rgba(0, 0, 0, 0.8);
            /deep/ .el-dropdown-link {
              color: #fff;
              .el-icon-arrow-down {
                @include fontColor("mainColor");
              }
              .green {
                color: #3ac932;
              }
              .red {
                color: #f80000;
              }
            }

            // .green {
            //   @include fontColor("op6MainColor");
            // }
            div:nth-child(2) {
              padding: 0.03rem 0.02rem;
              white-space: nowrap;
              background: rgba(0, 0, 0, 0.8);
              margin-right: 0.1rem;
            }
          }
          .photo-bottom {
            position: absolute;
            bottom: 0.03rem;
            left: 0;
            width: 100%;
            height: 0.32rem;
            display: flex;
            justify-content: center;
            background: rgba(0, 0, 0, 0.6);
            // border: 1px solid #707070;
            div:nth-child(2n) {
              border-right: 1px solid #707070;
              border-left: 1px solid #707070;
            }
            div {
              width: 100%;
              line-height: 0.32rem;
              font-size: 0.14rem;
              text-align: center;
              font-family: Microsoft YaHei;
              font-weight: 400;
              @include fontColor("mainColor");
              cursor: pointer;
            }
          }
        }
        .photo-check {
          position: absolute;
          top: 0.04rem;
          left: 0.04rem;
          z-index: 8;
          cursor: pointer;
        }
        .div-boder {
          @include borderSolid(2px, "mainColor");
        }
        .div-boder::after {
          content: " ";
          position: absolute;
          bottom: 0;
          right: 0;
          display: block;
          height: 0.24rem;
          width: 0.24rem;
          @include bgUrl("../../image/", "/gougou.png");
          background-repeat: no-repeat;
          background-size: 100% 100%;
        }
      }
      .setBgc {
        @include backgroundColor("op1MainColor");
      }
      .photo-text {
        margin-top: 0.1rem;
        color: #fff;
        word-break: break-word;
        margin-bottom: 0.1rem;
        text-overflow: -o-ellipsis-lastline;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        -webkit-box-orient: vertical;
        text-align: center;
      }
    }
    .photo-list:last-child {
      // margin-bottom: 0.2rem;
    }
  }
}
/deep/.patrolDot_tree .el-tree-node__content {
  padding-right: 0.05rem;
}
</style>