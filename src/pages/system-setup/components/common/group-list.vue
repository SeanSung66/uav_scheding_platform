<template>
  <div class="container">
    <div class="title">{{title}}</div>
    <div class="content">
      <el-button
        size="small"
        @click="addItem"
      >{{addBtnText}}</el-button>
      <div
        v-if="list.length == 0"
        class="default"
      >
        <span>暂无数据</span>
      </div>
      <draggable
        class="list-container"
        v-else
        :move="getdata"
        :animation='300'
        @update="datadragEnd"
        v-model="list"
      >
        <div
          v-for="(item, i) in list"
          :key="i"
        >
          <div class="list-item">
            <div class="drag-btn">
              <img
                :src="require('./images/'+$store.state.themes+'/drag-btn.svg')"
                alt=""
              >
            </div>
            <div class="input-container">
              <el-input
                :ref="'input'+i"
                v-model="item.name"
                @input="inputLimit(item.name, i)"
              ></el-input>
            </div>
            <div
              class="delete-btn"
              @click="deleteItem(i, item)"
            >
              <img
                :src="require('./images/'+$store.state.themes+'/delete.svg')"
                alt=""
              >
            </div>
          </div>
        </div>
      </draggable>
      <el-button
        size="small"
        @click="save"
      >保存</el-button>
    </div>
  </div>
</template>

<script>
import draggable from "vuedraggable";

export default {
  data() {
    return {
      list: []
    };
  },
  props: {
    title: {
      type: String,
      default: "分组列表"
    },
    addBtnText: {
      type: String,
      default: "添加分组"
    },
    data: Array
  },
  watch: {
    data(value) {
      this.list = value;
    }
  },
  components: {
    draggable
  },
  async mounted() {
    this.list = this.data;
  },
  methods: {
    addItem() {
      let isEmpty = null; //判断是否有标签未定义名称
      this.list.forEach((item, i) => {
        if (item.name == "") {
          isEmpty = i;
        }
      });
      if (isEmpty != null) {
        setTimeout(() => {
          let ref = "input" + isEmpty;
          this.$refs[ref][0].focus();
        }, 100);
      } else {
        this.list.push({
          name: ""
        });
        setTimeout(() => {
          let ref = "input" + (this.list.length - 1);
          this.$refs[ref][0].focus();
        }, 100);
      }
    },
    deleteItem(i, item) {
      this.$confirm(
        "若该标签下有绑定任务或其他数据（照片、视频、点云等等），该操作将会删除掉对应的数据, 是否继续?",
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }
      ).then(() => {
        this.list.splice(i, 1);
        this.$emit('handle-delete', item);
      });
    },
    inputLimit(value, i) {
      value = value.replace(/[^\a-\z\A-\Z0-9\u4E00-\u9FA5]/g, "");
      value = value.replace(
        /[`~!@#$%^&*()_\-+=<>?:"{}|,.\/;'\\[\]·~！@#￥%……&*（）——\-+={}|《》？：“”【】、；‘’，。、]/g,
        ""
      );
      this.list[i].name = value;
    },
    save() {
      this.list.forEach((item, i) => {
        if (item.name == "") {
          this.list.splice(i, 1);
        }
      });
      this.list.forEach((item, i) => {
        item.seq = i;
      });
      this.$emit("save", this.list);
    },
    getdata(evt) {
      // console.log(evt);
      //这里evt后续的内容根据具体的定义变量而定
    },
    datadragEnd(evt) {
      // this.list.forEach((item,index)=>{
      //   item.groupOrder = index
      // })
      // console.log(this.list)
      // console.log("拖动前的索引 :" + evt.oldIndex);
      // console.log("拖动后的索引 :" + evt.newIndex);
    }
  }
};
</script>

<style lang="scss" scoped>
::-webkit-scrollbar {
  display: none;
}
.container {
  overflow: scroll;
  width: 100%;
  .title {
    height: 0.4rem;
    line-height: 0.4rem;
    padding-left: 0.16rem;
    @include borderSolidBottom(1px, "op2MainColor");
    color: #fff;
  }
  .content {
    padding: 0.2rem 0 0 0.16rem;
    .el-button {
      margin: 0 0.2rem 0.16rem 0;
      font-size: 0.15rem;
      @include fontColor("mainColor");
      background-color: transparent;
    }
  }
  .default {
    height: 0.4rem;
    color: #fff;
  }
  .list-container {
    max-height: 5.1rem;
    margin-bottom: 0.16rem;
    overflow: auto;
    .list-item {
      display: flex;
      margin-bottom: 0.16rem;
      .drag-btn {
        display: flex;
      }
      .input-container {
        width: 4.8rem;
        padding: 0 0.16rem;
      }
      .delete-btn {
        display: flex;
        cursor: pointer;
      }
    }
  }
}
</style>