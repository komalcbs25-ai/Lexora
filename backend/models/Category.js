
import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    trim: true,
    index:true
  },
  description: {
    type: String,
    required: [true, 'Category description is required']
  },
  image: {
    public_id: {
      type: String,
      required: true
    },
    url: {
      type: String,
      required: true
    }
  },
  slug: {
    type: String,
    required: true,
    unique: true
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  level: {
    type: Number,
    default: 0
  },
  children: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  }],
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  featured: {
    type: Boolean,
    default: false
  },
  metaTitle: {
    type: String,
    trim: true
  },
  metaDescription: {
    type: String,
    trim: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Users',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Users'
  }
}, {
  timestamps: true
});

// Add indexes
// categorySchema.index();
// categorySchema.index({ slug: 1 },{ unique: true });
categorySchema.index({ status: 1 });
categorySchema.index({ featured: 1 });
categorySchema.index({ parent: 1 });

// Pre-save middleware to handle hierarchy
categorySchema.pre('save', async function(next) {
  if (this.isModified('parent')) {
    // Update level based on parent
    if (this.parent) {
      const parentCategory = await this.constructor.findById(this.parent);
      if (parentCategory) {
        this.level = parentCategory.level + 1;
        
        // Add this category to parent's children if not already there
        if (!parentCategory.children.includes(this._id)) {
          parentCategory.children.push(this._id);
          await parentCategory.save();
        }
      }
    } else {
      this.level = 0;
    }
  }
  next();
});

const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);

export default Category;

