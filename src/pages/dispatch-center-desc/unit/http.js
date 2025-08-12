import { get, post } from "@/env.js";

function awaitCatchHelper(promise) {
  return promise
    .then(data => {
      return [null, data];
    })
    .catch(err => [err]);
}

/**
 *  NEST
 */

const nestActiveSlientMode = nestId => {
  return awaitCatchHelper(post(`/nest/active/slient/mode/${nestId}`));
};

const nestAircraftRepushStream = nestId => {
  return awaitCatchHelper(post(`/nest/aircraft/re/push/${nestId}`));
};

const nestOpenVirtualStick = nestId => {
  return awaitCatchHelper(post(`/nest/open/virtual/stick/${nestId}`));
};

const nestCloseVirtualStick = nestId => {
  return  awaitCatchHelper(post(`/nest/close/virtual/stick/${nestId}`));
};

const nestControlVirtualStick = ({ nestId, pitch, roll, yaw, throttle }) => {
  return awaitCatchHelper(
    post("/nest/control/virtual/stick", {
      nestId,
      pitch,
      roll,
      yaw,
      throttle,
    }),
  );
};

const nestGetCpsMemoryRemainSpace = nestId => {
  return awaitCatchHelper(get(`nest/get/cps/memory/remian/space/${nestId}`));
};

const nestGetAirSdCardRemainSpace = nestId => {
  return awaitCatchHelper(get(`nest/get/air/sd/card/remain/space/${nestId}`));
};

/**
 *  TASK
 */

const taskFindTaskDetails = taskId => {
  return awaitCatchHelper(get(`/task/find/task/details/${taskId}`));
};

const taskFindUnifyTaskDetail = taskId => {
  return awaitCatchHelper(get(`task/find/unify/task/detail/${taskId}`));
};

const taskListTaskOfManageNoPage = nestId => {
  return awaitCatchHelper(post(`/task/list/task/of/manage/no/page/${nestId}`));
};

const taskListTask = ({ nestId, taskId }) => {
  return awaitCatchHelper(get(`/task/list/task/${nestId}/${taskId}`));
};

/**
 *  MISSION
 */

const missionStartMission = ({ missionId, gainDataMode, gainVideo, flightStrategy }) => {
  return awaitCatchHelper(post("mission/start/mission", { missionId, gainDataMode, gainVideo, flightStrategy }));
};

const missionStopMission = nestId => {
  return awaitCatchHelper(post(`/mission/pause/mission/${nestId}`));
};

const missionPauseMission = nestId => {
  return awaitCatchHelper(post(`/mission/pause/mission/${nestId}`));
};

const missionContinueMission = nestId => {
  return awaitCatchHelper(get(`/mission/continue/mission?nestId=${nestId}&breakPoint=true`));
};

const missionStartBatchTask = ({ gainDataMode, gainVideo, taskIdList, flightStrategy }) => {
  return awaitCatchHelper(
    post("mission/start/batch/task", {
      gainDataMode,
      gainVideo,
      taskIdList,
      flightStrategy,
    }),
  );
};

const missionPauseBatchTask = nestId => {
  return awaitCatchHelper(post(`mission/pause/batch/task/${nestId}`));
};

const missionStopBatchTask = nestId => {
  return awaitCatchHelper(post(`mission/stop/batch/task/${nestId}`));
};

const missionContinueBatchTask = nestId => {
  return awaitCatchHelper(post(`mission/continue/batch/task/${nestId}`));
};

const missionEndBatchTask = nestId => {
  return awaitCatchHelper(post(`mission/end/batch/task/${nestId}`));
};

const missionRestartBatchTask = nestId => {
  return awaitCatchHelper(post(`mission/re/start/batch/task/${nestId}`));
};

const missionCancelBatchTaksOfOne = ({ nestId, taskId }) => {
  return awaitCatchHelper(post(`mission/cancel/batch/task/of/one/${nestId}/${taskId}`));
};

const missionTestStopMission = taskId => {
  return awaitCatchHelper(post(`mission/test/stop/mission/${taskId}`));
};

const missionTestTaskBeforeCheck = uuid => {
  return awaitCatchHelper(post(`mission/test/task/before/check/${uuid}`));
};

const missionBatchTaskBeforeCheckContinueExec = nestId => {
  return awaitCatchHelper(post(`mission/batch/task/before/check/continue/exec/${nestId}`));
};

const missionBatchTaskBeforeCheckCancelExec = nestId => {
  return awaitCatchHelper(post(`mission/batch/task/before/check/cancel/exec/${nestId}`));
};

const missionPhotoResultStopGetMedia = ({ nestUuid, missionRecordId }) => {
  return awaitCatchHelper(
    get("missionPhoto/result/stopGetMedia", {
      nestUuid,
      missionRecordId,
    }),
  );
};

/**
 *  OTHER
 */

const gisDataFileRouteBy = () => {
  return awaitCatchHelper(post("/gisdataFileRoute/listFileRouteBy"));
};

const listSysTagBy = (nestId, unitId) => {
  return awaitCatchHelper(
    post("/sysTag/listSysTagBy", {
      nestId,
      unitId: unitId === -1 ? undefined : unitId,
    }),
  );
};

const nestSetAngle = ({ nestUuid, pitchAngle, rollAngle }) => {
  return awaitCatchHelper(get(`/nest/set/angle?nestUuid=${nestUuid}&pitchAngle=${pitchAngle}&rollAngle=${rollAngle}`));
};

const nestControlGimbal = ({ nestId, pitchAngle, rollAngle, isPitch }) => {
  return awaitCatchHelper(post("/nest/control/gimbal", { nestId, pitchAngle, yamAngle: rollAngle, pitch: isPitch, yam: !isPitch }, { "Content-type": "application/json" }));
};

const nestStartPhotograph = nestId => {
  return awaitCatchHelper(post(`/nest/start/photograph/${nestId}`));
};

const nestM300SwitchCamera = ({ nestId, model }) => {
  return awaitCatchHelper(post(`/nest/m300/switch/camera/${nestId}/${model}`));
};

const NestHttp = {
  nestActiveSlientMode,
  nestAircraftRepushStream,
  nestOpenVirtualStick,
  nestCloseVirtualStick,
  nestControlVirtualStick,
  nestGetCpsMemoryRemainSpace,
  nestGetAirSdCardRemainSpace,
};

// 一个Task多个Mission
const TaskHttp = {
  taskListTask,
  taskFindTaskDetails,
  taskFindUnifyTaskDetail,
  taskListTaskOfManageNoPage,
};

// 架次
const MissionHttp = {
  missionStartMission,
  missionStopMission,
  missionPauseMission,
  missionContinueMission,
  missionStartBatchTask,
  missionPauseBatchTask,
  missionStopBatchTask,
  missionContinueBatchTask,
  missionEndBatchTask,
  missionRestartBatchTask,
  missionCancelBatchTaksOfOne,
  missionTestStopMission,
  missionTestTaskBeforeCheck,
  missionBatchTaskBeforeCheckContinueExec,
  missionBatchTaskBeforeCheckCancelExec,
  missionPhotoResultStopGetMedia,
};

const OtherHttp = {
  listSysTagBy,
  gisDataFileRouteBy,
  nestSetAngle,
  nestControlGimbal,
  nestStartPhotograph,
  nestM300SwitchCamera,
};

export { NestHttp, TaskHttp, MissionHttp, OtherHttp };
