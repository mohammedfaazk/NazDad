module.exports = (sequelize, DataTypes) => {
  const SparePart = sequelize.define('SparePart', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: {
        len: [2, 200],
      },
    },
    slug: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    shortDescription: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    sku: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    partNumber: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    oem: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0,
      },
    },
    discountPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      validate: {
        min: 0,
      },
    },
    cost: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
      validate: {
        min: 0,
      },
    },
    images: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    weight: {
      type: DataTypes.DECIMAL(8, 2),
      allowNull: true,
      comment: 'Weight in kg',
    },
    dimensions: {
      type: DataTypes.JSON,
      defaultValue: {},
      comment: 'Length, width, height in cm',
    },
    stockQuantity: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },
    lowStockAlert: {
      type: DataTypes.INTEGER,
      defaultValue: 10,
    },
    availability: {
      type: DataTypes.ENUM('in_stock', 'out_of_stock', 'limited', 'discontinued'),
      defaultValue: 'in_stock',
    },
    warranty: {
      type: DataTypes.JSON,
      defaultValue: {
        period: 12,
        unit: 'months',
        terms: '',
      },
    },
    specifications: {
      type: DataTypes.JSON,
      defaultValue: {},
    },
    installationNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    compatibility: {
      type: DataTypes.JSON,
      defaultValue: [],
      comment: 'Compatible models and years',
    },
    tags: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    isFeatured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    viewCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    salesCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    rating: {
      type: DataTypes.DECIMAL(3, 2),
      defaultValue: 0,
      validate: {
        min: 0,
        max: 5,
      },
    },
    reviewCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    seoTitle: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    seoDescription: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    seoKeywords: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  }, {
    tableName: 'spare_parts',
    timestamps: true,
    paranoid: true,
    indexes: [
      {
        unique: true,
        fields: ['sku'],
      },
      {
        fields: ['brand_id'],
      },
      {
        fields: ['car_model_id'],
      },
      {
        fields: ['category_id'],
      },
      {
        fields: ['is_active'],
      },
      {
        fields: ['is_featured'],
      },
      {
        fields: ['availability'],
      },
      {
        fields: ['price'],
      },
      {
        fields: ['rating'],
      },
      {
        fields: ['created_at'],
      },
      {
        type: 'FULLTEXT',
        fields: ['name', 'description', 'part_number', 'oem'],
      },
    ],
  });

  SparePart.associate = (models) => {
    SparePart.belongsTo(models.Brand, {
      foreignKey: 'brandId',
      as: 'brand',
      onDelete: 'RESTRICT',
    });
    SparePart.belongsTo(models.CarModel, {
      foreignKey: 'carModelId',
      as: 'carModel',
      onDelete: 'RESTRICT',
    });
    SparePart.belongsTo(models.Category, {
      foreignKey: 'categoryId',
      as: 'category',
      onDelete: 'RESTRICT',
    });
    SparePart.hasMany(models.CartItem, {
      foreignKey: 'sparePartId',
      as: 'cartItems',
    });
    SparePart.hasMany(models.OrderItem, {
      foreignKey: 'sparePartId',
      as: 'orderItems',
    });
    SparePart.hasMany(models.Review, {
      foreignKey: 'sparePartId',
      as: 'reviews',
    });
    SparePart.hasMany(models.Wishlist, {
      foreignKey: 'sparePartId',
      as: 'wishlistItems',
    });
  };

  return SparePart;
};