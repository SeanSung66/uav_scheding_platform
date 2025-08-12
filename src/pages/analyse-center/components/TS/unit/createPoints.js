let firstPoint = {}
let secondPoint = {}

function startPoints(domName) { 
  // document.getElementById("aaa").addEventListener("click", createPoints, false);
}

export function endPoints(domName) { 
  // document.getElementById("aaa").removeEventListener("click", createPoints, false);
  firstPoint = {}
  secondPoint = {}
}

export function createPoints(event, pointId, domImg) {
  if (JSON.stringify(firstPoint) === "{}") {
    firstPoint.xPoint = event.offsetX;
    firstPoint.YPoint = event.offsetY;
    return {
      point: {
        x: (firstPoint.xPoint / domImg.width) * 100,
        y: (firstPoint.YPoint / domImg.height) * 100,
        id: pointId
      },
    }
  } else {
    secondPoint = {};
    secondPoint.xPoint = event.offsetX;
    secondPoint.YPoint = event.offsetY;
  }
  if (JSON.stringify(firstPoint) !== "{}" && JSON.stringify(secondPoint) !== "{}") {
    let lineLength = calcLine(firstPoint, secondPoint);
    let angle = getAngle(
      firstPoint.xPoint,
      firstPoint.YPoint,
      secondPoint.xPoint,
      secondPoint.YPoint
    );
    let obj = {
      point: {
        x: (secondPoint.xPoint / domImg.width) * 100,
        y: (secondPoint.YPoint / domImg.height) * 100,
        id: pointId
      },
      line: {
        lineWidth: lineLength,
        angle,
        top: (firstPoint.YPoint / domImg.height) * 100,
        left: (firstPoint.xPoint / domImg.width) * 100,
        id: Math.random()
      }
    }
    firstPoint = {...secondPoint}
    secondPoint = {}
    return obj
    // 设置一个div 宽度为 两点之间的距离，并且以 transform-origin: 0 50% 为圆心旋转，角度已经算出来
    // let lineHtmlStr = `<div style="position:absolute;border-top: 1px solid red;width:${lineLength}px;top:${firstPoint.YPoint}px;left:${firstPoint.xPoint}px;transform:rotate(${angle}deg);transform-origin: 0 50%;"></div>`;
    // let bodyDiv = document.getElementById("aaa");
    // // 添加到body 后面
    // bodyDiv.innerHTML = bodyDiv.innerHTML + lineHtmlStr;
  }
}

// 计算连线
function calcLine(firstPoint, secondPoint) {
  // 计算出两个点之间的距离
  let line = Math.sqrt(
    Math.pow(firstPoint.xPoint - secondPoint.xPoint, 2) +
      Math.pow(firstPoint.YPoint - secondPoint.YPoint, 2)
  );
  return line;
}

// 计算角度
// 获得人物中心和鼠标坐标连线，与y轴正半轴之间的夹角
function getAngle(x1, y1, x2, y2) {
  // 获得人物中心和鼠标坐标连线，与y轴正半轴之间的夹角
  var x = x1 - x2;
  var y = y1 - y2;
  var z = Math.sqrt(Math.pow(x, 2) + Math.pow(y, 2));
  var cos = y / z;
  var radina = Math.acos(cos); // 用反三角函数求弧度
  var angle = 180 / (Math.PI / radina); // 将弧度转换成角度
  if (x2 > x1 && y2 === y1) {
    // 在x轴正方向上
    angle = 0;
  }
  if (x2 > x1 && y2 < y1) {
    // 在第一象限;
    angle = angle - 90;
  }
  if (x2 === x1 && y1 > y2) {
    // 在y轴正方向上
    angle = -90;
  }
  if (x2 < x1 && y2 < y1) {
    // 在第二象限
    angle = 270 - angle;
  }
  if (x2 < x1 && y2 === y1) {
    // 在x轴负方向
    angle = 180;
  }
  if (x2 < x1 && y2 > y1) {
    // 在第三象限
    angle = 270 - angle;
  }
  if (x2 === x1 && y2 > y1) {
    // 在y轴负方向上
    angle = 90;
  }
  if (x2 > x1 && y2 > y1) {
    // 在四象限
    angle = angle - 90;
  }
  return angle;
}