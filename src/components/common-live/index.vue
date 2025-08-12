<template>
  <div class="control-live-box" :class="{'control-live-box-concision': concisionModal}">
    <span v-if="nestDroneInfo.droneInfo.videoBitRate && nestDroneInfo.droneInfo.videoFps && frontViewConfig['drone']==='zero' " class="videoTips">
        {{nestDroneInfo.droneInfo.videoBitRate}}kb/s / {{nestDroneInfo.droneInfo.videoFps.toFixed(2)}}FPS
    </span>
    <WarnInfo
      v-if="warn_alert"
      :warn-text="combineWarnText"
    />
    <div class="refresh">
      <el-dropdown
        trigger="click"
        @command="changePlayer"
      >
        <i
          class="el-icon-connection icon el-dropdown-link"
          title="切换流播放器"
        ></i>
        <el-dropdown-menu slot="dropdown">
          <el-dropdown-item
            v-for="item in playerList"
            :key="item.key"
            :command="item.key"
            :disabled="usePlayer === item.key"
          >{{ item.name }}</el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
      <i
        class="el-icon-sort icon el-dropdown-link refrash"
        title="刷新图传"
        @click.stop="flvRefrash"
        :class="{ isclick: refreshClick }"
      ></i>
      <!-- <img
                src="./images/reflashed.png"
                alt
                @click.stop="flvRefrash"
                :class="{ isclick: refreshClick }"
                title="刷新视频"
            /> -->
      <img
        :src="require(`./images/${$store.state.themes}/refresh.svg`)"
        alt
        @click.stop="reflashed"
        :class="{ isclick: refreshClick }"
        title="重新推流"
      />
    </div>
    <WeatherInfoBox :weatherInfo="weatherInfo" />
    <div
      v-if="Object.keys(nestExecutingState).length && nestExecutingState.process"
      class="dcdm-live_main_process"
    >
      <div class="dcdm-live_main_process_status">{{processState}}</div>
      <div class="dcdm-live_main_process_tips">{{nestExecutingState.process && nestExecutingState.process.processMessage}} {{nestExecutingState.process && nestExecutingState.process.countDownToTimeout}}</div>
    </div>

    <div
      class="left-info-box"
      @click="(btn_contrl_box = false), (batteryHide = false)"
    >
      <span
        v-if="!concisionModal"
        class="go-back-box"
        @click="goBack"
      >返回</span>
      <NestDroneInfoTaskProgress
        ref="tabs"
        :liveType="liveType"
        :nestDroneInfo="nestDroneInfo"
        :concat="concat"
        :selectValue="selectValue"
        :selectValues="selectValues"
        :targetCurrentTaskProgress="targetCurrentTaskProgress"
        :taskListCheck="taskListCheck"
        :nestExecutingState="nestExecutingState"
        :nestData="data"
        :typeValue="typeValue"
        @start-cur-task="onStartCurTask"
        @delete-cur-task="onDeleteCurTask"
        @ChangeSelect="getSelect"
        @ChangeSelects="getSelects"
        @changeTask="changeTask"
      />

      <div
        class="taskMissTion"
        v-show="taskListCheck.length > 1 && taskListShow"
      >
        <div
          class="close-task"
          @click="close_task"
        >X</div>
        <div
          class="title"
          @click="task_activeChange"
        >
          <span>批量任务列表</span>
          <span :class="['task-item-arrow', { active: task_active }]"></span>
        </div>
        <el-collapse-transition>
          <div
            class="task-boxed"
            v-show="task_active"
          >
            <div class="task-misstion-info">
              <div class="task-progress">
                <p>总进度</p>
                <p>
                  {{ task_current }}/{{
                                        taskListCheck.length
                                    }}
                </p>
              </div>
              <div class="task-time">
                <p>总时长</p>
                <p>
                  {{ parseInt(task_time / 60) }}min
                  {{ task_time == 1 ? 0 : task_time % 60 }}s
                </p>
              </div>
            </div>
            <div
              class="task-misstion-list"
              v-for="(item, i) in taskListCheck"
              :class="{ active: item.taskState == 3 }"
              :key="i"
            >
              <div>
                <span style="margin-right: 0.1rem">任务{{ i + 1 }}：</span>
                <span>{{ item.name }}</span>
              </div>
              <div
                @click="stop_task_one(item)"
                v-if="item.taskState != 3"
              >
                <img
                  src="./images/task-ope-btn/btn-stop.png"
                  alt=""
                />
              </div>
              <div v-if="item.taskState == 0"></div>
              <div v-if="item.taskState == 1">
                <img
                  src="./images/task-doing.png"
                  alt=""
                  class="zhuanquanquan"
                />
              </div>
              <div v-if="item.taskState == 2">
                <img
                  src="./images/task-finish.png"
                  alt=""
                />
              </div>
            </div>
            <div class="task-misstion-control" v-if="$isOperation()">
              <div
                class="task-misstion-pause"
                @click="task_pause"
              >
                <span v-if="pause_btn">暂停任务列</span>
                <span v-else>继续任务列</span>
              </div>
              <div
                class="task-misstion-start"
                @click="task_start"
                v-if="start_btn && !restart"
              >
                <span>开始任务列</span>
              </div>
              <div
                class="task-misstion-stop"
                @click="task_stop"
                v-if="!start_btn && !restart"
              >
                <span>终止任务列</span>
              </div>
              <div
                class="task-misstion-start"
                @click="task_restart"
                v-if="restart"
              >
                <span>重新开始任务列</span>
              </div>
            </div>
          </div>
        </el-collapse-transition>
      </div>
    </div>
    <div
      v-show="$isOperation()"
      class="task-list-icon-box"
      @click="showTaskList(true, 0)"
      v-if="
                targetCurrentTaskProgress &&
                Object.keys(targetCurrentTaskProgress).length === 0
            "
    >
      <span>
        <img
          :src="require('./images/'+$store.state.themes+'/task-list-icon.svg')"
          alt
        />
      </span>
      任务列表
    </div>
    <div
      v-show="$isOperation()"
      class="task-list-icon-box-p"
      @click="showTaskList(true, 1)"
      v-if="
                targetCurrentTaskProgress &&
                Object.keys(targetCurrentTaskProgress).length === 0 &&
                MorechoseBtn
            "
    >
      <span>
        <img
          :src="require('./images/'+$store.state.themes+'/task-list-icon.svg')"
          alt
        />
      </span>
      批量任务列表
    </div>
    <!-- 右侧渐变透明区域 -->
    <div
      class="right-live-box"
      @click="!btn_contrl_box"
    ></div>
    <!-- 四个切换视图 -->
    <div class="live-map-outer-box">
      <!-- 巢外监控 -->
      <div
        :class="['nest-outer-live', `${frontViewConfig['outer']}-box`]"
        @click="changeFrontView('outer')"
      >
        <div
          class="live_text"
          @click="changeFrontView('outer')"
        >
          巢外监控
        </div>
        <VideoCommon
          v-if="!isOuterReload"
          :usePlayer="chaowaijiankong_player"
          :playerOptions="{
            sources: [
              {
                src: chaowaijiankong,
                webRtcUrl:this.data.chaowaijiankong_Webrtc
              }
            ]
          }"
        />
      </div>
      <!-- 巢内监控 -->
      <div
        v-if="liveType === 'normal'"
        :class="['nest-inner-live', `${frontViewConfig['inner']}-box`]"
        @click="changeFrontView('inner')"
      >
        <div
          class="live_text"
          @click="changeFrontView('inner')"
        >
          巢内监控
        </div>
        <VideoCommon
          v-if="!isInnerReload"
          :usePlayer="chaoneijiankong_player"
          :playerOptions="{
            sources: [
              {
                src: chaoneijiankong,
                webRtcUrl:this.data.chaoneijiankong_Webrtc
              }
            ]
          }"
        />
      </div>
      <!-- 无人机图传 -->
      <div
        :class="['drone-live', `${frontViewConfig['drone']}-box`]"
        @click="changeFrontView('drone')"
      >
        <VideoCommon
          v-if="!isDroneReload"
          :usePlayer="tuchuan_player"
          :playerOptions="{
            sources: [
              {
                src: tuchuan,
                webRtcUrl:this.data.tuchuan_Webrtc
              }
            ]
          }"
        />
        <div
          class="live_text"
          @click="changeFrontView('drone')"
        >
          无人机图传
          <div class="reflash">
            <img
              :src="require(`./images/${$store.state.themes}/refresh.svg`)"
              alt
              @click.stop="reflashed"
              :class="{ isclick: refreshClick }"
            />
          </div>
        </div>
      </div>
      <Cesium
        ref="earth"
        :class="['td-map-box', `${frontViewConfig['map']}-box`]"
        :nestLists="mapInfo"
        :isTrackedEntity="frontViewConfig['map'] !== 'zero'"
        @changeFrontView="changeFrontView('map')"
      ></Cesium>
      <div>
        <ControlPanel
          v-if="btn_contrl_box"
          :liveType="liveType"
          :data="data"
          :typeValue="typeValue"
          :missionId="missionId"
          :gainDataMode="selectValue"
          :gainVideo="selectValues"
          :flightStrategy="flightStrategy"
          @btn-contrl="onBtnContrl"
          @handle-refresh-space="refreshSpace"
          @handle-ctrl-panel-operate="handleCtrlPanelOperate"
        />
        <!-- <CloundContrl
                    v-if="cloundContrl"
                    @handle-clound-contrl="handelCloundContrl"
                /> -->
      </div>
      <DebugPanel
        v-if="isShowDebugPanel"
        :debugPanelStatus="debugPanelStatus"
      />
      <div
        v-show="$isOperation()"
        class="bottom-debug-contrl"
        @click="dubugControl"
        v-if="!ismini && Number(role) === 0"
      >
        <img
          :src="require('./images/'+$store.state.themes+'/contrl.svg')"
          alt
        />
        <span>调试面板</span>
      </div>
      <div
        v-show="$isOperation()"
        class="bottom-contrl"
        @click="btn_contrl"
      >
        <img
          :src="require('./images/'+$store.state.themes+'/contrl.svg')"
          alt
        />
        <span>控制面板</span>
      </div>
    </div>
    <!-- 选择任务弹框 -->
    <ModalBox v-if="showTaskListModal">
      <div class="task-list-box">
        <div class="header">
          <span @click="showTaskList(false)">X</span>
          <span class="miss">任务列表</span>
        </div>
        <el-tabs
          v-model="activeName"
          @tab-click="handleClick"
        >
          <el-tab-pane
            :label="item.name"
            :name="item.name"
            v-for="(item, i) in groupData"
            :key="i"
          ></el-tab-pane>
        </el-tabs>
        <el-input
          v-if="taskList.length"
          v-model="searchTaskListKeyWords"
          placeholder="请输入关键字"
          clearabl
          size="small"
        >
          <i
            class="el-icon-search"
            slot="suffix"
          ></i>
        </el-input>
        <div
          class="content"
          v-if="moreChose"
        >
          <el-checkbox
            v-if="taskList.length"
            v-model="checkAll"
            :indeterminate="isIndeterminate"
            @change="handleCheckAllChange"
          ><span>全选</span><span
              class="tips"
              v-if="taskListCheck.length >= 8"
            >批量任务最多只能选择8个</span></el-checkbox>
          <el-checkbox-group
            v-model="taskListCheck"
            :max="8"
            @change="handleCheckedCitiesChange"
          >
            <el-checkbox
              v-for="(item, index) in taskList"
              :label="item"
              :key="index"
              v-show="canbe_show(item.name)"
            >
              <div class="task-list-item-box">
                <div class="top">
                  <div
                    class="left"
                    @click.stop="changeActive(index)"
                  >
                    <div class="title">
                      <span>{{ item.name }}</span>
                      <span :class="[
                                                    'task-item-arrow',
                                                    { active: item.active },
                                                ]"></span>
                    </div>
                    <div class="remarks">
                      {{ item.remarks }}
                    </div>
                  </div>
                  <!-- <div class="right">
                    <span class="select-task-btn" @click="selectTask(item)"
                      >选择任务</span
                    >
                  </div> -->
                </div>
                <el-collapse-transition>
                  <div
                    class="bottom"
                    v-show="item.active"
                  >
                    <div class="list-title">
                      <div>架次编号</div>
                      <div>航点数量</div>
                      <div>飞行里程</div>
                    </div>
                    <div
                      v-for="(it, i) in item.vehicles"
                      :key="i"
                      class="list-item"
                    >
                      <div>{{ it.code }}</div>
                      <div>{{ it.waypointsNum }}</div>
                      <div>{{ it.flightDistance }} m</div>
                    </div>
                  </div>
                </el-collapse-transition>
              </div>
            </el-checkbox>
          </el-checkbox-group>
          <div
            v-if="!taskList.length"
            style="text-align: center"
          >暂无数据</div>
        </div>

        <div
          class="contents"
          v-else
        >
          <div
            class="task-list-item-box"
            v-for="(item, index) in taskList"
            :key="index"
            v-show="canbe_show(item.name)"
          >
            <div class="top">
              <div
                class="left"
                @click.stop="changeActive(index)"
              >
                <div class="title">
                  <span>{{ item.name }}</span>
                  <span :class="[
                                            'task-item-arrow',
                                            { active: item.active },
                                        ]"></span>
                </div>
                <div class="remarks">{{ item.remarks }}</div>
              </div>
              <div class="right">
                <span
                  class="select-task-btn"
                  @click="selectTask(item)"
                >选择任务</span>
              </div>
            </div>
            <el-collapse-transition>
              <div
                class="bottom"
                v-show="item.active"
              >
                <div class="list-title">
                  <div>架次编号</div>
                  <div>航点数量</div>
                  <div>飞行里程</div>
                </div>
                <div
                  v-for="it in item.vehicles"
                  :key="it.id"
                  class="list-item"
                >
                  <div>{{ it.code }}</div>
                  <div>{{ it.waypointsNum }}</div>
                  <div>{{ it.flightDistance }} m</div>
                </div>
              </div>
            </el-collapse-transition>
          </div>
          <div
            v-if="!taskList.length"
            style="text-align: center"
          >暂无数据</div>
        </div>
        <div
          class="footer"
          v-if="moreChose"
        >
          <div class="left">
            <div>
              已选择<span>{{ taskListCheck.length }}</span>个任务
            </div>
            <div
              class="cancleChose"
              v-if="taskListCheck.length > 0"
              @click="cancleSelect"
            >
              取消选择
            </div>
          </div>
          <div
            class="right"
            @click="selectTask"
            v-if="taskListCheck.length > 1"
          >
            确认选择
          </div>
        </div>
      </div>
    </ModalBox>
    <!-- 飞行前检查 -->
    <ModalBox v-if="showNestPreCheck">
      <div class="fly-nest-pre-check">
        <div class="check-item-box">
          <span class="icon-status">
            <img
              :class="[
                                { active: nestPreCheckInfo.weather === null },
                            ]"
              :src="
                                require('./images/pre-check/icon-' +
                                    (nestPreCheckInfo.weather === null
                                        ? 'loading.svg'
                                        : nestPreCheckInfo.weather === 1
                                        ? 'passed.png'
                                        : 'warning.png'))
                            "
              alt
            />
          </span>
          <span class="text">天气状态</span>
          <span :class="[
                            'text-status',
                            {
                                danger:
                                    nestPreCheckInfo.weather !== 1 &&
                                    nestPreCheckInfo.weather !== null,
                            },
                        ]">{{
                            nestPreCheckInfo.weather === null
                                ? "正在检查"
                                : nestPreCheckInfo.weather === 1
                                ? `${nestPreCheckInfo.msg.weather}`
                                : nestPreCheckInfo.weather === 0
                                ? `${nestPreCheckInfo.msg.weather}`
                                : nestPreCheckInfo.weather === -1
                                ? `${nestPreCheckInfo.msg.weather}`
                                : nestPreCheckInfo.weather === 2
                                ? `${nestPreCheckInfo.msg.weather}`
                                : `${nestPreCheckInfo.msg.weather}`
                        }}</span>
        </div>
        <div class="check-item-box">
          <span class="icon-status">
            <img
              :class="[
                                {
                                    active:
                                        nestPreCheckInfo.nestStatus === null,
                                },
                            ]"
              :src="
                                require('./images/pre-check/icon-' +
                                    (nestPreCheckInfo.nestStatus === null
                                        ? 'loading.svg'
                                        : nestPreCheckInfo.nestStatus === 1
                                        ? 'passed.png'
                                        : 'warning.png'))
                            "
              alt
            />
          </span>
          <span class="text">基站状态</span>
          <span :class="[
                            'text-status',
                            { danger: nestPreCheckInfo.nestStatus === 0 },
                        ]">{{
                            nestPreCheckInfo.nestStatus === null
                                ? `正在检查`
                                : nestPreCheckInfo.nestStatus === 1
                                ? `${nestPreCheckInfo.msg.nestStatus}`
                                : `${nestPreCheckInfo.msg.nestStatus}`
                        }}</span>
        </div>
        <div
          class="check-item-box"
          v-if="liveType === 'normal'"
        >
          <span class="icon-status">
            <img
              :class="[
                                { active: nestPreCheckInfo.battery === null },
                            ]"
              :src="
                                require('./images/pre-check/icon-' +
                                    (nestPreCheckInfo.battery === null
                                        ? 'loading.svg'
                                        : nestPreCheckInfo.battery === 1
                                        ? 'passed.png'
                                        : nestPreCheckInfo.battery === 2
                                        ? 'error.png'
                                        : 'warning.png'))
                            "
              alt
            />
          </span>
          <span class="text">电池状态</span>
          <span :class="[
                            'text-status',
                            {
                                danger:
                                    nestPreCheckInfo.battery !== 1 &&
                                    nestPreCheckInfo.battery !== null,
                            },
                            {
                              dangerColor: nestPreCheckInfo.battery === 2
                            }
                        ]">{{
                            nestPreCheckInfo.battery === null
                                ? "正在检查"
                                : nestPreCheckInfo.battery === 1
                                ? `${nestPreCheckInfo.msg.battery}`
                                : nestPreCheckInfo.battery === 0
                                ? `${nestPreCheckInfo.msg.battery}`
                                : nestPreCheckInfo.battery === -1
                                ? "未知"
                                : nestPreCheckInfo.battery === 2
                                ? `${nestPreCheckInfo.msg.battery}`
                                : ""
                        }}</span>
        </div>

        <div class="check-item-box">
          <i class="el-icon-s-promotion icon-status" />
          <span class="text">飞行策略</span>
          <div class="flight-strategy">
            <el-radio
              v-model="flightStrategy"
              :label="0"
            >安全优先</el-radio>
            <el-radio
              v-model="flightStrategy"
              :label="1"
            >效率优先</el-radio>
          </div>
        </div>

        <div class="check-item-box">
          <i class="el-icon-position icon-status" />
          <span class="text">数据同步</span>
          <div class="flight-strategy">
            <el-radio
              v-model="selectValue"
              :label="0"
            >不上传数据</el-radio>
            <el-radio
              v-model="selectValue"
              :label="1"
            >上传基站</el-radio>
            <el-radio
              v-model="selectValue"
              :label="2"
            >上传服务器</el-radio>
          </div>
        </div>

        <div
          class="check-ope"
          v-if="
                        nestPreCheckInfo.completed === -1 ||
                        nestPreCheckInfo.completed === 2
                    "
        >
          <div class="left">
            <span @click="reCheck">重新检查</span>
          </div>
          <div class="right">
            <span @click="cancelFly">取消执行</span>
            <!--   -->
            <span
              @click="continueFly"
              v-if="liveType === 'normal' && countTime == -1"
            >继续执行</span>
            <span
              @click="continueFly"
              v-if="liveType === 'normal' && countTime != -1"
            >继续执行({{ countTime }})</span>
            <span
              @click="continueFly"
              v-if="liveType === 'mini'"
            >继续执行</span>
            <span
              @click="continueFly"
              v-if="liveType === 'simple'"
            >继续执行</span>
          </div>
        </div>
      </div>
    </ModalBox>
    <el-dialog
      :visible.sync="dialogVisible"
      width="30%"
      custom-class="stopModel"
    >
      <span
        class="model-title"
        slot="title"
      >提示</span>
      <div class="stopTop">
        <img
          src="./images/warning.png"
          alt
        />
        <span>确定要暂停任务吗？</span>
      </div>
      <div class="stopcenter">
        <span>暂停任务后无人机会悬停空中等待指令</span>
      </div>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button
          type="primary"
          @click="handleClose()"
          class="submit_btn"
        >确 定</el-button>
      </span>
    </el-dialog>
    <el-dialog
      :visible.sync="DdialogVisible"
      width="30%"
      custom-class="stopModel"
    >
      <span
        class="model-title"
        slot="title"
      >提示</span>
      <div class="stopTop">
        <img
          src="./images/warning.png"
          alt
        />
        <span>短时间内请勿重复点击</span>
      </div>
      <div class="stopcenter">
        <span>是否需要重新推流?</span>
      </div>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="DdialogVisible = false">取 消</el-button>
        <el-button
          type="primary"
          @click="DhandleClose()"
          class="submit_btn"
        >确 定</el-button>
      </span>
    </el-dialog>
    <el-dialog
      :visible.sync="taskModel"
      width="30%"
      custom-class="stopModel"
    >
      <span
        class="model-title"
        slot="title"
      >提示</span>
      <div class="stopTop">
        <img
          src="./images/warning.png"
          alt
        />
        <span>{{ warning_msg }}</span>
      </div>
      <div class="stopcenter">
        <span>{{ second_msg }}</span>
      </div>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="taskModel = false">取 消</el-button>
        <el-button
          type="primary"
          @click="taskModelClose()"
          class="submit_btn"
        >确 定</el-button>
      </span>
    </el-dialog>
    <DataSynchronization
      v-if="showSyncServer || showSyncCps"
      :syncData="syncData"
      @onstop="stopProgress"
    ></DataSynchronization>
    <!-- 摇杆 -->
    <div
      class="control-game"
      v-if="control_game"
    >
      <div class="control-up">
        <div class="circle-up"></div>
        <img
          src="./images/control-up.png"
          alt=""
        />
      </div>
      <div class="control-back">
        <img
          src="./images/gameBack.png"
          alt=""
          @click="control_back"
        />
      </div>
      <div class="control-left">
        <div class="circle-left"></div>
        <img
          src="./images/control-left.png"
          alt=""
        />
      </div>
    </div>
    <div class="live-ope">
      <!-- <div class="ty" > -->
      <!-- 直接使用animated中的动画class名，注意：必须使用animated这个class名，否则动画会无效 -->
      <!-- <div class="box1 box animate__animated animate__fadeInDown" :class="{'box1':i==boxindex-1,'box2':i==boxindex-2,'box3':i==boxindex-3}" v-for="(item,i) in boxtext" :key="i" v-show="i<boxindex">{{item}}</div> -->
      <!-- </div> -->
      <!-- <div
        class="live-ope-t"
        v-if="jindu_list && liveType === 'normal'"
      >
        <button
          @click="add"
          style="visibility: hidden"
          ref="adds"
        >
          add
        </button>
        <transition-group
          name="list-complete"
          tag="ul"
          class="danmu"
        >
          <li
            v-for="(item, i) in boxtext"
            v-bind:key="item.key"
            class="list-complete-item"
            v-show="i < 3"
          >
            {{ item.val }}
            <img
              src="./images/zhuanquanquan.png"
              class="list-complete-item-img"
              v-show="i == 2 && item != ''"
            />
          </li>
        </transition-group>
      </div> -->
      <div
        class="btn_start_stop"
        v-show="showVehicleOpeBtn && $isOperation()"
      >
        <div
          class="start-stop"
          @click="stopmission"
        >
          <span
            class="ope-icon"
            v-if="stopMissiontext == '暂停任务'"
          >
            <img
              src="./images/task-ope-btn/btn-stop.png"
              alt
            />
          </span>
          <span
            class="ope-icon"
            v-else
          >
            <img
              src="./images/task-ope-btn/btn-start.png"
              alt
            />
          </span>
          <span>{{ stopMissiontext }}</span>
        </div>
        <div
          class="start-stop"
          @click="
                        task_Model(
                            '该操作存在风险',
                            '是否要切换到手动操控模式',
                            'control'
                        )
                    "
          v-if="handControl == true"
        >
          <span class="ope-icons">
            <img
              src="./images/gameModel.png"
              alt
            />
          </span>
          <span>切换手动</span>
        </div>
      </div>
    </div>

    <!-- <div v-if="cloundContrl" class="dcdm-live_main_shoot_mode">
                <ul class="dcdm-live_main_shoot_mode_wrap">
                    <li
                        v-for="(item, i) in shootMode"
                        :key="i"
                        :class="{
                            'dcdm-live_main_shoot_mode_wrap_active':
                                item.active,
                        }"
                        @click="handleShootModeActive(i)"
                    >
                        {{ item.mode }}
                    </li>
                </ul>
                <div class="dcdm-live_main_shoot_mode_slider">
                    <div
                        class="dcdm-live_main_shoot_mode_slider_rect"
                        :style="{
                            transform: `translateX(${shootModeTransfromWidth}%)`,
                        }"
                    ></div>
                </div>
            </div> -->

    <CloudPlatform
      v-if="cloundContrl"
      :nestId="data.id"
      :gimbalYaw="nestDroneInfo.droneInfo.gimbalYaw"
      :gimbalPitch="nestDroneInfo.droneInfo.gimbalPitch"
      @handle-close-shoot-ctrl="cloundContrl = !cloundContrl"
      @handle-cloud-platform-shoot="handleCloudPlatformShoot"
    />

    <!-- 右下角内容 -->
    <!-- 引入测量工具 -->
    <div 
      class="measure-tools-box"   
      v-show="frontViewConfig['map']==='zero' "
      @click="hideMappingTools"
    >
      <MeasureTools :viewerStr="'viewer'">
      </MeasureTools>
    </div>
    <div 
      class="mapping-tools-box" 
      v-show="frontViewConfig['map']==='zero' && mappingToolsShow"
    >
      <MappingTools 
        
        :viewerStr="'viewer'"
      >
      </MappingTools>
    </div>
    <div
      class="change-layer-box-b"
      @click="layer_management = !layer_management"
      v-show="frontViewConfig['map']==='zero' "
    >
      <img
        :src="require('../../pages/control-center/images/'+$store.state.themes+'/tab-layer.svg')"
        alt=""
      />
    </div>
    <div
      class="change-layer-box-c"
      @click="handleSceneMode"
      v-show="frontViewConfig['map']==='zero' "
    >
      <span v-if="is3D == false">2D</span>
      <span v-if="is3D == true">3D</span>
    </div>

    <!-- 图层 -->
    <el-drawer
      title="我是标题"
      :visible.sync="layer_management"
      :direction="direction"
      :modal="false"
      :destroy-on-close="true"
      :before-close="handleClose"
    >
      <div
        class="change-layers"
        v-show="layer_management == true"
      >
        <div class="layers-top">
          <span>图层管理</span>
        </div>
        <div class="layer-change">
          <div
            class="layer-tab"
            v-for="(item, i) in layer_change"
            :key="i"
            :class="{ active: isactive == i }"
            @click="changeTab(i)"
            v-show="i != 3"
          >
            {{ item }}
          </div>
        </div>
        <div class="layers-tree">
          <el-tree
            :data="dataInfo"
            show-checkbox
            node-key="id"
            ref="treeForm"
            :props="defaultProps"
            :render-content="renderContent"
            @node-click="clickNode"
            @check-change="ischeck"
          ></el-tree>
        </div>
      </div>
    </el-drawer>

    <el-drawer
      title="AI识别提示"
      direction="rtl"
      :visible="!!notifyList.length"
    >
      <div class="notify-title">
        <span>AI识别警告弹窗</span>
        <i
          class="el-icon-close"
          :style="{ cursor: 'pointer' }"
          @click="() => (notifyList = [])"
        />
      </div>
      <p
        v-for="(item, i) in notifyList"
        :key="i"
        class="notify-list"
      >
        <router-link :to="{
                        path: 'abnormal-find',
                        query: {
                            id: item.id,
                            tagId: item.tag_id,
                        },
                    }">
          <div class="notify-list-title">
            <img src="./images/icon_ai_warning.png" />
            <span>{{
                            item.type === 0 ? "缺陷识别" : "表计读数"
                        }}</span>
          </div>
          <p>
            {{ item.name }}
            {{
                            item.type === 1 && item.meter_num
                                ? ` --- 表计读数${item.meter_num.toFixed(
                                      2
                                  )}, 设置阈值为${meterValue}`
                                : `--- ${item.defect_content}`
                        }}
          </p>
        </router-link>
      </p>
    </el-drawer>
    <SensorPanel v-if="liveType === 'mini'" />

    <el-dialog
      title="AI自动识别中..."
      :visible.sync="isShowAIModal"
      :before-close="beforeCloseDialog"
      width="30%"
    >
      <span>识别时间：<strong>{{ mockProgressNum }}</strong> 秒 </span>
      <div class="identifyBoxWrap">
        <div class="identifyBox">
          <img
            src="./images/identifyIn.png"
            alt=""
            class="inside"
          />
          <img
            src="./images/identifyOut.png"
            alt=""
            class="outside"
          />
          <div class="picName">
            <div class="precent">{{ AIprocess }}%</div>
            <div class="text">识别总进度</div>
          </div>
        </div>
      </div>
    </el-dialog>

  </div>
