/*globals define*/
/*eslint-env browser*/
/**
 * @author kecso / https://github.com/kecso
 */
import BlobClient from 'blob/BlobClient';
type SaveJsonCallback = (err: any | null, downloadUrl?: string) => void;
type BlobClientClass = new (parameters: {
  logger?: any;
}) => {
  createArtifact: (kind: string) => {
    addFile: (fileName: string, data: string, cb: (err: any, fileHash?: string) => void) => void;
  };
  getDownloadURL: (fileHash: string) => string;
};
const BlobCtor = BlobClient as any as BlobClientClass;
function saveUrlToDisk(fileURL: string, fileName?: string): void {
  const w = window as Window & {
    ActiveXObject?: any;
  };
  const hasIeAx = typeof w.ActiveXObject !== 'undefined';
  if (!hasIeAx) {
    const save = document.createElement('a');
    save.href = fileURL;
    save.target = '_self';
    if (fileName !== undefined && fileName !== '') {
      save.download = fileName;
    }
    save.click();
    return;
  }
  const popup = window.open(fileURL, '_self');
  if (!popup?.document) {
    return;
  }
  popup.document.close();
  popup.document.execCommand('SaveAs', true, fileName !== undefined ? fileName : fileURL);
  popup.close();
}
function downloadTextAsFile(filename: string, text: string): void {
  const element = document.createElement('a');
  element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
  element.setAttribute('download', filename);
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}
function saveJsonToBlobStorage(fileName: string, data: any, logger: any, callback: SaveJsonCallback): void {
  const bc = new BlobCtor({
    logger: logger
  });
  const artifact = bc.createArtifact('uploaded');
  artifact.addFile(fileName, JSON.stringify(data, null, 4), function (err: any, fileHash?: string) {
    if (err != null) {
      callback(err);
      return;
    }
    if (typeof fileHash !== 'string') {
      callback(new Error('Missing blob file hash'));
      return;
    }
    callback(null, bc.getDownloadURL(fileHash));
  });
}
function saveJsonToDisk(fileName: string, data: any, logger: any, callback: SaveJsonCallback): void {
  saveJsonToBlobStorage(fileName, data, logger, function (err: any, downloadUrl?: string) {
    if (err != null) {
      callback(err);
      return;
    }
    if (typeof downloadUrl !== 'string') {
      callback(new Error('Missing download URL'));
      return;
    }
    saveUrlToDisk(downloadUrl, fileName);
    callback(null, downloadUrl);
  });
}
export default {
  saveToBlobStorage: saveJsonToBlobStorage,
  saveUrlToDisk,
  saveJsonToDisk,
  downloadTextAsFile
};
