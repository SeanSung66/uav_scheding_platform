export let flvConfig =  {
  "chaowaijiankong":{
    // nodePlayer配置
    useMSE: false,
    useWorker: false,
    bufferTime: 10,
    // flvjs配置
    enableWorker: true,
    enableStashBuffer: false,
    stashInitialSize: 128,
    isLive: false,
    lazyLoad: false,
    lazyLoadMaxDuration: 1,
    lazyLoadRecoverDuration: 1,
    deferLoadAfterSourceOpen: false,
    autoCleanupMaxBackwardDuration: 1,
    autoCleanupMinBackwardDuration: 1,
    statisticsInfoReportInterval:1,
    fixAudioTimestampGap:false
  },
  "chaoneijiankong":{
    // nodePlayer配置
    useMSE: false,
    useWorker: false,
    bufferTime: 50,
    // flvjs配置
    withCredentials: false,
    cors: true,
    enableWorker: true,
    enableStashBuffer: false,
    stashInitialSize: 128,
    isLive: false,
    lazyLoad: false,
    lazyLoadMaxDuration: 1,
    lazyLoadRecoverDuration: 1,
    deferLoadAfterSourceOpen: false,
    autoCleanupMaxBackwardDuration: 1,
    autoCleanupMinBackwardDuration: 1,
    statisticsInfoReportInterval:1,
    fixAudioTimestampGap:false
  },
  "tuchuan":{
    // nodePlayer配置
    useMSE: false,
    useWorker: false,
    bufferTime: 600,
    // flvjs配置
    enableWorker: true,
    enableStashBuffer: false,
    stashInitialSize: 128,
    isLive: false,
    lazyLoad: false,
    lazyLoadMaxDuration: 1,
    lazyLoadRecoverDuration: 1,
    deferLoadAfterSourceOpen: false,
    autoCleanupMaxBackwardDuration: 1,
    autoCleanupMinBackwardDuration: 1,
    statisticsInfoReportInterval:1,
    fixAudioTimestampGap:false,
    // TcPlayer
    bufferPercent: 0.5
  },
}