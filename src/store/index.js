import Vue from 'vue';
import Vuex from 'vuex';
import actions from './actions';
import mutations from './mutations';

Vue.use(Vuex);

const state = {

    OrthdataloadComplete: false,
    PcdataloadComplete: false,
    now_upload_fileid: -1,
    overall_isuploading: false,

    username: 'original',
    token:'',
    roleId: '',
    position:[],
    isShowGlobalUploader: false,
    globalFile: null,
    globalFiles: [],
    pointCloudUploadComplete: false,
    // deleteDevice: false,
    isBatchTask: false,
    isCreateTask: false,
    buildList: [],  // 当前时间点的违建点列表
    buildEdit: false, // 手动编辑模式
    latestDate: null,  // 勾选两个时间点

    fileInfo: null,
    hasPhotoUploadMode: false,
    hasPhotoUploadFolderMode: false,

    globalMsgDialogVisable: false,
    maintenanceStateChanged: false,
    uploadCompleted: false,
    themes:localStorage.getItem('themes') || 'green',
    isShowPosterizeTimeProgress: false,  // 视频抽帧显示
    isZoomInOrOut: false,  // 视频抽帧弹框放出
    posterizeList: [],  // 抽帧中视频列表
    wsPosterizeData: {},  // 当前抽帧视频开始时间两种格式的传参时间、视频id
    systemTitle: localStorage.getItem('title') || '无人机遥感网运营系统',
    // 底图图层
    mapCfg: {
        defaultSrc: 0,
        // maximumLevel: 17,
        mapList: [
            // {
            //     name: "全球影像",
            //     url: "http://10.150.189.45:8185/data/dongguan/global/{z}/{x}/{y}.png",
            //     maximumLevel: 5,
            // },
            {
                name: "天地图",
                url: "https://t0.tianditu.gov.cn/img_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=c2fa9f14e6e0ce6254c65ad064e3dc9c",
                maximumLevel: 17,
            },
            {
                name: "openStreet地图",
                url: "https://c.tile.thunderforest.com/cycle/{z}/{x}/{y}.png?apikey=6170aad10dfd42a38d4d8c709a536f38",
                maximumLevel: 17,
            },
            {
                name: "夜间地图",
                url: "https://map.geoq.cn/ArcGIS/rest/services/ChinaOnlineStreetPurplishBlue/MapServer/tile/{z}/{y}/{x}",
                maximumLevel: 17,
            }
        ]
    },
    // 东莞内网地图配置, 配置了这项后不会加载地形
    // innerImgUrl: "http://10.150.189.45:8185/data/dongguan/map/{z}/{x}/{y}.png"
    // mappingTools box position
    mappingToolPos:{
        top:"1rem",
        right:"0.5rem",
    },
    nestInfo:[],
    deviceAlarmOneInfo:{},
    confirmedInfoAll:[],
};

const getters = {
    buildList: state=>state.buildList,
    latestDate: state=>state.latestDate,
    buildEdit: state=>state.buildEdit,
    pointCloudUploadComplete: state => state.pointCloudUploadComplete,
    globalMsgDialogVisable: state => state.globalMsgDialogVisable,
    maintenanceStateChanged: state => state.maintenanceStateChanged,
    isShowPosterizeTimeProgress: state => state.isShowPosterizeTimeProgress,
    isZoomInOrOut: state => state.isZoomInOrOut,
    posterizeList: state => state.posterizeList,
    wsPosterizeData: state => state.wsPosterizeData,
    mappingToolPos:state => state.wsPosterizeData,
    nestInfo:state => state.nestInfo,
    systemTitle:state => state.systemTitle,
}

export default new Vuex.Store({
    state,
    getters,
    mutations,
    actions
});