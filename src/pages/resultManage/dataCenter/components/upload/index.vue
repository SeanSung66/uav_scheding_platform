<template>
  <div class="upload">
    <!-- <div class="upload-header">
      <UnitSelect
        v-model="unitValue"
        :unitOptions="unitOptions"
        @change="handleUnitValueChange"
      />
      <el-button
        size="mini"
        @click="showCopyMission"
      >复制任务</el-button>
    </div> -->
    <div class="upload-content">
      <MarkList
        ref="markList"
        :markList="markList"
        :isShowMarkListSetting="true"
        :curMarkItemId="Number(curMarkItem.id)"
        @handle-mark-list-click="handleMarkListClick"
        @handle-add-mark-item="handleAddMarkItem"
        @handle-delete-mark-item="handleDeleteMarkItem"
        @input-limit="inputLimit"
        @handle-cancel-mark-list="handleCancelMarkList"
        @handle-save-mark-list="handleSaveMarkList"
        @handle-unit-value-change="handleUnitValueChange"
      />
      <div class="task-list">
        <div class="title">
          <div class="title_left">
            <i
              @click="handleOpeartion"
              v-if="isDateChoose || isMissionGroupChoose"
              class="el-icon-arrow-left icon"
            />
            <el-dropdown
              trigger="click"
              @command="changeShowType"
              v-if="!isMissionGroupChoose && !isDateChoose"
            >
              <span class="el-dropdown-link">
                {{ showTypeActive }}<i class="el-icon-caret-bottom"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="item in showTypeList"
                  :key="item.key"
                  :command="item.name"
                  :class="showTypeActive === item.name ? 'active' : ''"
                >
                  {{ item.name }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
            <span
              v-if="isMissionGroupChoose || isDateChoose"
              @click="handleOpeartion"
            >返回</span>
          </div>
          <div
            v-if="!isMissionGroupChoose && !isDateChoose"
            class="opeartion"
          >
            <i
              class="el-icon-search icon"
              title="搜索"
              @click="isShowTaskListSearch = !isShowTaskListSearch"
            ></i>
            <img
              :src="require(`../../images/${$store.state.themes}/icon_copyMission.svg`)"
              title="复制任务"
              class="icon"
              @click="showCopyMission"
            >
            <img
              :src="require(`../../images/${$store.state.themes}/icon_batch.svg`)"
              title="批量操作"
              class="icon"
              @click="handleOpeartion"
            >
            <!-- <i
              class="el-icon-delete icon"
              @click="handleOpeartion"
            ></i>
            <img
              class="icon"
              @click="handleOpeartion"
              :src="
                require(`../../../images/${$store.state.themes}/icon_download.svg`)
              "
            /> -->
            <span
              class="btn"
              @click="handleAddTaskListItem"
            >
              <!-- 视频上传按钮 -->
              <!-- <div v-if="typeActive == 1" class="upload-btn" @click="showVideoUpload = true">
                <i class="el-icon-upload"></i>
                <span>上传</span>
              </div> -->
              <i class="el-icon-circle-plus-outline"></i>
              新建任务
            </span>
          </div>
          <div
            v-if="isDateChoose"
            class="del-opeartion"
          >
            <el-button
              size="mini"
              @click="handleSelectedAll"
            >全选</el-button>
            <el-button
              v-if="typeActive === 1"
              size="mini"
              @click="manySetVideoPosterizeTime"
            >视频抽帧</el-button>
            <el-button
              size="mini"
              @click="handleDownloadChecked"
            >下载</el-button>
            <el-button
              size="mini"
              @click="handleDeleteChecked"
            >删除</el-button>
          </div>
          <div
            v-if="isMissionGroupChoose"
            class="del-opeartion"
          >
            <el-button
              v-if="typeActive === 1"
              size="mini"
              @click="manySetVideoPosterizeTime"
            >视频抽帧</el-button>
            <el-button
              size="mini"
              @click="handleDownloadChecked"
            >下载</el-button>
            <el-button
              size="mini"
              @click="handleDeleteChecked"
            >删除</el-button>
          </div>
        </div>
        <div
          v-if="isShowTaskListSearch"
          class="search"
        >
          <el-input
            v-model="taskName"
            placeholder="请输入任务名称"
            suffix-icon="el-icon-search"
            size="mini"
            clearable
            @input="handleTaskNameInput"
          />
        </div>
        <ul
          v-if="!isDateChoose && showTypeActive === '时间排序'"
          class="list"
        >
          <div
            v-for="(item, i) in taskList"
            class="list_item"
            @click="handleTaskListClick(item)"
            :key="i"
            :class="[
              curMissionRecordId === item.missionRecordsId && 'list-active',
            ]"
          >
            <li :data-id="item.missionRecordsId">
              <span>
                <i
                  class="el-icon-document icon"
                  title="有数据"
                  v-if="item.isData"
                ></i>
                <img
                  src="../../images/icon_empty.svg"
                  class="icon"
                  title="无数据"
                  v-else
                  alt=""
                >
                {{ item.name }}
              </span>
              <div @click.stop>
                <el-dropdown
                  trigger="click"
                  @command="
                    (command) => {
                      handleShowTaskMoreOpeartion(command, item, i);
                    }
                  "
                >
                  <i class="el-icon-more"></i>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item command="handelEditTaskListItem">编辑任务</el-dropdown-item>
                    <el-dropdown-item command="handelEditRecords">编辑架次</el-dropdown-item>
                    <el-dropdown-item
                      v-if="typeActive === 1 || typeActive === 2 || typeActive === 3"
                      command="showProperty"
                    >属性</el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </div>
            </li>
            <div class="createTime">{{ item.createTime }}</div>
          </div>
        </ul>
        <MissionGroup
          ref="missionGroup"
          v-if="!isDateChoose && showTypeActive === '任务分组'"
          :tagId="Number(curMarkItem.id)"
          :typeActive="typeActive"
          :taskName="taskName"
          :isMissionGroupChoose="isMissionGroupChoose"
          :isShowTaskListSearch="isShowTaskListSearch"
          @handleTaskListClick="handleTaskListClick"
          @currentMissionRecord="handelCurrentMissionRecord"
          @handleMissionGroupList="handleMissionGroupList"
          @showProperty="showProperty"
        >
        </MissionGroup>
        <el-checkbox-group
          v-if="isDateChoose"
          v-model="checkedTasks"
        >
          <el-checkbox
            v-for="(item, i) in taskList"
            :label="item.missionRecordsId"
            :key="i"
          >{{ item.name }}
          </el-checkbox>
        </el-checkbox-group>
        <el-pagination
          small
          :current-page.sync="page"
          :hide-on-single-page="true"
          :total="total"
          :page-size="limit"
          @current-change="handleTaskListChange"
        ></el-pagination>
      </div>
      <!-- 视频 -->
      <VideoDisplay
        ref="videoDisplay"
        v-if="typeActive === 1"
        :typeActive="typeActive"
        :videoSrtData="videoSrtData"
        :videoData="taskItemData[0]"
        :currentMissionRecord="currentMissionRecord"
        :curTag="curMarkItem"
        :curMissionName="missionName"
        :unitId="unitValue"
        @handle-video-upload="handleVideoUpload"
        @handle-video-download="handleVideoDownload"
        @updateTaskData="getGroupList(1)"
      >
      </VideoDisplay>

      <!-- 点云，正射  -->
      <div
        v-else-if="typeActive === 2 || typeActive === 3"
        class="data-list"
      >
        <div class="title">
          <span>数据</span>
          <div
            class="btn-group"
            v-if="missionName.length"
          >
            <span @click="showPushAnalyse">推送分析</span>
            <span @click="handleCopyAddress">复制地址</span>
            <span @click="handleLinkPhoto">关联任务照片</span>
            <span @click="handleUpload">
              <img
                :src="
                  require(`../../../images/${$store.state.themes}/icon_local_upload.svg`)
                "
                alt="本地上传"
              />
              上传{{ typeActive === 3 ? "点云" : "正射" }}</span>
          </div>
        </div>
        <div class="list-content">
          <div class="list-content-title">
            <span>{{ missionName }} {{ missionCreateTime }}</span>
            <span
              v-if="relatedTaskName"
              class="relation"
            >
              <i class="el-icon-link">已关联: </i>
              <span class="task-name">{{ relatedTaskName }}</span>

              <el-popconfirm
                title="确定取消当前任务照片关联吗？"
                @confirm="cancelRelatedTask"
                @onConfirm="cancelRelatedTask"
              >
                <i
                  slot="reference"
                  class="el-icon-close"
                ></i>
              </el-popconfirm>
            </span>
          </div>
          <Earth
            height="78vh"
            ref="earth"
            :isDefault3D="true"
            :layerConfig="layerConfig"
            :haveLayer="true"
          ></Earth>
        </div>
      </div>
      <!-- 气体数据 -->
      <GasDisplay
        v-else-if="typeActive == 7"
        ref="gasDisplay"
        :haveUpload="true"
        :typeActive="typeActive"
        :zipName="zipName"
        :curMissionName="missionName"
        @handle-upload-success="getGroupList(1)"
      ></GasDisplay>
      <!-- 污染网络 -->
      <PolluteWeb
        v-else-if="typeActive == 8"
        ref="PolluteWeb"
        :typeActive="typeActive"
        :currentMissionRecord="currentMissionRecord"
        :currentDataList="taskItemData"
        :curMarkItem="curMarkItem"
        :unitValue="unitValue"
        @handle-del="handleDel"
        @refresh="getGroupList(1)"
      ></PolluteWeb>
      <div
        v-else
        class="data-list"
      >
        <div class="title">
          <span>数据</span>
          <CommonOperate
            ref="operate"
            v-if="curMissionRecordId"
            :isShowUploadBtn="true"
            :isPanorama="typeActive === 6"
            :isPushAnalyse="typeActive === 0 && !!selectItems.length"
            :isUploadFolder="typeActive === 0"
            :taskItemData="taskItemData"
            @handle-upload="handleUpload"
            @bulk-operation="bulkOperation"
            @select-all="selectAll"
            @remove-all="removeAll"
            @download="download"
            @allDownload="allDownload"
            @handle-panos-desc="handlePanosDesc"
            @showPushAnalyse="showPushAnalyse"
            @del="del"
            @handle-upload-folder="handleUploadFolder"
          />

        </div>
        <div class="content">
          <CommonDataContent
            ref="dataContent"
            :isPanorama="false"
            :isSelectAll="isSelectAll"
            :isRemoveAll="isRemoveAll"
            :isBulkOperation="isBulkOperation"
            :imageDataList="taskItemData"
            :typeActive="typeActive"
            :currentMissionRecord="currentMissionRecord"
            @handle-desc="handleDesc"
            @handle-edit="handleEdit"
            @handle-del="handleDel"
            @handle-download="handleDownload"
            @handle-select-item="handleSelectItem"
            @handle-show-property="showProperty"
          />

          <ManagePanoramaDesc
            v-if="isShowPanoramaDesc"
            :panosDescItems="selectItems"
            :paroramaInfo="updateImageDate"
            @panorama-desc-back="parnoramaDescBack"
          />

          <el-pagination
            small
            layout="total, prev, pager, next"
            :hide-on-single-page="true"
            :current-page.sync="taskDataPage"
            :total="taskDataToTal"
            :page-size="taskDataLimit"
            @current-change="handleTaskDataChange"
          >
          </el-pagination>
        </div>
      </div>

    </div>

    <CommonUploadDialog
      :isUpload="isUpload"
      :isUploading="isUploading"
      :isShowUploadDialog="isShowUploadDialog"
      :updateImageDate="updateImageDate"
      :typeActive="typeActive"
      :currentMissionRecord="currentMissionRecord"
      @handle-upload-dialog-cancel="handleUploadDialogCancel"
      @handle-upload-dialog-confirm="handleUploadDialogConfirm"
    />

    <el-dialog
      class="mapDialog"
      :title="mapDialogTitle[typeActive]"
      :visible.sync="showDialog"
      center
      :append-to-body="false"
    >
      <!-- v-if showDialog在每次重选数据关闭弹框时关掉地图，要不然没数据时上次的数据会留存  -->
      <VideoEarth
        v-if="showDialog"
        ref="earth"
        height="78vh"
        :isDefault3D="true"
        :layerConfig="layerConfig"
        :haveLayer="true"
      ></VideoEarth>
      <VideoPlayer
        v-if="typeActive === 1 && showDialog"
        :options="{
          sources: [
            {
              src: `http://${wsBaseUrl}${taskItemData[0].videoUrl}`,
              type: 'video/mp4',
            },
          ],
        }"
      >
      </VideoPlayer>
    </el-dialog>
    <!-- 查看图片 -->
    <div
      id="images"
      v-viewer="{url: 'data-src'}"
      v-show="false"
    >
      <img
        v-for="(item, index) in showBigImgList"
        :key="index"
        :src="item.thumbnailUrl"
        :data-src="item.photoUrl"
        alt=""
      />
    </div>
    <PushAnalyse
      v-if="isShowPushAnalyse"
      :isShowPushAnalyse.sync="isShowPushAnalyse"
      :chooseList="selectItems"
      :unitId="unitValue"
      :tagId="Number(curMarkItem.id)"
      :typeActive="typeActive"
      :pointId="pointId"
    >
    </PushAnalyse>
    <!-- 视频及轨迹上传 -->
    <VideoUpload
      v-if="typeActive === 1"
      :visible="showVideoUpload"
      :haveVideo="haveVideo"
      :currentMissionRecord="currentMissionRecord"
      :videoSrtData="videoSrtData"
      @handle-upload-dialog-confirm="handleUploadDialogConfirm"
      @handle-close-videoUpload="handleCloseVideoUpload"
      @handle-upload-srt="handleUploadSrt"
      @handle-srt-success="handleSrtSuccess"
    ></VideoUpload>
    <CreateTaskDialog
      v-if="visibleCreateTask"
      :visible="visibleCreateTask"
      :typeActive="typeActive"
      :tagId="curMarkItem.id"
      :editMission="editMission"
      :editMissionRecords="editMissionRecords"
      @handle-cancel="visibleCreateTask = false"
      @handle-save="handleSave"
      @handle-edit="handleEditMissionRecord"
    />
    <LinkPhoto
      :visible="visibleLinkPhoto"
      @handle-cancel="visibleLinkPhoto = false"
      @handle-confirm="handleConfirm"
    />
    <CopyMission
      v-if="isShowCopyMission"
      :isShowCopyMission.sync="isShowCopyMission"
      :markList="markList"
      :curMarkItem="curMarkItem"
      :typeActive="typeActive"
      @refresh="getGroupList(1)"
    >
    </CopyMission>
    <ShowProperty
      v-if="isShowProperty"
      :isShowProperty.sync="isShowProperty"
      :curTaskData="currentShowPropertyData"
      :typeActive="typeActive"
      :currentMissionRecord="currentMissionRecord"
    >
    </ShowProperty>
    <!-- 设置视频推帧 -->
    <SetVideoPosterizeTime
      v-if="isManySetVideoPosterizeTime"
      :videoList="posterizeTimeVideoList"
      :isShowSetVideoPosterizeTime.sync="isManySetVideoPosterizeTime"
    >
    </SetVideoPosterizeTime>
  </div>
