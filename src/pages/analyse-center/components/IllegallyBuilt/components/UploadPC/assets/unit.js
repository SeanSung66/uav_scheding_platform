export const findLevelJsonName = (regionIds, levelJson, joinSplice = '') => {
  const regionIdsToAry = regionIds.split(",");
  const province = levelJson.find((item) => regionIdsToAry.includes(item.code));
  const city =
    province &&
    province.children.find((item) => regionIdsToAry.includes(item.code));
  const area =
    city.children &&
    city.children.find((item) => regionIdsToAry.includes(item.code));

  const provinceName = province && province.name;
  const cityName = city && city.name;
  const areaName = area && area.name;

  return [provinceName, cityName, areaName].filter((item) => item).join(joinSplice);
};
