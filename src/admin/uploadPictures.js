import api from './api';

/** Sends the pictures added in this visit that are in use and not sent yet. */
export default async function uploadPictures(pictures, setPictures, isUsed) {
  for (const { path, blob, uploaded } of Object.values(pictures)) {
    if (uploaded || !isUsed(path)) continue;
    await api(`pictures?path=${encodeURIComponent(path)}`, 'PUT', blob);
    setPictures((all) => ({ ...all, [path]: { ...all[path], uploaded: true } }));
  }
}