</template>

<script>
import Earth from "@/pages/air-plan/components/earth.vue";
import VideoEarth from "@/pages/air-plan/components/earth-center.vue";
import CommonOperate from "@/pages/data-manage/components/common/CommonOperate";
import CommonDataContent from "@/pages/data-manage/components/common/CommonDataContent";
import CommonUploadDialog from "@/pages/data-manage/components/common/CommonUploadDialog";
import ManagePanoramaDesc from "@/pages/data-manage/components/ManagePanoramaDesc";
import PushAnalyse from "../pushAnalyse";
import MissionGroup from "./components/uploadMissionGroup";
import VideoPlayer from "../auto/components/VideoPlayer";
// import UnitSelect from "./components/unitSelect.vue";
import MarkList from "./components/markList";
import VideoUpload from "./components/videoUpload.vue";
import VideoMap from "./components/videoMap";
import VideoDisplay from "./components/videoDisplay.vue";
import CopyMission from "./components/copyMission";
import CreateTaskDialog from "./components/createTaskDialog";
import GasDisplay from "./components/gasDisplay.vue";
import PolluteWeb from "./components/polluteWeb/polluteWeb";
import ShowProperty from "../showProperty";
import { UrlTemplateImageryProvider } from "cesium";
import { showTypeList } from "../../../config";
import { mapState, mapMutations, createLogger } from "vuex";
import { debounce } from "@/units.js";

