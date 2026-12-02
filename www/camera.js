// This module is loaded only after the user taps Scan.
import {BrowserMultiFormatReader} from '@zxing/browser';
export async function startScan(video, onCode) {
  const reader = new BrowserMultiFormatReader();
  return reader.decodeFromConstraints({audio:false,video:{facingMode:{ideal:'environment'}}},video,(result,error,controls)=>{
    if(result){controls.stop();onCode(result.getText());}
  });
}
