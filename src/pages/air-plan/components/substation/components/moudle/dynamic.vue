<template>
  <div class="dynamic-main">
    <div class="patrolDot_title">选择巡检点</div>
		<el-tree
			class="patrolDot_tree"
			node-key="id"
			ref="patrolDotTree"
			:data="deviceList"
			:props="defaultProps"
			:default-checked-keys="defaultDeviceKeys"
			show-checkbox
			@check="changeDevice">
		</el-tree>
    <div class="btn_wrap">
			<div class="info" v-if="chooseDevice.length">已选{{chooseDevice.length}}个设备</div>
			<div class="btn_content">
				<span class="btn" @click="createAirLine" :class="isEdit || lineLoading?'isdisabled':''" >生成航线 <i class="el-icon-loading" v-if="lineLoading"></i></span>
				<span class="btn" @click="submit">保存任务</span>
			</div>
		</div>

    <div class="flightNum" v-if="submitObj.lineList.length">
			<el-checkbox-group v-model="flightNumListValue" @change="changeflightNum">
				<div class="flightNum_item" :class="flightNumColor[index % flightNumColor.length].name" v-for="(item,index) in submitObj.lineList" :key="index">
					<el-checkbox :label="item.id">{{item.name}}</el-checkbox>
					<el-popover
						placement="right"
						width="150"
						trigger="click"
						popper-class="flight_popper">
						<div class="flightNum_info">
							<div class="info_item">
								<span class="name">航点：</span>
								<span class="content">{{item.pointCount || 0}}</span>
							</div>
							<div class="info_item">
								<span class="name">总长：</span>
								<span class="content">{{Number(item.predictMiles) || Number(item.predictMiles) == 0  ? `${(Number(item.predictMiles)/1000).toFixed(2)}km` : 0}}</span>
							</div>
							<div class="info_item">
								<span class="name">时间：</span>
								<span class="content">{{Number(item.predictFlyTime) || Number(item.predictFlyTime) == 0  ? `${(Number(item.predictFlyTime)/60).toFixed(2)}min` : 0}}</span>
							</div>
						</div>
						<i slot="reference" class="el-icon-document"></i>
					</el-popover>
				</div>
			</el-checkbox-group>
		</div>
  </div>
</template>

