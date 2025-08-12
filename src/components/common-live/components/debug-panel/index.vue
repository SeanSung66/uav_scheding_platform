<template>
  <div class="main">
    <div class="btn">
      <el-button size="small" @click="handleUpFlight">起飞引导</el-button>
      <el-button size="small" @click="handleDownFlight">降落引导</el-button>
    </div>
    <div class="debug-panel">
        <el-dialog :visible.sync="DdialogVisible" width="30%" custom-class="stopModel" :close-on-click-modal='false'>
          <span class="model-title" slot="title">提示</span>
          <div class="stopTop">
            <img src="../../images/warning.png" alt />
            <span>是否{{testText}}?</span>
          </div>
          <span slot="footer" class="dialog-footer">
            <el-button @click="DdialogVisible = false">取 消</el-button>
            <el-button type="primary" @click="DhandleClose()" class="submit_btn">确 定</el-button>
          </span>
        </el-dialog>
        <div class="debug-ctrl-operation" v-for="(item, i) of debugItem" :key="i" >
          <div class="debug-ctrl-status">
            <span >{{item.nestDebugItem}}:</span>
            <span class="status" v-if="item.isactive==0">{{item.nestDebugStatus}}</span>
            <img   :src="require('../../images/zhuanquanquan.png')" :class="{'active':item.isactive==1}" alt />
          </div>
          <div class="debug-ctrl-btn">
            <button
              class="contrl-btn"
              v-for="(ctrlItem, j) in item.operation"
              :key="j"
              :style="item.operation.length > 3 ? 'padding: 0 0.06rem' : ''"
              @click="handleCtrl(ctrlItem.url,item,ctrlItem.operationCtrl)"
            >{{ctrlItem.operationCtrl}}</button>
          </div>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  props: {
    debugPanelStatus: {
      type: Object,
      require: true,
      default: function () {
        return {};
      },
    },
  },
  data() {
    return {
      DdialogVisible:false,
      testText:'',
      posturl:'',
      postname:'',
      isactive:10000,
      statusF:{
       '-1':'未知',
        '0':'关闭',
        '1':'打开',
        '2':'错误',
        '3':'重置'
      },
      statusS:{
        '-1':'未知',
        '0':'原点',
        '1':'中间点',
        '2':'错误',
        '3':'重置',
        '4':'终点'
      },
      statusT:{
        '-1':'未知',
        '0':'收紧',
        '1':'释放',
        '2':'错误',
        '3':'重置'
      },
      statusD:{
        '-1':'未知',
        '0':'下降',
        '1':'升起',
        '2':'错误',
        '3':'重置'
      },
      debugItem: [
        {
          nestDebugItem: "舱门电机",
          nestDebugStatus: "",
          name:'cabin',
          isactive:0,
          type:0,
          operation: [
            {
              operationCtrl: "打开",
              url: "/debug/open/cabin",
            },
            {
              operationCtrl: "关闭",
              url: "/debug/close/cabin",
            },
            {
              operationCtrl: "重置",
              url: "/debug/reset/cabin",
            },
          ],
        },
        {
          nestDebugItem: "翻折装置",
          nestDebugStatus: "",
          type:0,
          name:'fold',
          isactive:0,
          isLoading: false,
          operation: [
            {
              operationCtrl: "打开",
              url: "/debug/open/antenna",
            },
            {
              operationCtrl: "关闭",
              url: "/debug/close/antenna",
            },
            {
              operationCtrl: "重置",
              url: "/debug/reset/antenna",
            },
          ],
        },
        {
          nestDebugItem: "升降平台",
          nestDebugStatus: "",
          isactive:0,
          type:3,
          isLoading: false,
          name:'lift',
          operation: [
            {
              operationCtrl: "升起",
              url: "/debug/rise/lift",
            },
            {
              operationCtrl: "下降",
              url: "/debug/drop/lift",
            },
            {
              operationCtrl: "重置",
              url: "/debug/reset/lift",
            },
          ],
        },
        {
          nestDebugItem: "机械爪",
          nestDebugStatus: "",
          isactive:0,
          type:2,
          name:'claw',
          isLoading: false,
          operation: [
            {
              operationCtrl: "收紧",
              url: "/debug/ticht/claw",
            },
            {
              operationCtrl: "释放",
              url: "/debug/loose/claw",
            },
            {
              operationCtrl: "重置",
              url: "/debug/reset/claw",
            },
          ],
        },
        {
          nestDebugItem: "归中X",
          isactive:0,
          type:2,
          nestDebugStatus: "",
          name:'squareX',
          isLoading: false,
          operation: [
            {
              operationCtrl: "收紧",
              url: "/debug/open/square/x",
            },
            {
              operationCtrl: "释放",
              url: "/debug/close/square/x",
            },
            {
              operationCtrl: "重置",
              url: "/debug/reset/square/x",
            },
          ],
        },
        {
          nestDebugItem: "归中Y",
          nestDebugStatus: "",
          type:2,
          isactive:0,
          isLoading: false,
          name:'squareY',
          operation: [
            {
              operationCtrl: "收紧",
              url: "/debug/close/square/y",
            },
            {
              operationCtrl: "释放",
              url: "/debug/open/square/y",
            },
            {
              operationCtrl: "重置",
              url: "/debug/reset/square/y",
            },
          ],
        },
        {
          nestDebugItem: "机械臂X",
          nestDebugStatus: "",
          isactive:0,
          type:1,
          isLoading: false,
          name:'armX',
          operation: [
            {
              operationCtrl: "原点",
              url: "/debug/arm/x/origin",
            },
            {
              operationCtrl: "中间点",
              url: "/debug/arm/x/middle",
            },
            {
              operationCtrl: "终点",
              url: "/debug/arm/x/end",
            },
            {
              operationCtrl: "重置",
              url: "/debug/arm/x/reset",
            },
          ],
        },
        {
          nestDebugItem: "机械臂Y",
          nestDebugStatus: "",
          isactive:0,
          type:1,
          name:'armY',
          isLoading: false,
          operation: [
            {
              operationCtrl: "原点",
              url: "/debug/arm/y/origin",
            },
            {
              operationCtrl: "中间点",
              url: "/debug/arm/y/middle",
            },
            {
              operationCtrl: "终点",
              url: "/debug/arm/y/end",
            },
            {
              operationCtrl: "重置",
              url: "/debug/arm/y/reset",
            },
          ],
        },
        {
          nestDebugItem: "机械臂Z",
          name:'armZ',
          nestDebugStatus: "",
          type:1,
          isactive:0,
          isLoading: false,
          operation: [
            {
              operationCtrl: "原点",
              url: "/debug/arm/z/origin",
            },
            {
              operationCtrl: "中间点",
              url: "/debug/arm/z/middle",
            },
            {
              operationCtrl: "终点",
              url: "/debug/arm/z/end",
            },
            {
              operationCtrl: "重置",
              url: "/debug/arm/z/reset",
            },
          ],
        },
      ],
    };
  },
  methods: {
    async DhandleClose(url){
       this.debugItem.forEach((item,a) => {
        if(item.name==this.postname){
          item.isactive = 1
        }
        });
        const datas = JSON.parse(sessionStorage.getItem("nest"));
        const res = await this.$post(`${this.posturl}/${datas.data.id}`);
        if (res.code === 20000) {
          this.$message({
            type: "success",
            message: `指令发送成功!`,
          });
          this.DdialogVisible = false
        }
    },
    async handleCtrl(url,item,btn) {
     this.DdialogVisible = true
     this.posturl = url
     this.postname= item.name
     if(item.type==1){
       if(btn=='重置'){
         this.testText = "将"+(item.nestDebugItem)+"进行"+(btn)
       }
       else{
         this.testText = "将"+(item.nestDebugItem)+"运动到"+(btn)
       }
     }
     else{
       if(btn=='重置'){
         this.testText = "将"+(item.nestDebugItem)+"进行"+(btn)
       }
       else{
         this.testText = (btn)+(item.nestDebugItem)
       }
     }
    },
     isObjectValueEqual (a, b) {
          Object.keys(a).forEach((items,q) => {
              if(a[items]!=b[items]&&a[items]!=-1&&a[items]!=3){
                this.debugItem.forEach((item,p) => {
                  if(item.name==items){
                    item.isactive = !item.isactive
                  }
                });
              }
              else if(a[items]==b[items]){
                this.debugItem.forEach((item,p) => {
                  if(item.name==items){
                    item.isactive = 0
                  }
                });
              }
          });
    },
    handleUpFlight() {
      const nest = JSON.parse(sessionStorage.getItem("nest"));
      this.$confirm("确认发送起飞引导指令?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
          closeOnClickModal: true,
          customClass: 'customMesgBox'
      })
      .then(() => {
            this.$post(`/nest/start/boot/${nest.id}`).then(({code}) => {
            if (code === 20000) {
              this.$message.success('指令发送成功');
            }
          })
      })
      .catch(() => {
        this.$message.info('指令取消');
      });
    },
    handleDownFlight() {
      const nest = JSON.parse(sessionStorage.getItem("nest"));
       this.$confirm("确认发送降落引导指令?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
          closeOnClickModal: true,
          customClass: 'customMesgBox'
      })
      .then(() => {
            this.$post(`/nest/shut/boot/${nest.id}`).then(({code}) => {
            if (code === 20000) {
              this.$message.success('指令发送成功');
            }
          })
      })
      .catch(() => {
        this.$message.info('指令取消');
      });
    }
  },
  created(){
    console.log(this.debugPanelStatus,'this.debugPanelStatus');
  },
  watch:{
     async debugPanelStatus(i,val){
       this.debugItem.forEach((item,a) => {
         Object.keys(i).forEach((items,b) => {
            if(items==item.name){
              Object.keys(this.statusS).forEach((itemss,c) => {
                if(itemss==i[item.name].toString()){
                  if(item.type==0){
                    item.nestDebugStatus = this.statusF[itemss]
                  }
                  else if(item.type==1){
                    item.nestDebugStatus = this.statusS[itemss]
                  }
                  else if(item.type==2){
                     item.nestDebugStatus = this.statusT[itemss]
                  }
                  else if(item.type==3){
                     item.nestDebugStatus = this.statusD[itemss]
                  }
                }
              });
            }
         });
       });
       await this.isObjectValueEqual(i,val)
      //  console.log(this.isObjectValueEqual(i,val));
     }
  }
};
</script>
<style lang="scss" scoped>
.main{
  position: absolute;
  bottom: .24rem;
  left: 50%;
  margin-left: -7rem;
  z-index: 99999;
  .btn{
    text-align: center;
    padding: .16rem .16rem 0 .16rem;
    background: rgba(5,29,40,.6);
    .el-button{
      @include borderSolid(1px, "op6MainColor");
      border-radius: 2px;
      @include fontColor("mainColor");
      background: none;
    }
  }
}
.debug-panel {
  width: 14.5rem;
  height: 1.52rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  padding: 0.16rem;
  background: rgba(5, 29, 40, 0.6);
  border-radius: 4px;
  z-index: 99999;
  .debug-ctrl-operation {
    display: flex;
    justify-content: space-around;
    align-items: center;
    width: 4.5rem;
    height: 0.4rem;

    padding-left: .2rem;
    @include borderSolid(1px, "op2MainColor");
    .debug-ctrl-status {
      display: flex;
      align-items: center;
      word-break: keep-all;
      font-size: 0.14rem;
      font-family: Microsoft YaHei;
      span{
        margin-right: .1rem;
      }
      .status {
        display: inline-block;
        margin-left: 0.12rem;
      }
      img {
        display: none;
        margin-left: 0.08rem;
        &.active{
          display: block;
           animation: rotateImg 2s linear infinite;
          @keyframes rotateImg {
            0% {
              transform: rotate(0deg);
            }
            100% {
              transform: rotate(360deg);
            }
          }

          @-webkit-keyframes rotateImg {
            0% {
              -webkit-transform: rotate(0deg);
            }
            100% {
              -webkit-transform: rotate(360deg);
            }
          }
        }
      }
    }
    .debug-ctrl-btn {
      .contrl-btn {
        // width: 0.64rem;
        height: 0.24rem;
        box-sizing: border-box;
        margin-right: 0.08rem;
        padding: 0 0.18rem;
        @include borderSolid(1px, "op2MainColor");
        border-radius: 2px;
        @include fontColor("mainColor");
        background: none;
        opacity: 1;
        cursor: pointer;
      }
    }
  }
}

</style>