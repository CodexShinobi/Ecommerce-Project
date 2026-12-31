import { useState } from "react";
import { toast } from "react-toastify";
import { request } from "../api";
import { assets } from "../assets/assets";

const SIZES = ["S", "M", "L", "XL", "XXL"];

const ImageSlot = ({ name, label }) => {
  const [preview, setPreview] = useState("");

  const pick = (event) => {
    const [file] = event.target.files;
    if (preview) URL.revokeObjectURL(preview);
    setPreview(file ? URL.createObjectURL(file) : "");
  };

  return (
    <label className="cursor-pointer rounded-lg focus-within:outline focus-within:outline-2">
      <img src={preview || assets.upload_area} alt={label} className="aspect-square w-full rounded-lg border border-line bg-white object-cover" />
      <input type="file" name={name} accept="image/jpeg,image/png,image/webp,image/avif" onChange={pick} className="sr-only" />
    </label>
  );
};

const ProductForm = ({ onAdded }) => {
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const sizes = data.getAll("size");

    for (let i = 1; i <= 4; i++) {
      if (!data.get(`image${i}`)?.size) data.delete(`image${i}`);
    }
    if (![1, 2, 3, 4].some((i) => data.has(`image${i}`))) {
      return toast.error("Add at least one image.");
    }
    if (sizes.length === 0) return toast.error("Choose at least one size.");

    data.delete("size");
    data.set("sizes", JSON.stringify(sizes));
    data.set("bestseller", String(data.has("bestseller")));

    setBusy(true);
    try {
      await request("post", "/product/add", data);
      toast.success("Product added");
      onAdded();
    } catch (failure) {
      toast.error(failure.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="card flex max-w-2xl flex-col gap-6 p-5 sm:p-8">
      <fieldset>
        <legend className="mb-2 font-medium">Images (up to 5 MB each)</legend>
        <div className="grid max-w-md grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => <ImageSlot key={i} name={`image${i}`} label={`Image ${i}`} />)}
        </div>
      </fieldset>
      <label className="font-medium">
        Name
        <input name="name" required maxLength={120} className="field mt-1.5" />
      </label>
      <label className="font-medium">
        Description
        <textarea name="description" required rows={4} className="field mt-1.5" />
      </label>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="font-medium">
          Category
          <select name="category" className="field mt-1.5">
            <option>Men</option>
            <option>Women</option>
            <option>Kids</option>
          </select>
        </label>
        <label className="font-medium">
          Type
          <select name="subCategory" className="field mt-1.5">
            <option>Topwear</option>
            <option>Bottomwear</option>
            <option>Winterwear</option>
          </select>
        </label>
        <label className="font-medium">
          Price (₹)
          <input name="price" type="number" min="1" step="0.01" required className="field mt-1.5" />
        </label>
      </div>
      <fieldset>
        <legend className="mb-2 font-medium">Sizes</legend>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((size) => (
            <label key={size} className="cursor-pointer">
              <input type="checkbox" name="size" value={size} className="peer sr-only" />
              <span className="grid h-11 min-w-12 place-items-center rounded-lg border border-[#8b8792] px-3 font-medium peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                {size}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex items-center gap-3">
        <input type="checkbox" name="bestseller" className="h-5 w-5 accent-ink" />
        Show in Bestsellers
      </label>
      <button type="submit" disabled={busy} className="btn self-start">
        {busy ? "Adding product…" : "Add product"}
      </button>
    </form>
  );
};

const Add = () => {
  const [formKey, setFormKey] = useState(0);
  return (
    <>
      <h1 className="mb-6">Add product</h1>
      <ProductForm key={formKey} onAdded={() => setFormKey((key) => key + 1)} />
    </>
  );
};

export default Add;
