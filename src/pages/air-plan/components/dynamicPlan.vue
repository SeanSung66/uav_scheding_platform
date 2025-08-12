<template>
  <div class="mainList">
	  	<img :src="require('../components/images/'+$store.state.themes+'/clear-default.svg')" v-if="allowSubmit" class="clear_btn" title="清空航点" @click="allClear"/>
		<AirHeader @go-back="goBack">
			<slot>动态规划</slot>
		</AirHeader>
		<AirMissionInfo :createInfo="submitObj" @changeMisstion="changeMisstion"></AirMissionInfo>
		<!-- 标签筛选 -->
		<TagSelecter
			:groupData="groupData"
			:defaultTagId="submitObj.tagId"
			@click="chooseTag"
		/>
		<div class="flySet">
			<div class="set-progress">
				<div class="pro-txt">起降高度（海拔）</div>
				<div class="pro-div">
					<div class="pro-btn" @click="decrease('startStopAlt',10)"><span>-</span></div>
					<el-slider
						v-model="submitObj.startStopAlt"
						:min="minStartStopAlt"
						:max="maxStartStopAlt"
						:step="0.1"
						:show-tooltip="false"
					>
					</el-slider>
					<div class="pro-btn" @click="increase('startStopAlt',500)"><span>+</span></div>
					<div>
						<el-input-number
							size="mini"
							v-model="submitObj.startStopAlt"
							:max="500"
							class="pro-input"
							:controls="false"
						/>
						<span>m</span>
					</div>
				</div>
			</div>
			<div class="set-progress">
				<div class="pro-txt">往返速度</div>
				<div class="pro-div">
					<div class="pro-btn" @click="decrease('autoFlightSpeed',1)"><span>-</span></div>
					<el-slider
						v-model="submitObj.autoFlightSpeed"
						:min="1"
						:max="15"
						:step="0.1"
						:show-tooltip="false"
					>
					</el-slider>
					<div class="pro-btn" @click="increase('autoFlightSpeed',15)"><span>+</span></div>
					<div>
						<el-input-number
							size="mini"
							v-model="submitObj.autoFlightSpeed"
							:max="500"
							class="pro-input"
							:controls="false"
						/>
						<span>m/s</span>
					</div>
				</div>
			</div>
			<div class="set-progress">
				<div class="pro-txt">飞行速度</div>
				<div class="pro-div">
					<div class="pro-btn" @click="decrease('speed',1)"><span>-</span></div>
					<el-slider
						v-model="submitObj.speed"
						:min="1"
						:max="15"
						:step="0.1"
						:show-tooltip="false"
					>
					</el-slider>
					<div class="pro-btn" @click="increase('speed',15)"><span>+</span></div>
					<div>
						<el-input-number
							size="mini"
							v-model="submitObj.speed"
							:max="500"
							class="pro-input"
							:controls="false"
						/>
						<span>m/s</span>
					</div>
				</div>
			</div>
			<!-- <div class="flySet_item">
				<div class="flySet_info">起降高度</div>
				<el-input-number v-model="submitObj.startStopAlt" :disabled="isEdit" size="mini" controls-position="right" :min="1"></el-input-number>
				<span class="flySet_unit">m</span>
			</div>
			<div class="flySet_item">
				<div class="flySet_info">飞行速度</div>
				<el-input-number v-model="submitObj.autoFlightSpeed" :disabled="isEdit" size="mini" controls-position="right" :min="1"></el-input-number>
				<span class="flySet_unit">m/s</span>
			</div> -->
		</div>
		<div class="patrolDot_title">选择巡检点</div>
		<el-tree
			class="patrolDot_tree"
			node-key="id"
			ref="patrolDotTree"
			v-loading="lineLoading"
			:data="deviceList"
			:props="defaultProps"
			:default-checked-keys="defaultDeviceKeys"
			show-checkbox
			@check="changeDevice">
		</el-tree>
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
		<div class="btn_wrap">
			<div class="info" v-if="chooseDevice.length">已选{{chooseDevice.length}}个设备</div>
			<div class="btn_content">
				<span class="btn" :style="{'width': $isOperation() ? '31%' : '45%'}" @click="createAirLine" :class="isEdit || lineLoading?'isdisabled':''" >生成航线 <i class="el-icon-loading" v-if="lineLoading"></i></span>
				<span class="btn" v-if="$isOperation() && mold===0" @click="submit('perform')">保存并执行</span>
				<span class="btn" :style="{'width': $isOperation() ? '31%' : '45%'}" @click="submit('save')">保存</span>
			</div>
		</div>
  </div>
</template>

