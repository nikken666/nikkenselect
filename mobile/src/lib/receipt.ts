// Picks a bank transfer receipt from the photo library (usually a screenshot from the bank app) or the camera
// (a cash deposit / ATM slip), and shrinks it to a sharp, small JPEG before it is uploaded.
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const MAX_W = 1400, MAX_H = 5000;

export async function pickReceipt(from: 'library' | 'camera'): Promise<{ base64: string; uri: string } | 'denied' | null> {
  if (from === 'camera') {
    const p = await ImagePicker.requestCameraPermissionsAsync();
    if (!p.granted) return 'denied';
  }
  const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };
  const r = from === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
  if (r.canceled || !r.assets?.length) return null;
  const a = r.assets[0];
  const ctx = ImageManipulator.manipulate(a.uri);
  let w = a.width || 0, h = a.height || 0;
  if (w > MAX_W) { h = Math.round(h * MAX_W / w); w = MAX_W; ctx.resize({ width: w }); }
  if (h > MAX_H) ctx.resize({ height: MAX_H });
  const img = await ctx.renderAsync();
  const out = await img.saveAsync({ base64: true, compress: 0.72, format: SaveFormat.JPEG });
  if (!out.base64) throw new Error('encode');
  return { base64: out.base64, uri: out.uri };
}