</template>
<script>
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import ModalBox from "@/components/modal-box";
import CloudPlatform from "@/components/cloud-platform";
import WeatherInfoBox from "./components/weather-info-box";
import NestDroneInfoTaskProgress from "./components/nest-drone-info-task-progress";
import ControlPanel from "./components/control-panel";
import DebugPanel from "./components/debug-panel";

import WarnInfo from "./components/warn-info";
import Cesium from "../../pages/air-plan/components/earth-center";
import SensorPanel from "./components/sensor-panel";
import { flvConfig } from "./flvConfig";
import FlvJs from "./flv/flv.js";
// import elseVue from '../../pages/analyse-center/components/traffic/components/rightPicList/else.vue';
import MeasureTools from "@/components/common/measureTools";
import VideoCommon from "../../pages/dispatch-center-desc/components/DispatchMain/DispatchMainCenterLive/videoCommon.vue";
import MappingTools from "@/components/common/mappingTools"
import DataSynchronization from '../dataSynchronization';

const executingStateMap = {
  IDLE: "待机中",
  STARTING: "准备执行中",
  EXECUTING: "执行中",
  COMPLETING: "完成回收中",
  UNKNOWN: "未知"
};

export default {
  name: "common-live",
  props: {
    liveType: {
      type: String,
      default: "normal",
      require: true
    }
  },
  data() {
    return {
      concisionModal:sessionStorage.getItem('concisionModal'),
      isDroneFlying: false,
      mappingToolsShow:true,
      flightStrategy: 0,
      aircraftConnected: -1,
      AIprocess: 0,
      mockProgressId: null,
      mockProgressNum: 0,
      isShowAIModal: false,
      notifyList: [],
      showConfirmDialog: false,
      handControl: false,
      MorechoseBtn: false,
      role: localStorage.getItem("role"),
      selectValue: 2,
      firstline: true,
      hadChose: [],
      countTime: -1,
      control_game: false,
      warning_msg: "",
      task_current: 0,
      task_total: 1,
      task_time: 1,
      second_msg: "",
      isShowDebugPanel: false,
      activeName: null,
      checkAll: false,
      pause_btn: true,
      taskListCheck: [],
      taskListShow: false,
      isIndeterminate: false,
      cloundNum: 0,
      dataInfo: [
        {
          id: 1,
          label: "广州市",
          children: [
            {
              id: 4,
              label: "二级 1-1",
              children: []
            }
          ]
        },
        {
          id: 2,
          label: "广州市",
          children: [
            {
              id: 5,
              label: "二级 2-1"
            },
            {
              id: 6,
              label: "二级 2-2"
            }
          ]
        },
        {
          id: 3,
          label: "广州市",
          children: [
            {
              id: 7,
              label: "二级 3-1"
            },
            {
              id: 8,
              label: "二级 3-2"
            }
          ]
        }
      ],
      defaultProps: {
        children: "nestInfo",
        label: "name",
        type: "type",
        id: "id"
      },
      layer_change: ["影像", "地形", "模型", "航线", "矢量"],
      mapid: -1,
      openline: {
        key: "打开天线",
        val: "/open/antenna"
      },
      status: 1,
      refreshClick: false,
      moreChose: false,
      ismini: true, //是否为迷你基站
      cloundContrl: false,
      layer_management: false, //图层显示
      isfly: false,
      stoptype: false,
      headDirection: null,
      squareList: ["未知", "关闭", "打开", "错误"],
      dialogVisible: false,
      DdialogVisible: false,
      battery_hide: false, //电池状态
      missionId: null,
      mapInfo: null,
      maplat: {},
      maplated: {},

      showSyncServer: false, // 数据同步-平台
      serverCurrent: 0,
      serverTotal: 0,
      serverRemainTime: 0,
      serverCurrentSize: 0,
      serverTotalSize: 0,
      serverProgress: 0,
      showSyncCps: false, // 数据同步-基站
      cpsCurrent: 0,
      cpsTotal: 0,
      cpsRemainTime: 0,
      cpsCurrentSize: 0,
      cpsTotalSize: 0,
      cpsProgress: 0,

      testText: "", //非过文字
      testType: "", //非过方式
      is3D: true,
      gobackWay: null,
      //视频
      fluent: false, //极速模式
      autoplay: true, //自动播放
      warn_alert: false, //警告弹窗
      warn_text: "", //警告文字
      selectValues: 0,
      flyingList: null,
      direction: "rtl",
      currEntityId: null,
      isactive: 0,
      taskModel: false,
      airrouteInfo: [],
      positonList: [],
      jindu_list: false,
      btn_contrl_box: false, //控制面板
      boxindex: 3,
      items: [1, 2, 3, 4, 5, 6, 7, 8, 9],
      nextNum: 10,
      btnNum: 0,
      boxtext: [
        {
          key: 1,
          val: "平台升起"
        },
        {
          key: 2,
          val: "舱门打开"
        },
        // {
        //   key: 3,
        //   val: "电池装载"
        // }
      ],
      boxtext1: [
        {
          key: 4,
          val: "归中释放"
        },
        {
          key: 5,
          val: "卫星搜索"
        },
        {
          key: 6,
          val: "任务上传"
        },
        {
          key: 7,
          val: "飞机起飞"
        },
        {
          key: 8,
          val: ""
        },
        {
          key: 9,
          val: ""
        }
      ],
      stopMissiontext: "暂停任务",
      chaowaijiankong: ``,
      chaoneijiankong: ``,
      tuchuan: ``,
      post_taskId: null,
      pitch: -15, //前后
      roll: -15, //左移动
      yaw: -100, //机头左右
      throttle: -4, //升降
      groupData: [],
      isfirst: true,
      concat: {},
      nestDroneInfo: {
        // 基站、无人机信息详情
        nestInfo: {
          name: "未知基站", // 基站名称
          cabin: -1, // 舱门状态   0-关闭 1-开启
          lift: -1, // 升降平台状态 0-降落 1-升起
          insideTemperature: "未知", // 室内温度
          outsideTemperature: "未知", // 室外温度
          airState: -1, //空调状态
          squareX: -1, // 归中X    0-收紧 1-释放
          squareY: -1, // 归中Y    0-收紧 1-释放
          antenna: -1, // 天线状态 0-关闭 1-打开
          batteryInfo: [
            {
              index: 1, // 电池序列
              percentage: 56, // 电量
              state: "01", // 电池状态 0-正常 1-充电中 2-异常
              voltage: 0 // 电压 单位mV
            },
            {
              index: 2, // 电池序列
              percentage: 56, // 电量
              state: "02", // 电池状态 0-正常 1-充电中 2-异常
              voltage: 0 // 电压 单位mV
            },
            {
              index: 3, // 电池序列
              percentage: 56, // 电量
              state: "03", // 电池状态 0-正常 1-充电中 2-异常
              voltage: 0 // 电压 单位mV
            },
            {
              index: 4, // 电池序列
              percentage: 56, // 电量
              state: "04", // 电池状态 0-正常 1-充电中 2-异常
              voltage: 0 // 电压 单位mV
            }
          ]
        },
        droneInfo: {
          name: "大疆 精灵4P", // 型号
          batteryChargeInPercent: -1, // 电量
          batteryPercentage: "未知", //迷你的电量
          satelliteCount: -1, // 卫星数量
          rtk: -1, // rtk状态 0-关闭 1-打开
          flightMode: -1, //飞行模式
          uploadSignal: -1, //遥控器信号
          lng: -1,
          lat: -1,
          uploadSignal: -1, //遥控器信号
          compassError: -1, //磁罗盘状态
          gimbalYaw: 10000, //云台朝向
          gimbalPitch: -1000, //云台俯仰
          downloadSignal: -1, //图传信号
          rtkSatelliteCount: -1, // rtk卫星数量
          // aircraftPitch: -1000, // 云台角度
          aircraftHeadDirection: -1, // 飞机朝向
          aircraftHSpeed: -1, // 水平速度
          aircraftVSpeed: -1, // 垂直速度
          liveStreaming: -1, //推流状态
          aircraftAltitude: -1, // 高度
          distanceToHomePoint: -1 // 到返航点的距离
        }
      },
      fnc: null,
      start_btn: true,
      restart: false,
      taskList: [], // 分配给当前基站的待执行任务列表
      currentTaskInfo: {}, // 选中的待执行任务信息
      targetCurrentTaskProgress: {}, // 计算后的页面显示需要的任务进度信息
      weatherInfo: {
        // 气象参数
        direction: 0, // 风向
        humidity: 0, // 湿度
        pressure: 0, // 气压
        rainfall: 0, // 雨量
        speed: 0, // 风速
        temperature: 0 // 温度
      },
      showTaskListModal: false, // 显示/关闭任务列表模态框
      searchTaskListKeyWords: "", // 任务列表筛选条件
      frontViewConfig: {
        outer: "zero",
        inner: "first",
        drone: "second",
        map: "third"
      },
      map: null, // 地图
      showNestPreCheck: false, // 飞行前基站检查蒙版弹框
      nestPreCheckInfo: {
        nestStatus: null, // 基站状态0-Standby 1-其他状态
        battery: null, // 0-电池不在位 1-电池在位 -1-未知 2-异常
        antenna: null, // 0-天线未打开 1-天线已打开 -1-未知 2-异常
        weather: null, // 0-天气不能飞行 1-天气能飞行 -1-未知 2-异常
        completed: null, // 0-未检查完毕 1-已检查完毕全部通过 -1未知 2-异常
        msg: {
          nestStatus: null, // 基站状态0-Standby 1-其他状态
          battery: null, // 0-电池不在位 1-电池在位 -1-未知 2-异常
          antenna: null, // 0-天线未打开 1-天线已打开 -1-未知 2-异常
          weather: null, // 0-天气不能飞行 1-天气能飞行 -1-未知 2-异常
          completed: null
        }
      }, // 飞行前检查信息
      showVehicleOpeBtn: false, // 显示暂停/继续架次
      data: null,
      taskSave: [],
      task_active: false,
      debugPanelStatus: {
        cabin: 1,
        fold: 1,
        lift: 1,
        claw: 1,
        squareX: 1,
        squareY: 1,
        armX: 1,
        armY: 1,
        armZ: 1
      },
      startStopAlt: 0,
      heighestPointAlt: 0,
      airLineType: 0,
      usePlayer: 1, // 用做播放切换下拉显示
      chaowaijiankong_player: 1,
      chaoneijiankong_player: 1,
      tuchuan_player: 1,
      playerList: [
        {
          key: 1,
          name: "均衡", // flvjs
          max: 1024,
          bufferTime: flvConfig["tuchuan"].stashInitialSize
        },
        {
          key: 2,
          name: "极速", // nodePlayer
          max: 1000,
          bufferTime: flvConfig["tuchuan"].bufferTime
        },
        {
          key: 3,
          name: "低延迟", // tcPlayer   webrtc
          max: 1000,
          bufferTime: flvConfig["tuchuan"].bufferTime
        }
      ],
      isOuterReload: true,
      isInnerReload: true,
      isDroneReload: true,
      droneTakeOff: "",
      droneLiveStreaming: 0,
      pointsList: [],
      currentMission: 0,
      currentMissionRecordId: undefined, // 当前架次的架次id
      pitchAngle: 0,
      rollAngle: 0,
      nestExecutingState: {},
      typeValue: -1,
      curTaskType: null,
      progressColor: this.$store.state.themes == "blue" ? "#1CC1FF" : "#10FFF2",
      chaowaijiankong_timer: null,
      chaoneijiankong_timer: null,
      isNotify: false,
      tuchuanTimer: null,
      notifyEntity: null
    };
  },
  components: {
    ModalBox,
    WarnInfo,
    WeatherInfoBox,
    NestDroneInfoTaskProgress,
    ControlPanel,
    CloudPlatform,
    Cesium,
    DebugPanel,
    MeasureTools,
    MappingTools,
    SensorPanel,
    VideoCommon,
    DataSynchronization,
  },

  methods: {
    refreshSpace(){
      this.$refs.tabs.$refs.nestInfo.$refs.concat.refreshSpace()
    },
    hideMappingTools(){
      this.mappingToolsShow=!this.mappingToolsShow;
    },
    handleCloudPlatformDirection(pitchAngle, rollAngle) {
      this.$get(
        `/nest/set/angle?nestUuid=${this.data.uuid}&pitchAngle=${pitchAngle}&rollAngle=${rollAngle}`
      ).then(({ code, msg }) => {
        if (code !== 20000) {
          return this.$message.error(msg);
        }
        this.$message.success(msg);
      });
    },
    handleCloudPlatformShoot() {
      this.$post(`/nest/start/photograph/${this.data.id}`).then(
        ({ code, msg }) => {
          if (code !== 20000) {
            return this.$message.error(msg);
          }

          this.$message.success(msg);
        }
      );
    },
    beforeCloseDialog() {
      this.$confirm("确定要关闭吗?, 关闭后识别会在后台执行", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        customClass: "aiConfirm"
      })
        .then(() => {
          this.isShowAIModal = false;
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消关闭"
          });
        });
    },
    stop_task_one(item) {
      this.$post(
        `mission/cancel/batch/task/of/one/${this.data.id}/${item.id}`
      ).then(res => {
        if (res.code == 20000) {
          this.$message({
            type: "success",
            message: `${res.msg}`
          });
        } else {
          this.$message({
            type: "warning",
            message: `${res.msg}`
          });
        }
      });
    },
    close_task() {
      this.task_Model("是否结束批量任务", "", "stopAll");
    },
    task_Model(warning_msg, second_msg, fnc) {
      this.taskModel = true;
      this.warning_msg = warning_msg;
      this.second_msg = second_msg;
      this.fnc = fnc;
    },
    //任务情况
    task_pause() {
      if (this.pause_btn == true) {
        this.task_Model("是否确认暂停任务队列", "", "pause");
      } else {
        this.task_Model("是否确认继续任务队列", "", "continue");
      }
    },
    task_start() {
      this.onStartCurTask();
    },
    task_stop() {
      this.task_Model("是否确认停止任务队列", "", "stop");
    },
    task_restart() {
      this.task_Model("是否确认重新开始任务队列", "", "restart");
    },
    cancleSelect() {
      this.checkAll = 0;
      this.taskListCheck = [];
      this.isIndeterminate = false;
    },
    handleCheckAllChange(val) {
      this.taskListCheck = [];
      if (val == true) {
        this.taskList.forEach((item, i) => {
          if (i < 8) {
            this.taskListCheck.push(item);
          }
        });
      } else {
        this.taskListCheck = [];
      }
      this.isIndeterminate = false;
    },
    handleCheckedCitiesChange(value) {
      if (value.length > 8) {
        return false;
      } else {
        let checkedCount = value.length;
        this.checkAll = checkedCount === 8;
        this.isIndeterminate = checkedCount > 0 && checkedCount < 8;
      }
    },
    handleClick(tab, event) {
      this.post_taskId = this.groupData[Number(tab.index)].id;
      this.taskListCheck = [];
      this.checkAll = false;
      this.getGroupList();
    },
    //虚拟摇杆
    change_tab() {
      this.$post("/nest/control/virtual/stick", {
        nestId: this.data.id,
        pitch: this.pitch,
        roll: this.roll,
        yaw: this.yaw,
        throttle: this.throttle
      }).then(res => {});
    },
    change_control() {
      this.$post(`/nest/open/virtual/stick/${this.data.id}`).then(res => {
        if (res.code == 20000) {
          this.$message({
            type: "success",
            message: `${res.msg}`
          });
        } else {
          this.$message({
            type: "warning",
            message: `${res.msg}`
          });
        }
      });
      this.taskModel = false;
      this.showVehicleOpeBtn = false;
      this.control_game = true;
    },
    control_back() {},
    changeTab(i) {
      this.isactive = i;
      if (i == 3) {
      }
      // this.getmaps()
    },
    //选择任务
    chooseTask(id) {
      if (id == undefined) {
        return;
      }
      this.$get(`/task/find/task/details/${id}`).then(res => {
        if (res.code != 20000) {
          console.log("no info");
          // this.$emit('removeAir', 1)
          let airInfo = null;
          this.$emit("airInfo", airInfo);
          return;
        }
        let taskDetails = res.param.taskDetailsDto;
        this.startStopAlt = taskDetails.startStopAlt;
        this.airLineType = taskDetails.taskDetails;
        //航线相关信息
        let airInfo = {
          pointCount: taskDetails.pointCount,
          predictMiles: taskDetails.predictMiles,
          predictFlyTime: taskDetails.predictFlyTime,
          photoCount: taskDetails.photoCount
        };
        this.$emit("airInfo", airInfo);
        //航线详细航点信息
        this.airrouteInfo = taskDetails.airLineMap;
        if (this.airrouteInfo.length == 0) {
          console.log("no airroute");
          return;
        }
        for (let key in this.airrouteInfo) {
          this.handleAirroute(
            this.airrouteInfo[key],
            taskDetails.airLineType,
            id
          );
        }
      });
    },
    async choosePanoramaTask(id, type) {
      if (id == undefined) {
        return;
      }
      // this.currentTask = id;
      const { code, param, msg } = await this.$get(
        `task/find/unify/task/detail/${id}`
      );
      if (code === 20000) {
        const { unifyTaskDto } = param;
        this.handlePanoramaTask(id, unifyTaskDto, type);
      } else {
        this.$message.error(msg);
      }
    },
    handlePanoramaTask(id, param, type) {
      this.startStopAlt = param.takeOffLandAlt;
      this.airLineType = param.airLineType;
      if (param) {
        this.airInfo = {
          pointCount: param.pointCount,
          predictMiles: param.predictMiles || 0,
          predictFlyTime: param.predictFlyTime,
          photoCount: param.photoCount
        };
        if (type === 10) {
          const points = JSON.parse(param.unifyAirLineJson);
          let info = [];
          points.forEach(item => {
            info.push(
              item.aircraftLocationLongitude,
              item.aircraftLocationLatitude,
              item.aircraftLocationAltitude
              // this.airLineType == 2 ? item.aircraftLocationAltitude - this.mapInfo.alt : item.aircraftLocationAltitude,
            );
            this.heighestPointAlt =
              item.aircraftLocationAltitude > this.heighestPointAlt
                ? item.aircraftLocationAltitude
                : this.heighestPointAlt;
          });
          this.$refs.earth.removeAir();
          this.$refs.earth.drawAir(id, info);
        } else if (type == 7 || type == 6) {
          const {
            mapConfigs: { points }
          } = JSON.parse(param.unifyAirLineJson);
          let info = [];
          points[this.currentMission].forEach(item => {
            info.push(item.location.lng, item.location.lat, item.location.alt);
            this.heighestPointAlt =
              item.location.alt > this.heighestPointAlt
                ? item.location.alt
                : this.heighestPointAlt;
          });
          this.pointsList = points;
          this.$refs.earth.removeAir();
          this.$refs.earth.drawAir(id, info);
        } else {
          const {
            mapConfigs: { points }
          } = JSON.parse(param.unifyAirLineJson);
          let info = [];
          points.forEach(item => {
            info.push(
              item.location.lng,
              item.location.lat,
              item.location.alt
              // this.airLineType == 2 ? item.location.alt - this.mapInfo.alt : item.location.alt,
            );
            this.heighestPointAlt =
              item.location.alt > this.heighestPointAlt
                ? item.location.alt
                : this.heighestPointAlt;
          });
          this.$refs.earth.removeAir();
          this.$refs.earth.drawAir(id, info);
        }
      }
    },
    ischeck(checkedNodes, ischecked, haveChild) {
      let tab = this.isactive;
      if (checkedNodes.firstCheck) {
        checkedNodes.firstCheck = false;
        return;
      }
      if (checkedNodes.type == 1) {
        //单选
        let { id } = checkedNodes;
        let index = this.checked.indexOf(id);
        // 当前节点不在this.checked中,且当前节点为选中状态
        if (index < 0 && this.checked.length && ischecked) {
          this.$message.warning("只能选中一个节点");
          this.$refs.treeForm.setChecked(checkedNodes, false); // 取消当前节点的选中状态
          return;
        }
        // 当前节点在this.checked中,当前节点为未选中状态(主动去掉当前选中状态)
        if (!ischecked && index >= 0 && this.checked.length) {
          this.checked = [];
        }
        // 当前节点不在this.checked(长度为0)中,当前节点为选中状态,this.checked中存储当前节点id
        if (index < 0 && !this.checked.length && ischecked) {
          this.checked.push(id);
        }
      }
      // console.log(checkedNodes,this.data);
      if (ischecked) {
        this.handleCheck(checkedNodes);
      } else {
        if (checkedNodes.type == 3) {
          this.$refs.earth.removeAir(checkedNodes.id);
        } else {
          this.currEntityId = null;
          this.$refs.earth.delentities(checkedNodes.id, checkedNodes.type);
        }
      }
    },
    handleCheck(item) {
      if (item.type == 2) {
        this.currEntityId = item.id;
        let modelDirPath = item.route;
        this.$refs.earth.addModel(
          {
            modelDirPath: modelDirPath,
            maximumScreenSpaceError: item.geometricError,
            modelExtraParam: 0
          },
          item.id
        );
      } else if (item.type == 1) {
        let url = item.route;
        this.$refs.earth.initTerrain(url);
      } else if (item.type == 0) {
        let modelDirPath = item.route;
        let range = item.layerRange ? JSON.parse(item.layerRange) : null;
        this.$refs.earth.orthophoto(item.route, item.id, range);
      } else if (item.type == 3) {
        if (item.nestInfo != null) {
          item.nestInfo.forEach((items, i) => {
            this.hangxiandetail(items);
          });
        } else {
          this.hangxiandetail(item);
        }
      } else if (item.type == 4) {
        // this.$refs.earth.toggleTubeJson(item.id, item.name);
        if (item.route.substr(item.route.length - 4, 4) == "json") {
          this.$refs.earth.toggleTubeJson(item.id, item.name);
        } else {
          this.$refs.earth.toggleKml(item.id, item.route);
        }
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
        airData.forEach(item => {
          airPointList.push(
            item.wayPointLongitude,
            item.wayPointLatitude,
            item.wayPointAltitude
          );
          this.heighestPointAlt =
            item.wayPointAltitude > this.heighestPointAlt
              ? item.wayPointAltitude
              : this.heighestPointAlt;
        });
      } else {
        airData.forEach(item => {
          airPointList.push(
            item.aircraftLocationLongitude,
            item.aircraftLocationLatitude,
            item.aircraftLocationAltitude
            // airLineType == 2 ? item.aircraftLocationAltitude - this.mapInfo.alt : item.aircraftLocationAltitude,
          );
          this.heighestPointAlt =
            item.aircraftLocationAltitude > this.heighestPointAlt
              ? item.aircraftLocationAltitude
              : this.heighestPointAlt;
        });
      }
      this.positonList.push(id, airPointList);
      // console.log(id,airPointList,'航线渲染啦');
      this.$refs.earth.drawAir(id, airPointList);
    },
    renderContent(h, { node, data, store }) {
      // 将默认加载的图层设为勾选状态
      if (data.firstRender && data.isPreload == 1) {
        node.checked = true;
        data.firstRender = false;
        data.firstCheck = true;
      }
      if (data.type == this.isactive) {
        node.visible = true;
        return (
          <span>
            <span>
              <span>{node.label}</span>
            </span>
          </span>
        );
      } else {
        node.visible = false;
      }
    },
    async getNestAirrouteList(nestId) {
      let huida = await this.$get(
        `/task/list/task/of/manage/no/page/${nestId}`
      );
      if (huida.code != 20000) {
        this.nestAirrouteList = [];
        this.$message({
          type: "warning",
          message: `${huida.msg}`
        });
      } else {
        this.nestAirrouteList = huida.param.list;
        this.nestAirrouteList.forEach((item, i) => {
          item.id = item.id;
          item.name = item.name;
          item.type = 3;
        });
        this.dataInfo.forEach(item => {
          if (item.type == 3) {
            if (item.nestId == nestId) {
              item.nestInfo = this.nestAirrouteList;
            }
          }
        });
      }
    },
    async getmaps() {
      //获取图层列表
      let res = await this.$post("/gisdataFileRoute/listFileRouteBy", {
        source: 0
      });
      if (res.code == 20000) {
        this.dataInfo = res.param.gisdataFileRouteEntityList;
        // console.log("getmaps", this.dataInfo);
        // 图层默认加载
        this.dataInfo.forEach(item => {
          item.firstRender = true;
          item.firstCheck = false;
          item.isfather = true;
          if (item.type == 3) {
            if (item.taskEntityList) {
              item.taskEntityList.forEach((items, i) => {
                items.id = items.id;
                items.name = items.name;
                items.tasktype = items.type;
                items.disabled = false;
                items.type = 3;
                item.nestInfo = null;
              });
            }
            item.nestInfo = item.taskEntityList;
          }
          if (item.type != 3 && item.isPreload) {
            this.handleCheck(item);
          }
        });
      }
    },
    //节点删除
    remove(node, data) {
      const parent = node.parent;
      const children = parent.data.children || parent.data;
      const index = children.findIndex(d => d.id === data.id);
      children.splice(index, 1);
    },
    async clickNode(data, node, obj) {
      if (data.type == 3) {
        if (node.level == 1) {
          this.getNestAirrouteList(data.nestId);
        } else {
          if (node.checked == true) {
            this.nestList.forEach(item => {
              if (item.nestId == node.parent.data.nestId) {
                let position = [item.lon, item.lat, 1000];
                this.$refs.earth.flyToPosition(position, 2);
              }
            });
          } else {
            this.$message({
              type: "warning",
              message: "请勾选需要预览的航线"
            });
          }
        }
      }
      //点击节点触发,不同层级的level事件不同
      //可对应界面变化，比如通过v-if控制模块显隐

      if (!node.checked) {
        return;
      }
      this.currEntityId = data.id;
      if (data.latitude == null) {
        this.$refs.earth.flyToEntity(data.id, 2, data.type);
      } else {
        let position = [data.longitude, data.latitude, data.altitude];
        this.$refs.earth.flyToPosition(position, 2);
      }
    },
    handleClose(done) {
      done();
    },
    flyto(id) {
      this.$refs.earth.flyToed(id);
    },
    //3d切换
    handleSceneMode() {
      this.is3D = !this.is3D;
      // console.log(this.$refs);
      this.$refs.earth.changeSceneMode(this.is3D);
    },
    changeTask(val) {
      console.log(val);
      if (val.gainDataMode === undefined) {
        this.selectValue = 0;
        console.log("这是改变任务1", val);
      } else {
        this.selectValue = val.gainDataMode;
        console.log("这是改变任务2", val);
      }
      if (val.gainVideo === undefined) {
        this.selectValues = 0;
        console.log("这是改变任务1", val);
      } else {
        this.selectValues = val.gainVideo;
        console.log("这是改变任务2", val);
      }
      this.mapid = val.missionId;
    },
    getSelect(value) {
      this.selectValue = value;
    },
    getSelects(value) {
      this.selectValues = value;
    },
    canbe_show(name) {
      if (this.searchTaskListKeyWords != "") {
        if (name.search(this.searchTaskListKeyWords) != -1) {
          return true;
        } else {
          return false;
        }
      } else {
        return true;
      }
    },
    //双击事件
    viewFullScreen(event) {
      let el = event.path[1];
      if (this.status == 1) {
        if (el.requestFullscreen) {
          el.requestFullscreen();
          this.status = 2;
        } else if (el.mozRequestFullScreen) {
          el.mozRequestFullScreen();
          this.status = 2;
        } else if (el.msRequestFullscreen) {
          el.msRequestFullscreen();
          this.status = 2;
        } else if (el.webkitRequestFullscreen) {
          el.webkitRequestFullScreen();
          this.status = 2;
        }
      } else if (this.status == 2) {
        if (document.exitFullscreen) {
          document.exitFullscreen();
          this.status = 1;
        } else if (document.msExitFullscreen) {
          document.msExitFullscreen();
          this.status = 1;
        } else if (document.mozCancelFullScreen) {
          document.mozCancelFullScreen();
          this.status = 1;
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
          this.status = 1;
        }
      }
      this.$nextTick(() => {
        this.videoResize();
      });
    },
    //重新推流
    reflashed() {
      this.refreshClick = true;
      let that = this;
      this.DdialogVisible = true;
    },
    // 刷新视频
    flvRefrash() {
      this.handleReloadVideo("drone");
      this.handleReloadVideo("inner");
      this.handleReloadVideo("outer");
    },
    handleReloadVideo(type) {
      switch (type) {
        case "outer":
          this.isOuterReload = true;
          this.$nextTick(() => {
            this.isOuterReload = false;
          });
          break;
        case "inner":
          this.isInnerReload = true;
          this.$nextTick(() => {
            this.isInnerReload = false;
          });
          break;
        case "drone":
          this.isDroneReload = true;
          this.$nextTick(() => {
            this.isDroneReload = false;
          });
          break;
      }
    },
    //按钮触发
    async onBtnContrl(list, alt) {
      console.log(
        "list: ",
        list,
        typeof Number.parseFloat(1).toFixed(1),
        Number.parseFloat(1).toFixed(1)
      );
      this.btn_contrl_box = !this.btn_contrl_box;
      if (list.key == "任务重发") {
        let res = await this.$post(`/mission/start/mission`, {
          missionId: this.missionId,
          gainDataMode: this.selectValue,
          gainVideo: this.selectValues
        });
        this.$message({
          type: "success",
          message: `一键重发成功!`
        });
      } else if (list.key == "立即前往备降点") {
        this.$post(`/nest/immediately/goto/back/land/point`, {
          nestId: this.data.id,
          alt: Number.parseFloat(alt).toFixed(1)
        }).then(({ code, msg }) => {
          this.$message({
            type: code == 20000 ? "success" : "error",
            message: `${msg}`
          });
        });
      } else if (list.key === "任务暂停" || list.key === "任务继续") {
        await this.$post(`${list.val}/${this.data.id}`);
        this.$message.success("指令发送成功!");
      } else {
        if (list.key == "云台控制") {
          this.cloundContrl = !this.cloundContrl;
          return;
        }

        if (list.key === "网络状态检测") {
          // 显示检测弹出窗
          return;
        }

        if (list.key === "开启虚拟摇杆") {
          this.control_game = true;
        } else if (list.key === "关闭虚拟摇杆") {
          this.control_game = false;
        }

        await this.$post(`/nest${list.val}/${this.data.id}`);
        this.$message({
          type: "success",
          message: `指令发送成功!`
        });
      }
    },
    handleCtrlPanelOperate() {
      // 云台，网络监控
      this.btn_contrl_box = !this.btn_contrl_box;
      this.cloundContrl = !this.cloundContrl;
    },
    //打开天线
    async onBtnContrls(list) {
      await this.$post(`/nest/${list.val}/${this.data.id}/true`);
      this.$message({
        type: "success",
        message: `指令发送成功!`
      });
      this.showNestPreCheck = false;
    },
    //调试面板
    dubugControl() {
      this.isShowDebugPanel = !this.isShowDebugPanel;
    },
    //控制面板
    btn_contrl() {
      this.btn_contrl_box = !this.btn_contrl_box;
    },
    handelCloundContrl(flag) {
      this.cloundContrl = flag;
    },
    //动画效果
    add() {
      this.boxtext.splice(0, 0, this.boxtext1[this.btnNum]);
      this.btnNum++;
    },
    remove() {
      this.boxtext.splice(this.boxtext.length - 1, 1);
    },
    anniment() {
      this.boxindex = this.boxindex - 1;
      this.boxtext = this.boxtext.concat(this.boxtext1);
    },
    //暂停任务
    handleClose() {
      this.$post(`/mission/pause/mission/${this.data.id}`, {}).then(res => {});
      this.dialogVisible = false;
      this.stopMissiontext = "继续任务";
    },
    taskModelClose() {
      if (this.fnc == "control") {
        this.change_control();
      } else if (this.fnc == "pause") {
        this.$post(`mission/pause/batch/task/${this.data.id}`).then(res => {
          if (res.code == 20000) {
            this.$message({
              type: "success",
              message: `${res.msg}`
            });
          } else {
            this.$message({
              type: "success",
              message: `${res.msg}`
            });
          }
        });
      } else if (this.fnc == "stop") {
        this.$post(`mission/stop/batch/task/${this.data.id}`).then(res => {
          if (res.code == 20000) {
            this.$message({
              type: "success",
              message: `${res.msg}`
            });
            this.task_stop = !this.task_stop;
            this.start_btn = true;
            this.task_current = 0;
          } else {
            this.$message({
              type: "success",
              message: `${res.msg}`
            });
          }
        });
      } else if (this.fnc == "continue") {
        this.$post(`mission/continue/batch/task/${this.data.id}`).then(res => {
          if (res.code == 20000) {
            this.$message({
              type: "success",
              message: `${res.msg}`
            });
            this.pause_btn = !this.pause_btn;
          } else {
            this.$message({
              type: "success",
              message: `${res.msg}`
            });
          }
        });
      } else if (this.fnc == "stopAll") {
        this.$post(`mission/end/batch/task/${this.data.id}`).then(res => {
          if (res.code == 20000) {
            this.taskListCheck = [];
            this.taskListShow = false;
            this.restart = false;
            this.isIndeterminate = false;
            this.checkAll = false;
            this.targetCurrentTaskProgress = {};
            this.$message({
              type: "success",
              message: "结束批量任务成功"
            });
          } else {
            this.$message({
              type: "warning",
              message: `${res.msg}`
            });
          }
        });
      } else if (this.fnc == "restart") {
        this.$post(`mission/re/start/batch/task/${this.data.id}`).then(res => {
          if (res.code == 20000) {
            this.$message({
              type: "success",
              message: `${res.msg}`
            });
          } else {
            this.$message({
              type: "warning",
              message: `${res.msg}`
            });
          }
        });
      }
      this.taskModel = false;
    },
    //任务超时或者失败
    DhandleClose() {
      let that = this;
      this.$post(`/nest/aircraft/re/push/${this.data.id}`, {}).then(res => {
        if (res.code == 20000) {
          this.$message({
            type: "success",
            message: `${res.msg}`
          });
          that.times = setTimeout(() => {
            that.refreshClick = false;
          }, 1000);
          this.DdialogVisible = false;
        } else {
          this.$message({
            type: "warning",
            message: `${res.msg}`
          });
          that.times = setTimeout(() => {
            that.refreshClick = false;
          }, 1000);
          this.DdialogVisible = false;
        }
      });
    },
    stopmissioned() {
      this.$post(`/mission/stop/mission/${this.data.id}`, {}).then(res => {});
    },
    stopmission() {
      if (this.stoptype == true) {
        this.$get(`/mission/continue/mission?nestId=${this.data.id}&breakPoint=true`, {}).then(
          res => {
            if (res.code == 20000) {
              this.$message({
                type: "success",
                message: `${res.msg}`
              });
            } else {
              this.$message({
                type: "warning",
                message: `${res.msg}`
              });
            }
          }
        );
        this.stopMissiontext = "暂停任务";
      } else if (this.stoptype == false) {
        this.dialogVisible = true;
      }
      this.stoptype = !this.stoptype;
    },
    // 返回
    goBack() {
      this.$router.push("/home-page");
    },
    // 显示隐藏任务列表模态框
    showTaskList(flag, p) {
      this.searchTaskListKeyWords = "";
      this.showTaskListModal = flag;
      if (p == 0) {
        this.moreChose = false;
      } else {
        this.moreChose = true;
      }
      this.activeName = null;
      this.post_taskId = null;
      this.getGroupList();
    },
    //查询标签
    getGroupList(defaultTaskId) {
      let selectAll = {
        name: "全部",
        id: null
      };
      this.$post("/sysTag/listSysTagBy", {
        nestId: this.data.unitId === -1 ? undefined : this.data.id,
        unitId: this.data.unitId
      }).then(res => {
        if (res.code == 20000) {
          let sysTagEntityList = res.param.sysTagEntityList;
          let list = [];
          sysTagEntityList.forEach(item => {
            console.log(item.isTask);
            if (item.isTask > 0) {
              list.push({
                name: item.name,
                id: item.id,
                seq: item.seq
              });
            }
          });

          console.log(list, "list");
          function compare(property) {
            return function(a, b) {
              var value1 = a[property];
              var value2 = b[property];
              return value1 - value2;
            };
          }
          list = list.sort(compare("seq"));
          list.unshift(selectAll);
          if (list.length === this.groupData.length) {
            for (let i = 0; i < list.length; i++) {
              if (list[i].id !== this.groupData[i].id) {
                this.groupData = list;
                break;
              }
            }
          } else {
            this.groupData = list;
          }

          if (!this.post_taskId) {
            this.post_taskId = 0;
            this.activeName = list[0].name;
          }
          this.$get(`/task/list/task/${this.data.id}/${this.post_taskId}`).then(
            res => {
              if (res.code === 20000) {
                res.param.taskList.forEach(item => {
                  item.active = false;
                });
                this.taskList = res.param.taskList;
                // console.log('-------------', this.taskList);
                if (defaultTaskId) {
                  this.taskList.forEach(item => {
                    if (item.id == defaultTaskId) {
                      //   console.log('--------', item);
                      this.handleDefaultTask(item);
                    }
                  });
                }
              } else {
                this.taskList = [];
              }
            }
          );
        } else {
          this.$get(`/task/list/task/${this.data.id}`).then(res => {
            res.param.taskList.forEach(item => {
              item.active = false;
            });
            this.taskList = res.param.taskList;
            this.groupData = [];
            this.activeName = null;
            console.log("=================", this.taskList);
            if (defaultTaskId) {
              this.taskList.forEach(item => {
                if (item.id == defaultTaskId) {
                  console.log("=========", item);
                  this.handleDefaultTask(item);
                }
              });
            }
          });
        }
      });
    },
    handleDefaultTask(info) {
      console.log(info);
      this.heighestPointAlt = 0;
      this.pointsList = [];
      if (info.type == 0 || info.type == 3) {
        if (info.id != undefined) {
          this.chooseTask(info.id);
        }
      } else {
        if (info.id != undefined) {
          this.choosePanoramaTask(info.id, info.type);
        }
      }

      this.taskListShow = true;
      this.currentTaskInfo = {
        taskId: info.id,
        taskName: info.name,
        taskPercentage: 0,
        taskType: info.type,
        taskList: false,
        flyTime: "",
        missionProgressDtoList: info.vehicles.map(vh => {
          return {
            missionId: vh.id,
            missionName: vh.code,
            missionPercentage: 0,
            missionState: -1
            // gainDataMode: 2,
            // gainVideo: 1,
          };
        })
      };
      this.generateTargetCurrentTaskProgress({
        ...this.currentTaskInfo
      });

      this.changeTask({
        gainDataMode: 2,
        gainVideo: 1
      });
      this.missionId = info.vehicles[0].id;
      let tempObj = { ...this.targetCurrentTaskProgress };
      this.reCheck();
      setTimeout(() => {
        this.showNestPreCheck = true;
      }, 100);
      this.targetCurrentTaskProgress = { ...tempObj };
      if (this.pointsList.length !== 0) {
        let info = [];
        this.pointsList[0].forEach(item => {
          info.push(item.location.lng, item.location.lat, item.location.alt);
        });
        this.$refs.earth.removeAir();
        this.$refs.earth.drawAir(0, info);
      }
    },
    // 展开折叠
    changeActive(index) {
      this.taskList[index].active = !this.taskList[index].active;
    },
    task_activeChange() {
      this.task_active = !this.task_active;
    },
    // 选择任务
    async selectTask(isMore, defaultTaskId) {
      var that = this;
      if (this.taskListCheck.length <= 1) {
        this.$confirmBox("此操作将选择该任务待执行, 是否继续?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
          closeOnClickModal: true
        })
          .then(() => {
            this.heighestPointAlt = 0;
            this.pointsList = [];
            if (isMore.type == 0 || isMore.type == 3) {
              if (isMore.id != undefined) {
                that.chooseTask(isMore.id);
              }
            } else {
              if (isMore.id != undefined) {
                that.choosePanoramaTask(isMore.id, isMore.type);
              }
            }
            that.taskListShow = true;
            that.$message({
              type: "success",
              message: "已选择该任务!"
            });
            // 选择任务后，初始化当前选中的任务进度信息
            that.currentTaskInfo = {
              taskId: isMore.id,
              taskName: isMore.name,
              taskPercentage: 0,
              taskType: isMore.type,
              taskList: false,
              flyTime: "",
              missionProgressDtoList: isMore.vehicles.map(vh => {
                return {
                  missionId: vh.id,
                  missionName: vh.code,
                  missionPercentage: 0,
                  missionState: -1
                };
              })
            };
            that.isfirst = true;
            this.$nextTick(() => {
              that.showTaskList(false);
            });
            that.generateTargetCurrentTaskProgress({
              ...that.currentTaskInfo
            });
            that.$refs.earth.initMap();
            // 关闭弹框
          })
          .catch(() => {
            // that.showTaskList(false);
          });
      } else {
        this.start_btn = true;
        this.task_total = 1;
        this.$confirmBox("此操作将选择该任务待执行, 是否继续?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
          closeOnClickModal: true
        })
          .then(() => {
            that.taskListCheck.forEach(item => {
              if (item.type == 0 || item.type == 3) {
                if (item.id != undefined) {
                  that.chooseTask(item.id);
                }
              } else {
                if (item.id != undefined) {
                  that.choosePanoramaTask(item.id, item.type);
                }
              }
            });
            that.taskListShow = true;
            that.$message({
              type: "success",
              message: "已选择该任务!"
            });
            // 选择任务后，初始化当前选中的任务进度信息
            that.currentTaskInfo = {
              taskId: that.taskListCheck[0].id,
              taskName: that.taskListCheck[0].name,
              taskPercentage: 0,
              taskType: that.taskListCheck[0].type,
              taskList: false,
              flyTime: "",
              missionProgressDtoList: that.taskListCheck[0].vehicles.map(vh => {
                return {
                  missionId: vh.id,
                  missionName: vh.code,
                  missionPercentage: 0,
                  missionState: -1
                };
              })
            };
            that.isfirst = true;
            this.$nextTick(() => {
              that.showTaskList(false);
            });
            that.generateTargetCurrentTaskProgress({
              ...that.currentTaskInfo
            });
            that.$refs.earth.initMap();

            // 关闭弹框
          })
          .catch(() => {
            // that.showTaskList(false);
          });
      }
    },
    async onStartCurTask(vehicle, index) {
      console.log(vehicle, index);
      this.$confirmBox(
        `您当前航线设置起降航高${this.airLineType == 2 ? "（海拔）" : ""}为${
          this.startStopAlt
        }m，该航线最高航点为${this.heighestPointAlt}m，是否需要重设起降航高？`,
        "提示",
        {
          confirmButtonText: "按照当前航高飞行",
          cancelButtonText: "重设起降航高",
          type: "warning",
          closeOnClickModal: true,
          distinguishCancelAndClose: true
        }
      )
        .then(async () => {
          if (vehicle) {
            this.missionId = vehicle.missionId;
          }
          // 发送启动（再次）、暂停该任务请求
          // 若发送成功，马上修改本地targetCurrentTaskProgress对应的按钮显示和禁用情况，
          // 当下次websocket数据更新之后，会再次自动调用generateTargetCurrentTaskProgress更新targetCurrentTaskProgress数据
          // 模拟假定200ms指令发送成功，修改本地状态
          //-1未执行 -2未知 0-执行中 1-执行完毕 2-执行异常 3-暂停
          this.showNestPreCheck = true;
          let tempObj = { ...this.targetCurrentTaskProgress };
          this.reCheck();
          this.targetCurrentTaskProgress = { ...tempObj };
          if (this.pointsList.length !== 0) {
            let info = [];
            this.pointsList[index].forEach(item => {
              info.push(
                item.location.lng,
                item.location.lat,
                item.location.alt
              );
            });
            this.$refs.earth.removeAir();
            this.$refs.earth.drawAir(index, info);
          }
        })
        .catch(action => {
          if (action === "cancel") {
            this.$router.push("/air-plan");
          }
        });
    },

    async onDeleteCurTask() {
      this.warn_alert = false;
      this.$confirmBox("此操作将选择终止该任务, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
        closeOnClickModal: true
      }).then(async () => {
        await this.$post(
          `mission/test/stop/mission/${this.currentTaskInfo.taskId}`,
          {}
        );
        this.$refs.earth.removeAir(this.currentTaskInfo.taskId);
        // 发送清空当前正在执行的任务请求
        this.currentTaskInfo = {};
        sessionStorage.setItem("taskInfo", "");
        this.targetCurrentTaskProgress = {};
      });
    },

    // 根据返回的任务进度信息数据计算页面显示的任务进度信息
    generateTargetCurrentTaskProgress(currentTaskInfo, changeMissionId) {
      //   console.log(currentTaskInfo, changeMissionId);
      if (currentTaskInfo && Object.keys.length === 0) {
        this.targetCurrentTaskProgress = {};
        return;
      }
      if (currentTaskInfo && Object.keys.length > 0) {
        // 更新数据时重新生成目标数据
        let persent = 0;
        if (currentTaskInfo.taskId === this.targetCurrentTaskProgress.taskId) {
          let tempObj1 = {};
          currentTaskInfo.missionProgressDtoList.forEach((item, i) => {
            if (item.missionState == 1) {
              persent++;
            }
            tempObj1 = {
              taskId: currentTaskInfo.taskId,
              taskName: currentTaskInfo.taskName,
              taskPercentage: `${persent} / ${currentTaskInfo.missionProgressDtoList.length}`,
              flyTime: currentTaskInfo.flyTime || 0,
              missionProgressDtoList: [],
              taskType: currentTaskInfo.taskType
            };
          });
          let tempArr = [];
          let num = 1;
          this.targetCurrentTaskProgress.missionProgressDtoList.forEach(
            item1 => {
              // console.log(item);
              let flag = true;

              currentTaskInfo.missionProgressDtoList.forEach((item2, index) => {
                if (item1.missionId === item2.missionId) {
                  // this.missionId = item1.missionId
                  this.missionId = changeMissionId
                    ? item1.missionId
                    : this.missionId;
                  num++;
                  // 当架次状态是0-执行中或4-暂停中时，可点击
                  if (item2.missionState == 1 || item2.missionState == -1) {
                    flag = false;
                  }
                  if (item2.missionState == 0) {
                    this.currentMission = index;
                  }
                  //eslint
                  let tempObj2 = {
                    missionId: item2.missionId,
                    missionName: item2.missionName,
                    missionPercentage: item2.missionPercentage,
                    missionState: item2.missionState,
                    btnText:
                      item2.missionState == 1
                        ? "重新执行"
                        : item2.missionState == 2
                        ? "执行异常"
                        : item2.missionState == -1
                        ? "立即执行"
                        : "执行中",
                    forbidden: flag,
                    gainDataMode: item2.gainDataMode,
                    gainVideo: item2.gainVideo
                  };
                  tempArr.push(tempObj2);
                }
              });
            }
          );
          // 所有架次都无0-执行中和4-暂停中时，所有架次都可点击立即执行/重新执行
          if (
            !tempArr.some(item => {
              return item.missionState === 2 || item.missionState === 0;
            })
          ) {
            tempArr = tempArr.map(vehicle => {
              return {
                ...vehicle,
                forbidden: false,
                btnText: vehicle.missionState === 1 ? "重新执行" : "立即执行"
              };
            });
          }
          tempObj1.missionProgressDtoList = [...tempArr];

          this.targetCurrentTaskProgress = { ...tempObj1 };
          // console.log(this.targetCurrentTaskProgress);
        } else if (
          this.targetCurrentTaskProgress &&
          Object.keys(this.targetCurrentTaskProgress).length === 0
        ) {
          // 初次选择任务，此时targetCurrentTaskProgress为空
          this.targetCurrentTaskProgress = { ...currentTaskInfo };
          this.generateTargetCurrentTaskProgress(
            { ...currentTaskInfo },
            changeMissionId
          );
        }
      }
    },
    // 启动（再次）、暂停任务
    // 切换主视图
    changeFrontView(dom) {
      let tempZeroValue = this.frontViewConfig[dom]; // 当前点击的dom值
      // 当前点击的不是主视图
      if (tempZeroValue !== "zero") {
        let tempZeroKey = ""; // 当前值为主视图的key

        for (let key in this.frontViewConfig) {
          if (this.frontViewConfig[key] === "zero") {
            tempZeroKey = key;
          }
        }
        let tempConfig = {
          ...this.frontViewConfig
        };
        tempConfig[dom] = "zero";
        tempConfig[tempZeroKey] = tempZeroValue;
        if (tempZeroKey === "map" || dom === "map") {
          // this.$refs.mychild.reflash();
        }
        this.frontViewConfig = { ...tempConfig };
      }
    },
    // 初始化地图
    initMap() {
      let map = L.map("td_map_box", {
        center: [22.948276856880895, 113.28002929687501],
        zoom: 7,
        attributionControl: false,
        zoomControl: false
      });
      // 谷歌底图
      L.tileLayer(
        "http://mt{s}.google.cn/maps/vt/lyrs=s&v=w2.114&x={x}&y={y}&z={z}&s=Galil",
        {
          subdomains: "0123"
        }
      ).addTo(map);
      this.map = map;
    },
    // 继续执行
    async continueFly() {
      let boxtext = [
        {
          key: 1,
          val: "平台升起"
        },
        {
          key: 2,
          val: "舱门打开"
        },
        // {
        //   key: 3,
        //   val: "电池装载"
        // }
      ];
      let boxtext1 = [
        {
          key: 4,
          val: "归中释放"
        },
        {
          key: 5,
          val: "卫星搜索"
        },
        {
          key: 6,
          val: "任务上传"
        },
        {
          key: 7,
          val: "飞机起飞"
        },
        {
          key: 8,
          val: ""
        },
        {
          key: 9,
          val: ""
        }
      ];
      this.boxtext = boxtext;
      this.boxtext1 = boxtext1;
      this.showNestPreCheck = false;
      if (this.taskListCheck.length > 1) {
        if (this.countTime != -1) {
          this.$post(
            `mission/batch/task/before/check/continue/exec/${this.data.id}`
          ).then(res => {
            if (res.code == 20000) {
              this.$message({
                type: "success",
                message: `${res.msg}`
              });
            } else {
              this.$message({
                type: "warning",
                message: `${res.msg}`
              });
            }
          });
        } else {
          let ids = [];
          this.taskListCheck.forEach(item => {
            ids.push(item.id);
          });
          ids = ids.reverse();
          this.$post(`mission/start/batch/task`, {
            gainDataMode: 0,
            gainVideo: 1,
            taskIdList: ids,
            flightStrategy: this.flightStrategy
          }).then(res => {
            if (res.code == 20000) {
              this.pause_btn = !this.pause_btn;
              this.$message({
                type: "success",
                message: `${res.msg}`
              });
            } else {
              this.$message({
                type: "success",
                message: `${res.msg}`
              });
            }
          });
        }
      } else {
        let res = await this.$post(`/mission/start/mission`, {
          missionId: this.missionId,
          gainDataMode: this.selectValue,
          gainVideo: this.selectValues,
          flightStrategy: this.flightStrategy
        });
        if (res.code == 20000) {
          this.$message({
            type: "success",
            message: "指令下发成功"
          });
          sessionStorage.setItem(
            "taskInfo",
            JSON.stringify(this.currentTaskInfo)
          );
          this.jindu_list = true;
          this.showVehicleOpeBtn = true;
          // this.$refs.tabs.changeInfoTab("drone");
        } else {
          this.$message({
            type: "warning",
            message: res.msg
          });
          return;
        }
      }
    },
    // 取消执行
    cancelFly() {
      this.showNestPreCheck = false;
      // 取消执行之后，需要更改本地对应的架次状态和按钮显示信息，以及取消按钮禁用
      let tempObj = this.targetCurrentTaskProgress;
      tempObj.missionProgressDtoList = tempObj.missionProgressDtoList.map(
        item => {
          item.forbidden = false;
          if (item.btnText === "暂停执行" && item.missionState === 0) {
            item.btnText = "立即执行";
            item.missionState = -1;
          }
          return item;
        }
      );
      this.targetCurrentTaskProgress = { ...tempObj };
      if (this.countTime != -1) {
        this.$post(
          `mission/batch/task/before/check/cancel/exec/${this.data.id}`
        ).then(res => {
          if (res.code == 20000) {
            this.$message({
              type: "success",
              message: `${res.msg}`
            });
          } else {
            this.$message({
              type: "warning",
              message: `${res.msg}`
            });
          }
        });
      }
      // 模拟显示架次飞行时的暂停/继续、终止架次返航
    },
    stopProgress() {
      this.$get("missionPhoto/result/stopGetMedia", {
        nestUuid: this.data.uuid,
        missionRecordId: this.currentMissionRecordId
      }).then(res => {
        if (res.code == 20000) {
          this.currentMissionRecordId = undefined;
          this.showSyncServer = false;
          this.showSyncCps = false;
          this.$message(
            {
              type: "success",
              message: `任务停止成功`
            },
            100
          );
        } else {
          this.currentMissionRecordId = undefined;
          this.showSyncServer = false;
          this.showSyncCps = false;
          this.$message(
            {
              type: "warning",
              message: `${res.msg}`
            },
            100
          );
        }
      });
    },
    // 重新检查
    async reCheck() {
      this.nestPreCheckInfo.completed = 1;
      this.nestPreCheckInfo = {
        nestStatus: null, // 基站状态0-Standby 1-其他状态
        battery: null, // 0-电池不在位 1-电池在位 -1-未知 2-异常
        antenna: null, // 0-天线未打开 1-天线已打开 -1-未知 2-异常
        weather: null, // 0-天气不能飞行 1-天气能飞行 -1-未知 2-异常
        completed: null, // 0-未检查完毕 1-已检查完毕全部通过 -1未知 2-异常
        msg: {
          nestStatus: null, // 基站状态0-Standby 1-其他状态
          battery: null, // 0-电池不在位 1-电池在位 -1-未知 2-异常
          antenna: null, // 0-天线未打开 1-天线已打开 -1-未知 2-异常
          weather: null, // 0-天气不能飞行 1-天气能飞行 -1-未知 2-异常
          completed: null
        }
      };
      let res = await this.$post(
        `mission/test/task/before/check/${this.data.uuid}`
      );
    },
    websocketonopen() {
      // 连接建立之后执行send方法发送数据
      let actions = { test: "12345" };
      this.websocketsend(JSON.stringify(actions));
    },
    websocketonerror(e) {
      // 连接建立失败重连
      this.initWebSocket();
    },
    websocketonmessage(e) {
      // 数据接收
      const redata = JSON.parse(e.data);
      //基站信息
      if (redata.topic == "NEST_AIRCRAFT_INFO_DTO") {
        this.isfly = 1;
        this.nestDroneInfo.droneInfo = redata.param.dto.droneInfo;
        this.droneLiveStreaming = redata.param.dto.droneInfo.liveStreaming;
        if (redata.param.dto.nestInfo) {
          const batteryList = redata.param.dto.nestInfo.batteryList || [];
          batteryList.forEach((item, i) => {
            if (item.state == "03") {
              item.percentage =
                redata.param.dto.droneInfo.batteryChargeInPercent;
            }
          });
        }
        this.nestDroneInfo.nestInfo = redata.param.dto.nestInfo;
        this.isDroneFlying = !!redata.param.dto.nestInfo.flying;
        this.aircraftConnected = redata.param.dto.nestInfo.aircraftConnected;
        if (redata.param.dto.nestInfo.pauseBtnPreview == 0) {
          this.showVehicleOpeBtn = false;
        } else {
          this.showVehicleOpeBtn = true;
        }
        if (redata.param.dto.nestInfo.flying == 1) {
          this.jindu_list = false;
        } else {
          // this.$refs.earth.closeFly();
        }
        this.droneTakeOff = redata.param.dto.nestInfo.nestState;
        //飞行中状态值改变
        if (redata.param.dto.nestInfo.nestState == "起飞") {
          this.jindu_list = false;
          this.changeFrontView("drone");
        }
        if (redata.param.dto.nestInfo.nestState == "回收中") {
          this.warn_alert = false;
        }
        if (redata.param.dto.nestInfo.nestState == "待机") {
        }
      }
      //服务和基站
      if (redata.topic == "NEST_SERVER_LINKED_STATE") {
        this.concat = redata.param.dto;
      }
      //mini基站信息
      if (redata.topic == "MINI_NEST_AIRCRAFT_INFO_DTO") {
        this.isfly = 1;
        this.nestDroneInfo.droneInfo = redata.param.dto.miniAircraftInfoDto;
        this.droneLiveStreaming =
          redata.param.dto.miniAircraftInfoDto.liveStreaming;
        if (redata.param.dto.miniNestInfoDto.pauseBtnPreview == 0) {
          this.showVehicleOpeBtn = false;
        } else {
          this.showVehicleOpeBtn = true;
        }
        this.droneTakeOff = redata.param.dto.miniNestInfoDto.nest;
        //飞行中状态值改变
        if (redata.param.dto.miniNestInfoDto.nest == "起飞") {
          this.jindu_list = false;
          this.changeFrontView("drone");
        }
        if (redata.param.dto.miniNestInfoDto.nest == "回收中") {
          this.warn_alert = false;
        }
        if (redata.param.dto.miniNestInfoDto.nest == "待机") {
        }
        this.nestDroneInfo.nestInfo = redata.param.dto.miniNestInfoDto;
        if (redata.param.dto.miniNestInfoDto.flying == 1) {
          // this.isfly = redata.param.dto.miniNestInfoDto.flying;
        } else {
          // this.$refs.earth.closeFly();
        }
      }

      if (redata.topic === "SIMPLE_NEST_AIRCRAFT_INFO_DTO") {
        this.nestDroneInfo.nestInfo = redata.param.dto;
        this.nestDroneInfo.droneInfo = redata.param.dto;
      }

      if (redata.topic === "FIX_DEBUG_PANEL") {
        this.debugPanelStatus = redata.param.dto;
      }
    },
    websocketsend(Data) {
      // 数据发送
      this.websock.send(Data);
    },
    dchange() {
      let that = this;
      setTimeout(() => {
        that.flyingList = [
          {
            id: that.data.uuid,
            lat: that.data.lat,
            lon: that.data.lon,
            nestId: that.data.id,
            altitude: undefined,
            flying: 1
          }
        ];
        that.$refs.earth.drawAircraft(that.flyingList);
      }, 2000);
    },
    websocketclose(e) {
      // 关闭
      console.log("断开连接", e);
    },
    initWebSocket() {
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      this.websock = new WebSocket(
        `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/2/${this.data.uuid}`
      );
      this.websock.onmessage = this.websocketonmessage;
      this.websock.onopen = this.websocketonopen;
      this.websock.onerror = this.websocketonerror;
      this.websock.onclose = this.websocketclose;
    },
    initWebSockets() {
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      this.websocks = new WebSocket(
        `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/3/${this.data.uuid}`
      );
      this.websocks.onmessage = this.websocketonmessagedd;
      this.websocks.onopen = this.websocketonopendd;
      this.websocks.onerror = this.websocketonerrordd;
      this.websocks.onclose = this.websocketclosedd;
    },
    websocketonopendd() {
      // 连接建立之后执行send方法发送数据
      let actions = { test: "12345" };
      this.websocketsenddd(JSON.stringify(actions));
    },
    websocketonerrordd(e) {
      // 连接建立失败重连
      this.initWebSocket();
    },
    timecount() {
      this.countTime = this.countTime - 1;
      if (this.countTime == 0) {
        this.countTime = 30;
        this.showNestPreCheck = false;
      }
      setTimeout(this.timecount, 1000);
    },
    websocketonmessagedd(e) {
      // 数据接收
      const redata = JSON.parse(e.data);
      if (redata.topic == "BATCH_TASK_COUNT_DOWN") {
        this.showNestPreCheck = true;
        this.countTime = redata.param.countDownTimeInSecond;
        this.timecount();
        this.reCheck();
      }
      if (redata.topic == "BATCH_TASK_END") {
        if (redata.msg) {
          this.taskListCheck = [];
          this.taskListShow = false;
        }
      }
      if (redata.topic == "BATCH_TASK_LIST") {
        this.taskListShow = true;
        let newTaskList = redata.param.batchTaskBody.taskBodyList;
        this.task_time = redata.param.batchTaskBody.flyTotalTime;
        this.task_current = redata.param.batchTaskBody.taskCurrentIndex + 1;
        this.task_total = redata.param.batchTaskBody.totalTaskConut;
        if (redata.param.batchTaskBody.startOrStop == 0) {
          this.start_btn = true;
          this.taskListShow = false;
        } else if (redata.param.batchTaskBody.startOrStop == 1) {
          this.start_btn = false;
        } else {
          this.restart = true;
        }
        if (redata.param.batchTaskBody.pauseOrContinue == 0) {
          this.pause_btn = false;
        } else {
          this.pause_btn = true;
        }
        newTaskList.forEach(item => {
          item.id = item.taskId;
          item.name = item.taskName;
        });
        this.taskListCheck = newTaskList;
      }
      if (redata.topic == "TASK_PROGRESS_DTO") {
        this.currentTaskInfo = redata.param.dto;
        this.curTaskType = redata.param.dto.taskType;
        if (
          this.currentTaskInfo.taskType == 0 ||
          this.currentTaskInfo.taskType == 3
        ) {
          if (this.firstline == true) {
            if (this.currentTaskInfo.taskId != undefined) {
              this.chooseTask(this.currentTaskInfo.taskId);
            }
            this.firstline = false;
          }
        } else {
          if (this.firstline == true) {
            if (this.currentTaskInfo.taskId != undefined) {
              this.choosePanoramaTask(
                this.currentTaskInfo.taskId,
                this.currentTaskInfo.taskType
              );
            }
            this.firstline = false;
          }
        }
        this.targetCurrentTaskProgress = redata.param.dto;
        this.generateTargetCurrentTaskProgress({ ...redata.param.dto }, 0);
        this.selectValue = this.targetCurrentTaskProgress.missionProgressDtoList[0].gainDataMode;
        this.selectValues = this.targetCurrentTaskProgress.missionProgressDtoList[0].gainVideo;
      }
      if (redata.topic == "START_BEFORE_CHECK") {
        //基站检查
        if (redata.param.dto.checkType == "NEST_CHECK") {
          this.nestPreCheckInfo.nestStatus = redata.param.dto.pass;
          this.nestPreCheckInfo.msg.nestStatus = redata.param.dto.msg;
        }
        //气象检查
        else if (redata.param.dto.checkType == "AEROGRAPH_CHECK") {
          this.nestPreCheckInfo.weather = redata.param.dto.pass;
          this.nestPreCheckInfo.msg.weather = redata.param.dto.msg;
        }
        //电池检查
        else if (redata.param.dto.checkType == "BATTERY_CHECK") {
          this.nestPreCheckInfo.battery = redata.param.dto.pass;
          this.nestPreCheckInfo.msg.battery = redata.param.dto.msg;
        }
        //天线检查
        else if (redata.param.dto.checkType == "ANTENNA_CHECK") {
          this.nestPreCheckInfo.antenna = redata.param.dto.pass;
          this.nestPreCheckInfo.msg.antenna = redata.param.dto.msg;
        }

        // if (this.nestPreCheckInfo.battery === 2) {
        //   this.nestPreCheckInfo.completed = 1;
        // } else {
        //   }
          this.nestPreCheckInfo.completed = -1;
      }
      //天气信息
      if (redata.topic == "AEROGRAPHY_INFO_DTO") {
        this.weatherInfo = redata.param.dto;
      }
      //服务和基站
      if (redata.topic == "NEST_SERVER_LINKED_STATE") {
        this.concat = redata.param.dto;
      }
      // //基站上传到服务器
      if (redata.topic == "UPLOAD_MEDIA_TO_SERVER") {
        if (redata.param.mediaState.currentState == "IDLE") {
          this.currentMissionRecordId = undefined;
          this.showSyncServer = false;
          this.showSyncCps = false;
        } else {
          if (redata.param.mediaState.uploadState.uploadProgress) {
            this.showSyncServer = true;
            const {
              current,
              total,
              remainTime,
            } = redata.param.mediaState.uploadState.uploadOverallProgress;
            const {
              currentSize,
              totalSize
            } = redata.param.mediaState.uploadState.uploadProgress;
  
            this.currentMissionRecordId = redata.param.missionRecordId;
  
            this.serverCurrent = current || 0;
            this.serverTotal = total || 0;
            this.serverRemainTime = remainTime || 0;
            this.serverCurrentSize = currentSize ? (currentSize / Math.pow(2, 20)).toFixed(2) : 0;
            this.serverTotalSize = totalSize ? (totalSize / Math.pow(2, 20)).toFixed(2) : 0;
            this.serverProgress = currentSize ? (currentSize / totalSize).toFixed(2) * 100 : 0;
          }
          if (redata.param.mediaState.downloadState.downloadProgress) {
            this.showSyncCps = true;
            const {
              current,
              total,
              remainTime,
            } = redata.param.mediaState.downloadState.downloadOverallProgress;
            const {
              currentSize,
              totalSize
            } = redata.param.mediaState.downloadState.downloadProgress;

            this.currentMissionRecordId = redata.param.missionRecordId;

            this.cpsCurrent = current || 0;
            this.cpsTotal = total || 0;
            this.cpsRemainTime = remainTime || 0;
            this.cpsCurrentSize = currentSize ? (currentSize / Math.pow(2, 20)).toFixed(2) : 0;
            this.cpsTotalSize = totalSize ? (totalSize / Math.pow(2, 20)).toFixed(2) : 0;
            this.cpsProgress = currentSize ? (currentSize / totalSize).toFixed(2) * 100 : 0;
          }
        }
      }

      // this.isShowAIModal = true;

      // 同步完成后自动AI识别
      if (redata.topic == "UPLOAD_MEDIA_TO_SERVER_TIP") {
        if (redata.code == 20000) {
          this.showSyncServer = false;
          this.showSyncCps = false;
          this.currentMissionRecordId = undefined;
          this.$message(
            {
              type: "success",
              message: `数据同步完成`
            },
            100
          );
          // 同步完成后循环调用AI识别接口
          // 判断AI识别接口类型 缺陷识别 表计读数、
          if (redata.param.needAiIdentification) {
            this.isShowAIModal = true;
            this.mockProgressId = setInterval(() => {
              this.mockProgressNum++;
            }, 1000);
          }
        } else {
          this.showSyncServer = false;
          this.showSyncCps = false;
          this.currentMissionRecordId = undefined;
          this.$message(
            {
              type: "warning",
              message: `${redata.msg}`
            },
            100
          );
        }
      }

      if (redata.topic === "AI_IDENTIFICATION_PROCESS") {
        if (redata.code === 20000) {
          this.AIprocess = redata.param.process.toFixed(2) * 100;
        }
      }

      // 识别完成后提示
      if (redata.topic === "RECORD_MEDIA_TO_SERVER_TIP") {
        if (redata.code === 20000) {
          this.meterValue = redata.param.value;
          this.isShowAIModal = false;
          this.$notify.success({
            title: "AI识别",
            message: "AI自动识别已完成！",
            duration: 5000
          });
          this.mockProgressId && clearInterval(this.mockProgressId);

          let defectList = redata.param.list.filter(
            item => item.type === 0 && item.defect_content
          );
          let meterNumList = redata.param.list.filter(item => {
            if(item.type === 1) {
              // 获取不同表的表计对应阈值
              let value = "noValue"
              redata.param.value.forEach(vItem => {
                if(vItem.meterType === item.meter_type) {
                  value = vItem.meterNum
                }
              })
              return value !== "noValue" && item.meter_num > value
            }
          });

          this.notifyList = [...defectList, ...meterNumList];
        }
      }

      if (redata.topic == "UPLOAD_MEDIA_TO_CPS") {
        if (redata.param.mediaState.currentState == "IDLE") {
          this.showSyncCps = false;
          this.currentMissionRecordId = undefined;
        } else if (redata.param.mediaState.downloadState.downloadProgress) {
          this.showSyncCps = true;
          console.log('UPLOAD_MEDIA_TO_CPS', redata);
          const {
            current,
            total,
            remainTIme,
          } = redata.param.mediaState.downloadState.downloadOverallProgress;
          const {
            currentSize,
            totalSize
          } = redata.param.mediaState.downloadState.downloadProgress;

          this.currentMissionRecordId = redata.param.missionRecordId;

          // this.cpsCurrent = current;
          // this.cpsTotal = total;
          // this.cpsCurrentSize = (currentSize / 1024).toFixed(2);
          // this.cpsTotalSize = totalSize;
          // this.cpsProgress =
          //   this.liveType == "mini"
          //     ? (currentSize / totalSize).toFixed(0) * 100
          //     : 100;
          this.cpsCurrent = current || 0;
          this.cpsTotal = total || 0;
          this.cpsRemainTime = remainTIme || 0;
          this.cpsCurrentSize = currentSize ? (currentSize / Math.pow(2, 20)).toFixed(2) : 0;
          this.cpsTotalSize = totalSize ? (totalSize / Math.pow(2, 20)).toFixed(2) : 0;
          this.cpsProgress = currentSize ? Number((currentSize / totalSize).toFixed(2)) * 100 : 0;
        }
      }
      if (redata.topic == "UPLOAD_MEDIA_TO_CPS_TIP") {
        if (redata.code == 20000) {
          this.currentMissionRecordId = undefined;
          this.showSyncCps = false;
          this.$message(
            {
              type: "success",
              message: `数据同步完成`
            },
            100
          );
        } else {
          this.currentMissionRecordId = undefined;
          this.showSyncCps = false;
          this.$message(
            {
              type: "warning",
              message: `${redata.msg}`
            },
            100
          );
        }
      }
      //装载步骤信息
      if (redata.topic == "STARTING_CHECK") {
        this.jindu_list = true;
        // console.log("redata.param.dto.checkType: ", redata.param.dto.checkType);
        //电池装载
        // if (redata.param.dto.checkType == "BATTERY_LOADED") {
        //   if (redata.param.dto.pass == "3") {
        //   } else {
        //     this.add();
        //   }
        // }
        //舱门打开
        // else 
        // if (redata.param.dto.checkType == "CABIN_OPENING") {
        //   if (redata.param.dto.pass == "3") {
        //   } else {
        //     this.add();
        //   }
        // }
        // //平台升起
        // else if (redata.param.dto.checkType == "LIFT_RISING") {
        //   if (redata.param.dto.pass == "3") {
        //   } else {
        //     this.add();
        //   }
        // }
        // //归中释放
        // else if (redata.param.dto.checkType == "SQUARE_X") {
        //   if (redata.param.dto.pass == "3") {
        //   } else {
        //     this.add();
        //   }
        // }
        // //卫星搜索
        // else if (redata.param.dto.checkType == "FIXED_POINT") {
        //   if (redata.param.dto.pass == "3") {
        //   } else {
        //     this.add();
        //   }
        // }
        // //任务上传
        // else if (redata.param.dto.checkType == "MISSION_UPLOADING") {
        //   if (redata.param.dto.pass == "3") {
        //     this.jindu_list = false;
        //     this.testType = "任务上传";
        //     this.testText = "一键重发";
        //   } else {
        //     this.add();
        //   }
        // } else if (redata.param.dto.checkType == "TAKE_OFF") {
        //   if (redata.param.dto.pass == "3") {
        //     this.jindu_list = false;
        //     this.testType = "飞机起飞";
        //     this.testText = "一键重发";
        //   } else {
        //     this.add();
        //   }
        // } else if (redata.param.dto.checkType == "FINISH") {
        //   if (redata.param.dto.pass == "3") {
        //   } else {
        //     this.add();
        //     this.warn_alert = false;
        //     this.jindu_list = false;
        //     this.changeFrontView("drone");
        //   }
        // }
      }
      if (redata.topic == "DIAGNOSTICS") {
        if (!redata.param.dto) {
          this.warn_alert = false;
        } else {
          if (redata.param.dto[0]) {
            this.warn_alert = true;
            if ((redata.param.dto[0].indexOf("电池不在位") != -1) == true) {
              this.warn_text = "电池不在位，请确认电池是否插好。";
            } else {
              this.warn_text = redata.param.dto[0];
            }
          } else {
            this.warn_alert = false;
          }
        }
      }
      if (redata.topic == "TASK_START_PROGRESS_RESULT") {
        this.jindu_list = false;
        if (redata.code == 20000) {
          this.$message({
            type: "success",
            message: `${redata.msg}`
          });
        } else {
          this.$message({
            type: "warning",
            message: `${redata.msg}`
          });
        }
      }
      if (redata.topic === "FIX_DEBUG_PANEL") {
        this.debugPanelStatus = redata.param.dto;
      }
      //基站实时位置信息
      if (redata.topic == "AIRCRAFT_LOCATION") {
        let maplats = [
          {
            lat: redata.param.dto.latitude,
            lon: redata.param.dto.longitude,
            altitude: redata.param.dto.altitude,
            relativeAltitude: redata.param.dto.relativeAltitude,
            uuid: this.data.uuid,
            missionRecordsId: redata.param.dto.missionRecordsId
          }
        ];
        this.$refs.earth.refrashPlane(
          maplats,
          this.headDirection - 90,
          this.curTaskType
        );
        this.headDirection = redata.param.dto.headDirection;
        this.maplat = maplats;
      }
    },
    websocketsenddd(Data) {
      // 数据发送
      this.websocks.send(Data);
    },
    websocketclosedd(e) {
      // 关闭
      console.log("断开连接", e);
    },
    changePlayer(key) {
      if (
        this.chaowaijiankong_player === key &&
        this.chaoneijiankong_player === key &&
        this.tuchuan_player === key
      ) {
        return;
      }
      this.usePlayer = key;
      if (key === 3) {
        if (this.data.chaowaijiankong_Webrtc) {
          this.chaowaijiankong_player = key;
        }
        if (this.data.chaoneijiankong_Webrtc) {
          this.chaoneijiankong_player = key;
        }
        if (this.data.tuchuan_Webrtc) {
          this.tuchuan_player = key;
        }
      } else {
        this.chaowaijiankong_player = key;
        this.chaoneijiankong_player = key;
        this.tuchuan_player = key;
      }
    },
    handleEvidenceTask(taskId, nestStatus) {
      this.getGroupList(taskId);

      // if (nestStatus == 1) {
      //   this.$message.warning('改基站正在执行任务，请稍后手动执行现场取证任务。', 6000)
      // } else {
      //   this.getGroupList(taskId);
      // };
    },
    initNestExecutingStateSocket() {
      const phone = localStorage.getItem("phone");
      const account = localStorage.getItem("account");
      const userName = account || phone;
      let nestExecutingSocket = new WebSocket(
        `${this.wsProtocol}//${this.wsBaseUrl}ws/${userName}/10/${this.data.uuid}`
      );
      nestExecutingSocket.onopen = function() {
        console.log(nestExecutingSocket, "check");
        nestExecutingSocket.send(JSON.stringify({ test: "12345" }));
      };
      nestExecutingSocket.onmessage = ({ data: socketData }) => {
        const { topic, param, msg, code } = JSON.parse(socketData);
        if (topic === "MISSION_STATE" && code === 20000) {
          this.nestExecutingState = param.dto;
          let errorMessage =
            this.nestExecutingState.errorDiagnosis &&
            this.nestExecutingState.errorDiagnosis.errorMessage;
          let solution =
            this.nestExecutingState.errorDiagnosis &&
            this.nestExecutingState.errorDiagnosis.solution;
          // 增加提示弹窗
          if (errorMessage && solution && !this.isNotify) {
            this.isNotify = true;
            this.notifyEntity = this.$notify.error({
              title: errorMessage,
              message: solution,
              duration: 0
            });
            0;
          }
          if (!errorMessage && !solution) {
            this.isNotify = false;
          }
        }
      };
      nestExecutingSocket.onerror = () => {
        this.initNestExecutingStateSocket();
      };
      this.nestExecutingSocket = nestExecutingSocket;
    },
    // 生成webrtc地址
    createWebRtcUrl(url) {
      let webrtcUrl = null;
      if (url.indexOf("live.iflyer360.com") != -1) {
        if(url.indexOf('https') != -1){
          webrtcUrl = url.replace(/https/, "webrtc")
        }else{
          webrtcUrl = url.replace(/http/, "webrtc")
        }
        webrtcUrl = webrtcUrl.substring(0, webrtcUrl.length - 4);
      }
      return webrtcUrl;
    }
  },
  async created() {
    var data = sessionStorage.getItem("nest");
    var datas = JSON.parse(data);
    this.data = datas.data;
    if (this.data.type) {
      console.log("设置默认图传", this.data.type);
      this.changeFrontView(this.data.type);
    }
    this.mapInfo = datas.data;
    let res1 = await this.$post(`/nest/active/slient/mode/${this.data.id}`);
    this.$get(`/aircraft/get/aircraft/type/value/${this.data.id}`).then(
      ({ code, param, msg }) => {
        if (code === 20000) {
          this.typeValue = param.typeValue;
        } else {
          this.$message.error(msg);
        }
      }
    );
    this.initWebSocket();
    this.initWebSockets();
    this.initNestExecutingStateSocket();
  },
  async mounted() {   
    // 国标接口
    this.$get(`nest/get/gb/flv/${this.data.id}`).then(res=>{
      if(res.code == 20000){
        if(res.param.useGb){
          res.param.outerGbFlv ? this.data.outerVideoUrl = res.param.outerGbFlv : ''
          res.param.innerGbFlv ? this.data.innerVideoUrl = res.param.innerGbFlv : ''
        }
      }
      this.chaowaijiankong = this.data.outerVideoUrl;
      this.chaoneijiankong = this.data.innerVideoUrl;
      this.tuchuan = this.data.picTranUrl;
      this.isOuterReload = false
      this.isInnerReload = false
      this.isDroneReload = false
    })
    this.$store.commit("changeMappingToolPos", {
      top: "1.2rem",
      right: "0.8rem"
    });
    let btnshow = JSON.parse(localStorage.getItem("btnshow"));
    let that_ = this;
    setTimeout(() => {
      that_.getmaps();
    }, 1000);
    btnshow.forEach((item, i) => {
      switch (item.id) {
        case 1:
          this.MorechoseBtn = item.active;
          break;
        case 7:
          this.handControl = item.active;
          break;
        default:
          break;
      }
    });
    var data = sessionStorage.getItem("nest");
    if (sessionStorage.getItem("taskInfo")) {
      let taskInfo = sessionStorage.getItem("taskInfo");
      if (taskInfo.length > 0) {
        taskInfo = JSON.parse(taskInfo);
        if (taskInfo.type == 0 || taskInfo.type == 3) {
          if (taskInfo.id != undefined) {
            this.chooseTask(taskInfo.id);
          }
        } else {
          if (taskInfo.id != undefined) {
            this.choosePanoramaTask(taskInfo.id);
          }
        }
      }
    }
    // var datas = JSON.parse(data);
    // this.data = datas.data;
    if (this.$route.params.taskId) {
      this.handleEvidenceTask(this.$route.params.taskId, this.data.nestStatus);
      let positon = [this.mapInfo.lon, this.mapInfo.lat, this.mapInfo.alt];
      setTimeout(() => {
        this.$refs.earth.drawMoreNest(positon, this.mapInfo);
      }, 2000);
    }
    if (this.data.nestType == 1 || this.data.nestType == 5) {
      this.ismini = true;
    } else {
      this.ismini = false;
    }
    let that = this;
    document.onkeydown = function(event) {
      //在全局中绑定按下事件
      var e = event || window.e;
      var keyCode = e.keyCode || e.which;
      if (that.control_game == true) {
        switch (keyCode) {
          //w
          case 87:
            if (that.pitch < 15) {
              that.pitch++;
            } else {
              that.pitch = 15;
            }
            break;
          //s
          case 83:
            if (that.pitch > -15) {
              that.pitch--;
            } else {
              that.pitch = -15;
            }
            break;
          //a
          case 65:
            if (that.roll > -15) {
              that.roll++;
            } else {
              that.roll = -15;
            }
            break;
          //d
          case 68:
            if (that.roll < 15) {
              that.roll--;
            } else {
              that.roll = 15;
            }
            break;
          //shang
          case 38:
            if (that.throttle < 4) {
              that.throttle++;
            } else {
              that.throttle = 4;
            }
            break;
          //xia
          case 40:
            if (that.throttle > -4) {
              that.throttle--;
            } else {
              that.throttle = -4;
            }
            break;
          //zuo
          case 37:
            if (that.yaw > -100) {
              that.yaw = that.yaw - 10;
            } else {
              that.yaw = -100;
            }
            break;
          //you
          case 39:
            if (that.yaw < 100) {
              that.yaw = that.yaw + 10;
            } else {
              that.yaw = 100;
            }
            break;
          default:
            break;
        }
      } else {
      }
    };
    // console.log("加载1");
    this.data.chaowaijiankong_Webrtc = this.createWebRtcUrl(
      this.data.outerVideoUrl
    );
    this.data.chaoneijiankong_Webrtc = this.createWebRtcUrl(
      this.data.innerVideoUrl
    );
    this.data.tuchuan_Webrtc = this.createWebRtcUrl(this.data.picTranUrl);
    this.dchange();
  },
  destroyed() {
    if (this.websock) this.websock.close();
    if (this.websocks) this.websocks.close();
    if (this.nestExecutingSocket) this.nestExecutingSocket.close();
    if (this.notifyEntity) this.notifyEntity.close();
    clearTimeout(this.tuchuanTimer);
    // if (this.websock) this.websock.close();
    // this.websocketclose(); // 离开路由之后断开websocket连接
  },
  computed: {
    // warningText() {
    //     let errorMessage = this.nestExecutingState.errorDiagnosis && this.nestExecutingState.errorDiagnosis.errorMessage;
    //     let solution = this.nestExecutingState.errorDiagnosis && this.nestExecutingState.errorDiagnosis.solution;
    //     return errorMessage && solution ? errorMessage + solution : '';
    // },
    processState() {
      return executingStateMap[
        (this.nestExecutingState && this.nestExecutingState.currentState) ||
          "UNKNOWN"
      ];
    },
    combineWarnText() {
      // let text = '';
      // if (this.warningText && this.warn_text) {
      //     text = this.warningText + '   ' + this.warn_text
      // } else if (this.warningText && !this.warn_text) {
      //     text = this.warningText
      // } else {
      //     text = this.warn_text;
      // }
      return this.warn_text;
    },
    syncData() {
      return {
        cps: {
          show: this.showSyncCps,
          currentSize: this.cpsCurrentSize,
          totalSize: this.cpsTotalSize,
          progress: this.cpsProgress,
          currentNum: this.cpsCurrent,
          totalNum: this.cpsTotal,
          remainTime: this.cpsRemainTime,
        },
        server: {
          show: this.showSyncServer,
          currentSize: this.serverCurrentSize,
          totalSize: this.serverTotalSize,
          progress: this.serverProgress,
          currentNum: this.serverCurrent,
          totalNum: this.serverTotal,
          remainTime: this.serverRemainTime,
        }
      }   
    },
  },
  watch: {
    // 'frontViewConfig':{
    //   handler(nextValue, prevValue){
    //     console.log(nextValue, prevValue);
    //   },
    //   deep:true,
    // },
    isDroneFlying(nextValue) {
      if (nextValue) {
        this.changeFrontView('drone');
      } else {
        this.changeFrontView('outer');
      }
    },
    droneLiveStreaming(nextValue, prevValue) {
      if (nextValue === 1 && nextValue !== prevValue) {
        clearInterval(this.tuchuanTimer);
        this.tuchuanTimer = null;
        this.handleReloadVideo("drone");
      } else {
        if (this.tuchuanTimer) return;
        this.tuchuanTimer = setTimeout(() => {
          this.isDroneReload = true;
          clearInterval(this.tuchuanTimer);
          this.tuchuanTimer = null;
        }, 5000);
      }
    },
    droneTakeOff(nextValue, prevValue) {
      if (nextValue === "起飞" && nextValue !== prevValue) {
        this.handleReloadVideo("drone");
      }
    },
    isfly(i, val) {
      if (i == 1) {
        try {
          console.log("加载2");
          this.dchange();
        } catch (error) {}
      } else {
        this.dchange();
      }
    },
    aircraftConnected(nextValue) {
      if (nextValue === 1) {
        this.$refs.tabs.changeInfoTab("drone");
      }
    },
    throttle(i, val) {
      this.change_tab();
    },
    pitch(i, val) {
      this.change_tab();
    },
    roll(i, val) {
      this.change_tab();
    },
    yaw(i, val) {
      this.change_tab();
    }
  }
};
</script>
<style lang="scss" scoped>
@import "../../pages/dispatch-center-desc/base.scss";

