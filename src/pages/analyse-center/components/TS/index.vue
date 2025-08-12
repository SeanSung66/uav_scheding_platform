<template>
  <div class="TS-container">
    <div class="left-list">
      <LeftHeader
        :headerType="activeName"
        :searchText="searchText"
        :searchShow="searchShow"
        :isShowAIRecord="isShowAIRecord"
        :loading="loading"
        @handle-command="handleCommand"
        @handle-search-input="value => searchText = value"
        @show-ai-record="showAIRecord"
        @change-search-show="changeSearchShow"
        @delete-tree-photo="deleteTreePhoto"
        @reset-ai="resetTreeAI"
        @download="treeDownload"
        @open-set="openSet"
      />
      <!--  
           @upload-parts-pic="uploadPartsPic"
      -->
      <div
        class="TS-wrap"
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
        <div class="TS-setup">
          <AnalyseTree
            ref="analyseTree"
            :activeName="activeName"
            :dropMenuMode="dropMenuMode"
            :loading.sync="loading"
            :tagList.sync="tagList"
            :treeParamsObj="treeParamsObj"
            :searchText="searchText"
            :typeId="typeId"
            @showPhotoList="isShowPhotoList = true"
            @clickNode="clickNode"
          >
            <!-- @uploadPartsPic="uploadPartsPic" -->
          </AnalyseTree>
          <div class="bottomBtn">
            <div
              class="reset btn"
              @click="exportContent"
              :class="loading ? 'btn-disabled': ''"
            >导出表格</div>
            <div
              class="AI btn"
              @click="beforeAI"
              :class="loading ? 'btn-disabled': ''"
            >AI识别</div>
          </div>
        </div>
      </div>
    </div>
    <template v-if="isShowPhotoList">
      <CenterContent
        v-if="dropMenuMode === '任务列表'"
        ref="rightContent"
        :typeAction="activeName"
        :photoList="photoList"
        :pagination="pagination"
        @change-ai-type="beforeAI"
        @handle-remove-photo-list="deletePhoto"
        @handle-defect-status-command="handleDefectStatusCommand"
        @set-mark="setMark"
        @set-all-mission-defect-status="handleDefectStatusCommand"
        @handleCurrentChange="(page) => {handleCurrentChange(page, currentTreePhoto)}"
      />
      <SingleCenterContent
        v-else
        ref="rightContent"
        :typeAction="activeName"
        :photoList="photoList"
        :currentShowPhoto="currentShowPhoto"
        :currentTreePhoto="currentTreePhoto"
        :pagination="pagination"
        @change-ai-type="beforeAI"
        @handle-defect-status-command="handleDefectStatusCommand"
        @set-mark="setMark"
        @set-all-mission-defect-status="handleDefectStatusCommand"
        @handle-current-change="handleCurrentChange"
        @deletePhoto="deletePhoto"
        @clickTablePhoto="clickTablePhoto"
      />
    </template>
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
      v-if="isShowAIRecord"
      :isShowAIRecord.sync="isShowAIRecord"
      :tabType="typeId"
      :refresh="refreshAIList"
    ></AIRecord>
    <AIType
      :isShowAIType.sync="isShowAIType"
      @submitType="getAIIndentify"
    >
    </AIType>
    <el-dialog
      :visible.sync="isShowMeterRead"
      :modal="false"
      width="30%"
      title="设置"
      class="meterSet"
    >
      <div class="meterReadSet">
        <div class="meterReadSetList">
          <span
            v-for="item in meterReadSetList"
            class="txt"
            :key="item.id"
            :class="meterReadSetValue.id === item.id ? 'active' : ''"
            @click="changeMeterReadSet(item)"
          >
            {{item.meterName}}
          </span>
        </div>
        <div class="meterReadSet_wrap">
          <img v-if="meterReadSetValue" :src="require(`../../image/meterRead/${meterReadSetValue.meterName}.png`)" alt="" class="meterReadImg">
          <div
            v-for="(item,index) in meterReadSetConfigList"
            class="meterReadSet_wrap_item"
            :key="item.name"
          >
            <span class="text">{{item.name}}</span>
            <el-input
              size="small"
              v-model="meterReadSet[item.key]"
              :placeholder="`请输入${item.name}`"
            ></el-input>
          </div>
        </div>
      </div>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="isShowMeterRead = false">关 闭</el-button>
        <el-button
          type="primary"
          @click="saveMeterReadSet"
        >确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
