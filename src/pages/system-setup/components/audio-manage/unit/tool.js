// 转分秒
export const setHis = (times = 0) => {
  if(typeof times === 'number'){
    if(times <= 0){
      return '00:00';
    } else {
      let hh = parseInt(times / 3600); //小时
      let shh = times - hh * 3600;
      let ii = parseInt(shh / 60).toFixed(0);
      let ss = (shh - ii * 60).toFixed(0);
      return  (ii < 10 ? '0' + ii : ii) +':' + (ss < 10 ? '0' + ss : ss);
    }
  } else {
    return '00:00';
  }
}

// 录音设置
export let recorderConfig =  {
  1:{  // mini一代
    sampleBits: 16,
    sampleRate: 44100,
    sendDataSecond: 200
  },
  2:{  // m300
    sampleBits: 16,
    sampleRate: 44100,
    sendDataSecond: 200
  },
}
/**
 * 编码wav，一般wav格式是在pcm文件前增加44个字节的文件头，
 * 所以，此处只需要在pcm数据前增加下就行了。
 *
 * @param {DataView} bytes           pcm二进制数据
 * @param {number}  inputSampleRate  输入采样率
 * @param {number}  outputSampleRate 输出采样率
 * @param {number}  numChannels      声道数
 * @param {number}  oututSampleBits  输出采样位数
 * @param {boolean} littleEdian      是否是小端字节序
 * @returns {DataView}               wav二进制数据
 */
export let encodeWAV = (bytes, inputSampleRate, outputSampleRate, numChannels, oututSampleBits, littleEdian) => {
  let sampleRate = outputSampleRate > inputSampleRate ? inputSampleRate : outputSampleRate,   // 输出采样率较大时，仍使用输入的值，
      sampleBits = oututSampleBits,
      buffer = new ArrayBuffer(44 + bytes.byteLength),
      data = new DataView(buffer),
      channelCount = numChannels, // 声道
      offset = 0;

  // 资源交换文件标识符
  writeString(data, offset, 'RIFF'); offset += 4;
  // 下个地址开始到文件尾总字节数,即文件大小-8
  data.setUint32(offset, 36 + bytes.byteLength, littleEdian); offset += 4;
  // WAV文件标志
  writeString(data, offset, 'WAVE'); offset += 4;
  // 波形格式标志
  writeString(data, offset, 'fmt '); offset += 4;
  // 过滤字节,一般为 0x10 = 16
  data.setUint32(offset, 16, littleEdian); offset += 4;
  // 格式类别 (PCM形式采样数据)
  data.setUint16(offset, 1, littleEdian); offset += 2;
  // 声道数
  data.setUint16(offset, channelCount, littleEdian); offset += 2;
  // 采样率,每秒样本数,表示每个通道的播放速度
  data.setUint32(offset, sampleRate, littleEdian); offset += 4;
  // 波形数据传输率 (每秒平均字节数) 声道数 × 采样频率 × 采样位数 / 8
  data.setUint32(offset, channelCount * sampleRate * (sampleBits / 8), littleEdian); offset += 4;
  // 快数据调整数 采样一次占用字节数 声道数 × 采样位数 / 8
  data.setUint16(offset, channelCount * (sampleBits / 8), littleEdian); offset += 2;
  // 采样位数
  data.setUint16(offset, sampleBits, littleEdian); offset += 2;
  // 数据标识符
  writeString(data, offset, 'data'); offset += 4;
  // 采样数据总数,即数据总大小-44
  data.setUint32(offset, bytes.byteLength, littleEdian); offset += 4;

  // 给wav头增加pcm体
  for (let i = 0; i < bytes.byteLength;) {
      data.setUint8(offset, bytes.getUint8(i));
      offset++;
      i++;
  }

  return data;
}

/**
 * 在data中的offset位置开始写入str字符串
 * @param {TypedArrays} data    二进制数据
 * @param {Number}      offset  偏移量
 * @param {String}      str     字符串
 */
function writeString(data, offset, str) {
  for (let i = 0; i < str.length; i++) {
      data.setUint8(offset + i, str.charCodeAt(i));
  }
}