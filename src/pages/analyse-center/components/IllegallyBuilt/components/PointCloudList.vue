<template>
  <div :class="['pclist', {'pclist-hide': hideList}]">
    <div class="pclist-title">
      <div class="pclist-title-txt"><span>{{ title }}</span></div>
      <!-- <div class="time-picker"></div> -->
      <div class="search-input">
        <el-input
          v-model="filterText"
          placeholder
          v-show="searchShow"
        ></el-input>
        <div v-show="!searchShow"></div>
        <img
          @click="changeSearchShow"
          class="icon"
          :src="require(`../../../image/${$store.state.themes}/search.svg`)"
          alt=""
        />
        <i
          class="el-icon-delete icon"
          @click="deletePCOrth"
        ></i>

        <!-- <img class="icon" @click="toUpload" :src="require(`./assets/${$store.state.themes}/upload.svg`)" /> -->
      </div>
    </div>
    <div
      class="pclist-tree"
      :style="typeId === 24 ? 'height: calc(100% - 1.06rem)' : 'height: calc(60% - 1.06rem)'"
    >
      <!-- :style="title == '点云列表' ? 'height: calc(60% - 1.06rem)' : 'height: calc(60% - 1.06rem)'" -->
      <!-- <el-input
                placeholder="输入关键字进行筛选"
                v-model="filterText"
                suffix-icon="el-icon-search"
            >
            </el-input> -->
      <div
        class="list-item"
        v-loading="loadingList"
        element-loading-text="数据获取中,请稍后"
        element-loading-spinner="el-icon-loading"
        element-loading-background="rgba(0, 0, 0, 0)"
      >
        <el-tree
          ref="tree"
          node-key="id"
          default-expand-all
          :loading.sync="loadingList"
          :data="layerData"
          :props="defaultProps"
          :filter-node-method="filterNode"
          :show-checkbox="true"
          @node-click="handleNodeClick"
          @check="handleCheckChange"
        >
        </el-tree>
        <!-- :load="loadNode" -->
      </div>
    </div>

    <!-- kml矢量列表 -->
    <!-- v-if="title == '点云列表'" -->
    <div
      v-if="typeId !== 24"
      class="pclist-title"
    >
      <div class="pclist-title-txt"><span>矢量列表</span></div>
      <!-- <div class="time-picker"></div> -->
      <div class="search-input">
        <el-input
          v-model="filterText"
          placeholder
          v-show="kmlSearchShow"
        ></el-input>
        <div v-show="!searchShow"></div>
        <img
          @click="handleKmlSearch"
          class="icon"
          :src="require(`../../../image/${$store.state.themes}/search.svg`)"
          alt=""
        />
        <img
          class="icon"
          @click="handleShowKmlUpload"
          :src="require(`./assets/${$store.state.themes}/upload.svg`)"
        />
      </div>
    </div>
    <!-- v-if="title == '点云列表'" -->
    <div
      v-if="typeId !== 24"
      class="pclist-tree"
      style="height: calc(40% - 0.4rem);"
    >
      <div
        class="list-item-kml"
        v-loading="loadingList"
        element-loading-text="数据获取中,请稍后"
        element-loading-spinner="el-icon-loading"
        element-loading-background="rgba(0, 0, 0, 0)"
      >
        <el-tree
          ref="kmlTree"
          node-key="id"
          default-expand-all
          :loading.sync="loadingList"
          :data="kmlList"
          :props="defaultProps"
          :filter-node-method="filterNode"
          :show-checkbox="true"
          @check-change="handleKmlCheckChange"
        >
          <div
            class="custom-tree-node"
            slot-scope="{ node, data }"
          >
            <span
              class="label-container"
              @click="handleKmlClick(data)"
            >{{ node.label }}</span>
            <el-dropdown
              placement="bottom-start"
              trigger="click"
            >
              <span class="el-dropdown-link">
                <i class="el-icon-more"></i>
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item>
                  <span
                    style="width: 100%; display: block;"
                    @click.prevent
                    @click="handleKmlRename(data)"
                  >重命名</span>
                </el-dropdown-item>
                <el-dropdown-item>
                  <span
                    style="width: 100%; display: block;"
                    @click.prevent
                    @click="handleKmlDel(data)"
                  >删除</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </div>
        </el-tree>
      </div>
    </div>

    <div class="pclist-bottom">
      <div
        class="pclist-bottom-btn"
        @click="markByHand"
      >{{ handText ? "手动标记" : "结束标记" }}</div>
      <!-- v-if="typeId === 24" -->
      <div
        class="pclist-bottom-btn"
        @click="startAI"
      >
        智能分析
      </div>
    </div>
    <div
      class="pclist-switch"
      :class="[{'pclist-switch-hide': hideList}]"
      @click="handleOnClickSwitch"
    >
      <img
        :src="require('../../../../air-plan/components/images/' + this.$store.state.themes + '/double-left.svg')"
        style="width:100%"
      />
    </div>
    <!-- kml重命名 -->
    <el-dialog
      :visible.sync="showRename"
      :modal="false"
      width="30%"
      style="margin-top: 15vh;"
    >
      <span
        class="model-title"
        slot="title"
      >矢量重命名</span>
      <el-form ref="form">
        <el-form-item>
          <el-input
            type="text"
            v-model="currKmlData.name"
            placeholder="请输入新名称"
          ></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="showRename = false">取消</el-button>
        <el-button
          type="primary"
          @click="submitKmlName"
        >确定</el-button>
      </div>
    </el-dialog>
    <!-- kml上传 -->
    <UploadKml
      :visible="showKmlUpload"
      :uploadUrl="kmlUploadUrl"
      :source="source"
      @onSuccess="handleKmlUploadSuccess"
      @handle-close-dialog="handleShowKmlUpload"
    ></UploadKml>
  </div>
