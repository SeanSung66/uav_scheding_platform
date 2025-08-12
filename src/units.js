import {get} from "./env"

function debounce(func, wait) {
  let timeout;
  return function () {
    let context = this;
    let args = arguments;
    if (timeout) clearTimeout(timeout);

    timeout = setTimeout(() => {
      func.apply(context, args);
    }, wait);
  };
}
// 获取航线数据
async function getRoutesInfo(item) {
  let routesInfo = []
  if (item.taskType == 0 || item.taskType == 3) {
    await get(`/task/find/task/details/${item.taskId}`).then((res) => {
      if (res.code == 20000) {
        let airLineMap = res.param.taskDetailsDto.airLineMap
        let arr = []
        for (let key in airLineMap) {
          let airData =
            typeof airLineMap[key] === "string" ?
            eval("(" + airLineMap[key] + ")") :
            airLineMap[key];
          arr = arr.concat(airData)
        }
        routesInfo = arr;
      }
    });
  } else if (item.taskType == 1 || item.taskType == 2 || item.taskType == 6 || item.taskType == 7) {
    await get(`task/find/unify/task/detail/${item.taskId}`).then(res => {
      if (res.code === 20000) {
        const {
          mapConfigs: {
            points
          },
        } = JSON.parse(res.param.unifyTaskDto.unifyAirLineJson);
        routesInfo = points
      }
    })
  } else if (item.taskType == 4) {
    await get(`task/find/unify/detail/line/points/${item.taskId}`).then((res) => {
      if (res.code == 20000) {
        const {
          lineList
        } = res.param.taskDetailsDto
        routesInfo = lineList
      }
    });
  } else if (item.taskType == 5) {
    await get(`task/find/fine/insp/task/details/${item.taskId}`).then(res => {
      if (res.code === 20000) {
        let taskDetailsDto = res.param.fineInspTaskDto;
        let {
          routeMap
        } = taskDetailsDto,
        routeArr = [];
        Object.keys(routeMap).forEach(key => {
          if (routeMap[key]) {
            routeArr = routeArr.concat(routeMap[key]);
          }
        });
        routesInfo = routeArr
      }
    })
  } else if (item.taskType == 10) {
    const SUB_LOCAL = 0, SUB_DYNAMIC = 1;
    if (item.subType === SUB_LOCAL) {
      item.taskType = 0
      getRoutesInfo(item)
    }else if (item.subType === SUB_DYNAMIC) {
      item.taskType = 4
      getRoutesInfo(item)
    }
    return
  }
  return routesInfo
}

// 获取航线最高航点
function getHighestPoint(routesInfo,item,vId){
  let heightPoint = 0
  if(item.taskType == 0 || item.taskType == 3){
    routesInfo.forEach(item=>{
      let alt = item.wayPointAltitude || item.aircraftLocationAltitude
      heightPoint = alt > heightPoint ? alt : heightPoint
    })
  }else if(item.taskType == 1 || item.taskType == 2){
    routesInfo.forEach((item) => {
      heightPoint = item.location.alt > heightPoint ? item.location.alt : heightPoint
    });
  }else if(item.taskType == 4){
    routesInfo[vId].airLineList.forEach(item=>{
      heightPoint = item.aircraftLocationAltitude > heightPoint ? item.aircraftLocationAltitude : heightPoint
    })
  }else if(item.taskType == 5){
    routesInfo.forEach((item) => {
      heightPoint = item.aircraftLocationAltitude > heightPoint ? item.aircraftLocationAltitude : heightPoint
    });
  }else if(item.taskType == 6 || item.taskType == 7){
    routesInfo[vId].forEach((item) => {
      heightPoint = item.location.alt > heightPoint ? item.location.alt : heightPoint
    });
  }else if (item.taskType == 10) {
    const SUB_LOCAL = 0, SUB_DYNAMIC = 1;
    if (item.subType === SUB_LOCAL) {
      item.taskType = 0
      getHighestPoint(routesInfo,item,vId)
    }else if (item.subType === SUB_DYNAMIC) {
      item.taskType = 4
      getHighestPoint(routesInfo,item,vId)
    }
    return
  }
  return heightPoint
}



export {
  debounce,
  getRoutesInfo,
  getHighestPoint
}