<template>
    <div class="map-manage">
      <div class="map-manage-title">
        <svg
          @click="closeMapManage"
          t="1626831824355" class="return-icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="775" width="200" height="200"><path d="M677.391515 873.916768c-7.86101 0-15.618586-2.999596-21.617778-8.895354L324.473535 533.721212c-11.998384-11.894949-11.998384-31.340606 0-43.235555L655.670303 159.288889c5.999192-5.999192 13.756768-8.895354 21.617778-8.895354 7.757576 0 15.618586 2.999596 21.617778 8.895354 11.894949 11.894949 11.894949 31.237172 0 43.235555L389.223434 512.103434 698.905859 821.785859c11.894949 11.998384 11.894949 31.340606 0 43.235555-5.895758 5.895758-13.756768 8.895354-21.514344 8.895354z m0 0" p-id="776" fill="#ffffff"></path></svg>
        地图管理
      </div>
      <div class="map-manage-content">
        <div class="area-setup-btn-container">
          <div>
            <el-button size="small" @click="handleAddMap">新建地图</el-button>
            <!-- <el-button size="small" @click="handleDelMap" class="del">删除</el-button> -->
          </div>
        </div>
        <el-table
          ref="multipleTable"
          :data="mapConfigData"
          tooltip-effect="dark"
          style="width: 100%"
          border
          v-loading="isLoading"
          element-loading-background="rgba(5, 29, 40, .8)"
          @selection-change="handleSelectionChange"
          :row-class-name="tableRowClassName"
          @row-click="rowClick"  
          >
          <!-- <el-table-column type="selection" width="40" :selectable='isDisabled'></el-table-column> -->
          <el-table-column prop="name" label="地图源名称" width="240"></el-table-column>
          <el-table-column prop="url" label="地址" show-overflow-tooltip></el-table-column>
          <el-table-column label="操作" width="190" >
            <template slot-scope="scope" >
              <el-button v-if="scope.$index>=3"
                size="mini"
                @click="handleEdit(scope.$index, scope.row)"
                >编辑</el-button
              >
              <el-button v-if="scope.$index>=3"
                size="mini"
                style="color: red; border-color: red;"
                @click="delet(scope.$index, scope.row)"
                >删除</el-button
              >
              <el-button v-if="scope.$index<3"
                size="mini"
                style="color: gray; border-color: gray;"
                >编辑</el-button
              >
              <el-button v-if="scope.$index<3"
                size="mini"
                style="color: gray; border-color: gray;"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </div>
      <el-dialog
        @keyup.enter.native="updateLayer"
        :title="dialog_title"
        :visible.sync="dialogVisible"
        :close-on-click-modal='false'
        width="30%"
        :before-close="handleClose"
        >
        <div class="modal-input-box">
          <span class="map-source-title">地图源名称：</span>
          <el-input placeholder="请输入地图源名称" v-model="newMapName" ></el-input>
        </div>
        <div class="modal-input-box">
          <span class="map-source-title">地址：</span>
          <el-input placeholder="请输入地址" v-model="newMapUrl" ></el-input>
        </div>
        <span slot="footer" class="dialog-footer">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" @click="updateLayer"
            >保 存</el-button
          >
        </span>
      </el-dialog>
    </div>
</template>

