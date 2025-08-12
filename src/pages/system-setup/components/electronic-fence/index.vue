<template>
  <div class="fence-container">
    <UnitList @click="handleClickUnit" />
    <div class="fence-right">
      <div class="list-container">
        <FenceList
          ref="fenceList"
          :editMode="editMode"
          :unitId="unitId"
          @initFence="handleInitFence"
          @clickFence="handleClickFence"
          @deleteFence="handleDeleteFence"
          @changeShow="handleChangeShow"
          @bufferRange="handleBufferRange"
          @changeName="handleChangeName"
        ></FenceList>
      </div>
      <Earth
        ref="earth"
        :haveLayer="true"
        :nestLists="nestLists"
        :banRange="banRange"
        :suitRange="suitRange"
        @finishFlyAreaEdit="saveFlyArea"
      ></Earth>
      <div class="edit-btn">
        <div :class="['btn-item', {'active': editMode == item.mode}]" v-for="(item, i) in modeList" :key="i" @click="changeFenceMode(item)">
          <img :src="require(`./images/${item.mode}_${editMode == item.mode ? 'black' : $store.state.themes}.svg`)" alt="">
          <span>{{item.name}}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import UnitList from "../common/unit-list.vue";
import FenceList from './components/fenceList.vue';
import Earth from '../../../air-plan/components/earth-center.vue';

export default {
  data() {
    return {
      unitId: null,
      editMode: 'disable',
      banRange: 5, 
      suitRange: 2,
      fenceObj: {
        'disable': {
          name: '禁飞区',
          type: 2,
        },
        'enable': {
          name: '适航区',
          type: 1,
        }
      },
      modeList: [
        {
          name: '禁飞区',
          mode: 'disable',
        },{
          name: '适航区',
          mode: 'enable',
        }
      ],
      nestLists: [],
    }
  },
  watch: {
    editMode(val) {
      this.$refs.earth.changeFlyAreaEditMode(val);
    },
  },
  components: {
    UnitList,
    FenceList,
    Earth,
  },
  methods: {
    // 获取机巢列表,地图上添加机巢
    getNestList() {
      this.$get("/nest/list/nest/region").then(res => {
        const { code, param: { list } } = res;
        if (code == 20000) {
          this.nestLists = list.map(item => {
            item.nestStatus = 0;
            return item
          })
        }
      });
    },
    // 点击单位
    handleClickUnit(id) {
      this.unitId = id;
    },
    // 切换编辑模式
    changeFenceMode(item) {
      this.editMode = item.mode
    },
    // 保存
    async saveFlyArea(key, coordList) {
      let data = {
        unitId: this.unitId,
        name: `新建${this.fenceObj[this.editMode].name}`,
        state: 1,
        type: this.fenceObj[this.editMode].type,
        coordinate: coordList.toString(),
      }
      const { code, msg, param: { id }} = await this.$post('/electronicFence/add', data);
      if (code == 20000) {
        this.$refs.fenceList.addFence(key, id);
      } else {
        this.$message.error(msg, 2000);
      }
    },
    // 点击
    handleClickFence({ key }) {
      this.$refs.earth.flytoFence(key);
    },
    // 删除
    handleDeleteFence({ key }) {
      this.$refs.earth.deleteFence(key);
    },
    // 切换显示状态
    handleChangeShow(key) {
      this.$refs.earth.changeFenceShow({
        key
      });
    },
    // 初始化围栏
    handleInitFence(fenceList, banRange, suitRange) {
      setTimeout(() => {
        this.$refs.earth.deleteFence();
        fenceList.forEach(item => {
          this.$refs.earth.addFence({
            ...item,
            pointList: item.coordinate.split(',').map(item => {
              return Number(item)
            }),
            banRange,
            suitRange,
          })
        })
      }, 500);
    },
    // 缓冲区数值
    handleBufferRange({ banRange, suitRange }) {
      this.banRange = banRange;
      this.suitRange = suitRange;
    },
    // 修改名称
    handleChangeName({ key, name }) {
      this.$refs.earth.changeFenceName({key, name});
    },
  },
  mounted() {
    this.$refs.earth.changeFlyAreaEditMode('disable');
    this.getNestList();
  },
}
</script>

<style lang="scss" scoped>
.fence-container {
  width: 100%;
  height: 100%;
  display: flex;
  .fence-right {
    position: relative;
    width: 100%;
    height: 100%;
    .list-container {
      position: absolute;
      left: 0;
      top: 0;
      height: 100%;
      @include backgroundColor("op8BgColor");
      z-index: 9;
    }
    .edit-btn {
      position: absolute;
      top: 0.08rem;
      left: 3.28rem;
      .btn-item {
        height: 0.29rem;
        line-height: 100%;
        margin-bottom: 0.08rem;
        padding: 0 0.08rem;
        display: flex;
        align-items: center;
        box-sizing: border-box;
        font-size: 0.14rem;
        @include fontColor("mainColor");
        @include borderSolid(1px, "op4MainColor");
        border-radius: 4px;
        background: rgba(5,29,40,0.8);
        cursor: pointer;
        img {
          width: 0.18rem;
          height: 0.18rem;
          margin-right: 0.08rem;
        }
        &.active {
          color: #051D28;
          @include backgroundColor("mainColor");
        }
      }
    }
  }
}
</style>