</template>

<script>
import { mapGetters, mapMutations } from "vuex";
import UploadKml from "./UploadKml";

export default {
  name: "pclist",
  data() {
    return {
      hideList: false,
      filterText: "",
      layerData: [
        {
          label: " ",
          id: 0
        }
      ],
      handText: true,
      defaultProps: {
        children: "children",
        label: "label",
        isLeaf: "leaf"
      },
      loadingList: true,
      searchShow: false,
      kmlSearchShow: false,
      showKmlUpload: false,
      showRename: false,
      kmlUploadUrl: `${this.baseUrl}illegalVector/upload`,
      kmlList: [], // 矢量列表
      currKmlData: {
        label: ""
      },
      activeIndex: null,
      currKml: null
    };
  },
  props: {
    title: String,
    typeId: {
      type: Number,
      default: -1
    }
  },
  components: {
    UploadKml
  },
  computed: {
    ...mapGetters(["latestDate"]), // 22, 23
    idf() {
      const dic = {
        点云列表: "pointcloud",
        正射列表: "orthimage",
        影像列表: "orthimage"
      };
      return dic[this.title];
    },
    source() {
      const dic = {
        点云列表: 3,
        正射列表: 2,
        影像列表: 2
      };
      return dic[this.title];
    }
  },
  watch: {
    latestDate: function(val, pre) {
      // 去勾选一幅，如果在标记状态，取消标记
      if (!val) {
        if (!this.handText) {
          this.markByHand();
        }
      }
    },
    filterText(val) {
      // console.log(val);
      this.$refs.tree.filter(val);
    }
  },
  async created() {
    // console.log(this.typeId, 'typeId')
    // try {
    //     const { code, msg, param } = await this.$get("/illegalPoint/tag/list",
    //         {source: this.source}
    //     );
    //     // const { code, msg, param } = await this.listRegionMock();
    //     // console.log("illegalPoint/tag/list: ", param);
    //     this.loadingList = false;
    //     if (code === 20000) {
    //         const { list } = param, dataList = [];
    //         list.forEach(item=>{
    //             dataList.push({
    //                 label: item.name,
    //                 disabled: true,
    //                 id: item.id
    //             });
    //         });
    //         this.layerData = dataList;
    //         console.log("this.layerData:", this.layerData);
    //     } else {
    //         this.$message.error(msg);
    //     }
    // } catch(e) {
    //     this.loadingList = false;
    //     this.$message.error(e);
    // }
  },
  mounted() {
    if (this.idf === "orthimage") {
      this.getOthimageLayer();
    } else {
      this.getPointCloudLayer();
    }

    if (this.typeId !== 24) {
      this.getKmlData();
    }
    //
    // this.layerData = [
    //     {
    //         label: "越秀区",
    //         id: "yuexiu",
    //         disabled: true,
    //         children: [
    //             {
    //                 label: "2020年",
    //                 id: "2020",
    //                 disabled: true,
    //                 children: [
    //                     {
    //                         label: "2020-12",
    //                         id: "1,越秀区,2020-12",
    //                         leaf: true
    //                     },
    //                     {
    //                         label: "2020-11",
    //                         id: "2,越秀区,2020-11",
    //                         leaf: true
    //                     },
    //                     {
    //                         label: "2020-10",
    //                         id: "3,越秀区,2020-10",
    //                         leaf: true
    //                     }
    //                 ]
    //             }
    //         ]
    //     }
    // ];

    this.checkedNodes = [];
    this.pcUrl = {};
    this.yearData = {};

    // console.log(this.$route.params, this.yearData);
    // 从首页跳转的，直接添加
    if (this.$route.params.pid) {
      setTimeout(() => {
        this.checkOne(this.$route.params.bid);
        this.checkOne(this.$route.params.aid);
        setTimeout(() => {
          this.$emit("selectItem", this.$route.params.pid);
        }, 300);
      }, 200);
    }
    // this.$refs.tree.setCheckedKeys(["73,丹灶-东联村,2021-04-15", "72,丹灶-东联村,2021-04-01"]);
    // this.checkedKeys
  },
  beforeDestroy() {
    this.$route.params.pid = null;
  },
  methods: {
    // 删除点云/正射
    deletePCOrth() {
      let idList = this.checkedNodes
        .filter(item => item.leaf)
        .map(item => item.data.id);
      if (!idList || !idList.length) {
        this.$message({
          type: "warning",
          message: `请选择${this.idf === "orthimage" ? '正射' : '点云'}`
        });
        return false;
      }
      let _this = this;
      this.$confirm(`此操作将会永久删除所选的${this.idf === "orthimage" ? '正射' : '点云'}，确定要继续吗？`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        this.$post("/illegalPoint/deleteData", {
          problemSource: this.typeId,
          dataIdList: idList
        }).then(res => {
          if (res.code === 20000) {
            _this.$message({
              type: "success",
              message: "删除成功"
            });
            _this.$emit("togglePC", {
              optType: "removeAll",
              idf: _this.idf
            });
             _this.$emit("toggleRectEarth", "", "removeAll");
             _this.setLatestDate(null);
             _this.setBuildList([]);
            if (_this.idf === "orthimage") {
              _this.getOthimageLayer();
            } else {
              _this.getPointCloudLayer();
            }
          } else {
            _this.$message({
              type: "warning",
              message: res.msg
            });
          }
        });
      });
    },
    handleShowRename() {
      this.showRename = !this.showRename;
    },
    handleShowKmlUpload() {
      this.showKmlUpload = !this.showKmlUpload;
    },
    handleKmlSearch() {
      this.kmlSearchShow = !this.kmlSearchShow;
    },
    // 上传成功
    handleKmlUploadSuccess() {
      this.getKmlData();
    },
    // kml重命名
    handleKmlRename(data) {
      this.currKmlData = data;
      this.showRename = true;
    },
    submitKmlName() {
      const { id, name } = this.currKmlData;
      this.$get("/illegalVector/rename", {
        id: id,
        name: name
      }).then(res => {
        this.showRename = false;
        if (res.code == 20000) {
          this.getKmlData();
        }
      });
    },
    // kml删除
    handleKmlDel({ id }) {
      this.$post("/illegalVector/delete", [id]).then(res => {
        if (res.code == 20000) {
          this.getKmlData();
        }
      });
    },
    // kml节点点击
    handleKmlClick(data) {
      const param = {
        id: data.id,
        url: data.url,
        opt: "flyTo"
      };
      this.$parent.$refs.pcearth.toggleKml(param);
    },
    // kml勾选
    handleKmlCheckChange(data, checked) {
      if (checked) {
        if (this.currKml) {
          this.$refs.kmlTree.setChecked(this.currKml, false);
        }
        this.currKml = data;
      } else if (!checked) {
        this.currKml = null;
      }
      this.$emit("handleKmlChange", this.currKml);
      const param = {
        id: data.id,
        url: data.url,
        opt: checked ? "add" : "remove"
      };
      this.$parent.$refs.pcearth.toggleKml(param);
    },
    // 获取kml矢量数据
    async getKmlData() {
      const { code, param } = await this.$get(
        `/illegalVector/getAllList?dataType=${this.source}`
      );
      if (code !== 20000) {
        this.kmlList = [];
        this.$message.error("矢量列表获取失败", 2000);
      }
      const { list } = param;
      this.kmlList = list.map(item => {
        return {
          label: `${item.vectorName}_${item.createTime}`,
          id: item.id,
          url: `${this.baseUrl.split("/nest")[0]}${item.vectorUrl}`,
          kmlUrl: item.vectorUrl,
          name: item.vectorName
        };
      });
    },
    // 获取点云列表数据
    getPointCloudLayer() {
      this.$get("/illegalPoint/getTagPointCloudList").then(res => {
        this.loadingList = false;
        // console.log(res);
        if (res.code == 20000) {
          const { list } = res.param;
          this.layerData = this.transformData(list);
        }
      });
    },

    // 获取正射列表数据
    getOthimageLayer() {
      this.$get("/illegalPoint/getTagOrthoList", {
        problemSource: this.typeId
      }).then(res => {
        this.loadingList = false;
        if (res.code == 20000) {
          const { list } = res.param;
          this.layerData = this.transformData(list);
        }
      });
    },
    transformData(list) {
      let layerList = [];
      list.length &&
        list.forEach(tag => {
          let taskList = [];
          tag.taskList.forEach(task => {
            let dataList = [];
            task.dataList.forEach(data => {
              let id = `${data.id},${data.taskName},${data.missionRecordTime}`;
              dataList.push({
                label: data.missionRecordTime,
                id: id,
                leaf: true,
                data: data
              });
              this.pcUrl[id] = [data.keyUrl];
            });
            taskList.push({
              label: task.taskName,
              disabled: true,
              children: dataList
            });
          });
          layerList.push({
            label: tag.tagName,
            disabled: true,
            children: taskList
          });
        });
      return layerList;
    },
    changeSearchShow() {
      this.searchShow = !this.searchShow;
    },
    toUpload() {
      this.$emit("toUpload");
    },
    // 区域节点懒加载
    loadNode(node, resolve) {
      //
      if (node.level === 1) {
        // console.log("node.id:", node);
        this.getRegionYear(node.data.id, node.data.label, resolve);
      } else if (node.level === 2) {
        resolve(this.yearData[node.data.id]);
      } else {
        resolve([]);
      }
    },
    async listMock() {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          resolve({
            code: 20000,
            param: {
              2020: {
                "2020-04-08": [
                  {
                    id: 10,
                    keyUrl:
                      "http://localhost:8003/tilesets/PC/dongguang/tileset.json",
                    lasUrl: "aaa"
                  }
                ]
              },
              2021: {
                "2021-04-10": [
                  {
                    id: 11,
                    keyUrl:
                      "http://localhost:8003/tilesets/PC/dongguang/tileset.json",
                    lasUrl: "aaa"
                  }
                ]
              }
            }
          });
        }, 200 + Math.random() * 400);
      });
    },
    async listRegionMock() {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          resolve({
            code: 20000,
            param: {
              list: [
                { name: "黄花岗街道", id: 10 },
                { name: "永和街道", id: 11 },
                { name: "淘金地铁站", id: 12 }
              ]
            }
          });
        }, 2000 + Math.random() * 400);
      });
    },
    async getRegionYear(id, name, resolve) {
      try {
        const { code, param, msg } = await this.$get(
          "/illegalPoint/point/cloud/list",
          {
            tagId: id,
            source: this.source
          }
        );
        // await this.listMock();
        const data = [];
        // console.log(param);
        if (code === 20000) {
          Object.keys(param).forEach(year => {
            const children = [],
              yearList = Object.keys(param[year]);
            yearList.sort((cur, pre) => {
              return new Date(pre) - new Date(cur);
            });
            yearList.forEach(month => {
              let item = param[year][month][0]; // 暂认为一个时间只有一个点云
              // console.log(item);
              const mid = `${item.id},${name}-${year},${month}`;
              children.push({
                label: item.lasUrl ? `* ${month}` : `${month}`,
                id: mid,
                leaf: true
              });
              this.pcUrl[mid] = [item.keyUrl];
              if (item.log && item.lat) {
                this.pcUrl[mid].push(item.log, item.lat);
              }
              this.yearData[`${id}-${year}`] = children;
            });
            data.push({
              label: year,
              id: `${id}-${year}`,
              disabled: true
              // children
            });
            // console.log("children:", children);
          });
        } else {
          this.$message.error(msg);
        }
        resolve(data);
      } catch (e) {
        resolve([]);
        this.$message.error(e);
      }
    },
    handleOnClickSwitch() {
      //
      this.hideList = !this.hideList;
    },
    // 筛选事件
    filterNode(value, data) {
      if (!value) return true;
      return data.label.indexOf(value) !== -1;
    },
    // 点击定位
    handleNodeClick(p1, p2, p3, p4) {
      if (p2.level !== 3) {
        return;
      }

      this.$emit("togglePC", {
        optType: "flyTo",
        name: p1.id,
        idf: this.idf,
        problemSource: this.typeId,
        dataType: this.idf === "orthimage" ? 2 : 3,
        data: p1.data
      });
    },
    getLeafCount(nodeList) {
      let count = 0;
      nodeList.forEach(element => {
        if (element.leaf) {
          count++;
        }
      });
      return count;
    },
    getTreeNodeList() {
      return this.$refs.tree
        .getCheckedNodes()
        .filter(item => item.leaf)
        .map(item => item.id);
    },
    handleRemoveEarthMode(p1) {
      const did = p1.id.split(",")[2],
        url = `${this.baseUrl.split("/nest")[0]}${this.pcUrl[p1.id][0]}`,
        option = {
          url,
          optType: "remove",
          name: p1.id,
          time: new Date(did),
          idf: this.idf,
          data: p1.data,
          dataType: this.idf === "orthimage" ? 2 : 3, // 数据类型（2-正射；3-点云)
          problemSource: this.typeId
        };
      this.$emit("togglePC", option);
    },
    handleLoadEarthMode(p1, p2) {
      console.log(p1, p2, 'check')
      const flag = p2.checkedKeys.indexOf(p1.id) > -1 ? true : false, // 是否勾选的flag
        did = p1.id.split(",")[2],
        // url = this.idf==="pointcloud" ? `${this.baseUrl.split("/nest")[0]}${this.pcUrl[p1.id][0]}`
        // : "http://42.194.134.148:8585/data/origin/orthophoto/1/f123736f25d13a4def03f74ffe55d26d/orth-guangzhou/{z}/{x}/{y}.png",
        url = `${this.baseUrl.split("/nest")[0]}${this.pcUrl[p1.id][0]}`,
        option = {
          url,
          optType: flag ? "add" : "remove",
          name: p1.id,
          time: new Date(did),
          idf: this.idf,
          data: p1.data,
          dataType: this.idf === "orthimage" ? 2 : 3, // 数据类型（2-正射；3-点云)
          problemSource: this.typeId
        };

      if (this.idf === "orthimage") {
        option.lng = this.pcUrl[p1.id][1] || 112.9406691949795;
        option.lat = this.pcUrl[p1.id][2] || 23.04835815481822;
      }
      this.$emit("togglePC", option);
    },
    handleCheckChange(p1, p2) {
      const count = this.getLeafCount(p2.checkedNodes);
      const nodeList = this.getTreeNodeList();
      // 判断typeId类型
      if (this.typeId === 24) {
        this.handleSiteTypeCheckChange(count, nodeList, p1, p2);
      } else {
        this.handleOtherTypeCheckChange(count, nodeList, p1, p2);
      }
    },
    handleSiteTypeCheckChange(count, nodeList, p1, p2) {
      if (!count) {
        return this.setLatestDate(null);
      }

      // if (count >= 2) {
      //   this.$refs.tree.setCheckedNodes(this.checkedNodes);
      //   return this.$message.warning("请删除某个数据再加载!");
      // }

      console.log(nodeList, p1, p2, '----------------');
      // console.log([p1.id], p1, { checkedKeys: [p1.id] }, '===========');
      let prevNodeId = nodeList.find(id => id !== p1.id);
      if (prevNodeId) {
        const prevNode = p2.checkedNodes.find(item => item.id === prevNodeId);
        this.handleRemoveEarthMode(prevNode);
      }
      this.$refs.tree.setCheckedNodes([p1]);
      this.checkedNodes = [p1];
      this.setLatestDate([p1.id]);
      this.handleLoadEarthMode(p1, { checkedKeys: [p1.id] });
      // this.setLatestDate(nodeList);
      // this.handleLoadEarthMode(p1, p2);
    },
    handleOtherTypeCheckChange(count, nodeList, p1, p2) {
      if (count > 2) {
        this.$refs.tree.setCheckedNodes(this.checkedNodes);
        return this.$message({
          showClose: true,
          message: "请删除某个数据再加载!",
          type: "warning"
        });
      }

      if (count === 1) {
        this.checkedNodes = p2.checkedNodes;
        this.setLatestDate(null);
        this.$emit("handleShowTwoEarth", false);
      }

      if (count === 2) {
        const checkSameMark =
          nodeList[0].split(",")[1] !== nodeList[1].split(",")[1];
        // 检测不同标签
        if (checkSameMark) {
          this.$refs.tree.setCheckedNodes(this.checkedNodes);
          this.$message({
            showClose: true,
            message: "请加载相同标签、名称的数据!",
            type: "warning"
          });
          return;
        }

        // 数组前者旧时间，后者新时间
        const nodeIsReverse =
          new Date(nodeList[0].split(",")[2]) -
            new Date(nodeList[1].split(",")[2]) >
          0;

        this.checkedNodes = p2.checkedNodes;
        nodeIsReverse && nodeList.reverse();
        this.setLatestDate(nodeList);
        this.$emit("handleShowTwoEarth", true);
      }

      this.handleLoadEarthMode(p1, p2);
    },
    checkOne(id) {
      let targetId = null;
      Object.keys(this.yearData).forEach(key => {
        let list = this.yearData[key];
        list.forEach(item => {
          let cid = item.id.split(",");
          if (cid[0] == id) {
            targetId = item.id;
          }
        });
      });
      // console.log("tid:", targetId, this.yearData);
      if (targetId) {
        let keys = [targetId];
        if (this.targetId) {
          keys.push(this.targetId);
        }
        this.$refs.tree.setCheckedKeys(keys);
        this.handleCheckChange(this.$refs.tree.getNode(targetId).data, {
          checkedNodes: this.$refs.tree.getCheckedNodes(),
          checkedKeys: this.$refs.tree.getCheckedKeys()
        });
        if (!this.targetId) {
          this.targetId = targetId;
        }
      }
    },
    // 触发手动编辑
    markByHand() {
      if (this.handText) {
        if (!this.latestDate) {
          this.$message({
            showClose: true,
            message: "请先加载两幅点云!",
            type: "warning"
          });
          return;
        }
        // this.setBuildEdit(true);
        // this.$message({
        //     message: "手动标记后点保存只存当前选的点，建议标记一个点随即保存一个点",
        //     type: "warning",
        //     showClose: true,
        //     offset: 80,
        //     duration: 10000
        // });
      } else {
        this.setBuildEdit(false);
      }
      this.$emit("handleMarkHand");
      this.handText = !this.handText;
    },
    // 触发智能分析
    startAI() {
      this.$emit("toggleAI", true);
    },
    ...mapMutations(["setLatestDate", "setBuildEdit", "setBuildList"])
  }
};
</script>