/deep/ video {
  object-fit: fill !important;
}
/deep/.el-tabs {
  padding: 0 0.2rem;
}
/deep/.el-tabs__item.is-active {
  @include fontColor("mainColor");
}
/deep/.el-tabs__item {
  color: rgba(255, 255, 255, 0.6);
  padding: 0 0.4rem;
}

.task-list-box {
  /deep/.el-tabs__nav-wrap {
    &::after {
      @include backgroundColor("op2MainColor");
    }
  }
  /deep/.el-tabs__active-bar {
    @include backgroundColor("mainColor");
  }
  /deep/.el-tabs__item:hover {
    @include fontColor("mainColor");
  }
}
/deep/.lodingBox {
  display: none !important;
}
/deep/.el-message-box__message p {
  color: white;
}

.dcdm-live_main_process {
  position: absolute;
  top: pxToRem(78px);
  left: pxToRem(80px);
  display: flex;
  font-size: pxToRem(14px);
  z-index: 3009;
  &_status {
    position: relative;
    width: pxToRem(102px);
    height: pxToRem(24px);
    line-height: pxToRem(24px);
    text-align: center;
    background: rgba(5, 29, 40, 0.9);
    @include fontColor("mainColor");
    &::after {
      content: " ";
      position: absolute;
      right: pxToRem(-24px);
      width: 0;
      height: 0;
      border-right: pxToRem(24px) solid transparent;
      border-top: pxToRem(24px) solid rgba(5, 29, 40, 0.9);
    }
  }
  &_tips {
    width: pxToRem(320px);
    height: pxToRem(24px);
    padding-left: pxToRem(32px);
    line-height: pxToRem(24px);
    // margin-left: pxToRem(24px);
    color: #fff;
    background: linear-gradient(
      90deg,
      rgba(5, 29, 40, 0.6) 0%,
      rgba(5, 29, 40, 0) 100%
    );
  }
}

