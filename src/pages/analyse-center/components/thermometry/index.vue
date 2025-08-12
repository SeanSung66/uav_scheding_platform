<template>
  <div class="thermometry">
    <div class="leftList">
      <!-- <div class="listTop">
        <div class="title">
          设备台账
          <i
            class="el-icon-files title-icon"
            title="识别记录"
            v-if="AIRecordList.length"
            @click="showAIRecord"
          ></i>
        </div>
        <div class="searchAndUpload">
          <el-input
            v-model="searchText"
            placeholder
            v-show="searchShow"
          ></el-input>
          <img
            style="margin: 0 0 0 0.1rem"
            :src="require(`../../image/${$store.state.themes}/search.svg`)"
            alt
            @click="searchShow = !searchShow"
          />
          <img
            style="margin: 0 0 0 0.05rem; width: 0.18rem; height: 0.18rem"
            :src="require(`../../image/${$store.state.themes}/set.svg`)"
            alt
            @click="handleSetThermonetryMax"
          />
          <img
            :src="require(`../../image/${$store.state.themes}/upload.svg`)"
            @click="uploadPartsPic"
            style="margin-left: 5px"
          />
          <i
            class="el-icon-download icon"
            :style="{ marginRight: '0rem' }"
            @click="downloadOrDelete('download')"
          ></i>
          <i
            class="el-icon-delete icon"
            :style="{ marginRight: '0rem' }"
            @click="downloadOrDelete('delete')"
          ></i>
          <i
            class="el-icon-magic-stick icon"
            @click="resetAI"
            title="重置"
            :class="loading ? 'disabled' : ''"
          ></i>
        </div>
      </div> -->

      <LeftHeader
        headerType="thermometry"
        :searchText="searchText"
        :searchShow="searchShow"
        :isShowAIRecord="isShowAIRecord"
        :loading="loading"
        @handle-command="handleCommand"
        @handle-search-input="value => searchText = value"
        @show-ai-record="showAIRecord"
        @change-search-show="searchShow = !searchShow"
        @open-set="handleSetThermonetryMax"
        @delete-tree-photo="downloadOrDelete('delete')"
        @upload-parts-pic="uploadPartsPic"
        @reset-ai="resetAI"
      />
      <!-- @download="downloadOrDelete('download')" -->
      <div
        class="listBottom"
        v-show="tagList.length"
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
        <AnalyseTree
          ref="analyseTree"
          activeName="thermometry"
          :dropMenuMode="dropMenuMode"
          :uploadId="uploadInfo.tagId"
          :loading.sync="loading"
          :tagList.sync="tagList"
          :searchText="searchText"
          :treeParamsObj="treeParamsObj"
          :typeId="typeId"
          @uploadPartsPic="uploadPartsPic"
          @clickNode="clickNode"
        >
        </AnalyseTree>
        <div class="bottomBtn">
          <div
            class="reset btn"
            :class="loading ? 'btn-disabled' : ''"
            @click="exportContent"
          >
            导出表格
          </div>
          <div
            class="AI btn"
            :class="loading ? 'btn-disabled' : ''"
            @click="AIIndentify('parts')"
          >
            AI识别
          </div>
        </div>
      </div>
    </div>
    <!-- <CenterContent
      v-if="dropMenuMode === '任务列表'"
      typeAction="thermometry"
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
      :photoList="photoList"
      :currentShowPhoto="currentShowPhoto"
      :currentTreePhoto="currentTreePhoto"
      :pagination="pagination"
      @change-ai-type="changeAIType"
      @handle-defect-status-command="handleDefectStatusCommand"
      @set-mark="setMark"
      @set-all-mission-defect-status="setAllMissionDefectStatus"
      @handle-current-change="handleCurrentChange"
    /> -->

    <div class="picList">
      <div class="picTitle">照片</div>
      <div
        class="partsPic"
        v-show="
          !isShowThermometryMark &&
          JSON.stringify(currentShowPhoto) !== '{}' &&
          JSON.stringify(currentTreePhoto) !== '{}'
        "
      >
        <div class="partsContent">
          <div class="picContent">
            <div class="imgWrap">
              <div class="img">
                <div class="img_title">
                  <span class="name">{{
                    currentShowPhoto.name && currentShowPhoto.name.split(".")[0]
                  }}</span>
                  <span class="date">{{ currentShowPhoto.createTime }}</span>
                </div>
                <img
                  v-if="showFunPic"
                  :src="pic + currentShowPhoto.sunUrl"
                  @click="showBigImg(currentShowPhoto.sunUrl)"
                />
                <img
                  v-else
                  :src="pic + (currentShowPhoto.recordUrl || currentShowPhoto.thumbnailUrl)"
                  @click="showBigImg(currentShowPhoto.recordUrl || currentShowPhoto.thumbnailUrl)"
                />
                <div class="temperature">
                  <div class="name">数值</div>
                  <div v-if="currentShowPhoto.maxTemperature">
                    max {{ currentShowPhoto.maxTemperature.toFixed(1) }}℃
                  </div>
                  <div v-if="!currentShowPhoto.maxTemperature">max 无</div>
                  <div v-if="currentShowPhoto.minTemperature">
                    min {{ currentShowPhoto.minTemperature.toFixed(1) }}℃
                  </div>
                  <div v-if="!currentShowPhoto.minTemperature">min 无</div>
                  <div v-if="currentShowPhoto.avgTemperature">
                    avg {{ currentShowPhoto.avgTemperature.toFixed(1) }}℃
                  </div>
                  <div v-if="!currentShowPhoto.avgTemperature">avg 无</div>
                </div>
                <div
                  class="photoMark"
                  @click="setMark"
                >标记</div>
              </div>
            </div>
            <div
              class="readingChange"
              :class="{readingBottom:picChangeSize}"
              v-if="!echatsChangeSize"
            >
              <div class="tag">
                <span class="tag_txt">读数变化</span>
                <img
                  :src="require('../../image/'+$store.state.themes+'/toSmall.svg')"
                  @click="changeBigAndSmall('echarts')"
                  alt=""
                >
              </div>
              <div class="changeTime">
                <el-date-picker
                  v-model="partsTime"
                  type="daterange"
                  @change="changeTime"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="yyyy-MM-dd"
                  style="width:70%"
                ></el-date-picker>
                <div class="AMark">
                  <div class="mark">
                    <div class="heng red"></div>
                    <div class="yuan red"></div>
                  </div>
                  <span>max</span>
                </div>
                <div class="AMark">
                  <div class="mark">
                    <div class="heng yellow"></div>
                    <div class="yuan yellow"></div>
                  </div>
                  <span>min</span>
                </div>
                <div class="AMark">
                  <div class="mark">
                    <div class="heng blue"></div>
                    <div class="yuan blue"></div>
                  </div>
                  <span>avg</span>
                </div>
              </div>
              <div class="echartsBox">
                <div
                  v-if="showEchart"
                  id="changeCurveEchart1"
                  style="height: 90%; width: 100%"
                ></div>
              </div>
              <div class="echartsDate">
                <span>{{ getEchartsDate(0) }}</span>
                <span>{{ getEchartsDate(1) }}</span>
              </div>
            </div>
            <div
              class="readingChange readingChangeSmall"
              :class="{readingBottom:picChangeSize}"
              v-if="echatsChangeSize"
              @click="changeBigAndSmall('echarts')"
            >
              <img
                :src="require('../../image/'+$store.state.themes+'/reading.svg')"
                alt=""
              >
              <p>读数变化</p>
            </div>
            <div
              class="picChange"
              v-if="!picChangeSize"
            >
              <img
                class="bigger"
                :src="require('../../image/'+$store.state.themes+'/toBigger.svg')"
                alt=""
                @click="showFunPic = !showFunPic"
              >
              <img
                class="noFull"
                :src="require('../../image/'+$store.state.themes+'/toSmall.svg')"
                alt=""
                @click="changeBigAndSmall('pic')"
              >
              <img
                style="width: 100%;height:100%"
                v-if="!showFunPic"
                :src="pic + currentShowPhoto.sunUrl"
                @click="showBigImg(currentShowPhoto.sunUrl)"
              />
              <img
                style="width: 100%;height:100%"
                v-else
                :src="pic + (currentShowPhoto.recordUrl || currentShowPhoto.thumbnailUrl)"
                @click="showBigImg(currentShowPhoto.recordUrl || currentShowPhoto.thumbnailUrl)"
              />
            </div>
            <div
              class="picChange picChangeSmall"
              v-if="picChangeSize"
              @click="changeBigAndSmall('pic')"
            >
              <img
                class="picImg"
                :src="require(`../../image/${$store.state.themes}/funPic.svg`)"
                alt=""
                v-if="!showFunPic"
              >
              <p v-if="!showFunPic">可见光</p>
              <img
                class="picImg"
                :src="require(`../../image/${$store.state.themes}/hotPic.svg`)"
                alt=""
                v-if="showFunPic"
              >
              <p v-if="showFunPic">热红外</p>
            </div>
          </div>
          <div
            class="picListContent"
            :class="{ showTableList: tableIsFold }"
          >
            <div
              class="foldOrUnfold"
              :class="{ unfold: tableIsFold }"
              @click="tableIsFold = !tableIsFold"
            >
              <span v-if="!tableIsFold">收</span>
              <span v-if="!tableIsFold">起</span>
              <span v-if="tableIsFold">展</span>
              <span v-if="tableIsFold">开</span>
            </div>
            <div class="tableTitle">列表</div>
            <div class="btnWrap">
              <div
                class="Aibtn"
                @click="AIIndentify('photo')"
              >AI识别</div>
              <div
                class="Aibtn delete"
                @click="deletePhotos()"
              >批量删除</div>
              <span class="txt"></span>
            </div>
            <div
              class="chooseItem"
              v-show="selectedPhotoList.length"
            >
              <span class="chooseNum">已选 {{ selectedPhotoList.length }} 张照片</span>
              <span
                class="cancelChoose"
                @click="cancelChoose"
              >取消选择</span>
            </div>

            <el-table
              :data="photoList"
              ref="multipleTable"
              border
              :row-key="
                (row) => {
                  return row.id;
                }
              "
              style="width: 100%"
              :height="
                selectedPhotoList.length
                  ? 'calc(100% - 2.1rem)'
                  : 'calc(100% - 1.65rem)'
              "
              @row-click="clickTable"
              @selection-change="selectedPhoto"
              highlight-current-row
            >
              <el-table-column
                :reserve-selection="true"
                type="selection"
              ></el-table-column>
              <el-table-column label="照片">
                <template slot-scope="scope">
                  <img
                    :src="pic + scope.row.thumbnailUrl"
                    class="imgLook"
                  />
                </template>
              </el-table-column>
              <el-table-column
                prop="createTime"
                label="时间"
              ></el-table-column>
              <el-table-column label="数值">
                <template slot-scope="scope">
                  <div v-if="scope.row.maxTemperature">
                    max {{ scope.row.maxTemperature.toFixed(1) }}℃
                  </div>
                  <div v-if="!scope.row.maxTemperature">max 无</div>
                  <div v-if="scope.row.minTemperature">
                    min {{ scope.row.minTemperature.toFixed(1) }}℃
                  </div>
                  <div v-if="!scope.row.minTemperature">min 无</div>
                  <div v-if="scope.row.avgTemperature">
                    avg {{ scope.row.avgTemperature.toFixed(1) }}℃
                  </div>
                  <div v-if="!scope.row.avgTemperature">avg 无</div>
                </template>
              </el-table-column>
            </el-table>
            <Page
              class="pageChange"
              v-if="photoList.length"
              :totolPage="pagination.totalPage"
              :totalCount="pagination.total"
              @handleChange="handleCurrentChange"
            ></Page>
          </div>
        </div>
      </div>
      <div
        class="partsPicTop"
        v-show="
          !isShowThermometryMark &&
          JSON.stringify(currentShowPhoto) === '{}' &&
          JSON.stringify(currentTreePhoto) === '{}'
        "
      >
        <img
          class="nodata"
          :src="require('../../image/'+$store.state.themes+'/nodata2.png')"
          alt
        />
      </div>
    </div> -->

    <!-- 红外测温上传弹框 -->
    <UploadDialog
      showSelectTitle="请选择标签"
      showSelectTask="请选择任务"
      :visible="showUpload"
      :uploadUrl="uploadUrl"
      :uploadInfo="uploadInfo"
      :list="tagList"
      :taskList="taskList"
      @response="handleResponse"
      @close="closeUploadDialog"
      @handle-selected-tag-id="handleSelectedTagId"
    >
      <span slot="dialog-title">图片上传</span>
    </UploadDialog>
    <AIRecord
      :isShowAIRecord.sync="isShowAIRecord"
      :tabType="2"
      :refresh="refresh"
      v-if="isShowAIRecord"
    ></AIRecord>

    <ThermometryMaxList
      v-show="isShowThermometryMaxList"
      @hide-thermometry-max-list="hideThermometryMaxList"
    />
    <!-- 查看图片 -->
    <div
      id="images"
      v-viewer
      v-show="false"
    >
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
import Echarts from "echarts";
import Page from "../../../../components/page";
import UploadDialog from "@/components/dialog/upload";
import AIRecord from "../AIRecord";
import ThermometryMaxList from "./thermometryMaxList";
import AnalyseTree from "../analyseTree";
import LeftHeader from "../common/leftHeader";
import CenterContent from "../common/CenterContent";
import LeftSelect from "../common/leftSelect.vue";