// import UploadDialog from "@/components/dialog/upload";
import AIRecord from "../AIRecord";
import AnalyseTree from "./components/TSTree";
import LeftHeader from "../common/leftHeader";
import CenterContent from "../common/centerContent";
import SingleCenterContent from "../common/singleCenterContent";
import LeftSelect from "../common/leftSelect.vue";
import AIType from "../AIType";
import Moment from "moment";

let TSQueryUrlMap = {
  defecting: {
    // 缺陷标记
    getRightPhotoListUrl: "/missionPhoto/defect/month/list",  // 获取右边照片列表
    deletePhotoUrl: "/missionPhoto/result/deleteMissionPhoto",   // 删除照片
    cancelQuestionUrl: "/missionPhoto/result/updatePhotoDefectStatus",  // 消缺
    getAIIndentifyUrl: "/stationIdentifyRecord/defectAiRecognition",   //  AI识别
    noQuestionUrl: "/missionPhoto/result/updatePhotoDefectStatus",   //  转成无问题
    exportContentUrl: "missionPhoto/result/downloadDefect",   //  导出
  },
  meterReading: {
    // 表计读数
    getRightPhotoListUrl: "/missionPhoto/meter/photo/list",
    deletePhotoUrl: "/missionPhoto/result/deleteMissionPhoto",
    cancelQuestionUrl: "/missionPhoto/result/updatePhotoDefectStatus",
    getAIIndentifyUrl: "/missionPhoto/meter/read",
    noQuestionUrl: "/missionPhoto/result/updatePhotoDefectStatus",
    exportContentUrl: "stationIdentifyRecord/exportMeter",
  },
  thermometry: {
    // 红外测温
    getRightPhotoListUrl: "/stationInfraredRecord/getPhotosByPhotoName",
    deletePhotoUrl: "/missionPhoto/result/deleteMissionPhoto",
    cancelQuestionUrl: "/stationInfraredRecord/updateInfraredState",
    getAIIndentifyUrl: "/stationInfraredRecord/aiRecognition",
    noQuestionUrl: "/stationInfraredRecord/updateInfraredState",
    exportContentUrl: "stationInfraredRecord/exportInfrared",
  }
};
TSQueryUrlMap = {
  ...TSQueryUrlMap,
  pDefecting: TSQueryUrlMap.defecting, // 配网缺陷标记
  sDefecting: TSQueryUrlMap.defecting, // 输电缺陷标记
  pThermometry: TSQueryUrlMap.thermometry, // 配网红外测温
  sThermometry: TSQueryUrlMap.thermometry, // 输电红外测温
}

