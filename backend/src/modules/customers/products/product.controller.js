
const mongoose = require("mongoose");
const Product = require("./product.model");
const Category = require("../../categories/category.model");
const Wishlist = require("../wishlist/wishlist.model");
const Order = require("../orders/order.model");
const cloudinary = require("../../../config/cloudinary");
const env = require("../../../config/env");
const ApiError = require("../../../utils/apiError");
const asyncHandler = require("../../../utils/asyncHandler");

const slugify = value => value.toLowerCase().trim()
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const uploadBuffer = (buffer, folder) => new Promise((resolve, reject) => {
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    return reject(new ApiError(503, "Cloudinary is not configured. Add Cloudinary credentials to the backend environment."));
  }

  const stream = cloudinary.uploader.upload_stream({
    folder,
    resource_type: "image",
    transformation: [
      { width: 1600, height: 1600, crop: "limit" },
      { quality: "auto" },
      { fetch_format: "auto" }
    ]
  }, (error, result) => error ? reject(error) : resolve(result));

  stream.end(buffer);
});

const deleteCloudinaryImages = async images => {
  const ids = (images || []).map(image => image.publicId).filter(Boolean);
  if (ids.length) {
    await cloudinary.api.delete_resources(ids, { resource_type: "image" });
  }
};

const normalizeTags = tags => {
  if (!tags) return [];
  const values = Array.isArray(tags) ? tags : String(tags).split(",");
  return [...new Set(values.map(tag => tag.trim().toLowerCase()).filter(Boolean))];
};


