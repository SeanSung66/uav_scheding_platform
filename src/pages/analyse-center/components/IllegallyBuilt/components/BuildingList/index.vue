<template>
  <div
    :class="['build-list', {'build-list-hide': hideList}]"
    v-loading="loading"
  >
    <div class="build-list-title">
      <div class="content"><span>{{title}}列表</span></div>
    </div>
    <div class="build-list-operation">
      <span
        class="build-list-operation-matchbtn"
        @click="mutilMatch"
      >匹配</span>
      <span
        class="build-list-operation-deletebtn"
        @click="mutilDel"
      >删除</span>
    </div>
    <div
      ref="potList"
      class="build-list-tree"
    >
      <el-checkbox
        :indeterminate="isIndeterminate"
        v-model="checkAll"
        @change="handleCheckAllChange"
        class="build-list-tree-checkAll"
      >
        <span class="label">全选</span>
        <span class="count">已选{{this.checkedBuilds.length}}个{{title}}</span>
      </el-checkbox>
      <el-checkbox-group
        v-model="checkedBuilds"
        @change="handleCheckedBuildsChange"
      >
        <el-checkbox
          v-for="(item, index) in buildList"
          :label="item.id"
          :key="item.id"
          :class="['build-list-tree-item', {'active': activeId === item.id}]"
        >
          <div
            class="build-list-tree-item-title"
            @click.prevent
            @click="handleClickBuildItem(item.id)"
          >
            <div>{{ item.name }}</div>
            <img
              v-if="item.photoUrl"
              src="../assets/list-img.png"
            />
          </div>
          <div
            class="build-list-tree-item-remove"
            @click.prevent
            @click.stop="handleRemoveBuildItem(item, index)"
          >
            <img :src="require(`../assets/${$store.state.themes}/close.svg`)" />
          </div>
        </el-checkbox>
      </el-checkbox-group>
    </div>
    <div class="build-list-title">{{title}}信息</div>
    <div class="build-list-detail">
      <el-form
        ref="potForm"
        label-position="top"
        label-width="80px"
        :model="buildDetail"
        :rules="rules"
      >
        <el-form-item
          label="名称"
          prop="name"
        >
          <el-input
            v-model="buildDetail.name"
            @change="changePot"
          ></el-input>
        </el-form-item>
        <el-form-item
          label="面积"
          prop="area"
        >
          <el-input
            v-model="buildDetail.area"
            @change="changePot"
          >
            <template slot="append">
              <div>平方米</div>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="buildDetail.note"
            @change="changePot"
            type="textarea"
            :rows="2"
          >
          </el-input>
        </el-form-item>
      </el-form>
    </div>
    <div class="build-list-bottom">
      <div
        class="build-list-bottom-btn"
        @click="handleOnSaveBuild"
      >
        保存
      </div>
      <div
        class="build-list-bottom-exit"
        @click="handleOnReport"
      >
        导出报告
      </div>
    </div>
    <div
      class="build-list-switch"
      :class="[{'build-list-switch-hide': hideList}]"
      @click="handleOnClickSwitch"
    >
      <img
        class="icon-btn"
        src="../assets/double-left.svg"
        style="width:100%"
      />
    </div>
    <el-dialog
      :visible.sync="showMatch"
      :close-on-click-modal="false"
      :width="'6.4rem'"
      :title="'批量匹配'"
      :modal="false"
    >
      <div class="content">
        <div class="img">
          <img
            src="../assets/outer.png"
            :class="['progress', prog!==100?'rotate':'']"
          />
          <img
            src="../assets/inner.png"
            class="inner-progress"
          />
          <!-- <div class="progress">
                <div class="inner-progress"> -->
          <div class="inner-txt">{{prog}}%
            <div class="txt-small">{{prog!==100?"照片匹配中":"匹配完成"}}</div>
          </div>
          <!-- </div>
              </div> -->
          <div class="time">{{timeUsedStr}}</div>
        </div>
        <div>
          <div class="pot-info">
            <span>照片列表</span>
            <span>匹配成功 {{`${matchList.filter(item=>item==="匹配成功").length} / ${checkedBuilds.length}`}}</span>
          </div>
          <div
            class="m-list"
            ref="mlist"
          >
            <div
              v-for="(item, index) in buildList"
              :key="item.id"
              class="item"
              v-show="checkedBuilds.indexOf(item.id) !== -1"
            >
              <div>{{item.name}}</div>
              <div :style="matchList[index]==='匹配成功'?'color: #1AC120':''">{{matchList[index] || "未匹配"}}</div>
            </div>
          </div>
        </div>
      </div>
      <div
        slot="footer"
        class="dialog-footer"
      >
        <el-button
          type="primary"
          size="small"
          @click="showMatch = false"
        >确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { mapGetters, mapMutations } from "vuex";