<script>
export default {
  props: {
    missionName: String,
    description: String,
    tagId: Number,
    identificationType: Number,
    createInfo: Object,
    editTaskInfo: Object,
    nest: Object,
    startStopAlt: Number,
    autoFlightSpeed: Number,
    speed: Number,
  },
  data() {
    return {
      submitObj:{ // 提交任务参数
        mold: this.nest.mold,
        unitId: this.nest.unitId,
        identificationType: this.identificationType,//识别类型
        name: this.missionName, // 任务名称
        description: this.description, // 任务描述
        startStopAlt: this.startStopAlt, // 起降高度
        autoFlightSpeed: this.autoFlightSpeed, // 飞行速度
        speed: this.speed,
        taskType: this.taskType, // 动态规划标识
        subType: 1,
        airLineType: 2,  //航线类型
        headingMode: "AUTO",
        nestId: this.nest.id || 1, // 基站ID
        lineList: [], // 航线列表
        tagId: this.tagId, // 标签
      },
      taskType: null,
      lineList: [],
      chooseDevice:[], // 已选的设备
      defaultProps: {
        children: 'children',
        label: 'name'
      },
      deviceList: [], // 设备列表
      originalDeviceList: [],  // 原始设备列表
      flightNumListValue: [], // 架次选中列表value
      flightNumColor:[
        {
          name:'yellow',
          color: "0xff00ddff", // 适合画航线的颜色格式
        },
        {
          name:'blue',
          color: "0xfff1ff11"
        },
        {
          name:'green',
          color: '0xff32c93a'
        }
      ],  // 架次颜色
      isEdit: false, // 是否编辑
      defaultDeviceKeys: [], // 编辑下默认选中
      allowSubmit: false, // 是否已经生成航线
      lineLoading: false, // 生成航线loading标识
      groupData: [],//标签列表
    }
  },
  mounted() {
    this.getDeviceList();
    if (this.createInfo) {
      this.handleCreateTaskInfo(this.createInfo)
    }else if (this.editTaskInfo) {
      console.log('edit dynamic');
      this.handleEditTaskInfo(this.editTaskInfo)
    }
  },
  methods: {
    // 新建任务
    handleCreateTaskInfo(creatInfo) {
      this.taskType = this.createInfo.taskType;
    },
    // 任务编辑
    handleEditTaskInfo(editTaskInfo){
      // console.log(editTaskInfo);
      let defaultAlt = Number(editTaskInfo.highestAlt.toFixed(0));
      this.$emit('defaultAlt', defaultAlt);
      this.isEdit = true
      this.lineList = editTaskInfo.lineList;
      this.taskType = editTaskInfo.taskType;
      for(let key in this.submitObj){
        if(editTaskInfo[key]){
          this.submitObj[key] = editTaskInfo[key]
        }
      }
      for(let key in editTaskInfo.airLineMap){
        this.submitObj.lineList.push(JSON.parse(editTaskInfo.airLineMap[key]))
      }
      this.drawAirLine()
    },
    // 改变架次显示
    changeflightNum(){
      let arr = this.submitObj.lineList.map((item)=>{
        return item.id
      })
      this.$emit("changeflightNum",this.flightNumListValue, arr)
    },
    // 获取设备列表
    getDeviceList(){
      this.$post(`/device/list/${this.nest.id}`).then((res)=>{
        if(res.code == 20000){
          this.originalDeviceList = res.param.list
          this.deviceList = this.toTreeByRecursion(this.originalDeviceList, 'id', 'parentId', 0, 'children')
        } else{
          this.$message.error(res.msg);
        }
      })
    },
    // 把数据整理为树形结构
    toTreeByRecursion ( source = [], idField = 'id', parentIdField = 'parentId', parentIdNoneValue = '', childrenField = 'children') {
      // 对源数据深度克隆
      const cloneData = JSON.parse(JSON.stringify(source))
      return cloneData.filter(parent => {
        if(this.isEdit){   // 如果是修改任务则不让设备做选择
          parent.disabled = true
        }
        // 返回每一项的子级数组
        const branchArr = cloneData.filter(child => parent[idField] === child[parentIdField])
        // 如果存在子级，则给父级添加一个children属性，并赋值，否则赋值为空数组
        if (branchArr.length > 0) {
          parent[childrenField] = branchArr
        } else {
          parent[childrenField] = []
        }
        return parent[parentIdField] === parentIdNoneValue // 返回第一层
      })
    },
    // 选中设备
    changeDevice(currentNode,checkedKeys,halfCheckedNodes,halfCheckedKeys ){
      this.allowSubmit = false
      this.clear()
      let checkNodes = this.$refs.patrolDotTree.getCheckedNodes();  // 选中的节点
      let deviceCheckNodes = checkNodes.filter(item => {
        return !item.children.length
      })
      this.chooseDevice = deviceCheckNodes.map((item)=>{
        return item.id
      })
    },
    // 生成航线
    createAirLine(){
      if(this.isEdit){  // 修改任务状态不允许生成航线
        return
      }
      if(!this.chooseDevice.length){
        this.$message.error("请选择设备");
        return
      }
      this.$emit("airPointList",[])
      this.lineLoading = true
      this.$post('/task/get/dynamic/airline', {
          nestId: this.nest.id,
          deviceIds: this.chooseDevice
        }).then(res => {
        if(res.code == 20000){
          this.submitObj.lineList = res.param.lineLists;
          this.lineList = res.param.lineLists;
          let defaultAlt = Number(res.param.highestAlt.toFixed(0));
          this.$emit('defaultAlt', defaultAlt);
          this.drawAirLine()
        } else {
          this.$message.error(res.msg);
        }
        this.lineLoading = false
      }).catch((err)=>{
        console.log('err: ', err);
        this.lineLoading = false	
      });
    },
    // 画航线
    drawAirLine(){
      // 没有航线就直接返回
      if(!this.submitObj.lineList.length){
        return
      }
      let pointCount = 0  // 总的航点数量
      let predictMiles = 0  // 总的航线总长
      let predictFlyTime = 0  // 总的预计时间
      let photoCount = 0  // 总的拍照数
      this.flightNumListValue = this.submitObj.lineList.map((item,key)=>{
        pointCount = pointCount + Number(item.pointCount)
        predictMiles = predictMiles + Number(item.predictMiles)
        predictFlyTime = predictFlyTime + Number(item.predictFlyTime)
        photoCount = photoCount +  Number(item.photoCount)
        let airLineList = []  // 每项航线的列表
        item.airLineList.forEach((airLine,index)=>{
          airLineList.push(airLine.aircraftLocationLongitude)
          airLineList.push(airLine.aircraftLocationLatitude)
          airLineList.push(airLine.aircraftLocationAltitude)
          if(index == item.airLineList.length - 1){
            this.$emit("airPointList",airLineList, this.flightNumColor[key%this.flightNumColor.length].color, item.id)
          }
        })
        return item.id
      })
      this.allowSubmit = true
    },
    // 保存任务
    submit(){
      this.$confirmBox(`确认设置本航线起降航高（海拔）为 ${this.startStopAlt}m 吗？请注意飞行安全。`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "info",
        closeOnClickModal: true,
      }).then(async () => {
        this.submitObj = { // 提交任务参数
          mold: this.nest.mold,
          unitId: this.nest.unitId,
          identificationType: this.identificationType,//识别类型
          name: this.missionName, // 任务名称
          description: this.description, // 任务描述
          startStopAlt: this.startStopAlt, // 起降高度
          autoFlightSpeed: this.autoFlightSpeed, // 飞行速度
          speed: this.speed,
          taskType: this.taskType, // 动态规划标识
          subType: 1,
          airLineType: 2,  //航线类型
          headingMode: "AUTO",
          nestId: this.nest.id || 1, // 基站ID
          lineList: this.lineList, // 航线列表
          tagId: this.tagId, // 标签
        };
        if(!this.submitObj.name.trim().length){
          this.$message.error("请输入任务名称")
          return
        }
        if(!this.allowSubmit && !this.isEdit){
          this.$message.error("请先对目前选择的设备生成航线后再进行保存任务的操作");
          return
        }
        if(this.isEdit){  // 编辑
          this.$post('/task/update/dynamic/airline', {
                ...this.editTaskInfo,
              ...this.submitObj
            }).then(res => {
            if(res.code == 20000){
              this.$message({
                message: "修改成功",
                type: 'success',
                duration: 2000
              });
              this.$emit('save-success')
            } else {
              this.$message.error(res.msg);
            }
          });
        } else {
          this.$post('/task/save/dynamic/airline', this.submitObj).then(res => {
            if(res.code == 20000){
              this.$message({
                message: "保存成功",
                type: 'success',
                duration: 2000
              });
              this.$emit('save-success')
            } else {
              this.$message.error(res.msg);
            }
          });
        }
      });
    },
    // 清空所有
    allClear(){
      this.$refs.patrolDotTree.setCheckedKeys([]);
      this.allowSubmit = false
      this.clear()
    },
    // 清空已选
    clear(){
      this.flightNumListValue = []
      this.submitObj.lineList = []
      this.chooseDevice = []
      this.$emit("airPointList", [])
    }
  },
}
</script>

