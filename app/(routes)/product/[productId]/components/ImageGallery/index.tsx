"use client";

import {
  AdvancedImage,
  lazyload,
  responsive,
} from "@cloudinary/react";
import { CloudinaryImage } from "@cloudinary/url-gen/index";
import React from "react";

type ImageGalleryProps = {
  src: CloudinaryImage;
  thumbnailSrc?: CloudinaryImage;
  alt?: string;
};

const ImageGallery: React.FC<ImageGalleryProps> = ({
  src,
  thumbnailSrc,
  alt = "Product image",
}) => {
  return (
    <div className="space-y-4">
      {/* Main Product Showcase Stage */}
      <div className="relative w-full aspect-square max-h-[540px] rounded-3xl bg-white border border-zinc-800/80 shadow-2xl overflow-hidden flex items-center justify-center p-6 sm:p-10 group">
        <div className="w-full h-full flex items-center justify-center transition-transform duration-500 group-hover:scale-105">
          <AdvancedImage
            cldImg={src}
            alt={alt}
            className="max-h-full max-w-full object-contain"
            plugins={[lazyload(), responsive()]}
          />
        </div>
      </div>

      {/* Thumbnail Strip */}
      {thumbnailSrc && (
        <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide pb-1">
          <div className="w-20 h-20 rounded-xl bg-white border-2 border-brand p-1.5 flex items-center justify-center overflow-hidden shadow-md flex-shrink-0">
            <AdvancedImage
              cldImg={thumbnailSrc}
              alt={`${alt} preview`}
              className="max-h-full max-w-full object-contain"
              plugins={[lazyload(), responsive()]}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageGallery;
