interface CloudinaryImageLoaderProps {
  src: string;
  width: number;
  quality?: number;
}

export default function cloudinaryImageLoader({
  src,
  width,
  quality,
}: CloudinaryImageLoaderProps): string {
  if (src.startsWith("/")) {
    return src;
  }

  const imageUrl = new URL(src);
  if (imageUrl.hostname !== "res.cloudinary.com") {
    return src;
  }

  const uploadPath = "/image/upload/";
  if (!imageUrl.pathname.includes(uploadPath)) {
    return src;
  }

  const qualityTransform = quality ? `q_${quality}` : "q_auto";
  imageUrl.pathname = imageUrl.pathname.replace(
    uploadPath,
    `${uploadPath}f_auto,${qualityTransform},w_${width},c_limit/`
  );

  return imageUrl.toString();
}