export default {
  props: {
    typeId: {
      type: Number,
      default: -1
    },
    isRefresh: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      isShowThermometryMaxList: false,
      isShowThermometryMark: false,
      hoverModel: false,
      searchText: "", // 查询的关键字
      searchShow: false, // 显示隐藏
      showEchart: true, // 组件切换刷新echart
      partsTime: null, // 时间查询
      startTime: "", // 开始时间
      endTime: "", // 结束时间
      tagList: [], // 设备列表
      selectedPhotoList: [], // 选中的照片列表
      currentTreePhoto: {}, // 当前选中的部件
      currentShowPhoto: {}, // 当前选中的表格数据
      changeCurve: null, // 温度变化曲线echar
      curveTime: [], // 曲线时间
      curveMax: [], // max
      curveMin: [], // min
      curveAvg: [], // avg
      photoList: [], // 表格数据
      showUpload: false, // 上传弹窗显示
      uploadUrl: `${this.baseUrl}stationInfraredRecord/importPic`, // 上传的URL
      uploadInfo: {}, // 上传传输对象
      pagination: {
        // 分页器
        pageSize: 10, // 每页查询条数
        total: 10,
        current: 1,
        totalPage: 1
      },
      AIObj: {
        photoIds: [],
        tagPhotoNames: []
      },
      AINum: 0, // 已经识别的AI数量
      missionPhotoList: [], // 批量AI识别的数组
      AIType: "",
      nodeNum: 0,
      isShowAIRecord: false, // 识别记录v-model
      refresh: false, // 用于更新ai记录列表
      AIRecordList: [], // AI记录列表
      thresholdValue: "", // 红外测温阈值
      loading: false, // 树状loading效果
      tableIsFold: true, // 表格隐藏与显示
      showFunPic: false, // 热红外照片和可见光切换
      picChangeSize: false, // 左下角框框最小化
      echatsChangeSize: false, // echats最小化
      showBigImgList: [], // 放大的照片列表
      taskList: [], // 任务列表
      pic: `http://${this.wsBaseUrl}`,
      treeParamsObj: {
        activeStatus: -1, // 刷选状态
        startTime: undefined,
        endTime: undefined
      },
      dropMenuMode: "设备台账"
    };
  },
  watch: {
    typeId(val) {
      if (val == 2) {
        this.showEchart = true;
        this.$nextTick(() => {
          this.changeCurve = Echarts.init(
            document.getElementById("changeCurveEchart1")
          );
          this.drawChangeCurve();
          this.init();
        });
      } else {
        this.showEchart = false;
        window.removeEventListener("resize", this.init, 20);
      }
    },
    searchText(val) {
      this.$refs.analyseTree.$refs.patrolDotTree.filter(val);
    },
    async AINum() {
      if (
        this.AIType == "parts" &&
        this.AINum == this.missionPhotoList.length
      ) {
        this.$refs.analyseTree.expandedKeys = this.$refs.analyseTree.defaultExpandedKeys;
        this.$refs.analyseTree.getTagList();
        this.photoList = await this.getRightPhotoList(this.currentTreePhoto);
        this.dropMenuMode === "设备台账" && this.changeTime();
      } else if (
        this.AIType == "photo" &&
        this.AINum == this.selectedPhotoList.length
      ) {
        this.$refs.analyseTree.expandedKeys = this.$refs.analyseTree.defaultExpandedKeys;
        this.$refs.analyseTree.getTagList();
        this.photoList = await this.getRightPhotoList(this.currentTreePhoto);
        this.dropMenuMode === "设备台账" && this.changeTime();
      }
    },
    nodeNum(val) {
      if (val == this.tagList.length) {
        this.nodeNum = 0;
        this.$nextTick(() => {
          // this.$refs.analyseTree.$refs.patrolDotTree.filter(this.searchText);
          this.$nextTick(() => {
            this.$refs.analyseTree.$refs.patrolDotTree.filter(this.searchText);
          });
        });

        // this.$forceUpdate()
      }
    },
    refresh() {
      this.AIRecordList();
    },
    async isRefresh(newVal, oldVal) {
      if (newVal) {
        this.$refs.analyseTree.getTagList();
        this.photoList = await this.getRightPhotoList(this.currentTreePhoto);
        this.dropMenuMode === "设备台账" && this.changeTime();
      }
    },
    async currentTreePhoto() {
      this.pagination.current = 1;
      this.cancelChoose();
      this.photoList = await this.getRightPhotoList(this.currentTreePhoto);
      if (this.dropMenuMode === "设备台账") {
        this.changeTime();
      }
    }
  },
  mounted() {
    this.$get("/stationInfraredRecord/getThreshold").then(({ code, param }) => {
      if (code === 20000) {
        this.thresholdValue = param.value;
      } else {
        this.$message.error("获取红外测温阈值错误！");
      }
    });
    this.getSessionStorageAIList();
  },
  methods: {
    handleCommand(command) {
      this.dropMenuMode = command;
    },
    // 刷新列表
    async refreshList() {
      this.photoList = await this.getRightPhotoList(this.currentTreePhoto);
      this.$refs.analyseTree.getTagList();
      this.changeTime();
    },
    // 改变刷选
    changeSelect(type) {
      this.$nextTick(() => {
        this.refreshList();
      });
    },
    async handleSelectedTagId(tagId) {
      const { code, param, msg } = await this.$get(
        `/dataCenter/getTask?name=&tagId=${tagId}&dataType=0&page=1&limit=999`
      );
      if (code === 20000) {
        this.taskList = param.page.records;
      } else {
        this.$message.error(msg);
      }
    },
    showBigImg(url) {
      this.showBigImgList = [this.pic + url];
      const viewer = this.$el.querySelector("#images").$viewer;
      viewer.show();
    },
    changeBigAndSmall(value) {
      if (value == "pic") {
        this.picChangeSize = !this.picChangeSize;
      } else {
        this.echatsChangeSize = !this.echatsChangeSize;
        if (!this.echatsChangeSize) {
          this.$nextTick(() => {
            this.changeCurve = Echarts.init(
              document.getElementById("changeCurveEchart1")
            );
            this.drawChangeCurve();
            this.init();
          });
        }
      }
    },
    // 获取echarts日期
    getEchartsDate(value) {
      if (value == 0 && this.curveTime[0]) {
        let time = this.curveTime[0].split("-");
        return `${time[1]}${time[2]}`;
      }
      if (value == 1 && this.curveTime[this.curveTime.length - 1]) {
        let time = this.curveTime[this.curveTime.length - 1].split("-");
        return `${time[1]}${time[2]}`;
      }
      return "";
    },
    setMark(item) {
      this.$emit(
        "setMark",
        this.currentShowPhoto,
        this.tagList,
        this.photoList
      );
    },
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
    handleShowThermonetryMaxList() {
      this.isShowThermometryMaxList = !this.isShowThermometryMaxList;
    },
    hideThermometryMaxList() {
      this.isShowThermometryMaxList = false;
    },
    // 下载和删除部件照片
    async downloadOrDelete(value) {
      await this.getDeviceArr();
      // 选择部件识别
      let goAI = false;
      this.AIObj.tagPhotoNames.some((item, index) => {
        if (this.AIObj.tagPhotoNames[index].photoNames.length) {
          goAI = true;
          return true;
        }
      });
      if (!goAI) {
        this.$message.warning("请先选择部件");
        return;
      }
      let res = await this.$post("/stationInfraredRecord/getAiRecognitionPic", {
        tagPhotoNames: this.AIObj.tagPhotoNames
      });
      if (res.code == 20000) {
        if (res.param.missionPhoto.length) {
          let ids = res.param.missionPhoto.map(item => {
            return item.id;
          });
          if (value == "download") {
            let idString = ids.join(",");
            window.location.href =
              this.baseUrl +
              `missionPhoto/downloadPhoto?photoIds=${idString}&recordType=2`;
          } else {
            this.$post("stationInfraredRecord/delPic", ids).then(async res => {
              if (res.code == 20000) {
                this.$message.success("照片删除成功");
                this.pagination.current = 1;
                this.currentShowPhoto = {};
                this.cancelChoose();
                this.refreshList();
              } else {
                this.$message.error(res.msg);
              }
            });
          }
        } else {
          this.$message.error("该部件下暂无照片!");
        }
      }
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
    // 删除照片
    deletePhotos() {
      if (!this.selectedPhotoList.length) {
        this.$message.error("请选择要删除的照片");
        return;
      }
      this.$confirm("确定要删除这些照片吗?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          let deleteList = [];
          this.selectedPhotoList.forEach(item => {
            deleteList.push(item.id);
          });
          this.$post("stationInfraredRecord/delPic", deleteList).then(
            async res => {
              if (res.code == 20000) {
                this.$message.success("照片删除成功");
                this.pagination.current = 1;
                this.currentShowPhoto = {};
                this.photoList = await this.getRightPhotoList(
                  this.currentTreePhoto
                );
                this.cancelChoose();
                this.dropMenuMode === "设备台账" && this.changeTime();
                this.$refs.analyseTree.getTagList();
              } else {
                this.$message.error(res.msg);
              }
            }
          );
        })
        .catch(() => {
          // this.$message({
          //   type: "info",
          //   message: "已取消删除",
          // });
        });
    },
    // 清空选中照片
    cancelChoose() {
      this.$refs.multipleTable.clearSelection();
      this.selectedPhotoList = [];
    },
    // 选中照片
    selectedPhoto(val) {
      this.selectedPhotoList = val;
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
      sessionStorage.setItem("thermometryAIList", JSON.stringify(newList));
    },
    // 上传对应标签的图片
    uploadPartsPic(data) {
      this.showUpload = true;
    },
    // 点击导出
    async exportContent(command) {
      await this.getDeviceArr();
      // 选择部件识别
      let goAI = false;
      this.AIObj.tagPhotoNames.some((item, index) => {
        if (this.AIObj.tagPhotoNames[index].photoNames.length) {
          goAI = true;
          return true;
        }
      });
      if (!goAI) {
        this.$message.error("请先选择部件");
        return;
      }
      let res = await this.$post("/stationInfraredRecord/getAiRecognitionPic", {
        tagPhotoNames: this.AIObj.tagPhotoNames
      });
      if (res.code == 20000) {
        let _this = this;
        if (res.param.missionPhoto.length) {
          let ids = res.param.missionPhoto.map(item => {
            return item.id;
          });
          let idString = ids.join(",");
          window.location.href =
            this.baseUrl +
            `stationInfraredRecord/exportInfrared?idList=${idString}`;
        } else {
          this.$message.error("该部件下暂无照片!");
        }
      }
    },
    // 重置AI识别
    async resetAI() {
      await this.getDeviceArr();
      // 选择部件识别
      let goAI = false;
      this.AIObj.tagPhotoNames.some((item, index) => {
        if (this.AIObj.tagPhotoNames[index].photoNames.length) {
          goAI = true;
          return true;
        }
      });
      if (!goAI) {
        this.$message.error("请先选择要识别的部件");
        return;
      }
      let res = await this.$post("/stationInfraredRecord/getAiRecognitionPic", {
        tagPhotoNames: this.AIObj.tagPhotoNames
      });
      if (res.code == 20000) {
        let _this = this;
        if (res.param.missionPhoto.length) {
          _this
            .$confirm(("确定要重置吗?", "重置后已识别的结果将会消失"), {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning",
              customClass: "aiConfirm"
            })
            .then(() => {
              let ids = res.param.missionPhoto.map(item => {
                return item.id;
              });
              _this
                .$post("/missionPhoto/resetPhotoRecord", {
                  photoIds: ids,
                  recordType: 2
                })
                .then(async res => {
                  if (res.code === 20000) {
                    _this.$message({
                      type: "success",
                      message: "重置成功"
                    });
                    _this.photoList = await this.getRightPhotoList(
                      this.currentTreePhoto
                    );
                    _this.dropMenuMode === "设备台账" && this.changeTime();
                    _this.$refs.analyseTree.getTagList();
                  } else {
                    _this.$message({
                      type: "error",
                      message: res.msg
                    });
                  }
                });
            });
        } else {
          this.$message.error("该部件下暂无照片!");
        }
      }
    },
    // 在没有获取子级之前勾选第一层的情况下，先获取子级的数据
    async getCheckedData() {
      let checkList = [...this.$refs.analyseTree.selectedTreeList];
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
                checkList = checkList.concat(item.children);
              } else if (!item.children.length && item.photoInfo) {
                checkList = checkList.concat(item);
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
      return checkList;
    },
    // 获取最底层的数据
    getDeepestLevel(list, lastArr) {
      list.forEach(item => {
        if (!item.children || !item.children.length) {
          lastArr.push(item);
        } else {
          this.getDeepestLevel(item.children, lastArr);
        }
      });
    },
    // AI识别
    async AIIndentify(value) {
      this.AINum = 0;
      this.AIType = value;
      let timeStamp = new Date().getTime(); // 当前识别的时间戳
      // 选单张照片
      if (value === "photo") {
        if (!this.selectedPhotoList.length) {
          this.$message.error("请先选择要识别的照片");
          return;
        }
        let photoList = [];
        this.selectedPhotoList.forEach(item => {
          photoList.push(item.id);
        });
        let list = this.AIRecordList;
        list.unshift({
          createdTime: timeStamp, // 创建识别时间
          totalNum: this.selectedPhotoList.length, // 识别个数
          type: 2, // 类型
          progress: 0, // 进度
          finishNum: 0 // 已完成的个数
        });
        sessionStorage.setItem("thermometryAIList", JSON.stringify(list));
        this.$emit("changePhoto", {}, true);
        this.$emit("showAIIdentifier", "Thermometry", timeStamp);
        this.$emit("changePhoto", this.selectedPhotoList);
        for (let i = 0; i < this.selectedPhotoList.length; i++) {
          // if (this.selectedPhotoList[i].maxTemperature) {
          //   this.AINum++;
          //   this.$emit("changePhoto", this.selectedPhotoList[i], true);
          // } else {
          this.$get("stationInfraredRecord/aiRecognition", {
            photoId: photoList[i],
            key: timeStamp, // 只用来作为中断请求时的key值作用，后端不需要该值
            defectModelType: this.typeId
          }).then(res1 => {
            // console.log(res1);
            if (res1.code == 20000) {
              this.selectedPhotoList[i].timeStamp = timeStamp;
              this.updatedAIList(timeStamp);
              setTimeout(() => {
                this.$emit("changePhoto", this.selectedPhotoList[i], true);
                this.AINum++;
              }, 500);
            } else {
              this.updatedAIList(timeStamp);
              setTimeout(() => {
                this.selectedPhotoList[i].fail = true;
                this.selectedPhotoList[i].timeStamp = timeStamp;
                this.$emit("changePhoto", this.selectedPhotoList[i], true);
                this.AINum++;
              }, 500);
            }
          });
          // }
        }
      } else {
        // 选择部件识别
        if (this.loading) {
          this.$message({
            type: "warning",
            message: "正在操作，请稍后"
          });
          return false;
        }
        await this.getDeviceArr();
        let res = await this.$post(
          "/stationInfraredRecord/getAiRecognitionPic",
          {
            tagPhotoNames: this.AIObj.tagPhotoNames
          }
        );
        if (res.code == 20000) {
          if (!res.param.missionPhoto.length) {
            this.$message.error("该部件下暂无照片!");
            return;
          }
          this.$emit("changePhoto", {}, true);
          this.$emit("showAIIdentifier", "Thermometry", timeStamp);
          this.$emit("changePhoto", res.param.missionPhoto);
          this.missionPhotoList = res.param.missionPhoto;
          let list = this.AIRecordList;
          list.unshift({
            createdTime: timeStamp, // 创建识别时间
            totalNum: res.param.missionPhoto.length, // 识别个数
            type: 2, // 类型
            progress: 0, // 进度
            finishNum: 0 // 已完成的个数
          });
          sessionStorage.setItem("thermometryAIList", JSON.stringify(list));
          for (let i = 0; i < res.param.missionPhoto.length; i++) {
            if (res.param.missionPhoto[i].maxTemperature) {
              setTimeout(() => {
                this.AINum++;
                res.param.missionPhoto[i].timeStamp = timeStamp;
                this.updatedAIList(timeStamp);
                this.$emit("changePhoto", res.param.missionPhoto[i], true);
              }, 500);
            } else {
              this.$get("stationInfraredRecord/aiRecognition", {
                photoId: res.param.missionPhoto[i].id,
                key: timeStamp, // 只用来作为中断请求时的key值作用，后端不需要该值
                defectModelType: this.typeId
              }).then(res1 => {
                this.updatedAIList(timeStamp);
                res.param.missionPhoto[i].timeStamp = timeStamp;
                this.AINum++;
                if (res1.code == 20000) {
                  this.$emit("changePhoto", res.param.missionPhoto[i], true);
                } else {
                  res.param.missionPhoto[i].fail = true;
                  this.$emit("changePhoto", res.param.missionPhoto[i], true);
                }
              });
            }
          }
        } else {
          this.$message.error(res.msg);
          return;
        }
        // this.AIObj.tagPhotoNames = []
      }
    },
    // 上传的返回值
    async handleResponse(res) {
      if (res.code == 20000) {
        this.pagination.current = 1;
        this.$refs.analyseTree.getTagList();
        this.photoList = await this.getRightPhotoList(this.currentTreePhoto);
      }
    },
    // 关闭上传弹框
    closeUploadDialog(val) {
      this.showUpload = val;
      val ? "" : (this.uploadInfo.tagId = -1);
    },
    // 时间改变
    changeTime() {
      let startTime = this.partsTime
        ? `${this.partsTime[0]} 00:00:00`
        : `${this.dateFnc(-7)} 00:00:00`;
      let endTime = this.partsTime
        ? `${this.partsTime[1]} 23:59:59`
        : `${this.dateFnc(0)} 23:59:59`;
      this.getdiffdate(startTime, endTime);
      // console.log('this.curveTime: ', this.curveTime);
      this.$get("/stationInfraredRecord/getPicByMonth", {
        tagId: this.currentTreePhoto.parentId,
        photoName: this.currentTreePhoto.name,
        startTime,
        endTime
      }).then(res => {
        if (res.code == 20000) {
          this.showEchart = false;
          res.param.avgMonth.forEach(item => {
            this.curveTime.some((item1, index) => {
              if (item.createTime == item1) {
                this.curveAvg[index] = item.avgTemperature
                  ? item.avgTemperature.toFixed(1)
                  : 0;
                return true;
              }
            });
            // this.curveAvg.push(item.avgTemperature);
          });
          res.param.maxMonth.forEach(item => {
            this.curveTime.some((item1, index) => {
              if (item.createTime == item1) {
                this.curveMax[index] = item.maxTemperature
                  ? item.maxTemperature.toFixed(1)
                  : 0;
                return true;
              }
            });
            // this.curveMax.push(item.maxTemperature);
          });
          res.param.minMonth.forEach(item => {
            this.curveTime.some((item1, index) => {
              if (item.createTime == item1) {
                this.curveMin[index] = item.minTemperature
                  ? item.minTemperature.toFixed(1)
                  : 0;
                return true;
              }
            });
            // this.curveMin.push(item.minTemperature);
          });
          // this.showEchart = false
          this.showEchart = true;
          this.$nextTick(() => {
            this.changeCurve = Echarts.init(
              document.getElementById("changeCurveEchart1")
            );
            this.drawChangeCurve();
            this.init();
          });
        } else {
          this.curveMax = [];
          this.curveMin = [];
          this.curveAvg = [];
        }
      });
    },
    // 通过部件ID获取表格数据
    async getRightPhotoList(nodeData, paramsObj = {}) {
      let { turnPage, all } = paramsObj;
      let params = {};
      if (this.dropMenuMode === "设备台账") {
        params = {
          tagId: Number(nodeData.tagId),
          photoName: nodeData.photoName,
          page: this.pagination.current,
          size: this.pagination.pageSize
        };
      } else {
        params = {
          tagId: nodeData.tagId,
          missionRecordsId: nodeData.missionRecordsId
        };
      }
      await this.$get("/stationInfraredRecord/getPhotosByPhotoName", {
        ...params,
        defectStatus:
          this.treeParamsObj.activeStatus === -1
            ? undefined
            : this.treeParamsObj.activeStatus,
        startTime: this.treeParamsObj.startTime,
        endTime: this.treeParamsObj.endTime
      }).then(res => {
        if (res.code == 20000) {
          if (this.dropMenuMode === "设备台账") {
            this.pagination.total = res.param.page.total;
            this.pagination.totalPage = res.param.page.pages;
            let yes = false;
            if (JSON.stringify(this.currentShowPhoto) === "{}") {
              yes = true;
            } else {
              if (!this.currentShowPhoto.maxTemperature) {
                yes = true;
              }
            }
            if (turnPage !== 1 || yes) {
              // 翻页情况不需要切换当前图片
              this.currentShowPhoto = res.param.page.records[0] || {};
              this.$refs.table.setCurrentRow(this.currentShowPhoto, true); // 第一行默认高亮
            }
            return res.param.page.records || [];
          } else {
            return res.param.list || [];
          }
        } else {
          this.pagination.total = 0;
          this.pagination.totalPage = 0;
          this.photoList = [];
          this.currentShowPhoto = {};
        }
      });
    },
    // 点击表格
    clickTable(row, column, cell, event) {
      this.currentShowPhoto = row;
    },
    //任务列表分页
    async handleCurrentChange(currPage) {
      this.pagination.current = currPage;
      this.photoList = await this.getRightPhotoList(this.currentTreePhoto, {
        turnPage: 1
      });
    },
    // 温度曲线
    drawChangeCurve() {
      this.changeCurve &&
        this.changeCurve.setOption({
          grid: {
            top: "3%",
            left: "0%",
            right: "0%",
            bottom: "0%",
            containLabel: true
          },
          tooltip: {
            trigger: "axis",
            padding: [2, 10],
            textStyle: {
              fontSize: 16
            }
            // axisPointer: {
            //   lineStyle: {
            //     width: 0,
            //   },
            // },
          },
          xAxis: {
            type: "category",
            data: this.curveTime,
            boundaryGap: false,
            splitLine: {
              show: false,
              interval: "auto",
              lineStyle: {
                color: ["#093f5a"]
              }
            },
            axisTick: {
              show: false
            },
            axisLine: {
              show: false,
              lineStyle: {
                color: "#609ee9"
              }
            },
            axisLabel: {
              show: false,
              align: "center",
              // margin: 10,
              interval: 30,
              showMaxLabel: true,
              showMinLabel: true,
              textStyle: {
                fontSize: 12,
                color: "rgba(255, 255, 255, 0.6)"
              },
              formatter: (value, index) => {
                if (index === 0) {
                  let time = value.split("-");
                  return `        ${time[1]}${time[2]}`;
                }
                if (index === this.curveTime.length - 1) {
                  let time = value.split("-");
                  return `${time[1]}${time[2]}         `;
                }
              }
            },
            splitLine: {
              show: false
            }
          },
          yAxis: {
            type: "value",
            minInterval: 1,
            splitLine: {
              show: false,
              lineStyle: {
                color: ["#093f5a"]
              }
            },
            axisTick: {
              show: false
            },
            axisLine: {
              show: false,
              lineStyle: {
                color: "#609ee9"
              }
            },
            axisLabel: {
              show: false
              // show: true,
            },
            splitLine: {
              show: false
            }
          },
          series: [
            {
              name: "max",
              type: "line",
              smooth: true,
              showSymbol: false,
              symbol: "circle",
              symbolSize: 2,
              data: this.curveMax,

              itemStyle: {
                normal: {
                  color: "#FF3211"
                }
              },
              lineStyle: {
                normal: {
                  width: 2
                }
              }
            },
            {
              name: "min",
              type: "line",
              smooth: true,
              showSymbol: false,
              symbol: "circle",
              symbolSize: 2,
              data: this.curveMin,

              itemStyle: {
                normal: {
                  color: "#FFE711"
                }
              },
              lineStyle: {
                normal: {
                  width: 2
                }
              }
            },
            {
              name: "avg",
              type: "line",
              smooth: true,
              showSymbol: false,
              symbol: "circle",
              symbolSize: 2,
              data: this.curveAvg,

              itemStyle: {
                normal: {
                  color:
                    this.$store.state.themes == "blue" ? "#1CC1FF" : "#10FFF2"
                }
              },
              lineStyle: {
                normal: {
                  width: 2
                }
              }
            }
          ]
        });
      setTimeout(() => {
        this.changeCurve && this.changeCurve.resize();
      }, 20);
    },
    //  点击部件
    async clickNode(level, node) {
      if (level === "deepest") {
        console.log("node: ", node);
        // 最深层
        this.isShowThermometryMaxList = false;
        let nodeData =
          this.dropMenuMode === "设备台账" ? node.data.photoInfo : node.data;
        if (this.currentTreePhoto.photoId !== nodeData.photoId) {
          this.currentTreePhoto = nodeData;
        }
      }
    },
    // 部件集合
    async getDeviceArr() {
      let checkList = await this.getCheckedData();
      let havchooseList = [];
      this.getDeepestLevel(checkList, havchooseList);
      // 去重
      const havMap = new Map();
      havchooseList = havchooseList.filter(
        list => !havMap.has(list.id) && havMap.set(list.id, 1)
      );
      if (!havchooseList.length) {
        this.AIObj.tagPhotoNames = [];
        this.$message({
          type: "warning",
          message: "请选择设备"
        });
        return;
      }
      let tagPhotoNames = [],
        tagIdList = [];
      havchooseList.forEach(item => {
        let tagId = item.id.split("_")[0];
        if (!tagIdList.includes(tagId)) {
          tagIdList.push(tagId);
          tagPhotoNames.push({
            tagId: tagId,
            photoNames: [item.photoInfo.photoName]
          });
        } else {
          tagPhotoNames.forEach(tagItem => {
            if (tagItem.tagId == tagId) {
              tagItem.photoNames.push(item.photoInfo.photoName);
            }
          });
        }
      });
      this.AIObj.tagPhotoNames = tagPhotoNames;
    },
    //获取当前日期的前或者后的日期
    dateFnc(aa) {
      var date1 = new Date(),
        time1 =
          date1.getFullYear() +
          "-" +
          (date1.getMonth() + 1) +
          "-" +
          date1.getDate(); //time1表示当前时间
      var date2 = new Date(date1);
      date2.setDate(date1.getDate() + aa);
      var year = date2.getFullYear();
      var month =
        date2.getMonth() + 1 < 10
          ? "0" + (date2.getMonth() + 1)
          : date2.getMonth() + 1;
      var day = date2.getDate() < 10 ? "0" + date2.getDate() : date2.getDate();
      var time2 = `${year}-${month}-${day}`;
      return time2;
    },
    // 时间转换
    time(date, noHour) {
      var y = date.getFullYear();
      var m = date.getMonth() + 1;
      m = m < 10 ? "0" + m : m;
      var d = date.getDate();
      d = d < 10 ? "0" + d : d;
      var h = date.getHours();
      h = h < 10 ? "0" + h : h;
      var minute = date.getMinutes();
      minute = minute < 10 ? "0" + minute : minute;
      var second = date.getSeconds();
      second = second < 10 ? "0" + second : second;
      let time = noHour
        ? y + "-" + m + "-" + d
        : y + "-" + m + "-" + d + " " + h + ":" + minute + ":" + second;
      return time;
    },
    // 两个日期之间的所有日期
    getdiffdate(stime, etime) {
      this.curveMax = [];
      this.curveMin = [];
      this.curveAvg = [];
      this.curveTime = [];
      //初始化日期列表，数组
      var diffdate = new Array();
      var i = 0;
      //开始日期小于等于结束日期,并循环
      while (stime <= etime) {
        //获取开始日期时间戳
        var stime_ts = new Date(stime).getTime();
        // console.log("当前日期：" + stime + "当前时间戳：" + stime_ts);
        var next_date = stime_ts + 24 * 60 * 60 * 1000;
        diffdate[i] = stime;
        this.curveMax[i] = 0;
        this.curveMin[i] = 0;
        this.curveAvg[i] = 0;
        //拼接年月日，这里的月份会返回（0-11），所以要+1
        var next_dates_y = new Date(next_date).getFullYear() + "-";
        var next_dates_m =
          new Date(next_date).getMonth() + 1 < 10
            ? "0" + (new Date(next_date).getMonth() + 1) + "-"
            : new Date(next_date).getMonth() + 1 + "-";
        var next_dates_d =
          new Date(next_date).getDate() < 10
            ? "0" + new Date(next_date).getDate()
            : new Date(next_date).getDate();

        stime = next_dates_y + next_dates_m + next_dates_d;
        //增加数组key
        i++;
      }
      diffdate[0] = this.time(new Date(diffdate[0]), true);
      // console.log(diffdate);
      this.curveTime = diffdate;
    },
    // echarts 初始化
    init() {
      //关键三
      let changeCurve = this.changeCurve;
      setTimeout(() => {
        window.addEventListener("resize", () => {
          changeCurve && changeCurve.resize();
        });
      }, 20);
    }
  },
  components: {
    Page,
    UploadDialog,
    AIRecord,
    ThermometryMaxList,
    AnalyseTree,
    LeftHeader,
    CenterContent,
    LeftSelect
  },
  // 移除监听
  destroyed() {
    window.removeEventListener("resize", this.init, 20);
  }
};
</script>