<style lang="scss" scoped>
.pclist {
  position: absolute;
  z-index: 1;
  top: 0; //1.12rem;
  left: 0.28rem;
  width: 3.2rem;
  height: calc(100% - 0.07rem);
  background: rgba(5, 29, 40, 0.8);
  transition: all 0.5s;
  &-hide {
    left: -3.2rem;
  }
  &-title {
    display: flex;
    justify-content: space-between;
    // width: 100%;
    height: 0.4rem;
    @include fontColor("mainColor");
    font-size: 0.14rem;
    padding: 0 0.16rem;
    line-height: 0.4rem;
    @include borderSolidBottom(0.01rem, "op6MainColor");
    &-upload {
      //   margin-left: 2rem;
      margin-top: 0.13rem;
      //   display: inline-block;
      cursor: pointer;
    }
    .search-input {
      width: 70%;
      height: 100%;
      display: flex;
      justify-content: flex-end;
      align-items: center;
      .search {
        width: 0.16rem;
        height: 0.16rem;
        margin-left: 0.05rem;
        cursor: pointer;
      }
      .icon {
        font-size: 0.16rem;
        @include fontColor("mainColor");
        margin-left: 0.1rem;
        cursor: pointer;
        &.disabled {
          color: #a1a7a6;
          cursor: not-allowed;
        }
      }
      /deep/ .el-input__inner {
        height: 0.3rem;
      }
    }
  }
  &-tree {
    height: calc(100% - 1.06rem);
    /deep/.el-loading-mask {
      background-color: rgba(0, 0, 0, 0);
    }
    /deep/.el-input {
      margin: 0.1rem 0.12rem;
      // width: -webkit-fill-available;
      width: 2.9rem;
      .el-input__inner {
        color: #fff;
        background: none;
        @include borderSolid(1px, "op2MainColor");
        height: 0.3rem;
      }
      .el-input__inner:focus {
        background: rgba(0, 198, 255, 0.2);
        @include borderSolid(1px, "op2MainColor");
      }
      .el-input__icon {
        line-height: 30px;
      }
    }
    overflow-y: auto;
    position: relative;
    &::-webkit-scrollbar {
      /*滚动条整体样式*/
      width: 5px; /*高宽分别对应横竖滚动条的尺寸*/
      height: 40px;
    }
    &::-webkit-scrollbar-thumb {
      /*滚动条里面小方块*/
      border-radius: 10px;
      background: rgba(0, 198, 255, 0.6);
    }
    &::-webkit-scrollbar-track {
      /*滚动条里面轨道*/
      opacity: 0;
    }
    .list-item {
      margin-top: 0.1rem;
      display: flex;
      justify-content: space-between;
      padding: 0rem 0.03rem;
      cursor: default;
      user-select: none;
      overflow: hidden;
      font-size: 0.14rem;
      /deep/.el-tree {
        color: rgba(255, 255, 255, 1);
        background: none;
        width: 100%;
        padding: 0 0.15rem;
        box-sizing: border-box;
        .el-tree-node__content {
          margin-bottom: 0.06rem;
          &:hover {
            background: none;
            .el-tree-node__label {
              // height: 0.2rem;
              background: rgba(90, 129, 139, 0.4);
            }
          }
        }
        > .el-tree-node > .el-tree-node__content {
          width: 100%;
          @include borderSolid(1px, "op2MainColor");
          border-radius: 2px;
          height: 0.32rem;
          .el-tree-node__label {
            font-size: 0.15rem;
          }
        }

        .el-checkbox__inner {
          @include borderColor("op6MainColor");
          background-color: transparent;
        }
        .el-tree-node__expand-icon {
          @include fontColor("op6MainColor");
        }
        .el-tree-node__expand-icon.is-leaf {
          color: transparent;
        }
        .el-tree-node:focus > .el-tree-node__content {
          background: none;
        }
        .el-tree__empty-block {
          width: 280px;
          margin: 0.16rem;
          .el-tree__empty-text {
            width: 100%;
            margin: 0 auto;
            color: rgba(255, 255, 255, 0);
          }
        }
        .el-tree-node__label,
        .el-checkbox {
          line-height: 0.2rem;
        }
      }
      /deep/ .el-loading-spinner {
        .el-loading-text {
          @include fontColor("op6MainColor");
        }
        i {
          @include fontColor("op6MainColor");
        }
      }
    }
    .list-item-kml {
      @extend .list-item;
      /deep/.el-tree {
        .custom-tree-node {
          // width: 100%;
          width: calc(100% - 0.28rem);
          display: flex;
          justify-content: space-between;
          align-items: center;
          .el-icon-more {
            @include fontColor("mainColor");
          }
          .kml-opeartion {
            position: absolute;
            top: 0;
            right: -0.8rem;
            display: flex;
            flex-wrap: wrap;
            width: 0.8rem;
            height: 0.88rem;
            padding-top: 0.08rem;
            background-color: rgba(0, 0, 0, 0.6);
            z-index: 999;
            > span {
              display: block;
              width: 100%;
              height: 0.24rem;
              line-height: 0.24rem;
              text-align: center;
              cursor: pointer;
              &:hover {
                @include fontColor("mainColor");
              }
            }
          }
        }
      }
      /deep/.el-tree > .el-tree-node > .el-tree-node__content {
        position: relative;
        border: none !important;
        .el-tree-node__expand-icon {
          display: none;
        }
        .label-container {
          width: 100%;
          overflow: hidden;
          margin-right: 0.16rem;
          text-overflow: ellipsis;
        }
      }
    }
    /deep/ .is-disabled {
      display: none;
      // .el-tree-node__content {
      //   .el-tree-node__label {
      //     color: #f00;
      //   }
      // }
    }

    .list-empty {
      display: block;
      /deep/ .el-tree__empty-block {
        // width: 80% !important;
        // width: 300px !important;
        margin-left: 0 !important;
      }
    }
  }
  &-bottom {
    // position: relative;
    bottom: 0;
    height: 0.64rem;
    @include borderSolidTop(0.01rem, "op6MainColor");
    display: flex;
    align-items: center;
    justify-content: space-around;
    &-btn {
      @include bgUrl("../../../image/", "/analyse_btn.png");
      background-repeat: no-repeat;
      background-size: 100% 100%;
      width: 1.4rem;
      height: 0.4rem;
      line-height: 0.4rem;
      text-align: center;
      @include fontColor("mainColor");
      cursor: pointer;
      // &:hover {
      //     color: #555;
      // }
    }
  }
  &-switch {
    position: absolute;
    top: 50%;
    left: 100%;
    width: 0.16rem;
    height: 0.32rem;
    transform: translateY(-50%);
    cursor: pointer;
    // border: 1px #f00 solid;
    &-hide {
      img {
        transform: rotate(180deg);
      }
    }
  }
}
.el-popper {
  margin-right: -0.8rem !important;
  /deep/.popper__arrow {
    display: none;
  }
}
.el-dropdown-menu {
  width: 0.8rem;
  height: 0.88rem;
  padding: 0;
  display: flex;
  margin-left: 0.2rem;
  margin-top: -0.1rem;
  flex-direction: column;
  justify-content: space-around;
  border-radius: 0;
  border: none;
  background-color: rgba(0, 0, 0, 0.8);
  .el-dropdown-menu__item {
    display: block;
    width: 100%;
    height: 0.24rem;
    padding: 0;
    line-height: 0.24rem;
    text-align: center;
    font-size: 0.14rem;
    color: #fff;
    cursor: pointer;
    outline: 0;
  }
  .el-dropdown-menu__item:hover {
    @include fontColor("mainColor");
    background: none;
  }
}
</style>