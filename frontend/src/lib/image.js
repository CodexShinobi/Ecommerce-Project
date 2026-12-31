const CLOUDINARY = "/image/upload/";

// Product photos uploaded in the admin panel live on Cloudinary, which can
// resize and re-encode them on the way out.
export const productImage = (url, width) =>
  url?.includes("res.cloudinary.com") && url.includes(CLOUDINARY)
    ? url.replace(CLOUDINARY, `${CLOUDINARY}f_auto,q_auto,c_limit,w_${width}/`)
    : url;

export const editorial = (name) => ({
  src: `/editorial/${name}-1400.webp`,
  srcSet: `/editorial/${name}-800.webp 800w, /editorial/${name}-1400.webp 1400w`,
});