export default {
  name: "analysis-build-list",
  data() {
    return {
      hideList: false,
      active: -1,
      activeId: -1,
      showErrorUploadFileMsg: "",
      fileList: [],
      buildDetail: {
        name: "",
        area: "",
        note: ""
      },
      rules: {
        name: [
          {
            required: true,
            validator: this.nameValidator,
            trigger: "blur"
          }
        ],
        area: [
          {
            type: "number",
            validator: this.areaValidator,
            trigger: "blur",
            message: "面积必须为数字值"
          }
        ]
      },
      toList: false,
      loading: false,
      showMatch: false,
      matchList: [],
      prog: 0,
      timeUsed: 0,
      isIndeterminate: true,
      checkAll: false,
      checkedBuilds: []
    };
  },
  props: {
    selectedBuild: Number,
    matchInfo: Object,
    title: String,
    typeId: Number
  },
  mounted() {
    this.uploadFormData = new FormData();
    this.mutilMod = [];
    if (this.typeId !== 24) {
      this.getPointList();
    }
  },
  computed: {
    ...mapGetters(["buildList", "buildEdit", "latestDate"]),
    pcFileID() {
      console.log(this.latestDate[0].split(","), this.matchInfo.problemSource, 'pcFileID');
      return {
        beforeFileId:
          this.matchInfo.problemSource === 24
            ? 0
            : this.latestDate[0].split(",")[0],
        afterFileId:
          this.matchInfo.problemSource === 24
            ? this.latestDate[0].split(",")[0]
            : this.latestDate[1].split(",")[0],
        beforeTime: this.latestDate[0].split(",")[2],
        latestTime: this.latestDate[1].split(",")[2],
      };
    },
    timeUsedStr() {
      if (this.timeUsed < 60) {
        return `00:00:${
          this.timeUsed < 10 ? "0" + this.timeUsed : this.timeUsed
        }`;
      } else if (this.timeUsed < 3600) {
        return `00${parseInt(this.timeUsed / 60)}:${this.timeUsed % 60}`;
      } else {
        return `${parseInt(this.timeUsed / 3600)}:${parseInt(
          (this.timeUsed % 3600) / 60
        )}:${(this.timeUsed % 3600) % 60}`;
      }
    },
    getLatestData() {
      return this.latestDate;
    }
  },
  watch: {
    getLatestData: {
      handler(val, pre) {
        if (!pre || (val[0] !== pre[0] && this.typeId === 24)) {
          this.$emit("toggleRectEarth", null, "removeAll");
          this.setBuildList([]);
          this.getPointList();
        }
      },
      immediate: true
    },
    active: function(val) {
      const cur = this.buildList[val];
      if (cur !== undefined) {
        this.buildDetail.name = cur.name;
        this.buildDetail.area = cur.area;
        this.buildDetail.note = cur.note;
      }
    },
    showMatch: function(val) {
      if (val) {
        // 开始分析
        if (this.prog !== 0) {
          this.$message.success("继续上次匹配");
          return;
        }
        this.photoMacthAll(0);
      } else {
        if (this.prog === 100) {
          this.prog = 0;
          this.matchList = [];
        }
      }
    }
  },
  beforeDestroy() {
    if (!this.toList) {
      // 非进入列表界面，直接删除点,清空全局点列表
      this.$emit("toggleRectEarth", null, "removeAll");
      this.setBuildList([]);
    }
  },
  methods: {
    // 列表-全选
    handleCheckAllChange(val) {
      this.checkedBuilds = val
        ? this.buildList.map(item => {
            return item.id;
          })
        : [];
      this.isIndeterminate = false;
    },
    // 列表-勾选
    handleCheckedBuildsChange(value) {
      let checkedCount = value.length;
      this.checkAll = checkedCount === this.buildList.length;
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < this.buildList.length;
    },
    handleOnClickSwitch() {
      //
      this.hideList = !this.hideList;
    },
    async handleClickBuildItem(id, fly = true) {
      // console.log("outer event:", id, this.buildList);
      const item = this.buildList.filter(item => item.id === id)[0];
      if (!item) {
        return;
      }
      this.activeId = id;
      this.active = this.buildList.indexOf(item);
      this.buildDetail.name = item.name;
      this.buildDetail.area = item.area; // === 0 ? "暂无" : item.area;
      this.buildDetail.note = item.note;
      if (fly) {
        this.$emit("toggleRectEarth", item.id, "flyTo");
      } else {
        // 非点击定位，将列表定位到选中的点
        this.$nextTick(() => {
          this.$refs.potList.scrollTop = this.active * 24;
        });
      }
    },
    async handleRemoveBuildItem(item, idx) {
      this.loading = true;
      try {
        const { code, msg } = await this.$post("illegalPoint/delete", [
          item.id
        ]);
        if (code === 20000) {
          this.$message.success("删除成功");
          this.buildList.splice(idx, 1);
          if (idx === this.active) {
            this.emptyBuildDetail();
          }
          this.$emit("toggleRectEarth", item.id, "remove");
        } else {
          this.$message.error(msg);
        }
        this.loading = false;
      } catch (e) {
        this.loading = false;
        this.$message.error(e);
      }
    },
    handleUploadRemove(file, fileList) {
      this.fileList = [];
      this.uploadFormData.delete("file");
    },
    handleOnSaveBuild() {
      if (this.active < 0) {
        this.$message.warning(`请选择${this.title}`);
        return;
      }
      this.$refs.potForm.validate(valid => {
      console.log(valid, 'valid')
        if (valid) {
          this.submitSave();
        } else {
          return false;
        }
      });
      // this.submitSave();
    },
    handleOnExitBuildEdit() {
      //
      this.toList = false;
      this.setBuildEdit(false);
    },
    async submitSave() {
      if (this.mutilMod.length === 0) {
        return this.$message.warning('无修改内容提交！')
      } else {
        // 提交批量修改
        // console.log("modlist:", this.mutilMod);
        // return;
        this.loading = true;
        try {
          const { code, msg } = await this.$post(
            "illegalPoint/save/illegal/point",
            this.mutilMod,
            {
              "Content-type": "application/json"
            }
          );
          if (code === 20000) {
            this.$message.success("修改成功！");
            this.mutilMod = [];
          } else {
            this.$message.error(msg);
          }
          // 重新刷新列表，并清空地图图标，重画
          this.$emit("updateBuildList");
          this.handleClickBuildItem(
            this.buildList[this.buildList.length - 1].id,
            false
          );
          this.loading = false;
        } catch (e) {
          this.loading = false;
          this.$message.error(e);
        }
      }
    },
    emptyBuildDetail(flag = true) {
      if (flag) {
        this.active = -1;
        this.activeId = -1;
      }
      this.buildDetail = {
        name: "",
        area: "",
        note: ""
      };
      this.handleUploadRemove();
    },
    nameValidator(rule, value, callback) {
      if (!value) {
        callback(new Error("请输入名称"));
      } else if (value.includes("#")) {
        callback(new Error("请勿输入’#‘特殊字符"));
      } else {
        callback();
      }
    },
    areaValidator(rule, value, callback) {
      const val = Number(value);
      if (isNaN(val)) {
        callback(new Error("请输入数字"));
      } else {
        callback();
      }
    },
    async photoMatch() {
      // // 5米经度的差值为 delatLng = 5 / 111194.926644558737
      // console.log(5 / 111194.926644558737);
      // // 5米维度差值为 (lat=23.3456) deltaLat = 5 / (111194.926644 * Math.cos(lat/180*Math.PI))
      // console.log(5 / (111194.926644 * Math.cos(23.3456/180*Math.PI)));
      const item = this.buildList[this.active];
      console.log(item);
      if (item) {
        const fd = {
          latitude: item.latitude,
          longitude: item.longitude,
          range: 50,
          id: item.id,
          tagId: this.matchInfo.tagId,
          dataType: this.matchInfo.dataType,
          problemSource: this.matchInfo.problemSource
        };
        this.loading = true;
        try {
          const { code, msg, param } = await this.$get(
            "/illegalPoint/autoMatchPhoto",
            fd
          );
          this.loading = false;
          if (code === 20000) {
            const { photoUrl } = param;
            // console.log("photoUrl: ", photoUrl);
            if (photoUrl) {
              this.$message.success("已匹配到照片，已自动保存");
              item.photoUrl = photoUrl;
            } else {
              this.$message.warning("未匹配到照片");
            }
          } else {
            this.$message.error(msg);
          }
        } catch (e) {
          this.$message.error(e);
          this.loading = false;
        }
        // console.log(item);
      } else {
        this.$message.warning(`请先保存${this.title}`);
      }
    },
    // 请求列表
    async getPointList() {
      try {
        const { code, param, msg } = await this.$get(
          "/illegalPoint/illegal/point/list",
          {
            ...this.pcFileID,
            source: this.matchInfo.dataType,
            problemSource: this.matchInfo.problemSource
          }
        );
        if (code === 20000) {
          // console.log("param: ", param);
          const { list } = param;
          const build = [];
          list.map(item => {
            const res = {};
            if (item.longitude !== null && item.latitude !== null) {
              for (let key in item) {
                res[key] = item[key];
              }
              build.push(res);
            }
            return item;
          });
          this.setBuildList(build);
          this.$emit("toggleRectEarth", list);
        } else {
          this.$message.error(msg);
        }
      } catch (e) {
        this.$message.error(e);
      }
    },
    async handleOnReport() {
      try {
        window.location.href = `${this.baseUrl}illegalPoint/export/illegal/point?beforeFileId=${this.pcFileID["beforeFileId"]}&afterFileId=${this.pcFileID["afterFileId"]}`;
      } catch (e) {
        this.$message.error(e);
      }
    },
    // 手动标记模式下，点击地图新增加一个点
    async saveOnePoint(paramObj, id) {
      if (this.loading) {
        return;
      }
      this.loading = true;
      let data = {
        ...paramObj,
        ...this.pcFileID,
        source: this.matchInfo.dataType,
        problemSource: this.matchInfo.problemSource
      };
      try {
        const { code, param, msg } = await this.$post(
          "illegalPoint/update/illegal/point",
          data
        );
        if (code === 20000) {
          // 更新列表上点的id
          const record = this.buildList.filter(item => item.id === id)[0];
          record.id = param.id;
          record.photoUrl = param.photoUrl;

          // 更新地图上新增点的id
          this.$emit("updatePotId", id, param.id);
          this.handleClickBuildItem(param.id, false);
        } else {
          this.$message.error(msg);
        }
        // 重新刷新列表，并清空地图图标，重画
        // this.$emit("updateBuildList");
        this.loading = false;
      } catch (e) {
        this.loading = false;
        this.$message.error(e);
      }
    },
    changePot() {
      // console.log("changePot:", e, this.buildDetail);
      const cur = this.buildList[this.active];
      console.log(this.buildList, this.active);
      if (cur) {
        // 将改动保存到this.mutilMod
        let flag = this.mutilMod.filter(item => item.id === cur.id)[0];
        let rec = flag ? flag : {};
        Object.keys(this.buildDetail).forEach(key => {
          if (this.buildDetail[key] !== cur[key]) {
            cur[key] = this.buildDetail[key];
            rec[key] = this.buildDetail[key];
          }
        });
        if (!flag) {
          rec.id = cur.id;
          rec.source = this.matchInfo.dataType;
          rec.problemSource = this.matchInfo.problemSource;
          this.mutilMod.push(rec);
        }
      }
    },
    mutilMatch() {
      //
      if (!this.checkedBuilds.length) {
        this.$message.warning(`请先勾选要匹配的${this.title}`, 2000);
        return;
      }
      this.showMatch = true;
    },
    async mutilDel() {
      this.loading = true;
      try {
        const { code, msg } = await this.$post(
          "illegalPoint/delete",
          this.checkedBuilds
        );
        if (code === 20000) {
          this.$message.success("删除成功");
          if (this.checkedBuilds.indexOf(this.activeId) !== -1) {
            this.emptyBuildDetail();
          }
          this.checkedBuilds.forEach(item => {
            this.$emit("toggleRectEarth", item, "remove");
            this.buildList.forEach((build, idx) => {
              if (build.id == item) {
                this.buildList.splice(idx, 1);
              }
            });
          });
          this.checkedBuilds = [];
        } else {
          this.$message.error(msg);
        }
        this.loading = false;
      } catch (e) {
        this.loading = false;
        this.$message.error(e);
      }
    },
    timeClac(stop = false) {
      if (!stop) {
        this.timer = setInterval(() => {
          this.timeUsed += 1;
        }, 1000);
      } else {
        clearInterval(this.timer);
      }
    },
    async photoMacthAll(i) {
      // console.log(i);
      if (this.buildList.length === 0) {
        this.prog = 100;
        return;
      }
      if (this.buildList.length <= i) {
        // console.log(this.buildList);
        this.timeClac(true);
        return;
      }
      if (i === 0) {
        this.timeUsed = 0;
        this.timeClac();
      }
      const item = this.buildList[i];
      if (item && this.checkedBuilds.indexOf(item.id) !== -1) {
        const fd = {
          latitude: item.latitude,
          longitude: item.longitude,
          range: 50,
          id: item.id,
          tagId: this.matchInfo.tagId,
          dataType: this.matchInfo.dataType,
          problemSource: this.matchInfo.problemSource
        };
        this.$get("/illegalPoint/autoMatchPhoto", fd)
          .then(res => {
            const { code, msg, param } = res;
            if (code === 20000) {
              const { photoUrl } = param;
              if (photoUrl) {
                item.photoUrl = photoUrl;
                item.status = "匹配成功";
                this.matchList.push("匹配成功");
              } else {
                item.status = "未匹配到照片";
                this.matchList.push("未匹配到照片");
              }
            } else {
              this.$message.error(msg);
              item.status = "接口出错";
            }

            this.prog =
              i === this.checkedBuilds.length - 1
                ? 100
                : (((i + 1) * 100) / this.checkedBuilds.length).toFixed(1);
            if (i > 10) {
              this.$nextTick(() => {
                this.$refs.mlist.scrollTop = i * 24;
              });
            }
            if (i < 9) {
              this.$nextTick(() => {
                this.$refs.mlist.scrollTop = 0;
              });
            }
            this.photoMacthAll(i + 1);
          })
          .catch(err => {
            this.$message.error(err);
            item.status = "接口出错";
            this.prog =
              i === this.buildList.length - 1
                ? 100
                : (((i + 1) * 100) / this.buildList.length).toFixed(1);
            if (i > 10) {
              this.$nextTick(() => {
                this.$refs.mlist.scrollTop = i * 24;
              });
            }
            this.photoMacthAll(i + 1);
          });
      }
    },
    ...mapMutations(["setBuildList", "setBuildEdit"])
  }
};
</script>

