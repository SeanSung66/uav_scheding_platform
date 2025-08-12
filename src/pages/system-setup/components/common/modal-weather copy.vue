<template>
  <div class="modal-weather">
    <div class="modal-input-title">
      <span>规则名称</span>
    </div>
    <div class="modal-input-box">
      <el-input
        placeholder="请输入规则名称"
        v-model="form.name"
      ></el-input>
    </div>
    <div class="modal-input-title">
      <span>时间</span>
      <el-checkbox
        v-model="form.isEveryYear" @change="changeIsEveryYear"
        >每年生效</el-checkbox
      >
    </div>
    <div class="modal-input-box">
      <!-- <el-date-picker v-if="form.isEveryYear" style="width:100%"
        popper-class="noyear" key="noyear"
        v-model="times"
        type="daterange"
        size="mini"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        format="MM-dd"
        @focus="openDatePop"
        @change="changeDate">
      </el-date-picker> -->
      <div v-if="form.isEveryYear" class="noyear">
        <el-input-number v-model="startMonth" size="small" :controls="false" :min="1" :max="12" style="margin-right: 0.1rem"></el-input-number>月
        <el-input-number v-model="startDay" size="small" :controls="false" :min="1" :max="31" style="margin-right: 0.1rem"></el-input-number>日
        <pre>  至  </pre>
        <el-input-number v-model="endMonth" size="small" :controls="false" :min="1" :max="12" style="margin-right: 0.1rem"></el-input-number>月
        <el-input-number v-model="endDay" size="small" :controls="false" :min="1" :max="31" style="margin-right: 0.1rem"></el-input-number>日
      </div>
      <el-date-picker style="width:100%" v-else
        class="date-picker" key="hasyear"
        v-model="times"
        type="daterange"
        size="mini"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="yyyy-MM-dd"
        @change="changeDate">
      </el-date-picker>
    </div>
    <div class="modal-input-title">
      <span>天气</span>
    </div>
    <div class="modal-input-box">
      <div class="weather_item" :class="{active_weathertype: form.waringType == item.value}" v-for="(item,index) in weatherOptions" :key="index" @click="changeWeatherType(item)">{{item.label}}</div>
      <div class="weather_type">
        <el-select filterable v-model="weatherRange" @change="weatherRangeSelect">
          <el-option v-for="(item, i) in rangeTypeList" :key="i" :label="item.label" :value="item.value"></el-option>
        </el-select>
        <input v-if="weatherRange==1 || weatherRange==0" v-model="form.waringLeft"/>
        <input v-if="weatherRange==2" v-model="form.waringRight"/>
        <span class="jinghao">{{form.waringType=='1'?'mm':form.waringType=='2'?'m/s':form.waringType=='3'?'℃':'mm'}}</span>
        <span v-if="weatherRange==0" class="separator">至</span>
        <div class="endInput">
          <input v-if="weatherRange==0" v-model="form.waringRight"/>
          <span v-if="weatherRange==0" class="jinghao">{{form.waringType=='1'?'mm':form.waringType=='2'?'m/s':form.waringType=='3'?'℃':'mm'}}</span>
        </div>
      </div>
    </div>
    <div class="modal-input-title">
      <span>提示文字</span>
    </div>
    <div class="modal-input-box">
      <el-input
        placeholder="请输入提示文字"
        v-model="form.warningText"
      ></el-input>
    </div>
    <div class="modal-input-title">
      <span>单位</span>
    </div>
    <div class="tree-nest-content">
      <div class="checkall">
        <el-checkbox v-model="checkedAllUnit" @change="checkAllUnit">全选</el-checkbox>
        <!-- <el-input placeholder="搜索单位" suffix-icon="el-icon-search" v-model="unitSearchParam"></el-input> -->
      </div>
      <el-tree
        ref="tree"
        node-key="id"
        default-expand-all
        :props="defaultProps"
        :show-checkbox="showCheckbox"
        :default-checked-keys="treeDefaultsCheckedKeys"
        :data="unitList"
        @check-change="handleCheckUnit"
      ></el-tree>
    </div>
    <!-- <div class="modal-input-header">
    </div> -->

    <div class="dialog-btn">
      <el-button size="mini" @click="resetDialog">重置</el-button>
      <el-button :disabled="requesting"
        size="mini"
        @click="saveDialog"
        >保存</el-button
      >
    </div>
  </div>
