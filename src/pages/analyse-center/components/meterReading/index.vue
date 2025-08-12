<template>
  <div class="meterReading">
    <div class="leftList">
      <!-- <div class="listTop">
        <div class="title"   style="width: 1.8rem;">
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
          <i class="el-icon-files title-icon" title="识别记录" v-if="AIRecordList.length" @click="showAIRecord"></i>
        </div>
        <div class="search">
          <el-input v-model="searchText" placeholder="" v-if="showSearch"></el-input>
          <img class="img" :src="require(`../../image/${$store.state.themes}/search.svg`)" title="搜索" alt="" @click="changeShowSearch">
          <img
            class="icon"
            style="margin: 0 0 0 0.05rem"
            :src="require(`../../image/${$store.state.themes}/set.svg`)"
            alt
            title="读数阈值"
            @click="showTemperature"
          />
          <img
            :src="require(`../../image/${$store.state.themes}/upload.svg`)"
            @click="uploadPartsPic"
            style="margin-left: 5px"
            title="上传"
          />
          <i class="el-icon-download icon" @click="download" title="下载"></i>
          <i class="el-icon-delete icon" @click="deletePartsPic"></i>
          <i class="el-icon-magic-stick icon" @click="resetAI" title="重置" :class="loading ? 'disabled': ''"></i>
        </div>
      </div> -->
      <LeftHeader
        headerType="meterReading"
        :searchText="searchText"
        :searchShow="showSearch"
        :isShowAIRecord="isShowAIRecord"
        :loading="loading"
        @handle-command="handleCommand"
        @handle-search-input="value => searchText = value"
        @show-ai-record="showAIRecord"
        @open-set="showTemperature"
        @change-search-show="changeShowSearch"
        @delete-tree-photo="deleteTreePic"
        @upload-parts-pic="uploadPartsPic"
        @reset-ai="resetTreeAI"
        @download="download"
      />
      <!-- @open-set="showTemperature" -->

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
          activeName="meterReading"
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
            @click="exportContent"
            :class="loading ? 'btn-disabled': ''"
          >导出表格</div>
          <div
            class="AI btn"
            @click="getTreeAI"
            :class="loading ? 'btn-disabled': ''"
          >AI识别</div>
        </div>
      </div>
      <div
        class="listBottom"
        v-show="!tagList.length"
      >
        <img
          :src="require('../../image/'+$store.state.themes+'/nodata2.png')"
          class="nodata"
          alt=""
        >
      </div>
    </div>
    <CenterContent
      v-if="dropMenuMode === '任务列表'"
      typeAction="meterReading"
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
      typeAction="meterReading"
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

    <!-- <div class="rightList">
      <div class="listTop">
        <div class="title">照片</div>
      </div>
      <div
        class="content"
        v-show="photoList.length"
      >
        <div class="img_wrap">
          <img
            class="img"
            :src="pic + currentShowPhoto.thumbnailUrl"
            alt=""
            @click="showBigImg(currentShowPhoto.photoUrl)"
          >
          <div
            class="img_title"
            v-if="currentShowPhoto.timeCreated && photoList.length"
          >
            <span class="name">{{currentTreePhoto.photoName.split('.')[0]}}</span>
            <span class="date">{{currentShowPhoto.timeCreated}}</span>
          </div>
          <div
            class="deviceNum"
            v-if="currentShowPhoto.meterNum == 0 || currentShowPhoto.meterNum"
          >
            <div class="name">数值</div>
            <template v-if="currentShowPhoto.meterNum == 99 || currentShowPhoto.meterNum == -99">
              <div
                class="num"
                v-if="currentShowPhoto.meterNum == 99"
              >正常</div>
              <div
                class="num red-text"
                v-if="currentShowPhoto.meterNum == -99"
              >异常</div>
            </template>
            <template v-else>
              <div class="num">{{Math.floor(currentShowPhoto.meterNum * 1000) / 1000}}</div>
            </template>
          </div>
          <div
            class="photoMark"
            @click="setMark"
          >标记</div>
        </div>
        <div
          class="readingChange"
          v-if="!echatsChangeSize"
        >
          <div class="tag">
            <span class="tag_txt">读数变化</span>
            <img
              :src="require('../../image/'+$store.state.themes+'/toSmall.svg')"
              @click="changeBigAndSmall"
              alt=""
            >
          </div>
          <el-date-picker
            v-model="partsTime"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
            @change="changeTime"
            style="margin-bottom:.1rem;width:75%"
          >
          </el-date-picker>
          <div class="echartsBox">
            <div
              v-if="photoList.length"
              id="changeCurveEchart"
              style="height: 90%; width: 100%"
            ></div>
          </div>
          <div class="echartsDate">
            <span>{{getEchartsDate(0)}}</span>
            <span>{{getEchartsDate(1)}}</span>
          </div>
        </div>
        <div
          class="readingChange readingChangeSmall"
          v-if="echatsChangeSize"
          @click="changeBigAndSmall"
        >
          <img
            :src="require('../../image/'+$store.state.themes+'/reading.svg')"
            alt=""
          >
          <p>读数变化</p>
        </div>
        <div
          class="tableList"
          :class="{'showTableList':tableIsFold}"
        >
          <div
            class="foldOrUnfold"
            :class="{'unfold':tableIsFold}"
            @click="tableIsFold = !tableIsFold"
          >
            <span v-if="!tableIsFold">收</span>
            <span v-if="!tableIsFold">起</span>
            <span v-if="tableIsFold">展</span>
            <span v-if="tableIsFold">开</span>
          </div>
          <div class="tableTitle">列表</div>
          <div class="btn_wrap">
            <div
              class="btn AI"
              @click="openAIType(0)"
            >AI识别</div>
            <div
              class="btn del"
              @click="deleteRightPhoto"
            >批量删除</div>
          </div>
          <div
            class="chooseItem"
            v-if="selectedRightList.length"
          >
            <span class="chooseNum">已选 {{selectedRightList.length}} 张照片</span>
            <span
              class="cancelChoose"
              @click="cancelChoose"
            >取消选择</span>
          </div>
          <div
            class="table_wrap"
            :style="selectedRightList.length ? 'height: calc(100% - 2.05rem);':'height: calc(100% - 1.65rem);'"
          >
            <el-table
              ref="table"
              :data="photoList"
              border
              height="100%"
              :row-key="(row)=>{ return row.id }"
              @selection-change="selectedPhoto"
              highlight-current-row
              @current-change="changeCurrentShowPhoto"
            >
              <el-table-column
                :reserve-selection='true'
                type="selection"
              >
              </el-table-column>
              <el-table-column
                prop="thumbnailUrl"
                label="照片"
                width="140"
              >
                <template slot-scope="scope">
                  <img
                    :src="pic + scope.row.thumbnailUrl"
                    class="imgLook"
                    @click="showBigImg(scope.row.photoUrl)"
                  />
                </template>
              </el-table-column>
              <el-table-column
                prop="picName"
                label="名称"
              ></el-table-column>
              <el-table-column
                prop="timeCreated"
                label="时间"
              ></el-table-column>
              <el-table-column
                prop="meterNum"
                label="读数结果"
                width="140"
              >
                <template slot-scope="scope">
                  <div v-if="scope.row.meterPhoto">
                    <viewer>
                      <img
                        :src="pic + scope.row.meterPhoto"
                        class="imgLook"
                      />
                    </viewer>
                    <template v-if="scope.row.meterNum == 99 || scope.row.meterNum == -99">
                      <span v-if="scope.row.meterNum == 99">正常</span>
                      <span
                        v-if="scope.row.meterNum == -99"
                        class="red-text"
                      >异常</span>
                    </template>
                    <template v-else>
                      <span
                        v-if="scope.row.meterNum == 0 || scope.row.meterNum"
                        :class="scope.row.flag ? 'red' : ''"
                      >{{scope.row.meterNum == 0 || scope.row.meterNum ? Math.floor(scope.row.meterNum * 1000) / 1000 : ""}}</span>
                      <span v-if="scope.row.meterNum !== 0 && !scope.row.meterNum">无读数</span>
                    </template>
                  </div>
                  <span v-else>无</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div class="pagination">
            <Page
              :totolPage="pagination.totalPage"
              :totalCount="pagination.totalCount"
              @handleChange="handleCurrentChange"
            ></Page>
          </div>
        </div>
      </div>
      <div
        class="content"
        v-show="!photoList.length"
      >
        <img
          :src="require('../../image/'+$store.state.themes+'/nodata2.png')"
          class="nodata"
          alt=""
        >
      </div>
    </div> -->

    <el-dialog
      custom-class="hiddenFooter"
      title="选择AI类型"
      width="550px"
      :visible="isShowAIType"
      :modal="false"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :before-close="cancelAIType"
    >
      <div class="AIType">
        <el-radio-group v-model="AIType">
          <el-radio :label="2">本地包识别</el-radio>
          <el-radio :label="1">智巡接口</el-radio>
        </el-radio-group>
      </div>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="cancelAIType">取 消</el-button>
        <el-button
          type="primary"
          @click="submitType"
        >确 定</el-button>
      </span>
    </el-dialog>
    <el-dialog
      custom-class="hiddenFooter"
      :visible="isShowTemperature"
      title="设置"
      width="550px"
      :modal="false"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :before-close="cancelShowTemperature"
    >
      <div class="AIType">
        <div class="item">
          <span class="name">温度</span>
          <el-input
            style="margin-bottom: 0.1rem;"
            v-model="temperature"
            placeholder="设置温度"
            @input="setTemperature"
          ></el-input>
        </div>
        <div class="item">
          <span class="name">阈值</span>
          <el-input
            v-model="thresholdValue"
            placeholder="设置阈值"
            @input="setThreshold"
          ></el-input>
        </div>
      </div>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button
          type="primary"
          @click="cancelShowTemperature"
        >关闭</el-button>
      </span>
    </el-dialog>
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
    <AIRecord
      :isShowAIRecord.sync="isShowAIRecord"
      :tabType="1"
      v-if="isShowAIRecord"
      :refresh="refresh"
    ></AIRecord>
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
import Page from "../../../../components/page";
import UploadDialog from "@/components/dialog/upload";
import AIRecord from "../AIRecord";
import AnalyseTree from "../analyseTree";
import LeftHeader from "../common/leftHeader";
import CenterContent from "../common/centerContent";
import SingleCenterContent from "../common/singleCenterContent";
import LeftSelect from "../common/leftSelect.vue";

