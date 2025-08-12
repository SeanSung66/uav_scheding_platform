const codeEnum = new Map()
  .set(0, "000") // 人工上传图片
  .set(1, "001") // 人工上传视频
  .set(2, "002") // 人工上传正射
  .set(3, "003") // 人工上传点云
  .set(4, "004") // 人工上传倾斜
  .set(5, "005") // 人工上传矢量
  .set(6, "006") // 人工上传全景
  .set("POLLUTION_GRID", "007") // 人工上传污染网格
  .set("MAINTENANCE", "010") // 基站维保
  .set("PHOTOLOCATION", "020") // 报告
  .set("ILLEGALVECTOR", "030") // 违建矢量
  .set("FINEINSP", "040") // 航线
  .set("CPSAPKS", "050") // cps安装包
  .set("UNITICON", "060") // 单位icon
  .set("SRT", "070"); // srt文件

export default codeEnum;
