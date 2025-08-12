<template>
  <div class="audioManage">
    <div class="nest-list">
      <div class="commonTitle">
        <span>基站列表</span>
      </div>
      <!-- <NestList @nestInfo="changeNestId"></NestList> -->
      <!-- 终端列表 -->
      <droneList @nestInfo="changeNestId"></droneList>
    </div>
    <div class="audioList">
      <div class="commonTitle">
        <span>音频列表</span>
      </div>
      <div class="audioTable">
        <div class="audioBtn">
          <el-input
            size="small"
            v-model="audioName"
            placeholder="标题"
          ></el-input>
          <el-button size="small" @click="search">查询</el-button>
          <el-button size="small" @click="reset">重置</el-button>
          <el-button size="small" @click="uploadAudio">上传音频</el-button>
          <el-button size="small" @click="transcribeAudio">录制音频</el-button>
          <el-button size="small" @click="delAudio">删除</el-button>
          <el-button size="small" @click="cancelChoose" v-if="selectedTableList.length">清空</el-button>
          <el-popover
            placement="right"
            width="700"
            trigger="click">
            <div class="msg_content">
              <div class="msg_item">
                1、在浏览器的地址栏里输入 chrome://flags/#unsafely-treat-insecure-origin-as-secure  并回车
              </div>
              <div class="msg_item">
                2、在Available下面找到Insecure origins treated as secure，并在输入框中填写{{domain}}，若有多个网址以逗号分隔。
              </div>
              <div class="msg_item">
                3、右边的下拉框选择Enabled
              </div>
              <div class="msg_item">
                4、点击 Relaunch，等待浏览器重新打开，即可。
              </div>
            </div>
            <span slot="reference" class="msgTxt"><i class="el-icon-question msgIcon"></i> 录音使用手册</span>
          </el-popover>
          <div class="pushingMsg" v-if="pushing">
            <i class="el-icon-loading"></i>
            <span class="name">{{pushingAudio.audioName}}</span>
            正在上传到喊话器，请稍候... &nbsp;
            <template v-if="currentNest.nestType === 2">
              {{(pushPercent * 100).toFixed(2)}} %
            </template>
          </div>
        </div>
        <el-table
          :data="audioList"
          border
          v-loading="isLoading"
          element-loading-background="rgba(5, 29, 40, .8)"
          ref="table"
          @selection-change="selectionAudio"
        >
          <el-table-column
            type="selection"
            width="55">
          </el-table-column>
          <el-table-column prop="audioName" label="标题"></el-table-column>
          <el-table-column prop="audioTime" label="时长" width="100%"></el-table-column>
          <el-table-column prop="audioSize" label="大小" width="100%"></el-table-column>
          <el-table-column prop="createTime" label="创建日期"></el-table-column>
          <el-table-column prop="status" label="操作">
            <template slot-scope="scope">
              <el-button size="small" @click="playAudio(scope.row)">播放</el-button>
              <el-button size="small" @click="resetNameAudio(scope.row)">重命名</el-button>
              <el-button size="small" @click="pushCps(scope.row)">上传到喊话器</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <el-pagination
        layout="prev, pager, next"
        :page-size="pagination.pageSize"
        :total="pagination.totalCount"
        :current-page="pagination.current"
        @current-change="handleCurrentChange"
        @prev-click="handleCurrentChange"
        @next-click="handleCurrentChange"
      ></el-pagination>
    </div>
    <UploadDialog
      :uploadInfo="uploadInfo"
      :visible="showUpload"
      :uploadUrl="uploadUrl"
      @response="handleResponse"
      @close="closeUploadDialog"
    >
      <span slot="dialog-title">音频上传</span>
    </UploadDialog>
    <AudioPlayer 
      v-if="showPlay" 
      :showPlay.sync="showPlay" 
      :currentAudio="currentAudio">
    </AudioPlayer>
    <Rename 
      v-if="showRename"
      :currentAudio="currentAudio"
      :showRename.sync="showRename"
      @resetAudioUrl="resetAudioUrl"
      @refresh="refreshList">
    </Rename>
    <el-dialog
      :visible.sync="showRecord"
      :before-close="beforeClose"
      title="录制音频"
      width="30%"
      custom-class="importModel"
    >
      <slot>
        <Record 
          ref="record" 
          v-if="showRecord"
          :showRecord.sync="showRecord">
        </Record>
      </slot>
      <span slot="footer" class="footer">
        <el-button @click="beforeClose">取 消</el-button>
        <el-button type="primary" @click="save" :class="saving ? 'disabled': ''">保 存</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
  // import NestList from "../../../air-plan/components/nestList";
  import NestList from "@/components/nest-list"
  import droneList from "./droneList.vue"
  import TabsListWrap from "@/components/nest-list/components/tabs-list-wrap"
  import NestAreLists from "@/components/nest-list/components/nest-area-list"
  import UploadDialog from "./components/upload";
  import AudioPlayer from "./components/audioPlayer";
  import Rename from "./components/rename";
  import Record from "./components/record";
  import {setHis} from "./unit/tool"
  export default {
    data() {
      return {
        audioList: [], // 音频列表
        isLoading: false,  // 表格loading
        pagination: { // 分页器
          pageSize: 10, // 每页查询条数
          totalCount: 0,
          current: 1,
          totalPage: 0,
        },
        selectedTableList:[],  // 选中的音频列表
        showUpload: false, // 上传弹窗显示
        showPlay: false, // 展示播放
        showRecord: false, // 展示录音
        showRename: false, // 展示重命名
        uploadInfo: {}, // 上传传输对象
        uploadUrl: `${this.baseUrl}appSensorAudio/add/to/server`, // 上传的URL
        currentAudio: {},  // 当前操作的音频
        saving: false, // 录制音频保存
        audioName: undefined, // 音频关键字
        paramsAudioName: undefined, // 音频关键字
        pushing: false,  // 是否有音频正在上传到喊话器
        pushingAudio: {},  // 正在上传到喊话器的音频信息
        pushPercent:0,  // 已上传进度
        domain: "",  // 当前系统地址
        currentNest:{},
        megaphoneButtonShow:false, // 喊话器是否打开
      }
    },
    created(){
      // this.currentNest = {} // 当前选中的机巢
      this.ws = null  // websocket
      this.domain = window.location.href.split("#/")[0]
    },
    beforeDestroy(){
      this.ws && this.ws.close()
      this.ws = null
    },
    methods:{
      // 查询
      search() {
        this.pagination.current = 1;
        this.paramsAudioName = this.audioName
        this.getAudioList();
      },
      // 重置
      reset(){
        this.pagination.current = 1;
        this.paramsAudioName = undefined
        this.audioName = undefined
        this.getAudioList()
      },
      // 上传录音
      uploadAudio(){
        this.uploadInfo = {
          deviceId: this.currentNest.deviceId,
          // nestId: this.currentNest.id,
          // nestType: this.currentNest.nestType
        }
        this.showUpload = true;
      },
      // 上传的返回值
      handleResponse() {
        this.uploadInfo = {}
        this.refreshList()
      },
      // 更新音频列表
      refreshList(){
        this.pagination.current = 1
        this.getAudioList()
      },
      // 关闭上传弹框
      closeUploadDialog(val) {
        this.showUpload = val;
      },
      // 录制录音
      transcribeAudio(){
        let _this = this
        if(navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
          navigator.mediaDevices
          .getUserMedia({ audio: true })
          .then(() => {
            _this.showRecord = true
            _this.uploadInfo = {
              deviceId: this.currentNest.deviceId,
              nestType: this.currentNest.nestType
            }
          })
          .catch((e) => {
            console.log("e", e)
            if(e.indexOf("Only secure origins are allowed") !== -1) {
              this.$message({
                type:'warning',
                message: "请开通当前网址录音权限，操作步骤可点击详情查看"
              })
            } else if(e.message.indexOf("device not found") !== -1){
              this.$message({
                type:'warning',
                message: "当前浏览器没有可供录音设备，请接入录音设备或更换电脑重试"
              })
            }
          });
        } else {
          this.$message({
            type:'warning',
            message: "请开通当前网址录音权限，操作步骤可点击详情查看"
          })
        }
      },
      // 删除录音
      delAudio(){
        if(!this.selectedTableList.length){
          this.$message({
            type:'warning',
            message: "请选择音频"
          })
          return
        }
        let _this = this;
        let idList = this.selectedTableList.map((item)=>{
          return item.id
        })
        this.$confirm("确定要删除这些音频吗", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning",
        }).then(() => {
          // this.$post(`/appSensorAudio/delete/server/audio/${this.currentNest.deviceId}`, idList).then((res)=>{
          this.$post(`/appSensorAudio/delete/server/audio/`, idList).then((res)=>{
            if(res.code === 20000){
                _this.$message({
                type:'success',
                message: "删除成功"
              })
              _this.pagination.current = 1;
              _this.getAudioList()
            } else {
              _this.$message({
                type:'warning',
                message: res.msg
              })
            }
          })
        }).catch((e)=>{
          
        })
      },
      // 播放录音
      playAudio(obj){
        this.currentAudio = obj
        this.showPlay = true
      },
      // 重命名录音
      resetNameAudio(obj){
        this.showRename = true
        this.currentAudio = obj
      },
      // 修改音频的文件地址
      resetAudioUrl(newName, oldName){
        console.log("修改音频url")
        this.currentAudio.audioUrl = this.currentAudio.audioUrl.replace(oldName, newName);
      },
      // 选择音频
      selectionAudio(val){
        this.selectedTableList = val
      },
      // 清空选中音频
      cancelChoose(){
        this.selectedTableList = []
        this.$refs.table.clearSelection()
      },
      // 分页
      handleCurrentChange(currPage) {
        this.pagination.current = currPage;
        this.getAudioList()
      },
      // 修改机巢id
      changeNestId(data) {
        this.currentNest = data
        this.pagination.current = 1;
        this.getAudioList();
        this.megaphoneButtonShow=false;
        this.initWebSocket2(data.deviceId);
      },
      initWebSocket2(deviceId) {
        this.wsMagaphone = new WebSocket(
          // `${this.wsProtocol}//${this.wsBaseUrl}ws/${localStorage.getItem("account")}/8/${this.nest.uuid}`
          `${this.wsProtocol}//${this.wsBaseUrl}ws/${localStorage.getItem("account")}/14/${deviceId}`
        );
        this.wsMagaphone.onopen = ()=>{

        }
        this.wsMagaphone.onmessage = (e) => {
          let jsonData = JSON.parse(e.data);
          const { topic, param : {runningState}} = jsonData;
          if(topic == "SPEAKER_STATUS_ACCESSORY"){
            if(runningState==="UNKNOWN"){
              this.megaphoneButtonShow=false;
              this.wsMagaphone.close();
            }else{
              this.megaphoneButtonShow=true;
              this.wsMagaphone.close();
            }
          }
        }
      },
      // 获取音频列表
      getAudioList(){
        this.isLoading = true;
        console.log("getAudioList", this.currentNest);
        // this.$get(`/nestSensorAudio/list/${this.pagination.current}/${this.pagination.pageSize}`,{
        this.$get(`/appSensorAudio/list/${this.pagination.current}/${this.pagination.pageSize}`,{
          audioName: this.paramsAudioName,
          // audioName:false,
          deviceId: this.currentNest.deviceId,
        }).then((res)=>{
          this.isLoading = false;
          if(res.code === 20000){
            this.pagination.totalCount = res.param.page.totalCount || 0
            this.pagination.totalPage = res.param.page.totalPage || 0
            this.audioList = res.param.page.list || []
          } else {
            this.$message({
              type:'warning',
              message: res.msg
            })
            this.audioList = []
            this.pagination.totalCount = 0
            this.pagination.totalPage = 0
          }
        }).catch((e) => {
          this.isLoading = false;
          this.audioList = [];
          this.pagination.totalCount = 0
          this.pagination.totalPage = 0
          this.$message.error("获取当前音频列表失败！");
        });
      },
      // 上传到喊话器
      pushCps(data) {
        // console.log("上传到喊话器");
        // 判断无人机状态:
        if(!this.megaphoneButtonShow){
          this.$message.error("喊话器未连接");
          this.wsMagaphone.close();
          return 
        }
        this.pushingAudio = data
        this.$get(`appSensorAudio/upload/audio/${this.currentNest.deviceId}?fileUrl=${data.audioUrl}&audioName=${data.audioName}`, {
          // audioId: data.id
          // fileUrl:`${data.audioUrl}`,
        }).then((res) => {
          if(res.code === 20000){
            this.initWebSocket()
          } else {
            this.$message({
              type:'warning',
              message: res.msg
            })
          }
        }).catch((e)=>{
          console.log(e,"e")
        })
      },
      // 实时
      // 建立websocket监听机巢上传的文件大小
      initWebSocket() {
        this.pushing = true
        this.ws = new WebSocket(
          `${this.wsProtocol}//${this.wsBaseUrl}ws/${localStorage.getItem("account")}/14/${this.currentNest.deviceId}`
        );
        this.ws.onmessage = this.websocketOnMessage;
        this.ws.onopen = this.websocketConnected;
        this.ws.onerror = this.websocketOnError;
        this.ws.onclose = this.websocketClosed;
      },
      // 监听websocket信息
      websocketOnMessage(e){
        let jsonData = JSON.parse(e.data)
        try {
          // 判断机巢是否已经把音频上传完
            // console.log('jsonData: ', jsonData);
          if(jsonData.topic === "UPLOAD_AUDIO_TO_CPS") {
            if(jsonData.code === 20000 && jsonData.param.accessoryStatus.speaker.runningState === "TRANSMITTING"){
              // mini的进度怎么都不对，待处理，所以先弄成转圈圈
              if( this.currentNest.nestType === 2 ) {
                let audioUnit = this.pushingAudio.audioSize[this.pushingAudio.audioSize.length - 1]
                let audioSize = 0
                switch(audioUnit) {
                  case 'B':
                    audioSize = this.pushingAudio.audioSize.slice(0, this.pushingAudio.audioSize.length - 1)
                    break
                  case 'K':
                    audioSize = this.pushingAudio.audioSize.slice(0, this.pushingAudio.audioSize.length - 1) * 1024
                    break
                  case 'M':
                    audioSize = this.pushingAudio.audioSize.slice(0, this.pushingAudio.audioSize.length - 1) * 1024 * 1024
                    break
                }
                this.pushPercent = jsonData.param.accessoryStatus.speaker.transmittedDataSize / audioSize
              console.log('this.pushPercent: ', this.pushPercent);
              }
            } else if(jsonData.code === 50000) {
              this.$message({
                type:'error',
                message: jsonData.msg
              })
            }
          } else if(jsonData.topic === "UPLOAD_AUDIO_TO_CPS_TIP") {
            if(jsonData.code === 50000) {
              this.$message({
                type:'error',
                message: jsonData.msg
              })
            } else if(jsonData.code === 20000) {
              this.$message({
                type:'success',
                message: "录音上传喊话器成功"
              })
              this.getAudioList()
            }
            this.ws.close()
            this.ws = null
            this.pushingAudio = {}
            this.pushing = false
          } else if(jsonData.topic === "SPEAKER_OPERATE_CALLBACK") {
            if(jsonData.param.PMessageType===18013){
              switch(jsonData.param.PMBody.sendWebFileState){
                case 1801301:
                  this.$message("开始下载");
                  break
                case 1801302:
                  this.$message("下载完成");
                  break
                case 1801303:
                  this.$message("开始编码");
                  break
                case 1801304:
                  this.$message("编码完成");
                  break
                case 1801305:
                  this.$message("开始上传");
                  break
                case 1801306:
                  this.$message("上传完成");
                  this.$message.success("音频上传到喊话器成功");
                  this.pushing = false;
                  this.ws.close();
                  break
                case 1801300:
                  this.$message("异常错误");
                  this.ws.close();
                  break
              }
            }
            // else if(jsonData.param.PMessageType===18013){

            // }
          }
				} catch (error) {
          this.pushing = false
					console.log("机巢接收错误",error)
				}
      },
      // websocket连接成功
      websocketConnected() {
        // 连接建立之后执行send方法发送数据
        let actions = { test: "12345" };
        this.websocketSend(JSON.stringify(actions));
      },
      websocketSend(Data) {
        // 数据发送
        this.ws.send(Data);
      },
      // 连接建立失败
      websocketOnError(e) {
        // 连接建立失败重连
        this.initWebSocket();
      },
      // 关闭websocket
      websocketClosed(e) {
        console.log("断开连接", e);
      },
      // 保存
      save(){
        if(this.saving){
          this.$message({
            type:'warning',
            message: "正在保存中，请稍候..."
          })
          return
        }
        this.saving = true
        this.$refs.record.pause()
        setTimeout(()=>{     // 因为convertToMp3方法的encodeBuffer会导致saving状态改变变慢，所以加个定时器，为何变慢原因未知
          let mp3DataView = this.$refs.record.convertToMp3(null)
          // console.log('mp3DataView: ', mp3DataView);
          let lastModifiedDate = new Date()
          let name = this.getCurrentDate() + '.mp3'
          let file = new File([mp3DataView], name, {type: mp3DataView.type, lastModified: Date.now(), lastModifiedDate});
          let formData = new FormData();
          formData.append("audioName", name)
          formData.append("deviceId", this.uploadInfo.deviceId)
          // formData.append("appType", this.uploadInfo.nestType)
          formData.append("audioTime", setHis(this.$refs.record.recorder.duration))
          formData.append("file", file)
          this.$post("appSensorAudio/add/to/server", formData,{"Content-Type":"multipart/form-data"}).then((res) => {
            this.saving = false
            if(res.code === 20000){
              this.$message({
                type:'success',
                message: "录音保存成功"
              })
              this.$refs.record.close()
              this.getAudioList()
            } else {
              this.$message({
                type:'warning',
                message: res.msg
              })
            }
          }).catch((e)=>{
            this.saving = false
            console.log(e,"e")
          })
        },300)
      },
      // 获取当前时间
      getCurrentDate() {
        let now = new Date();
        let year = now.getFullYear(); //得到年份
        let month = now.getMonth(); //得到月份
        let date = now.getDate(); //得到日期
        let hour = now.getHours(); //得到小时
        let minu = now.getMinutes(); //得到分钟
        let sec = now.getSeconds(); //得到秒
        month = month + 1;
        if (month < 10) month = "0" + month;
        if (date < 10) date = "0" + date;
        if (hour < 10) hour = "0" + hour;
        if (minu < 10) minu = "0" + minu;
        if (sec < 10) sec = "0" + sec;
        return year + month  + date + hour + minu + sec;
      },
      // 关闭
      beforeClose(needAsk){
        if(needAsk && this.$refs.record.resume){
          let txt = this.saving ? '关闭后上传会在后台执行' : '此操作将直接关闭并不保存录音, 是否继续?'
          this.$confirm(txt, '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.saving = false
            this.$refs.record.close()
          }).catch(() => {
                   
          });
        } else {
          this.$refs.record.close()
        }
      },
    }, 
    components: {
      NestList,
      droneList, 
      TabsListWrap,
      NestAreLists,
      UploadDialog,
      AudioPlayer,
      Record,
      Rename
    }
  }
