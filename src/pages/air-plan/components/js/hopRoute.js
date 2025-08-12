export function hopRoute(nest,taskId){
  let routeName = "";
  if (nest) {
    if (nest.deviceId) {
        routeName = "drone-live";
      } else {
        const routeMap = new Map()
          // .set(0, "control-live")   //固定
          .set(0, "dispatch-center-desc")  // 固定新页面
          // .set(1, "control-mini-live")  //mini一代
          .set(1, "dispatch-center-desc")  // MINI新页面
          .set(2, "dispatch-center-desc")  //M300
          // .set(3, "control-simple-live") //简易机巢
          .set(3, "dispatch-center-desc")  //简易机巢
          .set(4,'car') //车载机巢
          // .set(5,"control-mini-live")  //mini2代
          .set(5, "dispatch-center-desc")  // MINI新页面
          .set(6, "dispatch-center-desc")  // 一巢三机
          .set(100,"dispatch-center-desc")  //云冠
        routeName = routeMap.get(nest.nestType);
      }
  
    var datas = {
      data: nest,
      list: [],
    };
    //存储
    console.log("hopRoute");
    sessionStorage.setItem("nest", JSON.stringify(datas));
    return {
      name: routeName,
      params: {
        type: nest.nestType,
        taskId: taskId
      },
      query: {
        type: nest.nestType && nest.nestType.toString()
      }
    }
  }
}