const search = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const pageSize = Math.min(48, Math.max(1, Number.parseInt(req.query.pageSize || req.query.limit, 10) || 20));
  const filter = { isActive: true };
  const term = String(req.query.q || req.query.search || "").trim();
  if (term) {
    filter.$or = [
      { name: { $regex: term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
      { brand: { $regex: term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
      { tags: { $in: [term.toLowerCase()] } }
    ];
  }
  if (req.query.category) {
    const categoryValue = String(req.query.category).trim();
    if (mongoose.isValidObjectId(categoryValue)) {
      filter.category = categoryValue;
    } else {
      const category = await Category.findOne({
        isActive: true,
        $or: [
          { slug: categoryValue.toLowerCase() },
          { name: { $regex: `^${categoryValue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" } }
        ]
      }).select("_id");
      if (!category) {
        return res.json({ success: true, data: { items: [], page, pageSize, hasMore: false } });
      }
      filter.category = category._id;
    }
  }
  if (req.query.collection) {
    // Collection filtering is only supported when the value maps to a product tag.
    filter.tags = String(req.query.collection).trim().toLowerCase();
  }
  const sortMap = {
    relevance: { isFeatured: -1, createdAt: -1 },
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    popular: { isFeatured: -1, createdAt: -1 }
  };
  const [products, total] = await Promise.all([
    Product.find(filter).populate("category", "name slug").sort(sortMap[req.query.sort] || sortMap.relevance)
      .skip((page - 1) * pageSize).limit(pageSize).select("-__v"),
    Product.countDocuments(filter)
  ]);
  const items = products.map(product => {
    const item = product.toJSON();
    const primary = item.images?.find(image => image.isPrimary) || item.images?.[0];
    return {
      id: String(item._id),
      name: item.name,
      price: item.price,
      currency: item.currency || "INR",
      imageUrl: primary?.url || null,
      imageKey: primary?.publicId || null,
      category: item.category?.slug || item.category?.name || null,
      brand: item.brand || null,
      stock: item.stock,
      rating: item.rating ?? null
    };
  });
  res.json({ success: true, data: { items, page, pageSize, hasMore: page * pageSize < total, total } });
});

const relatedProducts = async (req, res, mode) => {
  const current = await Product.findOne({ _id: req.params.productId, isActive: true }).select("category brand tags");
  if (!current) throw new ApiError(404, "Product not found");
  const limit = Math.min(24, Math.max(1, Number.parseInt(req.query.limit, 10) || (mode === "look" ? 6 : 12)));
  const filter = { isActive: true, stock: { $gt: 0 }, _id: { $ne: current._id } };
  if (mode === "look") {
    // Only use the existing catalogue's tags/category; never fabricate outfit items.
    filter.$or = [
      ...(current.tags?.length ? [{ tags: { $in: current.tags } }] : []),
      { category: current.category }
    ];
  } else {
    filter.category = current.category;
  }
  const products = await Product.find(filter).populate("category", "name slug")
    .sort({ isFeatured: -1, createdAt: -1 }).limit(limit).select("-__v");
  res.json({ success: true, data: products });
};

const similar = asyncHandler(async (req, res) => relatedProducts(req, res, "similar"));
const completeTheLook = asyncHandler(async (req, res) => relatedProducts(req, res, "look"));


const trending = asyncHandler(async (req, res) => {
  const limit = Math.min(24, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
  const products = await Product.find({ isActive: true, stock: { $gt: 0 } })
    .populate("category", "name slug")
    .sort({ isFeatured: -1, createdAt: -1 })
    .limit(limit)
    .select("-__v");
  res.json({ success: true, results: products.length, data: { products } });
});

const list = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(48, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
  const filter = { isActive: true };

  if (req.query.category) {
    if (!mongoose.isValidObjectId(req.query.category)) {
      throw new ApiError(400, "Invalid category ID");
    }
    filter.category = req.query.category;
  }

  if (req.query.brand) {
    filter.brand = new RegExp(
      `^${String(req.query.brand).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      "i"
    );
  }

  if (req.query.minPrice !== undefined || req.query.maxPrice !== undefined) {
    filter.price = {};

    if (req.query.minPrice !== undefined) {
      filter.price.$gte = Math.max(0, Number(req.query.minPrice));
    }

    if (req.query.maxPrice !== undefined) {
      filter.price.$lte = Math.max(0, Number(req.query.maxPrice));
    }

    if (Object.values(filter.price).some(value => !Number.isFinite(value))) {
      throw new ApiError(400, "Invalid price filter");
    }

    if (
      filter.price.$gte !== undefined &&
      filter.price.$lte !== undefined &&
      filter.price.$gte > filter.price.$lte
    ) {
      throw new ApiError(400, "minPrice cannot be greater than maxPrice");
    }
  }

  if (req.query.inStock === "true") filter.stock = { $gt: 0 };
  if (req.query.featured === "true") filter.isFeatured = true;

  let query = Product.find(filter)
    .populate("category", "name slug")
    .select("-__v");

  if (req.query.search) {
    query = query.find({ $text: { $search: String(req.query.search).trim() } });
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    name_asc: { name: 1 },
    popular: { isFeatured: -1, createdAt: -1 }
  };

  const sort = sortMap[req.query.sort] || sortMap.newest;

  const countFilter = { ...filter };
  if (req.query.search) {
    countFilter.$text = { $search: String(req.query.search).trim() };
  }

  const [products, total] = await Promise.all([
    query.sort(sort).skip((page - 1) * limit).limit(limit),
    Product.countDocuments(countFilter)
  ]);

  res.json({
    success: true,
    results: products.length,
    data: {
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1
      }
    }
  });
});

const getById = asyncHandler(async (req, res) => {
  const product = await Product.findOne({
    _id: req.params.productId,
    isActive: true
  })
    .populate("category", "name slug")
    .populate("seller", "firstName lastName");

  if (!product) throw new ApiError(404, "Product not found");

  res.json({
    success: true,
    data: { product }
  });
});

const create = asyncHandler(async (req, res) => {
  const body = req.validated.body;

  const category = await Category.findOne({
    _id: body.category,
    isActive: true
  });

  if (!category) {
    throw new ApiError(400, "Selected category does not exist or is inactive");
  }

  const slugBase = slugify(body.name) || "product";
  const slug = `${slugBase}-${Date.now().toString(36)}`;
  const uploaded = [];

  try {
    for (const file of (req.files || [])) {
      const result = await uploadBuffer(
        file.buffer,
        `slicko/products/${req.user.id}`
      );

      uploaded.push({
        url: result.secure_url,
        publicId: result.public_id,
        alt: body.name,
        isPrimary: uploaded.length === 0
      });
    }

    const product = await Product.create({
      ...body,
      tags: normalizeTags(body.tags),
      slug,
      seller: req.user._id,
      images: uploaded
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: { product }
    });
  } catch (error) {
    if (uploaded.length) {
      await deleteCloudinaryImages(uploaded).catch(() => {});
    }

    if (error.code === 11000) {
      throw new ApiError(409, "A product with this SKU or slug already exists");
    }

    throw error;
  }
});

const update = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);

  if (!product) throw new ApiError(404, "Product not found");

  if (
    req.user.role !== "admin" &&
    String(product.seller) !== String(req.user._id)
  ) {
    throw new ApiError(403, "You can only update your own products");
  }

  const body = req.validated.body;

  if (body.category) {
    const category = await Category.findOne({
      _id: body.category,
      isActive: true
    });

    if (!category) {
      throw new ApiError(400, "Selected category does not exist or is inactive");
    }
  }

  Object.assign(product, body);

  if (body.tags !== undefined) {
    product.tags = normalizeTags(body.tags);
  }

  await product.save();

  res.json({
    success: true,
    message: "Product updated successfully",
    data: { product }
  });
});

const remove = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);

  if (!product) throw new ApiError(404, "Product not found");

  if (
    req.user.role !== "admin" &&
    String(product.seller) !== String(req.user._id)
  ) {
    throw new ApiError(403, "You can only delete your own products");
  }

  product.isActive = false;
  await product.save();

  res.json({
    success: true,
    message: "Product deactivated successfully"
  });
});

const addImages = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);

  if (!product) throw new ApiError(404, "Product not found");

  if (
    req.user.role !== "admin" &&
    String(product.seller) !== String(req.user._id)
  ) {
    throw new ApiError(403, "You can only manage images for your own products");
  }

  const files = req.files || [];

  if (!files.length) {
    throw new ApiError(400, "Select at least one image");
  }

  if (product.images.length + files.length > 8) {
    throw new ApiError(400, "A product can have at most 8 images");
  }

  const uploaded = [];

  try {
    for (const file of files) {
      const result = await uploadBuffer(
        file.buffer,
        `slicko/products/${req.user.id}`
      );

      uploaded.push({
        url: result.secure_url,
        publicId: result.public_id,
        alt: product.name,
        isPrimary: product.images.length === 0 && uploaded.length === 0
      });
    }

    product.images.push(...uploaded);
    await product.save();

    res.status(201).json({
      success: true,
      message: "Product images uploaded",
      data: { images: product.images }
    });
  } catch (error) {
    if (uploaded.length) {
      await deleteCloudinaryImages(uploaded).catch(() => {});
    }

    throw error;
  }
});

