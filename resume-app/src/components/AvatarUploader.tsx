import { useState, useRef, useCallback, useEffect } from 'react';
import ReactCrop, { centerCrop, makeAspectCrop, type Crop, type PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { Image, Upload, X, RotateCw } from 'lucide-react';
import { useResume } from '../store/ResumeContext';

export function AvatarUploader() {
  const { resume, dispatch } = useResume();
  const [imgSrc, setImgSrc] = useState('');
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setCrop(undefined);
      setImgSrc(URL.createObjectURL(e.target.files[0]));
    }
  };

  const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    const crop = centerCrop(
      makeAspectCrop({ unit: '%', width: 60 }, 5 / 7, width, height),
      width,
      height,
    );
    setCrop(crop);
  }, []);

  const onConfirmCrop = () => {
    if (!completedCrop || !imgRef.current) return;
    const canvas = document.createElement('canvas');
    const img = imgRef.current;
    const scaleX = img.naturalWidth / img.width;
    const scaleY = img.naturalHeight / img.height;
    // 输出 295x413 (25mm×35mm @300DPI) 以保证打印清晰度
    canvas.width = 295;
    canvas.height = 413;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(
      img,
      (completedCrop.x || 0) * scaleX,
      (completedCrop.y || 0) * scaleY,
      (completedCrop.width || 0) * scaleX,
      (completedCrop.height || 0) * scaleY,
      0,
      0,
      295,
      413,
    );
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    dispatch({ type: 'UPDATE_BASIC', field: 'avatar', value: dataUrl });
    setImgSrc('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  useEffect(() => {
    return () => {
      if (imgSrc) URL.revokeObjectURL(imgSrc);
    };
  }, [imgSrc]);

  const removeAvatar = () => {
    dispatch({ type: 'UPDATE_BASIC', field: 'avatar', value: '' });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <div className={`w-[70px] h-[98px] bg-gray-100 overflow-hidden border-2 border-gray-200 flex items-center justify-center shrink-0 ${resume.avatarShape === 'circle' ? 'rounded-full' : 'rounded-sm'}`}>
          {resume.basic_info.avatar ? (
            <img
              src={resume.basic_info.avatar}
              alt="头像预览"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center text-gray-400 text-xs">
              <Image size={20} />
              <span className="mt-1">25×35mm</span>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <label className="px-4 py-2 bg-blue-600 text-white rounded-md cursor-pointer hover:bg-blue-700 text-sm flex items-center gap-2">
              <Upload size={16} />
              上传头像
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={onSelectFile}
              />
            </label>
            {resume.basic_info.avatar && (
              <button
                onClick={removeAvatar}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 text-sm flex items-center gap-2"
              >
                <X size={16} />
                移除
              </button>
            )}
          </div>
          <p className="text-xs text-gray-500">
            标准证件照规格 25mm×35mm，裁剪比例 5:7
          </p>
        </div>
      </div>

      {imgSrc && (
        <div className="space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-sm text-gray-700 font-medium flex items-center gap-2">
            <RotateCw size={16} />
            拖动裁剪框选择头像区域（比例 5:7）
          </p>
          <div className="flex justify-center max-h-80 overflow-hidden bg-white rounded border border-gray-100">
            <ReactCrop
              crop={crop}
              onChange={(_, percentCrop) => setCrop(percentCrop)}
              onComplete={(c) => setCompletedCrop(c as PixelCrop)}
              aspect={5 / 7}
              className="max-h-80"
            >
              <img ref={imgRef} src={imgSrc} onLoad={onImageLoad} style={{ maxHeight: '320px' }} />
            </ReactCrop>
          </div>
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => setImgSrc('')}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 text-sm"
            >
              取消
            </button>
            <button
              onClick={onConfirmCrop}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
            >
              确认裁剪
            </button>
          </div>
        </div>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
