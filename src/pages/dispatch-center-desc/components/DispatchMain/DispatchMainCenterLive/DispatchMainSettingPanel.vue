<template>
  <div
    class="setting_panel"
    :class="{'setting_panel_bg':settingShow}"
  >
    <div
      class="setting_panel_icon"
      @click="handleSettingShow"
    >
      <img
        class="bg_icon"
        :class="{'bg_icon_rotate':settingShow}"
        src="../../../image/setting_panel_bg.png"
        alt=""
      >
      <img
        class="icon"
        :src="
          require(`../../../image/${$store.state.themes}/setting_panel.svg`)
        "
        alt=""
      />
    </div>
    <transition name="el-fade-in-linear">
      <div
        class="setting_panel_content"
        v-show="settingShow"
      >
        <div class="setting_panel_type">
          <div
            v-for="(item, index) in opeartedList"
            class="type_title"
            :class="{ active_type_title: activeType == item.text }"
            :key="index"
            @click="changeSettingType(item)"
          >
            <div class="title">{{ item.text }}</div>
            <div
              class="title_ornament"
              v-if="index != opeartedList.length - 1"
            >
              <div class="left"></div>
              <div class="right"></div>
            </div>
          </div>
        </div>
        <div
          class="setting_panel_twig"
          :style="{ height: 0.48 * (activeControlList.length - 1) + 'rem' }"
        >
          <div class="point_box">
            <div
              class="point"
              v-for="index of activeControlList.length"
              :key="index"
            ></div>
          </div>
        </div>
        <div class="setting_panel_control">
          <div
            class="control_list"
            v-for="(item, index) in activeControlList"
            :key="index"
          >

            <div
              class="control_btn"
              @mouseover="flowLightShow($event)"
              @mouseout="flowLightHidden($event)"
              v-for="(citem, cindex) in item"
              v-show="citem.key === '一键起飞' ? $isAuth('一键起飞') : true"
              :key="cindex"
              @click="handleNestPanelControl(citem)"
            >
              {{ citem.key }}
              <span></span>
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      </div>
    </transition>
    <el-dialog
      title="网络状态"
      width="30%"
      :modal="false"
      :visible.sync="dialogVisible"
      :append-to-body="true"
      :close-on-click-modal="false"
    >
      <div
        style="color:#fff"
        v-for="(val, key) in networkCheckInfo"
        :key="key"
      >{{ getNetworkKeyMap(key) }} : {{ val }}</div>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <!-- <el-button @click="dialogVisible = false">取 消</el-button> -->
        <el-button
          type="primary"
          @click="dialogVisible = false"
        >确 定</el-button>
      </span>
    </el-dialog>
    <el-dialog
      width="30%"
      custom-class="importModel"
      :visible.sync="isShowBackLandPoint"
      :modal="false"
      :append-to-body="true"
      :close-on-click-modal="false"
    >
      <span
        class="model-title"
        slot="title"
      >前往备降点</span>
      <div class="land_content">
        <div
          class="land_item"
          v-for="item in backLandPointList"
          :key="item.id"
          :class="currentBackLandPoint.id === item.id ? 'active' : ''"
          @click="chooseBackLandPoint(item)"
        >
          <div class="land_left">
            <span class="name">{{item.name}}</span>
            <div class="detail">
              <span class="detail_item">经度：{{item.backLandPointLng}}</span>
              <span class="detail_item">纬度：{{item.backLandPointLat}}</span>
              <span class="detail_item">高度：{{item.gotoBackLandPointAlt}}</span>
            </div>
          </div>
          <span class="land_right">距离22m</span>
        </div>
        <span class="name">高度</span>
        <div class="input_wrap">
          <el-input
            class="input"
            placeholder="请输入内容"
            v-model="gotoBackLandPointAlt"
          />
          <span class="append">m</span>
        </div>
      </div>
      <span
        slot="footer"
        class="dialog-footer"
      >
        <el-button @click="cancelSetPoint">取 消</el-button>
        <el-button
          type="primary"
          class="submit"
          @click="goToBackLandPoint"
        >确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import {
  liveOpeartedMap,
  liveOpeartedMapP4R,
  liveOpeartedMapMINI,
  liveOpeartedMapMINIV2,
  liveOpeartedMapSimple
} from "../../../unit/map";

