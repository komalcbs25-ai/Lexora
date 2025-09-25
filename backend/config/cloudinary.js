
import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

export const uploadToCloudinary = async (file) => {
  try {
    if (!file || !file.path) {
      throw new Error('Invalid file provided');
    }
    
    console.log('Attempting to upload file to Cloudinary:', file.originalname);
    
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'brands',
      use_filename: true,
      unique_filename: true
    });
    
    console.log('Cloudinary upload successful:', result.public_id);
    
    return {
      public_id: result.public_id,
      url: result.secure_url
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error(`Error uploading to Cloudinary: ${error.message}`);
  }
};

export const deleteFromCloudinary = async (public_id) => {
  try {
    await cloudinary.uploader.destroy(public_id);
  } catch (error) {
    throw new Error('Error deleting from Cloudinary');
  }
};

export default cloudinary;