<script>
import { mapState, mapMutations } from "vuex";
export default {
  props: {
    checkedMap:Array,
    mapConfigData:Array,
    MapChecked:String,
  },
  mounted(){
    // this.initMapManage();
    this.mapConfigData.forEach((item, idx)=>{
      if(item.defaultChecked){
        // 获取row
        this.$refs.multipleTable.toggleRowSelection(this.mapConfigData[idx]);
      }
    })
  },
  data(){
    return {
      dialogVisible:false,
      dialog_title:"",
      newMapName:null,
      newMapUrl:null,
      isLoading:"",
      // isEdited:true,
    }
  },
  methods: {
    initMapManage(){
      let that=this;
      this.$get('/mapManage/listAll')
      .then(function (params) {
        that.mapConfigData=params.param.result;
        params.param.result.forEach(item=>{
          // that.mapConfigData.push({
          //   name:item.name,
          //   url:item.url,
          //   editable:true,
          //   checked:item.checked,
          //   maximumLevel:item.maximumLevel,
          //   id:item.id,
          //   NoManage:0,
          //   defaultChecked:0
          // })
          if(item.checked){
            that.checkedList.push(item.name)
          }
        })
      })
      .catch(e=>{console.log(e);})
    },
    isDisabled(row,index){
      if(row.editable){
        return true
      } else {
        return false
      }
    },
    /**
     * 初始化表格的选中状态， 与el-checkbox中的选中状态一致
     */
    init(){
      try {
        // 获取后台数据
        let that=this;
        this.$get('/mapManage/listAll')
        .then(function (params) {
          params.param.result.forEach(item=>{
            if(that.mapOption.indexOf(item.name)===-1){
              that.mapConfigData.push({
                name:item.name,
                url:item.url,
                editable:true,
                maximumLevel: 17,
              })
            }
          })
        })
        .catch(e=>{console.log(e);})
        this.checkedMap.forEach(map=>{
          // 获取对应的行数据
          let raw = this.mapConfigData.filter((item)=>item.name===map);
          // 使用toggleRowSelection 切换行的选中状态
          this.$refs.multipleTable.toggleRowSelection(raw[0])
        })
        
      } catch (e) {
        console.log("初始地图数据:",e);
      }
      
    },
    /**
     * row-class-name	行的 className 的回调方法，也可以使用字符串为所有行设置一个固定的 className。
     */
    tableRowClassName({row, rowIndex}) {
      if (rowIndex === 1) {
        return 'warning-row';
      } else if (rowIndex === 3) {
        return 'success-row';
      }
      return '';
    },
    closeMapManage(){
      this.$emit("close-map-manage"); 
    },
    handleAddMap() {
      this.dialog_title = "添加地图"
      this.dialogVisible = true;
    },
    updateLayer(){
      if (this.dialog_title == "添加地图") {
        if(this.mapConfigData && this.mapConfigData.length){
          for(let i=0;i<this.mapConfigData.length;i++){
            if(this.mapConfigData[i].name===this.newMapName){
              this.$message({
                type: "warning",
                message: `请勿添加相同名称的图层`,
              });
              return 
            }
          }
        }
        this.$emit("add-new-map",{    
          name:this.newMapName,
          url:this.newMapUrl,
          editable:true,
          maximumLevel: 17,
          checked:false,
        })  
        
      } else if (this.dialog_title == "编辑图层"){
        // 先修改后台数据
        // 获取id
        let that=this;
        let id;
        this.$get('/mapManage/listAll')
          .then( (params)=> {
            params.param.result.forEach(item=>{
              if(item.name===that.postData.name){
                id=item.id;
                console.log("获取修改图层的id：", id);
                this.$post('/mapManage/update',{
                  id:id,
                  name:that.newMapName,
                  url:that.newMapUrl,
                })
                .then((params)=>{
                  if(params.code===20000){
                    console.log("修改数据成功");
                  }
                })
                .catch((e)=>{console.log(e);})
                // 修改mapConfigData, 
                this.postData.name=this.newMapName;
                this.postData.url=this.newMapUrl;
              }
            })
          })
        
      }
      this.dialogVisible = false;
    },
    selectRow(row){
      row.checked=!row.checked
      if(row.checked==true){
        this.$post('gisdataFileRoute/disableGisDataFileRouteCheckStatus',{
          id:row.id
        }).then(res=>{
          if(res.code==20000){
            this.$message({
              type:'success',
              message:`${res.msg}`
            })
            this.getmaps(this.isActive)
          }
          else{
            this.$message({
              type:'warning',
              message:`${res.msg}`
            })
          }
        })
      }
      else{
        this.$post('gisdataFileRoute/enableGisDataFileRouteCheckStatus',{
          id:row.id
        }).then(res=>{
          if(res.code==20000){
            this.$message({
              type:'success',
              message:`${res.msg}`
            })
            this.getmaps(this.isActive)
          }
          else{
            this.$message({
              type:'warning',
              message:`${res.msg}`
            })
          }
        })
      }
    },
    // 获取单位列表
    getUnit() {
      this.$post("/sysUnit/listSysUnitBy", {
            pageSize: 999,
            pageNo: 1
          }).then(res => {
        if (res.code == 20000) {
          let data = res.param.sysUnitEntityIPage.records;
          data.forEach(item => {
            this.unitList.push({
              label: item.name,
              value: item.id,
            });
            this.unitInfo[item.id] = item.name;
          });
          // console.log(this.unitList);
          this.getmaps(0);
        }else {
          this.msgError(res.msg)
        }
      })
    },
    //默认加载
    changShowLayer(val) {
      this.$post('gisdataFileRoute/updateGisDataFileRoute', {
        id: val.id,
        name: val.name,
        route: val.route,
        type: val.type,
        isPreload: val.isPreload,
        longitude: val.longitude,
        geometricError:val.geometricError,
        altitude: val.altitude,
        latitude: val.latitude,
        unitId: val.unitId,
        hierarchy: val.hierarchy,
      }).then(res => {
        if (res.code != 20000) {
          this.$message({
            type: 'warning',
            message: res.msg
          });
        }
      })
    },
    delet(index,value) {
      if(this.MapChecked===value.name){
        this.$message.error("不可以删除默认加载的图层")
        return
      }
      this.postData = value
      this.$confirm('是否删除该图层?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          // 删除后台数据
          this.$emit('del-map-one', value);
        }).catch(() => {       
        });
    },
    getmaps(type) {
      
    },
    handleSelectionChange(selection) {
      this.moreDelItem=selection;
      // 新的选中行数据
      if(selection.length===0){
        // this.$message.error(
        //   "必须选择地图"
        // )
        return
      }

      if(selection.length>1){
        this.$refs.multipleTable.toggleRowSelection(selection[0], false)
        //获取index
        let index;
        let that = this;
        this.mapConfigData.forEach((item, idx)=>{
          if(item.name===selection[1].name){
            index=idx;
            // 修改数据的后台加载属性
            this.$get('/mapManage/listAll')
            .then(function (params) {
              params.param.result.forEach(data=>{
                // 修改之前数据的默认加载属性
                if(data.defaultChecked){
                  that.$post('/mapManage/update',{
                    id:data.id,
                    defaultChecked:0
                  })
                  .then((params)=>{
                    if(params.code===20000){
                      console.log("修改数据默认加载属性成功");
                    }
                  })
                  .catch((e)=>{console.log(e);})
                } else{
                  if(data.name===item.name){
                    // 修改新数据的默认加载属性
                    that.$post('/mapManage/update',{
                      id:data.id,
                      defaultChecked:1
                    })
                    .then((params)=>{
                      if(params.code===20000){
                        console.log("修改数据默认加载属性成功");
                      }
                    })
                    .catch((e)=>{console.log(e);})
                  }
                }
                
              })
            })

          }
        })
        // this.setMapActive(index);
      }
    },
    rowClick(row, column, event){

    },
    handleSelectRole(item, i) {
      this.getmaps(item.type)
      this.isActive = i;
      if (this.isActive == 2 || this.isActive == 3 || this.isActive == 4) {
        this.canEditLatlon = false;
      }else {
        this.canEditLatlon = true
      };
      if(this.isActive==2){
        this.geometric = true
      }
      else{
        this.geometric = false
      }
    },
    handleEdit(index,value) {
      if(value.name===this.MapChecked){
        this.$message.error("默认加载图层不可删除或编辑");
        return 
      }
      this.dialog_title = "编辑图层";
      this.dialogVisible = true;
      this.postData = value;
    },
    copy(index, value) {
      this.dialog_title = "复制图层"
      this.dialogVisible = true;
      this.newMapName= value.name + ' - 副本';
      this.postData = value;
      this.altitude = value.altitude;
      // this.longitude = value.longitude;
      // this.latitude = value.latitude;
      this.route= value.route;
      this.geometricError = value.geometricError;
      this.layerRange = value.layerRange;
      this.unitId = value.unitId;
      this.hierarchy = value.hierarchy;
      this.isPreload = value.isPreload;
    },
 
    handleDelMap(){
      let that=this;
      this.$confirm('此操作将永久删除该文件, 是否继续?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          that.$emit('del-map-all', that.moreDelItem)
        }).catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          });          
        });
    },
    handleHideModalInput(flag) {
      this.isShowModalInput = flag;
    },
    handleClose(done) {
      done();
    },
    
  },
}
</script>