// Accept either a Cloudinary publicId or the full Cloudinary image URL.
const normalizeImageIdentifier = value => {
  if (typeof value !== "string") return "";

  const input = value.trim();
  if (!input) return "";

  if (!/^https?:\/\//i.test(input)) {
    try {
      return decodeURIComponent(input).replace(/^\/+|\/+$/g, "");
    } catch {
      return input.replace(/^\/+|\/+$/g, "");
    }
  }

  try {
    const pathname = new URL(input).pathname;
    const uploadMarker = "/upload/";
    const uploadIndex = pathname.indexOf(uploadMarker);

    if (uploadIndex === -1) return "";

    let publicPath = pathname.slice(uploadIndex + uploadMarker.length);

    // Remove Cloudinary version segment, for example v1234567890/.
    publicPath = publicPath.replace(/^v\d+\//, "");

    // Remove the image extension.
    publicPath = publicPath.replace(/\.[^/.]+$/, "");

    return decodeURIComponent(publicPath).replace(/^\/+|\/+$/g, "");
  } catch {
    return "";
  }
};

const deleteImage = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);

  if (!product) throw new ApiError(404, "Product not found");

  if (
    req.user.role !== "admin" &&
    String(product.seller) !== String(req.user._id)
  ) {
    throw new ApiError(403, "You can only manage images for your own products");
  }

  const requestedIdentifier = normalizeImageIdentifier(
    req.validated?.body?.publicId
  );

  if (!requestedIdentifier) {
    throw new ApiError(
      400,
      "A valid image publicId or Cloudinary image URL is required"
    );
  }

  const image = product.images.find(item =>
    normalizeImageIdentifier(item.publicId) === requestedIdentifier ||
    normalizeImageIdentifier(item.url) === requestedIdentifier
  );

  if (!image) {
    throw new ApiError(
      404,
      "Product image not found. Copy the publicId or URL from the latest product details response."
    );
  }

  // Delete the Cloudinary image before removing its database record.
  const cloudinaryResult = await cloudinary.uploader.destroy(
    image.publicId,
    { resource_type: "image" }
  );

  if (cloudinaryResult?.result === "error") {
    throw new ApiError(
      502,
      "Cloudinary could not delete the image. The product image was not removed."
    );
  }

  product.images = product.images.filter(item =>
    normalizeImageIdentifier(item.publicId) !== requestedIdentifier &&
    normalizeImageIdentifier(item.url) !== requestedIdentifier
  );

  // Keep exactly one primary image when images remain.
  if (product.images.length) {
    product.images.forEach((item, index) => {
      item.isPrimary = index === 0;
    });
  }

  await product.save();

  res.json({
    success: true,
    message: "Product image deleted successfully",
    data: { images: product.images }
  });
});