</template>

<script>
export default {
  props: {
    unitList: Array,
    editInfo: Object,
  },
  data() {
    return {
      form: {
        waringType: 1
      },
      defaultProps: {
        label: "name",
      },
      requesting: false,
      times: undefined, // 设为null会报错
      showCheckbox: true,
      checkedAllUnit: false, // 单位全选按钮是否勾选
      treeDefaultsCheckedKeys: [],
      selectedUnits: [], // 选中的单位id
			weatherRange: 0,
			rangeTypeList: [
				{label: '范围', value: 0},
				{label: '大于', value: 1},
				{label: '小于', value: 2},
			],
			weatherOptions: [
				{label: '雨量', value: 1,},
				{label: '风速', value: 2,},
				{label: '温度', value: 3,},
			],
      unitSearchParam: '',
      startMonth: '',
      startDay: '',
      endMonth: '',
      endDay: '',
      titleList: document.querySelector('.noyear .el-date-range-picker__header > div')
    };
  },
  watch: {
    selectedUnits(val) {
      if (val) {
        setTimeout(() => {
          this.$refs.tree.setCheckedKeys(this.selectedUnits);
          if (this.unitList && this.selectedUnits && (this.selectedUnits.length == this.unitList.length)) {
            this.checkedAllUnit = true
          } else {
            this.checkedAllUnit = false
          }
        }, 0)
      }
    },
    titleList: {
      handler(val) {
        this.$nextTick(() => {
            // 点击前一个月
            let prevBtn = document.querySelector(
                '.noyear .el-date-range-picker__header>button');
            prevBtn.addEventListener('click', (e) => {
              console.log('e: ', e);
                // this.openDatePop()
            })
        })
        this.$nextTick(() => {
            // 点击后一个月
            let prevBtn = document.querySelector(
                '.noyear .el-date-range-picker__header>button');
            prevBtn.addEventListener('click', () => {
                // this.openDatePop()
            })
        })

        console.log('val: ', val);
        let titleList = document.querySelectorAll('.noyear .el-date-range-picker__header > div'), 
        btnList = document.querySelectorAll('.noyear .el-date-range-picker__header > button')
        console.log('btnList: ', btnList);
        titleList && titleList.forEach(title => {
          let textArr = title && title.innerHTML.split(' ')
          console.log('title: ', title);
          if (textArr && textArr.length == 4) {
            title.innerHTML = textArr[2] + ' ' + textArr[3]
          }
        })
        if (btnList && btnList.length) {
          btnList[0].style.display = 'none'
          btnList[2].style.display = 'none'
        }
      },
      deep: true
    }
  },
  mounted() {
    console.log('this.editInfo: ', this.editInfo);
    if (this.editInfo.id) {
      this.$get(`/earlyWarning/info/${this.editInfo.id}`).then(res => {
				let data = res.param && res.param.result
				data.waringLeft = data.waringLeft || data.waringLeft == 0 ? data.waringLeft : null
				data.waringRight = data.waringRight || data.waringRight == 0 ? data.waringRight : null
				if ((data.waringLeft != null && data.waringRight != null) || (data.waringLeft == null && data.waringRight == null)) {
					this.weatherRange = 0
				} else if (data.waringLeft != null && data.waringRight == null) {
					this.weatherRange = 1
				} else if (data.waringLeft == null && data.waringRight != null) {
					this.weatherRange = 2
				}
				data.isEveryYear = Boolean(data.isEveryYear)
        if (data.isEveryYear && data.earlyWarningDate) {
          let temp = data.earlyWarningDate.split(' ')[0]
          this.startMonth = temp.split('-')[1]
          this.startDay = temp.split('-')[2]
          console.log('this.startDay: ', this.startDay);
        }
        if (data.isEveryYear && data.earlyWarningDateEnd) {
          let temp = data.earlyWarningDateEnd.split(' ')[0]
          this.endMonth = temp.split('-')[1]
          this.endDay = temp.split('-')[2]
        }
        if (!data.isEveryYear) {
          this.times = [data.earlyWarningDate, data.earlyWarningDateEnd]
        }
				data.unitList && data.unitList.forEach(unit => {
          this.selectedUnits.push(unit.id)
        })
        // this.$refs.tree.setCheckedKeys(this.selectedUnits);
				this.form = data
			})
    } else {
      this.form = {waringType: 1}
    }
  },
  methods: {
    changeIsEveryYear(){
      this.times = undefined
      this.startMonth = undefined
      this.startDay = undefined
      this.endMonth = undefined
      this.endDay = undefined
      this.form.earlyWarningDate = null
      this.form.earlyWarningDateEnd = null
    },
    weatherRangeSelect(){
      this.form.waringRight = ''
      this.form.waringLeft = ''
    },
    openDatePop() {
      console.log('document.querySelectorAll ', document.querySelectorAll('.noyear .el-date-range-picker__header>div'));
      let titleList = document.querySelectorAll('.noyear .el-date-range-picker__header>div'), 
        btnList = document.querySelectorAll('.noyear .el-date-range-picker__header>button')
        console.log('btnList: ', btnList);
        this.titleList = titleList
      titleList && titleList.forEach(title => {
        let textArr = title && title.innerHTML.split(' ')
        console.log('title: ', title);
        if (textArr && textArr.length == 4) {
          title.innerHTML = textArr[2] + ' ' + textArr[3]
        }
      })
      if (btnList && btnList.length) {
        btnList[0].style.display = 'none'
        btnList[2].style.display = 'none'
        btnList[1].addEventListener('click', (e) => {
          let textArr = this.titleList[0] && this.titleList[0].innerHTML.split(' ')
          this.titleList[0].innerHTML = (+textArr[0] + 1) + ' ' + textArr[1]
        })
        btnList[3].addEventListener('click', (e) => {
          let textArr = this.titleList[1] && this.titleList[1].innerHTML.split(' ')
          this.titleList[1].innerHTML = (+textArr[0] + 1) + ' ' + textArr[1]
        })
      }
    },
    changeDate(date, dateString) {
      console.log('date, dateString: ', date, dateString);
      this.form.earlyWarningDate = date && date[0]
        ? date[0] + ' ' + ("00:00:00")
        : null;
      this.form.earlyWarningDateEnd = date && date[1]
        ? date[1] + ' ' + ("23:59:59")
        : null;
    },
    changeWeatherType(item) {
      this.form.waringType = item.value
    },
    checkAllUnit() {
      this.selectedUnits = []
      if (this.checkedAllUnit) {
        this.unitList && this.unitList.forEach(unit => {
          this.selectedUnits.push(unit.id)
        })
      }
      // this.$refs.tree.setCheckedKeys(this.selectedUnits);
    },
    handleCheckUnit() {
      this.selectedUnits = this.$refs.tree.getCheckedKeys();
      // if (this.selectedUnits && (this.selectedUnits.length == this.unitList.length)) {
      //   this.checkedAllUnit = true
      // } else {
      //   this.checkedAllUnit = false
      // }
    },
    saveDialog() {
      this.requesting = true
      if (this.form.isEveryYear) {
        this.form.earlyWarningDate = `2021-${this.startMonth < 10 ? 0 : ''}${this.startMonth}-${this.startDay < 10 ? 0 : ''}${this.startDay} 00:00:00`
        this.form.earlyWarningDateEnd = `2021-${this.endMonth < 10 ? 0 : ''}${this.endMonth}-${this.endDay < 10 ? 0 : ''}${this.endDay} 23:59:59`
        console.log('this.form.earlyWarningDate: ', this.form.earlyWarningDate, this.form.earlyWarningDateEnd);
      }
			let data = JSON.parse(JSON.stringify(this.form)), weather = [this.form.waringLeft || '', this.form.waringRight || '']
			!data.id ? data.state = 1 : '' // 启用
      data.unitIds = this.selectedUnits
        console.log('this.form.isEveryYear: ', this.form.isEveryYear);
			data.isEveryYear = Number(data.isEveryYear)
			this.$post(`/earlyWarning/${data.id?'update':'save'}`, data).then(res => {
        this.requesting = false
				if (res.code == 20000) {
					this.$message.success(`${data.id?'编辑':'添加'}成功`);
					this.$emit('closeModal')
				}
			})
    },
    resetDialog() {
      this.form = {waringType: 1, isEveryYear: 0}
      this.times = undefined
      this.startMonth = undefined
      this.startDay = undefined
      this.endMonth = undefined
      this.endDay = undefined
      this.selectedUnits = []
    },
  },
};
</script>

