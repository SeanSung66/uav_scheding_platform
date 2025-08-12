<template>
	<el-dialog
		custom-class="hiddenFooter"
		title="识别记录"
		width="600px"
		:visible.sync="isShowAIRecord"
		:close-on-press-escape="false"
		:before-close="closed"
	>
		<div class="record">
			<el-table
				:data="sessionList"
				border
				style="width: 100%">
				<el-table-column
					label="类型">
					<template slot-scope="scope">{{ listMsg[scope.row.type].name }}</template>
				</el-table-column>
				<el-table-column
					prop="totalNum"
					label="识别数量">
				</el-table-column>
				<el-table-column
					label="进度">
					<template slot-scope="scope">{{ scope.row.progress.toFixed(2) * 100 }}%</template>
				</el-table-column>
				<el-table-column
					label="创建时间"
					width="180">
					<template slot-scope="scope">{{ getCreated(scope.row.createdTime) }}</template>
				</el-table-column>
			</el-table>
		</div>
	</el-dialog>
</template>

<script>
export default {
	name: "AIRecord",
	props:{
		tabType:{
			type: Number,
			default: 0			
		},
		isShowAIRecord:{
			type: Boolean,
			default: false
		},
		refresh:{
			type: Boolean,
			default: false,
		}
	},
  data() {
    return {
			listMsg: [{
				listName: "defectingAIList",
				name: "缺陷识别"
			}, {
				listName: "meterReadingAIList",
				name: "表计读数"
			}, {
				listName: "thermometryAIList",
				name: "红外测温"
			}],
			sessionList: [], 
    };
  },
  computed: {
		// 获取创建时间
		getCreated(){
			return function(time){
        return this.format(time)
      }
		}
	},
  watch: {
		refresh(){
			this.getSessionList()
		}
	},
  mounted() {
		this.getSessionList()
	},
  methods: {
		// 获取sessionStorage的AI列表
		getSessionList(){
			let name = this.listMsg[this.tabType].listName
			this.sessionList = JSON.parse(sessionStorage.getItem(name)) || []
		},
		closed(){
			this.$emit("update:isShowAIRecord", false)
		},
		// 转换日期
		format(date){
		 //time是整数，否则要parseInt转换
			let time = new Date(date);
			let y = time.getFullYear();
			let m = time.getMonth()+1;
			let d = time.getDate();
			let h = time.getHours();
			let mm = time.getMinutes();
			let s = time.getSeconds();
			return y+'-'+this.toDouble(m)+'-'+this.toDouble(d)+' '+this.toDouble(h)+':'+this.toDouble(mm)+':'+this.toDouble(s);
		},
		// 补0
		toDouble(m){
			return m < 10 ? '0' + m : m 
		}
	},
};
</script>

<style lang="scss" scoped>
.record {
  transition: transform 0.6s;
  border-radius: 4px;
  background-color: #051d28;
  color: #fff;
	max-height: 5rem;
	overflow: hidden;
	overflow-y: auto;
	&::-webkit-scrollbar {
		display: none;
	}
}
</style>