export default {
  name: "Upload",
  props: {
    typeActive: {
      type: Number,
      default: 0
    }
  },
  components: {
    CommonOperate,
    CommonDataContent,
    CommonUploadDialog,
    VideoPlayer,
    Earth,
    // ManagePanorama
    ManagePanoramaDesc,
    PushAnalyse,
    // UnitSelect,
    MarkList,
    MissionGroup,
    VideoUpload,
    CreateTaskDialog,
    ShowProperty,
    SetVideoPosterizeTime: () =>
      import("../videoPosterizeTime/setVideoPosterizeTime"),
    VideoEarth,
    VideoMap,
    VideoDisplay,
    CopyMission,
    GasDisplay,
    PolluteWeb,
    LinkPhoto: () => import("../linkPhoto")
  },
  data() {
    return {
      groupList: [],
      missionName: "",
      missionCreateTime: "",
      relatedTaskName: "",
      visibleLinkPhoto: false,
      visibleCreateTask: false,
      showDialog: false,
      isUpdateOrAddTags: false,
      isShowTaskListSearch: false,
      isDateChoose: false, // 时间排序的批量操作
      isShowTaskListAddModal: false,
      taskName: "",
      unitValue: 0,
      // unitOptions: [],
      curMarkItem: {},
      markList: [],
      curTaskItemId: null,
      curMissionRecordId: null,
      taskList: [],
      checkedTasks: [],
      taskItemData: [],
      prevTaskItemData: [],
      photoBtn: false,
      chooseModel: false,
      page: 1,
      limit: 15,
      total: 0,
      taskDataPage: 1,
      taskDataToTal: 0,
      taskDataLimit: 12,
      chooseList: [],
      isShowPanoramaDesc: false,
      isSelectAll: false,
      isRemoveAll: false,
      isBulkOperation: false,
      selectItems: [],
      isUpload: false,
      isUploading: false,
      isShowUploadDialog: false,
      updateImageDate: {},
      showBigImgList: [], // 放大的照片列表
      mapDialogTitle: [
        "",
        "视频查看",
        "正射预览",
        "点云预览",
        "倾斜预览",
        "矢量预览",
        "全景预览"
      ],
      jsonUrl: "",
      copyUrl: "",
      isShowPushAnalyse: false, // 是否展开推送分析
      isShowOverflowAuto: false,
      showTypeList: showTypeList, // 任务展示形式
      showTypeActive: "任务分组", // 当前任务展示的形式
      isMissionGroupChoose: false, // 任务分组是否批量操作
      pointId: -1,
      videoId: null,
      showVideoUpload: false, // 视频上传弹框显示
      haveVideo: true, // 上传文件是否包含视频
      activeVideoTab: "video",
      videoTabList: [
        {
          key: "video",
          label: "视频展示"
        },
        {
          key: "map",
          label: "地图展示"
        }
      ],
      videoBtnList: [
        {
          key: "srt",
          label: "上传轨迹"
        },
        {
          key: "video",
          label: "上传视频"
        }
      ],
      isShowSetVideoPosterizeTime: false, // 显示视频抽帧设置
      videoSrtData: null, // 视频及轨迹数据
      currentMissionRecord: null, // 当前选择的任务架次信息
      editMission: {}, // 当前编辑的任务
      editMissionRecords: {}, // 当前编辑的架次
      isShowCopyMission: false, // 显示复制任务弹窗
      isShowProperty: false, // 显示属性
      currentShowPropertyData: {}, // 当前展示属性的数据
      isManySetVideoPosterizeTime: false, // 是否展示批量视频抽帧
      posterizeTimeVideoList: [], // 进行批量抽帧的视频列表
      pic: `http://${this.wsBaseUrl}`
    };
  },
  async mounted() {
    // await this.getUnitList();
    // await this.getGroupList();
  },
  computed: {
    ...mapState(["uploadCompleted"]),
    zipName() {
      return `${this.curMarkItem.name}_${(this.currentMissionRecord &&
        this.currentMissionRecord.name) ||
        ""}_${(this.currentMissionRecord &&
        this.currentMissionRecord.createTime) ||
        ""}_气体检测报告`;
    },
    layerConfig() {
      return {
        styleObj: {
          right: this.isShowLayerManage ? "3.1rem" : ".15rem",
          bottom: ".15rem"
        },
        layerOperationConfigType: "live",
        alpha: true
      };
    }
  },
  watch: {
    typeActive(nextValue, prevValue) {
      this.isShowTaskListSearch = false;
      this.isDateChoose = false;

      this.taskName = "";
      if (this.$refs.operate) {
        this.$refs.operate.isBulkOperation = false;
      }

      if (this.$refs.dataContent) {
        this.$refs.dataContent.activeIndex = null;
      }

      if (prevValue === 2 || prevValue === 3 || prevValue === 4) {
        let typeMap = {
          2: 0,
          3: 2,
          4: 2
        };

        if (this.prevTaskItemData.length) {
          this.$refs.earth &&
            this.$refs.earth.delentities(
              this.prevTaskItemData[0].id,
              typeMap[prevValue]
            );
        }

        this.missionName = "";
        this.missionCreateTime = "";
      }

      if (nextValue !== 0 && nextValue !== 1 && nextValue !== 7) {
        this.getGroupList();
      } else {
        this.$nextTick(() => {
          this.refreshMissionList();
        });
      }
    },
    uploadCompleted(nextValue) {
      if (nextValue) {
        this.setUploadNotCompleted();
        this.getGroupList(1);
      }
    }
  },
  methods: {
    ...mapMutations([
      "addFiles",
      "addManyFiles",
      "showGlobalUploader",
      "setUploadNotCompleted",
      "setPonitClondUploadComplete",
      "changePhotoUploadMode",
      "changePhotoUploadFolderMode"
    ]),
    // 批量视频抽帧
    async manySetVideoPosterizeTime() {
      let chooseList =
        this.showTypeActive === "时间排序"
          ? this.checkedTasks
          : this.$refs.missionGroup.chooseRecordList;
      if (!chooseList.length) {
        this.$message.warning("请选择架次", 2000);
        return;
      }
      const allQuery = [];
      chooseList.forEach(id => {
        allQuery.push(this.getTaskDataList(id));
      });
      this.posterizeTimeVideoList = [];
      // 等待所有接口返回
      await Promise.all(allQuery).then(res => {
        if (res.length) {
          res.forEach(resItem => {
            this.posterizeTimeVideoList = this.posterizeTimeVideoList.concat(
              resItem.records
            );
          });
          if (this.posterizeTimeVideoList.length) {
            this.isManySetVideoPosterizeTime = true;
          } else {
            this.$message.warning("所选的架次没有视频可以进行抽帧", 2000);
          }
        } else {
          this.posterizeTimeVideoList = [];
        }
      });
    },
    // 取消关联
    cancelRelatedTask() {
      const data = {
        dataId: this.taskItemData[0].id,
        dataType: this.typeActive
      };
      this.$get("/dataCenter/deletedRelated", data).then(res => {
        const { code, msg } = res;
        if (code == 20000) {
          this.relatedTaskName = null;
        } else {
          this.$message.error(msg, 2000);
        }
      });
    },
    handelCurrentMissionRecord(item) {
      this.$emit("currentMissionRecordData", item);
    },
    handleCloseVideoUpload() {
      this.showVideoUpload = false;
    },
    handleSrtSuccess() {
      this.getTaskDataList();
    },
    // 监听分组列表变化
    handleMissionGroupList(groupList) {
      this.groupList = groupList;
      if (!groupList.length) {
        this.taskDataToTal = 0;
        this.taskItemData = [];
        this.videoSrtData = {};
        this.$refs.gasDisplay && this.$refs.gasDisplay.handleAirData([]);
      }
    },
    changeVideoTab({ key }) {
      this.activeVideoTab = key;
    },
    handleVideoUpload(key, videoId) {
      if (key == "video") { 
        this.haveVideo = true;
      } else {
        if (this.videoSrtData && this.videoSrtData.videoUrl) {
          this.haveVideo = false;
        } else {
          this.$message.warning("请先上传视频", 2000);
          return;
        }
      }
      this.videoId = videoId;
      this.showVideoUpload = true;
    },
    // 展示属性
    showProperty(data) {
      this.isShowProperty = true;
      if (this.typeActive === 0 || this.typeActive === 6) {
        this.currentShowPropertyData = data;
      } else {
        this.currentShowPropertyData = this.taskItemData[0];
      }
    },
    // 下载视频
    handleVideoDownload({ videoData, missionData }) {
      this.handleDownload(videoData.id, videoData);
    },
    // 点击操作
    handleOpeartion() {
      if (this.showTypeActive === "时间排序") {
        this.isDateChoose = !this.isDateChoose;
      } else {
        this.isMissionGroupChoose = !this.isMissionGroupChoose;
      }
    },
    // 改变任务展示形式
    changeShowType(name) {
      this.showTypeActive = name;
      name === "时间排序"
        ? this.getTaskList()
        : this.$nextTick(() => {
            this.$refs.missionGroup.getMissionGroupList();
          });
    },
    addNewViewer() {
      let viewer = new Cesium.Viewer("newCesiumContainer", {
        animation: false,
        baseLayerPicker: false,
        fullscreenButton: false,
        geocoder: false,
        homeButton: false,
        infoBox: false, //矢量点选的信息栏
        sceneModePicker: false,
        selectionIndicator: false,
        timeline: false,
        shouldAnimate: true,
        navigationHelpButton: false,
        CreditsDisplay: false,
        contextOptions: {
          webgl: {
            alpha: true,
            depth: true,
            stencil: true,
            antialias: true,
            premultipliedAlpha: true,
            //通过canvas.toDataURL()实现截图需要将该项设置为true
            preserveDrawingBuffer: true,
            failIfMajorPerformanceCaveat: true
          }
        },
        imageryProvider: new UrlTemplateImageryProvider({
          url:
            "https://www.gzzkyt.cn:8092/img/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
          maximumLevel: 18,
          subdomains: "0123",
          credit: "© Analytical Graphics, Inc.",
          hasAlphaChannel: false,
          tilingScheme: new Cesium.WebMercatorTilingScheme()
        })
      });
      let tileset = new Cesium.Cesium3DTileset({
        url: this.jsonUrl
      });
      tileset.style = new Cesium.Cesium3DTileStyle({
        pointSize: "3",
        skipLevelOfDetail: false,
        baseScreenSpaceError: 1024,
        skipScreenSpaceErrorFactor: 16,
        skipLevels: 2,
        immediatelyLoadDesiredLevelOfDetail: true,
        cullWithChildrenBounds: true,
        maximumScreenSpaceError: 0.1
      });

      viewer.scene.primitives.add(tileset);
      viewer.flyTo(tileset, { duration: 1.0 });
    },
    // async getUnitList() {
    //   const { code, param, msg } = await this.$post("/sysUnit/listSysUnitBy", {
    //     pageSize: 999,
    //     pageNo: 1
    //   });
    //   if (code === 20000) {
    //     this.unitOptions = param.sysUnitEntityIPage.records.map(item => ({
    //       label: item.name,
    //       value: item.id
    //     }));
    //     this.unitValue = this.unitOptions[0].value;
    //   } else {
    //     this.$message.error(msg);
    //   }
    // },
    // 获取标签列表
    async getGroupList(refresh) {
      const { code, param, msg } = await this.$post("/sysTag/listSysTagBy", {
        unitId: this.unitValue,
        dataType: this.typeActive
      });
      if (code === 20000) {
        let markList = param.sysTagEntityList;
        this.markList = markList.sort((a, b) => a.seq - b.seq);
        this.curMarkItem =
          refresh && JSON.stringify(this.curMarkItem) !== "{}"
            ? this.curMarkItem
            : this.markList[0];
        this.$nextTick(() => {
          this.refreshMissionList(refresh);
        });
      } else {
        this.$message.error(msg);
      }
    },
    async getTaskList(refresh) {
      const { code, param, msg } = await this.$get(
        `/dataCenter/getTask?name=${this.taskName}&tagId=${this.curMarkItem.id}&dataType=${this.typeActive}&page=${this.page}&limit=${this.limit}`
      );
      if (code === 20000) {
        this.taskList = param.page.records;
        this.total = param.page.total;
        this.taskDataPage = 1;
        if (this.taskList.length) {
          this.curTaskItemId =
            refresh && this.curTaskItemId
              ? this.curTaskItemId
              : this.taskList[0].missionId;
          this.curMissionRecordId =
            refresh && this.curMissionRecordId
              ? this.curMissionRecordId
              : this.taskList[0].missionRecordsId;
          this.getTaskDataList();
        } else {
          this.taskDataToTal = 0;
          this.taskItemData = [];
          if (this.typeActive == 1) {
            this.videoSrtData = {};
          }
        }
      } else {
        this.$message.error(msg);
      }
    },
    async getTaskDataList(recordId) {
      if (this.typeActive == 7) {
        this.$refs.gasDisplay &&
          this.$refs.gasDisplay.getAirData(this.curMissionRecordId);
        return;
      }
      let missionRecordsId =
        typeof recordId === "number" ? recordId : this.curMissionRecordId;
      const { code, param, msg } = await this.$get(
        `/dataCenter/getDataPage?missionId=${this.curTaskItemId}&missionRecordsId=${missionRecordsId}&dataType=${this.typeActive}&page=${this.taskDataPage}&limit=${this.taskDataLimit}`
      );
      if (code === 20000) {
        // 架次id是否是传进来的(批量抽帧)
        if (typeof recordId === "number") {
          return param.data;
        } else {
          this.prevTaskItemData = param.data.records;
          this.taskItemData = param.data.records;
          if(this.typeActive == 0){
            let imgTypeList = ['jpg', 'jpeg', 'png', 'tiff', 'gif', 'tif']
            if(this.taskItemData.length){
              this.taskItemData = this.taskItemData.filter(item => {
                if(item.thumbnailName){
                  return imgTypeList.indexOf(item.thumbnailName.split('.')[item.thumbnailName.split('.').length -1]) !== -1
                }else{
                  return true
                }
              })
            }
          }
          this.taskDataToTal = param.data.total;
          this.relatedTaskName = param.data.records.length
            ? param.data.records[0].relatedTaskName
            : null;
          if (this.typeActive == 1) {
            const { records } = param.data;
            this.videoSrtData = records[0];
          }
        }
      } else {
        if (typeof recordId === "number") {
          return {};
        } else {
          this.taskDataToTal = 0;
          this.taskItemData = [];
          this.relatedTaskName = null;
          this.$message.error(msg);
          if (this.typeActive == 1) {
            this.videoSrtData = {};
          }
        }
      }
    },
    handleUnitValueChange(val) {
      this.unitValue = val;
      this.getGroupList();
    },
    handleAddMarkItem() {
      this.markList.push({
        name: "",
        seq: this.markList.length + 1,
        unitId: this.unitValue
      });
    },
    handleDeleteMarkItem(index) {
      this.markList = this.markList.filter((item, i) => index != i);
    },
    handleCancelMarkList() {
      this.markList = this.markList.filter(item => item.name && item.id);
    },
    async handleSaveMarkList(tempMarkList) {
      this.markList = tempMarkList
        .filter(item => item.name)
        .map((item, i) => ({
          ...item,
          seq: i
        }));
      const { code, msg } = await this.$post("sysTag/saveSysTag", {
        unitId: this.unitValue,
        sysTagEntityList: this.markList
      });

      if (code === 20000) {
        this.$refs.markList.isUpdateOrAddTags = !this.$refs.markList
          .isUpdateOrAddTags;
        this.getGroupList();
        this.$message.success("操作成功");
      } else {
        this.$message.error(msg);
      }
    },
    inputLimit(data, i, list) {
      let value = { ...data };
      value.name = value.name.replace(/[^\a-\z\A-\Z0-9\u4E00-\u9FA5]/g, "");
      value.name = value.name.replace(
        /[`~!@#$%^&*()_\-+=<>?:"{}|,.\/;'\\[\]·~！@#￥%……&*（）——\-+={}|《》？：“”【】、；‘’，。、]/g,
        ""
      );
      let newList = list.map(item => {
        if (item.seq === data.seq) {
          return value;
        } else {
          return item;
        }
      });
      this.markList = newList;
    },
    async handleMarkListClick(item) {
      if (this.$refs.dataContent) {
        this.$refs.dataContent.activeIndex = null;
      }

      this.removeEntities();

      this.curMarkItem = item;
      this.page = 0;
      this.total = 0;
      this.taskDataToTal = 0;
      this.taskDataPage = 0;
      this.missionName = "";
      this.missionCreateTime = "";

      this.$nextTick(() => {
        this.taskItemData = [];
        this.refreshMissionList();
      });
    },
    removeEntities() {
      if (this.taskItemData.length) {
        // 0：正射， 2：点云
        let typeMap = {
          2: 0,
          3: 2,
          4: 2
        };
        this.$refs.earth &&
          this.$refs.earth.delentities(
            this.taskItemData[0].id,
            typeMap[this.typeActive]
          );
      }
    },
    async handleTaskListClick(item) {
      this.removeEntities();
      this.currentMissionRecord = item;
      if (!item) {
        this.curTaskItemId = null;
        this.curMissionRecordId = null;
        this.missionName = "";
        this.missionCreateTime = "";
        return;
      }
      this.curTaskItemId = item.missionId;
      this.curMissionRecordId = item.missionRecordsId;
      this.missionName = item.name;
      this.missionCreateTime = item.createTime;
      this.taskDataPage = 1;
      await this.getTaskDataList();
      if (this.$refs.videoDisplay) {
        this.$refs.videoDisplay.isShowPosterizePhoto = false;
      }

      if (this.taskItemData.length) {
        const [taskData] = this.taskItemData;
        this.jsonUrl = this.baseUrl.slice(0, -10) + taskData.keyUrl;
        this.copyUrl = window.location.origin + taskData.keyUrl;
        this.pointId = taskData.id;
        this.relatedTaskName = taskData.relatedTaskName;
        switch (this.typeActive) {
          case 0:
            {
              this.showBigImgList = [
                {
                  thumbnailUrl: taskData.thumbnailUrl,
                  photoUrl: taskData.photoUrl
                }
              ];
              // const viewer = this.$el.querySelector("#images").$viewer;
              // viewer.show();
            }
            break;
          case 2:
            {
              // let metaUrl = window.location.origin + taskData.jsonUrl;
              let metaUrl = this.baseUrl.slice(0, -10) + taskData.jsonUrl;
              if (metaUrl) {
                fetch(metaUrl)
                  .then(res => {
                    return res.json();
                  })
                  .then(({ bounds }) => {
                    this.$refs.earth.orthophoto(
                      this.jsonUrl,
                      taskData.id,
                      undefined
                    );
                    this.$refs.earth.flyToReactangle(bounds, 2);
                  });
              }
            }
            break;
          case 3 || 4:
            {
              this.$refs.earth.addModel(
                {
                  modelDirPath: this.jsonUrl,
                  modelExtraParam: 0,
                  fly: true
                },
                taskData.id
              );
              this.$refs.earth.flyToEntity(
                this.$refs.earth.stores[taskData.id],
                2
              );
            }
            break;
          // case 5:
          //   {
          //     this.$refs.earth.toggleKml(taskData.id, this.jsonUrl);
          //     this.$refs.earth.flyToEntity(
          //       this.$refs.earth.stores[taskData.id],
          //       2
          //     );
          //   }
          //   break;
          // case 6:
          //   break;
        }
      }
    },
    // 刷新任务列表
    refreshMissionList(refresh) {
      this.showTypeActive === "时间排序"
        ? this.getTaskList(refresh)
        : this.$refs.missionGroup.getMissionGroupList(null, refresh);
    },
    handleTaskNameInput: debounce(function() {
      this.refreshMissionList();
    }, 300),
    handleTaskListChange(curPage) {
      this.page = curPage;
      this.getTaskList();
    },
    handleTaskDataChange(curPage) {
      this.taskDataPage = curPage;
      this.getTaskDataList();
    },
    handleShowTaskMoreOpeartion(methodName, item, i) {
      this[methodName](item, i);
    },
    handleSelectedAll() {
      this.checkedTasks = this.taskList.map(item => item.missionRecordsId);
    },
    // 批量下载
    handleDownloadChecked() {
      let downList =
        this.showTypeActive === "时间排序"
          ? this.checkedTasks
          : this.$refs.missionGroup.chooseRecordList;
      if (!downList.length) {
        this.$message({
          message: "请选择需要操作的项",
          type: "error",
          duration: 2000
        });
        return;
      }
      // 照片视频下载
      if (
        this.typeActive === 0 ||
        this.typeActive === 1 ||
        this.typeActive === 8
      ) {
        window.location.href =
          // localStorage.getItem('photoPrefix') +
          this.baseUrl +
          `/dataCenter/downloadByRecordIds?dataType=${
            this.typeActive
          }&missionRecordIds=${downList.join(",")}`;
      } else {
        console.log("调用下载接口");
        downList.forEach(item => {
          window.location.href =
            localStorage.getItem('photoPrefix') +
            `/dataCenter/downloadData?dataType=${this.typeActive}&missionRecordId=${item}`;
        });
      }
    },
    // 删除
    handleDeleteChecked() {
      this.$confirm("此操作将永久删除该任务, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(async () => {
        let delList =
          this.showTypeActive === "时间排序"
            ? this.checkedTasks
            : this.$refs.missionGroup.chooseRecordList;
        const { code, msg } = await this.$post("/dataCenter/delTask", {
          dataType: this.typeActive,
          missionRecordsIds: delList
        });
        if (code === 20000) {
          this.removeEntities();
          this.getGroupList(1);
          if (this.showTypeActive === "时间排序") {
            this.currentMissionRecord = null;
            this.curTaskItemId = null;
            this.curMissionRecordId = null;
            this.missionName = "";
            this.missionCreateTime = "";
          } else {
            this.$refs.missionGroup.chooseMissionRecord(null);
          }
          this.$message.success("操作成功");
        } else {
          this.$message.error(msg);
        }
      });
    },
    // 点击编辑架次
    handelEditRecords(mission) {
      this.editMission = {
        taskName: mission.name
      };
      this.editMissionRecords = mission;
      this.visibleCreateTask = true;
    },
    handelEditTaskListItem({ name, missionRecordsId }, i) {
      this.$prompt("请输入任务名称", "修改任务", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        inputValue: name
      }).then(async ({ value }) => {
        const { code, msg } = await this.$get(
          `/dataCenter/changeName?name=${value}&missionRecordsId=${missionRecordsId}`
        );
        if (code === 20000) {
          // this.$set(this.taskList, i, {
          //   ...this.taskList[i],
          //   name: value
          // });
          this.getTaskList();
          this.$message.success("操作成功");
        } else {
          this.$message.error(msg);
        }
      });
    },
    handleAddTaskListItem() {
      if (JSON.stringify(this.curMarkItem) === "{}")
        return this.$message.warning("请先选择标签");

      this.visibleCreateTask = true;
    },
    handleUpload() {
      if (!this.taskList.length && !this.groupList.length) {
        return this.$message.error("请先新建任务列表！");
      }

      if (this.typeActive !== 0) {
        this.isShowUploadDialog = true;
      } else {
        let info = {
          unitId: this.unitValue,
          type: this.typeActive,
          missionId: this.curTaskItemId,
          missionRecordsId: this.curMissionRecordId,
          tagId: this.curMarkItem.id
        };
        this.addManyFiles(info);
        this.showGlobalUploader();
        this.changePhotoUploadMode();
      }
    },
    handleUploadFolder() {
      if (!this.taskList.length && !this.groupList.length) {
        return this.$message.error("请先新建任务列表！");
      }

      let info = {
        unitId: this.unitValue,
        type: this.typeActive,
        missionId: this.curTaskItemId,
        missionRecordsId: this.curMissionRecordId,
        tagId: this.curMarkItem.id
      };
      this.addManyFiles(info);
      this.showGlobalUploader();
      this.changePhotoUploadFolderMode();
    },
    bulkOperation(flag) {
      this.isBulkOperation = flag;
    },
    selectAll(isSelectAll) {
      this.isSelectAll = isSelectAll;
      this.isRemoveAll = false;
    },
    removeAll(isRemoveAll) {
      this.isRemoveAll = isRemoveAll;
    },
    handlePanosDesc() {
      if (this.selectItems.length) {
        this.isShowPanoramaDesc = true;
      }
    },
    // 推送分析
    showPushAnalyse() {
      this.isShowPushAnalyse = true;
    },
    del() {
      if (!this.selectItems.length) {
        this.$message.warning("请选择删除项！");
        return;
      }
      this.$confirm("此操作将永久删除该任务, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(async () => {
        this.delImageDataItems(this.selectItems.map(item => item.id));
      });
    },
    async delImageDataItems(ids) {
      const { code, msg } = await this.$post("/dataCenter/delData", {
        ids,
        dataType: this.typeActive
      });

      if (code === 20000) {
        this.getGroupList(1);
        this.$message.success("删除成功");
      } else {
        this.$message.error(msg);
      }
    },
    allDownload() {
      if (
        this.typeActive === 0 ||
        this.typeActive === 1 ||
        this.typeActive === 8
      ) {
        // debugger
        window.location.href =
          // localStorage.getItem('photoPrefix') +
          this.baseUrl +
          `/dataCenter/downloadByRecordIds?dataType=${this.typeActive}&missionRecordIds=${this.curMissionRecordId}`;
      } else if (this.typeActive === 6) {
        let ids = this.taskItemData.map(item => item.id).join(",");
        window.location.href =
          localStorage.getItem('photoPrefix') +
          `dataCenter/download/panorama?ids=${ids}&isAll=true&missionRecordsId=${this.curMissionRecordId}`;
      } else {
        window.location.href =
          localStorage.getItem('photoPrefix') +
          `dataCenter/downloadData?dataType=${this.typeActive}&missionRecordId=${this.curMissionRecordId}`;
      }
    },
    download() {
      if (!this.selectItems.length) {
        this.$message({
          message: "请选择需要操作的项",
          type: "error",
          duration: 2000
        });
        return;
      }
      // 照片视频下载
      if (this.typeActive === 0 || this.typeActive === 1) {
        let idList = this.selectItems.map(item => {
          return item.id;
        });
        let url =
          this.typeActive === 0
            ? "missionPhoto/result/downloadPic"
            : "missionVideo/result/downloadVideo";
        const sliceNum = 100;
        for (let i = 0; i < idList.length / sliceNum; i++) {
          let finalIdListItem = idList.slice(
            i * sliceNum,
            i * sliceNum + sliceNum
          );
          // setTimeout(() => {
          //   window.open = localStorage.getItem('photoPrefix') + `/missionPhoto/result/downloadPic?isAll=false&missionRecordsId=${this.missionRecordsId}&ids=${finalIdListItem.join(',')}`
          // },500)
          setTimeout(() => {
            const iframe = document.createElement("iframe");
            iframe.style.display = "none"; // 防止影响页面
            iframe.style.height = 0; // 防止影响页面
            iframe.src =
              // localStorage.getItem('photoPrefix') +
              this.baseUrl +
              `${url}?isAll=false&missionRecordsId=${
                this.curMissionRecordId
              }&ids=${finalIdListItem.join(",")}`;
            document.body.appendChild(iframe); // 这一行必须，iframe挂在到dom树上才会发请求
            // 不能马上将iframe进行删除，否者会出现马上取消的情况
            setTimeout(() => {
              iframe.remove();
            }, 5 * 60 * 1000);
          }, 500);
        }
        // window.location.href =
        //   localStorage.getItem('photoPrefix') +
        //   `${url}?isAll=false&missionRecordsId=${
        //     this.curMissionRecordId
        //   }&ids=${idList.join(",")}`;
      } else if (this.typeActive === 6) {
        let ids = this.selectItems.map(item => item.id).join(",");
        window.location.href =
          localStorage.getItem('photoPrefix') +
          `dataCenter/download/panorama?ids=${ids}&isAll=false&missionRecordsId=${this.curMissionRecordId}`;
      } else {
        this.selectItems.forEach(item => {
          window.location.href =
            localStorage.getItem('photoPrefix') +
            `dataCenter/downloadData?dataType=${this.typeActive}&missionRecordId=${item.missionRecordsId}`;
        });
      }
    },
    handleDownload(id, item) {
      // 照片视频下载
      if (this.typeActive === 0 || this.typeActive === 1) {
        let url =
          this.typeActive === 0
            ? "missionPhoto/result/downloadPic"
            : "missionVideo/result/downloadVideo";
        window.location.href =
          localStorage.getItem('photoPrefix') +
          `${url}?isAll=false&missionRecordsId=${this.curMissionRecordId}&ids=${id}`;
      } else if (this.typeActive === 6) {
        window.location.href =
          localStorage.getItem('photoPrefix') +
          `dataCenter/download/panorama?ids=${id}&isAll=false&missionRecordsId=${this.curMissionRecordId}`;
      } else {
        window.location.href =
          localStorage.getItem('photoPrefix') +
          `dataCenter/downloadData?dataType=${this.typeActive}&missionRecordId=${item.missionRecordsId}`;
      }
    },
    handleCopyAddress() {
      let aux = document.createElement("input");
      aux.setAttribute("value", this.copyUrl);
      document.body.appendChild(aux);
      aux.select();
      document.execCommand("copy");
      document.body.removeChild(aux);
      this.$message.success("复制地址成功");
    },
    handleLinkPhoto() {
      this.visibleLinkPhoto = true;
    },
    async handleConfirm(item) {
      const { id, missionRecordIds, missionRecordsId } = item;
      const tempId = id || missionRecordIds || missionRecordsId;
      const { code, msg } = await this.$get(
        `/dataCenter/relatedDataRecordIds?dataId=${this.pointId}&missionRecordId=${tempId}&dataType=${this.typeActive}`
      );

      if (code === 20000) {
        this.visibleLinkPhoto = false;
        this.getTaskDataList();
        this.$message.success("关联成功");
      } else {
        this.$message.error(msg);
      }
    },
    // 修改架次
    async handleEditMissionRecord(taskForm) {
      const { code, msg } = await this.$post("/dataCenter/updateMission", {
        ...taskForm,
        tagId: this.curMarkItem.id,
        dataType: this.typeActive
      });
      if (code === 20000) {
        this.visibleCreateTask = false;
        this.getTaskList();
        this.$message.success("操作成功");
      } else {
        this.$message.error(msg);
      }
    },
    async handleSave(taskForm) {
      const { code, msg } = await this.$post("/dataCenter/saveTask", {
        ...taskForm,
        tagId: this.curMarkItem.id,
        dataType: this.typeActive
      });
      if (code === 20000) {
        this.visibleCreateTask = false;
        let missionObj = {
          mission: taskForm.names[0],
          createTime: taskForm.createTime
        };
        this.getGroupList(1);
        this.$message.success("操作成功");
      } else {
        this.$message.error(msg);
      }
    },
    handleSelectItem(selectItems) {
      this.selectItems = selectItems;
      this.isSelectAll = false;
      this.isRemoveAll = false;
    },
    parnoramaDescBack() {
      this.isShowPanoramaDesc = false;
    },
    handleDesc(id, item, index) {
      this.taskItemData.forEach(item => {
        if (item.id == id) {
          // this.jsonUrl = localStorage.getItem('photoPrefix').slice(0, -10) + item.keyUrl;
          this.jsonUrl = this.baseUrl + item.keyUrl;
        }
      });
      if (this.typeActive === 0) {
        this.showBigImgList = [];
        this.taskItemData.forEach(item => {
          this.showBigImgList.push({
            photoUrl: this.pic + item.photoUrl,
            thumbnailUrl: this.pic + item.thumbnailUrl
          });
        });
        const viewer = this.$el.querySelector("#images").$viewer;
        viewer.index = index;
        viewer.show();
      } else if (this.typeActive !== 6) {
        this.showDialog = true;
        if (this.typeActive == 2) {
          // 2s延时，尽量保证cesium初始化完成; nextTick不生效
          // setTimeout(
          //   () => this.$refs.earth.orthophoto(this.jsonUrl, id, undefined, 0),
          //   2000
          // );
        }
        if (this.typeActive == 3 || this.typeActive == 4) {
          // this.$nextTick(() => this.$refs.earth.addModel({modelDirPath: this.jsonUrl,modelExtraParam: 0}, id))
          setTimeout(
            () =>{
              this.$refs.earth.addModel(
                { modelDirPath: this.jsonUrl, modelExtraParam: 0, fly: true },
                id
              );
              setTimeout(() => {
                this.$refs.earth.flyToEntity(id, 2, 2)
              }, 0);
            },
            2000,
          );
        }
        if (this.typeActive == 5) {
          setTimeout(() => {
            this.$refs.earth.toggleKml(id, this.jsonUrl);
            setTimeout(() => this.$refs.earth.flyToLayerEntity(id, 2, 4), 100);
          }, 2000);
        }
      } else {
        this.isShowPanoramaDesc = true;
        this.updateImageDate = item;
      }
    },
    handleEdit(id) {
      try {
        this.getImageDataDesc({ id, isEdit: true });
      } catch (e) {
        console.log(e);
        this.$message.error("查询详情错误，请重试！");
      }
    },
    handleDel(ids) {
      if (!ids.length) {
        this.$message.warning("请选择要删除项！");
        return;
      }
      this.$confirm("此操作将永久删除已选项, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(async () => {
        this.delImageDataItems(ids);
      });
    },
    handleUploadSrt(strFile) {
      this.addFiles({
        type: 'SRT',
        videoId: !this.haveVideo && this.videoId,
        file: strFile,
        name: strFile.name,
        unitId: this.unitValue,
        missionId: this.curTaskItemId,
        missionRecordsId: this.curMissionRecordId,
        tagId: this.curMarkItem.id,
      });
    },
    async handleUploadDialogConfirm(uploadFormData, isEdit) {
      const file = {};
      for (let [key, value] of uploadFormData.entries()) {
        file[key] = value;
      }
      let srtId = uploadFormData.get("srtId") || null;
      let isExtractSrt = uploadFormData.get("isExtractSrt") || null;
      this.isShowUploadDialog = false;

      this.addFiles({
        ...file,
        unitId: this.unitValue,
        type: this.typeActive,
        missionId: this.curTaskItemId,
        missionRecordsId: this.curMissionRecordId,
        fileName: file.file.name,
        totalSize: file.file.size,
        srtId: Number(srtId),
        isExtractSrt: JSON.parse(isExtractSrt),
        tagId: this.curMarkItem.id,
        name: uploadFormData.get("name") || file.file.name
      });

      // this.showGlobalUploader();
    },
    handleUploadDialogCancel() {
      this.isUpload = false;
      this.isShowUploadDialog = false;
    },
    // 复制任务
    showCopyMission() {
      this.isShowCopyMission = !this.isShowCopyMission;
    }
  }
};
</script>

<style lang="scss" scoped>
@mixin baseTitle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 0.38rem;
  padding: 0 0.16rem;
  @include backgroundColor("op04MainColor");
  @include borderSolidBottom(1px, "op2MainColor");
}