<style lang="scss">
.message-zindex {
  z-index: 8888 !important;
}

.modal-weather {
  margin-top: -.2rem;
  .modal-input-title {
    display: flex;
    justify-content: space-between;
    margin: 0.15rem 0 .08rem;
    span {
      color: rgba(255, 255, 255, 1);
    }
  }
  .modal-input-box {
    .noyear  {
      display: flex;
      align-items: center;
      color: white;
    }
    .el-input {
      background-color: #051d28;
      .el-input__inner {
        color: rgba(255, 255, 255, 1);
        @include borderSolid(1px, "op2MainColor");
        background-color: #051d28 !important;
      }
    }

    .el-select {
      width: 100%;
    }
    .el-range-separator, .el-range-input {
      color: white;
    }

    .weather_item {
      display: inline-block;
      border: 1px solid rgba(255, 255, 255, 0.6);
      padding: 4px 8px;
      cursor: pointer;
    }
    .active_weathertype {
      @include borderSolid(1px, "op6MainColor");
      @include fontColor("mainColor");
    }
    .weather_type {
      margin-top: 10px;
      margin-bottom: 10px;
      .el-select {
        width: 60px;
        margin-right: 15px;
        .el-input {
          width: 60px;
        }
      }
      input {
        @include borderSolid(1px, "op2MainColor");
        background: none;
        width: 5vw;
        height: 1.9vw;
        color: white;
      }
      .jinghao{
        position: absolute;
        width: 36px;
        height: 2.2vw;
        line-height: 2.2vw;
        text-align: center;
        color: #FFFFFF;
        font-size: 13px;
        background:rgba(0,198,255,0.1);
        // @include borderSolidLeft(2px, "mainColor");
        opacity:1;
      }
      .separator {
        color: rgb(255, 255, 255);
        left: 50px;
        display: inline-block;
        position: relative;
      }
      .endInput {
        display: inline-block;
        position: relative;
        left: 60px;
      }
    }
  }
  .modal-textarea-box {
    .el-textarea {
      background-color: #051d28;
      .el-textarea__inner {
        color: rgba(255, 255, 255, 1);
        @include borderSolid(1px, "op2MainColor");
        background-color: #051d28 !important;
      }
    }
  }
  .tree-nest-content {
    padding: 10px;
    @include borderSolid(1px, "op2MainColor");
    .checkall {
      // padding: .06rem;
      .el-checkbox__label {
        color: white;
      }
    }
    .el-tree {
      background: transparent;
      color: rgba(255, 255, 255, 1);
      .el-tree-node:focus {
        > .el-tree-node__content {
          @include backgroundColor("op2MainColor");
        }
      }
      .el-tree-node__content {
        &:hover {
          @include backgroundColor("op2MainColor");
        }
      }

      .el-checkbox__inner {
        @include borderColor("op6MainColor");
        background-color: transparent;
      }

      .el-checkbox__input.is-checked .el-checkbox__inner,
      .el-checkbox__input.is-indeterminate .el-checkbox__inner {
        @include backgroundColor("mainColor");
        @include borderColor("op6MainColor");
        &::after {
          border-color: #000;
        }
      }

      .el-checkbox__input.is-indeterminate .el-checkbox__inner {
        &::before {
          background-color: #000;
        }
      }

      .el-checkbox__input.is-focus .el-checkbox__inner {
        @include borderColor("op6MainColor");
      }
      
      .el-tree-node__expand-icon {
        display: none
      }
    }
  }
  .dialog-btn {
    margin-top: 0.24rem;
    text-align: right;
    .el-button {
      @include backgroundColor("mainColor");
      color: #000 !important;
      padding-left: 0.3rem;
      padding-right: 0.3rem;
    }
  }
}
</style>