.list-complete-item {
  transition: all 1s;
  margin-right: 10px;
  margin-left: 26%;
  display: flex;
  align-items: center;
  position: relative;
  flex-direction: column;
  .list-complete-item-img {
    position: absolute;
    top: 0.06rem;
    right: -0.1rem;
    margin-left: 0.08rem;
    animation: rotateImg 2s linear infinite;
  }
  @keyframes rotateImg {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  @-webkit-keyframes rotateImg {
    0% {
      -webkit-transform: rotate(0deg);
    }
    100% {
      -webkit-transform: rotate(360deg);
    }
  }
}
.video-js .vjs-control-bar {
  z-index: 99999;
}
.change-layers {
  position: fixed;
  right: 0rem;
  top: 0.64rem;
  z-index: 10000;
  left: initial;
  user-select: none;
  width: 3.2rem;
  background: rgba(5, 29, 40, 0.6);
  height: 100%;
  box-sizing: border-box;
  .layers-top {
    height: 0.4rem;
    padding: 0 0.2rem;
    @include backgroundColor("op04MainColor");
    display: flex;
    color: white;
    align-items: center;
    border-bottom: 1px solid hsla(176, 100%, 53%, 0.2);
    justify-content: space-between;
    :nth-child(2) {
      @include fontColor("mainColor");
    }
  }
  .layer-change {
    display: flex;
    height: 0.4rem;
    justify-content: space-around;
    align-items: center;
    margin-bottom: 0.16rem;
    @include borderSolidBottom(1px, "op3MainColor");
    color: hsla(0, 0%, 100%, 0.8);
    .layer-tab {
      width: 20%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      &.active {
        @include borderSolidBottom(2px, "mainColor");
      }
    }
  }
}
/deep/.el-drawer__wrapper {
  position: fixed;
  right: 0rem;
  top: 0rem;
  left: initial;
  z-index: 401;
  user-select: none;
  width: 3.2rem;
  background: rgba(5, 29, 40, 0.6);
  height: 100%;
  box-sizing: border-box;
}
/deep/.el-drawer {
  width: 3.2rem !important;
}
/deep/.el-drawer {
  background: none;
}

.notify-title {
  display: flex;
  justify-content: space-between;
  padding: 0 0.1rem;
  margin-bottom: 0.16rem;
  font-size: 0.22rem;
  color: #fff;
}

.notify-list {
  // display: flex;
  // justify-content: space-between;
  > a {
    // width: 70%;
    // text-overflow: ellipsis;
    // white-space: nowrap;
    // overflow: hidden;
    display: inline-block;
    width: 100%;
    padding: 0 0.1rem;
    padding-bottom: 0.14rem;
    margin-bottom: 0.1rem;
    @include borderSolidBottom(1px, "op3MainColor");
    font-size: 0.16rem;
    color: #fff;
    .notify-list-title {
      display: flex;
      align-items: center;
      margin-bottom: 0.1rem;
      > img {
        width: 0.2rem;
        height: 0.2rem;
        margin-right: 0.05rem;
      }
    }
  }
  color: #ef2100;
}

.component-fade-enter-active,
.component-fade-leave-active {
  transition: opacity 0.3s ease;
}
.component-fade-enter, .component-fade-leave-to
/* .component-fade-leave-active for below version 2.1.8 */ {
  opacity: 0;
}
/deep/.el-tree {
  background: none;
  color: hsla(0, 0%, 80%, 1);
  height: 72vh;
  overflow: scroll;
}
/deep/.el-tree-node__content:hover {
  background: hsla(199, 78%, 9%, 0.6);
}
/deep/.el-tree-node:focus > .el-tree-node__content {
  background: hsla(199, 78%, 9%, 0.6);
}
/deep/.el-checkbox__inner {
  @include borderColor("mainColor");
  background: none;
}
/deep/.el-checkbox__inner:hover {
  @include borderColor("mainColor");
}
/deep/.el-checkbox__input.is-checked .el-checkbox__inner {
  @include backgroundColor("mainColor");
  @include borderColor("mainColor");
}
/deep/.el-checkbox__input.is-focus .el-checkbox__inner {
  @include borderColor("mainColor");
}
/deep/.el-checkbox__input.is-indeterminate .el-checkbox__inner {
  @include backgroundColor("mainColor");
}
/deep/.el-checkbox__inner::after {
  border-color: black;
}
/deep/.el-checkbox__input.is-indeterminate .el-checkbox__inner::before {
  background-color: black;
}
::-webkit-scrollbar {
  display: none;
}
.change-layer-box-b {
  position: fixed;
  right: 1rem;
  bottom: 0.65rem;
  width: 0.4rem;
  display: flex;
  border-radius: 4px;
  align-items: center;
  z-index: 9999;
  cursor: pointer;
  @include borderSolid(1px, "mainColor");
  color: rgba(255, 255, 255, 0.8);
  justify-content: center;
  height: 0.4rem;
  background: rgba(0, 0, 0, 0.6);
}
.change-layer-box-c {
  position: fixed;
  right: 1.5rem;
  bottom: 0.65rem;
  width: 0.4rem;
  color: rgba(255, 255, 255, 0.8);
  display: flex;
  border-radius: 4px;
  align-items: center;
  z-index: 9999;
  justify-content: center;
  @include borderSolid(1px, "mainColor");
  cursor: pointer;
  height: 0.4rem;
  background: rgba(5, 29, 40, 0.8);
}
.measure-tools-box {
  z-index: 10001;
  position: fixed;
  right: 2rem;
  bottom: 0.65rem;
  width: 0.4rem;
  color: rgba(255, 255, 255, 0.8);
  display: flex;
  border-radius: 4px;
  align-items: center;
  z-index: 9999;
  justify-content: center;
  @include borderSolid(1px, "mainColor");
  cursor: pointer;
  height: 0.4rem;
  background: rgba(5, 29, 40, 0.8);
}
.mapping-tools-box {
    position: fixed;
    right: 2.5rem;
    bottom: 0.65rem;
    width: 0.4rem;
    color: rgba(255, 255, 255, 0.8);
    display: flex;
    border-radius: 4px;
    align-items: center;
    z-index: 10001;
    justify-content: center;
    @include borderSolid(1px, "mainColor");
    cursor: pointer;
    height: 0.4rem;
    background: rgba(5, 29, 40, 0.8);
}
.danmu {
  width: 2rem;
  li:nth-child(1) {
    color: rgba(255, 255, 255, 0.4);
    text-shadow: 0px 0px 4px rgba(0, 0, 0, 0.4);
    font-size: 14px;
    opacity: 0.4;
  }
  li:nth-child(2) {
    color: rgba(255, 255, 255, 0.7);
    text-shadow: 0px 0px 4px rgba(0, 0, 0, 0.4);
    font-size: 16px;
    opacity: 0.7;
  }
  li:nth-child(3) {
    color: rgba(255, 255, 255, 1);
    text-shadow: 0px 0px 4px rgba(0, 0, 0, 0.4);
    font-size: 20px;
  }
}
.list-complete-enter, .list-complete-leave-to
/* .list-complete-leave-active for below version 2.1.8 */ {
  opacity: 0;
  transform: translateY(30px);
}
.list-complete-leave-active {
  position: absolute;
}
.flip-list-move {
  transition: transform 1s;
}

// .modalLeft {
//     width: 100%;
//     height: 100%;
//     position: relative;
//     background: rgba(0, 0, 0, 0.8);
//     z-index: 888;
//     .modalTitle {
//         position: absolute;
//         top: 30%;
//         width: 100%;
//         text-align: center;
//         font-size: 25px;
//         font-weight: 700;
//         color: #00c6ff;
//     }

/deep/.el-dialog {
  background: #051d28;
}

/deep/.el-dialog__title {
  color: #fff;
}

/deep/.el-dialog__body {
  > span {
    display: inline-block;
    width: 100%;
    text-align: center;
    color: #fff;
    margin-bottom: 20px;
    strong {
      font-size: 28px;
      font-weight: 400;
      color: #00c6ff;
    }
  }
}

.identifyBoxWrap {
  display: flex;
  justify-content: center;
  align-items: center;
  .identifyBox {
    width: 282px;
    display: flex;
    align-items: center;
    .inside,
    .picName {
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
    }
    .outside {
      animation: rotateImg 10s linear infinite;
    }
    @keyframes rotateImg {
      0% {
        transform: rotate(0deg);
      }
      100% {
        transform: rotate(360deg);
      }
    }
    @-webkit-keyframes rotateImg {
      0% {
        -webkit-transform: rotate(0deg);
      }
      100% {
        -webkit-transform: rotate(360deg);
      }
    }
    // }
    .picName {
      width: 80%;
      text-align: center;
      .precent {
        font-size: 48px;
        font-weight: 700;
        color: #00c6ff;
      }
      .text {
        font-size: 14px;
        width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: #00c6ff;
      }
    }
  }
}

.control-live-box {
  height: 100%;
  position: relative;
  //模态窗口
  .videoTips {
      position: absolute;
      left: 1rem;
      top: 0.82rem;
      margin-right: 0.06rem;
      color: #fff;
      font-size: 0.16rem;
      z-index: 888;
  }
  /deep/.stopModel {
    background: rgba(5, 29, 40, 1);
    margin-top: 30vh !important;
    .el-button {
      background: none;
      margin-right: 0.1rem;
      @include borderSolid(1px, "op6MainColor");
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
    .el-dialog__header {
      padding: 0.2rem 0.16rem;
      @include borderSolidBottom(1px, "op2MainColor");
    }
    .model-title {
      font-size: 0.16rem;
      color: #fff !important;
    }
    .submit_btn {
      @include backgroundColor("mainColor");
      span {
        color: #051d28;
      }
    }
  }
  .btn_start_stop {
    display: flex;
    color: #fe3737;
    justify-content: center;
    margin-left: 0.6rem;
  }
  .refresh {
    position: absolute;
    right: 0.43rem;
    top: 0.8rem;
    z-index: 888;
    // span {
     
    // }
    @keyframes rotate-ani {
      0% {
        transform: rotate(0);
      }
      50% {
        transform: rotate(180deg);
      }
      100% {
        transform: rotate(360deg);
      }
    }
    img {
      cursor: pointer;
      margin-right: 0.09rem;
      width: 0.18rem;
      vertical-align: top;
      &.isclick {
        animation: rotate-ani 0.5s;
        -webkit-animation: rotate-ani 0.5s;
      }
    }
    .icon {
      font-size: 0.18rem;
      cursor: pointer;
      @include fontColor("mainColor");
      margin-right: 0.09rem;
      &.refrash {
        transform: rotate(-90deg);
      }
    }
  }
  //游戏模式
  .control-game {
    position: absolute;
    bottom: 0.4rem;
    left: 48.5%;
    display: flex;
    // width:3.6rem;
    transform: translateX(-50%);
    z-index: 9999;
    background: rgba(0, 0, 0, 0.8);
    opacity: 1;
    border-radius: 88px;
    align-items: flex-end;
    img {
      // width: 80%;
      padding: 0.1rem;
    }
    .control-up {
      position: relative;
      .circle-up {
        position: absolute;
        width: 36px;
        height: 36px;
        background: #ffffff;
        border-radius: 50%;
        opacity: 1;
        left: 50%;
        top: 40%;
        transform: translate(-50%);
      }
    }
    .control-left {
      position: relative;
      .circle-left {
        position: absolute;
        width: 36px;
        height: 36px;
        background: #ffffff;
        border-radius: 50%;
        opacity: 1;
        left: 50%;
        top: 40%;
        transform: translate(-50%);
      }
    }
  }
  //暂停继续按钮
  .live-ope {
    .live-ope-t {
      display: flex;
      justify-content: center;
    }
    z-index: 99;
    line-height: 0.32rem;
    position: absolute;
    bottom: 0.5rem;
    left: 47%;
    width: 100%;
    transform: translateX(-50%);
    background: #ccc;
    font-size: 0.14rem;
    font-weight: 400;
    display: flex;
    color: white;
    // justify-content: center;
    flex-direction: column;
    background: transparent;
    .start-stop {
      min-width: 1.1rem;
      height: 0.32rem;
      line-height: 0.32rem;
      text-align: center;
      cursor: pointer;
      border: 1px solid rgba(254, 55, 55, 0.6);
      border-radius: 0.04rem;
      margin-right: 0.16rem;
      .ope-icon {
        position: relative;
        top: 0.02rem;
        margin-right: 0.06rem;
      }
      .ope-icons {
        position: relative;
        top: 0.04rem;
        margin-right: 0.06rem;
      }
    }
    .finish-vehicle {
      min-width: 1.44rem;
      height: 0.32rem;
      line-height: 0.32rem;
      text-align: center;
      cursor: pointer;
      border: 1px solid rgba(254, 55, 55, 0.6);
      border-radius: 0.04rem;
      .ope-icon {
        position: relative;
        top: 0.02rem;
        margin-right: 0.06rem;
      }
    }
  }
  //数据同步窗口
  .sync-box {
    position: absolute;
    left: 50%;
    bottom: 0.4rem;
    transform: translate(-50%, -30%);
    width: 6.08rem;
    padding: 0.24rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    color: #fff;
    z-index: 99999;
    background: rgba(0, 0, 0, 0.8);
    box-sizing: border-box;
    user-select: none;
    .sync-item {
      height: 0.21rem;
      width: 100%;
      margin-bottom: 0.16rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      .title {
        color: rgba(255, 255, 255, 1);
        font-size: 0.14rem;
      }
      .storage {
        width: 1.3rem;
        color: rgba(255, 255, 255, 0.6);
        font-size: 0.12rem;
        text-align: left;
      }
      /deep/.progress {
        width: 1.98rem;
        .el-progress-bar__outer {
          border-radius: 4px;
          // background: rgba(255, 255, 255, 0.2);
          background: rgba(255, 255, 255, 0.2);
        }
        .el-progress-bar__inner {
          border-radius: 4px;
        }
      }
      .percentage {
        width: 1.3rem;
        color: rgba(255, 255, 255, 1);
        font-size: 0.14rem;
        text-align: right;
      }
    }
    .cancle_btn {
      width: 0.88rem;
      height: 0.21rem;
      color: rgba(241.19, 46.56, 13.06, 1);
      text-align: center;
      font-size: 0.14rem;
      cursor: pointer;
    }
  }
  // 四个切换视图
  .live-map-outer-box {
    position: absolute;
    width: 100%;
    height: calc(100% - 0.64rem);
    top: 0.64rem;
    left: 0;
    color: #fff;
    font-size: 0.2rem;
    // 左侧面板z-2 气象z-2 任务列表触发按钮z-2 右侧面板z-2 蒙版z-3
    // 主视图默认z-1 三个视图切换内部小box z-2
    .bottom-contrl,
    .bottom-debug-contrl {
      display: flex;
      align-items: center;
      position: absolute;
      bottom: 0.32rem;
      right: 0.32rem;
      z-index: 99999;
      cursor: pointer;
      img {
        margin-right: 0.1rem;
        cursor: pointer;
      }
      span {
        @include fontColor("mainColor");
        cursor: pointer;
        font-family: Microsoft YaHei;
        font-weight: 400;
        font-size: 0.14rem;
      }
    }
    .bottom-debug-contrl {
      right: 1.62rem;
    }
    //云台控制
    .clound-contrl {
      display: flex;
      align-items: center;
      position: absolute;
      bottom: 0.32rem;
      right: 1.5rem;
      z-index: 4000;
      cursor: pointer;
      img {
        margin-right: 0.1rem;
        cursor: pointer;
      }
      span {
        @include fontColor("mainColor");
        cursor: pointer;
        font-family: Microsoft YaHei;
        font-weight: 400;
        font-size: 0.14rem;
      }
    }
    // 巢外监控
    .nest-outer-live {
      background-size: 100% 100%;
      position: relative;
    }
    // 巢内监控
    .nest-inner-live {
      position: relative;

      background-size: 100% 100%;
    }
    // 无人机图传
    .drone-live {
      z-index: 1;
    }
    .nodeplayer_wrap {
      width: 100%;
      height: 100%;
      position: relative;
      .img {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
      }
    }
    .live_text {
      position: absolute;
      left: 0;
      top: 0;
      z-index: 9999;
      width: 100%;
      height: 100%;
      .reflash {
        position: absolute;
        top: 0.09rem;
        right: 0;
        @keyframes rotate-ani {
          0% {
            transform: rotate(0);
          }
          100% {
            transform: rotate(360deg);
          }
        }
        img {
          cursor: pointer;
          margin-right: 0.09rem;
          &.isclick {
            animation: rotate-ani 0.5s;
            -webkit-animation: rotate-ani 0.5s;
          }
        }
      }
    }

    // 二维地图
    .td-map-box {
      overflow: hidden;
    }

    .zero-box {
      position: absolute;
      width: 100%;
      height: 100%;
      top: 0;
      left: 0;
      background-color: #051d28;
      .live_text {
        display: none;
      }
    }
    .first-box {
      width: 3.2rem;
      height: 1.8rem;
      position: absolute;
      right: 0.32rem;
      top: 1.56rem;
      // background: #051D28;
      z-index: 402;
      cursor: pointer;
    }
    .second-box {
      width: 3.2rem;
      height: 1.8rem;
      position: absolute;
      right: 0.32rem;
      top: 3.52rem;
      background: #051d28;
      z-index: 402;
      cursor: pointer;
    }
    .third-box {
      width: 3.2rem;
      height: 1.8rem;
      position: absolute;
      right: 0.32rem;
      top: 5.48rem;
      background: #051d28;
      z-index: 402;
      cursor: pointer;
    }
  }
  // 左侧面板
  .left-info-box {
    width: 4.8rem;
    height: 95%;
    position: absolute;
    left: 0;
    background: linear-gradient(
      90deg,
      rgba(5, 29, 40, 0.2) 0%,
      rgba(5, 29, 40, 0) 100%
    );
    top: 0.64rem;
    z-index: 402;
    .taskMissTion {
      padding: 0.1rem;
      position: absolute;
      left: 2.74rem;
      top: 0.56rem;
      width: 2.8rem;
      background: rgba(5, 29, 40, 0.8);
      opacity: 1;
      .close-task {
        color: white;
        padding: 0 0.18rem;
        padding-bottom: 0.05rem;
        cursor: pointer;
        text-align: right;
      }
      .title {
        font-size: 0.14rem;
        height: 0.32rem;
        line-height: 0.32rem;
        font-family: Microsoft YaHei;
        font-weight: 400;
        color: #ffffff;
        opacity: 1;
        padding: 0.1rem;
        padding-top: 0;
        padding-bottom: 0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        .task-item-arrow {
          width: 0.06rem;
          height: 0.06rem;
          @include borderSolidTop(0.01rem, "mainColor");
          @include borderSolidLeft(0.01rem, "mainColor");
          transform: rotate(-135deg);
          position: relative;
          transition: all linear 0.2s;
          top: -0.04rem;
          left: -0.1rem;
          &.active {
            transform: rotate(45deg);
            top: -0.01rem;
            left: -0.1rem;
            transition: all linear 0.2s;
          }
        }
      }
      .task-boxed {
        .task-misstion-info {
          padding: 0.1rem;
          display: flex;
          color: white;
          .task-progress {
            width: 50%;
            > p:nth-child(1) {
              font-size: 0.14rem;
              font-family: Microsoft YaHei;
              font-weight: 400;
              color: #ffffff;
              text-shadow: 0px 0px 3px rgba(0, 0, 0, 0.6);
              opacity: 1;
            }
            > p:nth-child(2) {
              font-size: 0.18rem;
              font-family: Microsoft YaHei;
              font-weight: 400;
              color: #ffdd00;
              text-shadow: 0px 0px 3px rgba(0, 0, 0, 0.6);
              opacity: 1;
            }
          }
          .task-time {
            width: 50%;
            > p:nth-child(1) {
              font-size: 0.14rem;
              font-family: Microsoft YaHei;
              font-weight: 400;
              color: #ffffff;
              text-shadow: 0px 0px 3px rgba(0, 0, 0, 0.6);
              opacity: 1;
            }
            > p:nth-child(2) {
              font-size: 0.18rem;
              font-family: Microsoft YaHei;
              font-weight: 400;
              color: #ffdd00;
              text-shadow: 0px 0px 3px rgba(0, 0, 0, 0.6);
              opacity: 1;
            }
          }
        }
        .task-misstion-list {
          display: flex;
          color: white;
          padding: 0.1rem;
          font-family: Microsoft YaHei;
          justify-content: space-between;
          .zhuanquanquan {
            animation: rotateImg 2s linear infinite;
          }
          @keyframes rotateImg {
            0% {
              transform: rotate(0deg);
            }
            100% {
              transform: rotate(360deg);
            }
          }

          @-webkit-keyframes rotateImg {
            0% {
              -webkit-transform: rotate(0deg);
            }
            100% {
              -webkit-transform: rotate(360deg);
            }
          }
          &.active {
            background: gray;
            opacity: 0.2;
          }
        }
        .task-misstion-control {
          color: white;
          display: flex;
          padding: 0.1rem;
          justify-content: center;
          .task-misstion-pause {
            width: 50%;
            min-height: 0.32rem;
            @include borderSolid(1px, "mainColor");
            margin-right: 0.1rem;
            display: flex;
            @include fontColor("mainColor");
            align-items: center;
            justify-content: center;
            cursor: pointer;
          }
          .task-misstion-start {
            width: 50%;
            min-height: 0.32rem;
            @include borderSolid(1px, "mainColor");
            display: flex;
            @include fontColor("mainColor");
            align-items: center;
            justify-content: center;
            cursor: pointer;
          }
          .task-misstion-stop {
            width: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 0.32rem;
            color: #ef2100;
            border: 1px solid #ef2100;
            cursor: pointer;
          }
        }
      }
    }
    // 返回
    .go-back-box {
      display: inline-block;
      width: 0.46rem;
      position: absolute;
      left: 0.16rem;
      top: 0.16rem;
      @include fontColor("mainColor");
      font-size: 0.14rem;
      font-weight: 300;
      position: relative;
      cursor: pointer;
      text-align: right;
      &:hover {
        font-weight: bold;
        &::before {
          @include borderSolidLeft(0.02rem, "mainColor");
          @include borderSolidTop(0.02rem, "mainColor");
        }
      }
      &::before {
        content: "";
        position: absolute;
        left: 0.02rem;
        top: 0.05rem;
        width: 0.08rem;
        height: 0.08rem;
        @include borderSolidLeft(0.01rem, "mainColor");
        @include borderSolidTop(0.01rem, "mainColor");
        transform: rotate(-45deg);
      }
    }
  }
  // 任务列表触发按钮
  .task-list-icon-box {
    position: absolute;
    bottom: 0.32rem;
    left: 0.32rem;
    @include fontColor("mainColor");
    font-weight: 400;
    font-size: 0.14rem;
    cursor: pointer;
    user-select: none;
    z-index: 402;
    span {
      position: relative;
      top: 0.03rem;
      margin-right: 0.02rem;
    }
  }
  .task-list-icon-box-p {
    position: absolute;
    bottom: 0.32rem;
    left: 1.4rem;
    @include fontColor("mainColor");
    font-weight: 400;
    font-size: 0.14rem;
    cursor: pointer;
    user-select: none;
    z-index: 402;
    span {
      position: relative;
      top: 0.03rem;
      margin-right: 0.02rem;
    }
  }
  // 右侧线性渐变面板
  .right-live-box {
    width: 4.8rem;
    height: 100%;
    position: absolute;
    top: 0;
    right: 0;
    z-index: 402;
  }
  // 蒙版任务列表
  .task-list-box {
    width: 6.4rem;
    min-width: 640px;
    height: 100%;
    position: relative;
    background: #051d28;
    font-size: 0.16rem;
    color: #fff;
    max-height: 80%;
    overflow: auto;
    padding-top: 0.4rem;
    padding-bottom: 0.1rem;
    z-index: 99999;
    &::-webkit-scrollbar {
      width: 5px;
      height: 5px;
    }
    &::-webkit-scrollbar-thumb {
      border-radius: 5px;
      @include backgroundColor("op2MainColor");
    }
    .header {
      position: absolute;
      top: 0;
      width: 100%;
      height: 0.4rem;
      line-height: 0.4rem;
      @include borderSolidBottom(1px, "op2MainColor");
      display: flex;
      flex-direction: row-reverse;
      align-items: center;
      justify-content: space-between;
      > span {
        display: inline-block;
        // width: 0.24rem;
        text-align: center;
        margin-left: 0.2rem;
        margin-right: 0.2rem;
        height: 0.24rem;
        line-height: 0.24rem;
        cursor: pointer;
        @include fontColor("mainColor");
        user-select: none;
      }
      .miss {
        // width: 100%;
        font-family: Microsoft YaHei;
        font-weight: 300;
        font-size: 0.18rem;
        color: white;
      }
    }
    .footer {
      position: absolute;
      width: 100%;
      height: 0.6rem;
      bottom: 0;
      line-height: 0.6rem;
      @include borderSolidTop(1px, "op2MainColor");
      display: flex;
      align-items: center;
      justify-content: space-between;
      .right {
        width: 0.88rem;
        height: 0.32rem;
        align-items: center;
        justify-content: center;
        color: black;
        @include backgroundColor("mainColor");
        opacity: 1;
        border-radius: 4px;
        cursor: pointer;
      }
      div {
        margin-left: 0.2rem;
        margin-right: 0.2rem;
        display: flex;
      }
      .cancleChose {
        margin-left: 0.1rem;
        @include fontColor("mainColor");
        cursor: pointer;
      }
      > span {
        display: inline-block;
        // width: 0.24rem;
        text-align: center;
        margin-left: 0.2rem;
        margin-right: 0.2rem;
        height: 0.24rem;
        line-height: 0.24rem;
        cursor: pointer;
        @include fontColor("mainColor");
        user-select: none;
      }
      .miss {
        // width: 100%;

        font-family: Microsoft YaHei;
        font-weight: 300;
        font-size: 0.18rem;
        color: white;
      }
    }
    .contents {
      padding: 0.16rem 0.24rem;
      height: 80%;
      overflow: scroll;
      /deep/.el-input__inner {
        background: transparent;
        @include borderSolid(1px, "op2MainColor");
        border-radius: 0;
        color: white;
      }
      /deep/.el-input__suffix {
        display: flex;
        align-items: center;
        margin-right: 0.2rem;
        input {
          color: white;
        }
      }
      .task-list-item-box {
        .top {
          height: 0.8rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          .left {
            flex: 1;
            margin-right: 0.12rem;
            cursor: pointer;
            .title {
              font-size: 0.16rem;
              font-weight: 400;
              color: #fff;
              margin-bottom: 0.06rem;
              .task-item-arrow {
                display: inline-block;
                width: 0.06rem;
                height: 0.06rem;
                @include borderSolidTop(0.01rem, "mainColor");
                @include borderSolidLeft(0.01rem, "mainColor");
                transform: rotate(-135deg);
                position: relative;
                top: -0.05rem;
                left: 0.08rem;
                transition: all linear 0.2s;
                &.active {
                  transform: rotate(45deg);
                  top: -0.01rem;
                  left: 0.06rem;
                  transition: all linear 0.2s;
                }
              }
            }
            .remarks {
              font-size: 0.14rem;
              color: rgba(255, 255, 255, 0.6);
              font-weight: 400;
            }
          }
          .right {
            width: 1rem;
            text-align: right;
            .select-task-btn {
              display: inline-block;
              width: 0.88rem;
              text-align: center;
              height: 0.32rem;
              line-height: 0.32rem;
              @include borderSolid(1px, "op2MainColor");
              border-radius: 0.04rem;
              @include fontColor("mainColor");
              cursor: pointer;
              user-select: none;
            }
          }
        }
        // 详情区
        .bottom {
          .list-title {
            height: 0.32rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.14rem;
            color: rgba(255, 255, 255, 0.6);
            font-weight: 400;
            > div {
              flex: 1;
            }
          }
          .list-item {
            height: 0.32rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.14rem;
            color: #fff;
            font-weight: 400;
            > div {
              flex: 1;
            }
          }
        }
      }
    }
    /deep/.el-input__inner {
      background: transparent;
      @include borderSolid(1px, "op2MainColor");
      border-radius: 0;
      color: white;
      padding: 0.16rem 0.24rem;
    }
    /deep/.el-input {
      padding: 0 0.24rem;
    }
    /deep/.el-input__suffix {
      display: flex;
      align-items: center;
      margin-right: 0.2rem;
      input {
        color: white;
      }
    }
    .content {
      padding: 0.16rem 0.24rem;
      height: 70%;
      overflow: scroll;

      /deep/.el-checkbox {
        margin-top: 0.1rem;
        font-size: 0.14rem;
        color: white;
        display: flex;
        width: 100%;
        /deep/.el-checkbox__label {
          width: 95%;
          .tips {
            font-size: 14px;
            font-family: Microsoft YaHei;
            font-weight: 300;
            color: rgba(255, 255, 255, 0.6);
            margin-left: 0.1rem;
          }
        }
      }
      /deep/.el-checkbox__input.is-checked + .el-checkbox__label {
        color: white;
      }

      /deep/.el-checkbox {
        width: 100%;
        .task-list-item-box {
          .top {
            height: 0.8rem;
            display: flex;
            justify-content: space-between;
            .left {
              flex: 1;
              margin-right: 0.12rem;
              cursor: pointer;
              .title {
                font-size: 0.16rem;
                font-weight: 400;
                color: #fff;
                margin-bottom: 0.06rem;
                .task-item-arrow {
                  display: inline-block;
                  width: 0.06rem;
                  height: 0.06rem;
                  @include borderSolidTop(0.01rem, "mainColor");
                  @include borderSolidLeft(0.01rem, "mainColor");
                  transform: rotate(-135deg);
                  position: relative;
                  top: -0.05rem;
                  left: 0.08rem;
                  transition: all linear 0.2s;
                  &.active {
                    transform: rotate(45deg);
                    top: -0.01rem;
                    left: 0.06rem;
                    transition: all linear 0.2s;
                  }
                }
              }
              .remarks {
                font-size: 0.14rem;
                color: rgba(255, 255, 255, 0.6);
                font-weight: 400;
              }
            }
            .right {
              width: 1rem;
              text-align: right;
              .select-task-btn {
                display: inline-block;
                width: 0.88rem;
                text-align: center;
                height: 0.32rem;
                line-height: 0.32rem;
                @include borderSolid(1px, "op2MainColor");
                border-radius: 0.04rem;
                @include fontColor("mainColor");
                cursor: pointer;
                user-select: none;
              }
            }
          }
          // 详情区
          .bottom {
            .list-title {
              height: 0.32rem;
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-size: 0.14rem;
              color: rgba(255, 255, 255, 0.6);
              font-weight: 400;
              > div {
                flex: 1;
              }
            }
            .list-item {
              height: 0.32rem;
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-size: 0.14rem;
              color: #fff;
              font-weight: 400;
              > div {
                flex: 1;
              }
            }
          }
        }
      }
    }
  }
  // 飞行前检查
  .fly-nest-pre-check {
    width: 6.4rem;
    box-sizing: border-box;
    padding: 0.16rem;
    // background: #051D28;
    background: rgba(5, 29, 40, 0.5);
    .check-item-box {
      font-size: 0.16rem;
      font-weight: 400;
      color: #fff;
      height: 0.4rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      .icon-status {
        display: inline-block;
        text-align: left;
        width: 0.32rem;
        @include fontColor("mainColor");
        @keyframes rotate-ani {
          0% {
            transform: rotate(0);
          }
          50% {
            transform: rotate(180deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
        img {
          width: 0.16rem;
          height: 0.16rem;
          &.active {
            animation: rotate-ani 0.8s infinite;
            -webkit-animation: rotate-ani 0.8s infinite;
          }
        }
      }
      .text {
        flex: 1;
      }
      .text-status {
        display: inline-block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: right;
        &.danger {
          color: #ffe814;
        }
        &.dangerColor {
          color: #ef2100;
        }
      }
      .flight-strategy {
        /deep/ .el-radio__input.is-checked .el-radio__inner {
          @include borderSolid(1px, "mainColor");
          @include backgroundColor("mainColor");
        }
        /deep/ .el-radio__input.is-checked + .el-radio__label {
          @include fontColor("mainColor");
        }
      }
    }
    .check-ope {
      width: 6.4rem;
      height: 0.48rem;
      @include borderSolidTop(0.01rem, "op6MainColor");
      position: relative;
      right: 0.16rem;
      top: 0.16rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      .left {
        padding-left: 0.32rem;
        span {
          display: inline-block;
          width: 0.88rem;
          height: 0.32rem;
          line-height: 0.32rem;
          text-align: center;
          @include fontColor("mainColor");
          font-size: 0.14rem;
          font-weight: 400;
          @include borderSolid(0.01rem, "op6MainColor");
          border-radius: 0.04rem;
          cursor: pointer;
          user-select: none;
        }
      }
      .right {
        flex: 1;
        text-align: right;
        padding-right: 0.16rem;
        span {
          display: inline-block;
          width: 0.88rem;
          height: 0.32rem;
          line-height: 0.32rem;
          text-align: center;
          @include fontColor("mainColor");
          font-size: 0.14rem;
          font-weight: 400;
          @include borderSolid(0.01rem, "op6MainColor");
          border-radius: 0.04rem;
          margin-right: 0.16rem;
          cursor: pointer;
          user-select: none;
        }
      }
    }
  }

  .dcdm-live_main_shoot_mode {
    position: absolute;
    top: pxToRem(48px);
    left: 50%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: pxToRem(200px);
    height: pxToRem(25px);
    margin-left: pxToRem(-104px);
    padding: pxToRem(4px);
    border-radius: pxToRem(16px);
    background: rgba(5, 29, 40, 0.8);
    z-index: 300;
    cursor: pointer;
    &_wrap {
      display: flex;
      width: 100%;
      color: #fff;
      li {
        flex: 1;
        text-align: center;
        font-size: pxToRem(14px);
        z-index: 1;
      }
      &_active {
        transition: color 0.4s ease-in-out;
        color: #051d28;
      }
    }
    &_slider {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      padding: pxToRem(4px);
      &_rect {
        width: 33.333%;
        height: pxToRem(24px);
        line-height: pxToRem(24px);
        border-radius: pxToRem(12px);
        @include backgroundColor("mainColor");
        transition: transform 0.4s ease-in-out;
      }
    }
  }

  .dcdm-live_main_shoot_ctrl {
    position: absolute;
    top: 64%;
    right: pxToRem(412px);
    z-index: 88888;
  }
}
#chaowaijiankong {
  width: 100%;
  height: 100%;
}
#chaoneijiankong {
  width: 100%;
  height: 100%;
}
#tuchuan {
  width: 100%;
  height: 100%;
}
// 淮南需求
.control-live-box-concision{
  .live-map-outer-box{
    height: 100%;
    top: 0;
  }
  .left-info-box{
    height: 100%;
    top: 0,
  }
  .top-info-box{
    top: 0;
  }
  .refresh{
    top: .2rem;
  }
  .dcdm-live_main_process{
    top: .2rem;
    left: .32rem;
  }
  .videoTips{
    top: .2rem
  }
}
</style>
<style lang="scss">
#chaowaijiankong_tcPlayer,
#tuchuan_tcPlayer,
#chaoneijiankong_tcPlayer {
  width: 100%;
  height: 100%;
  .vcp-player {
    width: 100% !important;
    height: 100% !important;
    video {
      width: 100% !important;
      height: 100% !important;
    }
  }
  .vcp-error-tips {
    height: auto;
    top: 50%;
    transform: translateY(-50%);
    margin-top: 0;
    font-size: 0.14rem;
  }
}
</style>