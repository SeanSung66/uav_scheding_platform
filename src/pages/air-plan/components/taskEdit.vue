<template>
  <div class="main-list">
    <div class="misstion-list">
      <!-- 标题 -->
      <div class="misstion-tip" @click.stop="edit = false">
        <i class="el-icon-arrow-left left-go" @click="goback"></i>
        <span>任务信息编辑</span>
      </div>
      <!-- 任务名称 -->
      <div :class="['misstion-name', {active: edit==true}]">
        <span v-show="!edit" @click.stop="edit = !edit">{{misstionName}}</span>
        <el-input v-show="edit" v-model="misstionName"></el-input>
        <img
          :src="require('./images/' + $store.state.themes + '/' +(this.edit==true? 'edit' : 'editon')+'.svg')"
          class="misstion-w"
          @click.stop="edit = !edit"
        />
      </div>
      <!-- 任务描述 -->
      <div :class="['misstion-description', {active: edit1 == true}]">
        <span v-show="!edit1" @click.stop="edit1 = !edit1">{{description}}</span>
        <el-input
          type="textarea"
          v-show="edit1"
          v-model="description"
          resize="none"
          :autosize="{ minRows: 4, maxRows: 4}"
          ></el-input>
        <img
          :src="require('./images/' + $store.state.themes + '/' +(this.edit1==true? 'edit' : 'editon')+'.svg')"
          alt
          class="misstion-w"
          @click.stop="edit1 = !edit1"
        />
      </div>
      <!-- 上传航线按钮 -->
      <!-- <div class="upload-btn" @click="dialogVisible = true">
        <span>上传航线</span>
      </div> -->
      <!-- 航线信息展示 -->
      <div class="misstion-info" @click.stop="edit = false; edit1 = false">
        <div class="nest-info-item">
          <div class="title">航点数量</div>
          <div class="info">{{pointNum}}</div>
        </div>
        <div class="nest-info-item">
          <div class="title">航线总长</div>
          <div class="info">{{predictMiles + ' '}}m</div>
        </div>
        <div class="nest-info-item">
          <div class="title">预计时间</div>
          <div class="info">{{(predictFlyTime/60).toFixed(2) + ' '}}min</div>
        </div>
        <div class="nest-info-item">
          <div class="title">预计拍照数</div>
          <div class="info">{{photoCount}}</div>
        </div>
      </div>
      <!-- 航线编辑/航点编辑切换 -->
      <div class="misstion-name">
        <div
          v-for="(item,i) in setupList"
          :key="i"
          class="set-up"
          :class="{'active':isactive==i || isactive==i+2}"
          @click="isactive=i"
        >{{item}}</div>
      </div>

      <!-- 航线设置 -->
      <div class="set-line" v-if="isactive==0">
        <!-- 无人机型号 -->
        <div class="set-input">
          <span>无人机型号</span>
          <!-- <div class="plane-name">
            <span>{{aircraftType}}</span>
          </div> -->
          <el-select
            v-model="aircraftType"
            placeholder="请选择"
            :popper-append-to-body="false"
            popper-class="set-select"
            >
            <el-option
              class="select-menu"
              v-for="item in aircraftTypeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </div>
        
        <!-- 飞行器偏航角 -->
        <div class="set-input">
          <span>飞行器偏航</span>
          <el-select
            v-model="headingMode"
            placeholder="请选择"
            :popper-append-to-body="false"
            popper-class="set-select"
            >
            <el-option
              class="select-menu"
              v-for="item in headingModeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
        </div>
        <!-- 起降高度 -->
        <div class="set-progress">
          <div class="pro-txt">起降高度</div>
          <div class="pro-div">
            <div class="pro-btn" @click="decrease('startStopAlt')"><span>-</span></div>
            <el-slider
              v-model="startStopAlt"
              :min="0"
              :max="500"
              :show-tooltip="false"
            >
            </el-slider>
            <div class="pro-btn" @click="increase('startStopAlt')"><span>+</span></div>
            <div>
              <input
                v-model="startStopAlt"
                max="500"
                maxlength="3"
                @input="startStopAlt = Number(startStopAlt)"
                @blur="changebur"
                class="pro-input"
              />
              <span>m</span>
            </div>
          </div>
        </div>
        <!-- 航线高度 -->
        <div class="set-input" v-if="canEditPoint">
          <span>航线高度</span>
          <el-select
            v-model="airAltMode"
            placeholder="请选择"
            :popper-append-to-body="false"
            popper-class="set-select"
            >
            <el-option
              v-for="item in airAltModeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
              :disabled="item.disabled"
            ></el-option>
          </el-select>
        </div>
        <div class="set-progress" v-if="canEditPoint">
          <div class="pro-div">
            <div class="pro-btn" @click="decrease('airAlt')"><span>-</span></div>
            <el-slider
              v-model="airAlt"
              :min="0"
              :max="500"
              :show-tooltip="false"
            >
            </el-slider>
            <div class="pro-btn" @click="increase('airAlt')"><span>+</span></div>
            <div>
              <input
                v-model="airAlt"
                max="500"
                maxlength="3"
                @input="airAlt = Number(airAlt)"
                @blur="changebur"
                class="pro-input"
              />
              <span>m</span>
            </div>
          </div>
        </div>
        <!-- 航线速度 -->
        <div class="set-input">
          <span>航线速度</span>
          <el-select
            v-model="airSpeedMode"
            placeholder="请选择"
            :popper-append-to-body="false"
            popper-class="set-select"
            v-if="canEditPoint"
            >
            <el-option
              v-for="item in airSpeedModeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
              :disabled="item.disabled"
            ></el-option>
          </el-select>
        </div>
        <div class="set-progress">
          <div class="pro-div">
            <div class="pro-btn" @click="decrease('autoFlightSpeed')"><span>-</span></div>
            <el-slider
              v-model="autoFlightSpeed"
              :min="0"
              :max="10"
              :show-tooltip="false"
            >
            </el-slider>
            <div class="pro-btn" @click="increase('autoFlightSpeed')"><span>+</span></div>
            <div>
              <input
                v-model="autoFlightSpeed"
                max="15"
                maxlength="3"
                @input="autoFlightSpeed = Number(autoFlightSpeed)"
                @blur="changebur"
                class="pro-input"
              />
              <span>m/s</span>
            </div>
          </div>
        </div>
        <!-- 云台俯仰角 -->
        <div class="set-input" v-if="canEditPoint">
          <span>云台俯仰角</span>
          <el-select
            v-model="gimbalPitchMode"
            placeholder="请选择"
            :popper-append-to-body="false"
            popper-class="set-select"
            >
            <el-option
              v-for="item in gimbalPitchModeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
              :disabled="item.disabled"
            ></el-option>
          </el-select>
        </div>
        <div class="set-progress" v-if="canEditPoint">
          <div class="pro-div">
            <div class="pro-btn" @click="decrease('gimbalPitch')"><span>-</span></div>
            <el-slider
              v-model="gimbalPitch"
              :min="-90"
              :max="0"
              :show-tooltip="false"
            >
            </el-slider>
            <div class="pro-btn" @click="increase('gimbalPitch')"><span>+</span></div>
            <div>
              <input
                v-model="gimbalPitch"
                max="0"
                maxlength="3"
                @input="gimbalPitch = Number(gimbalPitch)"
                @blur="changebur"
                class="pro-input"
              />
              <span>°</span>
            </div>
          </div>
        </div>
        <!-- 航点动作 -->
        <div class="set-input" v-if="canEditPoint">
          <span>航点动作</span>
          <el-select
            v-model="pointActionMode"
            placeholder="请选择"
            :popper-append-to-body="false"
            popper-class="set-select"
            >
            <el-option
              v-for="item in pointActionModeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
              :disabled="item.disabled"
            ></el-option>
          </el-select>
          <div class="btn-box" @click="isactive = 2">
            <span>添加动作</span>
          </div>
        </div>
      </div>

      <!-- 航点设置 -->
      <div v-if="isactive == 1">
        <!-- 航点切换 -->
        <div class="misstion-name">
          <img
            src='./images/left.png'
            class="misstion-w"
            @click="switchPoint('last')"
          />
          <span>航点{{' ' + pointId}}</span>
          <!-- <el-input v-show="edit" v-model="misstionName"></el-input> -->
          <img
            src='./images/right.png'
            class="misstion-w"
            @click="switchPoint('next')"
          />
        </div>
        <!-- 航点编辑 -->
        <div class="set-line">
          <!-- 航点高度 -->
          <div class="set-progress">
            <div class="pro-txt">
              <span>航点高度</span>
              <!-- <span class="pro-txt-value" v-if="airAltMode == 'SAME_ALT'">{{airAlt + ' '}}m</span> -->
              <span class="pro-txt-value" v-if="airAltMode == 'SAME_ALT'">{{pointAlt + ' '}}m</span>
            </div>
            <div class="pro-div" v-if="airAltMode == 'WAYPOINT_ALT'">
              <div class="pro-btn" @click="decrease('startStopAlt')"><span>-</span></div>
              <el-slider
                v-model="pointAlt"
                :min="0"
                :max="500"
                :show-tooltip="false"
              >
              </el-slider>
              <div class="pro-btn" @click="increase('startStopAlt')"><span>+</span></div>
              <div>
                <input
                  v-model="pointAlt"
                  max="500"
                  maxlength="3"
                  @input="pointAlt = Number(pointAlt)"
                  @blur="changebur"
                  class="pro-input"
                />
                <span>m</span>
              </div>
            </div>
          </div>
          <!-- 航点速度 -->
          <div class="set-progress">
            <div class="pro-txt">
              <span>航点速度</span>
              <!-- <span class="pro-txt-value" v-if="airSpeedMode == 'SELF_SPEED'">{{autoFlightSpeed + ' '}}m/s</span> -->
              <span class="pro-txt-value" v-if="airSpeedMode == 'SELF_SPEED'">{{pointSpeed + ' '}}m/s</span>
            </div>
            <div class="pro-div" v-if="airSpeedMode == 'WAYPOINT_SPEED'">
              <div class="pro-btn" @click="decrease('startStopAlt')"><span>-</span></div>
              <el-slider
                v-model="pointSpeed"
                :min="0"
                :max="500"
                :show-tooltip="false"
              >
              </el-slider>
              <div class="pro-btn" @click="increase('startStopAlt')"><span>+</span></div>
              <div>
                <input
                  v-model="pointSpeed"
                  max="500"
                  maxlength="3"
                  @input="pointSpeed = Number(pointSpeed)"
                  @blur="changebur"
                  class="pro-input"
                />
                <span>m/s</span>
              </div>
            </div>
          </div>
          <!-- 云台俯仰角 -->
          <div class="set-progress">
            <div class="pro-txt">
              <span>云台俯仰角</span>
              <!-- <span class="pro-txt-value" v-if="gimbalPitchMode == 'SELF_PITCH'">{{gimbalPitch + ' '}}°</span> -->
              <span class="pro-txt-value" v-if="gimbalPitchMode == 'SELF_PITCH'">{{pointGimbalPitch + ' '}}°</span>
            </div>
            <div class="pro-div" v-if="gimbalPitchMode == 'WAYPOINT_PITCH'">
              <div class="pro-btn" @click="decrease('startStopAlt')"><span>-</span></div>
              <el-slider
                v-model="pointGimbalPitch"
                :min="0"
                :max="500"
                :show-tooltip="false"
              >
              </el-slider>
              <div class="pro-btn" @click="increase('startStopAlt')"><span>+</span></div>
              <div>
                <input
                  v-model="pointGimbalPitch"
                  max="500"
                  maxlength="3"
                  @input="pointGimbalPitch = Number(pointGimbalPitch)"
                  @blur="changebur"
                  class="pro-input"
                />
                <span>°</span>
              </div>
            </div>
          </div>
          <!-- 航点动作 -->
          <div class="set-input" v-if="canEditPoint">
            <span>航点动作</span>
            <div class="btn-box" @click="isactive = 3">
              <span>{{pointActionList[pointId-1].num + ' '}}个动作</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 添加动作-航线 -->
      <div class="action-container" v-if="isactive == 2">
        <!-- 返回上级 -->
        <div class="misstion-name">
          <img
            src='./images/left.png'
            class="misstion-w"
            @click="isactive=0"
          />
          <span>添加动作</span>
          <img
            src='./images/right.png'
            class="misstion-w"
            style="visibility: hidden"
          />
        </div>
        <!-- 动作列表 -->
        <div class="action-add air">
          <div class="action-list">
            <div class="action-item" v-for="(item, i) in airActionList" :key="i" draggable="true">
              <div class="tab-title">
                <img :src="require('./images/'+$store.state.themes+'/menu.svg')" alt="">
                <span class="tab">{{item.actionName}}</span>
                <img :src="require('./images/'+$store.state.themes+'/delete.svg')" alt="" @click="deleteAirAction(i)">
              </div>
              <div class="set-progress" v-if="item.haveSlider">
                <div class="pro-div">
                  <div class="pro-btn" @click="decrease('autoFlightSpeed')"><span>-</span></div>
                  <el-slider
                    v-model="item.value"
                    :min="item.range[0]"
                    :max="item.range[1]"
                    :show-tooltip="false"
                  >
                  </el-slider>
                  <div class="pro-btn" @click="increase('autoFlightSpeed')"><span>+</span></div>
                  <div>
                    <input
                      v-model="item.value"
                      max="500"
                      maxlength="3"
                      @input="item.value = Number(item.value)"
                      @blur="changebur"
                      class="pro-input"
                    />
                    <span>{{item.unit}}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- 动作添加按钮 -->
        <div class="action-tab">
          <div class="btn-inline" v-for="(item, index) in actionBtnList" :key="index">
            <div
              :class="['action-btn', {disabled: btn.key == 2 || btn.key == 3}]"
              @click="addAirAction(btn.key)"
              v-for="(btn, i) in item"
              :key="i"
              >
              <div class="btn-inner">
                <span>{{btn.name}}</span>
                <p>+</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 添加动作-航点 -->
      <div class="action-container" v-if="isactive == 3">
        <!-- 返回上级 -->
        <div class="misstion-name">
          <img
            src='./images/left.png'
            class="misstion-w"
            @click="isactive=1"
          />
          <span>添加动作</span>
          <img
            src='./images/right.png'
            class="misstion-w"
            style="visibility: hidden"
          />
        </div>
        <!-- 航点切换 -->
        <div class="misstion-name">
          <img
            src='./images/left.png'
            class="misstion-w"
            @click="switchPoint('last')"
          />
          <span>航点{{' ' + pointId}}</span>
          <!-- <el-input v-show="edit" v-model="misstionName"></el-input> -->
          <img
            src='./images/right.png'
            class="misstion-w"
            @click="switchPoint('next')"
          />
        </div>
        <!-- 动作列表 -->
        <div class="action-add point">
          <div class="action-list">
            <div class="action-item" v-for="(item, i) in pointActionList[pointId-1].children" :key="i" draggable="true">
              <div class="tab-title">
                <img :src="require('./images/'+$store.state.themes+'/menu.svg')" alt="">
                <span class="tab">{{item.actionName}}</span>
                <img :src="require('./images/'+$store.state.themes+'/delete.svg')" alt="" @click="deletePointAction(i, pointId-1)">
              </div>
              <div class="set-progress" v-if="item.haveSlider">
                <div class="pro-div">
                  <div class="pro-btn" @click="decrease('autoFlightSpeed')"><span>-</span></div>
                  <el-slider
                    v-model="item.value"
                    :min="item.range[0]"
                    :max="item.range[1]"
                    :show-tooltip="false"
                  >
                  </el-slider>
                  <div class="pro-btn" @click="increase('autoFlightSpeed')"><span>+</span></div>
                  <div>
                    <input
                      v-model="item.value"
                      max="500"
                      maxlength="3"
                      @input="item.value = Number(item.value)"
                      @blur="changebur"
                      class="pro-input"
                    />
                    <span>{{item.unit}}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <!-- 动作添加按钮 -->
        <div class="action-tab">
          <div class="btn-inline" v-for="(item, index) in actionBtnList" :key="index">
            <div
              :class="['action-btn', {disabled: !canEditPoint}]"
              @click="addPointAction(btn.key, pointId-1)"
              v-for="(btn, i) in item"
              :key="i"
              >
              <div class="btn-inner">
                <span>{{btn.name}}</span>
                <p>+</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 保存任务 -->
      <div class="btn-container">
        <div class="save-btn" @click="saveTask" v-if="isactive==0">
          <span>保存</span>
        </div>
      </div>
    </div>

    <!-- 上传航线弹框 -->
    <el-dialog 
      :visible.sync="dialogVisible"
      width="30%" 
      custom-class="importModel"
      :modal="false"
      >
      <span class="model-title" slot="title">
        <i class="el-icon-upload icon"></i>
        <span>上传航线</span>
      </span>
      <div class="stopcenter">
        <el-upload
          class="upload-demo"
          ref="upload"
          :headers='headers'
         :action ='actions' 
          :on-preview="handlePreview"
          :on-remove="handleRemove"
          :on-success="handleSuccess"
          :file-list="fileList"
          :data="uploadInfo"
          :auto-upload="false">
          <el-button slot="trigger" size="small" type="primary">选取文件</el-button>
          <div slot="tip" class="el-upload__tip">点击取消终止上传，点击确定完成上传</div>
        </el-upload>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitUpload">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  data() {
    return {
      isclick: 0,
      currPage: null,
      mapInfo: null,
      map: null,
      maplat: null,
      headers: {
        Authorization:sessionStorage.getItem('token')
      },

      setupList: ["航线设置", "航点设置"],
      //动作添加按钮列表
      actionBtnList: [
        [
          {
            key: 0,
            name: '悬停'
          },
          {
            key: 1,
            name: '拍照'
          },
        ],
        [
          {
            key: 2,
            name: '开始录像'
          },
          {
            key: 3,
            name: '停止录像'
          },
        ],
        [
          {
            key: 4,
            name: '飞机偏航角'
          },
          {
            key: 5,
            name: '云台俯仰角'
          },
        ],
      ],

      edit: false,
      edit1: false,
      actions:`${this.baseUrl}/airLine/import/point/cloud`,
      nestId: null,//基站id
      id: null,//任务id
      misstionName: "航点任务001",//任务名称
      taskType: null,//任务类型
      pointCount: 0,//航点数
      predictMiles: 0,//预计飞行距离
      predictFlyTime: 0,//预计飞行时间
      photoCount: 0,//拍照点数
      airLineMap: null,//航线数据
      aircraftType: '大疆 精灵4 Pro',//飞行器类型
      aircraftTypeList: [
        {
          value: '大疆 精灵4 RTK',
          label: '大疆 精灵4 RTK',
        },
        {
          value: '大疆 御2 双光',
          label: '大疆 御2 双光',
        },
        {
          value: '大疆 经纬 M210',
          label: '大疆 经纬 M210',
        },
        {
          value: '大疆 经纬 M300',
          label: '大疆 经纬 M300'
        },
      ],
      
      headingMode: 'AUTO',//飞行器偏航角模式

      startStopAlt: 100,//起降高度
      airAlt: 500,//航线高度
      autoFlightSpeed: 2,//自动飞行速度
      description: '任务描述',//任务描述
      gimbalPitch: -45,//云台俯仰角

      pointActionMode: 'SAME_POINT_ACTION',//航点动作设置模式
      gimbalPitchMode: 'WAYPOINT_PITCH',//云台俯仰角设置模式
      airSpeedMode: 'WAYPOINT_SPEED',//航线速度设置模式
      airAltMode: 'WAYPOINT_ALT',//航线高度设置模式
      
      editAirRouteInfo: [],//航线详细数据，用于航点设置

      pointId: 1,//当前航点编号
      pointNum: 3,//航点数量
      pointAlt: 0,//航点高度
      pointSpeed: 0,//航点速度
      pointGimbalPitch: 0,//航点云台俯仰角

      canEditPoint: true,
      isactive: 0,//0：航线编辑 1：航点编辑 2：显示航线动作添加 3：显示航点动作添加
      upHeight: 0,//起降高度
      search_text: "",
      misstionList: null,
      value: "",
      createTaskInfo: null,//创建任务信息
      dialogVisible: false,//航线上传弹框
      fileList: null,
      //上传航线附带参数
      airLineType: 0,//航线类型，1：直接创建 2：本地上传
      uploadInfo: {
        nestId: null,
        airLineType: null,
      },
      uploadUrl: null,
      //飞行器偏航角模式
      headingModeList: [
        {
          value: 'AUTO',
          label: '沿飞行方向'
        },{
          value: 'USING_INITIAL_DIRECTION',
          label: '沿初始方向'
        },{
          value: 'USING_WAYPOINT_HEADING',
          label: '沿航点方向'
        },{
          value: 'TOWARD_POINT_OF_INTEREST',
          label: '沿航线方向'
        }
      ],
      //航点动作模式
      pointActionModeList: [
        {
          value: 'SAME_POINT_ACTION',
          label: '统一设置',
          disabled: false
        },{
          value: 'DIFFER_POINT_ACTION',
          label: '单独设置',
          disabled: false
        }
      ],
      //航线速度模式
      airSpeedModeList: [
        {
          value: 'SELF_SPEED',
          label: '统一设置',
          disabled: false
        },{
          value: 'WAYPOINT_SPEED',
          label: '航点设置',
          disabled: false
        }
      ],
      //云台俯仰角模式
      gimbalPitchModeList: [
        {
          value: 'SELF_PITCH',
          label: '统一设置',
          disabled: false
        },{
          value: 'WAYPOINT_PITCH',
          label: '航点设置',
          disabled: false
        }],
      //航线高度模式
      airAltModeList: [
        {
          value: 'SAME_ALT',
          label: '统一高度',
          disabled: false
        },{
          value: 'WAYPOINT_ALT',
          label: '航点设置',
          disabled: false
        }
      ],
      //航线动作列表
      airActionList: [],
      //航点动作列表
      // pointActionList: [],
      pointActionList: [
        { id: 0, num: 0, children: [] },
        { id: 1, num: 0, children: [] },
        { id: 2, num: 0, children: [] },
      ],
      //航线动作列表数据格式如下
      airActionListFake: [
        {
          actionId: 0,
          actionType: '动作类型',
          actionName: '动作名称',
          haveSlider: true,
          value: 0,
          unit: '',
          range: [0, 100],
        }
      ],
      //航点动作列表数据格式如下
      pointActionListFake: [
        {
          id: 0,
          num: 0,
          children: [
            {
              actionType: '动作类型',
              actionName: '动作名称',
              haveSlider: true,
              unit: '',
              range: [0, 100],
            }
          ]
        },
        {
          id: 1,
          num: 0,
          children: [
            {
              actionType: '动作类型',
              actionName: '动作名称',
              haveSlider: true,
              unit: '',
              range: [0, 100],
            }
          ]
        }
      ]
    };
  },
  props: {
    editTaskInfo: Object,
    editNestId: Number,
  },
  watch: {
    editTaskInfo(value) {
      this.handleEditTaskInfo(value);
    },
    editNestId(value) {
      this.nestId = value;
    }
  },
  methods: {
    //切换任务管理
    goback() {
      this.pointNum = 0;
      this.airrouteInfo = null;
      this.pointCount = 0;
      this.predictMiles = 0;
      this.predictFlyTime = 0;
      this.photoCount = 0;
      this.$emit('showPlan', true)
    },
    //切换航点
    switchPoint(action) {
      // pointAlt:航点高度
      // pointSpeed:航点速度
      // pointGimbalPitch:航点云台俯仰角
      if(action == 'last') {
        this.pointId == 1 ? this.pointId = 1 : this.pointId--;
      }else if(action == 'next') {
        // console.log('pointNum', this.pointNum);
        this.pointId == this.pointNum ? this.pointId = this.pointNum : this.pointId++;
      };
      let i = this.pointId - 1;
      this.pointAlt = this.editAirRouteInfo[i].aircraftLocationAltitude.toFixed(0);
      this.pointGimbalPitch = this.editAirRouteInfo[i].gimbalPitch;
    },
    //任务信息
    handleEditTaskInfo(info) {
      // console.log('taskEdit', info);
      this.id = info.id;
      this.taskType = info.taskType;
      this.misstionName = info.name;
      this.pointCount = info.pointCount;
      this.predictMiles = info.predictMiles.toFixed(2);
      this.predictFlyTime = info.predictFlyTime;
      this.photoCount = info.photoCount;
      this.startStopAlt = info.startStopAlt;
      this.airLineMap = info.airLineMap;
      this.airLineType = info.airLineType;

      info.description.length == 0 ? this.description = '任务描述' : this.description = info.description;

      // this.airLineType = 2;
      this.canEditPoint = false;//禁止编辑航点
      this.airAltMode = 'SAME_ALT';//航线高度统一设置
      this.airSpeedMode = 'SELF_SPEED';//航线速度统一设置
      this.gimbalPitchMode = 'SELF_PITCH';//云台俯仰角统一设置
      this.pointActionMode = 'SAME_POINT_ACTION';//航点动作统一设置
      this.airAltModeList[1].disabled = true;
      this.airSpeedModeList[1].disabled = true;
      this.gimbalPitchModeList[1].disabled = true;
      this.pointActionModeList[1].disabled = true;

      for(let key in this.airLineMap) {
        // console.log('airrouteInfo', this.airrouteInfo[key]);
        this.handleAirroute(this.airLineMap[key]);
        // this.deleteAirrouteKey.push(key);
      }
    },
    decrease(type) {
      // console.log(type);
      let value = 0;
      if(type == 'startStopAlt') {
        value = this.startStopAlt;
        value == 0 ? value = 0 : value--;
        this.startStopAlt = value
      }else if(type == 'airAlt') {
        value = this.airAlt;
        value == 0 ? value = 0 : value--;
        this.airAlt = value
      }else if(type == 'autoFlightSpeed') {
        value = this.autoFlightSpeed;
        value == 0 ? value = 0 : value--;
        this.autoFlightSpeed = value
      }else if(type == 'gimbalPitch') {
        value = this.gimbalPitch;
        value == -90 ? value = -90 : value--;
        this.gimbalPitch = value
      }
    },
    increase(type) {
      let value = 0;
      if(type == 'startStopAlt') {
        value = this.startStopAlt;
        value == 500 ? value = 500 : value++;
        this.startStopAlt = value
      }else if(type == 'airAlt') {
        value = this.airAlt;
        value == 500 ? value = 500 : value++;
        this.airAlt = value
      }else if(type == 'autoFlightSpeed') {
        value = this.autoFlightSpeed;
        value == 15 ? value = 15 : value++;
        this.autoFlightSpeed = value
      }else if(type == 'gimbalPitch') {
        value = this.gimbalPitch;
        value == 0 ? value = 0 : value++;
        this.gimbalPitch = value
      }
    },
    //高度progress失焦事件
    changebur() {
      if (this.upHeight > 100) {
        this.upHeight = 100;
      }
      else if(isNaN(this.upHeight) == true) {
        this.upHeight = 0
      }
    },
    //文本输入切换
    editchange() {
      if (this.edit == true) {
        this.edit = false;
      }
    },
    //上传航线
    submitUpload() {
      this.$set(this.uploadInfo, 'nestId', this.nestId);
      this.$set(this.uploadInfo, 'airLineType', this.airLineType);
      // console.log('submit', this.uploadInfo);
      this.$refs.upload.submit();
    },
    handleRemove(file, fileList) {
      // console.log(file, fileList);
    },
    handlePreview(file) {
      // console.log(file);
    },
    //获取上传成返回参数(任务信息，航线数据)
    handleSuccess(res) {
      // console.log('upload success', res);
      // this.loading = false;
      this.dialogVisible = false;
      this.fileList = null;
      //航线数据
      this.airrouteInfo = res.param.taskDto.airLineMap;
      let info = res.param.taskDto;
      //各项信息
      this.pointCount = info.pointCount;
      this.predictMiles = info.airLineLength.toFixed(2);
      this.predictFlyTime = info.predictFlyTime;
      this.photoCount = info.photoCount;
      this.airLineMap = info.airLineMap;


      for(let key in this.airrouteInfo) {
        // console.log('airrouteInfo', this.airrouteInfo[key]);
        this.handleAirroute(this.airrouteInfo[key]);
      }
    },
    //处理航线信息
    handleAirroute(airrouteInfo) {
      let fromatData = [], airPointList = [];
      let airData = typeof airrouteInfo==="string" ? eval('('+airrouteInfo+')') : airrouteInfo;
      // console.log('get airrouteInfo', airData);
      //保存航点信息用于编辑
      airData.forEach(item => {
        this.editAirRouteInfo.push(item);
      })
      this.pointNum += airData.length;
      this.pointAlt = this.editAirRouteInfo[0].aircraftLocationAltitude.toFixed(0);
      this.pointGimbalPitch = this.editAirRouteInfo[0].gimbalPitch;
      // console.log('editAirRouteInfo', this.editAirRouteInfo, this.pointNum);
      //处理航线信息用于加载航线
      airData.forEach(item => {
        airPointList.push(
          item.aircraftLocationLongitude,
          item.aircraftLocationLatitude,
          item.aircraftLocationAltitude
        )
      });
      // console.log(airPointList);
      this.$emit('airPointList', airPointList)
    },
    //添加航点动作(航线)
    addAirAction(tag) {
      // 0 STAY               悬停
      // 1 START_TAKE_PHOTO   开始拍照
      // 2 START_RECORD       开始录像
      // 3 STOP_RECORD        停止录像
      // 4 ROTATE_AIRCRAFT    飞行器偏航角
      // 5 GIMABLE_PITCH      云台俯仰角度
      // console.log('addAirAction', tag);
      if(tag != 2 && tag != 3) {
        for(let i = 0; i < this.pointNum; i++) {
          this.addPointAction(tag, i)
        }
      };
      if(tag == 0) {
        this.airActionList.push({
          actionId: 0,
          actionType: 'STAY',
          actionName: '悬停',
          haveSlider: true,
          value: 1000,
          unit: 'ms',
          range: [0, 30000],
        });
        return
      };
      if(tag == 1) {
        this.airActionList.push({
          actionId: 1,
          actionType: 'START_TAKE_PHOTO',
          actionName: '开始拍照',
          haveSlider: false,
          value: 0,
          unit: 'na',
          range: [0, 1],
        });
        return
      };
      if(tag == 2) {
        // this.airActionList.push({
        //   actionId: 2,
        //   actionType: 'START_RECORD',
        //   actionName: '开始录像',
        //   haveSlider: false,
        //   value: 0,
        //   unit: 'na',
        //   range: [0, 1],
        // });
        this.msgWarning('录像动作请在航点设置中添加！');
        return
      };
      if(tag == 3) {
        // this.airActionList.push({
        //   actionId: 3,
        //   actionType: 'STOP_RECORD',
        //   actionName: '停止录像',
        //   haveSlider: false,
        //   value: 0,
        //   unit: 'na',
        //   range: [0, 1],
        // });
        this.msgWarning('录像动作请在航点设置中添加！');
        return
      };
      if(tag == 4) {
        this.airActionList.push({
          actionId: 4,
          actionType: 'ROTATE_AIRCRAFT',
          actionName: '飞行器偏航角',
          haveSlider: true,
          value: 0,
          unit: '°',
          range: [-180, 180],
        });
        return
      };
      if(tag == 5) {
        this.airActionList.push({
          actionId: 5,
          actionType: 'GIMABLE_PITCH',
          actionName: '云台俯仰角度',
          haveSlider: true,
          value: -45,
          unit: '°',
          range: [-90, 0],
        });
        return
      };
    },
    //删除航点动作（航线）
    deleteAirAction(i) {
      this.airActionList.splice(i, 1);
      for(let j = 0; j < this.pointNum; j++) {
        this.deletePointAction(i, j)
      }
    },
    //添加航点动作 (航点)
    addPointAction(tag, i) {
      // 0 STAY 悬停
      // 1 START_TAKE_PHOTO 开始拍照
      // 2 START_RECORD 开始录像
      // 3 STOP_RECORD 停止录像
      // 4 ROTATE_AIRCRAFT 飞行器偏航角
      // 5 GIMABLE_PITCH 云台俯仰角度
      if(this.taskType == 3) {
        this.msgWarning('本地航线无法编辑航点！');
        return
      }
      if(tag == 0) {
        this.pointActionList[i].children.push({
          actionId: 0,
          actionType: 'STAY',
          actionName: '悬停',
          haveSlider: true,
          value: 1000,
          unit: 'ms',
          range: [0, 30000],
        });
        this.pointActionList[i].num += 1;
        return
      };
      if(tag == 1) {
        this.pointActionList[i].children.push({
          actionId: 1,
          actionType: 'START_TAKE_PHOTO',
          actionName: '开始拍照',
          haveSlider: false,
          value: 0,
          unit: 'na',
          range: [0, 1],
        });
        this.pointActionList[i].num += 1;
        return
      };
      if(tag == 2) {
        this.pointActionList[i].children.push({
          actionId: 2,
          actionType: 'START_RECORD',
          actionName: '开始录像',
          haveSlider: false,
          value: 0,
          unit: 'na',
          range: [0, 1],
        });
        this.pointActionList[i].num += 1;
        return
      };
      if(tag == 3) {
        this.pointActionList[i].children.push({
          actionId: 3,
          actionType: 'STOP_RECORD',
          actionName: '停止录像',
          haveSlider: false,
          value: 0,
          unit: 'na',
          range: [0, 1],
        });
        this.pointActionList[i].num += 1;
        return
      };
      if(tag == 4) {
        this.pointActionList[i].children.push({
          actionId: 4,
          actionType: 'ROTATE_AIRCRAFT',
          actionName: '飞行器偏航角',
          haveSlider: true,
          value: 0,
          unit: '°',
          range: [-180, 180],
        });
        this.pointActionList[i].num += 1;
        return
      };
      if(tag == 5) {
        this.pointActionList[i].children.push({
          actionId: 5,
          actionType: 'GIMABLE_PITCH',
          actionName: '云台俯仰角度',
          haveSlider: true,
          value: -45,
          unit: '°',
          range: [-90, 0],
        });
        this.pointActionList[i].num += 1;
        return
      };
    },
    //删除航点动作（航点）
    deletePointAction(i, id) {
      this.pointActionList[id].children.splice(i, 1);
      this.pointActionList[id].num -= 1;
    },
    //保存任务信息
    saveTask() {
      let data = {
        id: this.id,
        name: this.misstionName,
        taskType: this.taskType,
        pointCount: this.pointCount,
        predictMiles: this.predictMiles,
        predictFlyTime: this.predictFlyTime,
        photoCount: this.photoCount,
        airLineMap: this.airLineMap,
        aircraftType: this.aircraftType,
        headingMode: this.headingMode,
        startStopAlt: this.startStopAlt,
        autoFlightSpeed: this.autoFlightSpeed,
        description: this.description,
        nestId: this.nestId,
        airLineType: this.airLineType
      };
      // console.log('saveTask', data);
      this.$post('task/update/task/details', {
        id: this.id,
        name: this.misstionName,
        taskType: this.taskType,
        pointCount: this.pointCount,
        predictMiles: this.predictMiles,
        predictFlyTime: this.predictFlyTime,
        photoCount: this.photoCount,
        airLineMap: this.airLineMap,
        aircraftType: this.aircraftType,
        headingMode: this.headingMode,
        startStopAlt: this.startStopAlt,
        autoFlightSpeed: this.autoFlightSpeed,
        description: this.description,
        nestId: this.nestId,
        airLineType: this.airLineType
      }).then(res => {
        // console.log(res);
        if(!res || res.code != 20000) {
          this.msgError('保存失败！');
          return
        };
        this.msgSuccess('保存成功！');
        this.goback();
      })
    },
    //成功消息
    msgSuccess(msg) {
      this.$message({
        message: msg,
        type: 'success',
        duration: 2000
      });
    },
    //警告消息
    msgWarning(msg) {
      this.$message({
        message: msg,
        type: 'warning',
        duration: 2000
      });
    },
    //错误消息
    msgError(msg) {
      this.$message({
        message: msg,
        type: 'error',
        duration: 2000
      })
    }
  },
  async mounted() {
    
  },
};
</script>

