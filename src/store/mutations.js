export default {
  saveUserName(state, username) {
    state.username = username;
  },
  set_cookie(state, token) {
    state.token = token;
  },
  saveRoleId(state, roleId) {
    state.roleId = roleId;
  },
  savePosition(state, position) {
    state.position = position;
  },
  showGlobalUploader(state) {
    state.isShowGlobalUploader = true;
  },
  hideGlobalUploader(state) {
    state.isShowGlobalUploader = false;
  },
  addFiles(state, file) {
    // const globalFiles = state.globalFiles.concat(file);
    state.globalFile = file;
    // state.globalFiles = globalFiles;
    // localStorage.setItem("globalFiles", JSON.stringify(globalFiles));
  },
  // 批量文件
  addManyFiles(state, info) {
    // const globalFiles = state.globalFiles.concat(file);
    state.fileInfo = info;
  },
  changePhotoUploadMode(state) {
    state.hasPhotoUploadMode = !state.hasPhotoUploadMode;
  },
  changePhotoUploadFolderMode(state) {
    state.hasPhotoUploadFolderMode = !state.hasPhotoUploadFolderMode;
  },
  // 设置系统标题
  setSystemTitle(state, title) {
    state.systemTitle = title
  },
  removeFile(state, index) {
    const filterFiles = state.globalFiles.filter((item, i) => i !== index);
    state.globalFile = null;
    state.globalFiles = filterFiles;
    // localStorage.setItem("globalFiles", JSON.stringify(filterFiles));
    state.isShowGlobalUploader = !!filterFiles.length;
  },
  removeAllFile(state) {
    state.globalFile = null;
    state.globalFiles = [];
    // localStorage.setItem("globalFiles", JSON.stringify([]));
    state.isShowGlobalUploader = false;
  },
  setpointCloudUploadComplete(state, flag) {
    state.pointCloudUploadComplete = flag;
  },
  setIsBatchTask(state, value) {
    state.isBatchTask = value;
  },
  setIsCreateTask(state, value) {
    state.isCreateTask = value;
  },
  // deleteDevice(state, status) {
  //     console.log('status: ', status);
  //     state.deleteDevice = status
  // }
  setBuildList(state, list) {
      state.buildList = list;
  },
  setBuildEdit(state, val) {
    state.buildEdit = val;
  },
  setLatestDate(state, date) {
      state.latestDate = date;
  },
  setnow_upload_fileid(state, id){
    state.now_upload_fileid = id;
  },
  set_overall_isuploading(state, flag) {
    state.overall_isuploading = flag;
  },
  setPcDataUploadComplete(state, flag) {
    state.PcdataloadComplete = flag;
  },
  setOrhDataUploadComplete(state, flag) {
    state.OrthdataloadComplete = flag;
  },
  setGlobalMsgDialogVisable(state, flag) {
    state.globalMsgDialogVisable = flag;
  },
  setMaintenanceStateChanged(state, flag) {
    state.maintenanceStateChanged = flag;
  },
  setUploadCompleted(state) {
    state.uploadCompleted = true;
  },
  setUploadNotCompleted(state) {
    state.uploadCompleted = false;
  },
  setIsZoomInOrOut(state, flag) {
    state.isZoomInOrOut = flag;
  },
  setShowPosterizeTimeProgress(state, flag) {
    state.isShowPosterizeTimeProgress = flag;
  },
  setWsPosterizeData(state, flag) {
    state.wsPosterizeData = flag;
  },
  setPosterizeList(state, list) {
    state.posterizeList = list;
  },
  /**
   * 用于在不同的地球页面，改变标绘工具的位置
   * @param {str} top , ie. '1rem',
   * @param {str} right , same to top
   */
  changeMappingToolPos(state, pos){
      state.mappingToolPos.top=pos.top;
      state.mappingToolPos.right=pos.right;
  },
  saveThemes(state,value){
    let color = value == 1 ? "blue" : 'green'
    localStorage.setItem("themes", color);
    state.themes = color
  },
  /**
   * 修改mapCfg
   */
  setMapConfig(state, {mapConfigList: list, curIndex: index } ){
    state.mapCfg.mapList = list;
    state.mapCfg.defaultSrc = index;
  },
  setNestInfo(state,value){
    state.nestInfo = value
  },
  setDeviceAlarmOneInfo(state,value){
    state.deviceAlarmOneInfo = value
  },
  setConfirmedInfo(state, value){
    console.log("setConfirmedInfo", value);
    state.confirmedInfoAll = value
  },
};