@mixin baseIconStyle {
  font-size: 0.16rem;
  @include fontColor("mainColor");
  cursor: pointer;
}

@mixin baseListStyle {
  height: 0.4rem;
  line-height: 0.4rem;
  padding: 0 0.16rem;
  margin-top: 0.08rem;
  background: transparent;
  cursor: pointer;
}

::-webkit-scrollbar {
  display: none; /* Chrome Safari */
}

#newCesiumContainer {
  width: 100%;
  height: 100%;
}
div.cesium-viewer,
div.cesium-viewer-cesiumWidgetContainer,
div.cesium-widget,
div.cesium-widget canvas {
  width: 100%;
  height: 100%;
}
// .cesium-viewer-bottom {
//   display: none;
// }
div.cesium-viewer-bottom,
div.cesium-viewer-selectionIndicatorContainer,
div.cesium-viewer-toolbar {
  display: none;
}

.upload {
  height: 100%;
  color: #fff;
  font-size: 0.14rem;
  .upload-header {
    display: flex;
    justify-content: space-between;
    /deep/ .el-button {
      @include fontColor("mainColor");
      @include borderColor("mainColor");
      background-color: transparent;
      // margin-top: -0.05rem;
      margin-bottom: 0.05rem;
    }
  }
  &-unit {
    margin-bottom: 0.08rem;
    /deep/ .el-select__caret {
      @include fontColor("mainColor");
    }
  }
  &-content {
    display: flex;
    height: calc(100% - 0.04rem);
    width: 100%;
    justify-content: flex-start;
    @include borderSolid(1px, "op2MainColor");
    .mark-list {
      width: 2.38rem;
      height: 100%;
      @include borderSolidRight(1px, "op2MainColor");
      // overflow: auto;
      .title {
        @include baseTitle;
        .el-icon-setting {
          @include baseIconStyle;
        }
      }
      .list {
        width: 2.38rem;
        max-height: calc(100% - 0.5rem);
        overflow-y: auto;
        li {
          @include baseListStyle;
          background: transparent;
          &.active {
            @include backgroundColor("op1MainColor");
          }
        }
      }

      .list-edit {
        position: relative;
        padding: 0.16rem 0;
        text-align: center;
        height: calc(100% - 0.72rem);
        .el-button {
          width: 2.08rem;
          margin-bottom: 0.16rem;
          @include fontColor("mainColor");
          @include borderColor("op6MainColor");
          background-color: transparent;
        }
        .list-drag {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          max-height: calc(100% - 1rem);
          padding: 0 0.16rem;
          overflow: auto;
          .list-item {
            display: flex;
            align-items: center;
            margin-bottom: 0.16rem;
            .input-container {
              width: 1.66rem;
              padding: 0 0.08rem;
              /deep/ .el-input__inner {
                padding: 0 0.08rem;
                color: #fff;
                @include borderColor("op6MainColor");
                border-radius: 0.02rem;
              }
            }
            .delete-btn {
              font-size: 0.1rem;
              @include fontColor("mainColor");
              cursor: pointer;
            }
          }
        }
        &-save {
          position: absolute;
          bottom: 0.16rem;
          right: 0.16rem;
          .el-button {
            width: 0.6rem;
            margin-bottom: 0;
          }
          .el-button:last-child {
            color: #051a28;
            @include backgroundColor("mainColor");
          }
        }
      }
    }
    .task-list {
      position: relative;
      width: 3.98rem;
      height: 100%;
      @include borderSolidRight(1px, "op2MainColor");
      .title {
        @include baseTitle;
        span {
          cursor: pointer;
        }
        .title_left {
          .icon {
            cursor: pointer;
            @include fontColor("mainColor");
            margin-right: 0.06rem;
            font-size: 0.16rem;
          }
        }
        .opeartion {
          display: flex;
          justify-content: space-between;
          // width: 0.8rem;
          align-items: center;
          @include baseIconStyle;
          .upload-btn {
            width: 0.64rem;
            height: 0.24rem;
            display: flex;
            align-items: center;
            padding: 0 0.08rem;
            box-sizing: border-box;
            font-size: 0.14rem;
            color: #051a28;
            border: 1px solid #1cc1ff;
            border-radius: 2px;
            background: #1cc1ff;
            .icon {
              // width: 0.16rem;
              color: #051a28;
              margin-right: 0;
            }
          }
          .btn {
            color: #051a28;
            font-size: 0.14rem;
            padding: 0.02rem 0.08rem 0.03rem;
            display: inline-block;
            @include backgroundColor("mainColor");
            border-radius: 0.02rem;
            margin-left: 0.08rem;
          }
          .icon {
            margin-left: 0.08rem;
            width: 0.16rem;
            height: 0.16rem;
            font-size: 0.16rem;
          }
        }
        .del-opeartion {
          .el-button {
            height: 0.28rem;
            // width: 0.54rem;
            padding: 0 0.05rem;
          }
          .el-button {
            color: #051a28;
            @include borderColor("mainColor");
            @include backgroundColor("mainColor");
          }
          .el-button:last-child {
            color: #f85e5e;
            border-color: #f85e5e;
            background-color: transparent;
          }
        }
      }
      .search {
        display: flex;
        padding: 0.16rem;
        /deep/ .el-icon-search {
          @include fontColor("mainColor");
        }
        .el-button {
          color: #051a28;
          margin-left: 0.16rem;
          @include borderColor("mainColor");
          @include backgroundColor("mainColor");
        }
      }
      .list {
        height: calc(100% - 0.4rem);
        width: 3.98rem;
        overflow: auto;
        li {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          @include baseListStyle;
          padding: 0;
          .el-icon-more {
            @include baseIconStyle;
          }
          .list-item-edit {
            position: absolute;
            top: 0.16rem;
            right: -0.2rem;
            display: flex;
            flex-wrap: wrap;
            width: 0.8rem;
            // height: 0.8rem;
            background-color: #000;
            z-index: 300;
            span {
              display: inline-block;
              width: 100%;
              text-align: center;
              &:hover {
                @include fontColor("mainColor");
              }
            }
          }
          .createTime {
            color: rgba(255, 255, 255, 0.6);
          }
        }
        .list-active {
          @include backgroundColor("op1MainColor");
          &::after {
            content: " ";
            position: absolute;
            right: 0;
            height: 0.4rem;
            width: 0.02rem;
            @include backgroundColor("mainColor");
          }
        }
        .list_item {
          @include borderSolidBottom(1px, "op2MainColor");
          padding: 0.1rem 0.16rem;
          .icon {
            margin-right: 0.1rem;
            width: 0.15rem;
            height: 0.15rem;
            vertical-align: middle;
          }
        }
      }

      /deep/ .el-checkbox-group {
        height: 6.5rem;
        .el-checkbox {
          width: 3.65rem;
          @include baseListStyle;
          color: #fff;
        }
        .el-checkbox__inner {
          @include borderColor("mainColor");
          background: none;
          &::after {
            @include borderColor("mainColor");
          }
        }
        .el-checkbox__input.is-checked + .el-checkbox__label {
          @include fontColor("mainColor");
        }
      }

      .el-pagination {
        position: absolute;
        bottom: 0.16rem;
        right: 0.16rem;
      }
    }
    .data-list {
      width: 100%;
      .title {
        @include baseTitle;
        .btn-group {
          display: flex;
          align-items: center;
          span {
            margin-left: 0.16rem;
            @include fontColor("mainColor");
            cursor: pointer;
          }
          span:last-child {
            display: flex;
            align-items: center;
          }
        }
      }
      .content {
        height: calc(100% - 0.6rem);
        padding: 0.1rem;
        overflow: auto;
        &-upload {
          color: #051a28;
          @include backgroundColor("mainColor");
          @include borderColor("mainColor");
        }
      }
      /deep/ .el-pagination {
        display: flex;
        justify-content: flex-end;
      }
      /deep/ .el-pagination__total {
        color: #fff;
      }
    }
    .list-content {
      position: relative;
      &-title {
        position: absolute;
        top: 0.12rem;
        display: flex;
        justify-content: space-between;
        width: calc(100% - 0.32rem);
        padding: 0 0.16rem;
        font-size: 0.16rem;
        z-index: 2;
      }
    }
  }
  /deep/.el-pagination {
    padding: 0.02rem 0.05rem;
    button {
      background: none;
    }
    button:disabled {
      color: rgba(255, 255, 255, 0.6);
      cursor: pointer;
    }
    .btn-prev {
      color: #fff;
    }
    .btn-prev:hover {
      @include fontColor("mainColor");
    }
    .btn-next {
      color: #fff;
    }
    .btn-next:hover {
      @include fontColor("mainColor");
    }
    .el-pager li {
      font-weight: 200;
      font-size: 0.16rem;
      min-width: 0.3rem;
      color: #fff;
      background: none;
    }
    .el-pager li.active {
      @include fontColor("mainColor");
    }
    .el-input__inner {
      background: none;
      @include borderSolid(1px, "op2MainColor");
    }
  }
  /deep/.el-dialog__title {
    color: white;
    font-size: 0.16rem;
    position: relative;
    top: 5px;
  }
  /deep/ .mapDialog {
    .el-dialog {
      width: 70vw;
    }
  }
  /deep/ .el-input__inner {
    border-radius: none;
    @include borderSolid(1px, "op2MainColor");
    @include fontColor("mainColor");
  }
  /deep/ .el-dropdown-link {
    @include fontColor("mainColor");
  }
}

/deep/.el-popover {
  @include backgroundColor("op04MainColor");
}
/deep/.el-icon-close {
  margin-left: 0.1rem;
  cursor: pointer;
}
</style>