<style lang="scss" scoped>
::-webkit-scrollbar {display:none}
.main-list {
  height: 100%;
}
//总列表
.misstion-list {
  // overflow: auto;
  width: 100%;
  height: 100%;
  position: relative;
  @include borderSolid(1px, "op2MainColor");
  box-sizing: border-box;
  background: rgba(5, 29, 40, 1);
  .action-container {
    // height: 100%;
    height: calc(100% - 3.64rem);
    // height: calc(100% - 0.64rem);
    //航点动作列表
    .action-add {
      overflow: auto;
      // margin-bottom: 1.92rem;
      .action-list {
        // padding: 0.16rem;
        // padding-bottom: 0.5rem;
        box-sizing: border-box;
        .action-item {
          padding: 0.16rem;
          @include borderSolidBottom(1px, "op3MainColor");
          background: rgba(4, 24, 34, 1);
          .tab-title {
            display: flex;
            height: 0.4rem;
            font-size: 0.14rem;
            cursor: pointer;
            justify-content: space-between;
            align-items: center;
          }
        }
      }
      &.air {
        height: calc(100% - 2.35rem);
      }
      &.point {
        height: calc(100% - 2.93rem);
      }
    }
    //航点动作按钮
    .action-tab {
      position: absolute;
      bottom: 0;
      width: 100%;
      height: 1.92rem;
      // padding: 0.16rem;
      margin: 0 auto;
      display: inline-block;
      z-index: 9999;
      @include borderSolidTop(1px, "op2MainColor");
      background: rgba(5, 29, 40, 1);
      .btn-inline {
        display: flex;
        .action-btn {
          margin: 0.16rem;
          // width: 1.6rem;
          width: 50%;
          height: 0.32rem;
          cursor: pointer;
          display: flex;
          @include borderSolid(1px, "op2MainColor");
          opacity: 1;
          align-items: center;
          padding-left: 0.1rem;
          padding-right: 0.1rem;
          @include backgroundColor("mainColor");
          border-radius: 2px;  
          box-sizing: border-box;
          justify-content: center;
          position: relative;
          
          .btn-inner {
            width: 100%;
            height: 100%;
            display: flex;
            span{
              overflow: hidden;
              display: inline-block;
              margin-top: auto;
              margin-bottom: auto;
              width: 85%;
              font-family: Microsoft YaHei;
              font-weight: 400;
              font-size: 0.14rem;
              color:rgba(5, 29, 40, 1);
            }
            p {
              margin-right: -0.1rem;
              margin-top: auto;
              margin-bottom: auto;
              font-size: 0.25rem;
              font-weight: 600;
              color: rgb(54, 61, 63);
            }
          }
          &.disabled {
            color:rgba(5, 29, 40, 0.8);
            @include borderSolid(1px, "op2MainColor");
            @include backgroundColor("op8MainColor");
            cursor: context-menu;
          }
        }
        .action-btn:hover {
          @include backgroundColor("op8MainColor");
        }
      }
    }
  }

  //任务列表标题
  .misstion-tip {
    height: 0.4rem;
    display: flex;
    position: relative;
    padding: 0 0.16rem;
    align-items: center;
    @include borderSolidBottom(1px, "op2MainColor");
    justify-content: space-between;
    @include backgroundColor("op04MainColor");
    .left-go{
      cursor: pointer;
      position: absolute;
      top: 50%;
      transform: translate(-50%,-50%);
      @include fontColor("mainColor");
    }
    img{
      width: .2rem;
      height: .2rem;
    }
    span {
      margin-left: .3rem;
      height: 0.19rem;
      text-align: center;
      font-size: 0.16rem;
      font-family: Microsoft YaHei;
      font-weight: 400;
      line-height: 0.19rem;
      color: rgba(255, 255, 255, 0.8);
      opacity: 1;
    }
  }
  .misstion-name {
    display: flex;
    height: 0.4rem;
    cursor: pointer;
    @include borderSolidBottom(1px, "op2MainColor");
    @include borderSolidTop(1px, "op2MainColor");
    margin-top: 0.16rem;
    padding: 0 0.16rem;
    justify-content: space-between;
    align-items: center;
    &.active {
      @include borderSolid(1px, "op2MainColor");
    }
    span {
      height: 0.19rem;
      text-align: center;
      font-size: 0.16rem;
      font-family: Microsoft YaHei;
      font-weight: 400;
      line-height: 0.19rem;
      color: rgba(255, 255, 255, 0.8);
      opacity: 1;
    }
    .misstion-w {
      width: 0.16rem;
      height: 0.16rem;
    }
    .set-up {
      width: 50%;
      height: 100%;
      display: flex;
      align-items: center;
      font-size: 0.15rem;
      position: relative;
      color: rgba(255, 255, 255, 0.6);
      font-family: Microsoft YaHei;
      font-weight: 300;
      text-align: center;
      justify-content: center;
      &.active::after {
        content: "";
        position: absolute;
        bottom: 0;
        width: 80%;
        height: 0.02rem;
        @include backgroundColor("mainColor");
      }
      &.active {
        @include fontColor("op8MainColor");
      }
    }
  }
  .misstion-description {
    display: flex;
    height: 0.64rem;
    cursor: pointer;
    @include borderSolidBottom(1px, "op2MainColor");
    // @include borderSolidTop(1px, "op2MainColor");
    // margin-top: 0.16rem;
    padding: 0 0.16rem;
    justify-content: space-between;
    align-items: center;
    &.active {
      @include borderSolid(1px, "op2MainColor");
    }
    span {
      height: 0.42rem;
      margin-top: 0.11rem;
      margin-bottom: 0.11rem;
      overflow: auto;
      // text-align: center;
      font-size: 0.14rem;
      font-family: Microsoft YaHei;
      font-weight: 400;
      line-height: 0.21rem;
      color: rgba(255, 255, 255, 0.8);
      opacity: 1;
    }
    .misstion-w {
      width: 0.16rem;
      height: 0.16rem;
    }
    .set-up {
      width: 50%;
      height: 100%;
      display: flex;
      align-items: center;
      font-size: 0.15rem;
      position: relative;
      color: rgba(255, 255, 255, 0.6);
      font-family: Microsoft YaHei;
      font-weight: 300;
      text-align: center;
      justify-content: center;
      &.active::after {
        content: "";
        position: absolute;
        bottom: 0;
        width: 80%;
        height: 0.02rem;
        @include backgroundColor("mainColor");
      }
      &.active {
        color: rgba(119, 187, 182, 0.8);
      }
    }
    /deep/.el-textarea {
      height: 0.32rem;
      .el-textarea__inner {
        font-family: Microsoft YaHei;
        text-align: left;
        color: #fff;
        font-size: 0.14rem;
        height: 0.32rem;
        border-radius: 0px;
        border: none;
        line-height: normal;
        background: none;
        @include borderColor("op6MainColor");
      }
    }
  }
  .btn-container {
    height: 0.64rem;
    position: absolute;
    // margin: 0.16rem;
    // width: calc(100% - 0.32rem);
    width: 100%;
    background: rgba(5, 29, 40, 1);
    // background: #fff;
  }
  .save-btn {
    position: absolute;
    bottom: 0;
    margin: 0.16rem;
    height: 0.32rem;
    width: calc(100% - 0.32rem);
    cursor: pointer;
    display: flex;
    @include borderSolid(1px, "op2MainColor");
    opacity: 1;
    align-items: center;
    @include backgroundColor("mainColor");
    border-radius: 2px;
    
    box-sizing: border-box;
    justify-content: center;
    z-index: 9999;
    
    span {
      text-align: center;
      font-family: Microsoft YaHei;
      font-weight: 400;
      font-size: .15rem;
      color: rgba(5,29,40,1);
    }
  }
  .save-btn:hover {
    @include backgroundColor("op8MainColor")
  }
  .upload-btn {
    margin: 0.16rem;
    height: 0.32rem;
    cursor: pointer;
    display: flex;
    @include borderSolid(1px, "op2MainColor");
    opacity: 1;
    align-items: center;
    @include backgroundColor("mainColor");
    border-radius: 2px;
    
    box-sizing: border-box;
    justify-content: center;
    position: relative;
    
    span {
      text-align: center;
      font-family: Microsoft YaHei;
      font-weight: 400;
      font-size: .15rem;
      color: rgba(5,29,40,1);
    }
  }
  .upload-btn:hover {
    @include backgroundColor("op8MainColor")
  }
}
//航线上传弹框
/deep/.importModel {
  margin-top: 30vh !important;
  .el-dialog__header {
    padding: 0.1rem 0.2rem 0.1rem;
  }
  .el-dialog__body {
    padding: 0.3rem 0.2rem;
    color: #606266;
    font-size: 0.14rem;
    word-break: break-all;
  }
  .el-dialog__footer {
    padding: 0.1rem 0.2rem 0.2rem;
    text-align: right;
    box-sizing: border-box;
  }
  .el-button {
    font-size: 0.14rem;
    line-height: 0.1rem;
    background: none;
    margin-right: 0.1rem;
    @include borderSolid(1px, "op2MainColor");
  }
  span {
    @include fontColor("op8MainColor");
  }
  .model-title {
    display: flex;
    align-items: center;
    font-size: 0.16rem;
    font-weight: 300;
    line-height: 0.2rem;
    // color: rgba(255,255,255,1);
    img {
      margin-right: 0.1rem;
      width: 0.2rem;
    }
    .icon{
      @include fontColor("mainColor");
    }
  }
  .stopTop {
    display: flex;
    align-items: center;
    margin-left: 0.3rem;
    margin-bottom: 0.1rem;
    img {
      margin-right: 0.1rem;
      width: 0.2rem;
    }
    span {
      color: rgba(255, 255, 255, 1);
    }
  }
  .stopcenter {
    margin-left: 0.6rem;
    span {
      color: rgba(255, 255, 255, 0.6);
    }
  }
  .el-upload-list__item:hover {
    @include backgroundColor("op1MainColor")
  }
  .el-upload-list__item-name {
    @include fontColor("op8MainColor");
  }
}
//进度条
.set-progress {
  margin-bottom: .16rem;
  /deep/.el-slider {
    width: 1.44rem;
    display: flex;
    
    align-items: center;
    .el-slider__runway{
      height: 4px;
      margin: 0 0;
    }
    .el-slider__button{
      width:.14rem;
      height:.14rem;
      background:rgba(255,255,255,1);
      @include borderSolid(1px, "mainColor");
      border-radius:50%;
      opacity:1;
    }
    .el-slider__bar{
      height: 4px;
      @include backgroundColor("mainColor");
      opacity:1;
    }
    .el-slider__button-wrapper{
      width: .14rem;
      height: .14rem;
      top: -6px;
    }
  }
  .pro-txt{
    margin-bottom: .1rem;
    font-size: 0.15rem;
    font-family: Microsoft YaHei;
    font-weight: 300;
    line-height: 20px;
    color: rgba(255, 255, 255, 1);
    .pro-txt-value {
      float: right;
    }
  }
  .pro-input {
    width: 0.48rem;
    margin-right: .1rem;
    text-align: center;
      @include borderSolid(1px, "op2MainColor");
      background: transparent;
      @include fontColor("mainColor");
      border-radius: 2px;
  }
  .pro-div {
    display: flex;
    align-items: center;
    justify-content: space-between;
    .pro-btn{
      cursor: pointer;
      width: .2rem;
      height: .2rem;
      @include backgroundColor("op2MainColor");
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 2px;
      font-size: 0.16rem;
      span{
        font-weight: 400;
          text-align: center;
          @include fontColor("mainColor");
      }
    }
  }
  
}
//选择器
/deep/.set-select {
  position: absolute;
  z-index: 1001;
  border-radius: 2px;
  background: rgba(5, 29, 40, 1);
  @include borderSolid(1px, "op2MainColor");
  box-shadow: 0 2px 12px 0 rgba(0,0,0,.1);
  box-sizing: border-box;
  margin-top: 0.1rem;
  margin-left: -0.025rem;
  .el-select-dropdown__item {
    color: rgba(255, 255, 255, 0.6);
    &.hover {
      background: none;
    }
    &.selected {
      @include fontColor("op8MainColor");
    }
  }
  .el-select-dropdown__item:hover {
    @include backgroundColor("op1MainColor");
  }
  .popper__arrow {
    display: none;
  }
}
//航线设置
/deep/ .el-select .el-input .el-select__caret {
  cursor: pointer;
  @include fontColor("mainColor");
}
.set-line {
  // @include borderSolidBottom(1px, "op2MainColor");
  // height: 5.2rem;
  padding: 0.16rem;
  overflow: auto;
  box-sizing: border-box;
  .set-input {
    margin-bottom: 0.16rem;
    span {
      font-size: 0.15rem;
      font-family: Microsoft YaHei;
      font-weight: 300;
      line-height: 20px;
      color: rgba(255, 255, 255, 1);
    }
    .plane-name {
      margin-top: 0.05rem;
      height: 0.32rem;
      display: flex;
      background: rgba(0, 198, 255, 0.1);
      @include borderSolid(1px, "op2MainColor");
      align-items: center;
      padding-left: 0.1rem;
      border-radius: 2px;
      span {
        font-size: 0.15rem;
        font-family: Microsoft YaHei;
        font-weight: 300;
        @include fontColor("mainColor");
      }
    }
    /deep/.el-select {
      @include borderSolid(1px, "op2MainColor");
      width: 99%;
      border-radius: 2px;
      margin-top: .05rem;
      height: 0.32rem;
      background: transparent;
      .el-input__icon {
        line-height: normal;
      }
      /deep/.el-input__inner {
        padding-left: 0.1rem;
        text-align: left;
        font-size: 0.15rem;
        height: 0.32rem;
        border-radius: 0px;
        @include fontColor("mainColor");
        border: none;
        background: transparent;
        line-height: normal;
        @include borderColor("op6MainColor");
      }
      input::-webkit-input-placeholder {
        /* WebKit browsers 适配谷歌 */
        @include fontColor("op6MainColor");
      }
    }
    .btn-box {
      cursor: pointer;
      margin-top: .16rem;
      height: 0.32rem;
      display: flex;
      @include borderSolid(1px, "op2MainColor");
      opacity: 1;
      align-items: center;
      padding-left: 0.1rem;
      border-radius: 2px;
      justify-content: center;
      position: relative;
      
      span{
        text-align: center;
        font-family:Microsoft YaHei;
        font-weight:300;
        @include fontColor("mainColor");
      }
      ::after{
        content: '';
        position: absolute;
        width: .25rem;
        height: .25rem;
        right: .1rem;
        top: 50%;
        background: url("./images/right.png") no-repeat center;
        background-size: 100% 100%;
        transform: translate(-0%,-50%);
      }
    }
  }
  
}
.misstion-info {
  // display: flex;
  overflow: hidden;
  .nest-info-item {
    float: left;
    width: 1.2rem;
    height: 0.5rem;
    padding: 0.16rem 0rem 0rem 0.32rem;
    .info {
      font-size: 0.18rem;
      color: #fff;
      margin-bottom: 0.04rem;
    }
    .title {
      margin-bottom: 0.05rem;
      font-size: 0.14rem;
      color: rgba(255, 255, 255, 0.6);
    }
  }
}
/deep/.el-input__inner {
  text-align: left;
  color: #fff;
  font-size: 0.15rem;
  height: 0.4rem;
  border-radius: 0px;
  border: none;
  line-height: normal;
  background: none;
  @include borderColor("op6MainColor");
}
/deep/.el-input__inner:focus {
  color: #fff;
  // @include borderColor("op6MainColor");
  // @include borderSolid(1px, "op2MainColor");
}
.fade-enter-active {
  transition: opacity 0.5s;
}
.fade-leave-active {
  transition: opacity 0.2s;
}
.fade-enter, .fade-leave-to /* .fade-leave-active below version 2.1.8 */ {
  opacity: 0;
}
.fades-enter-active {
  transition: opacity 0.5s;
}
.fades-leave-active {
  transition: opacity 0.2s;
}
.fades-enter, .fades-leave-to /* .fade-leave-active below version 2.1.8 */ {
  opacity: 0;
}
</style>
