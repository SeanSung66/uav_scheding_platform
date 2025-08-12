<template>
  <div class="data-content">
    <!-- 网格布局 -->
    <ul class="content-list" v-show="this.gridOrlist">
      <li
        v-for="(item, i) in pcDataList"
        :class="[
          'list-item',
          {
            'select-item':
              isBulkOperation &&
              (isSelectAll ||
                selectedItems.map((item) => item.id).includes(item.id)),
          },
        ]" 
        :key="i"
        v-on="{
          click: isBulkOperation
            ? () => handleSelectItem({ ...item })
            : () => {},
        }"
      >
      <!--  :src="item.thumbnailUrl" -->
      <!-- :src="picSrc+item.thumbnailUrl" -->
        <img
          :src ="picSrc+item.thumbnailUrl"
          v-on="{
            click: !isBulkOperation ? () => handleDesc(item.id) : () => {},
          }"
        />
        <div class="list-info">
          <div class="info-header">
            <div
              class="more-opeartion"
              v-show="!isBulkOperation && activeIndex === i"
            >
              <span @click.stop="handleCopy(item.id)">复制</span>
              <span @click.stop="handleDesc(item.id)">详情</span>
              <span @click.stop="handleEdit(item.id, item.name, item.recordTime, item.unitId, item.tagId)">编辑</span>
              <span @click.stop="handleDownload(item.id)">下载</span>
              <span @click.stop="handleDel(item.id)">删除</span>
            </div>
            <span>{{ item.name  }}</span>
            <i
              class="el-icon-more"
              v-on="{
                click: !isBulkOperation
                  ? () => handleMoreOpeartion(i)
                  : () => {},
              }"
            ></i>
          </div>
          <div class="info-content">
            <span>{{ item.modifyTime }}</span>
            <span>{{ item.recordTime || '暂无'}}</span>
          </div>
        </div>
        <div
          class="more-opeartion-mask"
          v-if="activeIndex === i"
          @click="activeIndex = null"
        ></div>
      </li>
    </ul>

    <!-- 列表布局  -->
    <div id="text-list" v-show="!this.gridOrlist">
      <el-table
        :data="datasForShow"
        border
        style="width:100%;"
        @selection-change="handleSelectionChange">
        <el-table-column
          type="selection">
        </el-table-column>
        <el-table-column
          prop="fileName"
          label="文件名">
          <template slot-scope="scope">
            <img
              :src ="picSrc+scope.row.picPath"
              v-on="{
                click: !isBulkOperation ? () => handleDesc(scope.row.id) : () => {},
              }"
              style="height:20px;width:20px"
            />
            <span style="margin-left: 10px">{{ scope.row.fileName }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="place"
          label="区域">
          <template slot-scope="scope">
            <span style="margin-left: 10px">{{ scope.row.place }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="fileSize"
          label="文件大小">
          <template slot-scope="scope">
            <span style="margin-left: 10px">{{ scope.row.fileSize }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="modifyTime"
          label="修改时间">
          <template slot-scope="scope">
            <i class="el-icon-time"></i>
            <span style="margin-left: 10px">{{ scope.row.modifyTime }}</span>
          </template>
        </el-table-column>
        <el-table-column label="更多操作">
          <template slot-scope="scope">
            <el-button size="mini" @click="handleCopy(scope.row.id)">
              复制
            </el-button>
            <el-button size="mini" @click="handleDesc(scope.row.id)">
              详情
            </el-button>
            <el-button size="mini" @click="handleEdit(scope.row.id, scope.row.fileName, scope.row.modifyTime, scope.row.unitId, scope.row.tagId)">
              编辑
            </el-button>
            <el-button size="mini" @click="handleDel(scope.row.id)" style="color:red;border-color:red">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script>

export default {
  props: {
    isSelectAll: Boolean,
    isBulkOperation: Boolean,
    pcDataList: Array,
    gridOrlist: Boolean,
  },
  data() {
    return {
      manageOptions: [],
      datasForShow: Array,
      isShowMoreOpeartion: false,
      activeIndex: null,
      selectedItems: [],
      picSrc: "http://" + this.wsBaseUrl,
      // 待修改，预览图片的请求地址
      pcthumbUrl:'',
      
    };
  },
  created(){
    this.datasForShow = [];
  },
  watch: {
    'pcDataList':{
      handler:function(newValue,oldValue){
        if(!this.gridOrlist){
          // debugger
          this.datasForShow = [];
          this.pcDataList.forEach(item => {
            var dataForShow = {};

            dataForShow.id = item.id;
            dataForShow.picPath = item.thumbnailUrl;
            dataForShow.fileName = item.name;
            dataForShow.place = item.region;
            dataForShow.fileSize = item.fileSizeName;
            dataForShow.modifyTime = item.recordTime; //createTime是创建时间，recordTime是记录时间(可修改)

            dataForShow.unitId = item.unitId;
            dataForShow.tagId = item.tagId;

            this.datasForShow.push(dataForShow);
          });
        }
      },
      deep:true,
    },
    isSelectAll(nextValue, prevValue) {
      if (nextValue) {
        this.selectedItems = [];
        this.selectedItems = this.pcDataList.map(item => ({
          ...item
        }));
        this.$emit("handle-select-item", this.selectedItems);
      }else{
        if (this.selectedItems.length == this.pcDataList.length) {
          this.selectedItems = [];
        }
      }
    },
    isBulkOperation(nextValue) {
      if (!nextValue) {
        this.activeIndex = null;
        this.selectedItems = [];
        this.$emit("handle-select-item", this.selectedItems);
      }
    },
    gridOrlist(nextValue, prevValue) {
      console.log("this.pcDataList",this.pcDataList);
      // debugger;
    }
  },
  methods: {
    handleCopy(id) {
      this.$emit("handle-copy", id);
      this.activeIndex = null;
    },
    handleDesc(id) {
      this.$emit("handle-desc", id);
      this.activeIndex = null;
    },
    handleEdit(id, name, recordtime, unitId, tagId) {
      console.log("this.pcDataList",this.pcDataList);
      console.log("id, name, recordtime, unitId, tagId",id,name,recordtime,unitId,tagId);
      this.$emit("handle-edit", id,name,recordtime, unitId,tagId);
      this.activeIndex = null;
    },
    handleDel(id) {
      console.log("id",id);
      this.$emit("handle-del", [id]);
      this.activeIndex = null;
    },
    handleDownload(id) {
      this.$emit("handle-download", [id]);
      this.activeIndex = null;
    },
    handleMoreOpeartion(activeIndex) {
      console.log("activeIndex",activeIndex);
      this.activeIndex = activeIndex;
      this.isShowMoreOpeartion = !this.isShowMoreOpeartion;
    },
    handleSelectionChange(val) {
      this.selectedItems = [];
      this.pcDataList.map(item => {
        for (let index = 0; index < val.length; index++) {
          const element = val[index];
          if(element.id == item.id){
            this.selectedItems.push(item);
          }
        }
      });
      this.$emit("handle-select-item", this.selectedItems);
    },
    handleSelectItem(selectedItem) {
      this.selectedItems =
        this.selectedItems.length &&
        this.selectedItems.map(item => item.id).includes(selectedItem.id)
          ? this.selectedItems.filter(item => item.id !== selectedItem.id)
          : this.selectedItems.concat({ ...selectedItem });
      this.$emit("handle-select-item", this.selectedItems);
    },
  },
  filters: {
    formatTime(value) {
      return value
        .split(" ")[0]
        .toString()
        .replace(/-/g, "/");
    }
  },
};
</script>

<style lang="scss">
.data-content {
  .content-list {
    display: flex;
    flex-wrap: wrap;
    // flex-direction: row;
    // justify-content:space-between;
    .list-item {
      position: relative;
      width: 3rem;
      height: 2.64rem;
      margin: 0rem 0.66rem 0.16rem 0.0rem;
      > img {
        display: block;
        width: 100%;
        height: 2rem;
        cursor: pointer;
      }
      .list-info {
        height: 0.48rem;
        padding: 0.08rem;
        @include backgroundColor("op1MainColor");
        .info-header {
          position: relative;
          display: flex;
          justify-content: space-between;
          color: #fff;
          font-size: 0.14rem;
          .more-opeartion {
            position: absolute;
            top: -1.28rem;
            right: 0;
            display: flex;
            flex-wrap: wrap;
            width: 0.8rem;
            height: 1.12rem;
            padding-top: 0.08rem;
            background-color: rgba(0, 0, 0, 0.6);
            z-index: 88;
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

          .el-icon-more {
            cursor: pointer;
            @include fontColor("mainColor");
          }
        }
        .info-content {
          display: flex;
          justify-content: space-between;
          margin-top: 0.07rem;
          color: rgba(255, 255, 255, 0.6);
        }
      }
    }
    .select-item {
      position: relative;
      width: 2.96rem;
      height: 2.6rem;
      @include borderSolid(0.02rem, "mainColor");
      &::after,
      &::before {
        position: absolute;
        top: 0;
        left: 0;
        width: 0.24rem;
        height: 0.24rem;
      }
      &::after {
        content: "\2714";
        color: #000;
        text-align: center;
        font-size: 0.16rem;
      }
      &::before {
        content: " ";
        @include backgroundColor("mainColor");
      }
    }

    .more-opeartion-mask {
      position: absolute;
      top: 0;
      left: 0;
      width: 3rem;
      height: 2.64rem;
      background-color: transparent;
    }
  }
}
</style>