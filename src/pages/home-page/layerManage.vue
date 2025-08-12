<template>
  <div>
    <div class="layer-manage" v-show="layerManageShow">
      <el-checkbox-group v-model="checkList" @change="handleCheckedChange">
        <el-checkbox
          v-for="item in layerList[activeType]" 
          :label="item"
          :key="item"
          @change="handleItemCheck(item)"
        >{{item}}
        </el-checkbox>
      </el-checkbox-group>
    </div>
    <div class="search-box" v-show="showSearchMenu">
      <div class="auto-search"
      >
        <el-autocomplete
          popper-class="my-autocomplete"
          v-model="state"
          :fetch-suggestions="querySearch"
          placeholder="请输入内容"
          @select="handleSelect"
          :trigger-on-focus="true"
          clearable
        >
          <!-- <i
            class="el-icon-edit el-input__icon"
            slot="suffix"
            @click="handleIconClick">
          </i> -->
          <template slot-scope="{ item }">
            <div class="name">{{ item.value }}</div>
            <span class="addr">{{ item.address }}</span>
          </template>
        </el-autocomplete>

      </div>
      <div class="search-content">

      </div>
    </div>
  </div>
 
</template>

<script>

export default {
  components: {
    
  },
  props:{
    activeMenu:Number,
    showSearchMenu:Boolean,
    layerManageShow:Boolean,
  },
  watch:{
    activeMenu(newVal) {
      this.activeType=this.activeMap[newVal]
    },
    checkList(newVal){
      if(!newVal.length || !newVal.length) {
        this.$emit("display-attr-box")
      }
    },
  },
  data(){
    return {
      checkList: [],
      layerList: {
        "vector": ["云杉","樟子松","慢生杨","桦树","金叶榆","落叶松"],
        "pointCloud":["测试点云"],
        "DSM":["DSMTest"],
        "module": ["测试模型"],  
        "DOM":["DOM1"],
        "specialEffect":["火灾","烟雾","人员聚集"],
        "tools":["测量工具"],
      },
      activeType:"vector",
      activeMap:{
        1:"vector",
        2:'pointCloud',
        3:"DSM",
        4:"module",
        5:"DOM",
        6:"specialEffect",
        7:"tools"
      },
      searchList:[],
      state: '',
    }
  },
  mounted(){
    Object.keys(this.layerList).forEach((type)=>{
      if(type!=="tools"){
        this.layerList[type].forEach((item)=>{
          this.searchList.push({"value":item, "type":type})
        })
      }
    })
  },
  methods: {
    handleCheckedChange(data){
      // console.log("handleCheckedChange", data);

    },
    // 处理图层的加载与移除
    handleItemCheck(item){
      // 加载
      this.$emit("handle-OSM-vector-layer", item, this.activeType, this.checkList.indexOf(item)!==-1 );

      // if(this.checkList.indexOf(item)!==-1) {
      //   // console.log("添加图层", item, ", 当前图层类型:", this.activeType);
        
      // } else {
      //   // console.log("移除图层", item);
      // }
    },
    querySearch(queryString, cb) {
      var results = queryString ? this.createFilter(queryString) : this.searchList;
      // 调用 callback 返回建议列表的数据
      cb(results);
    },
    createFilter(queryString) {
      let arr=[];
      this.searchList.forEach(item=>{
        if(item.value.toLowerCase().indexOf(queryString)!==-1 || item.value.indexOf(queryString)!== -1) {
          arr.push(item)
        }
      })
      return arr
    },
    /**
     * 搜索框的选中事件
     * 选中后地图上加载并跳转
     * 图层栏勾选图层
     */
    handleSelect(item) {
      console.log(item);
      // 地图事件处理
      this.$emit('handle-OSM-vector-layer', item.value, item.type, true);
      // 图层勾选
      this.checkList.push(item.value)
    },
    handleIconClick(ev) {
      console.log(ev);
    },
  }
}
</script>

<style lang="scss" scoped>
  .layer-manage {    
    bottom: 0.5rem;
    width:1rem;
    right: 30%;
    position: absolute;
    @include borderSolid(1px, "op5MainColor");
    background: #051d28;
    margin-bottom: 0.03rem;
    padding: 0.1rem 0 0.1rem 0;
    /deep/ .el-checkbox-group{
      .el-checkbox {
        // background:red;
        padding-left: 0.08rem;
        .el-checkbox__label{
          // background:red;
          // color: "red";
        }
        
      }
    }
    /deep/ .el-checkbox {
      color: rgba(255, 255,255,0.8);
    }
  }
  .search-box {
    position: absolute;
    right: 0.5rem;
    top: 0.5rem;   
    height: 5rem;
    width: 2rem;
    display: flex;
    flex-direction: column;
    // background:rgba(255,255,255,0.1);
    // @include borderSolid(1px, "op8MainColor");
    .auto-search {
      /deep/.el-autocomplete {
        // background:red;
        border: 1px solid transparent;
        .el-input {
          .el-input__inner {
            border-color: #409EFF;
            color: white;
          }
        }
      }
    }
    .search-content{
      width: 100%;
      background:red;
    }

  }
</style>