</script>

<style lang="scss" scoped>
  .audioManage{
    height: 100%;
    display: flex;
    color: rgba(255, 255, 255, 0.8);
    position: relative;
    .nest-list {
      width: 2.4rem;
      height: 100%;
      position: relative;
      @include borderSolid(1px, "op2MainColor");
      border-top: none;
      box-sizing: border-box;
    }
    .audioList{
      flex: 1;
      width: 0;
      .audioTable{
        padding: .16rem;
        .audioBtn{
          margin-bottom: .16rem;
          display: flex;
          justify-content: flex-start;
          align-items: center;
          /deep/ .el-input {
            width: 2.4rem;
            margin-right: 0.16rem;
          }
          .pushingMsg {
            margin-left: 0.1rem;
            .name {
              margin: auto 0.05rem;
            }
          }
        }
      }
    }
    .commonTitle {
      height: 0.4rem;
      display: flex;
      padding: 0 0.16rem;
      align-items: center;
      @include borderSolidBottom(1px, "op2MainColor");
      justify-content: space-between;
      @include backgroundColor("op04MainColor")
    }
  }
  .footer{
    .disabled{
      border-color: rgba(149, 154, 154, 0.6);
      color: rgba(149, 154, 154, 0.6);
      cursor: not-allowed;
    }
  }
  /deep/.importModel {
    margin-top: 30vh !important;
    .el-select{
      margin-bottom: .2rem;
    }
    .el-input__inner{
      @include borderSolid(1px, "op2MainColor");
    }
    .el-dialog__header {
      padding: 0.1rem 0.2rem 0.1rem;
    }
    .el-dialog__body {
      padding: 0.3rem 0.2rem;
      color: #606266;
      font-size: 0.14rem;
      word-break: break-all;
    }
    .el-dialog__footer {
      padding: 0.1rem 0.2rem 0.2rem;
      text-align: right;
      box-sizing: border-box;
    }
    .el-button {
      font-size: 0.14rem;
      line-height: 0.1rem;
      background: none;
      margin-right: 0.1rem;
      @include borderSolid(1px, "op2MainColor");
      &.disabled{
        border-color: rgba(149, 154, 154, 0.6);
        color: rgba(149, 154, 154, 0.6);
        cursor: not-allowed;
      }
    }
    span {
      @include fontColor("op8MainColor");
    }
  }
  .msg_content {
    padding: 0.1rem;
    .msg_item {
      cursor: text;
      user-select: text;
      margin-bottom: 0.1rem;
    }
  }
  .msgTxt {
    cursor: pointer;
    .msgIcon {
      margin-left: .2rem;
      margin-right: 0.05rem;
    }
  }
</style>