<style lang="scss" scoped>
  .map-manage {
    width: 100%;
    .map-manage-title {
      display:flex;
      position:absolute;
      height: 0.4rem;
      line-height: 0.45rem;
      padding-left: 0.1rem;
      width:100%;
      @include borderSolidBottom(1px, "op2MainColor");
      font-size:0.2rem;
      padding-top:0.03rem;
      .return-icon {
        padding:0.08rem 0.08rem 0 0.1rem;
        height:0.25rem;
        width:0.25rem;
        cursor:pointer;
      }
    }
    .map-manage-content {
      position:absolute;
      top:0.6rem;
      width:80%;
      padding: 0.15rem 0 0 0.16rem;
      .area-setup-btn-container {
        padding:0 0 0.15rem 0;
      }
      .role-manage-header {
        .map-manage-content-title {
          margin-bottom: 0.08rem;
          font-size: 0.24rem;
          font-weight: 400;
          color: #fff;
          > span {
            color: rgba(255, 255, 255, 0.8);
          }
        }
      }
      .map-manage-content-checkbox {
        margin: 0.32rem 0;
      }
      .el-button {
        padding-left: 0.2rem;
        padding-right: 0.2rem;
        font-size: 0.15rem;
        // @include fontColor("mainColor");
        background-color: transparent;
      }
    }
  }
</style>