const nestOpearted = new Map()
  .set("0", liveOpeartedMapP4R)
  .set("1", liveOpeartedMapMINI)
  .set("2", liveOpeartedMap)
  .set("3", liveOpeartedMapSimple)
  .set("5", liveOpeartedMapMINIV2)
  .set("10086", liveOpeartedMap)
  .set("100", liveOpeartedMap);

export default {
  props: {
    nestId: {
      tepe: Number,
      required: true
    },
    simpleNestDroneType: {
      type: String,
      default: "0"
    }
  },
  data() {
    return {
      opeartedList: [],
      activeType: "",
      activeControlList: [],
      rollTimer: null,
      settingShow: false,
      isShowMainOperate: false,
      dialogVisible: false,
      networkCheckInfo: null,
      isShowBackLandPoint: false, // 备降点弹窗
      currentBackLandPoint: {}, // 选中的备降点
      backLandPointList: [], // 备降点列表
      gotoBackLandPointAlt: "" // 高度
    };
  },
  watch: {
    simpleNestDroneType() {
      if (this.$route.query.type == 3 && this.simpleNestDroneType == 3) {
        this.opeartedList.forEach(item => {
          if (item.text == "系统功能") {
            item.control.pop();
          }
        });
        this.$forceUpdate();
      }
    }
  },
  mounted() {
    console.log(this.$isAuth("一键起飞"), "一键起飞");
    this.opeartedList = this.deepClone(
      nestOpearted.get(String(this.$route.query.type))
    );
    this.activeType = this.opeartedList[0].text;
    this.activeControlList = this.opeartedList[0].control;
  },
  methods: {
    flowLightShow(e) {
      e.currentTarget.className = "control_btn flow_light";
    },
    flowLightHidden(e) {
      e.currentTarget.className = "control_btn";
    },
    changeSettingType(type) {
      this.activeType = type.text;
      this.activeControlList = type.control;
    },
    handleSettingShow() {
      this.settingShow = !this.settingShow;
      // if(this.settingShow){
      //   this.roll(10);
      // }else{
      //   clearInterval(this.rollTimer)
      // }
    },
    deepClone(obj) {
      let result = typeof obj.splice === "function" ? [] : {};
      if (obj && typeof obj === "object") {
        for (let key in obj) {
          if (obj[key] && typeof obj[key] === "object") {
            result[key] = this.deepClone(obj[key]);
          } else {
            result[key] = obj[key];
          }
        }
        return result;
      }
      return obj;
    },
    getNetworkKeyMap(key) {
      const nameMap = {
        host: "Ping 操作目标主机",
        receivedPackage: "Ping操作回包数",
        packageSize: "Ping操作包大小",
        timeSpent: "Ping操作总耗时",
        transmittedPackage: "Ping操作发包数",
        avgSpeed: "平均下载网速",
        avgTTL: "平均TTL",
        maxTTL: "最大TTL",
        minTTL: "最小TTL",
        lossPercent: "Ping操作丢包率"
      };
      return nameMap[key];
    },
    handelShowMainOperate() {
      this.isShowMainOperate = !this.isShowMainOperate;
    },
    handleNestPanelControl({ key: text = "", val: url, type }) {
      if (text === "前往备降点") {
        this.$get(`/backLandFun/list/${this.nestId}`)
          .then(res => {
            if (res.code === 20000) {
              this.backLandPointList = res.param.backLandFunEntities || [];
              this.isShowBackLandPoint = true;
            } else {
              this.$message({
                type: "warning",
                message: res.msg
              });
              this.backLandPointList = [];
            }
          })
          .catch(e => {
            this.backLandPointList = [];
            this.$message.error("获取备降点列表失败！");
          });
      } else if (text === "一键起飞") {
        this.$emit("handle-one-key-fly");
      } else {
        this.$confirm(`此操作将执行${text}指令，是否继续`, "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
          .then(async () => {
            if (text === "任务重发") {
              return this.$emit("handle-re-start-mission");
            }

            if (text === "网络状态检测") {
              const nestId = this.nestId;
              const { code, param, msg } = await this.$post(`${url}`, {
                nestId,
                speed: true
              });
              if (code !== 20000) {
                return this.$message.error(msg);
              }
              this.dialogVisible = true;
              this.networkCheckInfo = param.netState;
              return;
            }
            if (text === "任务重发") {
              return this.$emit("handle-re-start-mission");
            }

            if (text === "切换手动") {
              return this.$emit("handle-manual-drone-task");
            }

            if (type === "aircraft") {
              const nestId = this.nestId;
              const { code, msg } = await this.$post(`${url}/${nestId}`);

              if (code !== 20000) {
                return this.$message.error(msg);
              }

              return this.$message.success(msg);
            }
            if (url == "/aircraft/g900/switch/live/source") {
              const { code, msg } = await this.$post(`${url}`, {
                nestId: this.nestId,
                source: text == "左云台图传" ? 0 : text == "右云台图传" ? 1 : 2
              });
              if (code !== 20000) {
                return this.$message.error(msg);
              }
              return this.$message.success(msg);
            }

            const { code, msg } = await this.$post(`${url}/${this.nestId}`);
            if (code !== 20000) {
              return this.$message.error(msg);
            }

            this.$message.success(`${text}指令发送成功`);
          })
          .catch(e => {
            console.log(e);
            if (e !== "cancel") {
              this.$message.info(`指令执行失败!`);
            }
          });
      }
    },
    // 选择备降点
    chooseBackLandPoint(item) {
      if (this.currentBackLandPoint.id !== item.id) {
        this.currentBackLandPoint = item;
        this.gotoBackLandPointAlt = item.gotoBackLandPointAlt;
      }
    },
    // 取消设备备降点
    cancelSetPoint() {
      this.currentBackLandPoint = {};
      this.backLandPointList = [];
      this.isShowBackLandPoint = false;
    },
    // 前往备降点
    goToBackLandPoint() {
      this.$confirm(`此操作将前往所选中的备降点，是否继续`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(async () => {
        this.$post("/nest/immediately/goto/design/back/land/point", {
          ...this.currentBackLandPoint,
          gotoBackLandPointAlt: this.gotoBackLandPointAlt,
          nestId: this.nestId
        })
          .then(res => {
            if (res.code === 20000) {
              this.$message({
                type: "success",
                message: "操作成功"
              });
              this.isShowBackLandPoint = false;
            } else {
              this.$message({
                type: "warning",
                message: res.msg
              });
            }
          })
          .catch(e => {
            this.$message.error("操作失败！");
          });
      });
    },
    roll(t) {
      var setting_panel_twig = document.getElementsByClassName(
        "setting_panel_twig"
      )[0];
      var point_box = document.getElementsByClassName("point_box")[0];
      this.rollTimer = setInterval(() => {
        if (point_box.offsetHeight / 3 - setting_panel_twig.scrollTop <= 28) {
          setting_panel_twig.scrollTop = 0;
        } else {
          setting_panel_twig.scrollTop++;
        }
      }, t);
    }
  },
  destroyed() {
    clearInterval(this.rollTimer);
  }
};
</script>

<style lang="scss" scoped>
.setting_panel {
  display: flex;
  align-items: center;
  position: absolute;
  height: 100%;
  left: 0rem;
  user-select: none;
  z-index: 2;
  .setting_panel_content {
    display: flex;
    align-items: center;
  }
  .setting_panel_icon {
    position: relative;
    width: 0.74rem;
    height: 0.74rem;
    margin-right: 0.08rem;
    margin-left: 0.08rem;
    cursor: pointer;
    img {
      position: absolute;
    }
    .bg_icon {
      width: 100%;
      height: 100%;
      transition: all 0.5s;
    }
    .bg_icon_rotate {
      transform: rotate(180deg);
    }
    .icon {
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 0.2rem;
      height: 0.2rem;
    }
  }
  .setting_panel_type {
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 0.16rem;
    color: #fff;
    .type_title {
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;
      width: 0.98rem;
      height: 0.32rem;
      margin: 0.16rem 0;
      background-image: url("../../../image/setting_tittle.png");
      background-size: 100% 100%;
      cursor: pointer;
      .title {
        margin-top: -0.02rem;
      }
      .title_ornament {
        position: absolute;
        bottom: -0.16rem;
        left: 50%;
        transform: translateX(-50%);
        width: 0.12rem;
        height: 0.02rem;
        @include backgroundColor("op2MainColor");
        .left,
        .right {
          position: absolute;
          left: 0;
          width: 0.02rem;
          height: 0.02rem;
          @include backgroundColor("mainColor");
        }
        .right {
          left: auto;
          right: 0;
        }
      }
    }
    .active_type_title {
      width: 1.2rem;
      background-image: url("../../../image/setting_title_active.png");
    }
  }
  .setting_panel_twig {
    width: 0.02rem;
    margin: 0 0.16rem;
    overflow: hidden;
    @include backgroundColor("op2MainColor");
    .point_box {
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      .point {
        width: 0.02rem;
        height: 0.04rem;
        @include backgroundColor("mainColor");
      }
    }
  }
  .setting_panel_control {
    font-size: 0.14rem;
    color: #fff;
    .control_list {
      display: flex;
      .control_btn {
        margin: 0.08rem 0.04rem;
        padding: 0.055rem 0.16rem;
        background-color: rgba(5, 29, 40, 0.6);
        border-radius: 0.04rem;
        border: 1px solid rgba($color: #fff, $alpha: 0.6);
        box-sizing: border-box;
        cursor: pointer;
        &:hover {
          border: 1px solid rgba($color: #fff, $alpha: 1);
        }
        &:active {
          border: 1px solid rgba($color: #fff, $alpha: 0.6);
        }
      }
    }
  }
}
.setting_panel_bg {
  background: linear-gradient(
    90deg,
    rgba(5, 29, 40, 0.8) 0%,
    rgba(5, 29, 40, 0) 100%
  );
}

.flow_light {
  position: relative;
  text-transform: uppercase;
  text-decoration: none;
  border: 1px solid transparent !important;
  overflow: hidden;
}

.flow_light span:nth-of-type(1) {
  position: absolute;
  top: 0rem;
  left: -100%;
  width: 100%;
  height: 0.03rem;
  background-image: linear-gradient(to left, aqua, transparent);
  animation: shang 2s linear infinite;
}
@keyframes shang {
  0% {
    left: -100%;
  }
  50%,
  100% {
    left: 100%;
  }
}
.flow_light span:nth-of-type(2) {
  position: absolute;
  top: -100%;
  right: 0;
  width: 0.03rem;
  height: 100%;
  background-image: linear-gradient(to top, aqua, transparent);
  animation: you 2s linear infinite;
  animation-delay: 0.45s;
}
@keyframes you {
  0% {
    top: -100%;
  }
  50%,
  100% {
    top: 100%;
  }
}
.flow_light span:nth-of-type(3) {
  position: absolute;
  right: -100%;
  bottom: 0;
  width: 100%;
  height: 0.03rem;
  background-image: linear-gradient(to right, aqua, transparent);
  animation: xia 2s linear infinite;
  animation-delay: 0.95s;
}
@keyframes xia {
  0% {
    right: -100%;
  }
  50%,
  100% {
    right: 100%;
  }
}
.flow_light span:nth-of-type(4) {
  position: absolute;
  bottom: -100%;
  left: 0;
  width: 0.03rem;
  height: 100%;
  background-image: linear-gradient(to bottom, aqua, transparent);
  animation: zuo 2s linear infinite;
  animation-delay: 1.45s;
}
@keyframes zuo {
  0% {
    bottom: -100%;
  }
  50%,
  100% {
    bottom: 100%;
  }
}

/deep/.importModel {
  margin-top: 20vh !important;
  .model-title {
    display: flex;
    align-items: center;
    font-size: 0.16rem;
    font-weight: 300;
    line-height: 0.2rem;
    color: rgba(255, 255, 255, 1);
    img {
      width: 0.2rem;
    }
    .icon {
      margin-right: 0.1rem;
      @include fontColor("op8MainColor");
      font-size: 0.16rem;
    }
  }
  .land_content {
    padding: 0.24rem;
    margin-bottom: 0.16rem;
    .land_item {
      padding: 0.12rem 0.16rem;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      border: 1px solid rgba(255, 255, 255, 0.4);
      background: rgba(255, 255, 255, 0.04);
      margin-bottom: 0.08rem;
      border-radius: 2px;
      cursor: pointer;
      .land_left {
        .name {
          color: #fff;
        }
        .detail {
          margin-top: 0.08rem;
          .detail_item {
            margin-right: 0.16rem;
            color: rgba(255, 255, 255, 0.6);
          }
        }
      }
      .land_right {
        color: #fff;
        display: flex;
        align-items: flex-end;
      }
    }
  }
  .name {
    color: #fff;
    margin-bottom: 0.08rem;
    display: block;
  }
}
.land_item {
  &.active {
    @include backgroundColor("op1MainColor");
    @include borderColor("mainColor");
  }
}
.input_wrap {
  display: flex;
  .append {
    padding: 0.1rem 0.08rem;
    @include borderSolid(1px, "op2MainColor");
    background: rgba(255, 255, 255, 0.1);
    border-left: none !important;
    color: #fff;
  }
}
</style>