<style lang="scss" scoped>
.build-list {
  position: absolute;
  top: 0;
  right: 0.28rem;
  width: 3.2rem;
  height: calc(100% - 0.07rem);
  background: rgba(5, 29, 40, 0.8);
  // border: 1px solid #f00;
  transition: all 0.5s;
  z-index: 99;
  /deep/.el-loading-mask {
    background-color: rgba(0, 0, 0, 0);
  }
  &-hide {
    margin-right: -3.48rem;
    // width: 0;
  }
  &-title {
    // width: 100%;
    margin-bottom: 0.13rem;
    height: 0.4rem;
    color: #fff;
    font-size: 0.14rem;
    padding: 0 0.16rem;
    line-height: 0.4rem;
    @include borderSolidBottom(1px, "op6MainColor");
    @include borderSolidTop(1px, "op6MainColor");
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    .imgMatch {
      display: flex;
      align-items: center;
      @include fontColor("mainColor");
      img {
        margin-right: 0.04rem;
        width: 0.16rem;
        height: 0.16rem;
      }
    }
  }
  &-operation {
    width: 100%;
    height: 0.4rem;
    padding: 0 0.16rem;
    margin-bottom: 0.1rem;
    display: flex;
    .btn {
      width: 0.6rem;
      height: 0.32rem;
      border-radius: 2px;
      font-size: 0.14rem;
      align-items: center;
      line-height: 0.32rem;
      text-align: center;
      cursor: pointer;
    }
    &-matchbtn {
      @extend .btn;
      margin-right: 0.08rem;
      color: #051a28;
      @include backgroundColor("mainColor");
      @include borderSolid(1px, "mainColor");
    }
    &-deletebtn {
      @extend .btn;
      color: #ef2100;
      background: transparent;
      border: 1px solid #ef2100;
    }
  }
  &-detail {
    height: calc(53% - 1.86rem);
    overflow-y: scroll;
    padding: 0 0.1rem;
    //
    /deep/ .el-form-item__label {
      height: 0.24rem;
      line-height: 0.24rem;
      color: #fff;
    }
    /deep/ .el-form-item {
      margin-bottom: 0.02rem;
    }
    /deep/ .el-input__inner {
      background-color: transparent;
      @include borderColor("op6MainColor");
      height: 0.3rem;
      color: #fff;
      border-radius: 0;
    }
    /deep/ .el-textarea__inner {
      background-color: transparent;
      @include borderColor("op6MainColor");
      color: #fff;
      border-radius: 0;
    }
    /deep/ .el-input-group__append {
      color: #fff;
      @include borderColor("op6MainColor");
      border-radius: 0;
      background-color: transparent;
    }
    /deep/ .el-form-item__error {
      right: 0;
      padding-top: 0;
      left: 75%;
    }
    .el-button--small {
      width: 2.98rem;
      background-color: transparent;
      @include borderColor("op6MainColor");
      border-radius: 0;
    }
    .btn-line {
      width: 2.98rem;
      // display: flex;
      // justify-content: space-between;
      // align-items: top;
      // .btn-line {
      //   flex: 0 1;
      //   /deep/ .el-upload-list__item {
      //     margin: 0;
      //     width: 45%;
      //   }
      // }
    }
  }
  &-tree {
    height: calc(47% - 0.4rem);
    // overflow-y: auto;
    // padding-top: .13rem;
    .active {
      @include backgroundColor("op2MainColor");
    }
    &-checkAll {
      display: flex;
      font-size: 0.14rem;
      padding-right: 0.16rem;
      padding-bottom: 0.05rem;
      .label {
        text-align: left;
        @include fontColor("mainColor");
      }
      .count {
        color: #fff;
      }
    }
    &-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 0.4rem;
      // padding: .05rem .15rem .05rem .05rem;
      padding-left: 0.05rem;
      padding-right: 0.15rem;
      color: #fff;
      cursor: pointer;
      &-title {
        // line-height: .24rem;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        // padding-left: .1rem;
        font-size: 0.14rem;
        img {
          margin-left: 0.1rem;
        }
      }
      &-remove {
        display: flex;
        align-items: center;
        cursor: pointer;
      }
    }
  }
  &-bottom {
    height: 0.64rem;
    @include borderSolidTop(1px, "op6MainColor");
    position: relative;
    &-btn,
    &-exit {
      position: absolute;
      left: 75%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 1.44rem;
      height: 0.32rem;
      @include backgroundColor("mainColor");
      opacity: 1;
      border-radius: 4px;
      text-align: center;
      line-height: 0.32rem;
      cursor: pointer;
    }
    &-exit {
      left: 25%;
      background: transparent !important;
      @include fontColor("mainColor");
      @include borderSolid(1px, "mainColor");
    }
  }
  &-switch {
    position: absolute;
    top: 50%;
    right: 100%;
    width: 0.16rem;
    height: 0.32rem;
    transform: translateY(-50%);
    cursor: pointer;
    // border: 1px #f00 solid;
    .icon-btn {
      transform: rotate(180deg);
    }
    &-hide {
      .icon-btn {
        transform: rotate(0);
      }
    }
  }
  .content {
    display: flex;
    justify-content: space-between;
    .img {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 2.4rem;
      height: 2.4rem;
      position: relative;
      .progress {
        width: 100%;
        position: absolute;
        top: 0;
        left: 0;
      }
      .rotate {
        animation: rotateImg 5s linear infinite;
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
      .inner-progress {
        position: absolute;
        width: 90%;
      }
      // .inner-progress {
      //   display: flex;
      //   align-items: center;
      //   justify-content: center;
      //   width: 2.2rem;
      //   height: 2.2rem;
      .inner-txt {
        position: absolute;
        font-size: 0.4rem;
        text-align: center;
        color: #fff;
        .txt-small {
          text-align: center;
          font-size: 0.14rem;
          color: rgba(255, 255, 255, 0.6);
        }
      }
      .time {
        position: absolute;
        bottom: -0.24rem;
        text-align: center;
        margin-top: 0.1rem;
        width: 100%;
        font-size: 0.14rem;
      }
      // }
    }

    .pot-info {
      width: 2.72rem;
      margin-bottom: 0.05rem;
      color: rgba(255, 255, 255, 0.6);
      display: flex;
      justify-content: space-between;
    }
    .m-list {
      width: 2.4rem;
      max-height: 2.4rem;
      height: 2.4rem;
      overflow-y: auto;
      border: 1px rgba(0, 225, 251, 0.2) solid;
      padding: 0.02rem 0.16rem;
      .item {
        // width: 4rem;
        color: #fff;
        height: 0.24rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        div {
          text-align: left;
        }
      }
    }
  }

  // /deep/ .el-dialog {
  //   @include borderSolid(1px, "op2MainColor");
  // }
  /deep/ .el-dialog__header {
    padding: 10px 10px 10px 20px;
    .el-dialog__headerbtn {
      padding-top: 6px;
    }
  }
  /deep/ .el-dialog__body {
    padding: 20px;
  }

  /deep/ .el-dialog__footer {
    padding: 10px;
    @include borderSolidTop(1px, "op2MainColor");
  }

  /deep/.el-checkbox {
    margin: 0;
    padding-left: 0.15rem !important;
  }
  /deep/.el-checkbox-group {
    height: calc(100% - 0.23rem);
    overflow-y: auto;
  }
  /deep/.el-checkbox__label {
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: space-between;
  }
}
</style>