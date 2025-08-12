import axios from "axios";
// let baseUrl = 'http://192.168.11.251:8085/nest-api/';//min   
// let baseUrl = 'http://192.168.1.228:8181/nest-api/';//lin
// let baseUrl = 'http://192.168.11.237:8181/nest-api/';//dan
// let baseUrl = 'http://192.168.11.175:8181/npst-api/';//peng
// let baseUrl = 'http://192.168.1.212:8181/nest-api/';//jin/
// let baseUrl = 'http://192.168.10.161:8181/nest-api/';//xiong/
// let baseUrl = 'http://192.168.1.9:8181/nest-api/';//sjx
// let baseUrl = 'http://172.20.10.14:8181/nest-api/';//sjx
// let baseUrl = 'http://192.168.1.118:8083/nest-api/';//ye/
// let baseUrl = 'http://221.12.137.237:8585//nest-api/';//dongnan
// let baseUrl = 'http://42.194.134.148:8185/nest-api/';//42
// let baseUrl = 'http://42.194.134.148:8285/nest-api/';//42
// let baseUrl = 'http://42.194.134.148:8385/nest-api/';//42
// let baseUrl = 'http://42.194.134.148:8585/nest-api/';//42
// let baseUrl = 'http://192.168.1.203:8585/nest-api/';//203
// let baseUrl = 'http://10.151.210.13:8585/nest-api/';//qy
// let baseUrl = 'http://192.168.1.206:8181/nest-api/';//42
// let baseUrl = 'http://124.71.65.207:8585/nest-api/'; //冬奥会
// let baseUrl = 'http://192.168.30.43:8585/nest-api/'; //冬奥会内网
// let baseUrl = 'http://111.61.142.242:8585/nest-api/'; //冬奥会内网端口转外网
// let baseUrl = 'http://139.159.189.231:8185/nest-api/';// huawei
// let baseUrl = 'http://221.212.60.246:8585/nest-api/';// haerbin


let baseUrl = '/nest-api/';//打包用/
let wsBaseUrl = `${location.host}/`;//打包用
 

// let wsBaseUrl = `192.168.50.198:8085/`;////lin
// let wsBaseUrl = `192.168.11.251:8085/`;////min
// let wsBaseUrl = `192.168.1.9:8182/`;////sjx
// let wsBaseUrl = `172.20.10.14:8182/`;////sjx
// let wsBaseUrl = `192.168.10.161:8181/`;///xiong
// let wsBaseUrl = `192.168.11.198:8181/`;//dan 
// let wsBaseUrl = `192.168.1.188:8182/`;//jin  
// let wsBaseUrl = `192.168.1.251:8182/`;//peng  
// let wsBaseUrl = `221.12.137.237:8585/`;//dongnan
// let wsBaseUrl = `42.194.134.148:8185/`;//42
// let wsBaseUrl = `42.194.134.148:8285/`;//42
// let wsBaseUrl = `42.194.134.148:8385/`;//42
// let wsBaseUrl = `42.194.134.148:8585/`;//42  
// let wsBaseUrl = `192.168.1.203:8085/`;//203
// let wsBaseUrl = `10.151.210.13:8585/`;//qy
// let wsBaseUrl = `192.168.8.112:8585/`;//qy
// let wsBaseUrl = `192.168.8.112:8585/`;//qy
// let wsBaseUrl = '192.168.1.206:8181/';//42
// let wsBaseUrl = '124.71.65.207:8585/'; //冬奥会
// let wsBaseUrl = '192.168.30.43:8585/'; //冬奥会内网
// let wsBaseUrl = '111.61.142.242:8585/'; //冬奥会内网端口转外网
// let wsBaseUrl = '139.159.189.231:8185/';//huawei
// let wsBaseUrl = '221.212.60.246:8585/';//haerbin

// http下还是https下，对应用ws还是wss
const wsProtocolMap = new Map()
  .set("http:", "ws:")
  .set("https:", "wss:")

let wsProtocol = wsProtocolMap.get(location.protocol)


/**
 * 封装get方法
 * 
 * @param url 
 * @param data
 * 
 * @returns {Promise}
 */
export function get(url, params = {}, config) {
  return new Promise((resolve, reject) => {
    axios
      .get(url, {
        params: params
      }, config)
      .then(response => {
        if (response) {
          resolve(response);
        } else {
          console.log("get 请求数据返回 - ", response);
          reject(new Error("数据解析失败"));
        }
      })
      .catch(err => {
        reject(err);
      });
  });
}

/**
 * 封装post请求
 * @param url
 * @param data
 * @returns {Promise}
 */

export function post(url, data = {}, config){
  return new Promise((resolve, reject) => {
    axios.post(url, data, config).then(
      response => {
          resolve(response);
      },
      err => {
        reject(err);
      }
    );
  });
}

//权限判断
export function isAuth (key) {
  let btnshow = JSON.parse(localStorage.getItem("btnshow")) || []
  let active = false
  btnshow.some(item=>{
    if(item.name == key){
      active = item.active
      return true
    }
  })
  return active
}

//tab栏权限判断  
export function tabIsAuth (key) {
  let btnshow = JSON.parse(localStorage.getItem("btnshow")) || []
  let obj = btnshow.find((btnItem) => {
    return btnItem.name == key;
  })
  return obj.active
}

//是否有机巢控制权限  
export function isOperation() {
  let auth = JSON.parse(sessionStorage.getItem("isOperation"))
  return auth
}

export default {
  baseUrl,
  wsBaseUrl,
  wsProtocol
}

