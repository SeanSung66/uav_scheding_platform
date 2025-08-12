<template>
  <div class="authority-manage">
    <div class="authority-role-list">
      <div class="authority-role-list-header">图层类型</div>
      <ul class="role-list">
        <li
          class="role-item"
          v-for="(item, i) of LayerList"
          v-show="item.type != 3"
          :key="i"
          :class="{ active: isActive === i }"
          @click="handleSelectRole(item, i)"
        >
          {{ item.name }}
        </li>
      </ul>
    </div>
    <div class="authority-role-manage">
      <div class="role-manage-title">图层列表</div>
      <div class="role-manage-content">
        <div class="area-setup-btn-container">
          <div class="search_wrap">
            <el-input
              size="small"
              v-model="name"
              placeholder="图层名称"
            ></el-input>
            <el-select
              filterable
              size="small"
              v-model="unitValue"
              placeholder="请选择单位"
            >
              <el-option
                v-for="item in unitList"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              ></el-option>
            </el-select>
            <el-button size="small" @click="getmaps(isActive)">查询</el-button>
            <el-button size="small" @click="reset">重置</el-button>
            <el-button size="small" @click="handleAddRole">添加图层</el-button>
            <el-button size="small" @click="handledelRole" class="del">删除图层</el-button>
          </div>
        </div>
        <el-table
          ref="multipleTable"
          :data="tableData"
          tooltip-effect="dark"
          style="width: 100%"
          border
          v-loading="isLoading"
          element-loading-background="rgba(5, 29, 40, .8)"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="40"></el-table-column>
          <el-table-column prop="name" label="图层名称"></el-table-column>
          <el-table-column prop="unit" label="图层单位" v-if="isActive===4"></el-table-column>
          <!-- <el-table-column prop="vectorType" label="矢量类型"></el-table-column> -->
          <el-table-column prop="route" label="发布地址" show-overflow-tooltip></el-table-column>
          <el-table-column prop="latitude" label="图层经度" width="120" v-if="canEditLatlon"></el-table-column>
          <el-table-column prop="longitude" label="图层纬度" width="120" v-if="canEditLatlon"></el-table-column>
          <el-table-column prop="geometricError" label="几何误差" width="120" v-if="geometric"></el-table-column>
          <el-table-column prop="offsetHeight" label="偏移高度" width="120" v-if="geometric"></el-table-column>
          <el-table-column prop="altitude" label="定位高度" width="120" v-if="canEditLatlon"></el-table-column>
          <el-table-column prop="viewAltitude" label="显示高度" width="120" v-if="canEditLatlon"></el-table-column>
          <el-table-column prop="hierarchy" label="影像层级" width="120" v-if="isActive == 0"></el-table-column>
          <el-table-column label="操作" width="300">
            <template slot-scope="scope">
              <el-button size="mini" @click="handleEdit(scope.$index, scope.row)">编辑</el-button>
              <el-button size="mini" @click="copy(scope.$index, scope.row)">复制</el-button>
              <el-button size="mini" style="color: red; border-color: red" @click="delet(scope.$index, scope.row)">删除</el-button>
            </template>
          </el-table-column>
          <el-table-column label="默认加载">
            <template slot-scope="scope">
              <el-switch
                v-model="scope.row.isPreload"
                :active-value="1"
                :inactive-value="0"
                active-color="#13ce66"
                inactive-color="#ff4949"
                @change="changShowLayer(scope.row)"
              >
              </el-switch>
            </template>
          </el-table-column>
          <el-table-column v-if="roleCode == 0" label="图层展示" width="55">
            <template slot-scope="scope">
              <el-checkbox
                @change="selectRow(scope.row)"
                v-model="scope.row.checked"
              ></el-checkbox>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <el-dialog
      :title="dialog_title"
      :visible.sync="dialogVisible"
      :close-on-click-modal="false"
      width="30%"
      :before-close="handleClose"
    >
      <div class="modal-input-box">
        <span class="layer-title">选择单位：</span>
        <el-select
          v-model="unitId"
          placeholder="请选择单位"
          :popper-append-to-body="false"
          popper-class="set-select"
        >
          <el-option
            v-for="option in unitList"
            :key="option.id"
            :label="option.name"
            :value="option.id"
          ></el-option>
        </el-select>
      </div>
      <div class="modal-input-box">
        <span class="layer-title">图层名称：</span>
        <el-input placeholder="请输入图层名称" v-model="name"></el-input>
      </div>
      <div class="modal-input-box" v-if="isActive===4">
        <span class="layer-title">矢量类型：</span>
        <!-- <el-input placeholder="请输入图层名称" v-model="name"></el-input> -->
        <el-select v-model="vectorType" placeholder="请选择">
          <el-option
            v-for="item in vectorTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value">
          </el-option>
        </el-select>
      </div>
      <div class="modal-input-box">
        <span class="layer-title">发布地址：</span>
        <el-input placeholder="请输入发布地址" v-model="route"></el-input>
      </div>
      <div class="modal-input-box" v-if="canEditLatlon">
        <span class="layer-title">填写经度：</span>
        <el-input placeholder="请输入经度" v-model="longitude"></el-input>
      </div>
      <div class="modal-input-box" v-if="canEditLatlon">
        <span class="layer-title">填写纬度： </span>
        <el-input placeholder="请输入纬度" v-model="latitude"></el-input>
      </div>
      <div class="modal-input-box" v-if="geometric">
        <span class="layer-title">几何误差： </span>
        <el-input
          placeholder="请输入几何误差"
          v-model="geometricError"
        ></el-input>
      </div>
      <div class="modal-input-box" v-if="isActive==2">
        <span class="layer-title">偏移高度</span>： </span>
        <el-input
          type="number"
          placeholder="请输入偏移高度"
          v-model="offsetHeight"
        ></el-input>
      </div>
      <div class="modal-input-box" v-if="canEditLatlon">
        <span class="layer-title">定位高度： </span>
        <el-input placeholder="请输入定位高度" v-model="altitude"></el-input>
      </div>
      <div class="modal-input-box" v-if="canEditLatlon">
        <span class="layer-title">显示高度： </span>
        <el-input placeholder="请输入显示高度" v-model="viewAltitude"></el-input>
      </div>
      <div class="modal-input-box" v-if="isActive == 0">
        <span class="layer-title">选择层级：</span>
        <el-select
          v-model="hierarchy"
          placeholder="请选择层级"
          :popper-append-to-body="false"
          popper-class="set-select"
        >
          <el-option
            v-for="option in indexList"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          ></el-option>
        </el-select>
      </div>
      <div class="modal-input-box" v-if="isActive == 0">
        <span class="layer-title">填写范围： </span>
        <div class="bounds">
          <el-input
            placeholder="东"
            v-model="layerRange.east"
            style="width: 23%"
          ></el-input>
          <el-input
            placeholder="西"
            v-model="layerRange.west"
            style="width: 23%"
          ></el-input>
          <el-input
            placeholder="南"
            v-model="layerRange.south"
            style="width: 23%"
          ></el-input>
          <el-input
            placeholder="北"
            v-model="layerRange.north"
            style="width: 23%"
          ></el-input>
        </div>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="updateLayer">保 存</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: "authority-manage",
  data() {
    return {
      isPreload: 0, //是否预加载，0不加载，1加载
      defaultLoad: false,
      data: null,
      tableData: null,
      dialog_title: "添加图层",
      isActive: 0,
      canEditLatlon: true,
      dialogVisible: false,
      geometric: false,
      postData: null,
      roleCode: 1,
      latitude: null,
      longitude: null,
      altitude: null,
      viewAltitude: null,
      hierarchy: 1,
      geometricError: null,
      offsetHeight:null,
      isLoading: false,
      name: null,
      route: null,
      vectorType:"基础地理信息数据",
      vectorTypeOptions:[{
        value: '基础地理信息数据',
        label: '基础地理信息数据'
      }, {
        value: '基础设施数据',
        label: '基础设施数据'
      }, {
        value: '森林防火设施数据',
        label: '森林防火设施数据'
      }, {
        value: '无人机森林防火专题信息数据',
        label: '无人机森林防火专题信息数据'
        }],
      layerRange: {
        west: null,
        east: null,
        south: null,
        north: null,
      },
      unitId: null,
      unitList: [],
      unitInfo: {},
      LayerList: [
        {
          name: "影像",
          type: 0,
        },
        {
          name: "地形",
          type: 1,
        },
        {
          name: "模型",
          type: 2,
        },
        {
          name: "航线",
          type: 3,
        },
        {
          name: "矢量",
          type: 4,
        },
      ],
      indexList: [
        {
          label: "1",
          value: "1",
        },
        {
          label: "2",
          value: "2",
        },
        {
          label: "3",
          value: "3",
        },
        {
          label: "4",
          value: "4",
        },
        {
          label: "5",
          value: "5",
        },
      ],
      unitValue: "",  // 单位
      name: "",  // 名称
    };
  },
  methods: {
    // 查询
    search() {
      this.paramsName = this.name
      this.paramsUnitValue = this.unitValue
      this.getmaps(this.isActive);
    },
    // 重置
    reset(){
      this.name = undefined
      this.unitValue = undefined
      this.getmaps(this.isActive);
    },
    selectRow(row) {
      row.checked = !row.checked;
      if (row.checked == true) {
        this.$post("gisdataFileRoute/disableGisDataFileRouteCheckStatus", {
          id: row.id,
        }).then((res) => {
          if (res.code == 20000) {
            this.$message({
              type: "success",
              message: `${res.msg}`,
            });
            this.getmaps(this.isActive);
          } else {
            this.$message({
              type: "warning",
              message: `${res.msg}`,
            });
          }
        });
      } else {
        this.$post("gisdataFileRoute/enableGisDataFileRouteCheckStatus", {
          id: row.id,
        }).then((res) => {
          if (res.code == 20000) {
            this.$message({
              type: "success",
              message: `${res.msg}`,
            });
            this.getmaps(this.isActive);
          } else {
            this.$message({
              type: "warning",
              message: `${res.msg}`,
            });
          }
        });
      }
    },
    // 获取单位列表
    getUnit() {
      this.$post("/sysUnit/listSysUnitBy", {
        pageSize: 999,
        pageNo: 1,
      }).then((res) => {
        if (res.code == 20000) {
          this.unitList = res.param.sysUnitEntityIPage.records;
          res.param.sysUnitEntityIPage.records.forEach((item) => {
            this.unitInfo[item.id] = item.name;
          });
          this.getmaps(this.isActive);
        } else {
          this.msgError(res.msg);
        }
      });
    },
    //默认加载
    changShowLayer(val) {
      this.$post("gisdataFileRoute/updateGisDataFileRoute", {
        id: val.id,
        name: val.name,
        route: val.route,
        vectorType:val.vectorType,
        type: val.type,
        isPreload: val.isPreload,
        longitude: val.longitude,
        geometricError: val.geometricError,
        offsetHeight:val.offsetHeight,
        altitude: val.altitude,
        viewAltitude: val.viewAltitude,
        latitude: val.latitude,
        unitId: val.unitId,
        hierarchy: val.hierarchy,
      }).then((res) => {
        if (res.code != 20000) {
          this.$message({
            type: "warning",
            message: res.msg,
          });
        }
      });
    },
    async delet(index, value) {
      this.postData = value;
      this.$confirm("是否删除该图层?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      })
        .then(() => {
          this.$post("gisdataFileRoute/deleteGisDataFileRoute", {
            id: this.postData.id,
          })
            .then((res) => {
              if (res.code == 20000) {
                this.$message({
                  type: "success",
                  message: "删除成功!",
                });
                this.getmaps(this.postData.type);
              }
            })
            .catch((error) => {
              console.log(error);
            });
        })
        .catch(() => {});
    },
    async getmaps(type) {
      //获取图层列表
      let res = await this.$post("/gisdataFileRoute/listFileRouteBy", {
        type: type,
        source: 1,
        unitId: this.unitList[0].id,
        name:this.name
        // unitId: this.unitValue
      });
      if (res.code == 20000) {
        this.tableData = res.param.gisdataFileRouteEntityList;
        this.tableData.forEach((item) => {
          if (item.checkStatus == 1) {
            item.checked = true;
          } else {
            item.checked = false;
          }
          item.layerRange = item.layerRange
            ? JSON.parse(item.layerRange)
            : { east: null, north: null, south: null, west: null };
          item.unitId = item.unitId ? item.unitId : null;
          item.unit = this.unitInfo[item.unitId];
        });
      } else {
        this.$message.error(res.msg)
        this.tableData = null;
      }
    },
    handleSelectionChange(selection) {
      this.selectionLength = selection.length;
      this.moreDelItem = selection.map((item) => item.id);
    },
    handleSelectRole(item, i) {
      this.isActive = i;
      this.reset()
      if (this.isActive == 2 || this.isActive == 3 || this.isActive == 4) {
        this.canEditLatlon = false;
      } else {
        this.canEditLatlon = true;
      }
      if (this.isActive == 2) {
        this.geometric = true;
      } else {
        this.geometric = false;
      }
    },
    handleEdit(index, value) {
      this.dialog_title = "编辑图层";
      this.dialogVisible = true;
      this.name = value.name;
      this.postData = value;
      this.altitude = value.altitude;
      this.viewAltitude = value.viewAltitude;
      this.longitude = value.longitude;
      this.latitude = value.latitude;
      this.route = value.route;
      this.vectorType = value.vectorType;
      this.geometricError = value.geometricError;
      this.offsetHeight = value.offsetHeight;
      this.layerRange = value.layerRange;
      this.unitId = value.unitId;
      this.hierarchy = value.hierarchy;
      this.isPreload = value.isPreload;
    },
    copy(index, value) {
      this.dialog_title = "复制图层";
      this.dialogVisible = true;
      this.name = value.name + " - 副本";
      this.postData = value;
      this.altitude = value.altitude;
      this.viewAltitude = value.viewAltitude;
      // this.longitude = value.longitude;
      // this.latitude = value.latitude;
      this.route = value.route;
      this.vectorType = value.vectorType;
      this.geometricError = value.geometricError;
      this.offsetHeight = value.offsetHeight;
      this.layerRange = value.layerRange;
      this.unitId = value.unitId;
      this.hierarchy = value.hierarchy;
      this.isPreload = value.isPreload;
    },
    handleAddRole() {
      this.dialog_title = "添加图层";
      this.name = null;
      this.route = null;
      this.vectorType = null;
      if (this.isActive == 2 || this.isActive == 3 || this.isActive == 4) {
        this.canEditLatlon = false;
      } else {
        this.canEditLatlon = true;
      }
      this.latitude = null;
      this.longitude = null;
      this.geometricError = null;
      this.offsetHeight=null;
      this.altitude = null;
      this.viewAltitude = null;
      this.dialogVisible = true;
      this.hierarchy = 1;
      this.isPreload = 0;
    },
    handledelRole() {
      let that = this;
      this.$confirm("此操作将永久删除该文件, 是否继续?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }).then(() => {
        that.$post("gisdataFileRoute/batchDeleteGisDataFileRoute", {
          routeIds: that.moreDelItem,
        }).then((res) => {
          if (res.code == 20000) {
            that.$message({
              type: "success",
              message: "删除成功",
            });
            that.getmaps(that.isActive);
          } else {
            that.$message({
              type: "warning",
              message: `${res.msg}`,
            });
          }
        });
      }).catch(() => {
        this.$message({
          type: "info",
          message: "已取消删除",
        });
      });
    },
    handleHideModalInput(flag) {
      this.isShowModalInput = flag;
    },
    handleClose(done) {
      done();
    },
    async updateLayer() {
      if (this.dialog_title == "添加图层" || this.dialog_title == "复制图层") {
        this.tableData &&
          this.tableData.length &&
          this.tableData.forEach((item, i) => {
            if (this.name == item.name) {
              this.$message({
                type: "warning",
                message: `请勿添加相同名称的图层`,
              });
              return false;
            }
          });
        let res = await this.$post("gisdataFileRoute/addGisDataFileRoute", {
          name: this.name,
          route: this.route,
          type: this.isActive,
          altitude: this.altitude,
          viewAltitude: Number(this.viewAltitude),
          longitude: this.longitude,
          latitude: this.latitude,
          geometricError: this.geometricError,
          offsetHeight:this.offsetHeight,
          isPreload: this.isPreload,
          layerRange: JSON.stringify(this.layerRange),
          unitId: this.unitId,
          vectorType:this.vectorType,
          hierarchy: this.hierarchy,
        });
        if (res.code == 20000) {
          this.getmaps(this.isActive);
          this.dialogVisible = false;
          this.$message({
            type: "success",
            message: `${res.msg}!`,
          });
        } else {
          this.$message({
            type: "error",
            message: `${res.msg}!`,
          });
        }
      } else if (this.dialog_title == "编辑图层") {
        // this.tableData.forEach((item, i) => {
        //   console.log(this.name, item.name);
        //   if (this.name == item.name) {
        //     this.$message({
        //       type: "success",
        //       message: `请勿添加相同名称的图层`,
        //     });
        //     return false;
        //   }
        // });

        let res = await this.$post("gisdataFileRoute/updateGisDataFileRoute", {
          name: this.name,
          route: this.route,
          vectorType: this.vectorType,
          type: this.isActive,
          id: this.postData.id,
          altitude: this.altitude,
          viewAltitude: Number(this.viewAltitude),
          longitude: this.longitude,
          latitude: this.latitude,
          geometricError: this.geometricError,
          offsetHeight:this.offsetHeight,
          isPreload: this.isPreload,
          layerRange: JSON.stringify(this.layerRange),
          unitId: this.unitId,
          hierarchy: this.hierarchy,
        });
        if (res.code == 20000) {
          this.getmaps(this.postData.type);
          this.dialogVisible = false;
          this.$message({
            type: "success",
            message: `${res.msg}!`,
          });
        } else {
          this.$message({
            type: "error",
            message: `${res.msg}!`,
          });
        }
      }
      this.dialogVisible = false;
    },
  },
  mounted() {
    this.getUnit();
    this.roleCode = localStorage.getItem("role");
  },
};
</script>
<style lang="scss" scoped>
.search_wrap{
  margin-bottom: .16rem ;
  /deep/ .el-input {
    width: 2.4rem;
    margin-right: 0.16rem;
  }
  /deep/ .el-select {
    margin-right: 0.16rem;
    width: 2.4rem;
  }
}
.del {
  color: red !important;
  border-color: red !important;
}
.modal-input-box {
  margin-bottom: 0.2rem;
  display: flex;
  .layer-title {
    color: white;
    display: flex;
    align-items: center;
    white-space: nowrap;
  }
  .bounds {
    display: flex;
    justify-content: space-between;
  }
}
/deep/.el-dialog__body {
  padding: 0.3rem 0.2rem 0.1rem 0.2rem;
}
.area-setup-btn-container {
  margin-bottom: 0.16rem;
}
.authority-manage {
  display: flex;
  font-size: 0.14rem;
  color: rgba(255, 255, 255, 0.8);
  .authority-role-list {
    width: 2rem;
    height: 100vh;
    @include borderSolidRight(1px, "op2MainColor");
    .authority-role-list-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 0.4rem;
      color: rgba(255, 255, 255, 0.8);
      line-height: 0.4rem;
      @include borderSolidBottom(1px, "op2MainColor");
      padding: 0 0.12rem 0 0.16rem;
      .authority-add-role-icon {
        position: relative;
        width: 0.16rem;
        height: 0.16rem;
        @include borderSolid(1px, "mainColor");
        border-radius: 2px;
        cursor: pointer;
        &::after,
        &::before {
          content: " ";
          @include backgroundColor("mainColor");
          display: block;
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          margin: auto;
        }
        &::after {
          height: 8px;
          width: 2px;
        }
        &::before {
          height: 2px;
          width: 8px;
        }
      }
    }
    .role-list {
      .role-item {
        height: 0.4rem;
        line-height: 0.4rem;
        padding-left: 0.16rem;
        display: flex;

        font-size: 0.15rem;
        color: rgba(255, 255, 255, 0.8);
      }
      .active {
        @include backgroundColor("op2MainColor");
        @include fontColor("mainColor");
      }
    }
  }
  .authority-role-manage {
    width: 100%;
    .role-manage-title {
      height: 0.4rem;
      line-height: 0.4rem;
      padding-left: 0.16rem;
      @include borderSolidBottom(1px, "op2MainColor");
    }
    .role-manage-content {
      padding: 0.2rem 0 0 0.16rem;
      height: calc(100% - 1.66rem);
      .el-table {
        height: calc(100% - 0.55rem);
      }
      .role-manage-header {
        .role-manage-content-title {
          margin-bottom: 0.08rem;
          font-size: 0.24rem;
          font-weight: 400;
          color: #fff;
          > span {
            color: rgba(255, 255, 255, 0.8);
          }
        }
      }
      .role-manage-content-checkbox {
        margin: 0.32rem 0;
      }
    }
  }
}
//选择器
/deep/.el-select {
  width: 100%;
}
/deep/.set-select {
  position: absolute;
  border-radius: 2px;
  background: rgba(5, 29, 40, 1);
  @include borderSolid(1px, "op2MainColor");
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  box-sizing: border-box;
  margin-top: 0.1rem;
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
</style>