<style lang="scss" scoped>
.thermometry {
  font-size: 0.14rem;
  display: flex;
  justify-content: space-between;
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
  .nodata {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }
  .leftList {
    width: 3.2rem;
    height: 100%;
    @include bgUrl("../../image/", "/left_border.png");
    background-repeat: no-repeat;
    background-size: 100% 100%;
    .listTop {
      height: 3.2vh;
      line-height: 3.6vh;
      padding-top: 0.04rem;
      display: flex;
      justify-content: space-between;
      .title {
        color: rgba(255, 255, 255, 0.8);
        font-size: 0.14rem;
        padding-left: 0.16rem;
        .title-icon {
          @include fontColor("mainColor");
        }
      }

      .searchAndUpload {
        width: 70%;
        height: 100%;
        display: flex;
        justify-content: flex-end;
        align-items: center;
        margin-right: 0rem;
        padding-top: 0.01rem;
        img {
          width: 0.16rem;
          height: 0.16rem;
          cursor: pointer;
        }
        .icon {
          font-size: 0.16rem;
          @include fontColor("mainColor");
          margin-left: 0.05rem;
          margin-right: 0.2rem;
          cursor: pointer;
          &.disabled {
            color: #a1a7a6;
            cursor: not-allowed;
          }
        }
        /deep/.el-input {
          height: 90%;
          margin-bottom: 0.03rem;
        }
        /deep/.el-input__inner {
          height: 100%;
        }
      }
    }
    .listBottom {
      height: calc(100% - 0.3rem);
      position: relative;
      .treeList {
        height: calc(100% - 1.12rem);
        @include borderSolidBottom(1px, "op2MainColor");
        box-sizing: border-box;
        position: relative;
      }
      .bottomBtn {
        position: absolute;
        bottom: 0.1rem;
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
    }
  }
  .picList {
    position: relative;
    width: calc(100% - 3.28rem);
    height: 100%;
    @include bgUrl("../../image/", "/right_border.png");
    background-repeat: no-repeat;
    background-size: 100% 100%;
    .picTitle {
      padding: 0 0.16rem;
      height: 3.2vh;
      line-height: 3.6vh;
      padding-top: 0.04rem;
      display: flex;
      justify-content: space-between;
      @include fontColor("mainColor");
    }
    .partsPic {
      position: relative;
      width: 100%;
      height: calc(100% - 3.6vh);
      padding: 0 0.01rem;
      color: #fff;
      .partsName {
        display: flex;
        align-items: center;
        height: 0.58rem;
        line-height: 0.58rem;
        font-size: 0.2rem;
        .Aibtn {
          width: 0.89rem;
          height: 0.32rem;
          border-radius: 0.04rem;
          @include backgroundColor("mainColor");
          color: #051d28;
          font-size: 0.14rem;
          display: flex;
          justify-content: center;
          align-items: center;
          cursor: pointer;
          margin-left: 0.1rem;
        }
      }
      .partsContent {
        height: 100%;
        display: flex;
        position: relative;
        overflow: hidden;
        .picContent {
          width: 100%;
          height: 100%;
          .imgWrap {
            display: flex;
            height: 100%;
            .img {
              width: 100%;
              height: 100%;
              position: relative;
              font-size: 0.16rem;
              .img_title {
                position: absolute;
                top: 0.1rem;
                left: 0.16rem;
                display: flex;
                align-items: center;
                color: #fff;
                font-size: 16px;
                span {
                  height: 0.3rem;
                  line-height: 0.3rem;
                }
                .date {
                  font-size: 0.14rem;
                  margin-left: 0.1rem;
                  color: rgba(255, 255, 255, 0.6);
                }
              }
              .temperature {
                position: absolute;
                top: 0.45rem;
                left: 0.16rem;
                padding: 0.08rem 0.2rem 0.08rem 0.16rem;
                font-size: 0.2rem;
                background: rgba(5, 29, 40, 0.6);
                color: #fff;
                .name {
                  font-size: 0.12rem;
                  color: rgba(255, 255, 255, 0.6);
                  margin-bottom: 0.04rem;
                }
              }
              .photoMark {
                position: absolute;
                top: 1.7rem;
                left: 0.16rem;
                width: 0.8rem;
                height: 0.32rem;
                line-height: 0.32rem;
                text-align: center;
                @include backgroundColor("mainColor");
                border-radius: 0.04rem;
                cursor: pointer;
                color: #051d28;
                font-size: 0.14rem;
              }
              img {
                width: 100%;
                height: 100%;
              }
            }
          }
          .readingChange {
            position: absolute;
            left: 0.1rem;
            bottom: 2.9rem;
            width: 4.8rem;
            height: 2.38rem;
            padding: 0.11rem 0.16rem;
            box-sizing: border-box;
            @include borderSolid(1px, "op2MainColor");
            background: rgba(5, 29, 40, 0.8);
            border-radius: 2px;
            img {
              width: 0.18rem;
              height: 0.18rem;
            }
            .tag {
              display: flex;
              img {
                width: 0.18rem;
                height: 0.18rem;
                cursor: pointer;
              }
            }
            // 时间组件样式修改
            /deep/.el-input__inner {
              height: 0.32rem;
              line-height: 0.32rem;
              padding: 0 10px;
              color: #fff;
              background-color: transparent;
              @include borderSolid(1px, "op2MainColor");
            }
            /deep/.el-date-editor .el-range-input {
              background: none;
              color: #fff;
            }
            /deep/.el-date-editor .el-range-separator {
              line-height: 0.3rem;
              color: #fff;
            }
            /deep/.el-date-editor .el-range__icon {
              line-height: 0.3rem;
            }
            /deep/.el-input {
              height: 0.38rem;
            }
            /deep/ .el-table__body tr.current-row > td {
              @include backgroundColor("op1MainColor");
            }
            .changeTime {
              width: 100%;
              display: flex;
              align-items: center;
              margin-bottom: 0.1rem;
              .AMark {
                display: flex;
                align-items: center;
                width: 0.6rem;
                justify-content: space-around;
                margin-left: 0.2rem;
                .mark {
                  position: relative;
                  width: 0.1rem;
                  height: 0.1rem;
                  .heng {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 0.17rem;
                    height: 0.03rem;
                    border-radius: 0.01rem;
                  }
                  .yuan {
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    width: 0.08rem;
                    height: 0.08rem;
                    border-radius: 50%;
                  }
                  .red {
                    background-color: #ff3211;
                  }
                  .yellow {
                    background-color: #ffe711;
                  }
                  .blue {
                    @include backgroundColor("mainColor");
                  }
                }
              }
            }
            .echartsBox {
              height: 50%;
              border: 1px solid rgba(255, 255, 255, 0.4);
              display: flex;
              align-items: center;
            }
            .echartsDate {
              display: flex;
              justify-content: space-between;
              margin-top: 0.05rem;
              font-size: 0.12rem;
              color: rgba(255, 255, 255, 0.6);
            }
            .tag {
              display: flex;
              justify-content: space-between;
              margin-bottom: 0.11rem;
              color: #fff;
              .tag_txt {
                height: 0.32rem;
                line-height: 0.32rem;
              }
            }
            .nodata {
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%);
              font-size: 14px;
              color: #909399;
            }
          }
          .picChange {
            position: absolute;
            left: 0.1rem;
            bottom: 0.1rem;
            width: 4.8rem;
            height: 2.7rem;
            @include borderSolid(1px, "op2MainColor");
            box-sizing: border-box;

            .bigger,
            .noFull {
              position: absolute;
              top: 0.1rem;
              right: 0.15rem;
              width: 0.18rem;
              height: 0.18rem;
              cursor: pointer;
            }
            .noFull {
              right: auto;
              right: 0.49rem;
            }
            .pic {
              width: 100%;
              height: 100%;
            }
          }
          .readingChangeSmall,
          .picChangeSmall {
            padding: 0;
            width: 1rem;
            height: 0.32rem;
            @include borderSolid(1px, "op2MainColor");
            background: rgba(5, 29, 40, 0.8);
            @include fontColor("mainColor");
            display: flex;
            justify-content: center;
            align-items: center;
            cursor: pointer;
            .picImg {
              width: 0.18rem;
              height: 0.18rem;
            }
            img {
              margin-right: 0.05rem;
            }
          }
          .readingBottom {
            bottom: auto;
            bottom: 0.5rem;
          }
        }
        .picListContent {
          width: 4.5rem;
          height: 100%;
          position: absolute;
          top: 0;
          right: 0;
          background: rgba(5, 29, 40, 0.8);
          transition: all 0.5s;
          .tableTitle {
            height: 0.4rem;
            line-height: 0.4rem;
            padding-left: 0.2rem;
            font-size: 0.14rem;
            color: #fff;
            border-bottom: 1px solid rgba(0, 225, 251, 0.2);
          }
          .foldOrUnfold {
            position: absolute;
            left: -0.2rem;
            top: 50%;
            transform: translateY(-50%);
            width: 0.2rem;
            height: 0.64rem;
            @include bgUrl("../../image/", "/fold.svg");
            background-repeat: no-repeat;
            background-size: 100% 100%;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            @include fontColor("mainColor");
            font-size: 0.12rem;
            cursor: pointer;
          }
          .unfold {
            @include bgUrl("../../image/", "/unfold.svg");
            background-repeat: no-repeat;
            background-size: 100% 100%;
          }
          .btnWrap {
            display: flex;
            align-items: center;
            margin: 0.16rem;
            .Aibtn {
              width: 0.89rem;
              height: 0.32rem;
              @include backgroundColor("mainColor");
              border-radius: 0.04rem;
              color: #051d28;
              font-size: 0.14rem;
              display: flex;
              justify-content: center;
              align-items: center;
              cursor: pointer;
              margin-right: 0.1rem;
            }
            .delete {
              background: red !important;
              color: #fff;
            }
            .txt {
              @include fontColor("mainColor");
              font-size: 0.14rem;
              cursor: pointer;
            }
          }
          .chooseItem {
            @include backgroundColor("op1MainColor");
            padding: 0.07rem 0.08rem;
            margin-bottom: 0.12rem;
            display: flex;
            justify-content: space-between;
            .cancelChoose {
              @include fontColor("mainColor");
              cursor: pointer;
            }
          }
          .imgLook {
            width: 1.2rem;
            height: 0.9rem;
          }
          .pageChange {
            position: absolute;
            bottom: 0.1rem;
            right: 0;
          }
        }
        .showTableList {
          margin-right: -4.5rem;
        }
      }
    }
    .partsPicTop {
      position: absolute;
      width: 100%;
      height: calc(100% - 3.6vh);
    }
  }
}
</style>
<style lang="scss" >
::-webkit-scrollbar {
  display: none;
}
</style>