export default {
  props: {
    typeId: {
      type: Number,
      default: -1
    },
    isShowAIIdentifier: {
      type: Boolean,
      default: false
    },
    isRefresh: {
      type: Boolean,
      default: false
    }
  },
  components: {
    Page,
    UploadDialog,
    AIRecord,
    AnalyseTree,
    LeftHeader,
    CenterContent,
    LeftSelect,
    SingleCenterContent
  },
  data() {
    return {
      dropMenuMode: "设备台账",
      tagList: [], // 标签列表
      photoList: [], // 照片列表
      currentShowPhoto: {}, // 当前显示照片
      currentTreePhoto: {}, // 当前树状选中的照片
      selectedRightList: [], // 选中的照片列表
      pagination: {
        // 分页器
        pageSize: 10, // 每页查询条数
        totalCount: 0,
        current: 1,
        totalPage: 0
      },
      partsTime: "", // 时间查询
      curveTime: [], // 曲线时间
      curve: [], // 曲线数据
      showSearch: false, // 搜索显示
      searchText: "", // 搜索值
      showUpload: false, // 上传弹窗显示
      uploadInfo: {}, // 上传传输对象
      uploadUrl: `${this.baseUrl}missionPhoto/meter/upload/photo`, // 上传的URL
      isShowAIType: false, // 选择AI识别类型
      isShowTemperature: false, // 设置温度
      AIType: 2, // AI类型
      needAIPhotoList: [], // 需要识别的AI图片
      currentAIbtn: -1, // 当前点击哪个AI按钮    0就是批量表格中照片, 1为批量树状照片
      currentTimeStamp: null, // 当前的时间戳
      isShowAIRecord: false, // 识别记录v-model
      refresh: false, // 用于更新ai记录列表
      deviceNum: 0, // 用于判断所有部件的数据是否已请求完
      AIRecordList: [], // AI记录列表
      AINum: 0,
      thresholdValue: undefined, // 阈值
      temperature: undefined, // 温度
      loading: false, // 树状loading效果
      tableIsFold: true,
      echatsChangeSize: false, // echats最小化
      showBigImgList: [], // 放大的照片列表
      pic: `http://${this.wsBaseUrl}`,
      treeParamsObj: {
        activeStatus: -1, // 刷选状态
        startTime: undefined,
        endTime: undefined
      }
    };
  },
  mounted() {
    this.getThresholdValueAndTemperature();
    this.getSessionStorageAIList();
  },
  watch: {
    searchText(val) {
      this.$refs.analyseTree.$refs.patrolDotTree &&
        this.$refs.analyseTree.$refs.patrolDotTree.filter(val);
    },
    showSearch(val) {
      // 不显示搜索的时候不刷选
      if (!val) {
        this.$refs.analyseTree.$refs.patrolDotTree &&
          this.$refs.analyseTree.$refs.patrolDotTree.filter();
      }
    },
    async currentTreePhoto() {
      this.pagination.current = 1;
      this.cancelChoose();
      this.photoList = await this.getRightPhotoList(this.currentTreePhoto);
      if (this.dropMenuMode === "设备台账") {
        this.changeTime();
        this.getCurve();
      }
    },
    refresh() {
      this.getSessionStorageAIList();
    },
    isRefresh(newVal, oldVal) {
      if (newVal) {
        this.refreshList();
      }
    }
  },
  created() {
    this.temperatureTimer = null; // 设置温度节流
    this.thresholdValueTimer = null; // 设置阈值节流
  },
  methods: {
    // 改变刷选
    changeSelect(type) {
      this.$nextTick(() => {
        this.refreshList();
      });
    },
    handleCommand(command) {
      this.dropMenuMode = command;
    },
    // 放大图片
    showBigImg(url) {
      this.showBigImgList = [this.pic + url];
      const viewer = this.$el.querySelector("#images").$viewer;
      viewer.show();
    },
    changeBigAndSmall() {
      this.echatsChangeSize = !this.echatsChangeSize;
      if (!this.echatsChangeSize) {
        this.$nextTick(() => {
          this.drawChangeCurve();
        });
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
    // 标记缺陷
    setMark(item) {
      this.$emit(
        "setMark",
        this.currentShowPhoto,
        this.tagList,
        this.photoList
      );
    },
    // 设置温度
    setTemperature() {
      clearTimeout(this.temperatureTimer);
      this.temperatureTimer = setTimeout(() => {
        this.$get("/stationInfraredThreshold/setTemperature", {
          temperature: this.temperature
        }).then(res => {
          if (res.code === 20000) {
            this.$message.success("设置温度成功");
            this.getThresholdValueAndTemperature(1);
          } else {
            this.$message.error(res.msg);
          }
        });
      }, 300);
    },
    // 获取温度和阈值
    getThresholdValueAndTemperature(refresh) {
      this.$get("/missionPhoto/getThreshold").then(({ code, param }) => {
        if (code === 20000) {
          this.temperature = param.temperature;
          this.thresholdValue = param.value;
          if (refresh) {
            this.refreshList();
          }
        } else {
          this.$message.error("获取表计读数阈值错误！");
        }
      });
    },
    handleMeterRead() {
      this.thresholdValue =
        this.environmentTemperature == ""
          ? ""
          : 0.02 * this.environmentTemperature + 1;
    },
    // 设置阈值
    setThreshold() {
      clearTimeout(this.thresholdValueTimer);
      this.thresholdValueTimer = setTimeout(() => {
        this.$get(
          `/missionPhoto/setThreshold?value=${this.thresholdValue}`
        ).then(res => {
          if (res === 20000) {
            this.$message.success("设置表计阈值成功！");
            this.refreshList();
          } else {
            this.$message.error(res.msg);
          }
        });
      }, 300);
    },
    handleSetMeterReadingMax() {
      // this.$prompt("请输入表计阈值", `提示, 当前环境温度 ${this.temperature}℃`, {
      this.$prompt("请输入表计阈值", `提示, 当前环境温度 30 ℃`, {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        inputValue: this.thresholdValue,
        inputValidator: value => {
          if (!value) {
            return false;
          }
        }
      });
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
    // 下载
    download() {
      this.getTreeAI(() => {
        let ids = this.needAIPhotoList.map(item => {
          return item.id;
        });
        let idString = ids.join(",");
        window.location.href =
          this.baseUrl +
          `missionPhoto/downloadPhoto?photoIds=${idString}&recordType=1`;
      });
    },
    // 获取sessionStorage的AI列表
    getSessionStorageAIList() {
      this.AIRecordList =
        JSON.parse(sessionStorage.getItem("meterReadingAIList")) || [];
    },
    // 展示识别记录
    showAIRecord() {
      this.isShowAIRecord = true;
    },
    // 展示温度设置
    showTemperature() {
      this.isShowTemperature = true;
    },
    // 取消AI选择类型
    cancelAIType() {
      this.isShowAIType = false;
    },
    // 取消温度获取
    cancelShowTemperature() {
      this.isShowTemperature = false;
    },
    // 打开AI选择类型
    openAIType(btnType) {
      if (btnType == 0) {
        // type为0就是批量表格中照片, 1为批量树状照片
        if (!this.selectedRightList.length) {
          this.$message({
            type: "warning",
            message: "请选择照片"
          });
          return;
        }
        this.currentAIbtn = 0;
      }
      this.isShowAIType = true;
    },
    // 提交AI选择类型
    submitType() {
      this.getPhotoAI(this.currentAIbtn, this.needAIPhotoList);
      this.cancelAIType();
    },
    // 点击导出
    exportContent() {
      this.getTreeAI(() => {
        let ids = this.needAIPhotoList.map(item => {
          return item.id;
        });
        let idString = ids.join(",");
        window.location.href =
          this.baseUrl + `stationIdentifyRecord/exportMeter?idList=${idString}`;
      });
    },
    // 重置
    resetAI(photoList) {
      let _this = this;
      this.$confirm(("确定要重置吗?", "重置后已识别的结果将会消失"), {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        customClass: "aiConfirm"
      }).then(() => {
        let ids = photoList.map(item => {
          return item.id;
        });
        _this
          .$post("/missionPhoto/resetPhotoRecord", {
            photoIds: ids,
            recordType: 1
          })
          .then(res => {
            if (res.code === 20000) {
              _this.$message({
                type: "success",
                message: "重置成功"
              });
              _this.refreshList();
            } else {
              _this.$message({
                type: "error",
                message: res.msg
              });
            }
          });
      });
    },
    // 重置树状AI
    resetTreeAI() {
      let _this = this;
      this.getTreeAI(() => {
        _this.resetAI(_this.needAIPhotoList);
      });
    },
    // 获取最底层的数据
    getDeepestLevel(list, deepArr) {
      list.forEach(item => {
        if (!item.children || !item.children.length) {
          deepArr.push(item);
        } else {
          this.getDeepestLevel(item.children, deepArr);
        }
      });
    },
    // 树状照片AI识别
    async getTreeAI(callback) {
      // 只保留最底层的图片
      if (this.loading) {
        this.$message({
          type: "warning",
          message: "正在操作，请稍后"
        });
        return false;
      }
      let checkList = await this.getCheckedData();
      let havchooseList = [];
      this.getDeepestLevel(checkList, havchooseList);
      // 去重
      const res = new Map();
      havchooseList = havchooseList.filter(
        list => !res.has(list.id) && res.set(list.id, 1)
      );
      if (!havchooseList.length) {
        this.$message({
          type: "warning",
          message: "请先选择项"
        });
        return;
      }
      let photoList = [];
      let totalNum = 0;
      console.log("havchooseList: ", havchooseList);
      for (let i = 0; i < havchooseList.length; i++) {
        let curP = havchooseList[i];
        let nodeData = this.dropMenuMode === "设备台账" ? curP.photoInfo : curP;
        photoList = photoList.concat(
          await this.getRightPhotoList(nodeData, { turnPage: 1, all: 1 })
        );
        totalNum++;
        if (totalNum === havchooseList.length) {
          if (photoList.length) {
            console.log("photoList: ", photoList);
            typeof callback === "function"
              ? callback(photoList)
              : this.openAIType(photoList);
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
    // 表格中照片AI识别
    getPhotoAI(type, photoList) {
      let AIPhotoList =
        type == 0 ? this.selectedRightList : this.handleAIPhotoList(photoList);
      let timeStamp = new Date().getTime(); // 当前识别的时间戳
      this.currentTimeStamp = timeStamp;
      let list = this.AIRecordList;
      let AINum = 0;
      list.unshift({
        createdTime: timeStamp, // 创建识别时间
        totalNum: AIPhotoList.length, // 识别个数
        type: 1, // 类型
        progress: 0, // 进度
        finishNum: 0 // 已完成的个数
      });
      sessionStorage.setItem("meterReadingAIList", JSON.stringify(list));
      for (let i = 0; i < AIPhotoList.length; i++) {
        let curP = AIPhotoList[i];
        // 批量表格中照片识别下已识别过的不需要识别
        if (type == 1 && curP.finish) {
          curP.timeStamp = timeStamp;
          // 收到识别完成就更新列表
          this.updatedAIList(timeStamp);
          setTimeout(() => {
            this.$emit("changePhoto", curP, true);
            AINum++;
            if (AINum == AIPhotoList.length) {
              // 如果识别完就重新刷新
              this.refreshList();
            }
          }, 500);
        } else {
          this.$post("/missionPhoto/meter/read", {
            photoIdList: [curP.id],
            type: this.AIType,
            key: timeStamp, // 只用来作为中断请求时的key值作用，后端不需要该值
            defectModelType: this.typeId
          })
            .then(res => {
              if (res.code === 20000) {
                // 收到识别完成就更新列表
                this.updatedAIList(timeStamp);
                curP.timeStamp = timeStamp;
                setTimeout(() => {
                  this.$emit("changePhoto", curP, true);
                  AINum++;
                  if (
                    AINum == AIPhotoList.length &&
                    this.currentTimeStamp == timeStamp
                  ) {
                    // 如果识别完就重新刷新
                    this.refreshList();
                  }
                }, 500);
              } else {
                setTimeout(() => {
                  curP.fail = true;
                  curP.timeStamp = timeStamp;
                  this.$emit("changePhoto", curP, true);
                  AINum++;
                  if (
                    AINum == AIPhotoList.length &&
                    this.currentTimeStamp == timeStamp
                  ) {
                    // 如果识别完就重新刷新
                    this.refreshList();
                  }
                }, 500);
              }
            })
            .catch(err => {
              this.$message({
                type: "warning",
                message: "识别出错"
              });
              return;
            });
        }
      }
      this.$emit("changePhoto", AIPhotoList);
      this.$emit("showAIIdentifier", "meterReading", timeStamp);
    },
    // 完成识别
    async refreshList() {
      await this.$refs.analyseTree.getTagList();
      this.photoList = await this.getRightPhotoList(this.currentTreePhoto);
      this.dropMenuMode === "设备台账" && this.getCurve();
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
            }
          });
        });
        this.$refs.analyseTree.expandedKeys = this.$refs.analyseTree.expandedItemList.map(
          item => item.id
        );
      }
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
      sessionStorage.setItem("meterReadingAIList", JSON.stringify(newList));
      this.refresh = !this.refresh;
    },
    // 处理AI识别的照片列表
    handleAIPhotoList(photoList) {
      return photoList.map(item => {
        return {
          finish:
            item.meterNum == 0 || item.meterNum || item.meterPhoto
              ? true
              : false,
          ...item
        };
      });
    },
    // 获取表格照片列表
    async getRightPhotoList(nodeData, paramsObj = {}) {
      console.log("nodeData: ", nodeData);
      let { turnPage, all } = paramsObj;
      let params = {};
      if (this.dropMenuMode === "设备台账") {
        params = {
          tagId: Number(nodeData.tagId),
          photoName: nodeData.photoName,
          page: all ? 1 : this.pagination.current,
          limit: all ? 99999 : this.pagination.pageSize
        };
      } else {
        params = {
          tagId: nodeData.tagId,
          missionRecordsId: nodeData.missionRecordsId
        };
      }
      let res = await this.$get("/missionPhoto/meter/photo/list", {
        ...params,
        defectStatus:
          this.treeParamsObj.activeStatus === -1
            ? undefined
            : this.treeParamsObj.activeStatus,
        startTime: this.treeParamsObj.startTime,
        endTime: this.treeParamsObj.endTime
      });
      if (res.code === 20000) {
        if (this.dropMenuMode === "设备台账") {
          if (!all) {
            this.pagination.totalCount = res.param.page.totalCount || 0;
            this.pagination.totalPage = res.param.page.totalPage || 0;
            if (turnPage !== 1) {
              // 翻页情况不需要切换当前图片
              this.currentShowPhoto = res.param.page.list[0] || {};
              this.$refs.table.setCurrentRow(this.currentShowPhoto, true); // 第一行默认高亮
            }
          }
          return res.param.page.list || [];
        } else {
          return res.param.list || [];
        }
      } else {
        this.$message({
          type: "warning",
          message: res.msg
        });
        if (!all && this.dropMenuMode === "设备台账") {
          this.pagination.totalCount = 0;
          this.pagination.totalPage = 0;
        }
        return [];
      }
    },
    // 批量删除树状下的照片
    deleteTreePic() {
      this.getTreeAI(photoList => {
        if (!photoList.length) {
          return;
        }
        this.deletePhoto(photoList);
      });
    },
    // 删除右边照片
    deleteRightPhoto() {
      if (!this.selectedRightList.length) {
        this.$message({
          type: "warning",
          message: "请选择照片"
        });
        return;
      }
      this.deletePhoto(this.selectedRightList);
    },
    // 批量删除图片
    deletePhoto(photoList) {
      let _this = this;
      let idList = photoList.map(item => {
        return item.id;
      });
      this.$confirm("确定要删除这些照片吗", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.$post("/missionPhoto/meter/delete", idList).then(res => {
          if (res.code === 20000) {
            _this.$message({
              type: "success",
              message: "删除成功"
            });
            _this.refreshList();
            _this.cancelChoose();
          } else {
            this.$message({
              type: "warning",
              message: res.msg
            });
          }
        });
      });
    },
    // 点击搜索
    changeShowSearch() {
      this.showSearch = !this.showSearch;
    },
    // 改变当前图片
    changeCurrentShowPhoto(item) {
      this.currentShowPhoto = item;
    },
    // 改变时间
    changeTime(value) {
      let startTime =
        (this.partsTime && this.partsTime[0]) ||
        this.toYYMMDD(new Date(new Date() - 7 * 24 * 3600 * 1000), "-", 1);
      let endTime =
        (this.partsTime && this.partsTime[1]) ||
        this.toYYMMDD(new Date(), "-", 1);
      this.getdiffdate(startTime, endTime);
      this.getCurve();
    },
    // 获取所有图片变化曲线
    getCurve() {
      this.$post("/missionPhoto/meter/number/list", {
        photoName: this.currentTreePhoto.photoName,
        tagId: this.currentTreePhoto.tagId,
        startTime:
          (this.partsTime && this.partsTime[0]) ||
          this.toYYMMDD(new Date(new Date() - 7 * 24 * 3600 * 1000), "-", 1),
        endTime:
          (this.partsTime && this.partsTime[1]) ||
          this.toYYMMDD(new Date(), "-", 1)
      }).then(res => {
        if (res.code === 20000) {
          res.param.list.forEach(item => {
            this.curveTime.forEach((time, index) => {
              if (item.photoModifyTime.split(" ")[0] == time) {
                this.$set(this.curve, index, item.meterNum || 0);
              }
            });
          });
          this.drawChangeCurve();
        } else {
          this.$message({
            type: "warning",
            message: res.msg
          });
          this.curve = [];
        }
      });
    },
    // 上传的返回值
    handleResponse() {
      this.uploadInfo = {};
      this.pagination.current = 1;
      this.refreshList();
    },
    // 关闭上传弹框
    closeUploadDialog(val) {
      this.showUpload = val;
    },
    // 上传对应标签的图片
    uploadPartsPic() {
      this.uploadInfo = {
        type: 1
      };
      this.showUpload = true;
    },
    // 选中照片
    selectedPhoto(val) {
      this.selectedRightList = val;
    },
    // 清空选中照片
    cancelChoose() {
      this.selectedRightList = [];
      this.dropMenuMode === "设备台账" && this.$refs.table.clearSelection();
    },
    clickNode(level, node) {
      if (level === "deepest") {
        // 最深层
        let nodeData =
          this.dropMenuMode === "设备台账" ? node.data.photoInfo : node.data;
        if (this.currentTreePhoto.photoId !== nodeData.photoId) {
          this.currentTreePhoto = nodeData;
        }
      }
    },
    // 时间戳换年月日
    /**
     * date: 时间戳
     * connect：连接字符
     * year是否需要年
     */
    toYYMMDD(date, connect, year) {
      let Y = `${date.getFullYear()}${connect}`;
      let M = `${
        date.getMonth() + 1 < 10
          ? "0" + (date.getMonth() + 1)
          : date.getMonth() + 1
      }${connect}`;
      let D = `${date.getDate() < 10 ? "0" + date.getDate() : date.getDate()}`;
      // let h = date.getHours() + ':';
      // let m = date.getMinutes() + ':';
      // let s = date.getSeconds();
      if (year) {
        return `${Y}${M}${D}`;
      } else {
        return `${M}${D}`;
      }
    },
    // 任务列表分页
    async handleCurrentChange(currPage) {
      this.pagination.current = currPage;
      this.photoList = await this.getRightPhotoList(this.currentTreePhoto, {
        turnPage: 1
      });
    },
    // 出入库折线图
    drawChangeCurve() {
      this.changeCurve = Echarts.init(
        document.getElementById("changeCurveEchart")
      );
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
            name: "avg",
            type: "line",
            smooth: true,
            showSymbol: false,
            symbol: "circle",
            symbolSize: 2,
            data: this.curve,

            itemStyle: {
              normal: {
                color: "#fff"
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
    // echarts 初始化
    init() {
      //关键三
      let changeCurve = this.changeCurve;
      setTimeout(() => {
        window.addEventListener("resize", () => {
          changeCurve && changeCurve.resize();
        });
        changeCurve && changeCurve.resize();
      }, 20);
    },
    // 两个日期之间的所有日期
    getdiffdate(stime, etime) {
      this.curve = [];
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
        this.curve[i] = 0;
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
    }
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.init, 20);
  }
};
</script>

<style lang="scss" scoped>
.meterReading {
  height: calc(100vh - 1.04rem);
  display: flex;
  justify-content: space-between;
  font-size: 0.14rem;
  .red-text {
    color: red;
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
        margin-left: 0.05rem;
      }
    }
    .search {
      width: 60%;
      height: 100%;
      margin-right: 0.2rem;
      padding-top: 0.01rem;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      color: #fff;
      .img {
        width: 0.16rem;
        height: 0.16rem;
        cursor: pointer;
      }
      .icon {
        font-size: 0.16rem;
        @include fontColor("mainColor");
        margin-left: 0.05rem;
        cursor: pointer;
        &.disabled {
          color: #a1a7a6;
          cursor: not-allowed;
        }
      }
      /deep/.el-input {
        height: 3vh;
        margin-right: 0.05rem;
        margin-top: -0.03rem;
      }
      /deep/.el-input__inner {
        height: 100%;
      }
    }
  }
  .leftList {
    width: 3.2rem;
    height: 100%;
    @include bgUrl("../../image/", "/left_border.png");
    background-repeat: no-repeat;
    background-size: 100% 100%;
    .listBottom {
      height: calc(100% - 0.3rem);
      position: relative;
      box-sizing: border-box;
      .treeList {
        height: calc(100% - 1.8rem);
        @include borderSolidBottom(1px, "op2MainColor");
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
    }
  }
  .defecting-status {
    padding: 0.16rem;
    display: flex;
    justify-content: center;
    .txt {
      height: 0.26rem;
      line-height: 0.26rem;
      margin-right: 0.1rem;
    }
    div {
      font-size: 0.13rem;
      font-weight: 400;
      color: #ffffff;
      word-break: keep-all;
    }
    .status-text {
      display: inline-block;
      margin-left: 0.1rem;
      cursor: pointer;
      padding: 0.05rem;
      background: none;
      &.active {
        @include backgroundColor("mainColor");
        color: black;
        border-radius: 0.02rem;
      }
    }
    /deep/ .el-range-separator {
      color: #606266 !important;
      height: 0.2rem;
    }
  }
  .rightList {
    width: calc(100% - 3.28rem);
    height: 100%;
    @include bgUrl("../../image/", "/right_border.png");
    background-repeat: no-repeat;
    background-size: 100% 100%;
    .title {
      @include fontColor("mainColor");
    }
    .content {
      position: relative;
      width: 100%;
      height: calc(100% - 3.6vh);
      display: flex;
      justify-content: space-between;
      padding: 0 0.01rem;
      box-sizing: border-box;
      overflow: hidden;
      .img_wrap {
        position: relative;
        width: 100%;
        height: 100%;
        .img {
          width: 100%;
          height: 100%;
          cursor: pointer;
        }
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
        .deviceNum {
          position: absolute;
          top: 0.5rem;
          left: 0.16rem;
          padding: 0.08rem 0.2rem 0.08rem 0.16rem;
          font-size: 0.24rem;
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
          top: 1.25rem;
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
      }
      .readingChange {
        position: absolute;
        left: 0.1rem;
        bottom: 0.1rem;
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
          img {
            cursor: pointer;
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
          color: #fff;
        }
      }
      .readingChangeSmall {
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
        img {
          margin-right: 0.05rem;
        }
      }
      .tableList {
        position: absolute;
        right: 0;
        top: 0;
        width: 500px;
        height: 100%;
        background: rgba(5, 29, 40, 0.8);
        transition: all 0.5s;
        .foldOrUnfold {
          position: absolute;
          left: -0.2rem;
          top: 50%;
          transform: translateY(-50%);
          width: 0.2rem;
          height: 0.72rem;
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
        // margin-right: -5rem;
        .tableTitle {
          height: 0.4rem;
          line-height: 0.4rem;
          padding-left: 0.2rem;
          font-size: 0.14rem;
          color: #fff;
          border-bottom: 1px solid rgba(0, 225, 251, 0.2);
        }
        .btn_wrap {
          display: flex;
          // justify-content: flex-start;
          margin: 0.16rem;
          .btn {
            width: 0.89rem;
            height: 0.32rem;
            border-radius: 0.04rem;
            font-size: 0.14rem;
            display: flex;
            justify-content: center;
            align-items: center;
            cursor: pointer;
            margin-right: 0.08rem;
            &.AI {
              @include backgroundColor("mainColor");
              color: #051d28;
            }
            &.del {
              background: red;
              color: #fff;
            }
          }
          .txt {
            height: 0.32rem;
            line-height: 0.32rem;
            @include fontColor("mainColor");
          }
        }
        .table_wrap {
          .imgLook {
            width: 1.2rem;
            height: 0.9rem;
          }
          .red {
            color: #f80000;
          }
          /deep/ .el-table__body tr {
            cursor: pointer;
          }
          /deep/ .el-table__body tr .current-row > td {
            @include backgroundColor("op1MainColor");
          }
        }
        .chooseItem {
          @include backgroundColor("op1MainColor");
          padding: 0.07rem 0.08rem;
          margin-bottom: 0.12rem;
          display: flex;
          justify-content: space-between;
          color: #fff;
          .cancelChoose {
            @include fontColor("mainColor");
            cursor: pointer;
          }
        }
        .pagination {
          width: 100%;
          height: 0.36rem;
          padding-bottom: 0.64rem;
          // align-items: center;
        }
      }
      .showTableList {
        margin-right: -500px;
      }
    }
  }
  .nodata {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }
  .AIType {
    /deep/ .el-radio__label {
      color: #fff;
    }
    .item {
      .name {
        color: #fff;
        margin-bottom: 0.05rem;
        display: inline-block;
      }
    }
  }
  /deep/ .el-table__body tr.current-row > td {
    @include backgroundColor("op1MainColor");
  }
}
/deep/.inputModel {
  background: rgba(5, 29, 40, 1);
  @include borderSolid(1px, "op2MainColor");
  margin-top: 30vh !important;
  font-family: Microsoft YaHei;
  .model-title {
    font-size: 0.16rem;
    font-weight: 300;
    line-height: 0.2rem;
    color: rgba(255, 255, 255, 0.8);
  }
  .el-dialog__headerbtn {
    font-size: 0.16rem;
    height: 0.4rem;
    top: 0;
  }
  .el-dialog__header {
    padding: 0.1rem 0.2rem 0.1rem;
    @include borderSolidBottom(1px, "op3MainColor");
  }
  .el-dialog__body {
    padding: 0.3rem 0.6rem 0.1rem;
  }
  .el-form-item {
    margin-bottom: 0.25rem;
    .el-button {
      float: right;
      font-size: 0.14rem;
      line-height: 0.1rem;
      background: none;
      margin-left: 0.1rem;
      @include fontColor("op6MainColor");
      @include borderSolid(1px, "op2MainColor");
    }
    .el-input {
      font-size: 0.14rem;
    }
    .el-input__inner {
      background: none;
      border-radius: 0;
      color: rgba(255, 255, 255, 0.8);
      @include borderSolid(1px, "op2MainColor");
    }
    .el-input__inner:focus {
      color: rgba(255, 255, 255, 0.9);
      @include borderSolid(1px, "op2MainColor");
    }
  }
}
/deep/.patrolDot_tree .el-tree-node__content {
  padding-right: 0.05rem;
}
/deep/.el-tree-node__content {
  margin-right: 0.1rem;
  font-size: 0.14rem;
}
/deep/.v-modal {
  z-index: 2 !important;
}
::-webkit-scrollbar {
  display: none;
}
</style>