<script>
	import AirHeader from "./common/airHeader"
	import AirMissionInfo from "./common/airMissionInfo"
	import TagSelecter from './common/tagSelecter.vue'
  import { hopRoute } from './js/hopRoute'
	export default {
		props: {
			editTaskInfo: {
				default: function () {
					return {};
				},
				type: Object,
			},
			nest: {
				default: function () {
					return {};
				},
				type: Object,
			},
			editNestId: {
				type: Number,
				default: 1
			},
			unitId: {
				type: Number,
				default: -1
      },
      mold: Number,
			createInfo: Object,
		},
		data(){
			return{
				submitObj:{ // 提交任务参数
					mold: null,
					unitId: null,
					name: "", // 任务名称
					description:"", // 任务描述
					startStopAlt: 60, // 起降高度
					autoFlightSpeed: 4, // 飞行速度
					speed: 4,
					taskType: 4, // 动态规划标识
					airLineType: 2,  //航线类型
					headingMode: "AUTO",
					nestId: this.editNestId || 1, // 基站ID
					lineList: [], // 航线列表
					tagId: null, // 标签
				},
				minStartStopAlt: 0,
				maxStartStopAlt: 500,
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
		mounted(){
			this.getDeviceList()
			this.getGroupList(this.editNestId);
			if (this.editTaskInfo.id) {  // 编辑
				this.handleEditTaskInfo()
			} else {
				this.submitObj.name = this.createInfo.name;
			};
			this.submitObj.mold = this.mold;
			this.submitObj.unitId = this.unitId;
		},
		methods:{
			// 筛选标签
			chooseTag(value) {
				this.submitObj.tagId = value.id;
			},
			// 获取标签列表
			getGroupList(id) {
				this.groupData = [];
				this.$post("/sysTag/listSysTagBy", {
				  nestId: id,
					unitId: this.unitId === -1 ? undefined : this.unitId
				}).then(res => {
					if (res.code == 20000) {
						let sysTagEntityList = res.param.sysTagEntityList;
						sysTagEntityList.forEach(item => {
							this.groupData.push({
								name: item.name,
								id: item.id,
								seq: item.seq
							})
						});
						function compare(property){
							return function(a, b){
								var value1 = a[property];
								var value2 = b[property];
								return value1 - value2;
							}
						};
						this.groupData = this.groupData.sort(compare('seq'));
						this.groupData.splice(0, 0, {name: '不添加标签', id: null})
					};
				})
			},
			// 增加
			increase(type, max){
				this.submitObj[type] = this.submitObj[type] >= max ? max : this.submitObj[type]+1
			},
			// 减少
			decrease(type, min){
				this.submitObj[type] = this.submitObj[type] <= min ? min : this.submitObj[type]-1
			},
			// 编辑
			handleEditTaskInfo(){
				this.isEdit = true
				// console.log(this.editTaskInfo);
				if (this.editTaskInfo.highestAlt) {
					this.minStartStopAlt = Number(this.editTaskInfo.highestAlt.toFixed(0));
					this.maxStartStopAlt = Number(this.editTaskInfo.highestAlt.toFixed(0))+500;
				}
				for(let key in this.submitObj){
					if(this.editTaskInfo[key]){
						this.submitObj[key] = this.editTaskInfo[key]
					}
				}
				for(let key in this.editTaskInfo.airLineMap){
					this.submitObj.lineList.push(JSON.parse(this.editTaskInfo.airLineMap[key]))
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
				this.$post(`/device/list/${this.submitObj.nestId}`).then((res)=>{
					if(res.code == 20000){
						this.originalDeviceList = res.param.list
						this.deviceList = this.toTreeByRecursion(this.originalDeviceList,'id', 'parentId', 0, 'children')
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
			// 获取任务名字和描述
			changeMisstion(mission){
				this.submitObj.name = mission.name
				this.submitObj.description = mission.description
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
						nestId: this.submitObj.nestId,
						deviceIds: this.chooseDevice
					}, { "Content-type": "application/json" }
					).then(res => {
					if(res.code == 20000){
						this.submitObj.lineList = res.param.lineLists;
						this.submitObj.startStopAlt = Number(res.param.highestAlt.toFixed(0));
						this.minStartStopAlt = Number(res.param.highestAlt.toFixed(0));
						this.maxStartStopAlt = Number(res.param.highestAlt.toFixed(0))+500;
						// console.log(this.minStartStopAlt);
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
				this.$emit("showInfoBox",{
					pointCount,
					predictMiles,
					predictFlyTime,
					photoCount
				})
			},
			// 保存任务
			submit(value){
				this.$confirmBox(`确认设置本航线起降航高（海拔）为 ${this.submitObj.startStopAlt}m 吗？请注意飞行安全。`, "提示", {
					confirmButtonText: "确定",
					cancelButtonText: "取消",
					type: "info",
					closeOnClickModal: true,
				}).then(async () => {
					// if(this.isEdit){
					// 	this.$message.error("动态规划暂时不支持修改任务")
					// 	return
					// }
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
							if(value == 'perform'){
												this.$router.push(hopRoute(this.nest,res.param.taskId))
											}else{
												this.goBack();
											}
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
											if(value == 'perform'){
												this.$router.push(hopRoute(this.nest,res.param.taskId))
											}else{
												this.goBack();
											}
						} else {
							this.$message.error(res.msg);
						}
						});
					}
				});
				
			},
			// 返回
			goBack(){
				this.allClear()
				this.$emit('showPlan', true)
			},
			// 清空所有
			allClear(){
				this.$refs.patrolDotTree.setCheckedKeys([]);
				this.allowSubmit = false
				this.clear()
			},
			// 清空已选
			clear(){
				this.$emit("showInfoBox")
				this.flightNumListValue = []
				this.submitObj.lineList = []
				this.chooseDevice = []
				this.$emit("airPointList",[])
			}
		},
		components:{
			AirHeader,
			AirMissionInfo,
			TagSelecter
		}
	}
</script>

<style lang="scss" scoped>
	::-webkit-scrollbar {display:none}
	.mainList {
		height: 100%;
		width: 100%;
		position: relative;
		.clear_btn{
			position: fixed;
			top: 0.8rem;
			right: 0.16rem;
			cursor: pointer;
		}
		.flySet{
			padding: 0.16rem;
			@include borderSolidBottom(1px, "op2MainColor");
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
					/deep/ .el-input{
						height: 15px;
						line-height: 15px;
					}
					/deep/ .el-input__inner{
						// width: calc(100% - 50px);
						background: none;
						border: none;
						padding: 0 5px;
						height: 15px;
						line-height: 15px;
						@include fontColor("mainColor");
						// height: 0.32rem;
					}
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
			.flySet_item{
				&:first-child{
					margin-bottom: 0.1rem;
				}
				.flySet_info{
					color: #fff;
					margin-bottom: 0.08rem;
					font-size: 14px;
				}
				/deep/ .el-input-number{
					width: calc(100% - 50px);
					background: none;
					// height: 0.32rem;
				}
				/deep/ .el-input-number__increase, .el-input-number__decrease{
					border-radius: 0;
					background: none;
					width: 16px;
					@include borderSolidLeft(1px, "op2MainColor");
					i{
						@include fontColor("mainColor");
					}
				}
				/deep/ .el-input-number__increase{
					@include borderSolidBottom(1px, "op2MainColor");
				}
				/deep/ .el-input__inner{
					// background: #051D28;
					border-radius: 0;
					@include borderSolid(1px, "op2MainColor");
					@include fontColor("mainColor");
				}
				.flySet_unit{
					height: 26px;
					line-height: 26px;
					display: inline-block;
					padding: 0 10px;
					text-align: center;
					@include backgroundColor("op1MainColor");
					@include borderSolid(1px, "op2MainColor");
					border-left: none;
				}
			}
		}
		.patrolDot_title{
			font-size: 14px;
			padding: 0.16rem 0.16rem .08rem 0.16rem;
		}
		// .patrolDot{
		// 	padding: 0.16rem;
		// 	font-size: 14px;
			.patrolDot_tree{
				background: none;
				overflow: auto;
				height: calc(100% - 6.7rem);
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
				/deep/ .el-checkbox__input.is-checked .el-checkbox__inner,/deep/ .el-checkbox__input.is-indeterminate .el-checkbox__inner{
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
		// }
		.flightNum{
			position: absolute;
			top: 0.08rem;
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
					background: url("./images/icon_hide.png") no-repeat 0 0;
					width: 18px;
					height: 18px;
					&::after{
						border: none;
					}
				}
				/deep/ .el-checkbox__input.is-checked .el-checkbox__inner, .el-checkbox__input.is-indeterminate .el-checkbox__inner{
					border: none;
					background: url("./images/icon_show.png") no-repeat 0 0;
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
		.btn_wrap{
			position: absolute;
			bottom: 0.03rem;
			left: 0;
			right: 0;
			background: #051d28;
			z-index: 1;
			.info{
				color: #fff;
				text-align: center;
				font-size: 14px;
				height: .4rem;
				line-height: .4rem;
				@include backgroundColor("op1MainColor");
			}
			.btn_content{
				background: #051D28;
				padding: 0.06rem;
				display: flex;
				justify-content: space-around;
				text-align: center;
				.btn{
					@include bgUrl("./images/", "/save_btn.png");
					background-repeat: no-repeat;
					background-size: 100% 100%;
					height: .32rem;
					line-height: .32rem;
					width: 31%;
					color: #fff;
					cursor: pointer;
					&.isdisabled{
						cursor: not-allowed;
					}
				}
			}
		}
	}
</style>
<style lang="scss">
	.flight_popper{
		background: #051D28;
		border: 1px solid #051D28;
		color: #fff;
		.popper__arrow{
			border-right-color: #051D28 !important;
			&::after{
				border-right-color: #051D28 !important;
			}
			
		}
	}
</style>