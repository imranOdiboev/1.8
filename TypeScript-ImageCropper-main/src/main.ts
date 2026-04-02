import Cropper from 'cropperjs';

const uploadInput = document.getElementById('image-upload') as HTMLInputElement;
const uploadButton = document.getElementById('upload-button') as HTMLButtonElement;
const cropButton = document.getElementById('crop-button') as HTMLButtonElement;
const downloadButton = document.getElementById('download-button') as HTMLButtonElement;
const displayedImage = document.getElementById('displayed-image') as HTMLImageElement;
const croppedContainer = document.querySelector('.cropped-container') as HTMLDivElement;
const croppedImage = document.getElementById('image-cropped') as HTMLImageElement;

let cropper: Cropper | null = null;
let croppedBlob: Blob | null = null;

uploadButton.addEventListener('click', () => {
  uploadInput.click();
});

uploadInput.addEventListener('change', (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;

  if (file.size > 300 * 1024) {
    alert('Файл слишком большой. Выберите изображение до 300 КБ.');
    uploadInput.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = (e: ProgressEvent<FileReader>) => {
    displayedImage.src = e.target?.result as string;

    if (cropper) cropper.destroy();

    displayedImage.onload = () => {
      cropper = new Cropper(displayedImage, {
        aspectRatio: NaN,
        viewMode: 1,
        autoCropArea: 0.8,
        responsive: true,
      });

      cropButton.disabled = false;
    };
  };
  reader.readAsDataURL(file);
});

cropButton.addEventListener('click', () => {
  if (!cropper) {
    alert('Сначала загрузите изображение!');
    return;
  }

  const canvas = cropper.getCroppedCanvas({
    imageSmoothingQuality: 'high',
  });

  if (canvas) {
    croppedContainer.style.display = 'flex';
    croppedImage.src = canvas.toDataURL('image/png');

    canvas.toBlob((blob: Blob | null) => {
      croppedBlob = blob;
      if (croppedBlob) {
        downloadButton.style.display = 'inline-block';
      }
    }, 'image/png');
  }
});

downloadButton.addEventListener('click', () => {
  if (!croppedBlob) {
    alert('Сначала обрежьте изображение!');
    return;
  }

  const url = URL.createObjectURL(croppedBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'cropped-image.png';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

uploadInput.addEventListener('click', () => {
  croppedContainer.style.display = 'none';
  downloadButton.style.display = 'none';
  croppedBlob = null;
});