const brands = asyncHandler(async (_req, res) => {
  const values = await Product.distinct("brand", {
    isActive: true,
    brand: { $ne: "" }
  });

  res.json({
    success: true,
    data: {
      brands: values.sort((a, b) => a.localeCompare(b))
    }
  });
});

// Categories the customer has wishlisted or bought from,
// then featured/newest products as a fallback.
const recommended = asyncHandler(async (req, res) => {
  const limit = Math.min(
    24,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 8)
  );

  const [wishlist, orders] = await Promise.all([
    Wishlist.findOne({ user: req.user._id }),
    Order.find({
      user: req.user._id,
      orderStatus: { $ne: "cancelled" }
    })
      .sort({ createdAt: -1 })
      .limit(10)
  ]);

  const seen = [
    ...(wishlist?.products || []),
    ...orders.flatMap(order =>
      order.items.map(item => item.product).filter(Boolean)
    )
  ];

  const categories = seen.length
    ? await Product.distinct("category", { _id: { $in: seen } })
    : [];

  const base = {
    isActive: true,
    stock: { $gt: 0 }
  };

  const find = (filter, count) =>
    Product.find(filter)
      .populate("category", "name slug")
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(count);

  const products = categories.length
    ? await find(
        {
          ...base,
          _id: { $nin: seen },
          category: { $in: categories }
        },
        limit
      )
    : [];

  if (products.length < limit) {
    products.push(
      ...await find(
        {
          ...base,
          _id: {
            $nin: [...seen, ...products.map(product => product._id)]
          }
        },
        limit - products.length
      )
    );
  }

  res.json({
    success: true,
    data: { products }
  });
});

module.exports = {
  brands,
  recommended,
  search,
  trending,
  similar,
  completeTheLook,
  list,
  getById,
  create,
  update,
  remove,
  addImages,
  deleteImage
};