<style lang="scss" scoped>
  .dynamic-main {
    height: 3rem;
    .patrolDot_title{
			font-size: 0.14rem;
			padding: 0.16rem 0.16rem .08rem 0.16rem;
		}
    .patrolDot_tree{
      background: none;
      overflow: auto;
      // height: 2.5rem;
      &::-webkit-scrollbar {
        width: 5px;
        height: 5px;
      }
      &::-webkit-scrollbar-thumb {
        border-radius: 5px;
        @include backgroundColor("op2MainColor");
      }
      /deep/ .el-tree-node__label{
        color: #fff;
      }
      /deep/ .el-tree-node__content{
        &:hover{
          background: none;
        }
      }
      /deep/ .el-tree-node__expand-icon{
        @include fontColor("mainColor");
      }
      /deep/ .el-checkbox__input.is-checked .el-checkbox__inner, /deep/ .el-checkbox__input.is-indeterminate .el-checkbox__inner{
        @include backgroundColor("mainColor");
        @include borderColor("mainColor");
        &::after{
          border: 1px solid #051B34;
          border-left: 0;
          border-top: 0;
        }
        &::before{
          background-color: #051B34;
        }
      }
      /deep/ .el-tree-node:focus>.el-tree-node__content{
        background: none;
      }
      /deep/ .is-leaf{
        color: transparent;
      }
    }
    .btn_wrap{
			position: absolute;
			bottom: 0.4rem;
			left: 0;
			right: 0;
			background: #051d28;
			z-index: 1;
			.info{
				color: #fff;
				text-align: center;
				font-size: 0.14rem;
				height: .4rem;
				line-height: .4rem;
				@include backgroundColor("op1MainColor");
			}
			.btn_content{
				background: #051D28;
				padding: 0.16rem;
				display: flex;
				justify-content: space-between;
				text-align: center;
				.btn{
					color: #051D28;
					@include backgroundColor("mainColor");
					border-radius: 4px;
					flex: 1;
					padding: 0.07rem 0;
					cursor: pointer;
					&:nth-child(1){
						margin-right: 0.08rem;
					}
					&.isdisabled{
						color: rgba(255, 255, 255, 0.6);
						background: rgba(86, 92, 91, 0.1);
						border: 1px solid rgba(86, 92, 91, 0.6);
						border-radius: 4px;
						cursor: not-allowed;
					}
				}
			}
		}
    .flightNum{
			position: absolute;
			top: -4rem;
			right: -264px;
			background: rgba(5, 29, 40, 0.8);
			padding: 0.21rem 0.18rem 0.13rem 0.16rem;
			width: 240px;
			box-sizing: border-box;
			.flightNum_item{
				display: flex;
				justify-content: space-between;
				margin-bottom: 0.08rem;
				i{
					font-size: 16px;
					@include fontColor("mainColor");
				}
				/deep/ .el-checkbox{
					color: #fff;
				}
				/deep/ .el-checkbox__label{
					white-space:nowrap;
					overflow:hidden;
					text-overflow:ellipsis;
					width: 165px;
					vertical-align: top;
				}
				/deep/ .el-checkbox__input.is-checked+.el-checkbox__label{
					color: #fff;
				}
				/deep/ .el-checkbox__inner{
					display: inline-block;
					border: none;
					background: url("../../../images/icon_hide.png") no-repeat 0 0;
					width: 18px;
					height: 18px;
					&::after{
						border: none;
					}
				}
				/deep/ .el-checkbox__input.is-checked .el-checkbox__inner, .el-checkbox__input.is-indeterminate .el-checkbox__inner{
					border: none;
					background: url("../../../images/icon_show.png") no-repeat 0 0;
					width: 18px;
					height: 18px;
					&::after{
						border: none;
					}
				}
				.flightNum_info{
					color: #fff;
					font-size: 14px;
					
				}
			}
			.yellow{
				/deep/ .el-checkbox__label{
					color: #FFDD00 !important;
				}
			}
			.blue{
				/deep/ .el-checkbox__label{
					@include fontColor("mainColor", important);
				}
			}
			.green{
				/deep/ .el-checkbox__label{
					color: #3AC932 !important;
				}
			}
		}
  }
</style>