export default {
  name: "TS",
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
    },
    activeName: {
      type: String,
      default: ""
    }
  },
  components: {
    // UploadDialog,
    AIRecord,
    AnalyseTree,
    LeftHeader,
    CenterContent,
    SingleCenterContent,
    LeftSelect,
    AIType
  },
  data() {
    return {
      dropMenuMode: "设备台账",
      allSelected: false,
      isShowAllChangeDefectStatus: false,
      defectStatusActive: -1,
      photoList: [], // 右边照片列表
      searchText: "",
      // showUpload: false, // 上传弹窗显示
      // uploadUrl: `${this.baseUrl}missionPhoto/meter/upload/photo`, // 上传的URL
      // uploadInfo: {}, // 上传传输对象
      searchShow: false,
      pic: `http://${this.wsBaseUrl}`,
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
      isShowPhotoList: true, // 是否显示右边照片区域
      AIRecordList: [], // AI记录列表
      currentPhoto: {}, // 当前标记的照片
      loading: false, // 树状loading效果
      treeParamsObj: {
        activeStatus: -1, // 刷选状态
        startTime: Moment().subtract('days', 7).format('YYYY-MM-DD'),
        endTime: Moment().format('YYYY-MM-DD')
      },
      photoCheckedList: [], // 选择照片列表
      currentShowPhoto: {}, // 设备列表当前展示的第一张图片
      currentTreePhoto: {}, // 当前树状选中的照片
      pagination: {
        // 表格分页器
        pageSize: 10, // 每页查询条数
        totalCount: 0,
        current: 1,
        totalPage: 0
      },
      isShowAIType: false, // 显示AI算法选择
      thresholdValue: undefined,  // 红外阈值
      isShowMeterRead: false,  // 表计读数设置显示
      meterReadSetList: [],  // 表计阈值设置列表
      meterReadSetConfigList: [],  // 表计阈值详情列表
      meterReadSetValue: undefined,  // 表计阈值value
      meterReadSet: {meterNum: undefined, meterNum1: undefined, temperature: undefined},    // 表计读数设置
    };
  },
  mounted() {
    // this.getStatistics();
    this.getSessionStorageAIList();
    (this.typeId === 2 || this.typeId === 32  || this.typeId === 34) && this.getThermometryValue()
    this.photoCheckedList = []  // 右边已选的照片
    this.photoAllList = []  // 右边所有的照片(没有分页)
  },
  methods: {
    getThermometryValue() {
      this.$get("/stationInfraredRecord/getThreshold").then(({ code, param }) => {
        if (code === 20000) {
          this.thresholdValue = param.value;
        } else {
          this.$message.error("获取红外测温阈值错误！");
        }
      });
    },
    // 改变当前表计读数值
    changeMeterReadSet(item) {
      if(this.meterReadSetValue.id === item.id) {
        return
      }
      this.meterReadSetValue = item
      for(let key in this.meterReadSet) {
        this.meterReadSet[key] = undefined
      }
      this.meterReadSetList.forEach((mItem) => {
        if(mItem.id === item.id) {
          this.meterReadSetConfigList = JSON.parse(mItem.config)
          this.meterReadSetConfigList.forEach(cItem => {
            this.meterReadSet[cItem.key] = mItem[cItem.key] ? mItem[cItem.key] : undefined
          })
        }
      })
    },
    // 保存读数
    saveMeterReadSet() {
      let formData = new FormData()
      for(let key in this.meterReadSet) {
        this.meterReadSet[key] && formData.append(key, this.meterReadSet[key])
      }
      formData.append("id", this.meterReadSetValue.id)
      this.$post("/stationInfraredThreshold/updateData", formData).then((res) => {
        if (res.code === 20000) {
          this.$message({
            type: "success",
            message: "保存成功"
          });
          this.getMeterReadSetList()
        } else {
          this.$message({
            type: "error",
            message: res.msg
          });
        }
      })
    },
    // 设置
    openSet() {
      switch (this.typeId) {
        case 1:
          this.getMeterReadSetList()
          break
        case 2:
          this.handleSetThermonetryMax()
          break
      }
    },
    // 获取表计读数列表
    getMeterReadSetList() {
      this.$get("/stationInfraredThreshold/getList", {
        name: "表计读数"
      }).then((res) => {
        if (res.code === 20000) {
          this.meterReadSetList = res.param.list
          this.isShowMeterRead = true
          if(this.meterReadSetValue && this.meterReadSetValue.id) {
            for(let i = 0;i < res.param.list.length; i++) {
              if(res.param.list[i].id === this.meterReadSetValue.id) {
                this.meterReadSetConfigList = JSON.parse(res.param.list[i].config)
                this.meterReadSetConfigList.forEach(item => {
                  this.meterReadSet[item.key] = res.param.list[i][item.key] ? res.param.list[i][item.key]  : undefined
                })
              }
            }
          } else {
            this.meterReadSetValue = res.param.list[0]
            this.meterReadSetConfigList = JSON.parse(res.param.list[0].config)
            this.meterReadSetConfigList.forEach(item => {
              this.meterReadSet[item.key] = res.param.list[0][item.key] ? res.param.list[0][item.key]  : undefined
            })
          }
        } else {
          this.$message({
            type: "error",
            message: res.msg
          });
        }
      })
    },
    // 设置红外阈值
    handleSetThermonetryMax() {
      this.$prompt("请输入红外测温阈值", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        inputValue: this.thresholdValue,
        inputValidator: value => {
          if (!value) {
            return false;
          }
        },
        inputErrorMessage: "请输入红外测温阈值"
      }).then(async ({ value }) => {
        // 请求阈值设置接口
        const { code } = await this.$get(
          `/stationInfraredRecord/setThreshold?value=${value}`
        );
        if (code === 20000) {
          this.$message.success("设置红外测温阈值成功！");
          this.thresholdValue = value;
          this.refreshList();
        }
      });
    },
    // 点击表格更改当前大图显示
    clickTablePhoto(clickItem) {
      this.currentShowPhoto = clickItem
    },
    handleCommand(command) {
      this.dropMenuMode = command;
      this.isShowPhotoList = false;
    },
    handleDefectStatusCommand(command, photoCheckedList) {
      switch (command) {
        case 0: // 改成未识别(重置)
          this.resetAI(photoCheckedList.map(item => item.id))
          break
        case 1: case 3: // 1:无问题  3:已解决
          this.cancelQuestion(photoCheckedList, command)
          break
      }
    },
    async handleCurrentChange(curPage, treeData) {
      this.pagination.current = curPage;
      this.photoList = await this.getRightPhotoList(treeData);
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
        switch (this.activeName) {
          case "defecting":
            return item.status === 2
            break
          case "meterReading": case "thermometry":
            return item.flag === 2
            break;
        }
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
          `${TSQueryUrlMap[this.activeName].exportContentUrl}?idList=${idString}`;
      }
    },
    // 标记问题
    setMark(item) {
      this.$emit("setMark", item, this.tagList, this.photoAllList);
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
        `missionPhoto/downloadPhoto?photoIds=${idString}&recordType=${this.typeId}`;
    },
    // 获取sessionStorage的AI列表
    getSessionStorageAIList() {
      this.AIRecordList =
        JSON.parse(sessionStorage.getItem(`${this.activeName}AIList`)) || [];
    },
    // 展示识别记录
    showAIRecord() {
      this.isShowAIRecord = true;
    },
    // 上传(上传都在数据中心处理，这里的上传没有用)
    // uploadPartsPic() {
    //   this.uploadInfo = {
    //     type: 0
    //   };
    //   this.showUpload = true;
    // },
    // handleResponse() {
    //   this.uploadInfo = {};
    //   this.refreshList();
    // },
    // // 关闭上传弹框
    // closeUploadDialog(val) {
    //   this.showUpload = val;
    // },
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
      sessionStorage.setItem(
        `${this.activeName}AIList`,
        JSON.stringify(newList)
      );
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
            recordType: this.typeId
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
        return [];
      }
      let photoList = [];
      let totalNum = 0;
      for (let i = 0; i < havchooseList.length; i++) {
        let curP = havchooseList[i];
        let nodeData = this.dropMenuMode === "设备台账" ? curP.photoInfo : curP;
        photoList = photoList.concat(await this.getRightPhotoList(nodeData, 1));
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
    // AI识别前准备工作
    beforeAI(list) {
      this.photoCheckedList = list
      if (this.activeName === "defecting") {
        this.isShowAIType = true;
      } else {
        this.getAIIndentify();
      }
    },
    // AI识别
    async getAIIndentify(AIList) {
      if (this.loading) {
        this.$message({
          type: "warning",
          message: "正在操作，请稍后"
        });
        return false;
      }
      let AIPhotoList = []
      if(this.photoCheckedList.length) {   // 右边选择项
        AIPhotoList = [...this.photoCheckedList]
        this.photoCheckedList = []
      } else {   // 左边树状选择
        AIPhotoList = await this.getTreePhotoId();
      }
      if (!AIPhotoList.length) {
        return false;
      }
      let timeStamp = new Date().getTime(); // 当前识别的时间戳
      let AINum = 0;
      let list = this.AIRecordList;
      list.unshift({
        createdTime: timeStamp, // 创建识别时间
        totalNum: AIPhotoList.length, // 识别个数
        type: 0, // 类型
        progress: 0, // 进度
        finishNum: 0 // 已完成的个数
      });
      sessionStorage.setItem(`${this.activeName}AIList`, JSON.stringify(list));
      let params = {};
      for (let i = 0; i < AIPhotoList.length; i++) {
        let curP = AIPhotoList[i];
        curP.timeStamp = timeStamp;
        switch (this.activeName) {
          case "defecting":
            params = {
              types: AIList.join(","),
              photoId: curP.id,
              defectModelType: this.typeId,
              tagId: curP.tagId
            }
            break;
          case "meterReading":
            params = {
              photoIdList: [curP.id],
              type: 2,  // 2为本地识别（写死）
            };
            break;
          case "thermometry":
            params = {
              photoId: curP.id
            };
            break;
        }
        this.$post(TSQueryUrlMap[this.activeName].getAIIndentifyUrl, {
          ...params,
          key: timeStamp, // 只用来作为中断请求时的key值作用，后端不需要该值
        }).then(res => {
          if (res.code == 20000) {
            this.searchText = "";
            this.updatedAIList(timeStamp);
            let finishAIObj = {};
            if (this.activeName === "defecting") {
              finishAIObj = {
                status: res.param.aiListRespDto.list[0].status,
                defectContent: res.param.aiListRespDto.list[0].defectContent,
                photoId: res.param.aiListRespDto.list[0].photoId,
                timeStamp: curP.timeStamp
              };
            } else {
              finishAIObj = {...curP};
            }
            this.$emit("changePhoto", finishAIObj, true);
            AINum++;
            if (AINum == AIPhotoList.length) {
              // 如果识别完就重新刷新
              this.refreshList();
            }
          } else {
            this.searchText = "";
            this.updatedAIList(timeStamp);
            let finishAIObj = {
              status: -1, // 识别失败时传 -1
              defectContent: "",
              photoId: curP.id,
              timeStamp,
              fail: true
            };
            this.$emit("changePhoto", finishAIObj, true);
            AINum++;
            if (AINum == AIPhotoList.length) {
              // 如果识别完就重新刷新
              this.refreshList();
            }
          }
        });
      }
      this.$emit("changePhoto", AIPhotoList);
      this.$emit("showAIIdentifier", this.activeName, timeStamp);
    },
    // 改变刷选
    changeSelect(type) {
      this.$refs.analyseTree.expandedItemList = []
      this.$nextTick(() => {
        this.refreshList(1);
      });
    },
    changeSearchShow() {
      this.searchShow = !this.searchShow;
    },
    // 取消选择
    cancelChoose() {
      this.$refs.rightContent.cancelChoose()
    },
    // 删除照片
    deletePhoto(photoCheckedList) {
      this.$confirm("此操作将会永久删除该项下的照片，是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        let deletedList = photoCheckedList.map(item => {
          return {
            type: this.typeId,
            tagId: item.tagId,
            photoId: item.id
          }
        })
        this.$post(TSQueryUrlMap[this.activeName].deletePhotoUrl, deletedList).then(res => {
          if (res.code === 20000) {
            this.$message.success("删除成功");
            this.refreshList(1);
          } else {
            this.$message({
              type: "error",
              message: res.msg
            });
          }
        }).catch(err => {
          console.log(err);
        });
      });
    },
    // 批量删除部件照片
    async deleteTreePhoto() {
      let photoList = await this.getTreePhotoId();
      if (photoList.length) {
        this.deletePhoto(photoList);
      }
    },
    // 刷新列表
    async refreshList(needFirst) {
      await this.$refs.analyseTree.getTagList(needFirst);
      /* let list = [...this.tagList];
      let firstHasMissionPhotoIndex = -1  // 第一个有数据的项
      let expandHasChildrenIndex = -1 // 原本展开的列表
      list.forEach((item, index) => {
        firstHasMissionPhotoIndex = firstHasMissionPhotoIndex === -1 && item.hasMissionPhoto ? index : firstHasMissionPhotoIndex
        if(this.$refs.analyseTree.expandedItemList.length) {
          this.$refs.analyseTree.expandedItemList.forEach(async (exItem, exIndex) => {
            if (exItem.firstLevel && exItem.id === item.id && item.hasMissionPhoto) {
              expandHasChildrenIndex = expandHasChildrenIndex === -1 ? exIndex : expandHasChildrenIndex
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
        }
        // if(expandHasChildrenIndex === -1) {
        //   let levelLastSecondList = [];
        //   this.getLevelData([list[firstHasMissionPhotoIndex]], 0, levelLastSecondList, false);
        //   this.clickNode(
        //     { ...levelDeepestList[0] },
        //     {
        //       parent: {
        //         data: {
        //           ...levelLastSecondList[0]
        //         }
        //       },
        //       data: { ...levelDeepestList[0] }
        //     }
        //   )
        // }
      }); */
      
      // 右边有显示图片则更新状态
      if ( this.$refs.analyseTree.photoIdActive !== -1) {
        this.$refs.analyseTree.$refs.patrolDotTree && this.$refs.analyseTree.$refs.patrolDotTree.setCheckedKeys([]);
        this.$refs.analyseTree.defaultSelectedTreeList = [];
        this.$refs.analyseTree.selectedTreeList = [];
        // 点击到最后一层
        this.clickNode("deepest", {
          data:
            this.dropMenuMode === "设备台账"
              ? {
                  photoInfo: this.currentTreePhoto
                }
              : this.currentTreePhoto
        });
      }
    },
    // 解决问题和变无问题
    cancelQuestion(photoCheckedList, command) {
      if (this.loading) {
        this.$message({
          type: "warning",
          message: "正在操作，请稍后"
        });
        return false;
      }
      let problemList = photoCheckedList.filter(item => {
        return this.typeId === 2 ? item.flag === 2 : item.status === 2;
      });
      let typeObj = {
        urlName: command === 3 ? "cancelQuestionUrl" : "noQuestionUrl",
        queryMessage: command === 3 ? "确定对这些照片进行问题解决吗" : "确定对这些有问题的照片改成无问题吗",
        successMessage: command === 3 ? "解决问题成功" : "修改成功",
      }
      if (!problemList || !problemList.length) {
        this.$message({
          type: "warning",
          message: "请选择有问题的照片"
        });
        return false;
      }
      this.$confirm(typeObj.queryMessage, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.$post(TSQueryUrlMap[this.activeName][typeObj.urlName], {
          defectStatus: command,
          photoIds: problemList.map(item => item.id)
        }).then(res => {
          if (res.code === 20000) {
            this.$message({
              type: "success",
              message: typeObj.successMessage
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
    async clickNode(level, node) {
      this.$emit("update:showMark", false);
      switch (level) {
        case "deepest":
          let nodeData =
            this.dropMenuMode === "设备台账" ? node.data.photoInfo : node.data;
          this.currentTreePhoto = nodeData;
          this.photoList = await this.getRightPhotoList(nodeData);
          this.cancelChoose();
          // this.$refs.analyseTree.$refs.patrolDotTree && this.$refs.analyseTree.$refs.patrolDotTree.setCheckedKeys([]);
          // this.$refs.analyseTree.defaultSelectedTreeList = [];
          // this.$refs.analyseTree.selectedTreeList = [];
          this.photoAllList = await this.getRightPhotoList(nodeData, 1)
          break;
      }
    },
    /** 获取右边图片数据
     * nodeData: 点击本身的数据
     */
    async getRightPhotoList(nodeData, all) {
      let params = {};
      if (this.dropMenuMode === "设备台账") {
        params = {
          tagId: Number(nodeData.tagId),
          name: nodeData.photoName,
          limit: all ? 99999 : this.pagination.pageSize,
          type: this.typeId,
        };
      } else {
        params = {
          tagId: nodeData.tagId,
          missionRecordsId: nodeData.missionRecordsId,
          limit: all ? 99999 : 18,
          type: this.typeId
        };
      }
      let res = await this.$get(
        TSQueryUrlMap[this.activeName].getRightPhotoListUrl,
        {
          ...params,
          defectStatus:
            this.treeParamsObj.activeStatus === -1
              ? undefined
              : this.treeParamsObj.activeStatus,
          page: all ? 1 : this.pagination.current,
          startTime: this.treeParamsObj.startTime,
          endTime: this.treeParamsObj.endTime
        }
      );
      if (res.code == 20000) {
        if (!all) {
          this.pagination.totalCount = res.param.page.totalCount;
          this.pagination.totalPage = res.param.page.totalPage;
        }
        if( this.dropMenuMode === "设备台账" && res.param.page.list.length) {
          this.currentShowPhoto = res.param.page.list[0]
        } else {
          this.currentShowPhoto = {};
        }
        this.resetPhotoList(res.param.page.list);
        return this.resetPhotoList(res.param.page.list);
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
    // 重置照片列表数据
    resetPhotoList(list) {
      return list.map(item => {
        return {
          ...item,
          name: item.name ? item.name : item.picName
        };
      });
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
.TS-container {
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
.meterSet {
  /deep/ .el-dialog__body {
    padding: 0 !important;
  }
}
.meterReadSet {
  display: flex;
  justify-items: flex-start;
  .txt {
    display: block;
    color: #fff;
    margin-bottom: 0.04rem;
    cursor: pointer;
    font-size: .14rem;
    padding: 0.04rem 0 0.04rem .16rem;
    &.active {
      @include fontColor("mainColor");
      @include backgroundColor("op1MainColor");
    }
  }
  .text {
    margin-bottom: 0.08rem;
    display: inline-block;
    color: #fff;
    margin-top: 0.08rem;
    &:first-child {
      margin-top: 0;
    }
  }
  .meterReadSetList {
    padding: .2rem 0;
    flex: 1;
    max-height: 3.5rem;
    overflow-y: auto;
  }
  .meterReadSet_wrap {
    padding: .2rem .16rem;
    flex: 1.5;
    @include borderSolidLeft(1px, "op1MainColor");
    .meterReadSet_wrap_item {
      margin-bottom: .16rem;
      /deep/ .el-input__inner {
        border: 1px solid rgba(255,255,255,0.4) !important;
      }
    }
    .meterReadImg {
      width: 100%;
      height: 2rem;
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
  .TS-header {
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
  .TS-count {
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

  .TS-wrap {
    position: relative;
    height: 100%;
  }
  .TS-setup {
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
  .TS-header {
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
  .TS-chose {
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